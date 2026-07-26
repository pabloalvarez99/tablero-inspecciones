/**
 * Pruebas de la lógica pura del mapa 3D (resumen por parque, color).
 * Extrae funciones del HTML sin levantar Google Maps ni WebGL.
 */
import fs from "node:fs";

const HTML = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/mapa-3d.html", "utf8");
const m = HTML.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no se encontró el <script> en mapa-3d.html"); process.exit(1); }

// Helpers de datos + Overpass, hasta el puente de APIs.
const bloque = m[1];
const start = bloque.indexOf("const centroDe =");
const end = bloque.indexOf("/* ── Puente hacia las APIs");
if (start < 0 || end < 0) {
  console.error("no se localizaron las funciones de resumen de parque");
  process.exit(1);
}
// coordOk + localStorage se reinyectan; los offsets OSM leen localStorage al llamarse.
let src = `
const coordOk = (la, lo) =>
  Number.isFinite(la) && Number.isFinite(lo) &&
  Math.abs(la) <= 90 && Math.abs(lo) <= 180 && !(la === 0 && lo === 0);
const _store = Object.create(null);
const localStorage = {
  getItem: k => (k in _store ? _store[k] : null),
  setItem: (k, v) => { _store[k] = String(v); },
  removeItem: k => { delete _store[k]; }
};
` + bloque.slice(start, end);
src += `
globalThis.__M = {
  centroDe, resumenParque, colorEstado, COLOR_HEX, CHILE_BOUNDS, tamanoPinPais,
  vientoMedioRegion, vientoMedioPunto, vientoDeParque, colorVientoClase, colorVientoMs, colorHaloViento,
  debeMostrarPinPais, mapaNosmDesdeConteo, mapaDeltaOsmDesdeConteo, colorBordeOsmDelta,
  htmlLeyendaBordeOsm, filtrarOsmCercaParque, planRefreshVientos,
  rangoAnioHistorico, urlVientoHistoricoPunto, parseVientoHistoricoPunto, claseVientoMs,
  claveVientoCache, leerVientoCache, escribirVientoCache, aplicarCacheVientoAParque,
  aplicarCacheVientoACatalogo, discrepanciaVientoProxyHist, htmlLeyendaVientoMs,
  packExportVientosCache, importarVientosCache,
  KEY_VIENTO_HIST, TTL_VIENTO_HIST_MS,
  consultaOverpassViento, consultaOverpassChileEolicos, consultaOverpassMultiParque,
  parsearOverpass, OVERPASS_URLS, htmlTablaConteoOsm, guardarConteoOsmLocal, cargarConteoOsmLocal,
  diffConteoOsm, parseConteoOsmPack, htmlDiffConteoOsm,
  guardarColaVientos, cargarColaVientos, borrarColaVientos,
  pausarColaVientos, colaVientosPausada, resumenColaVientos,
  haversineM, desfaseOsmDemo, compararDensidadOsm, conteoOsmPorParque, tsvConteoOsmPorParque,
  centroidePts, reanclarLayout,
  aplicarOffsetTurbinas, aplicarOffsetsGuardados,
  cargarOffsetsOsm, guardarOffsetOsm, borrarOffsetOsm,
  KEY_OFFSETS_OSM, _store
};
`;

try {
  new Function(src)();
} catch (e) {
  console.error("FALLO AL CARGAR helpers del mapa:\n", e);
  process.exit(1);
}

const M = globalThis.__M;
console.log("helpers de mapa-3d cargados\n");

let ok = 0, fail = 0;
const eq = (n, real, esp) => {
  const a = JSON.stringify(real), b = JSON.stringify(esp);
  if (a === b) { ok++; console.log(`  ok   ${n}`); }
  else { fail++; console.log(`  FALLA ${n}\n        esperado ${b}\n        real     ${a}`); }
};

console.log("— centroDe —");
eq("promedio simple", M.centroDe([{ lat: 0, lon: 0 }, { lat: 2, lon: 4 }]), { lat: 1, lon: 2 });

console.log("— resumenParque · peor estado gana —");
{
  const mixto = {
    nombre: "PE Mixto", region: "Biobío",
    turbinas: [
      { estado: "ok", dias: 0, lat: -37.5, lon: -72.5 },
      { estado: "pend", dias: 5, lat: -37.51, lon: -72.51 },
      { estado: "venc", dias: 18, lat: -37.52, lon: -72.52 },
    ]
  };
  const r = M.resumenParque(mixto);
  eq("vencido gana a pendiente y ok", r.estado, "venc");
  eq("cuenta ok", r.ok, 1);
  eq("cuenta pend", r.pend, 1);
  eq("cuenta venc", r.venc, 1);
  eq("total 3", r.total, 3);
  eq("atrasadas 2", r.atrasadas, 2);
  eq("etiqueta muestra atrasadas", r.etiquetaPin, "2");
  eq("pct atraso 67", r.pctAtraso, 67);
  eq("peor espera 18", r.maxDias, 18);
  eq("centro entre turbinas", Math.abs(r.lat - (-37.51)) < 0.01, true);

  const alDia = {
    nombre: "PE OK", region: "Atacama",
    turbinas: [
      { estado: "ok", dias: 0, lat: -25, lon: -70 },
      { estado: "ok", dias: 0, lat: -25.01, lon: -70.01 }
    ]
  };
  const rOk = M.resumenParque(alDia);
  eq("al día etiqueta = total", rOk.etiquetaPin, "2");
  eq("al día atrapadas 0", rOk.atrasadas, 0);
}

console.log("— tamaño pin país (coropleto % atrasadas) —");
{
  const t0 = M.tamanoPinPais(0);
  const t50 = M.tamanoPinPais(50);
  const t100 = M.tamanoPinPais(100);
  eq("0% px 18", t0.px, 18);
  eq("100% px 36", t100.px, 36);
  eq("50% entre", t50.px > t0.px && t50.px < t100.px, true);
  eq("scale crece", t100.scale > t0.scale, true);
  eq("clamp >100", M.tamanoPinPais(200).px, 36);
  eq("clamp neg", M.tamanoPinPais(-5).px, 18);
}

console.log("— viento medio regional (proxy GWA) —");
{
  const mag = M.vientoMedioRegion("Punta Arenas · Magallanes");
  const ant = M.vientoMedioRegion("Calama · Antofagasta");
  const bio = M.vientoMedioRegion("Negrete · Biobío");
  eq("Magallanes muy alto", mag.clase, "muy_alto");
  eq("Magallanes > Antofagasta", mag.ms > ant.ms, true);
  eq("Antofagasta alto", ant.clase, "alto");
  eq("Biobío medio", bio.clase, "medio");
  eq("etq tiene m/s", /m\/s/.test(ant.etq), true);
  eq("fuente declara proxy", /proxy|GWA/i.test(ant.fuente), true);

console.log("— viento por coordenadas (proxy punto) —");
{
  const mag = M.vientoMedioPunto(-53.1, -70.9);
  eq("Punta Arenas muy_alto", mag && mag.clase, "muy_alto");
  const ant = M.vientoMedioPunto(-23.6, -70.4);
  eq("Antofagasta costa alto", ant && ant.clase, "alto");
  const bio = M.vientoMedioPunto(-37.5, -72.5);
  eq("Biobío medio", bio && bio.clase, "medio");
  eq("fuera de Chile null", M.vientoMedioPunto(40, -3), null);
  eq("NaN null", M.vientoMedioPunto(NaN, -70), null);
  // Preferencia: valor fijo del parque gana a coords.
  const fijo = M.vientoDeParque({ vientoMs: 9.1, vientoClase: "alto", vientoEtq: "9.1 m/s" }, -53, -70);
  eq("vientoDeParque respeta fijo", fijo.ms, 9.1);
  const porCoord = M.vientoDeParque({ region: "desconocida" }, -53.1, -70.9);
  eq("vientoDeParque usa punto", porCoord.clase, "muy_alto");
  const porReg = M.vientoDeParque({ region: "Negrete · Biobío" }, null, null);
  eq("vientoDeParque cae a región", porReg.clase, "medio");
  // resumenParque con coords de Magallanes sin región útil
  const rP = M.resumenParque({
    nombre: "PE Austral", region: "",
    turbinas: [
      { estado: "pend", dias: 5, lat: -52.4, lon: -71.2 },
      { estado: "ok", dias: 0, lat: -52.41, lon: -71.21 }
    ]
  });
  eq("resumen usa punto Magallanes", rP.vientoClase, "muy_alto");
  eq("resumen declara fuente punto", /coordenadas|punto/i.test(rP.vientoFuente || ""), true);
  eq("resumen lleva vientoMs numérico", Number.isFinite(rP.vientoMs), true);

  // Open-Meteo archive: URL + parse (sin red)
  const rng = M.rangoAnioHistorico(new Date(Date.UTC(2026, 6, 26)));
  eq("rango año anterior", rng.anio, 2025);
  eq("rango start", rng.start, "2025-01-01");
  eq("rango end", rng.end, "2025-12-31");
  const urlV = M.urlVientoHistoricoPunto(-33.45, -70.66, rng.start, rng.end);
  eq("url archive host", /archive-api\.open-meteo\.com/.test(urlV), true);
  eq("url daily mean", /wind_speed_10m_mean/.test(urlV), true);
  eq("url sin nombre parque", !/parque|PE /i.test(urlV), true);
  eq("url null sin coords", M.urlVientoHistoricoPunto(NaN, -70, rng.start, rng.end), null);
  eq("clase muy_alto", M.claseVientoMs(10.5), "muy_alto");
  eq("clase alto", M.claseVientoMs(8), "alto");
  eq("clase medio", M.claseVientoMs(6), "medio");
  const fake = {
    latitude: -33.45, longitude: -70.66,
    daily: { wind_speed_10m_mean: [5, 6, 7, 8, 5.5, 6.5] }
  };
  const pv = M.parseVientoHistoricoPunto(fake, { anio: 2025 });
  eq("parse hist ok", pv.ok, true);
  eq("parse n días", pv.n, 6);
  eq("parse mean10 entre 5 y 8", pv.mean10 >= 5 && pv.mean10 <= 8, true);
  eq("parse mean100 > mean10", pv.mean100 > pv.mean10, true);
  eq("parse etq m/s", /m\/s/.test(pv.etq), true);
  eq("parse fuente Open-Meteo", /Open-Meteo/.test(pv.fuente), true);
  eq("parse vacío", M.parseVientoHistoricoPunto({ daily: {} }).ok, false);
  eq("parse null", M.parseVientoHistoricoPunto(null).ok, false);

  // Caché de viento histórico
  Object.keys(M._store || {}).forEach(k => delete M._store[k]);
  const kV = M.claveVientoCache(-33.4504, -70.6604, 2025);
  // toFixed(3) redondea: el mismo punto de caché a ~100 m
  eq("clave cache redondea", kV, M.claveVientoCache(-33.4501, -70.6602, 2025));
  eq("clave incluye año", /\|2025$/.test(kV), true);
  const miss = M.leerVientoCache(-33.45, -70.66, 2025, Date.now());
  eq("cache miss", miss.ok, false);
  const written = M.escribirVientoCache(-33.45, -70.66, 2025, pv, Date.now());
  eq("cache write", written.ok, true);
  const hit = M.leerVientoCache(-33.45, -70.66, 2025, Date.now());
  eq("cache hit", hit.ok, true);
  eq("cache mean100", hit.item.mean100, pv.mean100);
  const exp = M.leerVientoCache(-33.45, -70.66, 2025, Date.now() + M.TTL_VIENTO_HIST_MS + 1000);
  eq("cache expirado", exp.ok, false);
  eq("cache motivo exp", exp.motivo, "expirado");
  const pCache = {
    nombre: "PE Cache", region: "",
    turbinas: [{ estado: "ok", dias: 0, lat: -33.45, lon: -70.66 }]
  };
  eq("aplicar cache parque", M.aplicarCacheVientoAParque(pCache), true);
  eq("parque vientoMs cache", pCache.vientoMs, pv.mean100);
  eq("catalogo cache n", M.aplicarCacheVientoACatalogo([pCache]), 1);
  const disc = M.discrepanciaVientoProxyHist(6.0, 8.5, 1.5);
  eq("disc alerta", disc.alerta, true);
  eq("disc ok suave", M.discrepanciaVientoProxyHist(8.0, 8.2, 1.5).alerta, false);
  eq("leyenda hsla", /hsla|Halo viento/.test(M.htmlLeyendaVientoMs()), true);

  const expV = M.packExportVientosCache();
  eq("export tipo", expV.tipo, "tablero-viento-hist-export");
  eq("export n≥1", expV.n >= 1, true);
  eq("export sin parque", !JSON.stringify(expV).includes("PE Cache"), true);
  Object.keys(M._store || {}).forEach(k => delete M._store[k]);
  const imp = M.importarVientosCache(expV);
  eq("import ok", imp.ok, true);
  eq("import n", imp.n >= 1, true);
  eq("import basura", M.importarVientosCache({ tipo: "otra" }).ok, false);
}

  const pV = {
    nombre: "PE Test", region: "Magallanes",
    turbinas: [
      { estado: "ok", dias: 0, lat: -53, lon: -70.9 },
      { estado: "venc", dias: 20, lat: -53.01, lon: -70.91 }
    ]
  };
  const rV = M.resumenParque(pV);
  eq("resumen lleva vientoMs", rV.vientoMs >= 10, true);
  eq("resumen vientoEtq", /m\/s/.test(rV.vientoEtq), true);
  eq("color muy_alto", !!M.colorVientoClase("muy_alto"), true);
  eq("color alto", !!M.colorVientoClase("alto"), true);
  eq("color medio sin halo", M.colorVientoClase("medio"), null);
  eq("colorVientoMs débil null", M.colorVientoMs(5), null);
  eq("colorVientoMs alto css", /hsla/.test((M.colorVientoMs(8.5) || {}).css || ""), true);
  eq("colorVientoMs t mayor en 10 que 7", (M.colorVientoMs(10).t > M.colorVientoMs(7).t), true);
  eq("halo por ms", /hsla/.test(M.colorHaloViento({ vientoMs: 9 }) || ""), true);
  eq("halo por clase", !!M.colorHaloViento({ vientoClase: "alto" }), true);
  eq("halo medio null", M.colorHaloViento({ vientoClase: "medio", vientoMs: 5 }), null);

  const rAlto = { atrasadas: 5, vientoClase: "alto" };
  const rMedio = { atrasadas: 0, vientoClase: "medio" };
  const rMag = { atrasadas: 2, vientoClase: "muy_alto" };
  eq("mostrar sin filtros", M.debeMostrarPinPais(rMedio, {}), true);
  eq("solo atrasadas oculta 0", M.debeMostrarPinPais(rMedio, { soloAtrasadas: true }), false);
  eq("solo atrasadas deja 5", M.debeMostrarPinPais(rAlto, { soloAtrasadas: true }), true);
  eq("solo viento oculta medio", M.debeMostrarPinPais(rMedio, { soloVientoAlto: true }), false);
  eq("solo viento deja alto", M.debeMostrarPinPais(rAlto, { soloVientoAlto: true }), true);
  eq("solo viento deja muy_alto", M.debeMostrarPinPais(rMag, { soloVientoAlto: true }), true);
  eq("ambos filtros", M.debeMostrarPinPais(rMag, { soloAtrasadas: true, soloVientoAlto: true }), true);
  // Preset «atrasadas + viento»: misma conjunción que el botón de un clic.
  eq("preset oculta al día aunque viento alto", M.debeMostrarPinPais(
    { atrasadas: 0, vientoClase: "alto" }, { soloAtrasadas: true, soloVientoAlto: true }), false);
  eq("preset oculta atrasado con viento medio", M.debeMostrarPinPais(
    { atrasadas: 3, vientoClase: "medio" }, { soloAtrasadas: true, soloVientoAlto: true }), false);
  eq("preset deja atrasado + muy_alto", M.debeMostrarPinPais(
    { atrasadas: 2, vientoClase: "muy_alto" }, { soloAtrasadas: true, soloVientoAlto: true }), true);
  eq("solo sin OSM oculta con nodos", M.debeMostrarPinPais(
    { atrasadas: 1, nOsm: 3 }, { soloSinOsm: true }), false);
  eq("solo sin OSM deja 0", M.debeMostrarPinPais(
    { atrasadas: 1, nOsm: 0 }, { soloSinOsm: true }), true);
  eq("solo sin OSM sin dato oculta", M.debeMostrarPinPais(
    { atrasadas: 1 }, { soloSinOsm: true }), false);
  eq("delta neg oculta 0", M.debeMostrarPinPais(
    { atrasadas: 1, deltaOsm: 0 }, { soloDeltaOsmNeg: true }), false);
  eq("delta neg deja -3", M.debeMostrarPinPais(
    { atrasadas: 1, deltaOsm: -3 }, { soloDeltaOsmNeg: true }), true);
  eq("delta neg sin dato", M.debeMostrarPinPais(
    { atrasadas: 1 }, { soloDeltaOsmNeg: true }), false);
  eq("delta neg + atrasadas", M.debeMostrarPinPais(
    { atrasadas: 2, deltaOsm: -1 }, { soloAtrasadas: true, soloDeltaOsmNeg: true }), true);
  eq("mapa nOsm", M.mapaNosmDesdeConteo({ filas: [{ nombre: "A", nOsm: 2 }] }).A, 2);
  eq("borde sin OSM ámbar", M.colorBordeOsmDelta(-5, 0), "#F2B134");
  eq("borde OSM mucho celeste", M.colorBordeOsmDelta(5, 10), "#7dd3fc");
  eq("borde demo inflado", M.colorBordeOsmDelta(-5, 2) != null, true);
  eq("borde neutro null", M.colorBordeOsmDelta(0, 5), null);
  eq("leyenda borde OSM", /sin nodos|OSM/.test(M.htmlLeyendaBordeOsm()), true);
  const deltaM = M.mapaDeltaOsmDesdeConteo({ filas: [{ nombre: "P", nOsm: 3, nDemo: 5, delta: -2 }] });
  eq("delta map -2", deltaM.P.delta, -2);
  const cerca = M.filtrarOsmCercaParque(
    [{ lat: -22.547, lon: -68.718 }, { lat: -30.0, lon: -71.0 }],
    [{ lat: -22.547, lon: -68.718 }],
    5000
  );
  eq("filtrar osm cerca 1", cerca.length, 1);
  const planV = M.planRefreshVientos([
    { nombre: "PE X", turbinas: [{ lat: -33.45, lon: -70.66, estado: "ok" }] }
  ], new Date(Date.UTC(2026, 6, 26)), { max: 5, forzar: true });
  eq("plan vientos n 1", planV.n, 1);
  eq("plan url archive", /archive-api/.test(planV.plan[0].url), true);

  const dOsm = M.diffConteoOsm(
    { fecha: "2026-07-01", filas: [{ nombre: "A", nOsm: 2 }, { nombre: "B", nOsm: 5 }] },
    { fecha: "2026-07-15", filas: [{ nombre: "A", nOsm: 4 }, { nombre: "C", nOsm: 1 }] }
  );
  eq("diff osm ok", dOsm.ok, true);
  eq("diff A +2", dOsm.porParque.find(p => p.nombre === "A").dOsm, 2);
  eq("diff B salió", dOsm.porParque.find(p => p.nombre === "B").salio, true);
  eq("diff C nuevo", dOsm.porParque.find(p => p.nombre === "C").nuevo, true);
  eq("diff vacío", M.diffConteoOsm({}, {}).ok, false);
  const dCob = M.diffConteoOsm(
    { filas: [{ nombre: "X", nOsm: 3 }] },
    { filas: [{ nombre: "X", nOsm: 0 }] }
  );
  eq("perdio cobertura", dCob.porParque[0].perdioCobertura, true);
  eq("n perdio cobertura", dCob.nPerdieronCobertura, 1);
  eq("titulo perdio", /perdieron cobertura/i.test(dCob.titulo), true);
  const parseTsv = M.parseConteoOsmPack("parque\tn_demo\tn_osm\tdelta\nPE A\t10\t8\t-2\n");
  eq("parse tsv ok", parseTsv.ok, true);
  eq("parse tsv nombre", parseTsv.pack.filas[0].nombre, "PE A");
  eq("parse tsv nOsm", parseTsv.pack.filas[0].nOsm, 8);
  const parseJ = M.parseConteoOsmPack(JSON.stringify({
    tipo: "tablero-conteo-osm", fecha: "2026-07-01",
    filas: [{ nombre: "Z", nOsm: 1, nDemo: 2 }]
  }));
  eq("parse json ok", parseJ.ok, true);
  eq("html diff osm", /PE A|Δ/.test(M.htmlDiffConteoOsm(M.diffConteoOsm(
    { filas: [{ nombre: "PE A", nOsm: 1 }] },
    { filas: [{ nombre: "PE A", nOsm: 3 }] }
  ), 5)), true);
  // Prioridad atrasadas en plan
  const planAtr = M.planRefreshVientos([
    { nombre: "Al dia", turbinas: [{ lat: -33.4, lon: -70.6, estado: "ok" }] },
    { nombre: "Atrasado", turbinas: [
      { lat: -22.5, lon: -68.7, estado: "venc" },
      { lat: -22.51, lon: -68.71, estado: "pend" }
    ] }
  ], new Date(Date.UTC(2026, 6, 26)), { max: 5, forzar: true });
  eq("plan prioriza atrasado", planAtr.plan[0].nombre, "Atrasado");
  eq("plan priorizadosAtrasadas", planAtr.priorizadosAtrasadas >= 1, true);
  M.borrarColaVientos();
  eq("cola vacía", M.cargarColaVientos().ok, false);
  eq("guardar cola", M.guardarColaVientos({ plan: planAtr.plan, idx: 0 }), true);
  eq("cargar cola", M.cargarColaVientos().ok, true);
  M.borrarColaVientos();
  eq("pausar cola", M.pausarColaVientos(planAtr.plan, 2), true);
  eq("cola pausada flag", M.colaVientosPausada(), true);
  const cP = M.cargarColaVientos();
  eq("cola pausada idx", cP.cola.idx, 2);
  const rs = M.resumenColaVientos(cP.cola);
  eq("resumen cola ok", rs.ok, true);
  eq("resumen n", rs.n, planAtr.plan.length);
  eq("resumen idx", rs.idx, 2);
  eq("resumen pausado", rs.pausado, true);
  eq("resumen restante", rs.restante, planAtr.plan.length - 2);
  eq("pausar vacía", M.pausarColaVientos([], 0), false);
  eq("resumen null", M.resumenColaVientos(null).ok, false);
  M.borrarColaVientos();
  eq("tras borrar no pausada", M.colaVientosPausada(), false);
  eq("null no muestra", M.debeMostrarPinPais(null, {}), false);
}

{
  const alDia = {
    nombre: "PE Ok",
    turbinas: [
      { estado: "ok", dias: 0, lat: -30, lon: -71 },
      { estado: "ok", dias: 0, lat: -30.01, lon: -71.01 },
    ]
  };
  eq("todo ok", M.resumenParque(alDia).estado, "ok");
}

{
  const soloPend = {
    nombre: "PE Pend",
    turbinas: [
      { estado: "pend", dias: 3, lat: -33, lon: -71 },
      { estado: "pend", dias: 9, lat: -33.01, lon: -71.01 },
    ]
  };
  const r = M.resumenParque(soloPend);
  eq("solo pendientes", r.estado, "pend");
  eq("maxDias 9", r.maxDias, 9);
}

eq("parque vacío no revienta", M.resumenParque({ nombre: "X", turbinas: [] }).total, 0);
eq("null seguro", M.resumenParque(null).estado, "pend");

console.log("— colorEstado —");
eq("ok verde", M.colorEstado("ok"), "#32D296");
eq("pend ámbar", M.colorEstado("pend"), "#F2B134");
eq("venc rojo", M.colorEstado("venc"), "#FF5C50");
eq("desconocido → ámbar", M.colorEstado("???"), "#F2B134");

console.log("— bounds Chile —");
eq("norte en el norte", M.CHILE_BOUNDS.north < 0 && M.CHILE_BOUNDS.north > -25, true);
eq("sur en Magallanes", M.CHILE_BOUNDS.south < -50, true);

// Catálogo: al menos 70 filas en CATALOGO_CL
const cat = HTML.match(/const CATALOGO_CL = \[([\s\S]*?)\];/);
const nCat = cat ? (cat[1].match(/\["/g) || []).length : 0;
eq("catálogo ≥ 70 parques", nCat >= 70, true);

// Botón vista país presente
eq("botón Vista país en el HTML", /id="btnPais"/.test(HTML), true);
eq("función colocarPinsPais", /function colocarPinsPais/.test(HTML), true);

console.log("— Overpass · consulta y parseo —");
{
  const q = M.consultaOverpassViento(-22.547, -68.718, 8000);
  eq("pide JSON", /\[out:json\]/.test(q), true);
  eq("filtra generador eólico", /generator:source"="wind"/.test(q), true);
  eq("radio acotado en around", /around:8000,-22\.54700,-68\.71800/.test(q), true);
  eq("timeout 25s", /timeout:25/.test(q), true);
  // Radio se clampa
  const qMax = M.consultaOverpassViento(-33, -71, 999999);
  eq("radio máximo 25 km", /around:25000,/.test(qMax), true);
  const qMin = M.consultaOverpassViento(-33, -71, 10);
  eq("radio mínimo 500 m", /around:500,/.test(qMin), true);
}
{
  const fake = {
    elements: [
      { type: "node", id: 1, lat: -22.5, lon: -68.7, tags: { name: "WTG A", "generator:source": "wind" } },
      { type: "node", id: 2, lat: -22.5, lon: -68.7, tags: { name: "dup" } }, // misma coord
      { type: "way", id: 9, center: { lat: -22.51, lon: -68.71 }, tags: { ref: "T-3" } },
      { type: "node", id: 3, lat: 0, lon: 0, tags: { name: "basura" } }, // coord inválida
      { type: "node", id: 4, lat: 91, lon: 0, tags: {} },
    ]
  };
  const pts = M.parsearOverpass(fake);
  eq("dedup + filtra basura", pts.length, 2);
  eq("conserva nombre", pts[0].nombre, "WTG A");
  eq("way usa center", pts[1].lat, -22.51);
  eq("id compuesto", pts[0].id, "node/1");
  eq("vacío seguro", M.parsearOverpass(null).length, 0);
}
eq("endpoints Overpass listados", M.OVERPASS_URLS.length >= 2, true);
eq("botón OSM en HTML", /id="btnOsm"/.test(HTML), true);
eq("CSP permite overpass-api.de", /overpass-api\.de/.test(
  fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/vercel.json", "utf8")
), true);

console.log("— desfase OSM vs demo —");
{
  // ~111 m por 0.001° lat
  const d0 = M.haversineM(-33.0, -71.0, -33.0, -71.0);
  eq("haversine mismo punto = 0", Math.round(d0), 0);
  const d1 = M.haversineM(-33.0, -71.0, -33.001, -71.0);
  eq("haversine ~111 m por 0.001°", d1 > 100 && d1 < 130, true);

  const demo = [
    { lat: -22.547, lon: -68.718 },
    { lat: -22.548, lon: -68.719 },
  ];
  const osm = [
    { lat: -22.5471, lon: -68.7181 }, // cerca del primero
    { lat: -22.560, lon: -68.730 },   // lejos
  ];
  const des = M.desfaseOsmDemo(demo, osm);
  eq("dos distancias", des.n, 2);
  eq("mediana finita", des.mediana != null && des.mediana >= 0, true);
  eq("min ≤ mediana ≤ max", des.min <= des.mediana && des.mediana <= des.max, true);
  eq("vacío sin osm", M.desfaseOsmDemo(demo, []).n, 0);
  eq("vacío sin demo", M.desfaseOsmDemo([], osm).mediana, null);

  // Densidad demo vs OSM
  const denOk = M.compararDensidadOsm(demo, osm);
  eq("densidad nDemo", denOk.nDemo, 2);
  eq("densidad nOsm", denOk.nOsm, osm.length);
  eq("densidad ratio 1 si mismo n", denOk.nOsm === 2 ? denOk.ratio : denOk.ratio != null, denOk.nOsm === 2 ? 1 : true);
  const denMasOsm = M.compararDensidadOsm(demo, [
    { lat: -22.50, lon: -68.70 }, { lat: -22.51, lon: -68.71 },
    { lat: -22.52, lon: -68.72 }, { lat: -22.53, lon: -68.73 },
    { lat: -22.54, lon: -68.74 }
  ]);
  eq("densidad OSM > demo delta+", denMasOsm.delta > 0, true);
  eq("densidad lectura incompleto demo", /incompleto|más generadores/i.test(denMasOsm.lectura), true);
  const denPocoOsm = M.compararDensidadOsm(
    [{ lat: -22.5, lon: -68.7 }, { lat: -22.51, lon: -68.71 }, { lat: -22.52, lon: -68.72 }, { lat: -22.53, lon: -68.73 }],
    [{ lat: -22.5, lon: -68.7 }]
  );
  eq("densidad OSM < demo", denPocoOsm.delta < 0, true);
  eq("densidad sin osm", M.compararDensidadOsm(demo, []).nOsm, 0);
  eq("densidad vacía lectura", /Sin/.test(M.compararDensidadOsm([], []).lectura), true);

  // Conteo OSM por parque (batch / vista país)
  const parquesBatch = [
    {
      nombre: "PE A",
      turbinas: [{ lat: -22.547, lon: -68.718 }, { lat: -22.548, lon: -68.719 }]
    },
    {
      nombre: "PE B",
      turbinas: [{ lat: -33.0, lon: -71.0 }]
    }
  ];
  const osmBatch = [
    { lat: -22.5471, lon: -68.7181 },
    { lat: -22.5475, lon: -68.7185 },
    { lat: -33.0, lon: -71.0 }
  ];
  const batch = M.conteoOsmPorParque(parquesBatch, osmBatch, 2500);
  eq("batch n parques", batch.nParques, 2);
  eq("batch A tiene OSM", batch.filas.find(r => r.nombre === "PE A").nOsm >= 1, true);
  eq("batch conOsm", batch.conOsm >= 1, true);
  const tsvB = M.tsvConteoOsmPorParque(batch);
  eq("tsv batch cab", tsvB.startsWith("parque\tn_demo"), true);
  eq("tsv batch PE A", /PE A/.test(tsvB), true);

  // Consultas Overpass país / multi
  const qCh = M.consultaOverpassChileEolicos({ south: -56, west: -76, north: -17, east: -66 });
  eq("ql chile bbox", /generator:source"="wind"/.test(qCh), true);
  eq("ql chile timeout 90", /timeout:90/.test(qCh), true);
  eq("ql chile sin personas", !/Equipo|planilla/i.test(qCh), true);
  const qM = M.consultaOverpassMultiParque([
    { lat: -22.5, lon: -68.7 }, { lat: -33.0, lon: -71.0 }
  ], 3000);
  eq("ql multi around", /around:3000/.test(qM), true);
  eq("ql multi null vacío", M.consultaOverpassMultiParque([], 3000), null);
  const htmlC = M.htmlTablaConteoOsm(batch, 5);
  eq("html tabla OSM parque", /PE A/.test(htmlC), true);
  Object.keys(M._store || {}).forEach(k => { if (String(k).indexOf("conteo") >= 0) delete M._store[k]; });
  eq("guardar conteo", M.guardarConteoOsmLocal(batch), true);
  eq("cargar conteo", M.cargarConteoOsmLocal().ok, true);
}

console.log("— re-anclar layout a centroide OSM —");
{
  const demo = [
    { lat: -22.50, lon: -68.70, estado: "ok", wtg: "WTG-01" },
    { lat: -22.51, lon: -68.71, estado: "pend", wtg: "WTG-02" },
  ];
  const osm = [
    { lat: -22.60, lon: -68.80 },
    { lat: -22.61, lon: -68.81 },
  ];
  const dest = M.centroidePts(osm);
  eq("centroide OSM finito", coordOkish(dest), true);
  const r = M.reanclarLayout(demo, dest);
  eq("reanclar ok", r.ok, true);
  eq("metros > 0", r.metros > 1000, true);
  // Centro del layout debe coincidir con destino
  const c2 = M.centroDe(r.turbinas);
  eq("centro ≈ destino lat", Math.abs(c2.lat - dest.lat) < 1e-9, true);
  eq("centro ≈ destino lon", Math.abs(c2.lon - dest.lon) < 1e-9, true);
  // Estados intactos
  eq("estados conservados", r.turbinas.map(t => t.estado).join(","), "ok,pend");
  eq("forma relativa lat", Math.abs((r.turbinas[1].lat - r.turbinas[0].lat) - (demo[1].lat - demo[0].lat)) < 1e-12, true);
  const desAntes = M.desfaseOsmDemo(demo, osm);
  const desDesp = M.desfaseOsmDemo(r.turbinas, osm);
  eq("desfase baja o igual", desDesp.mediana <= desAntes.mediana, true);
}
function coordOkish(p) {
  return p && Number.isFinite(p.lat) && Number.isFinite(p.lon);
}

console.log("— offsets OSM en localStorage —");
{
  // limpiar store del harness
  Object.keys(M._store || {}).forEach(k => delete M._store[k]);
  const turbs = [
    { lat: -22.50, lon: -68.70, estado: "ok" },
    { lat: -22.51, lon: -68.71, estado: "pend" }
  ];
  const shifted = M.aplicarOffsetTurbinas(turbs, { dLat: 0.01, dLon: -0.02 });
  eq("offset mueve lat", Math.abs(shifted[0].lat - (-22.49)) < 1e-12, true);
  eq("original intacto", turbs[0].lat, -22.50);
  eq("guardar offset", M.guardarOffsetOsm("PE Test", 0.01, -0.02, 1500), true);
  const loaded = M.cargarOffsetsOsm();
  eq("cargar offset", !!loaded["PE Test"], true);
  eq("dLat guardado", loaded["PE Test"].dLat, 0.01);
  const parques = [
    { nombre: "PE Test", turbinas: turbs.map(t => Object.assign({}, t)) },
    { nombre: "PE Otro", turbinas: turbs.map(t => Object.assign({}, t)) }
  ];
  const n = M.aplicarOffsetsGuardados(parques);
  eq("aplica a 1 parque", n, 1);
  eq("marcado _offsetOsm", parques[0]._offsetOsm, true);
  eq("no re-aplica", M.aplicarOffsetsGuardados(parques), 0);
  eq("lat desplazada", Math.abs(parques[0].turbinas[0].lat - (-22.49)) < 1e-12, true);
  eq("otro parque sin tocar", parques[1].turbinas[0].lat, -22.50);
  M.borrarOffsetOsm("PE Test");
  eq("borrar offset", !M.cargarOffsetsOsm()["PE Test"], true);
  eq("botón quitar ancla en HTML", /id="btnQuitarOffset"/.test(HTML), true);
  eq("badge anclado en pines país", /anclado OSM/.test(HTML), true);
  eq("anillo celeste en CSS de pin", /#9ec5ff/.test(HTML), true);
}

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
process.exit(fail ? 1 : 0);
