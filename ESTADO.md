# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante, free tier sin cupo deploy) |
| Entrada | Diff **dos TSV** ranking sin planilla |
| `?demo&tab=avance` | Ranking · guardar · **auto al salir** · vs última |
| mapa-3d | Densidad OSM · **viento histórico** · **halo m/s continuo** |
| Correo GS | KPI t2 · asunto ≤100 · TSV ranking |

## Pruebas

```
node tests/todas.mjs
→ 672 ok (325 tablero + 136 sheets + 140 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` actualizado. Redeploy cuando Vercel free deje.  
- **Re-copiar `Codigo.gs`** (asunto + TSV).  
- CSP mapa incluye `archive-api.open-meteo.com`.

## Entregado (#61–64)

| # | Mejora |
|---|--------|
| 61 | Diff doble TSV + guardar ranking + densidad OSM vs demo |
| 62 | Viento histórico Open-Meteo (archive) en ficha de turbina |
| 63 | Auto-guardar ranking t2 al salir (opt-in) |
| 64 | Halo de pin país con **escala continua m/s** (`colorVientoMs`) |

## Siguiente cola

1. Cache local de viento histórico por parque (TTL días)  
2. Batch Overpass vista país (n OSM por parque)  
3. Diff ranking en informe HTML  
4. Cruzar viento histórico con standby «viento» en planilla  

### Ideas nuevas

1. Leyenda de halo m/s en vista país.  
2. Exportar JSON de vientos históricos del catálogo demo.  
3. Aviso si proxy regional y histórico discrepan > 1,5 m/s.  

### API / fuente

- Open-Meteo archive (vivo en ficha).  
- Climate normals 1991–2020 si se quiere estabilizar el proxy.  
- GWA raster solo con proxy server.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
