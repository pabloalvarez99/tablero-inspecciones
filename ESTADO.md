# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; deploys #56–59 en `main`, free tier sin cupo hoy) |
| `?demo&tab=avance` | Ranking t2 · TSV · **diff TSV** · **vs última** · instantánea |
| mapa-3d · Vista país | Solo atrasadas · Solo viento alto · **Atrasadas + viento** · proxy viento por **coords** |
| Correo GS | KPI t2 + score · asunto `sc · 1º Parque` · **tope 100 c** (conserva 1º) |

## Pruebas

```
node tests/todas.mjs
→ 626 ok (315 tablero + 132 sheets + 108 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Push en `main` (`d3deb37` + commits de esta ronda).  
- **Vercel free tier:** `api-deployments-free-per-day` — redeploy cuando haya cupo.  
- **Copiar `Codigo.gs`** (asunto truncado + `construirAsuntoResumen_` + KPI t2).

## Entregado (#57–59)

| # | Mejora |
|---|--------|
| 57 | **Diff ranking t2** por TSV (`parseTsvRankingT2` / `diffRankingT2`) + UI en Avance |
| 57 | Preset mapa **Atrasadas + viento** (un clic) |
| 58 | Asunto GS **≤ 100** con `truncarAsuntoCorreo_` (conserva `1º parque`) |
| 58 | **vs última**: último ranking en `localStorage` (solo conteos) |
| 59 | **Viento por coordenadas** (`vientoMedioPunto` / `vientoDeParque`) en vista país |

## Siguiente cola

1. Raster/API GWA o Open-Meteo climate wind en punto (red, con aviso)  
2. Diff de dos TSV sin planilla cargada (doble archivo)  
3. Instantánea auto-sugerida al cerrar pestaña (opcional)  
4. Overpass: densidad de turbinas OSM vs layout demo por parque  

### Ideas nuevas

1. Botón «guardar ranking ahora» sin descargar TSV (solo local).  
2. En correo GS: adjunto o bloque texto del ranking TSV (copy-paste a Sheets).  
3. Halo de pin país con escala continua de m/s (no solo alto/medio).  

### API / fuente

- **Open-Meteo Climate API** (`wind_speed_10m_mean` multi-año) por lat/lon — sustituto honesto de GWA hasta tener tiles.  
- Global Wind Atlas (tiles/API) si hay proxy server-side.  
- Overpass OSM turbinas Chile (ya hay consulta local).

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
