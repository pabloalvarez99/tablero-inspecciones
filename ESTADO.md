# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod aliasado mid-sesión #48; cupo free volvió a cortar) |
| `?demo&tab=subidas` | Demo PE Echo · 19 atrapadas t2 |
| `?demo&tab=avance` | Ranking prioridad de subida (score t2) |
| https://tablero-iner.vercel.app/mapa-3d.html | Pin: color estado · **tamaño % atrasadas** · badge OSM |
| https://tablero-iner.vercel.app/prevuelo | Checklist + huella |

## Pruebas

```
node tests/todas.mjs
→ 523 ok (263 tablero + 113 sheets + 76 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Prod actualizado en ronda #48 (`8656bf0` → alias tablero-iner.vercel.app).
- Ronda #49: de nuevo tope free `api-deployments-free-per-day`. Código en `main`.
- **Re-copiar `Codigo.gs`** (score t2 en resumen y correo).

## Entregado (#37–49)

| # | Mejora |
|---|--------|
| 37–47 | Dual clima, auto-cruce, t2 Worker→Zoomable, PE Echo, CSV/drill, GS |
| 48 | **Ranking score t2** en Avance + coropleto **tamaño pin** por % atrasadas |
| 49 | **Informe HTML hueco t2** + `scoreDesatascarT2_` paridad GS |

## Siguiente cola

1. Global Wind Atlas / recurso medio estático catálogo Chile  
2. Leyenda visual tamaño pin (0 % / 50 % / 100 %) en panel  
3. Diff instantáneas operativas con delta t2  
4. Redeploy Vercel si hay cupo  

### Ideas nuevas

1. Botón “copiar ranking t2” al portapapeles (texto plano para WhatsApp/Teams).  
2. Filtro vista país: solo parques con atrasadas > 0.  
3. Score t2 en export CSV de hallazgos / informe markdown.

### API / fuente

- Open-Meteo 10/100 · Overpass OSM — en uso.  
- **Global Wind Atlas** (valores medios públicos por región Chile).  
- ERA5-Land multi-año Open-Meteo archive.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
