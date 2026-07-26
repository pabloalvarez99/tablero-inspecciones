# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| `?demo&tab=avance` | Ranking t2 · **score doble** viento×t2 · auto-rank |
| Informe | Diff ranking + **cruce viento×t2** (MD/HTML) |
| mapa-3d | Caché viento · **badge m/s** en lista · export/import |
| Correo GS | TSV ranking · **diff vs correo anterior** (PropertiesService) |

## Pruebas

```
node tests/todas.mjs
→ 717 ok (342 tablero + 143 sheets + 161 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` con #68–69. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** (diff ranking + snapshot PropertiesService).

## Entregado (#68–69)

| # | Mejora |
|---|--------|
| 68 | **Score doble** (t2 + 0,75×h viento) + cruce en informe MD/HTML |
| 68 | Badge **m/s** en lista de parques del mapa |
| 69 | **Diff ranking en correo GS** vs snapshot PropertiesService |

## Siguiente cola

1. Batch Overpass vista país (n OSM por parque)  
2. Umbral configurable de doble presión  
3. Rate-limited refresh vientos catálogo  
4. Score doble en asunto del correo si hay dobles  

### Ideas nuevas

1. KPI «parques en doble presión» en cabecera del correo.  
2. Colorear pins país por score doble (no solo % atrasadas).  
3. Export TSV del ranking doble (viento+t2).  

### API / fuente

- Open-Meteo archive + caché.  
- PropertiesService (GS) para serie temporal de ranking.  
- Overpass batch con delay.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
