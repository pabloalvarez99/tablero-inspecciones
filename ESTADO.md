# Checkpoint · 26 de julio de 2026

Punto de guardado. Qué está hecho, qué funciona, qué falta y cómo retomar.

---

## Dónde está todo

| | |
|---|---|
| En línea | https://tablero-iner.vercel.app |
| Con datos de ejemplo | https://tablero-iner.vercel.app/?demo |
| Mapa 3D | https://tablero-iner.vercel.app/mapa-3d.html |
| Loop | `LOOP.md` |
| Repositorio | `pabloalvarez99/tablero-inspecciones` · privado |
| Carpeta | `C:\Users\Administrator\Desktop\tablero-iner` |

```
index.html               tablero de auditoría · sin dependencias
mapa-3d.html             mapa 3D · catálogo Chile completo + WebGL/Google
presentacion.html        página de presentación
LOOP.md                  prompt del loop continuo
api/config.js            entrega la clave de navegador
api/gmaps.js             proxy elevación, geocodificación, rutas, aire
api/streetview.js        imagen a pie de torre
apps-script/Codigo.gs    validador dentro de Google Sheets
docs/modelo-planillas.md ingeniería inversa
docs/plan-producto-gigante.md  ultra plan meta-producto
tests/todas.mjs          corre las cuatro suites
CLAUDE.md                instrucciones permanentes
```

---

## Pruebas

```
node tests/todas.mjs
→ 201 pruebas ok, 0 fallas
```

---

## Ronda reciente (esta sesión)

### Hecho

- **Catálogo demo = parques eólicos de Chile** (~70 sitios únicos): Antofagasta →
  Magallanes. Nombres y regiones reales; coordenadas de anclaje aproximadas;
  turbinas e inspección **ficticias**. Tope 20 WTG dibujadas por parque.
- Selector con **optgroups por región** + **filtro** por nombre/región.
- Contador `N parques · Chile` / `N de M` al filtrar.
- Leyenda de estados dentro del panel de control (no compite con Windy).
- Elevación por turbina vía proxy/Open-Meteo; Street View con mensaje si no hay
  cobertura (sesión previa + consolidado).
- `LOOP.md` con el prompt del loop e **obligación de catálogo Chile completo**.

### Qué es real / qué no (mapa)

| Real | Inventado |
|------|-----------|
| Nombre, región, potencia pública aprox. | Layout exacto de cada WTG |
| Anclaje geográfico de la zona | Estados de subida / fechas de inspección |
| Relieve (API elevación) | Datos de operación de la empresa |

---

## Lo que falta

- [ ] Verificar mapa 3D en navegador con GPU (tiles fotorrealistas)
- [ ] Paridad restante Apps Script: jornada + estimador en el correo
- [ ] Sprint A del plan gigante: reescribir `presentacion.html` (meta de-pantallazos)
- [ ] `hallazgos.html` memorando navegable
- [ ] Chips hallazgo → módulo + `?h=` en `index.html`
- [ ] Reglas de causas editables
- [ ] Normalizador de listas en celda
- [ ] Checklist pre-vuelo
- [ ] Informe HTML autocontenido

### Ideas nuevas (esta vuelta)

1. **Mapa coroplético de Chile** con un pin por parque y color por % pendiente
   de subida (vista país, no solo un parque a la vez).
2. **Importar GeoJSON/CEN de aerogeneradores** si hay fuente abierta, para
   acercar el layout real sin planillas de cliente.

### API / fuente nueva a explorar

- **OpenStreetMap Overpass** (`generator:source=wind`) para cruzar nombres de
  parques chilenos con nodos públicos de turbinas — solo posiciones, sin datos
  de inspección.

---

## Infraestructura de Google

Proyecto `tablero-iner-maps`. Variables Vercel: `GOOGLE_MAPS_WEB_KEY`,
`GOOGLE_MAPS_SERVER_KEY`, `GOOGLE_MAPS_MAP_ID`. Ninguna en el repo.

---

## Cómo retomar

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# leer LOOP.md y seguir el ciclo desde paso 3
vercel deploy --prod --yes
```
