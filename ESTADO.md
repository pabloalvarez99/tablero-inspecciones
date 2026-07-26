# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | OSM · re-anclar persistente |
| https://tablero-iner.vercel.app/prevuelo | Checklist + verificar huella |
| `?demo&tab=jornada` | Demo directa a jornada |

## Pruebas

```
node tests/todas.mjs
→ 422 ok (192 tablero + 96 sheets + 63 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–32 | (checkpoint previo) | ESTADO anterior |
| 33 | **Offset OSM persistente** por parque (localStorage) + quitar ancla | `mapa3d-osm-offsets` |
| 34 | **Deep-links en correo GS** → tablero `?tab=jornada|avance|subidas` | `CFG.urlTablero` |
| 35 | **Verificar huella** pre-vuelo pegando código | `compararHuella` |
| 36 | **Comparar viento 10 m vs 100 m** en pronóstico (dual en celda) | `compararAlturasViento` |

## Siguiente en la cola (paso 3)

1. Auto-contrastar clima histórico al cargar planilla si hay sitios  
2. Dual 10/100 también en cruce histórico de contaminadas  
3. Global Wind Atlas / recurso medio anual catálogo Chile  
4. Instantánea de clima (guardar dual del día)  

### Ideas nuevas (esta vuelta)

1. Alerta en correo GS si hay >N jornadas contaminadas del mes (umbral CFG).  
2. En mapa país, badge “anclado OSM” en pines con offset guardado.  
3. Export CSV dual 10m/100m del pronóstico de 7 días.

### API / fuente

- Open-Meteo 10 m + 100 m en cada consulta.  
- Siguiente: **Global Wind Atlas** (GeoTIFF o API de valor medio) para capa estática de recurso eólico del catálogo Chile.  
- Alternativa: ERA5-Land vía Open-Meteo archive histórico multi-año.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
