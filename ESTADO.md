# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo diario) |
| Avance | Contexto+OSM · **diff contextos** · **heatmap nDoble** · spark/TSV |
| mapa-3d | Pausar vientos · TSV auto OSM · link checklist sin OSM |
| Checklist | Ítem **Cobertura mapa** si nOsm=0 |
| Correo GS | KPI entrada · **[Acceso]** · **[Cobertura]** · % zoom |

## Pruebas

```
node tests/todas.mjs
→ 840 ok (386 tablero + 157 sheets + 216 mapa + 27 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #78–83 en GitHub. Redeploy cuando Vercel free permita (límite `api-deployments-free-per-day`).
- **Re-copiar `Codigo.gs`** al workbook del equipo (asunto + prefijos nuevos).

## Entregado esta sesión (#78–83)

| # | Mejora |
|---|--------|
| 78 | **Pausar cola de vientos** + contexto del día con OSM de localStorage + TSV auto OSM país |
| 79 | GS: KPI entrada/traslado en asunto + prefijo **[Acceso]** (umbral 90 min) |
| 80 | **Diff de contextos** del día (nDoble, t2, OSM) en Avance |
| 81 | Checklist pre-vuelo: ítem sin OSM + link desde tabla OSM país |
| 82 | **Heatmap calendario nDoble** (28 d) en Avance |
| 83 | GS: prefijo **[Cobertura]** si % Zoomable &lt; 50 % (≥10 WTG) + KPI `% zoom` en asunto |

## Siguiente cola

1. Diff ranking doble presión (TSV) como el de t2  
2. Vista campaña: línea de tiempo por parque  
3. Micrográficos de antigüedad en tabla por parque  
4. Estimador de duración de campaña (curva de aprendizaje)  

### Ideas nuevas

1. Alertar en el correo si el delta de nDoble vs snapshot anterior sube ≥2.  
2. Botón «solo parques con Δ OSM negativa» en vista país.  
3. Empaquetar ranking t2 + nDoble + OSM en un solo JSON «pack diario».  

### API / fuente

- **CNE / Coordinador Eléctrico** (capacidad instalada eólica Chile) para validar MW del catálogo.  
- Open-Meteo archive (vientos).  
- Overpass + diff cobertura.  
- PropertiesService (snapshots GS).

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
