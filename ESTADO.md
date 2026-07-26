# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | 75 parques Chile |
| https://tablero-iner.vercel.app/prevuelo | Checklist pre-vuelo |
| `?demo&tab=subidas&h=lote` | Hallazgo H1 en vivo |

## Pruebas

```
node tests/todas.mjs
→ 218 ok (107 tablero + 57 sheets + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1 | Catálogo 75 parques Chile + filtro | mapa-3d.html |
| 2 | LOOP.md + obligación catálogo | LOOP.md |
| 3 | Presentación de-pantallazos | /de-pantallazos |
| 4 | Memorando hallazgos | /reconstruccion |
| 5 | Chips + deep link `?h=` | index.html |
| 6 | Ritmo/cola en correo Sheets | Codigo.gs + 6 tests |
| 7 | Informe HTML autocontenido | Descargar .html |
| 8 | Checklist pre-vuelo | /prevuelo |
| 9 | Expandir listas WTG en celda | expandirListaWtg + tests |

## Siguiente en la cola (paso 3)

1. Clasificador de causas **editable** (localStorage)  
2. Vista de campaña / línea de tiempo por parque  
3. Paridad GS: mapear traslado/horas y entrada al parque en el correo  
4. Mapa coroplético Chile (un pin por parque)  
5. Overpass OSM para posiciones públicas de turbinas  

### Ideas nuevas (esta vuelta)

1. En el informe HTML, botón “abrir filas del KPI” no aplica offline — en su lugar, tabla de top-15 vencidas ya embebida.  
2. Checklist con firma canvas + export PNG sin librerías.

### API

- OpenStreetMap Overpass (`power=generator` + `generator:source=wind`) para Chile.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
