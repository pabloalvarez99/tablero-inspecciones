# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (deploy Vercel 100/día agotado — ver abajo) |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/demo&tab=subidas | Demo → Subidas + PE Echo (t2) |
| https://tablero-iner.vercel.app/mapa-3d.html | OSM · re-anclar · badge ancla |
| https://tablero-iner.vercel.app/prevuelo | Checklist + verificar huella |
| `?demo&tab=jornada` | Demo directa a jornada |

## Pruebas

```
node tests/todas.mjs
→ 491 ok aprox. (246+ tablero · 106 sheets · 65 mapa · 17 checklist · 33 xlsx · 21 clima)
```

## Deploy

- **Vercel free:** `api-deployments-free-per-day` (>100). Prod no se actualizó en las últimas
  rondas; código sí en `main` (GitHub). Redeploy cuando resetee el cupo:
  `vercel deploy --prod --yes`
- Copiar `apps-script/Codigo.gs` al workbook del equipo (Worker, hueco t2 en correo y asunto).

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–36 | (checkpoint previo) | ESTADO anterior |
| 37 | Dual 10/100 en cruce histórico + auto-cruce clima | `maybeAutoCruceClima` |
| 38 | Alerta GS % contaminadas del mes + badge OSM | `umbralContamMes` |
| 39 | CSV dual 10/100 + instantánea clima JSON | `csvPronosticoDual`, `instantaneaClima` |
| 40 | Dual en CSV sospechosas | `csvSospechosas` |
| 41 | **Hueco Worker→Zoomable (t2)** métrica + UI + GS | `estacionCadena`, `totAtrapadaT2` |
| 42 | Demo **PE Echo** 25 WTG / 5 Zoomable / 19 atrapadas | `btnDemo` + columna Worker |
| 43 | CSV hueco t2 + drill-down `atrapada:` + asunto GS | `csvHuecoT2`, `CONSULTAS.atrapada` |
| 44 | Informe HTML con KPI/columna/bloque t2 | `informeHtml` |

## Siguiente en la cola (paso 3)

1. Pin país con etiqueta de atrapadas (no solo total WTG)  
2. Global Wind Atlas / recurso medio anual catálogo Chile  
3. Semáforo CFG en GS si atrapadas t2 > N  
4. Instantánea operativa v2 con `totAtrapadaT2` (parcial: ya en `instantanea()`)

### Ideas nuevas (esta vuelta)

1. Columna “días en t2” mediana por parque (desde fecha Worker o inspección).  
2. Heatmap país por % atrapadas (coropleto simplificado con tamaño de pin).  
3. Alerta en tablero al cargar si `totAtrapadaT2 / totWtg > 0.15` (como Parque E).

### API / fuente

- Open-Meteo 10 m + 100 m — en uso.  
- Overpass OSM turbinas — en uso vía proxy.  
- Siguiente: **Global Wind Atlas** (GeoTIFF / API valor medio) capa estática recurso eólico Chile.  
- Alternativa: ERA5-Land multi-año Open-Meteo archive.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes   # si hay cupo
# LOOP.md · no preguntar · siguiente de la cola
```
