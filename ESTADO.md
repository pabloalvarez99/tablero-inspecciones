# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| `?demo&tab=avance&h=doble` | Score doble · umbral · deep-link |
| mapa-3d | **OSM país** · **Solo sin OSM** · badge m/s |
| Correo GS | Diff ranking · **[Doble]** + `N doble` en asunto |

## Pruebas

```
node tests/todas.mjs
→ 746 ok (350 tablero + 147 sheets + 178 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #71–73. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** (doble presión, prefijo [Doble], diff ranking).

## Entregado (#71–73)

| # | Mejora |
|---|--------|
| 71 | OSM país (Overpass Chile + tabla + TSV + cache) |
| 71 | Umbral doble configurable + `h=doble` |
| 72 | GS contarDoblePresion + KPI en asunto/cuerpo |
| 73 | Prefijo **[Doble]** · filtro mapa **Solo sin OSM** |

## Siguiente cola

1. Colorear pins por score doble / delta OSM  
2. Rate-limited refresh vientos catálogo  
3. nDoblePresion en instantánea tablero  
4. Anillos OSM del parque al salir de vista país con batch cargado  

### Ideas nuevas

1. Diff de conteo OSM entre dos exports de fecha.  
2. Preset «atrasadas + sin OSM» un clic.  
3. Webhook opcional solo conteos al superar umbral doble.  

### API / fuente

- Overpass API (Chile).  
- PropertiesService.  
- Open-Meteo archive.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
