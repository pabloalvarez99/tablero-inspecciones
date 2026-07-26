# Checkpoint · 26 de julio de 2026 (loop continuo)

## En línea

| URL | Qué |
|-----|-----|
| https://tablero-iner.vercel.app | Tablero (prod mid-sesión #48; #50+ puede estar solo en `main`) |
| `?demo&tab=avance` | Ranking t2 + copiar texto |
| `?demo&tab=subidas` | PE Echo · informe HTML t2 |
| mapa-3d · Vista país | Tamaño ∝ % atrasadas · **Solo con atrasadas** |

## Pruebas

```
node tests/todas.mjs
→ 527 ok (267 tablero + 113 sheets + 76 mapa + 17 checklist + 33 xlsx + 21 clima)
```

## Deploy

- #48 prod OK (`8656bf0`). Luego free tier 100/día de nuevo.
- **Copiar `Codigo.gs`** al workbook (score t2).

## Entregado (#48–50)

| # | Mejora |
|---|--------|
| 48 | Ranking score t2 en Avance + coropleto tamaño pin |
| 49 | Informe HTML hueco t2 + score GS paridad |
| 50 | Copiar ranking (texto plano) + filtro mapa «Solo con atrasadas» |

## Siguiente cola

1. Global Wind Atlas / recurso medio estático Chile  
2. Diff instantáneas con delta t2  
3. Redeploy Vercel  

### Ideas nuevas

1. Optgroup vista país por región con subtotal de atrasadas.  
2. Web Share API del informe t2 en móvil.  
3. Columna score t2 en hoja resumen de Apps Script.

### API / fuente

- Open-Meteo · Overpass OSM — en uso.  
- **Global Wind Atlas**.  
- ERA5-Land multi-año.

```bash
cd C:\Users\Administrator\Desktop\tablero-iner
node tests/todas.mjs
vercel deploy --prod --yes
```
