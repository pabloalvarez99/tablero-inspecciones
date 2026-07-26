# Tablero de Inspecciones

Auditoría y control de campañas de inspección de aerogeneradores, a partir de las
planillas que el equipo ya usa.

Se pega el detalle desde Google Sheets y devuelve, en un segundo: los errores de
datos con número de fila, los totales recalculados, la antigüedad de lo que está
pendiente de subir, y la separación entre el tiempo propio y el compromiso del
proveedor.

**Los datos se procesan dentro del navegador. No hay servidor, no hay subida, no hay
llamadas de red.** El archivo funciona igual abierto desde el escritorio sin conexión.

---

## Las dos piezas

| | Dónde corre | Para qué |
|---|---|---|
| **`index.html`** | navegador, se abre con doble clic | investigar: auditar, proyectar, armar el informe |
| **`apps-script/`** | dentro de Google Sheets | no olvidarse: revisa solo todos los días y avisa por correo |

El tablero se usa cuando alguien quiere mirar. El script corre aunque nadie lo abra.

---

## Uso del tablero

Abre `index.html`. Doble clic basta — no requiere instalar nada.

1. En la planilla, selecciona el detalle **incluyendo la fila de encabezados** y copia.
2. Pega en el recuadro. El análisis corre solo.
3. Revisa el mapeo de columnas. Lo que detectó solo queda con borde verde.
4. Ve a la pestaña **Informe** y copia el texto.

### Abrir el `.xlsx` directamente

También acepta arrastrar el libro tal cual lo descargan, sin exportar a CSV primero.

**Lee `.xlsx` sin ninguna librería.** Un xlsx es un ZIP con XML adentro, y el navegador
ya trae todo lo necesario: `DecompressionStream` para inflar y `DOMParser` para leer.
Resuelve cadenas compartidas, convierte los seriales de fecha a fechas de verdad
(45810 → 08/06/2026), rellena las celdas ausentes y respeta el orden de columnas por
referencia (`AB12` → columna 27).

**Cada hoja con datos entra como una fuente aparte.** Un libro con una pestaña por
parque se carga entero; las que no sirvan se quitan de la tira de fuentes.

También acepta `.csv` y `.tsv`, uno o varios a la vez.

### Los dos libros a la vez

Externa e interna tienen esquemas distintos, así que **cada fuente conserva su propio
mapeo de columnas**.

Pega la primera y presiona **Analizar**. Pega la segunda y presiona **Agregar como
fuente**. Aparece una tira de fuentes donde cada una se puede etiquetar como `externa`
o `interna`.

La etiqueta importa: la misma turbina inspeccionada por fuera y por dentro el mismo día
es **trabajo distinto**. Con el tipo puesto cuentan como dos campañas separadas; sin él,
se marcaría como duplicado.

### Enlaces

- `?demo` carga el ejemplo solo — sirve para mandar un enlace que se explica por sí mismo
- `?tab=proyeccion` abre una pestaña concreta; combinables: `?demo&tab=subidas`

El botón **Datos de ejemplo** carga un conjunto ficticio con problemas plantados a
propósito, para ver cómo se comporta sin usar información real.

### Columnas que reconoce

Obligatorias: **parque** y **turbina**. Todo lo demás es opcional y habilita más
análisis a medida que aparece.

| Columna | Nombres que reconoce | Para qué |
|---|---|---|
| Parque | `Parque`, `Parque Eólico`, `Sitio` | agrupación |
| Turbina | `WTG`, `Nombre WTG`, `Turbina` | identidad, se normaliza a `WTG-06` |
| Fecha inspección | `Fecha de Inspección`, `Fecha` | relojes y antigüedad |
| Día / Mes / Año | columnas sueltas | se combinan si no hay una fecha entera |
| Fecha en plataforma | `Zoomable`, `Subida` | detección de lotes, latencia |
| Fecha reporte | `Reporte`, `Informe` | SLA del proveedor |
| Ingreso / Salida turbina | `STOP` / `Esfuerzo Final`, `Ingreso WTG` / `Salida WTG` | duración real de la inspección |
| Standby | `Stand by`, `Horas Stand By` | horas no productivas |
| Observaciones | `Observaciones`, `Notas` | clasificación de causas |
| Equipo | `Equipo`, `Responsable`, `Piloto` | comparación entre cuadrillas |
| Palas | `Pala Inspeccionada` | validación 1–3 |

---

## Qué revisa

**Errores**

- Filas duplicadas por parque + turbina + fecha
- Fechas invertidas: subida anterior a la inspección, reporte anterior a la subida
- Filas sin parque o sin turbina

**Avisos**

- Fechas ilegibles, futuras, o ambiguas cuando día y mes son ambos ≤ 12
- Standby sin causa reconocible
- Standby repetido en varias filas de la misma jornada, que al sumar la columna se
  cuenta varias veces
- Duraciones imposibles, palas fuera del rango 1–3

**Informativo**

- Reinspecciones: la misma turbina con más de una fecha
- Filas de resumen o total mezcladas con los datos, que es la causa típica del doble
  conteo en las sumas

---

## Qué calcula que la planilla no calcula

**Antigüedad de lo pendiente.** Cada turbina inspeccionada que todavía no aparece en
la plataforma, ubicada sobre una escala de días con la línea de límite cruzada
encima. Es el único indicador que avisa antes de que ocurra el incumplimiento.

**Latencia por lote, no por turbina.** Las turbinas suben en lote: varias comparten
la misma fecha de plataforma. Medirlas una por una suma los días de campaña, porque
ninguna puede subir antes que el lote completo.

```
  01/06 ───────── campaña, 20 días ───────── 21/06 ──── subida ──── 26/06
    ▲                                          ▲                      ▲
  primera turbina                        última turbina           lote subido

  Lectura por turbina:   26/06 − 01/06 = 25 días
  Latencia real:         26/06 − 21/06 =  5 días
```

**Separación de los relojes.** La cadena tiene cuatro estaciones:

```
INSPECCIÓN ──t1──▸ APP DE CAPTURA ──t2──▸ PLATAFORMA ──t3──▸ REPORTE
```

El compromiso del proveedor vive en `t3` y arranca cuando el sitio completo terminó
de subir. `t1 + t2` es tiempo propio. Mezclarlos atribuye el atraso al actor
equivocado.

**Tasa de reinspección y vuelos reales.** Una turbina volada dos veces es un regreso
completo. El conteo de turbinas no lo refleja, y cualquier promedio de productividad
que divida por turbinas en vez de vuelos subestima el trabajo hecho.

**Duración real de la inspección.** Derivada de las horas de ingreso y salida de
turbina, que la planilla registra pero nunca resta.

**Descomposición de la jornada.** La planilla calcula el traslado como hora de llegada
a la turbina menos hora de inicio, así que **toda espera previa queda anotada como
desplazamiento**. En un día real: traslado declarado 4:41, standby 4:25, traslado
verdadero 0:16.

Separado el standby, aparece lo que importa: **el primer traslado del día concentra el
grueso del tiempo de desplazamiento**. Es la entrada al parque — control, subestación,
briefing. Los saltos entre turbinas cuestan minutos. Optimizar la ruta trabaja sobre
media hora; recortar la entrada trabaja sobre horas, todos los días.

**Standby por causa.** Clasificado desde el texto libre de observaciones con reglas
de coincidencia, sin cambiar cómo se escribe hoy. Cuando la columna de standby viene
vacía, extrae los rangos horarios del propio texto: `09:00HS A 11:30HS` → 2:30 h.

Las causas salen del vocabulario real de las planillas. `VIENTO_ALTO` y `VIENTO_BAJO`
son causas opuestas que comparten palabra clave — el viento alto impide volar, el
viento bajo impide el bloqueo hidráulico de la pala — y el clasificador las
distingue.

Un episodio cuenta **aunque no tenga horas anotadas**. En la captura interna la columna
de standby está vacía y el motivo vive solo en el texto: si se exigiera que hubiera
horas, una jornada perdida completa desaparecería del análisis.

---

## Proyección

La pestaña que convierte la auditoría en planificación.

**Calendario de vencimientos.** Fecha de inspección más el límite. Cada fila es un día
en que algo rompe si no se sube antes. Es aritmética sobre la cola pendiente, no una
estimación, y por eso encabeza con la frase que sirve en una reunión: *próximo quiebre
en N días*.

**Adónde se va el tiempo.** Reparto de lo medible entre inspección efectiva,
reinspección, standby por clima y standby planificable.

La separación entre clima y planificable es la que decide algo. El viento no se
negocia; capacitación y acreditación se agendan. En los datos observados, la mitad de
las jornadas perdidas completas fueron capacitación.

**Curva de aprendizaje.** Mediana de duración de la primera mitad de las inspecciones
contra la segunda, ordenadas por fecha. Una regresión sobre pocas muestras ruidosas
sobreajusta; esta comparación no.

Importa porque un promedio de campaña la borra: mezcla la fase de aprendizaje con la
de régimen, y cualquier plazo estimado con ese promedio sale equivocado para un parque
nuevo.

**Estimador de campaña.** Escribes cuántas turbinas tiene un parque y dice cuántos días
tomaría, usando el ritmo que este equipo ya demostró — no un supuesto.

Aplica el arranque más lento de las primeras jornadas y descuenta la tasa histórica de
jornadas perdidas. Devuelve un rango, no un número solo: la diferencia entre el mejor
día y el ritmo de arranque es real, y el clima la amplía.

Sirve para cotizar y para prometer plazos que se puedan cumplir.

---

## Ver las filas detrás de cada número

Todo número que se reporta hacia arriba tiene que poder rastrearse hasta las filas de
la planilla que lo produjeron.

Las cifras subrayadas con puntos se abren: pendientes, vencidas, reinspecciones, cada
causa de standby, el total de un parque. Se despliega un panel con las filas, **con su
número de fila real**, listo para abrir la planilla y verificar o corregir. Se descarga
en CSV.

Sin eso, el tablero pide un acto de fe. Con eso, es auditable.

---

## Micrográficos de antigüedad

En la tabla por parque, una columna dibuja una marca por cada turbina pendiente sobre
la escala de días, con la línea de límite cruzada.

De un vistazo se distingue el parque con cinco pendientes recientes del que tiene cinco
a punto de vencer. El número solo no lo dice.

---

## El parque en movimiento

Una turbina dibujada por cada WTG, en canvas, sin librerías.

La velocidad de giro **es el dato**: a pleno si la inspección llegó a la plataforma,
cada vez más lenta mientras espera, detenida al vencer.

No es adorno. Una máquina parada es una inspección que no está produciendo valor, y de
un vistazo se ve cuánto del parque está quieto.

---

## Ajustes

| Opción | Por defecto | Cuándo cambiarla |
|---|---|---|
| Fechas día/mes/año | activado | desactivar solo si la planilla usa formato de EE. UU. |
| Límite | 14 días | el SLA acordado con el proveedor |
| Avisar antes | 4 días | cuánta anticipación se quiere en el aviso |
| Excluir filas de resumen | activado | desactivar solo para auditar esas filas |
| Standby es del día | activado | desactivar para ver la suma cruda de la columna |

---

## Cómo está hecho

Un archivo HTML. Sin dependencias, sin build, sin gestor de paquetes, sin red.

Tipografía del sistema: Bahnschrift para los títulos, Cascadia Mono para los datos,
Segoe para la prosa. Nada se descarga, así que funciona igual sin conexión.

Tema claro y oscuro, siguiendo el del sistema, con conmutador manual. Respeta
`prefers-reduced-motion`. Responsive hasta móvil.

Lo único que se guarda en el navegador es el mapeo de columnas y la preferencia de
tema. **Los datos nunca se guardan.**

Tema claro y oscuro, navegación por flechas entre pestañas, y una hoja de impresión
que saca **todas** las pestañas al papel, no solo la visible.

### Estructura

```
index.html                    el tablero completo, un solo archivo
docs/modelo-planillas.md      ingeniería inversa del sistema actual
apps-script/
  Codigo.gs                   el validador que corre dentro de la planilla
  INSTALACION.md              paso a paso
  Formulas.md                 12 celdas de reemplazo, listas para pegar
```

`docs/modelo-planillas.md` reconstruye cómo funcionan las planillas hoy: fórmulas
verificadas celda por celda, el modelo de datos implícito, dónde se rompen los
totales y por qué. Cada afirmación va marcada como **verificado**, **inferido** o
**por confirmar**. Es el documento de fondo; todo lo demás sale de él.

### Pruebas

Un arnés carga cada archivo, extrae las funciones y las ejercita con casos derivados
de las planillas reales.

```
90 pruebas   tablero
40 pruebas   validador de Google Sheets
```

Cubren fechas latinas, duraciones de más de 24 h, el clasificador de causas, el mapeo
difuso de encabezados, la detección de lotes, la reinspección, el doble conteo, las
grafías múltiples de un mismo parque y la separación entre externa e interna.

Una de ellas demuestra el hallazgo del lote directamente: campaña de 20 días, latencia
real 5 días, lectura de la planilla 25.

---

## Ventana de vuelo

La única parte que sale a internet, y conviene entender exactamente qué manda.

Consulta el pronóstico de viento, ráfaga, lluvia y visibilidad para los sitios que
tú agregues, con umbrales que tú defines, sobre la ventana operativa de 07:00 a 18:00.
Siete días, semáforo por día.

**Qué viaja:** latitud y longitud. Nada más.
**Qué nunca viaja:** la planilla. Ni parques, ni turbinas, ni fechas, ni personas, ni
observaciones.

Usa [Open-Meteo](https://open-meteo.com), que es gratis y no pide registro ni clave.
Las coordenadas y los umbrales quedan en `localStorage` de ese navegador.

Si prefieres que la herramienta no toque la red en absoluto, no agregues ningún sitio:
el módulo queda inerte y el resto funciona igual.

### El cruce que lo justifica

El pronóstico solo no vale mucho — para eso está Windy. Lo que no existe en ninguna
parte es **cruzarlo con la cola pendiente**:

> En PE Costa hay 5 turbinas que vencen dentro de 4 días, y 3 de los próximos 4 días
> están fuera de umbral por viento.

Eso no se resuelve volando. Hay que subir lo que ya está capturado, o mover el plazo
con el cliente. Decidirlo el lunes cuesta menos que el viernes.

---

## Personalización

Botón de engranaje en la barra superior:

| Ajuste | Opciones |
|---|---|
| Tema | sistema · claro · oscuro |
| Acento | cinco colores, ajustados para ambos temas |
| Densidad de tablas | compacta · normal · amplia |
| Parque en movimiento | mostrar u ocultar |
| Animación | detener el giro sin ocultar el parque |

Todo se guarda solo en ese navegador.

### Teclado

| Tecla | Acción |
|---|---|
| `Ctrl+K` | paleta de comandos |
| `1`–`9` | saltar a una pestaña |
| `←` `→` | moverse entre pestañas cuando tienen el foco |
| `Ctrl+P` | imprimir, con todas las pestañas en el papel |
| `Esc` | cerrar |

La paleta de comandos busca entre pestañas y acciones: copiar el informe, guardar una
instantánea, cambiar el tema, actualizar el pronóstico.

---

## Comparar entre semanas

**Guardar instantánea** descarga un JSON pequeño con solo conteos: turbinas,
pendientes, vencidas, reinspecciones, standby y la antigüedad media de la cola. Sin
filas, sin observaciones, sin nombres de personas.

La próxima vez, **Comparar con instantánea** muestra los deltas:

> El atraso bajó. Comparado con la instantánea del 2026-07-19: pendientes −6,
> vencidas +1, y la antigüedad media de la cola bajó 3 días.

El archivo lo guardas tú. La herramienta no almacena nada entre sesiones salvo tus
preferencias y el mapeo de columnas.

---

## Manejo de datos

Las planillas contienen nombre del cliente final, nombres de parques, nombres de
personas y métricas de desempeño individual. Es información comercial confidencial.

- El tablero no envía nada a ninguna parte. Es seguro pegarle datos reales.
- No subas capturas ni exportaciones a repositorios, portafolios ni presentaciones.
- Trabaja sobre una copia de la planilla, nunca sobre la original.
- Al compartir hallazgos fuera del equipo, sustituye nombres por `Parque A`,
  `Cliente X`, `Equipo 1`.
