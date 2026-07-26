# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; deploys posteriores en `main` sin cupo free hoy) |
| Entrada | **Diff doble TSV** ranking sin planilla |
| `?demo&tab=avance` | Ranking · TSV · vs última · **Guardar ranking** · **auto al salir** |
| mapa-3d | Preset atrasadas+viento · densidad OSM · **Viento histórico Open-Meteo** |
| Correo GS | KPI t2 · asunto ≤100 · bloque TSV ranking |

## Pruebas

```
node tests/todas.mjs
→ 666 ok (325 tablero + 136 sheets + 134 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` al día (commits de esta ronda).  
- **Vercel free tier** sigue sin cupo (`api-deployments-free-per-day`).  
- **Re-copiar `Codigo.gs`** si aún no (asunto + TSV en correo).  
- CSP mapa: añade `archive-api.open-meteo.com` (en `vercel.json`).

## Entregado (#61–63)

| # | Mejora | ¿Cambia decisión? |
|---|--------|-------------------|
| 61 | Panel **dos TSV** en Entrada (sin planilla) | Sí: diff semanal solo con exports |
| 61 | **Guardar ranking** local sin descargar | Sí: un clic para «vs última» |
| 61 | **Densidad OSM vs demo** (n + lectura) | Sí: catálogo incompleto / ancla |
| 62 | **Viento histórico** Open-Meteo en ficha (punto) | Sí: clase real vs proxy regional |
| 63 | **Auto-guardar ranking al salir** (opt-in) | Sí: no se pierde la referencia |

## Siguiente cola

1. Halo pin país con escala continua m/s (histórico o proxy)  
2. Cache local de viento histórico por parque (TTL)  
3. Diff ranking embebido en informe HTML  
4. Overpass a nivel vista país (conteo OSM por parque, batch)  

### Ideas nuevas

1. Comparar viento histórico vs umbral de standby por viento en planilla.  
2. Badge en lista de parques: «OSM n vs demo m» sin abrir ficha.  
3. Exportar pack de rankings de N semanas como JSON de preferencias.  

### API / fuente

- **Open-Meteo archive** (ya cableado en ficha; media diaria 10 m → proxy 100 m).  
- Climate API multi-modelo si se quiere normal 1991–2020.  
- GWA raster solo con proxy server-side.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
