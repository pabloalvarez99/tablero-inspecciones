# Checkpoint · 26 de julio de 2026

Punto de guardado. Qué está hecho, qué funciona, qué falta y cómo retomar.

Commit `151cc56` · árbol limpio · local y remoto sincronizados · desplegado y respondiendo.

---

## Dónde está todo

| | |
|---|---|
| En línea | https://tablero-iner.vercel.app |
| Con datos de ejemplo | https://tablero-iner.vercel.app/?demo |
| Mapa 3D | https://tablero-iner.vercel.app/mapa-3d.html |
| Repositorio | `pabloalvarez99/tablero-inspecciones` · privado |
| Carpeta | `C:\Users\Administrator\Desktop\tablero-iner` |

```
index.html               tablero de auditoría · 187 KB · sin dependencias
mapa-3d.html             mapa 3D · WebGL propio + Google Maps
presentacion.html        página de presentación
api/config.js            entrega la clave de navegador
api/gmaps.js             proxy de elevación, geocodificación, rutas, aire, lugares
api/streetview.js        imagen a pie de torre
apps-script/Codigo.gs    validador que corre dentro de Google Sheets
docs/modelo-planillas.md ingeniería inversa del sistema actual
tests/todas.mjs          corre las cuatro suites
CLAUDE.md                instrucciones permanentes del proyecto
```

---

## Pruebas

```
node tests/todas.mjs

tablero      lógica del tablero              96 ok
apps-script  validador de Google Sheets      51 ok
xlsx         lector de .xlsx en Chrome real  33 ok
clima        integración con Open-Meteo      21 ok

201 pruebas ok, 0 fallas
```

`xlsx` necesita Chrome instalado. `clima` necesita conexión.

---

## Qué hace el tablero

Nueve pestañas: Auditoría, Avance, Subidas, Proyección, Jornada, Ventana de vuelo,
Standby, Equipos, Informe.

**Detecta** duplicados, fechas invertidas, filas de resumen dentro del rango de suma,
standby repetido en la misma jornada, grafías distintas del mismo parque, fechas
ambiguas.

**Calcula lo que las planillas no calculan:**

- antigüedad de lo pendiente de subir, con la línea de límite
- latencia por lote en vez de por turbina — distingue 13 días de 40
- los tres relojes de la cadena: inspección → captura → plataforma → reporte
- tasa de reinspección y vuelos reales
- duración de inspección derivada de las horas de ingreso y salida
- descomposición de la jornada: entrada al parque contra saltos entre turbinas
- standby por causa, separando clima de lo planificable
- curva de aprendizaje y estimador de duración de campaña

**Entra por** pegado, `.csv`, `.tsv` y `.xlsx` leído sin librerías. Varias fuentes a la
vez, cada una con su mapeo.

**Sale por** informe en Markdown, CSV de hallazgos, instantáneas para comparar semanas,
e impresión con todas las pestañas.

---

## Infraestructura de Google

Proyecto `tablero-iner-maps`, separado de los de producción, facturación propia.

Diez APIs habilitadas: Maps JavaScript, Map Tiles, Elevation, Geocoding, Routes,
Street View Static, Places, Air Quality, Solar, Static Maps.

| Clave | Restricción | Uso |
|---|---|---|
| Tablero INER web | referente HTTP + Maps JS y Tiles | navegador, vía `/api/config` |
| Tablero INER server | solo por API | funciones de `/api` |

Variables en Vercel: `GOOGLE_MAPS_WEB_KEY`, `GOOGLE_MAPS_SERVER_KEY`,
`GOOGLE_MAPS_MAP_ID`. **Ninguna está en el repositorio** — verificado con `git grep`.

Todos los endpoints comprobados contra la API real en producción.

---

## Lo que falta

Sin orden fijo; se elige por valor.

- [ ] **Verificar el mapa 3D en un navegador con GPU.** Headless confirma que el modo
      es fotorrealista y que `gm-style` está presente, pero los tiles necesitan GPU
      para renderizar. Es un clic.
- [ ] Paridad restante del validador de Sheets: la jornada y el estimador solo están en
      el tablero, y el correo diario es lo que la gente lee
- [ ] Reglas del clasificador de causas editables por el usuario
- [ ] Normalizador de listas dentro de una celda (`"5, 6, 10, 12"` a filas)
- [ ] Vista de campaña: línea de tiempo por parque
- [ ] Checklist pre-vuelo imprimible
- [ ] Exportar el informe como HTML autocontenido

---

## Cosas que conviene recordar

**Una sesión a la vez sobre esta carpeta.** Aparecieron archivos de otra sesión y un
`index.lock` de git rancio. Dos sesiones en paralelo van a chocar.

**Chrome MCP no conecta** mientras Chrome corra con el perfil por defecto sin puerto de
depuración. Para usarlo hay que cerrarlo del todo y abrirlo con
`--remote-debugging-port=9222`, perdiendo las pestañas.

**Los Map ID son solo de consola.** No hay API para crearlos ni listarlos — probado, da
404 en tres endpoints.

**Las APIs de servicio web de Google rechazan claves restringidas por referente.** Por
eso hacen falta dos claves y por eso existe el proxy de `/api`.

---

## Cómo retomar

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs          # confirmar que sigue todo verde
vercel deploy --prod --yes    # desplegar tras cambios
```

`CLAUDE.md` tiene las restricciones que no se negocian, las convenciones y los ocho
hallazgos que sostienen el producto. Leerlo antes de tocar nada.

`docs/modelo-planillas.md` es el documento de fondo: reconstruye cómo funcionan las
planillas hoy, con cada afirmación marcada como verificada, inferida o por confirmar.
