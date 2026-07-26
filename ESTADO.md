# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| Avance | Instantánea v3 · **contexto del día** · spark **nDoble** |
| mapa-3d | **Diff OSM** (2 archivos / caché) · vientos con **resume** · prioriza atrasadas |
| Informe | KPI doble presión en resumen |

## Pruebas

```
node tests/todas.mjs
→ 784 ok (361 tablero + 148 sheets + 204 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #76. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** si falta.

## Entregado (#76)

| # | Mejora |
|---|--------|
| 76 | UI **Diff OSM** (TSV/JSON) + alerta pérdida de cobertura |
| 76 | Cola de vientos con **resume** + prioridad por atrasadas |
| 76 | **packContextoOperativo** · spark nDoble · nDoble en informe |

## Siguiente cola

1. Empaquetar contexto + conteo OSM desde mapa (postMessage / download conjunto)  
2. Prefijo [Cobertura] si OSM perdió parques  
3. Tests e2e headless del diff OSM UI  
4. Checklist: item “revisar parques sin OSM”  

### Ideas nuevas

1. Mapa de calor de Δ OSM en pins (ya hay borde; falta leyenda).  
2. Historial nDoble exportable como TSV.  
3. Pausar cola de vientos con botón explícito.  

### API / fuente

- Open-Meteo archive (cola reanudable).  
- Overpass + diff de conteos.  
- PropertiesService.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
