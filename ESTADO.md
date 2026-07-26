# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo diario) |
| Avance | Contexto+OSM · diff contextos · heatmap nDoble · **diff ranking doble** |
| mapa-3d | Pausar vientos · TSV auto OSM · link checklist sin OSM |
| Checklist | Ítem **Cobertura mapa** si nOsm=0 |
| Correo GS | KPI entrada · [Acceso] · [Cobertura] · **[Doble↑]** vs snapshot |

## Pruebas

```
node tests/todas.mjs
→ 859 ok (397 tablero + 165 sheets + 216 mapa + 27 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #78–85 en GitHub. Redeploy cuando Vercel free permita (`api-deployments-free-per-day`).
- **Re-copiar `Codigo.gs`** al workbook del equipo (asunto + prefijos + snapshot nDoble).

## Entregado esta sesión (#78–85)

| # | Mejora |
|---|--------|
| 78 | Pausar cola de vientos + contexto del día con OSM + TSV auto OSM país |
| 79 | GS: KPI entrada/traslado en asunto + prefijo **[Acceso]** (umbral 90 min) |
| 80 | Diff de contextos del día (nDoble, t2, OSM) en Avance |
| 81 | Checklist pre-vuelo: ítem sin OSM + link desde tabla OSM país |
| 82 | Heatmap calendario nDoble (28 d) en Avance |
| 83 | GS: prefijo **[Cobertura]** si % Zoomable &lt; 50 % (≥10 WTG) + KPI `% zoom` |
| 84 | Diff ranking doble (parse TSV, vs última, comparar archivo) |
| 85 | GS: snapshot nDoble + bloque HTML + prefijo **[Doble↑]** si sube ≥2 |

## Siguiente cola

1. Vista campaña: línea de tiempo por parque (mejoras UX)  
2. Micrográficos de antigüedad ya en tabla: enriquecer informe  
3. Estimador de duración de campaña (curva de aprendizaje)  
4. Botón «solo parques con Δ OSM negativa» en vista país  

### Ideas nuevas

1. Empaquetar ranking t2 + nDoble + OSM en un solo JSON «pack diario».  
2. Diff de score doble en el correo GS (snapshot PropertiesService por parque).  
3. Badge en lista de parques del mapa con delta nDoble semanal.  

### API / fuente

- **CNE / Coordinador Eléctrico** (capacidad instalada eólica Chile) para validar MW del catálogo.  
- Open-Meteo archive (vientos).  
- Overpass + diff cobertura.  
- PropertiesService (snapshots GS: RANK_T2_PREV + **NDOBLE_PREV**).

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
