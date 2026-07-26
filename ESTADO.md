# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (intentar redeploy; free tier intermitente) |
| `?demo&tab=avance` | Ranking t2 + copiar |
| `?demo&tab=subidas` | PE Echo · informe HTML t2 |
| `?demo` + comparar instantánea | Diff con **Δ t2** por parque |
| mapa-3d · Vista país | Tamaño % atrasadas · tooltip **viento ~m/s regional** |

## Pruebas

```
node tests/todas.mjs
→ 543 ok (272 tablero + 116 sheets + 84 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Free Vercel: a veces OK, a veces `api-deployments-free-per-day`.
- **Copiar `Codigo.gs`**: columnas t2/score en hoja resumen.

## Entregado (#48–51)

| # | Mejora |
|---|--------|
| 48 | Ranking score t2 + coropleto tamaño pin |
| 49 | Informe HTML hueco t2 + score GS |
| 50 | Copiar ranking + filtro solo atrasadas |
| 51 | **diffInstantaneas** (Δ t2) · resumen GS con score · **vientoMedioRegion** proxy GWA |
| 52 | Selector de parques: **subtotal atrasadas por región** en optgroups |

## Siguiente cola

1. GeoTIFF/API GWA punto a punto  
2. Share API informe t2 móvil  
3. Instantánea v2 con scoreT2 total  


### Ideas nuevas

1. Semáforo de viento regional junto al pin (clase alto/medio sin ampliar tamaño).  
2. Instantánea v2 con scoreT2 total en `tot`.  
3. Hoja GS «Prioridad subida» solo ranking t2.

### API / fuente

- Open-Meteo · Overpass — en uso.  
- Proxy regional GWA-like en mapa (estático, sin red).  
- Siguiente real: **Global Wind Atlas** tiles o DTU API.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
