# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero |
| https://tablero-iner.vercel.app/demo | Demo con datos sintéticos |
| https://tablero-iner.vercel.app/de-pantallazos | Artefacto meta |
| https://tablero-iner.vercel.app/reconstruccion | Memorando H1–H8 |
| https://tablero-iner.vercel.app/mapa-3d.html | 75 parques · OSM · re-anclar |
| https://tablero-iner.vercel.app/prevuelo | Checklist pre-vuelo |
| `?demo&tab=subidas&h=lote` | Hallazgo H1 en vivo |

## Pruebas

```
node tests/todas.mjs
→ 369 ok (172 tablero + 92 sheets + 51 mapa + 33 xlsx + 21 clima)
```

## Entregado en este loop

| # | Mejora | Evidencia |
|---|--------|-----------|
| 1–23 | (checkpoint previo) | ESTADO anterior |
| 24 | **Clima histórico × contaminadas** (Open-Meteo Archive) | pestaña Jornada · explicable/sospechosa |
| 25 | **% contaminadas del mes** en correo GS | KPI de calidad de dato |
| 26 | **Re-anclar layout demo** al centroide OSM | botón en mapa · estados intactos |
| 27 | **Import reglas: modo reemplazar** + diff simétrico (−) | checkbox + confirm |

## Siguiente en la cola (paso 3)

1. Export heatmap contaminación en el informe HTML  
2. Checklist: QR local (canvas) con hash del pre-vuelo  
3. Auto-sugerir sitio Clima desde lat/lon de la planilla  
4. Global Wind Atlas / recurso a largo plazo  

### Ideas nuevas (esta vuelta)

1. Al cruzar clima, ofrecer “exportar sospechosas.csv” (solo nFila + fecha + parque, sin obs).  
2. Tras re-anclar OSM, guardar offset en localStorage por nombre de parque.  
3. En el correo GS, enlace deep-link `?tab=jornada` al tablero desplegado (si hay URL de prod).

### API / fuente

- **Open-Meteo Archive** integrado (`archive-api.open-meteo.com`); smoke 168 h Calama.  
- CSP actualizada con `archive-api.open-meteo.com`.  
- Siguiente: **Global Wind Atlas** o reanálisis ERA5 vía Open-Meteo para viento a 100 m (mejor proxy de corte de turbina).

## Cómo seguir

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
# LOOP.md · no preguntar · construir la siguiente de la cola
```
