# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | 75 parques · OSM · re-anclar |
| https://tablero-iner.vercel.app/prevuelo | Checklist + huella local |
| `?demo&tab=subidas&h=lote` | Hallazgo H1 en vivo |

## Pruebas

```
node tests/todas.mjs
→ 393 ok (186 tablero + 92 sheets + 51 mapa + 10 checklist + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–27 | (checkpoint previo) | ESTADO anterior |
| 28 | **Heatmap contaminación en informe HTML** (colores fijos, offline) | `informeHtml` + KPI contam |
| 29 | **Sitios Clima desde lat/lon de la planilla** | botón «Desde la planilla» |
| 30 | **Export sospechosas.csv** (sin observaciones) | tras cruce clima |
| 31 | **Huella pre-vuelo** FNV-1a + patrón canvas | `/prevuelo` · `tests/checklist.mjs` |

## Siguiente en la cola (paso 3)

1. Persist offset OSM re-anclado por parque en localStorage  
2. Deep-link en correo GS al tablero (`?tab=jornada`)  
3. Viento a 100 m (Open-Meteo) como proxy de corte de turbina  
4. Auto-contrastar clima al cargar planilla si hay sitios  

### Ideas nuevas (esta vuelta)

1. Verificar huella del pre-vuelo pegando un código (recalcular y comparar).  
2. En el informe HTML, miniatura del heatmap también en la portada KPI.  
3. Agrupar sitios clima por región al venir de la planilla (evitar 12 parques vecinos).

### API / fuente

- Open-Meteo Archive ya en uso.  
- Siguiente: **Open-Meteo `wind_speed_100m` / `wind_gusts_100m`** en forecast y archive (mejor proxy del corte de pala que 10 m).  
- Alternativa: Global Wind Atlas para recurso medio anual por parque del catálogo Chile.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
