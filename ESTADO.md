# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| Avance | Instantánea v3 · contexto · **spark + TSV nDoble** |
| mapa-3d | Diff OSM · leyenda borde OSM · vientos resume · prioriza atrasadas |
| Informe | KPI doble presión |

## Pruebas

```
node tests/todas.mjs
→ 787 ok (363 tablero + 148 sheets + 205 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #76–77. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** si falta.

## Entregado (#76–77)

| # | Mejora |
|---|--------|
| 76 | Diff OSM UI · cola vientos reanudable · contexto + spark nDoble |
| 77 | Leyenda borde OSM · **TSV histórico nDoble** |

## Siguiente cola

1. Pausar cola vientos con botón  
2. Empaquetar contexto + conteo OSM desde mapa  
3. Prefijo [Cobertura] en GS si aplica  
4. Checklist item sin OSM  

### Ideas nuevas

1. Diff nDoble entre dos contextos del día.  
2. Heatmap calendario de nDoble.  
3. Auto-export TSV OSM al terminar OSM país.  

### API / fuente

- Open-Meteo archive.  
- Overpass + diff cobertura.  
- PropertiesService.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
