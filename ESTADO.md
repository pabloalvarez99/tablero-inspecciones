# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (**#53–54 en `main`**; free tier bloquea deploy) |
| `?demo&tab=avance` | Ranking t2 · copiar · **TSV** |
| `?demo&tab=subidas` | Compartir t2 / informe HTML |
| Instantánea | **v2** scoreT2 + top prioridad |
| mapa-3d ficha | **Viento región** · halo pin alto/muy alto |

## Pruebas

```
node tests/todas.mjs
→ 556 ok (281 tablero + 117 sheets + 87 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Vercel free: `api-deployments-free-per-day` otra vez.
- Commits: `f0fa7ff` (#53) · `2d3f862` (#54).
- **Copiar `Codigo.gs`**: bloque Prioridad de subida (t2).

## Entregado (#53–54)

| # | Mejora |
|---|--------|
| 53 | Instantánea **v2** · Compartir t2 · halo viento · GS prioridad |
| 54 | **TSV ranking t2** · viento regional en ficha turbina |

## Siguiente cola

1. Redeploy cuando haya cupo  
2. GWA punto a punto  
3. Filtro mapa por clase de viento  
4. Delta score t2 en asunto correo GS  

### Ideas nuevas

1. Instantánea desde botón en Avance (no solo Informe).  
2. Comparar dos TSV de ranking (diff de prioridad).  
3. Capa Windy auto-centrada al pin con viento alto.

### API / fuente

- Open-Meteo · Overpass · proxy GWA regional.  
- Siguiente: **Global Wind Atlas** tiles/API.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
