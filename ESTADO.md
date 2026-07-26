# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod #55; `main` adelante; free tier sin cupo) |
| Instantánea v3 | **nDoble** + top score doble + lista dobles |
| mapa-3d | Borde pin por **delta OSM** · preset **atrasadas sin OSM** · **vientos catálogo** · anillos al entrar al parque |
| Correo GS | [Doble] · N doble · diff ranking |

## Pruebas

```
node tests/todas.mjs
→ 757 ok (353 tablero + 147 sheets + 186 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- `main` #74. Redeploy cuando Vercel free permita.  
- **Re-copiar `Codigo.gs`** si falta (doble + [Doble] + diff).

## Entregado (#74)

| # | Mejora |
|---|--------|
| 74 | Instantánea **v3** con nDoble + diff dDoble |
| 74 | Borde pin país por **delta OSM** (ámbar/celeste/rojo) |
| 74 | Preset **Atrasadas sin OSM** · **Vientos catálogo** (≤12, 1/s) |
| 74 | Al salir de vista país: anillos OSM del batch cerca del parque |

## Siguiente cola

1. Diff de dos exports de conteo OSM por fecha  
2. nDoble en asunto GS ya está; umbral N en CFG GS  
3. Webhook conteos opcional  
4. Micro-sparkline de nDoble en informe  

### Ideas nuevas

1. Cola de refresh vientos con resume (pausar y continuar).  
2. Badge «sin OSM» en select de parques.  
3. Export pack instantánea + conteo OSM juntos.  

### API / fuente

- Open-Meteo archive (batch rate-limited).  
- Overpass Chile.  
- PropertiesService.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
