# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55+ si deploy OK) |
| `?demo&tab=avance` | Ranking t2 · TSV · **instantánea** |
| mapa-3d · Vista país | Solo atrasadas · **Solo viento alto** · halo GWA |
| Correo GS | KPI t2 + score · asunto `sc N · 1º Parque` |

## Pruebas

```
node tests/todas.mjs
→ 570 ok (281 tablero + 123 sheets + 95 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- #55 desplegado mid-sesión; #56 en push.
- **Copiar `Codigo.gs`** (KPI + rankingPrioridadT2_ + asunto 1º parque).

## Entregado (#55–56)

| # | Mejora |
|---|--------|
| 55 | Filtro **solo viento alto** · `sc` en asunto GS · instantánea desde Avance |
| 56 | `rankingPrioridadT2_` · KPI correo atrapadas/score · **1º parque** en asunto |

## Siguiente cola

1. GWA punto a punto  
2. Diff de dos TSV de ranking  
3. Instantánea auto-sugerida al cerrar sesión (opcional)  

### Ideas nuevas

1. Asunto truncado si > 100 chars (Gmail).  
2. Filtro combinado «atrasadas + viento alto» como preset un clic.  
3. Webhook opcional (sin datos de planilla) al superar umbral t2 — solo conteos.

### API / fuente

- Open-Meteo · Overpass · proxy GWA regional.  
- **Global Wind Atlas** tiles/API.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
