# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| `?demo&tab=avance` | Ranking t2 · **cruce viento×t2** · auto-rank · vs última |
| Informe | Diff ranking vs última (MD/HTML) |
| mapa-3d | Caché 7d · leyenda m/s · **export/import vientos** |

## Pruebas

```
node tests/todas.mjs
→ 703 ok (336 tablero + 136 sheets + 160 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` con #65–67. Redeploy cuando Vercel free permita.  
- Re-copiar `Codigo.gs` si aún no (asunto + TSV correo).

## Entregado (#65–67)

| # | Mejora |
|---|--------|
| 65 | Caché viento histórico TTL 7d + leyenda + diff ranking en informe |
| 66 | Export/import JSON de vientos (lat/lon + m/s) |
| 67 | **Cruce standby viento × hueco t2** en Avance + import UI mapa |

## Siguiente cola

1. Batch Overpass vista país (n OSM por parque)  
2. Diff ranking en correo GS (PropertiesService)  
3. Badge m/s en lista de parques del mapa  
4. Rate-limited refresh de vientos del catálogo  

### Ideas nuevas

1. Score combinado t2 + h viento (prioridad «ventana + subida»).  
2. Alerta si doble presión supera umbral configurable.  
3. Incluir cruce viento×t2 en informe HTML.  

### API / fuente

- Open-Meteo archive + caché local.  
- Overpass batch con delay.  
- Climate normals 1991–2020.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
