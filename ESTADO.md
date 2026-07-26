# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo deploy) |
| Entrada | Diff dos TSV ranking |
| `?demo&tab=avance` | Ranking · auto al salir · vs última |
| Informe | **Diff ranking vs última** en MD y HTML |
| mapa-3d | Caché viento 7d · leyenda m/s · **export vientos** · halo continuo |

## Pruebas

```
node tests/todas.mjs
→ 697 ok (330 tablero + 136 sheets + 160 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` actualizado esta ronda.  
- **Vercel free:** redeploy cuando haya cupo.  
- **Re-copiar `Codigo.gs`** si falta (asunto + TSV).

## Entregado (#65–66)

| # | Mejora |
|---|--------|
| 65 | **Caché viento histórico** (TTL 7 d) + aplicar al catálogo + discrepancia proxy/hist |
| 65 | **Leyenda halo m/s** en pie de vista país |
| 65 | **Diff ranking en informe** MD/HTML vs ranking local |
| 66 | **Export/import JSON** de vientos históricos (solo lat/lon + m/s) |

## Siguiente cola

1. UI importar vientos (file input) en mapa  
2. Batch Overpass vista país (n OSM por parque)  
3. Cruzar viento histórico con standby «viento» en planilla  
4. Cache multi-año climate normals  

### Ideas nuevas

1. Botón «refrescar vientos del catálogo» (N consultas rate-limited).  
2. Badge en lista de parques: m/s histórico si hay caché.  
3. Incluir diff ranking en el correo GS (vs snapshot en PropertiesService).  

### API / fuente

- Open-Meteo archive (caché local).  
- Open-Meteo Climate normals 1991–2020.  
- Overpass batch con delay para vista país.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
