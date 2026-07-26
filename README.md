# Barlovento

Control de campañas de inspección de aerogeneradores.

Audita las planillas que el equipo ya usa y muestra lo que la hoja no muestra: turbinas
capturadas que nunca llegaron a la plataforma, totales inflados por una fila repetida,
plazos medidos desde el evento equivocado y trabajo real que nadie suma.

**Los datos se procesan en el navegador.** No hay servidor de por medio, no hay subida,
no hay cuentas.

---

## En línea

| Ruta | Qué es |
|---|---|
| [`/`](https://tablero-aerogeneradores-dss11.vercel.app) | portada |
| `/tablero` | auditoría, medición y proyección · nueve vistas |
| `/mapa` | los 75 parques eólicos de Chile en 3D |
| `/hallazgos` | el memorando navegable |
| `/prevuelo` | checklist imprimible para terreno |
| `/producto` | detalle técnico |

El tablero abre con un ejemplo cargado. Para verlo vacío: `/tablero?demo=no`.

---

## Los cinco hallazgos

Salen de reconstruir cómo funcionan las planillas reales, fórmula por fórmula. Están
documentados en [`docs/modelo-planillas.md`](docs/modelo-planillas.md), donde cada
afirmación va marcada como **verificada**, **inferida** o **por confirmar**.

**1. El total que se reporta está inflado un 30 %.** Una fila de resumen quedó dentro
del rango de la suma y un parque se cuenta dos veces: 82 turbinas publicadas como 107.

**2. El atasco no está en el terreno.** La cadena tiene cuatro estaciones, no dos:
inspección → app de captura → plataforma → reporte. La captura funciona al 96 %, pero
en un parque hay 24 turbinas capturadas y 5 en la plataforma. **19 atrapadas.**

**3. El plazo se mide desde el evento equivocado.** El compromiso del proveedor corre
desde que el sitio completo terminó de subir. La planilla mide desde cada inspección y
le atribuye tiempo propio: 38 días aparentes contra 13 reales.

**4. Una de cada cinco turbinas se vuela dos veces.** Registrado por parque, nunca
sumado. Los vuelos reales son 97, no 82, así que todo promedio que divida por turbinas
subestima el trabajo hecho.

**5. La mitad de los días perdidos se pueden agendar.** De ocho jornadas caídas, cuatro
fueron capacitación. El clima no se negocia; un curso se mueve de semana.

---

## Qué hace el tablero

**Detecta** filas duplicadas, fechas invertidas, filas de resumen dentro del rango de
suma, standby repetido en la misma jornada, grafías distintas del mismo parque y fechas
ambiguas.

**Calcula lo que las planillas no calculan:**

- antigüedad de lo pendiente de subir, con la línea de límite
- latencia por lote en vez de por turbina — distingue 13 días de 40
- los tres relojes de la cadena
- tasa de reinspección y vuelos reales
- duración de inspección derivada de las horas de ingreso y salida
- descomposición de la jornada: entrada al parque contra saltos entre turbinas
- standby por causa, separando clima de lo planificable
- curva de aprendizaje y estimador de duración de campaña

**Entra por** pegado, CSV, TSV y XLSX leído sin librerías. Varias fuentes a la vez, cada
una con su propio mapeo.

**Sale por** informe en Markdown, CSV de hallazgos, instantáneas para comparar semanas,
e impresión con todas las pestañas.

**Todo número se puede abrir** y muestra las filas que lo produjeron, con su número de
fila real en la planilla.

---

## El mapa

Los 75 parques eólicos de Chile, de Antofagasta a Magallanes, con filtro por nombre y
región.

Tres motores: terreno propio en **WebGL escrito a mano** —matrices, shaders, malla y
turbinas, sin Three.js—, satélite de Google, y tiles fotorrealistas 3D.

La velocidad de giro de cada turbina es el dato: a pleno si la inspección llegó a la
plataforma, frenando mientras espera, detenida al vencer.

Además: elevación real, viento en vivo de Windy, tiempo de viaje desde la localidad más
cercana, calidad del aire y vista satelital al pie de cada torre.

**Qué es real y qué no.** Los nombres, regiones y potencias de los parques son reales.
Las coordenadas sitúan el parque en su comuna, no cada máquina. Los datos de inspección
son **íntegramente ficticios**.

---

## También corre dentro de la planilla

`apps-script/` es un validador para Google Sheets. Revisa solo cada mañana, escribe los
hallazgos en hojas propias y manda por correo lo que está por vencer.

**Nunca escribe sobre los datos existentes.** Solo crea hojas con prefijo `_` y lee el
resto. Ver [`apps-script/INSTALACION.md`](apps-script/INSTALACION.md).

---

## Cómo está hecho

Páginas HTML autocontenidas. Sin build, sin `node_modules`, sin framework. Todo lo visual
es CSS, Canvas 2D y WebGL a mano; tipografías del sistema.

```
portada.html             portada del producto
index.html               tablero · se abre con doble clic y funciona sin conexión
mapa-3d.html             mapa 3D
hallazgos.html           memorando
checklist-prevuelo.html  checklist de terreno
presentacion.html        detalle técnico
api/                     funciones serverless · guardan las claves fuera del navegador
apps-script/             validador para Google Sheets
docs/modelo-planillas.md ingeniería inversa del sistema actual
tests/                   arneses de prueba
```

### Privacidad

La CSP es `default-src 'none'` y es verificable desde las cabeceras HTTP. Las excepciones
están acotadas:

- el módulo de clima envía **solo coordenadas** a Open-Meteo, y queda inerte si no se
  agrega ningún sitio;
- el mapa es una página aparte con su propia CSP, y el traspaso desde el tablero lleva
  solo parque, turbina, coordenadas y estado — nunca observaciones, equipos ni personas.

Ninguna clave está en el repositorio: viven en variables de entorno y solo las tocan las
funciones de `/api`.

### Pruebas

```
node tests/todas.mjs

tablero      lógica del tablero               427 ok
apps-script  validador de Google Sheets       178 ok
mapa         resumen por parque               220 ok
checklist    huella pre-vuelo                  27 ok
xlsx         lector de .xlsx en Chrome real    33 ok
clima        integración con Open-Meteo        21 ok

906 pruebas ok, 0 fallas
```

`xlsx` necesita Chrome instalado. `clima` necesita conexión.

---

## Manejo de datos

Las planillas reales contienen nombre del cliente final, parques, personas y métricas de
desempeño individual.

- El producto no envía nada a ninguna parte. Es seguro pegarle datos reales.
- No subas capturas ni exportaciones a repositorios ni presentaciones.
- Trabaja sobre una copia de la planilla, nunca sobre la original.
- Al compartir hallazgos fuera del equipo, sustituye nombres por `Parque A`, `Cliente X`.
