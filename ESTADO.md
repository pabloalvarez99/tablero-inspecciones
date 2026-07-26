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
→ 334 ok (146 tablero + 91 sheets + 43 mapa + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–17 | (checkpoint previo) | ESTADO anterior |
| 18 | **Estimador de campaña en correo GS** + ritmo cronológico (fix bug) | `estimarCampana_` · mejor/peor caso |
| 19 | **Heatmap jornadas contaminadas** por mes | pestaña Jornada |
| 20 | **Diff preview** al importar reglas de causa | `diffReglasCausa` + confirm |
| 21 | **Listar días contaminados** en correo GS | fechas accionables en el mail |
| 22 | **Desfase mediano OSM↔demo** (m) al cargar Overpass | `haversineM` · `desfaseOsmDemo` |

## Siguiente en la cola (paso 3)

1. Drill-down universal en KPIs que aún no abren hoja  
2. Open-Meteo histórico cruzado con días contaminados  
3. Modo “reemplazar todo” al importar reglas (diff simétrico)  
4. Export heatmap contaminación en el informe HTML  

### Ideas nuevas (esta vuelta)

1. Usar el desfase OSM para **re-anclar** el layout demo al centroide OSM (opcional, un clic).  
2. En el correo GS, un renglón “% jornadas contaminadas este mes” como KPI de calidad de dato.  
3. Checklist: QR local (canvas) con hash del estado del pre-vuelo para auditar versiones.

### API / fuente

- Overpass + desfase mediano en m.  
- Siguiente: **Open-Meteo Archive** (ya hay cliente clima) × días con `contaminada` para ver si el “traslado largo” coincide con niebla/viento real.  
- Global Wind Atlas si hace falta capa de recurso a largo plazo.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
