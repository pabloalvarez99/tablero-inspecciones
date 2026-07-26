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
→ 220 ok (109 tablero + 57 sheets + 33 xlsx + 21 clima)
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
| 10 | Causas de standby editables | pestaña Standby + localStorage |
| 11 | Línea de tiempo de campaña | pestaña Avance |

## Siguiente en la cola (paso 3)

1. Paridad GS: mapear traslado/horas y entrada al parque en el correo  
2. Mapa coroplético Chile (un pin por parque)  
3. Overpass OSM para posiciones públicas de turbinas  
4. Exportar/importar reglas de causa JSON

### Ideas nuevas (esta vuelta)

1. Exportar/importar reglas de causa como JSON (entre navegadores del equipo).  
2. Checklist con firma canvas + export PNG sin librerías.

### API

- OpenStreetMap Overpass (`power=generator` + `generator:source=wind`) para Chile.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
