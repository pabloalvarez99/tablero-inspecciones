# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | 75 parques · vista país · OSM + desfase |
| https://tablero-iner.vercel.app/prevuelo | Checklist pre-vuelo |
| `?demo&tab=subidas&h=lote` | Hallazgo H1 en vivo |

## Pruebas

```
node tests/todas.mjs
→ 339 ok (151 tablero + 91 sheets + 43 mapa + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–17 | (checkpoint previo) | ESTADO anterior |
| 18 | **Estimador de campaña en correo GS** + ritmo cronológico (fix bug) | `estimarCampana_` |
| 19 | **Heatmap jornadas contaminadas** por mes | pestaña Jornada |
| 20 | **Diff preview** al importar reglas de causa | `diffReglasCausa` |
| 21 | **Listar días contaminados** en correo GS | fechas en el mail |
| 22 | **Desfase mediano OSM↔demo** (m) | `desfaseOsmDemo` |
| 23 | **Drill-down** plataforma / errores / contam | `CONSULTAS` + KPIs clicables |

## Siguiente en la cola (paso 3)

1. Open-Meteo histórico × días contaminados  
2. Re-anclar layout demo al centroide OSM (opcional)  
3. Modo “reemplazar todo” al importar reglas  
4. % jornadas contaminadas del mes en correo GS  

### Ideas nuevas (esta vuelta)

1. Usar desfase OSM para re-anclar layout demo al centroide público (un clic).  
2. KPI “% jornadas contaminadas este mes” en el correo Sheets.  
3. Checklist: QR local (canvas) con hash del estado del pre-vuelo.

### API / fuente

- Overpass + desfase m.  
- Siguiente: **Open-Meteo Archive** × días `contaminada` (niebla/viento real vs traslado inflado).  
- Global Wind Atlas si hace falta recurso a largo plazo.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
