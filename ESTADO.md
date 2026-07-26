# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (**deploy Vercel 100/día agotado** — código en `main`) |
| https://tablero-iner.vercel.app/demo | Demo sintético |
| `?demo&tab=subidas` | Demo → Subidas + **PE Echo** (19 atrapadas t2) |
| https://tablero-iner.vercel.app/mapa-3d.html | Pin = atrasadas · badge OSM |
| https://tablero-iner.vercel.app/prevuelo | Checklist + huella |

## Pruebas

```
node tests/todas.mjs
→ 499 ok (250 tablero + 108 sheets + 70 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Vercel free: `api-deployments-free-per-day` (>100). Redeploy al resetear:
  `vercel deploy --prod --yes`
- **Copiar `Codigo.gs`** al workbook (Worker, t2, prefijos `[Calidad dato]` / `[Subida]`).

## Entregado (#37–46)

| # | Mejora |
|---|--------|
| 37 | Dual 10/100 cruce histórico + auto-cruce clima |
| 38 | Alerta GS contaminadas mes + badge OSM anclado |
| 39 | CSV dual 10/100 + instantánea clima |
| 40 | Dual en CSV sospechosas |
| 41 | **Hueco Worker→Zoomable (t2)** tablero + GS |
| 42 | Demo PE Echo (25/5/19) + columna Worker |
| 43 | CSV hueco t2 + drill-down `atrapada:` |
| 44 | Informe HTML KPI/bloque t2 |
| 45 | Pin país muestra **atrasadas** (no solo total) |
| 46 | Mediana días t2 · umbral 15% · asunto `[Subida]` |

## Siguiente cola

1. Global Wind Atlas / recurso medio catálogo Chile  
2. Heatmap/coropleto % atrapadas por pin (tamaño)  
3. Columna med. t2 ya en Avance — ampliar a correo GS  
4. Alerta parseInfo al cargar si atrapadas ≥ 15%  

### Ideas nuevas

1. Ranking “qué parque desatascar hoy” = atrapadas × mediana días t2.  
2. Export HTML del hueco t2 solo (una página).  
3. Comparar instantáneas de operación incluyendo delta t2.

### API / fuente

- Open-Meteo 10/100 m · Overpass OSM — en uso.  
- **Global Wind Atlas** (siguiente).  
- ERA5-Land multi-año vía Open-Meteo archive.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes   # si hay cupo
```
