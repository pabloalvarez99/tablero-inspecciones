# Ultra plan de producto — artefacto gigante desde capturas

**Objetivo del producto (no comercial):** demostrar que, con IA y criterio, a partir
de unos pantallazos de planillas se puede reconstruir un **sistema multi-capa**
completo: modelo, motor de cálculo, interfaz, validador, pruebas y apéndices.

**No es:** oferta a INER, onboarding de usuarios, guion de venta, app móvil, login.

**Sí es:** densidad de ingeniería visible. Cada pantalla del producto debe poder
responder: *¿de qué patrón de la planilla salió esto?*

Fecha del plan: 2026-07-26.  
Base actual: `index.html` + `apps-script/` + `docs/modelo-planillas.md` + `presentacion.html` + `mapa-3d.html` + `tests/` (201 pruebas: 96+51+33+21).

---

## 1. Principio rector

```
captura (estructura)  →  hallazgo  →  regla formal  →  módulo de producto  →  prueba
```

Si un módulo no tiene trazo a un hallazgo, es bulto. Si un hallazgo no tiene módulo,
es paper sin prueba.

**Restricciones que no se negocian** (heredadas de `CLAUDE.md`):

| Restricción | Implicación en este plan |
|-------------|--------------------------|
| Un archivo principal usable offline | El monstruo vive en `index.html`; las piezas meta son HTML hermanos |
| Cero CDN en el core | Canvas/CSS propios; Google solo en `mapa-3d.html` con CSP propia |
| Datos no salen del navegador | Demo y memorando con datos ficticios; nunca capturas reales en el repo |
| Confidencialidad | Parques A…G, sin clientes ni personas |
| Toda lógica de cálculo con prueba | Los hallazgos nuevos → tests en `tests/` |

---

## 2. Mapa del monstruo (arquitectura de producto)

```
                    ┌─────────────────────────────────────┐
                    │  CAPA 0 · META (demuestra capacidad) │
                    │  presentacion.html  hallazgos.html  │
                    │  escala (panel) · evidencia split    │
                    └──────────────────┬──────────────────┘
                                       │ enlaces profundos
                    ┌──────────────────▼──────────────────┐
                    │  CAPA 1 · MOTOR (prueba el modelo)   │
                    │  index.html: parseo → validación →  │
                    │  métricas → 9 vistas → canvas        │
                    └──────────────────┬──────────────────┘
                                       │ mismo modelo
              ┌────────────────────────┼────────────────────────┐
              ▼                        ▼                        ▼
     CAPA 2 · SHEETS            CAPA 3 · PRUEBAS          CAPA 4 · APÉNDICE
     apps-script/Codigo.gs      tests/*.mjs               mapa-3d.html
     correo diario              201 asserts               api/* (opcional)
     docs/modelo-planillas.md   corridos en Node          clima Open-Meteo
```

### Superficie de URLs (producto)

| Ruta | Rol | Estado hoy | Meta |
|------|-----|------------|------|
| `/presentacion.html` o `/de-pantallazos` | Portada meta: input→output, escala, evidencias, diff | Framing operativo viejo | Reescritura total |
| `/hallazgos.html` o `/reconstruccion` | Memorando navegable del modelo | No existe como HTML | Crear |
| `/index.html` + `?demo` | Sistema vivo | Sólido | Chips hallazgo→módulo + panel escala |
| `/index.html?demo&h=lote` | Deep link a hallazgo dentro del tablero | No | Añadir |
| `/mapa-3d.html` | Encore visual | Existe | Queda apéndice, no centro |
| `tests/*` | Evidencia ejecutable | En repo, no visible en UI | Panel “pruebas” en meta |
| `apps-script/` | Segundo runtime | Existe + paridad parcial | Mencionar en mapa de artefactos |

---

## 3. Inventario de hallazgos → módulos (el esqueleto del producto)

Cada fila es un **contrato de producto**: si no se ve en la UI meta o en el tablero, el monstruo está incompleto.

| ID | Hallazgo | Dónde se ve hoy | Qué falta para “gigante” |
|----|----------|-----------------|--------------------------|
| H1 | Zoomable es por **lote**, no por turbina (38→13) | Subidas, correo GS parcial | Diff animado; evidencia split; chip en readout |
| H2 | Cadena de **4 estaciones**; atasco en t2 | Modelo en MD; débil en UI | Diagrama en hallazgos + avance t2 si hay columnas |
| H3 | **18 %** reinspección; vuelos 97≠82 | Avance / métricas | Chip + memorando con tabla por parque |
| H4 | Standby **repetido** y traslado contaminado (4:41→0:16) | Standby, auditoría | Diff + evidencia lado a lado |
| H5 | Fila de **total/duplicado** infla sumas | Auditoría | Evidencia en meta con fila TOTAL plantada |
| H6 | Entrada al parque >> hops entre WTG | Jornada (parcial) | Destacar en hallazgos; no optimizador de ruta |
| H7 | SLA proveedor (t3) ≠ reloj planilla (t1+t2) | Informe / subtítulos | Bloque explícito en memorando + subidas |
| H8 | Estados en **color de letra** no consultables | No modelado en producto | Documentar límite; no fake-OCR |
| H9 | Listas en celda (`5, 6, 10…`) | No normalizadas a filas | Feature opcional fase 2 |
| H10 | Externa vs interna = trabajo distinto | Multi-fuente | Mapa en meta “dos libros” |

---

## 4. Piezas de producto a construir (solo las que demuestran capacidad)

### P0 — Portada meta `presentacion.html` (reescritura)

**Propósito:** una sola página que se sienta “sistema”, no landing.

**Secciones obligatorias (orden de scroll):**

1. **Hero de asimetría**  
   - Título: de capturas a sistema (no “para operaciones de…”)  
   - Disclaimer: no afiliado, datos ficticios, sin planillas de clientes  

2. **Contadores de escala** (números del artefacto real, no inventados)  
   - ~201 pruebas · 9 vistas · 59 funciones · 2 runtimes (browser + Sheets) · 0 dependencias core · N hallazgos documentados · tamaño del modelo  
   - Animación de conteo al entrar en viewport (CSS/JS propio)

3. **Input → output**  
   - Izquierda: siluetas de “hojas” (grid abstracto, no screenshots reales)  
   - Derecha: lista de capas construidas con links  

4. **Diff conceptual planilla vs realidad** (componente reutilizable)  
   - Caso H1: `38 d` → desglose `25 campaña + 13 latencia`  
   - Caso H4: `4:41` → `0:16` traslado real  
   - Interacción: click o toggle “lectura de planilla / lectura correcta”

5. **Tablero de evidencias (split)**  
   - Columna A: grilla mock estilo Sheets (mismas fechas en Zoomable, standby repetido)  
   - Columna B: lectura del motor (lote, standby por día, error de duplicado)  
   - Datos 100 % sintéticos, mismos *patrones* que el modelo  

6. **Mapa hallazgo → módulo**  
   - Cards H1…H7 con link a `index.html?demo&tab=…` y a ancla en `hallazgos.html`  

7. **Junior pidió X / se construyó Y**  
   - Tabla de contraste (capacidad de criterio, no de features)  

8. **Mapa de artefactos del repo**  
   - Checklist visual de todo lo que compone el monstruo  

9. **Enlaces de salida**  
   - Sistema vivo · Memorando · Mapa 3D (encore) · (sin “ofrecer” nada)

**No incluir:** guion de WhatsApp, CTA de venta, logos de INER/Nearthlab como marca propia.

---

### P1 — Memorando `hallazgos.html`

**Propósito:** el `modelo-planillas.md` como producto navegable (el dueño puede leer sin GitHub).

**Estructura:**

| Bloque | Contenido | Interacción |
|--------|-----------|-------------|
| Índice sticky | H1–H10 + topología | jump links |
| Topología | Libro externa / interna | diagrama CSS |
| Cadena 4 estaciones | t1 t2 t3 | highlight del atasco t2 |
| Por hallazgo | Verificado / Inferido / Por confirmar | badge de certeza |
| Tablas | A…G, reinspección, latencias | solo ficticio/anonimizado del doc |
| Fórmulas reconstruidas | STOP, duración, traslado | code blocks tipografía data |
| Límites | color de letra, sin API Zoomable | sección honesta |
| Puente al motor | “esto se calcula en…” | links a tabs |

**Fuente de verdad:** `docs/modelo-planillas.md`. El HTML no inventa hallazgos nuevos; solo empaqueta.

**Tamaño objetivo:** una página scrolleable, no SPA. Mismo design system (Bahnschrift / Cascadia / panel dark).

---

### P2 — Motor `index.html` (trazabilidad, no feature dump)

Cambios **mínimos y visibles** que unen motor ↔ meta:

| Cambio | Detalle |
|--------|---------|
| Chips `Hallazgo Hn` | En cabeceras de Subidas, Standby, Avance, Regla de antigüedad, Informe |
| Deep link `?h=lote\|reinsp\|standby\|cadena\|total` | Activa tab + scroll al bloque + resalta chip 3 s |
| Panel colapsable **Escala del artefacto** | En footer o leyenda: pruebas, vistas, promesa CSP, link a presentacion/hallazgos |
| Banner demo | Ya existe: reorientar copy a “datos sintéticos con problemas plantados” (sin pitch) |

**No** agregar pestañas nuevas salvo que un hallazgo no tenga casa (hoy no hace falta).

---

### P3 — Diff y evidencia como componentes reutilizables

Para no duplicar lógica entre `presentacion.html` y (opcional) un modal del tablero:

**Opción A (recomendada por restricciones):** copiar el mismo bloque HTML/CSS/JS en presentacion (y un subset en hallazgos). Sin bundler, sin shared module.

**Opción B:** un `componentes.html` no — rompe “abrir y listo”.

Datos sintéticos del split de evidencia (contrato):

```
Parque A · WTG 1..N
  fechas inspección distintas
  Zoomable idéntico en todas  →  motor: un lote, latencia desde última
Parque C · mismo standby en 3 filas del mismo día
  → motor: STANDBY_REPETIDO + suma por jornada
Fila TOTAL al final
  → motor: FILA_RESUMEN excluida
```

Deben coincidir en espíritu con el demo de `btnDemo` para que al saltar al tablero no haya disonancia.

---

### P4 — Escala y pruebas como producto

| Elemento | Implementación |
|----------|----------------|
| Contadores | Leídos de constantes en la página meta (actualizar a mano al cambiar tests) **o** un `tests/manifest.json` generado por script y leído solo en presentacion si se sirve por HTTP — para file://, constantes embebidas |
| Lista de baterías | 4 filas: tablero 96, apps-script 51, xlsx 33, clima 21 |
| Cómo correrlas | Un renglón: `node tests/tablero.mjs` etc. (para quien clone; no es onboarding INER) |

**No** montar un runner en el navegador (haría falta empaquetar Node). La prueba de capacidad es: *existen, pasan, se enumeran*.

---

### P5 — Apps Script como “segundo cerebro” visible

En la capa meta, una card:

- Mismo modelo de lote + reinspección  
- Sale por correo  
- Link a `apps-script/INSTALACION.md` solo como artefacto del repo, no como “instálalo en tu empresa”

No reescribir el GS en esta fase salvo bugs de paridad.

---

### P6 — Apéndice mapa 3D (encore, no centro)

| Hacer | No hacer |
|-------|----------|
| Link desde presentacion como “capa 4” | Ponerlo en el hero |
| Mantener fallback Canvas sin Google | Obligar API key para la demo meta |
| CSP separada (ya en vercel.json) | Abrir CSP del index al mundo Google |

---

## 5. Design system (producto visual)

Todo HTML hermano comparte tokens ya usados:

- `--ink / --panel / --beam / --nominal / --caution / --alarm`
- Display: Bahnschrift condensed  
- Data: Cascadia Mono  
- Radio 3px, sin sombras suaves tipo SaaS, estética sala de control  

**Componentes visuales nuevos a estandarizar en CSS:**

| Componente | Uso |
|------------|-----|
| `.scale-strip` | Contadores de escala |
| `.diff-pair` | Planilla vs realidad |
| `.evidence-split` | Dos columnas grilla/motor |
| `.find-card` | Hallazgo → módulo |
| `.badge-ver` / `.badge-inf` / `.badge-pc` | Certeza del modelo |
| `.chip-h` | Chip hallazgo en el tablero |

Sin ilustraciones stock, sin fotos de drones (evita parecer brochure INER).

---

## 6. Deep links (contrato de navegación)

| URL | Comportamiento |
|-----|----------------|
| `/de-pantallazos` → presentacion | redirect Vercel |
| `/reconstruccion` → hallazgos | redirect |
| `/demo` → index?demo | ya existe |
| `index.html?demo&tab=subidas&h=lote` | demo + tab + highlight H1 |
| `index.html?demo&tab=standby&h=standby` | H4 |
| `index.html?demo&tab=avance&h=reinsp` | H3 |
| `hallazgos.html#h1-lote` | ancla memorando |
| `presentacion.html#evidencia` | ancla split |

---

## 7. Datos y confidencialidad (producto)

| Permitido | Prohibido |
|-----------|-----------|
| PE Norte/Costa… del demo actual | Nombres reales de parques/clientes |
| Siluetas de grilla genéricas | Pegar PNG de capturas con overlay LIVE / VESTAS |
| Citar patrones del MD (A…G) | Versionar CSV/XLSX reales |
| “Inspirado en planillas de operación de inspección eólica” | “Software oficial de INER” |

---

## 8. Pruebas y calidad (definición de hecho)

### Por pieza

| Pieza | Hecho cuando |
|-------|----------------|
| presentacion | Scroll completo sin JS error; contadores correctos; 4+ links a tabs reales funcionan; file:// usable salvo clima |
| hallazgos | Todas las anclas H1–H7; badges de certeza; sin datos reales |
| chips index | `?h=` resalta y cambia tab; sin `?h` no molesta |
| tests | `node tests/*.mjs` → 0 fallas (201) tras cualquier cambio de motor |
| deploy | CSP del index intacta; presentacion/hallazgos solo `'unsafe-inline'` scripts |

### Regresión consciente

- No romper `?demo` ni multi-fuente  
- No meter Google en CSP global  
- No guardar planillas en localStorage  

---

## 9. Orden de implementación (sprints de producto)

### Sprint A — Meta monstruo (prioridad máxima)

1. Reescribir `presentacion.html` (P0 completo)  
2. Crear `hallazgos.html` (P1) desde el MD  
3. Redirects en `vercel.json`: `/de-pantallazos`, `/reconstruccion`  
4. Deploy + verificación de links  

**Salida:** una URL que por sí sola se siente gigante.

### Sprint B — Trazabilidad en el motor

1. Chips + `?h=` en `index.html` (P2)  
2. Alinear copy del banner demo  
3. Panel escala en footer del tablero  
4. Tests verdes  

**Salida:** del meta se salta al cálculo vivo del mismo hallazgo.

### Sprint C — Endurecer evidencia

1. Diff dual H1+H4 pulido  
2. Evidence split con los 3 patrones plantados  
3. Constantes de escala = números reales de la última corrida de tests  
4. Card Apps Script en presentacion  

**Salida:** no hace falta “creer”: se ve el patrón y el motor.

### Sprint D — Encore (opcional)

1. Mapa 3D solo como capa 4 en el mapa de artefactos  
2. Si hay tiempo: H9 normalizador de listas en celda + tests  
3. Si hay columnas Worker/Zoomable conteo: métrica t2 explícita + tests  

---

## 10. Qué queda explícitamente fuera

| Fuera | Motivo |
|-------|--------|
| Guion de presentación oral / WhatsApp | Pedido del usuario: solo producto |
| Login, multi-tenant, backend de planillas | Rompe promesa y el relato de capacidad offline |
| App móvil nativa | Baja señal reverse-engineering / alto costo |
| Integración API Zoomable | Acceso, NDA, no es el punto |
| Clonar iner.cl | Confunde con marketing |
| OCR de colores de celda (H8) | Frágil; documentar como límite |
| Chatbot sobre la planilla | Genérico; no prueba H1–H4 |
| Refactor a React/Vite | Viola restricción fundacional |

---

## 11. Métricas de “suficientemente gigante”

| Métrica de producto | Umbral |
|---------------------|--------|
| Capas navegables distintas | ≥ 4 (meta, motor, memorando, apéndice o sheets) |
| Hallazgos con casa en UI | ≥ 6 de H1–H7 |
| Pruebas verdes documentadas en meta | ≥ 150 (hoy 201) |
| Clicks desde presentacion hasta número vivo | ≤ 2 |
| Dependencias del core | 0 |
| Capturas reales en el deploy | 0 |

---

## 12. Riesgos y mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| presentacion se vuelve brochure vacío | Cada sección termina en link a cálculo o a hallazgo verificado |
| index.html crece hasta ser inmantenible | Chips y panel escala: < ~80 líneas netas; no meter el memorando dentro |
| Números de escala se desactualizan | Comentario `// actualizar al correr tests` + checklist pre-deploy |
| Parecer oficial INER | Disclaimer fijo en meta y memorando |
| Scope creep mapa/APIs | Sprint D solo después de A+B verdes |

---

## 13. Checklist de arranque (cuando se implemente)

```
[ ] presentacion.html reescrita (hero asimetría + scale + diff + evidence + mapa H→M)
[ ] hallazgos.html con H1–H7 y badges
[ ] vercel redirects /de-pantallazos /reconstruccion
[ ] index chips + ?h=
[ ] footer escala + links meta
[ ] node tests/* → 0 fallas
[ ] vercel --prod
[ ] verificar 5 deep links a mano
```

---

## 14. Decisión de diseño ya tomada

- **Framing:** artefacto de capacidad / ingeniería inversa, no oferta comercial.  
- **Centro de gravedad:** hallazgos H1–H4 + motor que los calcula.  
- **Meta primero (Sprint A), motor después (Sprint B):** la percepción de “gigante” nace de la capa 0; la credibilidad se cierra cuando el link cae en el número vivo.  
- **Un design system, varios HTML:** sin bundler.  
- **Tests en repo:** ya importados; la meta los expone, no los reescribe.

---

## 15. Siguiente acción

Implementar **Sprint A completo** y en la misma ronda el mínimo de **Sprint B** (chips + `?h=`) para que ningún card de hallazgo sea un callejón sin salida.

Orden de archivos a tocar:

1. `presentacion.html` (rewrite)  
2. `hallazgos.html` (new)  
3. `vercel.json` (redirects)  
4. `index.html` (chips, `?h=`, footer escala, copy banner)  
5. Deploy + corrida de tests
