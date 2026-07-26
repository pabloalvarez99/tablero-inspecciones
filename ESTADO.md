# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (**Vercel 100 deploys/día agotado** — `main` al día) |
| `?demo&tab=subidas` | Demo PE Echo · 19 atrapadas t2 |
| https://tablero-iner.vercel.app/mapa-3d.html | Pin = nº atrasadas · badge OSM |
| https://tablero-iner.vercel.app/prevuelo | Checklist + huella |

## Pruebas

```
node tests/todas.mjs
→ 501 ok (250 tablero + 110 sheets + 70 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Vercel free: `api-deployments-free-per-day`. Al resetear: `vercel deploy --prod --yes`
- Commits en `main` (GitHub): `b321986` … `98edac5`
- **Re-copiar `Codigo.gs`** al workbook (Worker, t2, `[Subida]`, prioridad).

## Entregado esta sesión (#37–47)

| # | Mejora |
|---|--------|
| 37 | Dual 10/100 cruce histórico + auto-cruce clima |
| 38 | Alerta GS contaminadas mes + badge OSM |
| 39 | CSV dual 10/100 + instantánea clima |
| 40 | Dual en CSV sospechosas |
| 41 | Hueco **Worker→Zoomable (t2)** tablero + GS |
| 42 | Demo **PE Echo** 25 WTG / 5 Zoomable / 19 t2 |
| 43 | CSV hueco t2 + drill-down `atrapada:` |
| 44 | Informe HTML con t2 |
| 45 | Pin país = **atrasadas** (cifra de decisión) |
| 46 | Mediana días t2 · umbral 15% · asunto `[Subida]` |
| 47 | Aviso al cargar + prioridad “desatascar” en correo |

## Siguiente cola

1. Global Wind Atlas / recurso medio Chile  
2. Tamaño de pin por % atrapadas (coropleto simple)  
3. Ranking score t2 en pestaña Avance (no solo correo)  
4. Redeploy Vercel cuando haya cupo  

### Ideas nuevas

1. Score `atrapadas × (1 + medDías/14)` visible en tabla avance.  
2. Diff de instantáneas operativas con delta t2.  
3. Export HTML solo-hueco-t2 para el canal de subidas.

### API / fuente

- Open-Meteo 10/100 · Overpass OSM — en uso.  
- **Global Wind Atlas** (siguiente).  
- ERA5-Land multi-año Open-Meteo.

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
