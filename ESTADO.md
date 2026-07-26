# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| Instantánea **v3** | nDoble · scoreDobleTop · lista dobles |
| mapa-3d | Borde delta OSM · preset atrasadas sin OSM · vientos catálogo · **badge OSM en lista** · diff conteo |
| Correo GS | [Doble] si N ≥ `CFG.umbralDoblePresion` |

## Pruebas

```
node tests/todas.mjs
→ 763 ok (353 tablero + 148 sheets + 191 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #74–75. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** (umbralDoblePresion + [Doble] + diff ranking).

## Entregado (#74–75)

| # | Mejora |
|---|--------|
| 74 | Instantánea v3 nDoble · borde pin OSM · preset sin OSM · vientos catálogo · anillos batch |
| 75 | Badge OSM en select · **diffConteoOsm** · CFG.umbralDoblePresion |

## Siguiente cola

1. UI file-input para diff de dos TSV/JSON de conteo OSM  
2. Cola de vientos con resume  
3. Sparkline nDoble en informe  
4. Webhook solo conteos  

### Ideas nuevas

1. Empaquetar instantánea + conteo OSM en un solo JSON.  
2. Alerta si un parque pasa de con OSM a sin OSM entre exports.  
3. Priorizar refresh de vientos en parques con atrasadas.  

### API / fuente

- Open-Meteo archive (batch 1/s).  
- Overpass.  
- PropertiesService.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
