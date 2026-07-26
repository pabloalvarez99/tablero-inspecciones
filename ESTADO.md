# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (redeploy si el cupo free lo permite) |
| `?demo&tab=subidas` | PE Echo · Compartir t2 / informe HTML |
| `?demo` + Guardar/Comparar instantánea | **v2** con scoreT2 y prioridad |
| mapa-3d | Halo celeste = viento regional alto/muy alto |

## Pruebas

```
node tests/todas.mjs
→ 552 ok (277 tablero + 117 sheets + 87 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- Free Vercel intermitente (`api-deployments-free-per-day`).
- **Copiar `Codigo.gs`**: bloque «Prioridad de subida (t2)» en hoja resumen.

## Entregado (#48–53)

| # | Mejora |
|---|--------|
| 48–52 | Ranking t2, coropleto pin, HTML t2, copiar, filtro, diff Δt2, GWA proxy, optgroup región |
| 53 | **Instantánea v2** (scoreT2 + top prioridad) · **Compartir t2** · halo viento pin · bloque GS prioridad |

## Siguiente cola

1. GWA punto a punto (tiles/API)  
2. Instantánea exportada también desde Avance (botón)  
3. Filtro mapa por clase de viento  

### Ideas nuevas

1. Delta de score t2 en asunto del correo GS (`sc 40→15`).  
2. Badge «viento alto» en ficha de parque 3D.  
3. Export ranking t2 a `.tsv` para pegar en Sheets.

### API / fuente

- Open-Meteo · Overpass · proxy GWA regional estático.  
- Siguiente: **Global Wind Atlas** tiles o DTU.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
