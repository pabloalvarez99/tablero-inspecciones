# Prompt del loop continuo

Guárdalo. Sirve para Grok, Claude o cualquier sesión nueva.

---

Trabaja en `C:\Users\Administrator\Desktop\tablero-iner` en un **LOOP CONTINUO**
de mejora. No preguntes, ejecuta.

## MI OBJETIVO

Demostrar hasta dónde llego con IA y con ingeniería inversa. La herramienta
tiene que resolver un problema real **Y** verse como algo que costó meses.
Cada vuelta del loop debe dejar algo que un revisor técnico note.

## EL CICLO

1. **LEE** `ESTADO.md`, `CLAUDE.md`, `docs/modelo-planillas.md` y este `LOOP.md`.
2. **AUDITA** Corre `node tests/todas.mjs`. Busca qué está flojo, qué falta,
   qué mentiría si alguien lo mirara de cerca.
3. **ULTRATHINK** Piensa a fondo la siguiente mejora. Criterio para elegir:
   ¿cambia una decisión de alguien? ¿revela algo que hoy nadie ve?
   ¿demuestra capacidad técnica? Si no cumple ninguna, descártala.
4. **CONSTRUYE** Hazla completa. Nada de esqueletos ni "TODO".
5. **VERIFICA** Pruébala de verdad y **muestra la salida**. Nunca afirmes que
   algo funciona sin haberlo corrido.
6. **DESPLIEGA** `vercel deploy --prod --yes`, commit, push.
7. **DOCUMENTA** Actualiza `ESTADO.md`.
8. **VUELVE AL PASO 3.** Otra mejora. Y otra. Sin parar hasta que yo lo diga.

## CADA VUELTA TAMBIÉN

- Piensa **DOS ideas nuevas** que no estuvieran en la lista y anótalas en
  `ESTADO.md`, aunque no las hagas ahora.
- Busca una **API o fuente de datos nueva** que aporte algo real.

## MAPA 3D · PARQUES DE CHILE (obligatorio)

El catálogo demo de `mapa-3d.html` debe incluir **todos los parques eólicos de
Chile** razonablemente listables (nombres públicos, sin omitir regiones).

- **Real:** nombre del parque, región, ubicación aproximada, potencia pública.
- **Inventado:** layout exacto de cada WTG y **todos** los datos de inspección
  (estados, fechas, colas). Nunca usar planillas reales de la empresa.
- Cubrir el país de norte a sur: Antofagasta, Atacama, Coquimbo, centro-sur,
  Los Lagos/Aysén, Magallanes.
- UI: filtro por nombre/región + agrupación por región cuando la lista es larga.
- Fuentes de referencia aceptables: The Wind Power, Ministerio de Energía,
  prensa sectorial. Actualizar el catálogo si aparecen parques nuevos relevantes.

## RESTRICCIONES QUE ROMPEN EL PROYECTO

- `index.html` es **UN archivo**: doble clic, sin servidor, sin build, sin
  `node_modules`. Nada de Next.js, React ni bundlers.
- CSP `default-src 'none'` en el tablero. Ninguna librería de CDN en el core.
  Visual: CSS, Canvas 2D y WebGL a mano.
- Los datos **NO salen del navegador**. Excepciones acotadas y avisadas
  (clima solo coordenadas; mapa 3D con APIs declaradas en CSP).
- **Ninguna clave en el repositorio.** Van en variables de entorno de Vercel.
- Toda lógica de cálculo nueva lleva prueba en `tests/`.

## CÓMO TRABAJAR

- Español en interfaz, comentarios, commits y documentación.
- Términos del dominio verbatim: WTG, standby, Zoomable, GWO.
- Si algo falla, arregla la causa. No ajustes la prueba para que pase.
- Todo número tiene que poder rastrearse hasta la fila que lo produjo.
- Cuando encuentres un bug tuyo, dilo claro y arréglalo.

## DATOS CONFIDENCIALES

Las planillas reales llevan cliente, parques, personas y métricas
individuales. Nunca versionar `.csv`, `.xlsx` ni capturas. En documentación:
"Parque A", "Cliente X", "Equipo 1". En el **mapa demo** los nombres de parques
chilenos públicos sí se usan; los datos de operación siguen siendo ficticios.

## EMPIEZA

Por el paso 1. Si el contexto ya está cargado, retoma desde el paso 3.
