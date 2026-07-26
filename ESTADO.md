# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; deploys posteriores en `main` sin cupo free hoy) |
| `?demo&tab=avance` | Ranking t2 · TSV · **diff TSV** · **vs última** · instantánea |
| mapa-3d · Vista país | Atrasadas · Viento alto · **preset combinado** · viento por **coords** |
| Correo GS | KPI t2 · asunto ≤100 · **bloque TSV ranking** pegable |

## Pruebas

```
node tests/todas.mjs
→ 633 ok (318 tablero + 136 sheets + 108 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` al día (`39c2b7a` + commits de TSV correo / diff textos).  
- **Vercel:** `api-deployments-free-per-day` — `vercel deploy --prod --yes` cuando haya cupo.  
- **Re-copiar `Codigo.gs`** (asunto truncado, TSV en HTML del correo, KPI t2).

## Entregado esta sesión (#57–60)

| # | Mejora | ¿Cambia decisión? |
|---|--------|-------------------|
| 57 | Diff ranking t2 por archivo `.tsv` en Avance | Sí: qué parque empeoró desde la última exportación |
| 57 | Preset mapa **Atrasadas + viento** | Sí: foco en cola + clima hostil |
| 58 | Asunto GS ≤ 100 c (conserva `1º parque`) | Sí: triage en bandeja Gmail |
| 58 | **vs última** (localStorage solo conteos) | Sí: un clic sin buscar el archivo |
| 59 | Viento proxy por **lat/lon** | Sí: filtros de viento más fieles al sitio |
| 60 | TSV ranking en **correo GS** + `diffTsvRankingT2Textos` | Sí: ciclo correo → Sheets → diff sin planilla |

## Siguiente cola

1. Open-Meteo Climate wind multi-año por punto (aviso + CSP)  
2. UI doble archivo TSV sin planilla cargada  
3. Instantánea auto al `beforeunload` (opt-in)  
4. Overpass: densidad OSM vs layout demo  

### Ideas nuevas

1. Botón «guardar ranking ahora» sin descargar.  
2. Halo de pin con escala continua m/s.  
3. Diff ranking embebido en informe HTML autocontenido.  

### API / fuente

- **Open-Meteo Climate API** (`wind_speed_10m_mean`) por lat/lon.  
- Global Wind Atlas tiles vía proxy server si se justifica.  
- Overpass OSM (ya en mapa).

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
