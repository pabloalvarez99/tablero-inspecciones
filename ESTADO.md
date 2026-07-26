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
→ 299 ok (131 tablero + 78 sheets + 36 mapa + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–11 | (checkpoint previo) | ESTADO anterior |
| 12 | **Paridad GS: entrada al parque + traslado contaminado** en correo diario | `Codigo.gs` · tests · H5 en el mail |
| 13 | **Exportar/importar reglas de causa JSON** entre navegadores | pestaña Standby |
| 14 | **Vista país**: un pin por parque, color = peor estado de subida | `mapa-3d.html` · `tests/mapa.mjs` |
| 15 | **Turbinas OSM** vía Overpass (solo bbox; anillos celestes) | botón Turbinas OSM · CSP |
| 16 | Tests de `chispa` + `estimarCampana` | `tests/tablero.mjs` |
| 17 | **Checklist: firma canvas + export PNG** sin librerías | `/prevuelo` |

## Siguiente en la cola (paso 3)

1. Estimador de duración de campaña en el correo GS  
2. Ver las filas detrás de cada número (drill-down universal en KPIs)  
3. Heatmap de jornadas contaminadas (traslado ≈ standby) por mes  
4. Diff de reglas de causa al importar (preview antes de fusionar)

### Ideas nuevas (esta vuelta)

1. Heatmap de jornadas contaminadas (traslado ≈ standby) por mes en el tablero.  
2. Diff de reglas de causa al importar: mostrar qué se agrega antes de fusionar.  
3. Comparar pin OSM vs layout demo y mostrar desfase mediano en metros (calidad del ancla).

### API / fuente

- **OpenStreetMap Overpass** integrado. Smoke: 3 nodos cerca de Valle de los Vientos.  
- Siguiente: **Global Wind Atlas** (velocidad media) para contrastar standby por viento con el recurso del sitio.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
