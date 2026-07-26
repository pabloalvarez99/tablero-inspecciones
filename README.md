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

## Uso

Abre `index.html`. Doble clic basta — no requiere instalar nada.

1. En la planilla, selecciona el detalle **incluyendo la fila de encabezados** y copia.
2. Pega en el recuadro. El análisis corre solo.
3. Revisa el mapeo de columnas. Lo que detectó solo queda con borde verde.
4. Ve a la pestaña **Informe** y copia el texto.

También acepta arrastrar un `.csv` o `.tsv` (Archivo › Descargar › Valores separados
por comas).

El botón **Datos de ejemplo** carga un conjunto ficticio con problemas plantados a
propósito, para ver cómo se comporta sin usar información real. Agregar `?demo` a la
dirección lo carga solo — sirve para compartir un enlace que se explica por sí mismo.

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

**Standby por causa.** Clasificado desde el texto libre de observaciones con reglas
de coincidencia, sin cambiar cómo se escribe hoy. Cuando la columna de standby viene
vacía, extrae los rangos horarios del propio texto: `09:00HS A 11:30HS` → 2:30 h.

Las causas salen del vocabulario real de las planillas. `VIENTO_ALTO` y `VIENTO_BAJO`
son causas opuestas que comparten palabra clave — el viento alto impide volar, el
viento bajo impide el bloqueo hidráulico de la pala — y el clasificador las
distingue.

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

### Estructura

```
index.html                    la aplicación completa
docs/modelo-planillas.md      ingeniería inversa del sistema actual
```

`docs/modelo-planillas.md` reconstruye cómo funcionan las planillas hoy: fórmulas
verificadas celda por celda, el modelo de datos implícito, dónde se rompen los
totales y por qué. Es el documento de fondo; el tablero es la herramienta que sale
de él.

### Pruebas

La lógica de cálculo está cubierta por un arnés que carga el archivo, extrae las
funciones y las ejercita con casos derivados de las planillas reales: 73 pruebas
sobre fechas latinas, duraciones de más de 24 h, el clasificador de causas, el mapeo
difuso de encabezados, la detección de lotes, la reinspección y el doble conteo.

---

## Manejo de datos

Las planillas contienen nombre del cliente final, nombres de parques, nombres de
personas y métricas de desempeño individual. Es información comercial confidencial.

- El tablero no envía nada a ninguna parte. Es seguro pegarle datos reales.
- No subas capturas ni exportaciones a repositorios, portafolios ni presentaciones.
- Trabaja sobre una copia de la planilla, nunca sobre la original.
- Al compartir hallazgos fuera del equipo, sustituye nombres por `Parque A`,
  `Cliente X`, `Equipo 1`.
