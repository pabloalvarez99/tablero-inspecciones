# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo diario) |
| Proyección | TSV estimación campaña global + por parque |
| Clima | Cruce pronóstico × cola t2 + TSV |
| Avance | Pack diario (con **estimación**) · auto-pack · vs última pack |
| Correo GS | [Acceso] · [Cobertura] · [Doble↑] · diff ranking doble · TSV campaña |

## Pruebas

```
node tests/todas.mjs
→ 906 ok (427 tablero + 178 sheets + 220 mapa + 27 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #89–93 (`e8b2403`). Redeploy cuando Vercel free permita.
- **Re-copiar `Codigo.gs`** (TSV campaña + RANK_DOBLE_PREV).

## Entregado esta ronda (#89–93)

| # | Mejora |
|---|--------|
| 89 | TSV estimación de campaña (global + por parque) tablero + GS |
| 90 | GS: diff ranking doble por parque (RANK_DOBLE_PREV) |
| 91 | Cruce pronóstico Open-Meteo × cola t2 + TSV |
| 92 | Auto-pack diario al salir + vs última pack |
| 93 | Estimación de campaña embebida en pack diario |

## Siguiente cola

1. Badge delta nDoble en lista mapa  
2. Prefijo [Doble↑] en hoja `_Resumen`  
3. Alerta clima si scoreRiesgo ≥ umbral editable  
4. Ordenar sitios de clima por score de cruce  

### Ideas nuevas

1. Diff packs incluye Δ de estimación de cola residual.  
2. Snapshot GS de entrada mediana (Δ acceso entre correos).  
3. TSV del cruce clima en el informe HTML autocontenido.  

### API / fuente

- Open-Meteo forecast + archive.  
- CNE / Coordinador Eléctrico (MW eólicos Chile).  
- PropertiesService: `RANK_T2_PREV`, `NDOBLE_PREV`, `RANK_DOBLE_PREV`.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
