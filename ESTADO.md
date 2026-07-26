# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo diario) |
| Avance | **Pack diario + diff packs** · heatmap nDoble · diff contextos/doble |
| mapa-3d | Pausar vientos · **Δ OSM negativa** · TSV auto · link checklist |
| Checklist | Ítem Cobertura mapa si nOsm=0 |
| Correo GS | [Acceso] · [Cobertura] · **[Doble↑]** · KPI ent/% zoom |

## Pruebas

```
node tests/todas.mjs
→ 873 ok (407 tablero + 165 sheets + 220 mapa + 27 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #78–88 en GitHub (`16e1688`). Redeploy cuando Vercel free permita.
- **Re-copiar `Codigo.gs`** al workbook (asunto + prefijos + NDOBLE_PREV).

## Entregado esta sesión (#78–88)

| # | Mejora |
|---|--------|
| 78 | Pausar cola de vientos + contexto del día con OSM + TSV auto OSM país |
| 79 | GS: KPI entrada/traslado + **[Acceso]** |
| 80 | Diff de contextos del día (nDoble, t2, OSM) |
| 81 | Checklist pre-vuelo: ítem sin OSM + link desde mapa |
| 82 | Heatmap calendario nDoble (28 d) |
| 83 | GS: **[Cobertura]** + KPI `% zoom` |
| 84 | Diff ranking doble (TSV / vs última) |
| 85 | GS: snapshot nDoble + **[Doble↑]** si sube ≥2 |
| 86 | Mapa: filtro **Solo Δ OSM negativa** |
| 87 | **Pack diario** (contexto + ranking t2 + doble + hist) |
| 88 | UI **Diff packs** diarios en Avance |

## Siguiente cola

1. Estimador de campaña: export a TSV  
2. Diff score doble por parque en correo GS  
3. Pronóstico Open-Meteo × parques con atrasadas  
4. Badge delta nDoble en lista mapa  

### Ideas nuevas

1. Prefijo [Doble↑] también en hoja `_Resumen`.  
2. Auto-guardar pack diario al cerrar pestaña (solo conteos).  
3. Heatmap de contaminadas cruzado con nDoble por día.  

### API / fuente

- **CNE / Coordinador Eléctrico** (MW eólicos Chile).  
- Open-Meteo archive + forecast.  
- Overpass.  
- PropertiesService (`RANK_T2_PREV`, `NDOBLE_PREV`).

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
