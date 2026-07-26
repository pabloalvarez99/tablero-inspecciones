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
→ 396 ok (189 tablero + 92 sheets + 51 mapa + 10 checklist + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–27 | (checkpoint previo) | ESTADO anterior |
| 28 | **Heatmap contaminación en informe HTML** (colores fijos, offline) | `informeHtml` + KPI contam |
| 29 | **Sitios Clima desde lat/lon de la planilla** | botón «Desde la planilla» |
| 30 | **Export sospechosas.csv** (sin observaciones) | tras cruce clima |
| 31 | **Huella pre-vuelo** FNV-1a + patrón canvas | `/prevuelo` · `tests/checklist.mjs` |
| 32 | **Viento a 100 m** (proxy corte de pala) en clima/archive | checkbox umbrales |

## Siguiente en la cola (paso 3)

1. Persist offset OSM re-anclado por parque en localStorage  
2. Deep-link en correo GS al tablero (`?tab=jornada`)  
3. Verificar huella pre-vuelo pegando código  
4. Auto-contrastar clima al cargar planilla si hay sitios  

### Ideas nuevas (esta vuelta)

1. Comparar semáforo 10 m vs 100 m lado a lado (mismo día, dos columnas).  
2. Persist offset OSM re-anclado por nombre de parque en localStorage.  
3. Verificar huella del pre-vuelo pegando un código (recalcular y comparar).

### API / fuente

- Open-Meteo 10 m y **100 m** (`wind_speed_100m` / `wind_gusts_100m`) en forecast y archive.  
- Siguiente: **Global Wind Atlas** para recurso medio anual del catálogo Chile (capa estática, no operativa diaria).

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
