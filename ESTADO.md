# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| `?demo&tab=avance&h=doble` | Ranking · score doble · **umbral alerta** · deep-link |
| mapa-3d | **OSM país** (Overpass Chile + tabla conteo) · badge m/s |
| Correo GS | TSV · diff ranking · **N doble** en asunto y cuerpo |

## Pruebas

```
node tests/todas.mjs
→ 741 ok (350 tablero + 146 sheets + 174 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #71–72. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** (doble presión + asunto + diff ranking).

## Entregado (#71–72)

| # | Mejora |
|---|--------|
| 71 | **OSM país**: QL Chile + multi-around fallback · tabla conteo · TSV · cache local |
| 71 | Umbral configurable doble presión + deep-link `h=doble` |
| 72 | GS **contarDoblePresion_** · KPI en asunto (`N doble`) y bloque HTML |

## Siguiente cola

1. Colorear pins país por score doble / % OSM  
2. Rate-limited refresh vientos catálogo  
3. Prefijo `[Doble]` en asunto si N ≥ umbral  
4. Pintar anillos OSM solo del parque seleccionado tras batch país  

### Ideas nuevas

1. Comparar conteo OSM guardado entre dos fechas (drift del mapa público).  
2. Filtro vista país «solo sin OSM» (catálogo huérfano).  
3. Incluir `nDoblePresion` en instantánea del tablero.  

### API / fuente

- Overpass API (bbox Chile + multi-around).  
- PropertiesService ranking.  
- Open-Meteo archive.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
