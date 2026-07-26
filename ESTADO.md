# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | OSM · re-anclar persistente · badge ancla |
| https://tablero-iner.vercel.app/prevuelo | Checklist + verificar huella |
| `?demo&tab=jornada` | Demo directa a jornada |
| `?demo&tab=subidas` | Demo con hueco t2 |

## Pruebas

```
node tests/todas.mjs
→ 480 ok (239 tablero + 105 sheets + 65 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Último prod aliasado en ronda #37: https://tablero-iner.vercel.app
- **Vercel free tier:** tope de 100 deploys/día alcanzado a media sesión.
  Commit+push en GitHub siguen; redeploy cuando se libere el cupo o con plan.
- Copiar `Codigo.gs` al workbook del equipo (campos Worker + alerta t2 en correo).

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–36 | (checkpoint previo) | ESTADO anterior |
| 37 | Dual 10/100 en cruce histórico contaminadas + auto-cruce al cargar | `cruzarContaminadasClima` dual, `maybeAutoCruceClima` |
| 38 | Alerta GS % contaminadas del mes + badge OSM anclado en vista país | `umbralContamMes`, anillo #9ec5ff |
| 39 | **CSV dual 10/100** del pronóstico + **instantánea clima** JSON | `csvPronosticoDual`, `instantaneaClima` |
| 40 | Dual en CSV de sospechosas (lectura 10m/100m) | `csvSospechosas` |
| 41 | **Hueco Worker → Zoomable (t2)** — métrica H2 del modelo | `estacionCadena`, `totAtrapadaT2`, correo GS |

## Siguiente en la cola (paso 3)

1. Columna Worker en demo plantada (caso 19 atrapadas tipo Parque E)  
2. Global Wind Atlas / recurso medio anual catálogo Chile  
3. Mapa coroplético / color de pin por % atrapadas t2  
4. Instantánea operativa v2 que incluya `totAtrapadaT2`  

### Ideas nuevas (esta vuelta)

1. Semáforo de parque en correo GS solo con atrapadas t2 > N (CFG).  
2. Drill-down `data-ver="atrapada:"` filtrando estación `atrapada_t2`.  
3. Export CSV del hueco t2 (parque, wtg, días, estación) sin observaciones.

### API / fuente

- Open-Meteo 10 m + 100 m (forecast + archive) — en uso.  
- Siguiente: **Global Wind Atlas** (GeoTIFF / valor medio) para capa estática de recurso eólico Chile.  
- Alternativa: ERA5-Land multi-año vía Open-Meteo archive.  
- Overpass OSM `generator:source=wind` (ya proxy en `/api`).

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
# Si Vercel 100/día: solo commit+push hasta reset; o vercel con token de otro proyecto
```
