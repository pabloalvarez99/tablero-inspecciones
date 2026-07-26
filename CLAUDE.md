# Tablero de Inspecciones — instrucciones del proyecto

## Objetivo

Herramienta real para un equipo de inspección de aerogeneradores con drones, que hoy
opera sobre planillas de Google Sheets con errores documentados.

**Doble propósito.** Tiene que resolver el problema *y* demostrar de lo que se es
capaz trabajando con IA. Cada ronda debe agregar algo que un revisor técnico note:
una función nueva, un hallazgo analítico, un detalle de producto. No hay techo de
funciones; sí hay techo de bulto inútil.

La regla que resuelve el empate: **si no cambia una decisión de alguien, no va.**
Un tablero bonito que nadie usa no impresiona a nadie dos veces.

## Modo de trabajo

Loop continuo. Al terminar una ronda, empieza otra. Cada ronda:

1. Auditar honestamente qué está débil o falta
2. Priorizar por valor real, no por facilidad
3. Construir
4. **Probar con evidencia** — nunca afirmar que algo funciona sin haberlo corrido
5. Desplegar, commitear, empujar
6. Reportar en español, sin adornos, incluyendo lo que salió mal

No preguntar antes de ejecutar. Decidir y avanzar.

## Restricciones que no se negocian

**Un solo archivo.** `index.html` se abre con doble clic, sin servidor, sin build, sin
`node_modules`. Se manda por correo y funciona. Nada de Next.js, React, bundlers ni
gestores de paquetes: romperían justo lo que hace útil la herramienta.

**Cero dependencias externas.** La CSP es `default-src 'none'`. Ninguna librería de
CDN carga. Todo lo visual se hace con CSS y Canvas 2D a mano. Tipografías del sistema
únicamente (Bahnschrift, Cascadia Mono, Segoe): funciona sin conexión.

**Los datos no salen del navegador.** Es la promesa central y es verificable desde las
cabeceras HTTP. La única excepción es el módulo de clima, que envía **solo coordenadas**
a Open-Meteo, está declarado en la CSP host por host, y queda inerte si el usuario no
agrega ningún sitio. Cualquier función nueva que quiera salir a la red necesita la misma
justificación explícita y el mismo aviso visible en la interfaz.

**Nada se guarda solo.** En `localStorage` van únicamente preferencias: tema, densidad,
acento, mapeo de columnas por juego de encabezados, coordenadas y umbrales de clima.
Jamás datos de la operación.

## Confidencialidad

Las planillas reales contienen nombre del cliente final, parques, personas y métricas de
desempeño individual.

- Nunca versionar `.csv`, `.xlsx`, capturas ni exportaciones. Ya están en `.gitignore`.
- En documentación usar `Parque A…G`, `Cliente X`, `Equipo 1`.
- El repositorio es privado y se queda privado.
- Los datos de ejemplo son ficticios y llevan problemas plantados a propósito.

## Convenciones

**Idioma.** Interfaz, comentarios, commits y documentación en español. Los términos
técnicos del dominio se respetan tal cual: WTG, standby, Zoomable, GWO.

**Comentarios.** Solo donde el *porqué* no es evidente. Explican la decisión, no la
mecánica. Ejemplo bueno: *"Se agrupa por clave y no por el texto crudo: `PE Beta` y
`pe beta` son el mismo parque."*

**Copia de interfaz.** Sentence case, verbos activos, sin signos de exclamación. Los
errores dicen qué pasó y cómo arreglarlo. Un estado vacío es una invitación, no un
lamento.

**Números.** Todo número visible tiene que poder explicarse. Si el tablero dice 82 y la
planilla dice 107, hay que poder señalar la fila. Nada de truncados silenciosos: si se
recorta, se declara cuánto.

## Pruebas

Dos arneses en Node que cargan los archivos, extraen las funciones con `new Function` y
las ejercitan contra casos derivados de las planillas reales.

```
90 pruebas   index.html
40 pruebas   apps-script/Codigo.gs
21 pruebas   integración real con Open-Meteo
```

**Toda lógica nueva de cálculo lleva prueba.** Las de interfaz no, pero se verifican con
captura de pantalla headless de Chrome contra el despliegue.

Correr antes de cada commit. Si algo falla, se arregla la causa; no se ajusta la prueba
para que pase, salvo que la prueba estuviera mal — y entonces se dice.

## Arquitectura

```
index.html              tablero: parseo, validación, métricas, render, canvas
docs/modelo-planillas.md ingeniería inversa del sistema actual
apps-script/            validador que corre dentro de Google Sheets
vercel.json             cabeceras, incluida la CSP
```

Dentro de `index.html` el orden es: lectura → mapeo → conversión → clasificación →
normalización → validación → métricas → render → interfaz. Las funciones de cálculo son
puras y no tocan el DOM: por eso se pueden probar.

**Los dos programas deben converger.** Si el tablero calcula algo que importa, el
validador de Sheets debería calcularlo también — el correo diario es lo que la gente
realmente lee.

## Hallazgos que sostienen el producto

De `docs/modelo-planillas.md`. Sirven para juzgar si una función nueva aporta:

1. La fecha de plataforma es **por lote**, no por turbina. Medir turbina por turbina
   suma los días de campaña: 38 días aparentes contra 13 reales.
2. La cadena tiene **cuatro estaciones**, no dos. El atasco está entre la app de captura
   y la plataforma: 19 turbinas de un parque capturadas y no subidas.
3. **18 % de reinspección**, registrado por parque y nunca sumado. Los vuelos reales son
   97, no 82.
4. El **traslado contiene standby**: 4:41 declarados contra 0:16 reales.
5. La **entrada al parque** es el grueso del desplazamiento; la ruta entre turbinas no.
6. La mitad de las jornadas perdidas fue **capacitación**, que se agenda. El clima no.
7. Cuatro estados operativos viven en el **color de la letra** y no se pueden consultar.
8. El total publicado está **30 % inflado** por una fila repetida dentro del rango de la
   suma.

## Ideas pendientes

Sin orden de prioridad; se elige por valor en cada ronda.

- Paridad del validador de Sheets: latencia por lote y reinspección en el correo diario
- Micrográficos de antigüedad en la tabla por parque
- Reglas del clasificador de causas editables por el usuario
- Ver las filas que hay detrás de cada número
- Estimador de duración de campaña usando la curva de aprendizaje
- Normalizador de listas dentro de una celda (`"5, 6, 10, 12"` a filas)
- Checklist pre-vuelo imprimible
- Importar `.xlsx` sin librería externa (ZIP + XML a mano)
- Exportar el informe como HTML autocontenido
- Vista de campaña: línea de tiempo por parque
