# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| `?demo&tab=avance` | Ranking t2 · **score doble** · export TSV doble · auto-rank |
| Informe | Diff ranking + cruce viento×t2 |
| mapa-3d | Badge m/s · **conteoOsmPorParque** (batch listo) · export vientos |
| Correo GS | TSV + **diff vs correo anterior** (PropertiesService) |

## Pruebas

```
node tests/todas.mjs
→ 725 ok (345 tablero + 143 sheets + 166 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #68–70. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** (diff ranking + snapshot).

## Entregado (#68–70)

| # | Mejora |
|---|--------|
| 68 | Score doble + cruce en informe + badge m/s lista |
| 69 | Diff ranking en correo GS (PropertiesService) |
| 70 | `conteoOsmPorParque` + TSV · export **ranking doble .tsv** |

## Siguiente cola

1. UI vista país: cargar Overpass multi-parque + tabla conteo OSM  
2. Umbral configurable doble presión  
3. KPI «parques en doble presión» en asunto GS  
4. Colorear pins por score doble  

### Ideas nuevas

1. Delay queue Overpass (1 req/s) para catálogo Chile.  
2. Persistencia de conteo OSM en localStorage por parque.  
3. Deep-link `?tab=avance&h=doble` al bloque viento×t2.  

### API / fuente

- Overpass API (batch).  
- PropertiesService serie ranking.  
- Open-Meteo archive + caché.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
