# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | 75 parques · vista país · OSM |
| https://tablero-iner.vercel.app/prevuelo | Checklist pre-vuelo |
| `?demo&tab=subidas&h=lote` | Hallazgo H1 en vivo |

## Pruebas

```
node tests/todas.mjs
→ 326 ok (146 tablero + 90 sheets + 36 mapa + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–17 | (checkpoint previo) | ESTADO anterior |
| 18 | **Estimador de campaña en correo GS** + ritmo cronológico (bugfix: partía por conteo) | `estimarCampana_` · mejor/peor caso en mail |
| 19 | **Heatmap de jornadas contaminadas** (traslado ≈ standby) por mes | pestaña Jornada · `calendarioContaminadas` |
| 20 | **Diff preview al importar reglas de causa** (confirm antes de fusionar) | `diffReglasCausa` · confirm con lista |

## Siguiente en la cola (paso 3)

1. Ver las filas detrás de cada número (drill-down universal en KPIs que aún no abren hoja)  
2. Desfase mediano OSM vs ancla demo (m)  
3. Global Wind Atlas / contraste standby-viento  
4. Contaminadas en el correo GS (paridad heatmap)

### Ideas nuevas (esta vuelta)

1. Incluir conteo de jornadas contaminadas y % en el correo diario de Sheets.  
2. Exportar el heatmap de contaminación como SVG/PNG autocontenido junto al informe.  
3. Al importar reglas, modo “reemplazar todo” además de fusionar (con diff simétrico: qué se borra).

### API / fuente

- Overpass ya integrado.  
- Siguiente: **Global Wind Atlas** (API o tiles de velocidad media a 100 m) para contrastar episodios de standby por viento con el recurso del sitio.  
- Alternativa ligera: **Open-Meteo Historical Weather** (ya hay cliente clima) cruzado con días contaminados.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
