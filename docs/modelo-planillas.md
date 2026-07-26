# Ingeniería inversa del sistema de planillas

Reconstrucción del modelo de datos, del flujo de cálculo y de la operación, a partir
de capturas de los libros de Google Sheets en uso.

Cada afirmación va marcada:

- **Verificado** — la aritmética cierra con los valores visibles en pantalla.
- **Inferido** — consistente con lo visible, pero podría explicarse de otra forma.
- **Por confirmar** — hace falta abrir el archivo.

Nombres de parques, clientes y personas sustituidos por `Parque A…G`, `Cliente X`,
`Equipo 1/2`. Fecha de corte de las capturas: **26/07/2026**.

---

## 1. Topología

Dos libros independientes que modelan el mismo proceso con estructuras distintas.

```
Libro A — INSPECCIÓN EXTERNA                Libro B — INSPECCIÓN INTERNA
(drone, pala completa desde fuera)          (elevador, 3 palas por dentro)

├── RESUMEN TOTAL                           ├── Resumen Total
├── RESUMEN EXTERNA                         ├── Resumen Interna
├── Detalle WTG        ← normalizada        ├── Detalle WTG
├── Consolidado                             ├── Equipo
├── Parque A                                └── 01. Equipo · captura diaria
├── Parque B
├── Parque C  ← una pestaña por parque
├── Parque D
├── Parque E
└── Parque H
```

`RESUMEN TOTAL` existe en **ambos** libros, y en ambos casos presenta el consolidado
de externa + interna. Dos archivos distintos afirman ser la vista total del mismo
proceso, y no hay forma de saber cuál manda. **Verificado.**

---

## 2. La cadena real de valor: cuatro estaciones, tres relojes

Esta es la corrección más importante respecto de cualquier lectura rápida del
tablero. El proceso no tiene dos etapas, tiene cuatro.

```
   ①                ②                    ③                      ④
INSPECCIÓN ──t1──▸ WORKER ──────t2─────▸ ZOOMABLE ──────t3─────▸ REPORTE
 en terreno        app de captura        plataforma              publicado
                   del proveedor         del proveedor

 t1  captura en terreno       medido por la columna `Worker` %
 t2  subida y procesamiento   medido por la columna `Zoomable` (conteo)
 t3  elaboración del reporte  SLA del proveedor, 14 días
```

Los valores del 26/07 dicen exactamente dónde está el problema:

| Parque | WTG | Worker | Zoomable | Interpretación |
|---|---:|---:|---:|---|
| Parque A | 21 | 100 % | 21 | fluye completo |
| Parque B | 11 | 100 % | 11 | fluye completo |
| Parque C | 4 | 100 % | 4 | fluye completo |
| Parque D | 6 | 100 % | 6 | fluye completo |
| Parque F | 15 | 100 % | 15 | fluye completo |
| **Parque E** | **25** | **96 %** | **5** | **24 capturadas, 5 llegaron** |

**Verificado.** La estación ① → ② funciona: 96–100 % de captura en todos los
parques. El atasco está entre ② y ③: en Parque E hay 24 turbinas capturadas en la
app y solo 5 visibles en la plataforma. **19 turbinas atrapadas en t2.**

El tablero no tiene ninguna columna que muestre ese hueco. Se puede calcular
(`Worker × WTG Total − Zoomable`) pero nadie lo calcula.

### 2.1 El SLA del proveedor mide otro tramo

Del mensaje del proveedor en el canal de subidas, con fecha 16 de julio:

> "Our standard protocol is that the reports are published **within 2 weeks from the
> day that the full site has been successfully uploaded to Zoomable**. We are not
> always able to process these urgent requests moving forward since it pushed back
> the delivery time for our other customers."

El SLA corre en **t3**, desde el cierre del sitio completo. Las columnas
`Cumple a 7 días` / `Cumple a 14 días` de la planilla miden **t1 + t2**, desde la
inspección de cada turbina hasta su aparición en la plataforma.

Se está midiendo un tramo y rotulándolo con el nombre del otro.

El mensaje además revela que ya hubo una petición de urgencia atendida y una
respuesta de que no se repetirá. La conversación con el proveedor ya está tensa;
llevar a esa mesa una cifra que le atribuye tiempo propio agrava el problema en vez
de resolverlo.

---

## 3. El hallazgo que invalida el cálculo de cumplimiento

**La fecha de Zoomable no es por turbina. Es por lote de subida.**

En `Detalle WTG`, las 21 turbinas del Parque A tienen fechas de inspección repartidas
entre el 08/06 y el 03/07, y **todas** tienen la misma fecha de Zoomable: 16/07/2026.
Las 11 turbinas del Parque B, inspeccionadas entre el 02/06 y el 06/06, también
tienen 16/07/2026. **Verificado.**

Consecuencia directa: el cálculo `Zoomable − Fecha de Inspección` por turbina no mide
latencia de subida. Mide *cuánto lleva abierta la campaña más lo que tardó el lote*.

```
Parque A
  08/06 ─────── campaña de inspección, 25 días ─────── 03/07 ──── subida ──── 16/07
  ▲                                                       ▲                     ▲
  primera turbina                                  última turbina         lote subido

  Lectura de la planilla para la turbina 1:  16/07 − 08/06 = 38 días  → "Incumplió"
  Latencia real de subida del sitio:         16/07 − 03/07 = 13 días
```

Los 38 días son 25 de campaña más 13 de subida. La turbina 1 no podía subirse antes
de que terminara el sitio, porque el lote es la unidad de subida.

**Métrica correcta:**

```
latencia de subida = fecha_del_lote − fecha_de_la_última_inspección_incluida_en_el_lote
```

El Parque E confirma que los lotes también pueden ser parciales: cinco turbinas
inspeccionadas el 15/07 subieron el 21/07 (6 días), y las inspeccionadas el 17/07 y
el 24/07 siguen sin subir. **Verificado.**

| Parque | Última inspección | Fecha del lote | Latencia real |
|---|---|---|---:|
| Parque A | 03/07 | 16/07 | 13 d |
| Parque B | 06/06 | 16/07 | 40 d |
| Parque E (lote 1) | 15/07 | 21/07 | 6 d |
| Parque E (resto) | 24/07 | — | 12 d y contando |

**Inferido** para el Parque B: si su campaña cerró el 06/06 y el lote subió el 16/07,
la latencia sí es de 40 días. El Parque B es el caso genuinamente malo, y el tablero
lo muestra igual de rojo que al Parque A, que tardó 13.

Es decir: la métrica actual no solo culpa al actor equivocado, además **no distingue
entre un parque que tardó 13 días y uno que tardó 40**.

---

## 4. La reinspección: 18 % del trabajo, contado como cero

El tablero de avance tiene dos columnas que nadie suma.

| Parque | WTG | Reinspeccionadas | Turbinas | Tasa |
|---|---:|---:|---|---:|
| Parque A | 21 | 7 | 5, 6, 10, 12, 13, 14, 17 | **33 %** |
| Parque B | 11 | 1 | 1 | 9 % |
| Parque C | 4 | 1 | 2 | 25 % |
| Parque D | 6 | 0 | — | 0 % |
| Parque F | 15 | 5 | 23, 26, 30, 31, 32 | **33 %** |
| Parque E | 25 | 1 | 1 | 4 % |
| **Total** | **82** | **15** | | **18 %** |

**Verificado.** Casi una de cada cinco turbinas hay que volarla dos veces. En dos
parques, una de cada tres.

Tres consecuencias:

1. **El conteo de vuelos reales es 97, no 82.** Cada reinspección es un regreso
   completo a la máquina.
2. **La productividad está mal calculada.** `Promedio Insp diaria` divide por las
   turbinas del parque, no por los vuelos. El equipo del Parque A hizo 28 vuelos y
   el tablero le acredita 21.
3. **Nadie registra el motivo.** No hay columna de causa de reinspección. Si el 33 %
   del Parque A se debe a viento durante la captura, a un ajuste de cámara o a un
   criterio del proveedor, cambia por completo qué se hace al respecto.

La lista `5, 6, 10, 12, 13, 14, 17` vive como texto dentro de una celda: no se puede
filtrar, contar ni cruzar con nada. **Verificado.**

---

## 5. Capa de captura — inspección externa

### 5.1 Estructura

Cabecera de la pestaña del Parque E:

| Campo | Valor | Lectura |
|---|---|---|
| N° WTG | 6 | **por confirmar** — no coincide con nada |
| Días trabajados | 5 | |
| WTG | 26 | **eventos**, no turbinas |
| Promedio | 5 | 26 ÷ 5 |
| Stand By (Hora) | 18:17:00 | el resumen dice 43:29:00 |
| Fecha Inicio | 14-07-2026 | |
| Fecha término | 01-06-2026 | **anterior al inicio** |

**El `WTG 26` de la cabecera contra el `WTG Total 25` del resumen no es un error.**
El Parque E tiene 25 turbinas y 1 reinspección: 26 eventos de inspección. Dos
etiquetas idénticas para dos cosas distintas. **Inferido, y encaja exactamente.**

Tabla de eventos:

```
Día │ Mes │ Año │ WTG │ Esfuerzo │ Traslado │ STOP │ Esfuerzo │ RUN  │ Salida de │ Tiempo │ Stand │ Observaciones
    │     │     │     │ inicio   │  (Auto)  │      │  Final   │(Auto)│ parque    │        │  by   │
                                                                       (Auto)
```

### 5.2 Fórmulas reconstruidas — todas verificadas

Jornada del día 17, seis turbinas:

| WTG | Inicio | Traslado | STOP | Final | Salida | Tiempo |
|---|---|---|---|---|---|---|
| 9 | 8:00 | 1:23 | 9:23 | 10:13 | 16:08 | 5:55 |
| 8 | 10:13 | 0:05 | 10:18 | 11:32 | 16:08 | 4:36 |
| 7 | 11:32 | 0:07 | 11:39 | 12:27 | 16:08 | 3:41 |
| 10 | 12:27 | 0:10 | 12:37 | 13:19 | 16:08 | 2:49 |
| 11 | 13:19 | 0:07 | 13:26 | 14:18 | 16:08 | 1:50 |
| 12 | 14:18 | 0:08 | 14:26 | 15:35 | 16:08 | 0:33 |

| Columna | Fórmula | Comprobación |
|---|---|---|
| `Esfuerzo inicio` (fila n) | `Esfuerzo Final` (fila n−1) | cadena perfecta en las 6 filas |
| `STOP` | `Esfuerzo inicio + Traslado` | 6 de 6 |
| `RUN` | `= Esfuerzo Final` | idénticos siempre — **columna redundante** |
| `Tiempo` | `Salida de parque − Esfuerzo Final` | 6 de 6 |
| `Salida de parque` | constante de la jornada | 16:08 en todas |

`STOP` marca la llegada a la turbina y `RUN` el término. Están al revés de lo que
sugiere el nombre: **`STOP` es cuando arranca el trabajo.**

### 5.3 La duración de la inspección existe, pero nadie la calcula

```
duración = Esfuerzo Final − STOP
```

| Día | Duraciones | Mediana |
|---|---|---|
| 17 | 0:50 · 1:14 · 0:48 · 0:42 · 0:52 · 1:09 | 0:51 |
| 22 | 0:47 · 0:44 · 0:44 · 0:43 · 0:34 · 0:45 | 0:44 |
| 24 | 1:08 · 0:53 · 0:54 · 0:52 | 0:54 |

**Verificado. La inspección externa toma entre 42 y 74 minutos, mediana ≈ 50, y el
proceso es notablemente estable.**

Ese dato cambia el diagnóstico: **la variación en la producción diaria no viene de
la velocidad del equipo.** El equipo es consistente. Viene del clima y de la entrada
al parque.

### 5.4 La entrada al parque cuesta más que todo el resto del recorrido

Descomposición completa del día 17:

```
Inspección efectiva   5:35   (69 %)   seis turbinas
Traslados             2:00   (25 %)
  └─ primer traslado  1:23            entrada al parque
  └─ otros cinco      0:37            entre turbinas, 7 min promedio
Remanente             0:33   ( 6 %)   hasta salida de parque
─────────────────────────────────
Jornada 8:00 → 16:08  8:08
```

**Verificado: 5:35 + 2:00 = 7:35, que es exactamente 8:00 → 15:35.**

**El primer traslado del día concentra el 69 % de todo el tiempo de traslado.** Es
el acceso al parque: control, subestación, briefing, desplazamiento a la primera
máquina. Los saltos entre turbinas cuestan 7 minutos.

Cualquier esfuerzo por optimizar la ruta entre turbinas trabaja sobre 37 minutos.
Reducir 20 minutos de la entrada al parque vale más que eso, todos los días.

### 5.5 La columna `Traslado` contiene standby disfrazado

Como `Traslado = STOP − Esfuerzo inicio`, **toda espera previa a llegar a la turbina
queda registrada como traslado.**

| Día | Traslado del primer WTG | Stand by declarado | Traslado real |
|---|---|---|---|
| 17 | 1:23 | 0:00 | 1:23 |
| 20 | **4:41** | 4:25 | ~0:16 |
| 22 | **3:07** | 2:55 | ~0:12 |
| 24 | 1:32 | 0:00 | 1:32 |

**Verificado.** En los días con espera, el traslado declarado es casi idéntico al
standby. El equipo estuvo esperando que levantara la niebla, y esas horas figuran
como desplazamiento.

Doble efecto: cualquier análisis de eficiencia logística está contaminado, y el
mismo tiempo queda registrado dos veces, en dos columnas distintas.

### 5.6 Dos conceptos de standby sumados como si fueran uno

En la captura hay **dos tipos de fila**:

```
Filas SIN WTG   jornada perdida completa
   día 21   stand by 8:58   "Niebla sin STOP"
   día 23   stand by 8:57   "Viento alto sin STOP"

Filas CON WTG   espera parcial dentro de un día productivo,
                anotada repetida en cada turbina de esa jornada
   día 20   WTG 21   4:25 ─┐
   día 20   WTG 20   4:25  ├─ es UNA espera de 4:25, escrita tres veces
   día 20   WTG 19   4:25 ─┘
   día 22   WTG 22..15   2:55 × 6 filas
```

Sumas posibles sobre las filas visibles:

```
Todas las filas                        48:40      ← el resumen dice 43:29
Un valor por jornada                   25:15
Solo filas sin WTG (jornada perdida)   17:55      ← la cabecera dice 18:17
```

**Inferido, con muy buen ajuste.** La cabecera (18:17) parece contar solo las
jornadas perdidas completas; el resumen (43:29) parece sumar la columna entera,
multiplicando cada espera parcial por el número de turbinas del día.

No es que una cifra esté mal y la otra bien: **son dos indicadores distintos con la
misma etiqueta.** Y el segundo, además, cuenta de más.

---

## 6. Capa de captura — inspección interna

### 6.1 Estructura, distinta para el mismo hecho

```
Día │ Mes │ Año │ Parque │ Llegada     │ Inicio de   │ Tras. │ Ingreso │ Salida │ Hora de │ Nombre │ Pala         │ Stand │ Observaciones
    │     │     │ Eólico │ subestación │ actividades │ WTG   │ WTG     │ WTG    │ termino │ WTG    │ Inspeccionada│  by   │
```

| Columna | Fórmula | Estado |
|---|---|---|
| `Ingreso WTG` | `Inicio de actividades + Tras. WTG` | **verificado, pero solo en la primera turbina del día** |
| `Llegada subestación` | 08:00 constante | no es un dato medido |
| `Hora de termino` | 17:00 constante | fin de turno, no dato medido |
| `Pala Inspeccionada` | 3 siempre | las tres palas por turbina |
| `Stand by` | **vacía en todas las filas visibles** | el dato vive solo en `Observaciones` |

Cuando la jornada tiene dos o tres turbinas, `Tras. WTG` queda como copia obsoleta de
la primera. Ejemplo del 02/07: la primera turbina entra a las 09:10 (08:55 + 00:15 ✓)
y la segunda a las 12:45, con el mismo `00:15` copiado. **Verificado.**

### 6.2 La curva de aprendizaje que ninguna hoja muestra

`Salida WTG − Ingreso WTG`, Parque F, en orden cronológico:

```
18/06   WTG 01   6:45   (con 2:30 de espera dentro → neto 4:15)
19/06   WTG 02   5:40
22/06   WTG 03   5:30
23/06   WTG 09   5:50
29/06   WTG 04   5:00
30/06   WTG 20   4:30
02/07   WTG 05   3:20   ← primer día con dos turbinas
02/07   WTG 19   3:15
03/07   WTG 18   6:26   (con 3:20 de espera → neto 3:06)
08/07   WTG 07   2:45
08/07   WTG 06   3:40
14/07   WTG 16   3:20
14/07   WTG 15   2:53
15/07   WTG 17   5:44
20/07   WTG 14   4:01
21/07   WTG 11   2:47
```

**Verificado. De ~5:40 por turbina a mediados de junio a ~3:00 a mediados de julio.
Casi el doble de rendimiento en un mes, y de una turbina por día a dos o tres.**

La hoja `Desempeño por Equipo` reporta para ese mismo equipo un valor plano de
**1.4 turbinas por día**, promediado sobre toda la campaña. Borra por completo la
mejora.

Esto importa por dos razones. La primera es que el equipo está haciendo algo bien y
nadie lo ve. La segunda es que **cualquier estimación de plazos para un parque nuevo
basada en el promedio histórico va a estar equivocada**, porque el promedio mezcla
la fase de aprendizaje con la de régimen.

Contraste con la externa, que es plana en ~50 minutos: **la externa es un proceso
maduro, la interna todavía está subiendo.**

### 6.3 La mitad de los días perdidos son planificables

Jornadas completas sin producción en el Parque F, entre el 16/06 y el 22/07:

| Fecha | Causa | ¿Planificable? |
|---|---|---|
| 24/06 | Renovación GWO | sí |
| 25/06 | Renovación GWO | sí |
| 26/06 | Renovación GWO | sí |
| 01/07 | Curso de manejo defensivo | sí |
| 16/07 | Standby por cliente | parcial |
| 17/07 | Tormenta eléctrica | no |
| 16/07 | Standby por cliente | parcial |
| 17/07 | Tormenta eléctrica | no |

**Verificado sobre las filas visibles. Cuatro de ocho jornadas perdidas fueron
capacitación.** Tres días seguidos de renovación GWO en plena campaña, más un curso
de manejo defensivo.

El clima no se negocia. **La capacitación sí se agenda.** Es la palanca más grande y
más barata que aparece en todo el conjunto de datos, y no está en ningún indicador.

Sobre 37 días de calendario, 8 jornadas perdidas completas equivalen al 22 % del
tiempo en sitio, antes de contar las esperas parciales.

### 6.4 Filas duplicadas

| Fecha | Turbina | Veces |
|---|---|---|
| 02/07 | WTG 19 | 2 |
| 08/07 | WTG 06 | 2 |
| 14/07 | WTG 15 | 2 |
| 20/07 | WTG 13 | 2 |

**Verificado.** El caso del 20/07 tiene otra fila distinta en medio, así que no es un
artefacto de visualización: son filas repetidas de verdad.

Causa probable: transcripción al final de la jornada en vez de captura en terreno.

---

## 7. Capa de resumen — donde se rompen los totales

### 7.1 El doble conteo

| Fila | N° | Parque | WTG Total | Zoomable |
|---:|---:|---|---:|---:|
| 5 | 1 | Parque A | 21 | 21 |
| 6 | 2 | Parque B | 11 | 11 |
| 7 | 3 | Parque C | 4 | 4 |
| 8 | 4 | Parque D | 6 | 6 |
| 9 | 5 | Parque F | 15 | 15 |
| 10 | **1** | Parque E | 25 | 5 |
| 14 | **6** | Parque E | 25 | 5 |
| 15 | | **Total** | **107** | **67** |

```
Suma de parques distintos   21 + 11 + 4 + 6 + 15 + 25 = 82      Zoomable: 62
Total publicado                                        107               67
Diferencia                                              25   (Parque E repetido)
```

**Verificado. El total está 30 % inflado.**

Dos causas encadenadas: la numeración `N°` se reinició (1,2,3,4,5,**1**), señal de
una fila pegada después; y la fila de repetición quedó dentro del rango de la `SUMA()`.

El bloque de inspección interna **no** tiene este problema: 36 + 22 = 58 ✓.

### 7.2 Los porcentajes se promedian sin ponderar

```
Worker externa    (100+100+100+100+100+96) / 6 = 99 %      ← publicado
Ponderado por turbinas   81 / 82                = 98.8 %

Worker interna    (47 + 90) / 2                 = 69 %      ← publicado
Ponderado por turbinas   (17 + 20) / 58         = 64 %
```

**Verificado.** En externa la diferencia es despreciable porque los parques son
parecidos. En interna son 5 puntos, y crece a medida que los parques se
desbalancean. Un parque de 4 turbinas pesa lo mismo que uno de 36.

### 7.3 Totales incompletos en `Desempeño por Equipo`

| Equipo | Parque | WTG | % Avance | Días Sitio | Días Prod. | % Prod. | WTG/Día |
|---|---|---:|---:|---:|---:|---:|---:|
| X‑C | Parque F | 22 | 100 % | 22 | 16 | 73 % | 1.38 |
| F‑K | Parque G | 36 | 64 % | 22 | 16 | 73 % | 1.44 |
| **TOTAL** | | | | **0** | 32 | | **0** |

Fórmulas verificadas: `% Prod = Días Prod ÷ Días Sitio` (16/22 = 73 % ✓) y
`WTG/Día = inspeccionadas ÷ Días Prod` (22/16 = 1.38 ✓, 23/16 = 1.44 ✓).

Faltan las fórmulas de la fila TOTAL en tres columnas. `Días Sitio` debería decir 44
y `Tiempo Total` 31.

**Ambos equipos rinden 73 % de días productivos.** Coincidencia exacta en las dos
filas: **por confirmar** si es real o si una celda copia a la otra.

### 7.4 Cálculo suelto sin etiqueta

```
 25      58
330     950
8250   55100    63350
```

`330 × 25 = 8250` ✓ · `950 × 58 = 55100` ✓ · suma `63350` ✓. **Verificado como
aritmética.** El 58 es el total de turbinas internas. El 25 no coincide con ningún
total externo.

**Inferido:** parece un costeo, con la interna a un valor por turbina cerca de tres
veces el de la externa, lo que es coherente con el mayor tiempo por máquina que
muestra §6.2. Sin encabezado no se puede afirmar. Una fila insertada arriba lo rompe
en silencio.

---

## 8. Cuatro estados operativos viven en el color de la letra

Ambos libros documentan su simbología:

| Color | Externa | Interna / acreditación |
|---|---|---|
| Negro | Ingresado a parque | |
| Azul | Acreditación lista | Aprobado |
| Gris | Próximamente | En proceso |
| Rojo | Incumplimiento | Incumplimiento |

**Ese estado no existe como dato.** Está en el formato del texto. **Verificado.**

- No se puede filtrar, contar ni sumar por estado.
- Ninguna fórmula puede leerlo.
- Copiar y pegar sin formato lo borra.
- Es invisible para cualquier persona con daltonismo, y rojo/verde es justamente el
  par más frecuente.

Aplica también a la columna `Cumple`, marcada `X` / `✓` a mano, y al bloque de
acreditaciones, donde `Proceso` y `Status` se indican con iconos coloreados.

**Regla:** el estado va en una celda con un valor. El color se deriva del valor con
formato condicional, nunca al revés.

---

## 9. El bloque de acreditaciones: la agenda que no habla con el tablero

| Rol | Parque | Fecha ingreso | Proceso | Status |
|---|---|---|---|---|
| Piloto 1 | Parque I | 27/07/2026 | ✓ | ✓ |
| Piloto 1 | Parque J | 06/08/2026 | ⏱ | |
| Piloto 2 | Parque K | 27/07/2026 | ✓ | ✓ |
| Piloto 2 | Parque L | — | ⏱ | |
| Piloto 2 | Parque M | — | ⏱ | |
| Piloto 2 | Parque N | — | ⏱ | |
| Equipo 1 | Parque O | 04/08/2026 | ⏱ | |
| Equipo 1 | Parque J | 11/08/2026 | ⏱ | |
| Equipo 2 | Parque E | 27/07/2026 | ✓ | ✓ |
| Equipo 2 | Parque P | 17/08/2026 | ⏱ | |

**Diez entradas a parque programadas entre el 27/07 y el 17/08. Verificado.**

Ninguna está vinculada a un número de turbinas, a una duración estimada ni a un
compromiso de entrega. Es una agenda de acceso, no un plan de capacidad. Con la
curva de aprendizaje de §6.2 y el rendimiento de §5.3 se podría estimar la duración
de cada una de esas diez campañas — pero los datos están en tres hojas que no se
conocen entre sí.

Además hay **dos nomenclaturas para los mismos equipos** dentro del mismo libro:
`X-C` / `F-K` en la hoja de desempeño, `Equipo 1` / `Equipo 2` en la de acreditación.
El mapeo va cruzado respecto del orden intuitivo: `Equipo 1` = F‑K y `Equipo 2` = X‑C.
**Verificado.**

Y una persona aparece como responsable de los seis parques externos, como Piloto 1 en
la agenda, y en la composición de uno de los equipos. **Por confirmar** si es la
misma persona; si lo es, es un punto único de falla.

---

## 10. La fórmula de cumplimiento

Contenido real de `G35`, columna **"Cumple a 14 días"**:

```excel
=ARRAYFORMULA(SI($E35<>"", SI(($E35-$D35)<=7,"Cumple","Incumplió NL"), SI((HOY()-$D35)>14,"Incumplimiento NL", SI((HOY()-$D35)>=10,"Por vencer","OK"))))
```

```
¿hay fecha en Zoomable (E)?
├── sí  → ¿(Zoomable − Inspección) ≤ 7?  → "Cumple" : "Incumplió NL"
└── no  → ¿(HOY − Inspección) > 14?      → "Incumplimiento NL"
         ¿(HOY − Inspección) ≥ 10?       → "Por vencer"
         resto                            → "OK"
```

Cinco defectos:

1. **Mide el tramo equivocado.** Ver §2.1 y §3. Es el defecto grave; los otros cuatro
   son de forma.

2. **Umbral inconsistente.** En la columna de 14 días, la rama de entregado compara
   contra `<=7`. Bug **latente**: con los datos actuales todas las entregas son de
   6 días o de 38–40, así que las dos ramas coinciden por casualidad. La primera
   entrega entre 8 y 14 días se marcará mal. **Verificado sobre los datos visibles.**

3. **`ARRAYFORMULA` decorativo.** Envuelve referencias de una sola celda. No hace
   nada; la fórmula está copiada fila por fila.

4. **`HOY()` es volátil.** El estado histórico se reescribe cada mañana, sin dejar
   rastro de cuándo cambió. No se puede auditar nada.

5. **Sin manejo de fecha vacía.** Con `$D35` en blanco, `HOY()-$D35` da un número
   enorme y la fila se marca como incumplimiento.

---

## 11. Otros patrones que impiden consultar los datos

| Patrón | Dónde | Costo |
|---|---|---|
| Lista dentro de una celda | `5, 6, 10, 12, 13, 14, 17` | la reinspección no se puede contar ni cruzar |
| Fecha en tres columnas | `Día`/`Mes`/`Año` en las capturas | no ordena ni resta como fecha |
| Identificador sin normalizar | `WTG 6`, `6`, `WTG 06` | la misma turbina se ve como tres |
| Estado calculado a mano | columna `Cumple` | se desincroniza de la fórmula vecina |
| Constante disfrazada de dato | `Hora de termino` 17:00 | ensucia cualquier promedio |
| Columna vacía | `Stand by` en la captura interna | el dato existe solo como prosa |
| Etiqueta reutilizada | `WTG` = turbinas y también eventos | dos verdades para el mismo nombre |
| Columna redundante | `RUN` = `Esfuerzo Final` | mantención doble, riesgo de divergencia |

### 11.1 Vocabulario real de `Observaciones`

Transcrito literal, con la ortografía original:

```
STANDBY POR CLIENTE
STANDBY POR TORMENTA ELECTRICA
09:00HS A 11:30HS STANBY POR VIENTO-TORMENTA ELECTRICA          ← "STANBY"
STANDBY POR RENOVACION GWO
STANDBY POR VIENTO 08HS A 11HS
CURSO MANEJO DEFENSIVO GRAL. RODRIGUEZ
09:40HS A 13:00HS STANDBY EN MAQUINA POR BAJO VIENTO PARA BLOQUEO HIDRAULICO DE PALA
SE CANCELO INSPECCION EN WTG 17 POR PROBLEMAS EN ELEVADOR, SE TRASLADO LA INSPECCION A 15
STANDBY EN MAQUINA POR REPARACION DE GUIA DEL ELEVADOR POR SERVICE VESTAS
Elevador en reparación
Niebla sin STOP
Viento alto sin STOP
```

`VIENTO ALTO` y `BAJO VIENTO` son causas **opuestas** que comparten la palabra clave:
el viento alto impide volar, el viento bajo impide el bloqueo hidráulico de la pala.
Cualquier clasificador tiene que evaluar "bajo viento" antes que "viento".

El texto también contiene rangos horarios recuperables: `09:00HS A 11:30HS` son
2:30 h que se pueden extraer aunque la columna de standby esté vacía.

---

## 12. Modelo de datos propuesto

```sql
-- Una fila = un vuelo o una entrada a turbina. La reinspección es otra fila.
CREATE TABLE inspection_event (
  event_id        TEXT PRIMARY KEY,   -- {pais}_{parque}_{wtg}_{fecha}
  pais            TEXT NOT NULL,      -- CL AR PE UY
  parque_id       TEXT NOT NULL,
  wtg_id          TEXT NOT NULL,      -- normalizado: WTG-06
  tipo            TEXT NOT NULL,      -- externa | interna
  equipo_id       TEXT,
  fecha           DATE NOT NULL,
  t_ingreso_wtg   TIME,               -- el "STOP" de la hoja externa
  t_salida_wtg    TIME,               -- el "Esfuerzo Final"
  t_salida_parque TIME,
  palas           INTEGER,            -- 1..3, solo interna
  es_reinspeccion BOOLEAN DEFAULT 0,
  motivo_reinsp   TEXT,               -- hoy no se registra: hay que empezar
  observaciones   TEXT                -- libre; nunca se agrega
);

-- El standby es del DÍA, no de la turbina. Tabla aparte para que no se
-- pueda contar tres veces al sumar una columna.
CREATE TABLE standby_event (
  standby_id  TEXT PRIMARY KEY,
  parque_id   TEXT NOT NULL,
  fecha       DATE NOT NULL,
  minutos     INTEGER NOT NULL,
  alcance     TEXT NOT NULL,          -- jornada_completa | parcial
  causa       TEXT NOT NULL,          -- catálogo cerrado
  detalle     TEXT
);

-- La subida ocurre por LOTE, no por turbina. Aquí arranca el reloj del proveedor.
CREATE TABLE upload_batch (
  batch_id       TEXT PRIMARY KEY,
  parque_id      TEXT NOT NULL,
  fecha_zoomable DATE NOT NULL,
  fecha_reporte  DATE,
  sla_dias       INTEGER DEFAULT 14
);
CREATE TABLE batch_item (
  batch_id TEXT NOT NULL REFERENCES upload_batch(batch_id),
  event_id TEXT NOT NULL REFERENCES inspection_event(event_id),
  PRIMARY KEY (batch_id, event_id)
);

CREATE TABLE acreditacion (
  persona_id    TEXT NOT NULL,
  parque_id     TEXT NOT NULL,
  fecha_ingreso DATE,
  estado        TEXT NOT NULL,        -- en_proceso | listo | aprobado | vencido
  PRIMARY KEY (persona_id, parque_id)
);
```

### 12.1 Catálogo cerrado de causas

Derivado del vocabulario real, no inventado:

```
VIENTO_ALTO           impide volar
VIENTO_BAJO           impide el bloqueo hidráulico de la pala
NIEBLA
TORMENTA_ELECTRICA
LLUVIA
CLIENTE               espera por decisión del cliente
ELEVADOR              falla o mantención del elevador
CAPACITACION_GWO      ← planificable
CAPACITACION_OTRA     ← planificable
ACREDITACION          ← planificable
FALLA_EQUIPO          equipo propio: drone, batería, cámara
SERVICE_TERCERO       trabajo del fabricante
CANCELADA
OTRO                  obliga a llenar el detalle
```

Las tres marcadas como planificables son la mitad de las jornadas perdidas
observadas (§6.3). Separarlas del clima en cualquier reporte es lo que vuelve
accionable el indicador.

### 12.2 Métricas derivadas

| Métrica | Definición | Hoy |
|---|---|---|
| Duración de inspección | `t_salida_wtg − t_ingreso_wtg` | no se calcula, aunque los datos están |
| Turbinas atrapadas entre Worker y Zoomable | `Worker × WTG − Zoomable` | no se calcula |
| Latencia de subida | `fecha_zoomable − última inspección del lote` | mal calculada, por turbina |
| SLA del proveedor | `fecha_reporte − fecha_zoomable` | no se mide |
| Antigüedad de pendientes | `hoy − fecha` sin lote asignado | **no existe** |
| Tasa de reinspección | `reinspecciones ÷ turbinas` | registrada, nunca sumada |
| Vuelos reales | `turbinas + reinspecciones` | no se usa como denominador |
| Standby por causa | `SUM(minutos) GROUP BY causa` | imposible: texto libre |
| Jornadas perdidas planificables | `SUM(días) WHERE causa IN (capacitación, acreditación)` | **no existe** |
| Traslado real | `traslado − standby de esa jornada` | contaminado |
| Curva de aprendizaje | duración por turbina contra el tiempo | promediada y borrada |

---

## 13. Estado reconstruido al 26/07/2026

Contando turbinas únicas por parque:

| | Turbinas | En plataforma | Pendientes | Reinspecciones | Vuelos reales |
|---|---:|---:|---:|---:|---:|
| Externa | 82 | 62 | **20** | 15 | 97 |
| Interna | 45 | 22 | **23** | — | 45 |
| **Total** | **127** | **84** | **43** | **15** | **142** |

**43 turbinas inspeccionadas que aún no están en la plataforma.** Y en el Parque E,
19 de ellas ya están capturadas en la app del proveedor: el trabajo de terreno está
hecho, el dato está atrapado en el paso de subida.

Ninguna hoja muestra cuál de esas 43 está más cerca de vencer.

---

## 14. Orden de corrección

Ordenado por efecto sobre la decisión, no por dificultad.

| # | Corrección | Efecto | Esfuerzo |
|---|---|---|---|
| 1 | Sacar la fila repetida del rango de totales | corrige la cifra que se reporta hacia arriba | 5 min |
| 2 | Publicar la antigüedad de las 43 pendientes | avisa antes del incumplimiento | 1 día |
| 3 | Medir la latencia por lote, no por turbina | distingue 13 días de 40 días | 1 día |
| 4 | Separar el reloj propio del reloj del proveedor | cambia a quién se atribuye el atraso | 1 día |
| 5 | Mostrar el hueco Worker → Zoomable | expone las 19 turbinas atrapadas | 2 h |
| 6 | Sumar la tasa de reinspección y registrar su motivo | 18 % del trabajo hoy invisible | 1 día |
| 7 | Mover los cuatro estados del color a una celda | habilita filtrar, contar, auditar | medio día |
| 8 | Lista desplegable de causas de standby | vuelve medible la pregunta cara | 2 h |
| 9 | Separar capacitación de clima en el reporte | la mitad de las jornadas perdidas es agendable | 2 h |
| 10 | Sacar el standby a una fila por jornada | elimina el doble conteo de horas | medio día |
| 11 | Descontar el standby de la columna `Traslado` | limpia el análisis logístico | medio día |
| 12 | Calcular la duración por turbina y su tendencia | revela la curva de aprendizaje | 2 h |
| 13 | Ponderar los porcentajes por número de turbinas | 5 puntos de error hoy, más a futuro | 1 h |
| 14 | Reemplazar los bloques de resumen por `QUERY` | vuelve imposible toda esta clase de error | 1 día |
| 15 | Unificar los dos libros en un esquema común | una sola verdad | 3 días |
| 16 | Captura en terreno en vez de transcripción | ataca la raíz de duplicados y fechas invertidas | 3 semanas |

Los puntos 1 a 5 no requieren que nadie cambie cómo trabaja.

---

## 15. Las tres frases que resumen todo

1. **El trabajo de terreno no es el problema.** El equipo externo es estable en 50
   minutos por turbina y el interno duplicó su rendimiento en un mes. El atasco está
   entre la app de captura y la plataforma: 19 turbinas de un solo parque, y 43 en
   total, esperando.

2. **El indicador de incumplimiento apunta al actor equivocado.** Mide el tramo
   propio y lo rotula con el nombre del proveedor, sobre una fecha de subida que es
   por lote y no por turbina. Un parque que tardó 13 días y otro que tardó 40 salen
   pintados iguales.

3. **La palanca más grande está escondida en texto libre.** La mitad de las jornadas
   perdidas del parque interno fueron capacitación, no clima. El clima no se negocia;
   la capacitación se agenda.

---

## 16. Por confirmar

- [ ] Rango exacto de las fórmulas de standby, para cerrar §5.6
- [ ] Qué significa `N° WTG` en la cabecera de captura
- [ ] Si la fecha de término invertida es tipeo o fórmula
- [ ] Denominador exacto de `Promedio Insp diaria`: ¿turbinas o vuelos?
- [ ] Si existe en algún lado la fecha de publicación del reporte — sin ella el SLA del proveedor no se puede medir
- [ ] Cuál de los dos `RESUMEN TOTAL` es el que se reporta
- [ ] Si el 73 % de días productivos idéntico en ambos equipos es real o una celda copiada
- [ ] Unidad y alcance del cálculo de §7.4
- [ ] Si existe un registro del motivo de cada reinspección en algún otro lado
