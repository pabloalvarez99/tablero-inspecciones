import fs from "node:fs";

const HTML = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/tablero.html", "utf8");
const m = HTML.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no se encontró el <script>"); process.exit(1); }
let src = m[1];

/* ── DOM mínimo pero real ─────────────────────────────── */
class El {
  constructor(id) {
    this.id = id; this.innerHTML = ""; this.value = ""; this.checked = false;
    this.textContent = ""; this.className = ""; this.onclick = null; this.onchange = null;
    this.dataset = {}; this.style = {}; this.files = [];
    this._cls = new Set();
    this.classList = {
      add: (...c) => c.forEach(x => this._cls.add(x)),
      remove: (...c) => c.forEach(x => this._cls.delete(x)),
      contains: c => this._cls.has(c),
      toggle: c => this._cls.has(c) ? this._cls.delete(c) : this._cls.add(c),
    };
  }
  addEventListener() {} removeEventListener() {} click() {} appendChild() {}
  closest() { return null; }
  querySelector(s) { return document.querySelector(this.id + " " + s); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  querySelectorAll() { return []; }
  focus() {} scrollIntoView() {}
  setAttribute(k, v) { this[k] = v; } getAttribute(k) { return this[k] ?? null; }
  removeAttribute(k) { delete this[k]; }
  // El canvas del parque no se ejercita aquí: solo debe no romper la carga.
  get clientWidth() { return 0; } get clientHeight() { return 0; }
  getContext() { return null; }
}
const REG = new Map();
const document = {
  querySelector(s) { if (!REG.has(s)) REG.set(s, new El(s)); return REG.get(s); },
  querySelectorAll() { return []; },
  createElement() { return new El("tmp"); },
  addEventListener() {},
  documentElement: new El("html"),
  hidden: false,
};
const getComputedStyle = () => ({ getPropertyValue: () => "#000000" });
const _ls = Object.create(null);
const localStorage = {
  getItem: k => (k in _ls ? _ls[k] : null),
  setItem: (k, v) => { _ls[k] = String(v); },
  removeItem: k => { delete _ls[k]; }
};
const navigator = { clipboard: { writeText: async () => {} } };
const URL = { createObjectURL: () => "blob:x", revokeObjectURL: () => {} };
class Blob { constructor(a) { this.parts = a; } }
const window = {};
const matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
const requestAnimationFrame = fn => setTimeout(fn, 0);
const location = { search: "", href: "file:///test" };
const FUENTES_STUB = [];
const fetch = async () => ({ ok: false, status: 0, json: async () => ({}) });
const print = () => {};
const clearTimeout_ = clearTimeout;
const cancelAnimationFrame = () => {};
const addEventListener = () => {};
const innerWidth = 1280;
const performance = { now: () => 0 };
const setTimeout_ = setTimeout;

src += `
globalThis.__T = {
  parseDelimited, sniffDelim, autoMap, construir, validar, metricas,
  parseFecha, parseDur, clasificar, minutosDelTexto, normWtg, expandirListaWtg, informe, informeHtml, tabla, huellaDe,
  serializarReglasCausa, parsearReglasCausa, diffReglasCausa, chispa, estimarCampana,
  estimarCampanaPorParques, tsvEstimacionCampana,
  calendarioContaminadas, heatmapContaminadas, sitiosDesdePlanilla, csvSospechosas, CONSULTAS,
  isoDia, rangoFechasJornadas, urlArchivoClima, agregarClimaPorDia, cruzarContaminadasClima,
  compararAlturasViento, lecturaContamClima, firmaJornadasClima,
  csvPronosticoDual, instantaneaClima, contrastarInstantaneasClima,
  cruzarPronosticoCola, tsvCrucePronosticoCola,
  parseWorker, enAppCaptura, estacionCadena, resumenHuecoT2, csvHuecoT2,
  scoreDesatascarT2, rankingDesatascarT2, textoRankingT2, tsvRankingT2, informeHuecoT2Html,
  parseTsvRankingT2, filasDesdeRankingT2, diffRankingT2, diffTsvRankingT2Textos,
  textoDiffRankingT2, htmlDiffRankingT2, bloqueDiffRankingInforme, cruzarVientoStandbyHuecoT2,
  scoreDoblePresion, mdCruceVientoT2, htmlCruceVientoT2, tsvRankingDoble,
  filasDesdeRankingDoble, parseTsvRankingDoble, diffRankingDoble,
  diffTsvRankingDobleTextos, textoDiffRankingDoble, htmlDiffRankingDoble,
  packRankingDobleLocal, guardarRankingDobleLocal, cargarRankingDobleLocal, KEY_RANK_DOBLE,
  alertaDoblePresion, leerUmbralDobleN, leerUmbralScoreDoble, guardarUmbralDoble,
  packContextoOperativo, cargarConteoOsmPreferencias, KEY_CONTEO_OSM,
  packDiarioOperativo, parsePackDiario, diffPackDiario,
  autoGuardarPackDiarioAlSalir, cargarPackDiarioLocal,
  leerAutoPackDiario, guardarAutoPackDiario, KEY_AUTO_PACK_DIARIO, KEY_PACK_DIARIO_LOCAL,
  parseContextoOperativo, diffContextosOperativos, htmlDiffContextos,
  sparkNDoble, registrarNDobleHist, leerNDobleHist, tsvNDobleHist,
  serieNDoblePorDia, celdasHeatmapNDoble, htmlHeatmapNDoble,
  packRankingT2Local, parseRankingT2Local, guardarRankingT2Local, cargarRankingT2Local,
  autoGuardarRankingAlSalir,
  diffInstantaneas, scoreTotalT2,
  CAUSAS_USER,
  demo: () => { document.querySelector("#btnDemo").onclick(); return document.querySelector("#raw").value; },
  setEstado: e => { ESTADO = e; },
  CAMPOS
};`;

const run = new Function("document", "localStorage", "navigator", "URL", "Blob", "window",
                         "matchMedia", "requestAnimationFrame", "location",
                         "cancelAnimationFrame", "addEventListener", "innerWidth",
                         "getComputedStyle", src);
try { run(document, localStorage, navigator, URL, Blob, window, matchMedia, requestAnimationFrame,
          location, cancelAnimationFrame, addEventListener, innerWidth, getComputedStyle); }
catch (e) { console.error("FALLO AL CARGAR EL SCRIPT:\n", e); process.exit(1); }

const T = globalThis.__T;
console.log("script cargado sin errores\n");

/* ── Pruebas unitarias ────────────────────────────────── */
let ok = 0, fail = 0;
const eq = (nombre, real, esperado) => {
  const a = JSON.stringify(real), b = JSON.stringify(esperado);
  if (a === b) { ok++; console.log(`  ok   ${nombre}`); }
  else { fail++; console.log(`  FALLA ${nombre}\n        esperado ${b}\n        real     ${a}`); }
};

console.log("— fechas —");
const f1 = T.parseFecha("8/6/2026", true);
eq("8/6/2026 día primero", [f1.getDate(), f1.getMonth() + 1, f1.getFullYear()], [8, 6, 2026]);
const f2 = T.parseFecha("25-06-2026", true);
eq("25-06-2026", [f2.getDate(), f2.getMonth() + 1, f2.getFullYear()], [25, 6, 2026]);
const f3 = T.parseFecha("2026-07-14", true);
eq("ISO 2026-07-14", [f3.getDate(), f3.getMonth() + 1, f3.getFullYear()], [14, 7, 2026]);
const f4 = T.parseFecha("14/07/2026", false);   // mes primero, pero 14 > 12 → autocorrige
eq("14/07/2026 autocorregida", [f4.getDate(), f4.getMonth() + 1], [14, 7]);
eq("basura", T.parseFecha("no es fecha", true), null);
eq("vacío", T.parseFecha("", true), null);

console.log("— duraciones —");
eq("31:05:00 → min", T.parseDur("31:05:00"), 1865);
eq("43:29:00 → min", T.parseDur("43:29:00"), 2609);
eq("0:00", T.parseDur("0:00"), 0);
eq("vacío", T.parseDur(""), 0);

console.log("— clasificador de standby —");
const c = t => T.clasificar(t).cod;
eq("viento alto", c("STANDBY POR VIENTO ALTO"), "VIENTO_ALTO");
eq("bajo viento antes que viento", c("STANDBY EN MAQUINA POR BAJO VIENTO PARA BLOQUEO HIDRAULICO"), "VIENTO_BAJO");
eq("niebla", c("Niebla sin STOP"), "NIEBLA");
eq("tormenta antes que viento", c("09:00HS A 11:30HS STANBY POR VIENTO-TORMENTA ELECTRICA"), "TORMENTA_ELECTRICA");
eq("gwo", c("STANDBY POR RENOVACION GWO"), "CAPACITACION_GWO");
eq("curso", c("CURSO MANEJO DEFENSIVO GRAL. RODRIGUEZ"), "CAPACITACION_OTRA");
eq("elevador", c("SE CANCELO INSPECCION EN WTG 17 POR PROBLEMAS EN ELEVADOR"), "ELEVADOR");
eq("cliente", c("STANDBY POR CLIENTE"), "CLIENTE");
eq("desconocido", c("esperando confirmacion de la sala"), "OTRO");
eq("vacío", T.clasificar(""), null);

console.log("— minutos desde el texto —");
eq("09:00HS A 11:30HS", T.minutosDelTexto("09:00HS A 11:30HS STANBY POR VIENTO"), 150);
eq("09:40HS A 13:00HS", T.minutosDelTexto("09:40HS A 13:00HS STANDBY EN MAQUINA"), 200);
eq("08HS A 11HS sin minutos", T.minutosDelTexto("STANDBY POR VIENTO 08HS A 11HS"), 0);
eq("sin rango", T.minutosDelTexto("Elevador en reparación"), 0);

console.log("— normalización de turbina —");
eq("WTG 6", T.normWtg("WTG 6"), "WTG-06");
eq("6", T.normWtg("6"), "WTG-06");
eq("WTG-06", T.normWtg("WTG-06"), "WTG-06");
eq("wtg 17", T.normWtg("wtg 17"), "WTG-17");

console.log("— mapeo automático con encabezados reales —");
const H = ["row_id","Parque","WTG","Fecha de Inspección","Zoomable","Cumple a 7 día","Cumple a 14 dias"];
const mp = T.autoMap(H);
eq("parque", mp.parque, 1);
eq("wtg", mp.wtg, 2);
eq("fecha", mp.fecha, 3);
eq("zoomable", mp.zoomable, 4);

const H2 = ["Día","Mes","Año","Parque Eólico","Llegada subestación","Nombre WTG","Pala Inspeccionada","Stand by","Observaciones"];
const mp2 = T.autoMap(H2);
eq("parque eólico", mp2.parque, 3);
eq("nombre wtg", mp2.wtg, 5);
eq("día suelto", mp2.dia, 0);
eq("mes suelto", mp2.mes, 1);
eq("año suelto", mp2.anio, 2);
eq("stand by", mp2.standby, 7);
eq("observaciones", mp2.obs, 8);
eq("palas", mp2.palas, 6);

console.log("— doble conteo: el bug real de la planilla —");
const tsvDup = [
  "Parque\tWTG\tFecha de Inspección\tZoomable",
  "PE Genoveva1\t1\t08/06/2026\t16/07/2026",
  "PE Genoveva1\t2\t08/06/2026\t16/07/2026",
  "PE San Luis\t1\t14/07/2026\t21/07/2026",
  "PE San Luis\t2\t15/07/2026\t21/07/2026",
  "PE San Luis\t1\t14/07/2026\t21/07/2026",   // repetida, como en la planilla
  "TOTAL\t\t\t"                                // fila resumen intrusa
].join("\n");
const g = T.parseDelimited(tsvDup, "\t");
const opt = { dayFirst: true, sla: 14, warn: 4, excluirResumen: true, standbyDia: true };
const b = T.construir(g.slice(1), g[0], T.autoMap(g[0]), opt);
const errs = T.validar(b.filas, b.excluidas, b.ambiguas, opt);
const met = T.metricas(b.filas, opt);
eq("suma ingenua de filas", b.filas.length, 5);
eq("turbinas únicas (correcto)", met.totWtg, 4);
eq("duplicado detectado", errs.filter(e => e.cod === "DUPLICADO").length, 1);
eq("fila resumen detectada", errs.filter(e => e.cod === "FILA_RESUMEN").length, 1);
eq("parques", met.resumen.length, 2);

console.log("— datos de ejemplo completos —");
const tsv = T.demo();
const gg = T.parseDelimited(tsv, T.sniffDelim(tsv));
const bb = T.construir(gg.slice(1), gg[0], T.autoMap(gg[0]), opt);
const ee = T.validar(bb.filas, bb.excluidas, bb.ambiguas, opt);
const mm = T.metricas(bb.filas, opt);

console.log(`    ${bb.filas.length} filas · ${mm.totWtg} turbinas · ${mm.totZoom} en Zoomable · ${mm.totPend} pendientes`);
console.log(`    hallazgos: ${ee.filter(x=>x.sev==="bad").length} errores, ${ee.filter(x=>x.sev==="warn").length} avisos, ${ee.filter(x=>x.sev==="info").length} info`);
console.log(`    tipos: ${[...new Set(ee.map(x=>x.cod))].join(", ")}`);
console.log(`    buckets: ${mm.buckets.map(x=>x.etq+"="+x.wtg.length).join(" · ")}`);
console.log(`    causas: ${mm.listaCausas.map(x=>x.cod+"="+Math.round(x.min)+"m").join(" · ")}`);
console.log(`    relojes:`);
for (const r of mm.resumen) {
  console.log(`      ${r.parque.padEnd(14)} A=${String(r.relojA ?? "—").padStart(3)}d  peor=${String(r.relojAmax ?? "—").padStart(3)}d  B=${r.relojB ?? (r.relojBCorriendo != null ? r.relojBCorriendo + "d corriendo" : "—")}`);
}

eq("detecta el duplicado plantado", ee.filter(x => x.cod === "DUPLICADO").length >= 1, true);
eq("detecta fechas invertidas", ee.filter(x => x.cod === "FECHAS_INVERTIDAS").length >= 1, true);
eq("detecta standby sin causa", ee.filter(x => x.cod === "STANDBY_SIN_CAUSA").length >= 1, true);
eq("detecta fila resumen", ee.filter(x => x.cod === "FILA_RESUMEN").length >= 1, true);
eq("hay pendientes", mm.totPend > 0, true);
eq("reloj B de PE Cordillera excede el SLA", mm.resumen.find(r => r.parque === "PE Cordillera").relojB > 14, true);
eq("reloj B de PE Norte dentro del SLA", mm.resumen.find(r => r.parque === "PE Norte").relojB <= 14, true);
eq("suma de buckets = pendientes con fecha", mm.buckets.reduce((s, x) => s + x.wtg.length, 0), mm.totPend);

console.log("— lote de subida: la campaña no es latencia —");
// 3 turbinas inspeccionadas en 20 días, todas subidas el mismo día, 5 días después
// de la última. Latencia real = 5. Lectura ingenua de la turbina 1 = 25.
const tsvLote = [
  "Parque\tWTG\tFecha de Inspección\tZoomable",
  "PE Lote\t1\t01/06/2026\t26/06/2026",
  "PE Lote\t2\t10/06/2026\t26/06/2026",
  "PE Lote\t3\t21/06/2026\t26/06/2026"
].join("\n");
const gl = T.parseDelimited(tsvLote, "\t");
const bl = T.construir(gl.slice(1), gl[0], T.autoMap(gl[0]), opt);
const ml = T.metricas(bl.filas, opt);
eq("un solo lote", ml.lotes.length, 1);
eq("3 turbinas en el lote", ml.lotes[0].n, 3);
eq("campaña de 20 días", ml.lotes[0].campana, 20);
eq("latencia real 5 días", ml.lotes[0].latencia, 5);
eq("lectura ingenua peor caso 25 días", ml.resumen[0].relojAmax, 25);
eq("latencia por lote del parque 5", ml.resumen[0].latLote, 5);

console.log("— reinspección: misma turbina, dos fechas —");
const tsvRe = [
  "Parque\tWTG\tFecha de Inspección\tZoomable",
  "PE Re\t1\t01/06/2026\t10/06/2026",
  "PE Re\t2\t02/06/2026\t10/06/2026",
  "PE Re\t1\t05/06/2026\t10/06/2026",   // reinspección de la turbina 1
  "PE Re\t3\t03/06/2026\t10/06/2026"
].join("\n");
const gr = T.parseDelimited(tsvRe, "\t");
const br = T.construir(gr.slice(1), gr[0], T.autoMap(gr[0]), opt);
const mr = T.metricas(br.filas, opt);
eq("3 turbinas únicas", mr.totWtg, 3);
eq("1 reinspección", mr.reinspecciones, 1);
eq("4 vuelos reales", mr.vuelos, 4);
eq("reinspección atribuida al parque", mr.resumen[0].reinsp, 1);

console.log("— standby por jornada frente a suma cruda —");
const tsvSb = [
  "Parque\tWTG\tFecha de Inspección\tStand by\tObservaciones",
  "PE Sb\t1\t20/07/2026\t4:25\tNiebla",
  "PE Sb\t2\t20/07/2026\t4:25\tNiebla",
  "PE Sb\t3\t20/07/2026\t4:25\tNiebla"
].join("\n");
const gs = T.parseDelimited(tsvSb, "\t");
const bs = T.construir(gs.slice(1), gs[0], T.autoMap(gs[0]), opt);
const ms = T.metricas(bs.filas, opt);
const es = T.validar(bs.filas, bs.excluidas, bs.ambiguas, opt);
eq("suma cruda triplica", Math.round(ms.sbCrudo), 795);   // 4:25 × 3 = 13:15
eq("suma por jornada", Math.round(ms.sbPorDia), 265);     // 4:25
eq("total usa la jornada", Math.round(ms.totStandby), 265);
eq("standby repetido detectado", es.filter(x => x.cod === "STANDBY_REPETIDO").length, 1);

console.log("— duración derivada de ingreso y salida —");
const tsvD = [
  "Parque\tWTG\tFecha de Inspección\tIngreso WTG\tSalida WTG",
  "PE Dur\t1\t20/07/2026\t09:23\t10:13",
  "PE Dur\t2\t20/07/2026\t10:18\t11:32",
  "PE Dur\t3\t20/07/2026\t11:39\t12:27"
].join("\n");
const gd = T.parseDelimited(tsvD, "\t");
const bd = T.construir(gd.slice(1), gd[0], T.autoMap(gd[0]), opt);
const mdur = T.metricas(bd.filas, opt);
eq("tres duraciones medidas", mdur.durN, 3);
eq("mediana 50 min", mdur.durMediana, 50);   // 50, 74, 48 → mediana 50

console.log("— grafías de parque y filas de resumen escondidas —");
const tsvG = [
  "row_id\tParque\tWTG\tFecha de Inspección\tZoomable",
  "g1\tPE Beta\t1\t01/06/2026\t10/06/2026",
  "g2\tpe beta\t2\t02/06/2026\t10/06/2026",     // misma clave, otra grafía
  "g3\tPE  Beta\t3\t03/06/2026\t10/06/2026",    // espacio doble
  "g4\tPE Gama1\t1\t04/06/2026\t10/06/2026",
  "g5\tPE Gama2\t1\t05/06/2026\t10/06/2026",    // dígito distinto: NO se funde
  "TOTAL\t\t\t\t"                               // etiqueta fuera de la columna Parque
].join("\n");
const gg2 = T.parseDelimited(tsvG, "\t");
const bg = T.construir(gg2.slice(1), gg2[0], T.autoMap(gg2[0]), opt);
const eg = T.validar(bg.filas, bg.excluidas, bg.ambiguas, opt);
const mg = T.metricas(bg.filas, opt);
eq("tres parques, no cinco", mg.resumen.length, 3);
eq("Beta unificado con 3 turbinas", mg.resumen.find(r => /beta/i.test(r.parque)).total, 3);
eq("Gama1 y Gama2 siguen separados", mg.resumen.filter(r => /gama/i.test(r.parque)).length, 2);
eq("avisa de las grafías", eg.filter(e => e.cod === "PARQUE_MULTIPLE_GRAFIA").length, 1);
eq("detecta TOTAL fuera de la columna mapeada", eg.filter(e => e.cod === "FILA_RESUMEN").length, 1);

console.log("— proyección —");
eq("hay calendario de vencimientos", ml2().calendario.length > 0, true);
function ml2() {
  const tsvP = [
    "Parque\tWTG\tFecha de Inspección\tIngreso WTG\tSalida WTG\tObservaciones",
    "PE Proy\t1\t" + fechaHace(20) + "\t09:00\t11:00\t",
    "PE Proy\t2\t" + fechaHace(18) + "\t09:00\t10:50\t",
    "PE Proy\t3\t" + fechaHace(16) + "\t09:00\t10:40\t",
    "PE Proy\t4\t" + fechaHace(6)  + "\t09:00\t09:50\tSTANDBY POR RENOVACION GWO",
    "PE Proy\t5\t" + fechaHace(4)  + "\t09:00\t09:45\t",
    "PE Proy\t6\t" + fechaHace(2)  + "\t09:00\t09:40\t"
  ].join("\n");
  const g3 = T.parseDelimited(tsvP, "\t");
  const b3 = T.construir(g3.slice(1), g3[0], T.autoMap(g3[0]), opt);
  return T.metricas(b3.filas, opt);
}
function fechaHace(n) {
  const d = new Date(Date.now() - n * 86400000);
  return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`;
}
const mproy = ml2();
eq("curva de aprendizaje calculada", mproy.curva !== null, true);
eq("la curva detecta mejora", mproy.curva.cambio < 0, true);
eq("primera mitad más lenta", mproy.curva.primera > mproy.curva.segunda, true);
eq("reparto del tiempo tiene filas", mproy.reparto.length > 0, true);
eq("aísla el standby planificable", mproy.reparto.some(r => r.etq === "Standby planificable"), true);

console.log("— dos fuentes: externa e interna no se funden —");
// Misma turbina, mismo día, inspeccionada por fuera y por dentro: es trabajo
// distinto y debe contar dos veces, no una.
function fuente(tsv, tipo) {
  const g = T.parseDelimited(tsv, "\t");
  const b = T.construir(g.slice(1), g[0], T.autoMap(g[0]), opt);
  for (const x of b.filas) { if (tipo) { x.tipo = tipo; x.clave += "#" + tipo; } }
  return b;
}
const cab = "Parque\tWTG\tFecha de Inspección\tZoomable";
const fe = fuente([cab, "PE Mixto\t1\t01/06/2026\t10/06/2026",
                        "PE Mixto\t2\t02/06/2026\t10/06/2026"].join("\n"), "externa");
const fi = fuente([cab, "PE Mixto\t1\t01/06/2026\t",
                        "PE Mixto\t3\t03/06/2026\t"].join("\n"), "interna");
const todas = fe.filas.concat(fi.filas);
const mmix = T.metricas(todas, opt);
const emix = T.validar(todas, [], 0, opt);
eq("dos campañas del mismo parque", mmix.resumen.length, 2);
eq("cuatro turbinas en total, no tres", mmix.totWtg, 4);
eq("la externa tiene 2 subidas", mmix.resumen.find(r => r.tipo === "externa").zoom, 2);
eq("la interna tiene 2 pendientes", mmix.resumen.find(r => r.tipo === "interna").pend, 2);
eq("no lo marca como duplicado", emix.filter(e => e.cod === "DUPLICADO").length, 0);

// Sin etiquetar el tipo, sí se funden: es el comportamiento correcto para una
// sola fuente y la razón por la que la etiqueta existe.
const sinTipo = fuente([cab, "PE Mixto\t1\t01/06/2026\t10/06/2026"].join("\n"), "")
  .filas.concat(fuente([cab, "PE Mixto\t1\t01/06/2026\t"].join("\n"), "").filas);
eq("sin tipo se detecta como duplicado", T.validar(sinTipo, [], 0, opt).filter(e => e.cod === "DUPLICADO").length, 1);

console.log("— techo de filas en las tablas —");
// Un truncado silencioso se leería como "esto es todo lo que hay".
const muchas = Array.from({ length: 500 }, (_, i) => [i, "x"]);
const htmlCorto = T.tabla([{ t: "a" }, { t: "b" }], muchas);
eq("recorta a 200 filas", (htmlCorto.match(/<tr/g) || []).length, 202);  // 200 + encabezado + aviso
eq("declara cuánto recortó", /Se muestran 200 de 500 filas/.test(htmlCorto), true);
const htmlCompleto = T.tabla([{ t: "a" }, { t: "b" }], muchas.slice(0, 10));
eq("no recorta si cabe", /Se muestran/.test(htmlCompleto), false);

console.log("— huella de encabezados —");
eq("misma cabecera, misma huella",
   T.huellaDe(["Parque", "WTG"]), T.huellaDe(["parque", "wtg"]));
eq("distinta cabecera, distinta huella",
   T.huellaDe(["Parque", "WTG"]) === T.huellaDe(["Parque", "Turbina"]), false);
eq("el orden importa",
   T.huellaDe(["A", "B"]) === T.huellaDe(["B", "A"]), false);

console.log("— clasificador con regla de usuario —");
{
  // Simula una regla propia sin tocar localStorage del harness.
  T.CAUSAS_USER.length = 0;
  T.CAUSAS_USER.push({
    cod: "USER_TYPO", etq: "Typo standby", nota: "",
    re: /stanby/i, patron: "stanby", user: true
  });
  const c = T.clasificar("STANBY POR SALA");
  eq("regla de usuario pega primero", c.cod, "USER_TYPO");
  T.CAUSAS_USER.length = 0;
  eq("sin regla vuelve a OTRO o causa fabrica", T.clasificar("STANBY POR SALA").cod === "OTRO" || !!T.clasificar("STANBY POR SALA").cod, true);
}

console.log("— exportar / importar reglas de causa —");
{
  const pack = T.serializarReglasCausa([
    { cod: "USER_SALA", etq: "Espera sala", patron: "por\\s*sala" },
    { cod: "USER_TYPO", etq: "Typo", patron: "stanby" },
    { etq: "sin patron" }, // se filtra
  ]);
  eq("tipo del paquete", pack.tipo, "tablero-causas-user");
  eq("versión 1", pack.v, 1);
  eq("dos reglas útiles", pack.reglas.length, 2);
  eq("sin re en el JSON", pack.reglas.every(r => r.patron && r.etq && !r.re), true);

  const ida = T.parsearReglasCausa(JSON.stringify(pack), { actuales: [], reemplazar: true });
  eq("import ok", ida.ok, true);
  eq("import agrega 2", ida.agregadas, 2);
  eq("compila regex", !!ida.reglas[0].re && ida.reglas[0].re.test("por sala"), true);

  // Fusión: no duplica el mismo patrón.
  const fusion = T.parsearReglasCausa(pack, {
    actuales: [{ cod: "USER_SALA", etq: "Espera sala", patron: "por\\s*sala", re: /por\s*sala/i }],
    reemplazar: false
  });
  eq("fusión omite duplicado", fusion.omitidas >= 1, true);
  eq("fusión agrega la nueva", fusion.agregadas, 1);
  eq("fusión total 2", fusion.reglas.length, 2);

  const malo = T.parsearReglasCausa({ v: 1, tipo: "otra-cosa", reglas: [] });
  eq("rechaza tipo ajeno", malo.ok, false);
  const basura = T.parsearReglasCausa("no-es-json{");
  eq("rechaza JSON roto", basura.ok, false);
  const arr = T.parsearReglasCausa([{ etq: "X", patron: "foo" }], { actuales: [] });
  eq("acepta array plano", arr.ok && arr.agregadas === 1, true);
  const inval = T.parsearReglasCausa({ v: 1, tipo: "tablero-causas-user", reglas: [{ etq: "X", patron: "(sin-cerrar" }] });
  eq("omite regex inválida", inval.ok && inval.agregadas === 0 && inval.omitidas === 1, true);

  // Diff preview: qué se agregaría sin mutar.
  const diff = T.diffReglasCausa(
    [{ patron: "stanby", etq: "Typo" }],
    [
      { patron: "stanby", etq: "Typo" },
      { patron: "por\\s*sala", etq: "Sala" },
      { patron: "(roto", etq: "Mal" },
      { etq: "sin patron" }
    ]
  );
  eq("diff 1 nueva", diff.nuevas.length, 1);
  eq("diff nueva es sala", diff.nuevas[0].etq, "Sala");
  eq("diff 1 duplicada", diff.duplicadas.length, 1);
  eq("diff 2 inválidas", diff.invalidas.length, 2);
  eq("parsear expone diff", !!ida.diff && ida.diff.nuevas.length === 2, true);

  // Reemplazar: simétrico — muestra qué se elimina.
  const actuales = [
    { patron: "stanby", etq: "Typo" },
    { patron: "vieja", etq: "Vieja" }
  ];
  const entrantes = [
    { patron: "stanby", etq: "Typo" },
    { patron: "nueva", etq: "Nueva" }
  ];
  const dRep = T.diffReglasCausa(actuales, entrantes, { reemplazar: true });
  eq("reemplazar 1 nueva", dRep.nuevas.length, 1);
  eq("reemplazar 1 eliminada", dRep.eliminadas.length, 1);
  eq("reemplazar elimina vieja", dRep.eliminadas[0].patron, "vieja");
  const rep = T.parsearReglasCausa(
    { v: 1, tipo: "tablero-causas-user", reglas: entrantes },
    { actuales, reemplazar: true }
  );
  eq("reemplazar ok", rep.ok, true);
  eq("reemplazar deja 2", rep.reglas.length, 2);
  eq("reemplazar no conserva vieja", rep.reglas.every(r => r.patron !== "vieja"), true);
  eq("reemplazar cuenta eliminadas", rep.eliminadas, 1);
}

console.log("— expandir lista de WTG en celda —");
eq("lista con comas", T.expandirListaWtg("5, 6, 10, 12").length, 4);
eq("normaliza cada pieza", T.normWtg(T.expandirListaWtg("5, 6")[0]), "WTG-05");
eq("sin comas no parte", T.expandirListaWtg("WTG-07").length, 1);
eq("vacio", T.expandirListaWtg("").length, 0);
// Una fila con lista se convierte en N turbinas en construir.
{
  const rows = [["PE Lista", "5, 6, 10", "01/06/2026", ""]];
  const headers = ["Parque", "WTG", "Fecha de Inspección", "Zoomable"];
  const map = T.autoMap(headers);
  const c = T.construir(rows, headers, map, { dayFirst: true, excluirResumen: true, standbyDia: true });
  eq("tres filas lógicas desde una celda", c.filas.length, 3);
  eq("wtg normalizados", c.filas.map(f => f.wtg).join(","), "WTG-05,WTG-06,WTG-10");
}

console.log("— micrográfico de antigüedad (chispa) —");
{
  const svg = T.chispa([2, 5, 14, 20], 14, 96);
  eq("devuelve SVG", /<svg/.test(svg), true);
  eq("línea de SLA", /stroke-dasharray/.test(svg), true);
  eq("aria con conteo", /4 pendientes/.test(svg), true);
  eq("marca la más antigua", /20 días/.test(svg), true);
  eq("vacío es guion", /—/.test(T.chispa([], 14)), true);
}
console.log("— estimador de campaña —");
{
  const r = { inicial: 2, regimen: 4, mejorDia: 5, tasaPerdida: 0.2 };
  const e = T.estimarCampana(20, r);
  eq("estima productivas", e && e.productivas > 0, true);
  eq("calendario ≥ productivas", e && e.calendario >= e.productivas, true);
  eq("sin n no estima", T.estimarCampana(0, r), null);
  const por = T.estimarCampanaPorParques([
    { parque: "PE A", pend: 10 },
    { parque: "PE B", pend: 0 },
    { parque: "PE C", pend: 4 }
  ], r);
  eq("por parque n", por.length, 2);
  eq("por parque orden", por[0].parque, "PE A");
  eq("por parque calendario", por[0].calendario > 0, true);
  const tsvC = T.tsvEstimacionCampana({ n: 20, ritmo: r, resumen: [
    { parque: "PE A", pend: 10 }, { parque: "PE C", pend: 4 }
  ]});
  eq("tsv camp cab", tsvC.startsWith("ambito\tparque"), true);
  eq("tsv camp global", /global\t\t20/.test(tsvC), true);
  eq("tsv camp parque", /parque\tPE A\t10/.test(tsvC), true);
  eq("tsv vacio ritmo", T.tsvEstimacionCampana({}).startsWith("ambito\tparque"), true);
}

console.log("— consultas de drill-down —");
{
  const C = T.CONSULTAS;
  const filas = [
    { nFila: 1, clave: "PEA", parque: "PE A", wtg: "WTG-01", fecha: new Date(2026, 5, 1), zoomable: new Date(2026, 5, 10), standbyMin: 0 },
    { nFila: 2, clave: "PEA", parque: "PE A", wtg: "WTG-02", fecha: new Date(2026, 5, 2), zoomable: null, standbyMin: 60 },
    { nFila: 3, clave: "PEB", parque: "PE B", wtg: "WTG-01", fecha: new Date(2026, 5, 20), zoomable: null, standbyMin: 265 },
  ];
  const met = {
    jornadas: [
      { fecha: new Date(2026, 5, 20), parque: "PE B", contaminada: true },
      { fecha: new Date(2026, 5, 1), parque: "PE A", contaminada: false },
    ]
  };
  const errs = [{ sev: "bad", fila: 2, cod: "DUPLICADO" }, { sev: "warn", fila: 3, cod: "X" }];
  eq("plataforma solo subidas", filas.filter(f => C.plataforma(f, "")).length, 1);
  eq("pend sin zoomable", filas.filter(f => C.pend(f, "")).length, 2);
  eq("contam solo día sucio", filas.filter(f => C.contam(f, "", filas, {}, met)).map(f => f.nFila), [3]);
  eq("errores solo sev bad", filas.filter(f => C.errores(f, "", filas, {}, met, errs)).map(f => f.nFila), [2]);
  eq("standby con horas", filas.filter(f => C.standby(f, "")).length, 2);
}

console.log("— heatmap de jornadas contaminadas —");
{
  const js = [
    { fecha: new Date(2026, 5, 17), contaminada: false }, // 17 jun
    { fecha: new Date(2026, 5, 20), contaminada: true },  // 20 jun
    { fecha: new Date(2026, 5, 20), contaminada: false }, // mismo día, gana contam
    { fecha: new Date(2026, 6, 2), contaminada: true },   // 2 jul
  ];
  const cal = T.calendarioContaminadas(js);
  eq("dos meses", cal.length, 2);
  eq("junio tiene 1 contaminada", cal[0].nCont, 1);
  eq("junio tiene 1 limpia", cal[0].nLimp, 1);
  eq("día 20 es contaminado", cal[0].dias[19], 2);
  eq("día 17 es limpio", cal[0].dias[16], 1);
  eq("julio 1 contam", cal[1].nCont, 1);
  const svg = T.heatmapContaminadas(cal);
  eq("svg del heatmap", /<svg/.test(svg), true);
  eq("título de celda contaminada", /contaminada/.test(svg), true);
  eq("vacío seguro", T.calendarioContaminadas([]).length, 0);
  eq("null seguro", T.calendarioContaminadas(null).length, 0);
}

console.log("— cruce clima histórico × contaminadas —");
{
  const js = [
    { fecha: new Date(2026, 5, 17), parque: "PE A", contaminada: false, trasPrim: 80, standby: 0 },
    { fecha: new Date(2026, 5, 20), parque: "PE A", contaminada: true, trasPrim: 281, standby: 265 },
    { fecha: new Date(2026, 5, 22), parque: "PE A", contaminada: true, trasPrim: 200, standby: 180 },
  ];
  eq("isoDia", T.isoDia(new Date(2026, 5, 20)), "2026-06-20");
  const rango = T.rangoFechasJornadas(js);
  eq("rango start", rango.start, "2026-06-17");
  eq("rango end", rango.end, "2026-06-22");
  const url = T.urlArchivoClima(-33.45, -70.66, "2026-06-01", "2026-06-30");
  eq("url archive", /archive-api\.open-meteo\.com/.test(url), true);
  eq("url con fechas", /start_date=2026-06-01/.test(url) && /end_date=2026-06-30/.test(url), true);
  eq("url pide 10m", /wind_speed_10m/.test(url), true);
  eq("url pide 100m siempre", /wind_speed_100m/.test(url), true);

  // 07–18: 12 horas. Día rojo: viento alto todas. Día verde: ok.
  const hourly = { time: [], wind_speed_10m: [], wind_gusts_10m: [],
    wind_speed_100m: [], wind_gusts_100m: [], precipitation: [], visibility: [] };
  for (const dia of ["2026-06-17", "2026-06-20", "2026-06-22"]) {
    for (let h = 7; h <= 18; h++) {
      hourly.time.push(`${dia}T${String(h).padStart(2, "0")}:00`);
      const malo = dia === "2026-06-20";
      hourly.wind_speed_10m.push(malo ? 15 : 4);
      hourly.wind_gusts_10m.push(malo ? 18 : 5);
      // A 100 m el día 22 también es malo (caso de corte de pala).
      hourly.wind_speed_100m.push(dia === "2026-06-22" || malo ? 16 : 5);
      hourly.wind_gusts_100m.push(dia === "2026-06-22" || malo ? 20 : 6);
      hourly.precipitation.push(0);
      hourly.visibility.push(10000);
    }
  }
  const porDia = T.agregarClimaPorDia(hourly, { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 }, false);
  eq("tres días agregados", porDia.size, 3);
  eq("20 es rojo", porDia.get("2026-06-20").estado, "a");
  eq("17 es verde", porDia.get("2026-06-17").estado, "o");
  eq("22 es verde a 10m", porDia.get("2026-06-22").estado, "o");
  const por100 = T.agregarClimaPorDia(hourly, { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 }, true);
  eq("22 es rojo a 100m", por100.get("2026-06-22").estado, "a");
  const dualAlt = T.compararAlturasViento(hourly, { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 });
  eq("dual 3 días", dualAlt.length, 3);
  eq("dual 22: 100m peor", dualAlt.find(d => d.fecha === "2026-06-22").dif, "100m_peor");
  eq("dual 17: igual", dualAlt.find(d => d.fecha === "2026-06-17").dif, "igual");

  const cr = T.cruzarContaminadasClima(js, porDia);
  eq("1 limpia", cr.limpia, 1);
  eq("1 explicable (viento)", cr.explicable, 1);
  eq("1 sospechosa (clima ok)", cr.sospechosa, 1);
  eq("lectura sospechosa en 22", cr.rows.find(r => r.dia === "2026-06-22").lectura, "sospechosa");
  eq("lectura explicable en 20", cr.rows.find(r => r.dia === "2026-06-20").lectura, "explicable");

  // Dual 10/100 en el cruce
  const dual = T.compararAlturasViento(hourly, { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 });
  const crD = T.cruzarContaminadasClima(js, porDia, dual);
  eq("dual activo", crD.dual, true);
  eq("sospechosa100 cuenta el día 22 a 100m como explicable no sosp", crD.sospechosa100 <= crD.sospechosa10, true);
  eq("fila 22 tiene lectura100", !!crD.rows.find(r => r.dia === "2026-06-22").lectura100, true);
  eq("lecturaContam clima verde", T.lecturaContamClima(true, { estado: "o" }), "sospechosa");
  eq("lecturaContam limpia", T.lecturaContamClima(false, { estado: "a" }), "limpia_ok");
  eq("firma jornadas estable", T.firmaJornadasClima(js), T.firmaJornadasClima(js));
  eq("firma cambia con contam", T.firmaJornadasClima(js) === T.firmaJornadasClima(js.map(j => Object.assign({}, j, { contaminada: false }))), false);

  const csv = T.csvSospechosas(cr);
  eq("csv tiene cabecera", csv.startsWith("fecha,parque"), true);
  eq("csv una sospechosa", csv.split("\n").length, 2);
  eq("csv sin obs", !/niebla|observ/i.test(csv), true);

  const csvD = T.csvSospechosas(crD);
  eq("csv dual cabecera lectura_10m", /lectura_10m/.test(csvD.split("\n")[0]), true);
  eq("csv dual sin obs", !/niebla|observ/i.test(csvD), true);

  const datosDual = {
    "Parque Demo, Atacama": [
      { fecha: "2026-07-26", vol10: 9, vol100: 6, estado: "o", dif: "100m_peor", viento: 8.2, limita: "" },
      { fecha: "2026-07-27", vol10: 3, vol100: 2, estado: "a", dif: "igual", viento: 12.1, limita: "viento" }
    ],
    "Otro": [
      { fecha: "2026-07-26", vol10: 8, vol100: 8, estado: "o", dif: "igual", viento: 5.0, limita: "" }
    ]
  };
  const sitiosDual = [
    { nombre: "Parque Demo, Atacama", lat: -25.5, lon: -70.4 },
    { nombre: "Otro", lat: -33.4, lon: -70.6 }
  ];
  const csvP = T.csvPronosticoDual(datosDual, sitiosDual);
  eq("csv pron cabecera dual", csvP.startsWith("sitio,lat,lon,fecha,volables_10m,volables_100m"), true);
  eq("csv pron 3 filas datos", csvP.trim().split("\n").length, 4);
  eq("csv pron coords", /-25\.5000/.test(csvP), true);
  eq("csv pron 100m peor", /100m_peor/.test(csvP), true);
  eq("csv pron vacío seguro", T.csvPronosticoDual(null).startsWith("sitio,"), true);
  eq("csv pron sin planilla", !/cliente|observ|persona/i.test(csvP), true);

  const snap = T.instantaneaClima({
    sitios: sitiosDual,
    datos: datosDual,
    dual: {
      "Parque Demo, Atacama": [
        { fecha: "2026-07-26", vol10: 9, vol100: 6, est10: "o", est100: "c", dif: "100m_peor" }
      ]
    },
    umbral: { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 },
    viento100: true
  });
  eq("snap clima tipo", snap.tipo, "clima");
  eq("snap clima v1", snap.v, 1);
  eq("snap n sitios", snap.nSitios, 2);
  eq("snap viento100", snap.viento100, true);
  eq("snap sin planilla", !JSON.stringify(snap).match(/observ|cliente/i), true);

  const snapPeor = T.instantaneaClima({
    sitios: sitiosDual,
    datos: {
      "Parque Demo, Atacama": [
        { fecha: "2026-07-26", volables: 2, vol10: 2, vol100: 1, estado: "a", dif: "igual", viento: 14 },
        { fecha: "2026-07-27", volables: 2, vol10: 2, vol100: 1, estado: "a", dif: "igual", viento: 14 },
        { fecha: "2026-07-28", volables: 2, vol10: 2, vol100: 1, estado: "a", dif: "igual", viento: 14 },
        { fecha: "2026-07-29", volables: 2, vol10: 2, vol100: 1, estado: "a", dif: "igual", viento: 14 }
      ]
    },
    dual: {},
    umbral: { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 },
    viento100: false
  });
  const snapMejor = T.instantaneaClima({
    sitios: sitiosDual,
    datos: {
      "Parque Demo, Atacama": [
        { fecha: "2026-07-26", volables: 10, vol10: 10, vol100: 9, estado: "o", dif: "igual", viento: 4 },
        { fecha: "2026-07-27", volables: 10, vol10: 10, vol100: 9, estado: "o", dif: "igual", viento: 4 },
        { fecha: "2026-07-28", volables: 10, vol10: 10, vol100: 9, estado: "o", dif: "igual", viento: 4 },
        { fecha: "2026-07-29", volables: 10, vol10: 10, vol100: 9, estado: "o", dif: "igual", viento: 4 }
      ]
    },
    dual: {},
    umbral: { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 },
    viento100: false
  });
  const cmp = T.contrastarInstantaneasClima(snapPeor, snapMejor);
  eq("cmp clima ok", cmp.ok, true);
  eq("cmp clima mejoró", /mejor/i.test(cmp.titulo), true);
  eq("cmp clima lineas", cmp.lineas.length >= 2, true);
  eq("cmp clima basura", T.contrastarInstantaneasClima({ v: 1 }, snap).ok, false);

  // Cruce pronóstico × cola t2
  const crPc = T.cruzarPronosticoCola(
    {
      "PE Echo, Atacama": [
        { fecha: "2026-07-26", volables: 1, estado: "a" },
        { fecha: "2026-07-27", volables: 0, estado: "a" },
        { fecha: "2026-07-28", volables: 2, estado: "c" },
        { fecha: "2026-07-29", volables: 1, estado: "a" }
      ]
    },
    [{ nombre: "PE Echo, Atacama", parque: "PE Echo", lat: -22, lon: -68 }],
    [{ parque: "PE Echo", clave: "peecho", pend: 5, atrapadaT2: 8 }],
    [
      { parque: "PE Echo", dias: 12 },
      { parque: "PE Echo", dias: 11 }
    ],
    { dias: 4, horasVentana: 12, sla: 14, warn: 4 }
  );
  eq("cruce clima ok", crPc.ok, true);
  eq("cruce clima n", crPc.filas.length, 1);
  eq("cruce clima atr", crPc.filas[0].atrapadaT2, 8);
  eq("cruce clima score", crPc.filas[0].scoreRiesgo > 0, true);
  eq("cruce clima titulo", /PE Echo|Prioridad|cola/i.test(crPc.titulo), true);
  const tsvPc = T.tsvCrucePronosticoCola(crPc);
  eq("tsv cruce cab", tsvPc.startsWith("rank\tparque"), true);
  eq("tsv cruce echo", /PE Echo/.test(tsvPc), true);
  eq("cruce sin datos", T.cruzarPronosticoCola(null, [], [], []).ok, false);
}

console.log("— sitios desde planilla + heatmap hex —");
{
  const filas = [
    { parque: "PE Alfa", clave: "PEALFA", lat: -22.5, lon: -68.7 },
    { parque: "PE Alfa", clave: "PEALFA", lat: -22.52, lon: -68.72 },
    { parque: "PE Beta", clave: "PEBETA", lat: -33.4, lon: -70.6 },
    { parque: "PE Gamma", clave: "PEGAMMA" }, // sin coords
    { parque: "PE Cero", clave: "PECERO", lat: 0, lon: 0 },
  ];
  const s = T.sitiosDesdePlanilla(filas);
  eq("dos parques con coords", s.length, 2);
  eq("centroide alfa lat", Math.abs(s.find(x => x.clave === "PEALFA").lat - (-22.51)) < 1e-9, true);
  eq("beta n=1", s.find(x => x.clave === "PEBETA").n, 1);
  eq("vacío seguro", T.sitiosDesdePlanilla([]).length, 0);
  eq("null seguro", T.sitiosDesdePlanilla(null).length, 0);

  const cal = T.calendarioContaminadas([
    { fecha: new Date(2026, 5, 20), contaminada: true },
    { fecha: new Date(2026, 5, 17), contaminada: false }
  ]);
  const svgHex = T.heatmapContaminadas(cal, 400, { hex: true });
  eq("heatmap hex usa #F2B134", /#F2B134/.test(svgHex), true);
  eq("heatmap hex sin var(--", !/var\(--/.test(svgHex), true);
  eq("heatmap hex xmlns", /xmlns=/.test(svgHex), true);
}

console.log("— hueco Worker → Zoomable (t2) —");
{
  eq("parseWorker fecha", T.parseWorker("20/06/2026", true) instanceof Date, true);
  eq("parseWorker si", T.parseWorker("sí"), true);
  eq("parseWorker no", T.parseWorker("no"), false);
  eq("parseWorker pct", T.parseWorker("96%"), 96);
  eq("parseWorker vacío", T.parseWorker(""), null);
  eq("enApp true", T.enAppCaptura({ worker: true }), true);
  eq("enApp false", T.enAppCaptura({ worker: null }), false);

  const tPlat = { wtg: "WTG-01", fecha: new Date(2026, 5, 1), zoomable: new Date(2026, 5, 10), worker: true };
  const tAtrap = { wtg: "WTG-02", fecha: new Date(2026, 5, 2), zoomable: null, worker: true };
  const tSinApp = { wtg: "WTG-03", fecha: new Date(2026, 5, 3), zoomable: null, worker: null };
  const tSinVuelo = { wtg: "WTG-04", fecha: null, zoomable: null, worker: null };
  eq("est plataforma", T.estacionCadena(tPlat, { tieneWorker: true }), "plataforma");
  eq("est atrapada", T.estacionCadena(tAtrap, { tieneWorker: true }), "atrapada_t2");
  eq("est sin captura", T.estacionCadena(tSinApp, { tieneWorker: true }), "sin_captura");
  eq("est sin vuelo", T.estacionCadena(tSinVuelo, { tieneWorker: true }), "sin_vuelo");
  // Sin Worker: inspección sin Zoomable = atrapada
  eq("sin worker → atrapada", T.estacionCadena(tSinApp, { tieneWorker: false }), "atrapada_t2");

  const r = T.resumenHuecoT2([tPlat, tAtrap, tSinApp, tSinVuelo], { tieneWorker: true });
  eq("hueco 1 atrapada", r.atrapada, 1);
  eq("hueco 1 sin captura", r.sinCaptura, 1);
  eq("hueco 1 plataforma", r.plataforma, 1);
  eq("hueco 1 sin vuelo", r.sinVuelo, 1);
  eq("modelo Worker×n−Zoom ≈ atrapada", r.hueco, 1);

  // Integración: 5 WTG, 1 en Zoomable, 4 con Worker sin Zoomable → 4 atrapadas
  const rawT2 = [
    "Parque\tWTG\tFecha de Inspección\tWorker\tZoomable",
    "PE Echo\t1\t01/06/2026\tsí\t16/07/2026",
    "PE Echo\t2\t02/06/2026\tsí\t",
    "PE Echo\t3\t03/06/2026\tsí\t",
    "PE Echo\t4\t04/06/2026\tsí\t",
    "PE Echo\t5\t05/06/2026\tsí\t",
  ].join("\n");
  const gT2 = T.parseDelimited(rawT2, "\t");
  const mapT2 = T.autoMap(gT2[0]);
  eq("mapea worker", mapT2.worker != null, true);
  const bT2 = T.construir(gT2.slice(1), gT2[0], mapT2, opt);
  const mT2 = T.metricas(bT2.filas, opt);
  eq("tot atrapadas t2", mT2.totAtrapadaT2, 4);
  eq("tot zoom 1", mT2.totZoom, 1);
  eq("tieneWorker true", mT2.tieneWorker, true);
  eq("resumen parque atrapada", mT2.resumen[0].atrapadaT2, 4);
  eq("mediana días t2 definida", mT2.resumen[0].medDiasT2 != null, true);
  T.setEstado({ filas: bT2.filas, errs: [], met: mT2, opt });
  const mdT2 = T.informe();
  eq("md menciona atrapadas t2", /Atrapadas en t2/.test(mdT2), true);

  const csvH = T.csvHuecoT2(bT2.filas, mT2);
  eq("csv hueco cabecera", csvH.startsWith("parque,turbina"), true);
  eq("csv hueco 4 filas", csvH.trim().split("\n").length, 5);
  eq("csv hueco estacion", /atrapada_t2/.test(csvH), true);
  eq("csv hueco sin obs", !/capturada en Worker|observ/i.test(csvH), true);
  eq("csv hueco vacío", T.csvHuecoT2([], null).startsWith("parque,"), true);

  const atrFn = T.CONSULTAS.atrapada;
  eq("consulta atrapada filtra", atrFn(
    { parque: "PE Echo", clave: "PEECHO", wtg: "WTG-02", fecha: new Date(2026, 5, 2), worker: true, zoomable: null },
    "PEECHO", bT2.filas, opt, mT2), true);
  eq("consulta atrapada excluye zoom", atrFn(
    { parque: "PE Echo", clave: "PEECHO", wtg: "WTG-01", fecha: new Date(2026, 5, 1), worker: true, zoomable: new Date(2026, 6, 16) },
    "PEECHO", bT2.filas, opt, mT2), false);

  eq("score 0 sin atrapadas", T.scoreDesatascarT2(0, 10, 14), 0);
  eq("score 19×(1+20/14)", T.scoreDesatascarT2(19, 20, 14), Math.round(19 * (1 + 20 / 14) * 100) / 100);
  eq("score sin med", T.scoreDesatascarT2(5, null, 14), 5);
  const rk = T.rankingDesatascarT2([
    { parque: "A", clave: "A", atrapadaT2: 3, medDiasT2: 5 },
    { parque: "B", clave: "B", atrapadaT2: 19, medDiasT2: 20 },
    { parque: "C", clave: "C", atrapadaT2: 0, medDiasT2: null }
  ], 14);
  eq("ranking 2 con atrapadas", rk.length, 2);
  eq("ranking B primero", rk[0].parque, "B");
  eq("ranking tiene score", rk[0].score > rk[1].score, true);
  eq("met scoreT2 en resumen", (mT2.resumen[0].scoreT2 || 0) > 0, true);
  const txtRk = T.textoRankingT2([
    { parque: "PE Echo", clave: "E", atrapadaT2: 19, medDiasT2: 20 },
    { parque: "PE Costa", clave: "C", atrapadaT2: 3, medDiasT2: 5 }
  ], 14);
  eq("texto ranking título", /Prioridad de subida/.test(txtRk), true);
  eq("texto ranking Echo primero", /1\. PE Echo/.test(txtRk), true);
  eq("texto ranking sin html", !/</.test(txtRk), true);
  eq("texto vacío", T.textoRankingT2([], 14), "Sin atrapadas t2.");
  const tsv = T.tsvRankingT2([
    { parque: "PE Echo", clave: "E", atrapadaT2: 19, medDiasT2: 20 },
    { parque: "PE Costa", clave: "C", atrapadaT2: 3, medDiasT2: 5 }
  ], 14);
  eq("tsv cabecera", tsv.startsWith("rank\tparque"), true);
  eq("tsv dos filas", tsv.trim().split("\n").length, 3);
  eq("tsv Echo primero", /PE Echo/.test(tsv.split("\n")[1]), true);
  eq("tsv vacío seguro", T.tsvRankingT2([], 14).startsWith("rank\t"), true);

  // Parse + diff de dos TSV de ranking (exportación semanal vs actual)
  const parseVacio = T.parseTsvRankingT2("");
  eq("parse tsv vacío", parseVacio.ok, false);
  const parseOk = T.parseTsvRankingT2(tsv);
  eq("parse tsv ok", parseOk.ok, true);
  eq("parse 2 filas", parseOk.n, 2);
  eq("parse Echo atrapadas", parseOk.filas[0].atrapadas, 19);
  eq("parse con BOM", T.parseTsvRankingT2("\uFEFF" + tsv).ok, true);
  const tsvComma = "rank,parque,atrapadas,med_dias,score\n1,PE A,5,10,8.5\n2,PE B,2,3,2.4\n";
  eq("parse csv-like", T.parseTsvRankingT2(tsvComma).filas[0].parque, "PE A");
  eq("parse score decimal", T.parseTsvRankingT2(tsvComma).filas[0].score, 8.5);

  const antesRk = [
    { parque: "PE Echo", atrapadas: 19, medDias: 20, score: 46.14, rank: 1 },
    { parque: "PE Costa", atrapadas: 3, medDias: 5, score: 4.07, rank: 2 },
    { parque: "PE Sur", atrapadas: 4, medDias: 8, score: 6.29, rank: 3 }
  ];
  const ahoraRk = [
    { parque: "PE Echo", atrapadas: 8, medDias: 12, score: 14.86, rank: 1 },
    { parque: "PE Norte", atrapadas: 6, medDias: 4, score: 7.71, rank: 2 },
    { parque: "PE Costa", atrapadas: 5, medDias: 6, score: 7.14, rank: 3 }
  ];
  const dRk = T.diffRankingT2(antesRk, ahoraRk);
  eq("diff rank ok", dRk.ok, true);
  eq("diff rank dAtr total", dRk.dAtr, (8 + 6 + 5) - (19 + 3 + 4));
  eq("diff Echo mejoró atr", dRk.porParque.find(p => p.parque === "PE Echo").dAtr, -11);
  eq("diff Costa empeoró", dRk.porParque.find(p => p.parque === "PE Costa").dAtr, 2);
  eq("diff Sur salió", dRk.salieron.some(p => p.parque === "PE Sur"), true);
  eq("diff Norte nuevo", dRk.nuevos.some(p => p.parque === "PE Norte"), true);
  eq("diff título mejora o mixto", /mejoró|mixtos|empeoró|cambios/i.test(dRk.titulo), true);
  const filasAct = T.filasDesdeRankingT2([
    { parque: "X", atrapadaT2: 2, medDiasT2: 3, score: 2.4 }
  ]);
  eq("filasDesde rank 1", filasAct[0].rank, 1);
  eq("filasDesde atr", filasAct[0].atrapadas, 2);
  const txtDiff = T.textoDiffRankingT2(dRk);
  eq("texto diff título", txtDiff.includes(dRk.titulo), true);
  eq("texto diff Echo", /PE Echo/.test(txtDiff), true);
  eq("texto diff sin html", !/</.test(txtDiff), true);
  const htmlDiff = T.htmlDiffRankingT2(dRk);
  eq("html diff callout", /callout/.test(htmlDiff), true);
  eq("html diff Echo", /PE Echo/.test(htmlDiff), true);
  eq("diff basura arrays", T.diffRankingT2(null, ahoraRk).ok, false);
  // Round-trip: tsv → parse → diff consigo = cero
  const same = T.diffRankingT2(parseOk.filas, parseOk.filas);
  eq("diff idéntico dAtr 0", same.dAtr, 0);
  eq("diff idéntico dSc 0", same.dSc, 0);

  // Pack local (preferencia: solo conteos) + round-trip guardar/cargar
  const pack = T.packRankingT2Local(antesRk, "2026-07-01");
  eq("pack tipo", pack.tipo, "tablero-rank-t2");
  eq("pack n filas", pack.filas.length, 3);
  eq("pack fecha", pack.fecha, "2026-07-01");
  const packParsed = T.parseRankingT2Local(JSON.stringify(pack));
  eq("parse pack ok", packParsed.ok, true);
  eq("parse pack n", packParsed.n, 3);
  eq("parse pack basura", T.parseRankingT2Local({ tipo: "otra" }).ok, false);
  const g = T.guardarRankingT2Local(antesRk, "2026-07-01");
  eq("guardar local ok", g.ok, true);
  const cargado = T.cargarRankingT2Local();
  eq("cargar local ok", cargado.ok, true);
  eq("cargar local Echo", cargado.filas[0].parque, "PE Echo");
  const dLocal = T.diffRankingT2(cargado.filas, ahoraRk);
  eq("diff vs local dAtr", dLocal.dAtr, (8 + 6 + 5) - (19 + 3 + 4));

  const tsvAntes = T.tsvRankingT2([
    { parque: "PE Echo", atrapadaT2: 19, medDiasT2: 20 },
    { parque: "PE Costa", atrapadaT2: 3, medDiasT2: 5 }
  ], 14);
  const tsvAhora = T.tsvRankingT2([
    { parque: "PE Echo", atrapadaT2: 8, medDiasT2: 12 },
    { parque: "PE Costa", atrapadaT2: 5, medDiasT2: 6 }
  ], 14);
  const dTxt = T.diffTsvRankingT2Textos(tsvAntes, tsvAhora);
  eq("diff textos ok", dTxt.ok, true);
  eq("diff textos Echo bajó", dTxt.porParque.find(p => p.parque === "PE Echo").dAtr, -11);
  eq("diff textos basura", T.diffTsvRankingT2Textos("xxx", tsvAhora).ok, false);
  // Guardar ranking local sin descargar (misma API que el botón «Guardar ranking»)
  const g2 = T.guardarRankingT2Local(
    T.filasDesdeRankingT2([{ parque: "Z", atrapadaT2: 4, medDiasT2: 2, score: 4.6 }]),
    "2026-07-20"
  );
  eq("guardar rank botón ok", g2.ok, true);
  eq("cargar tras guardar rank", T.cargarRankingT2Local().filas[0].parque, "Z");

  // Auto-guardar al salir (opt-in)
  localStorage.removeItem("tablero-auto-rank-snap");
  eq("auto off", T.autoGuardarRankingAlSalir({
    met: { resumen: [{ parque: "A", atrapadaT2: 3, medDiasT2: 4, scoreT2: 4 }] },
    opt: { sla: 14 }
  }).motivo, "off");
  localStorage.setItem("tablero-auto-rank-snap", "1");
  const autoOk = T.autoGuardarRankingAlSalir({
    met: { resumen: [{ parque: "AutoP", atrapadaT2: 7, medDiasT2: 10, scoreT2: 12 }] },
    opt: { sla: 14 }
  });
  eq("auto on ok", autoOk.ok, true);
  eq("auto n", autoOk.n, 1);
  eq("auto cargado", T.cargarRankingT2Local().filas[0].parque, "AutoP");
  eq("auto sin datos", T.autoGuardarRankingAlSalir(null).motivo, "sin-datos");
  localStorage.removeItem("tablero-auto-rank-snap");

  // Bloque de diff en informe (vs ranking local)
  T.guardarRankingT2Local([
    { parque: "PE Echo", atrapadas: 19, medDias: 20, score: 46, rank: 1 },
    { parque: "PE Costa", atrapadas: 3, medDias: 5, score: 4, rank: 2 }
  ], "2026-07-01");
  const blkInf = T.bloqueDiffRankingInforme({
    resumen: [
      { parque: "PE Echo", atrapadaT2: 8, medDiasT2: 12, scoreT2: 15 },
      { parque: "PE Costa", atrapadaT2: 5, medDiasT2: 6, scoreT2: 7 }
    ]
  }, { sla: 14 });
  eq("bloque informe ok", blkInf.ok, true);
  eq("bloque md título", /Cambio del ranking t2/.test(blkInf.md), true);
  eq("bloque html table", /<table>/.test(blkInf.html), true);
  eq("bloque Echo bajó en md", /PE Echo/.test(blkInf.md), true);
  localStorage.removeItem("tablero-rank-t2-prev");
  eq("bloque sin prev", T.bloqueDiffRankingInforme({
    resumen: [{ parque: "X", atrapadaT2: 1, medDiasT2: 1, scoreT2: 1 }]
  }, { sla: 14 }).ok, false);

  // Cruce standby viento × hueco t2
  const crV = T.cruzarVientoStandbyHuecoT2([
    { parque: "PE Echo", clave: "echo", standbyMin: 200, causa: { cod: "VIENTO_ALTO" } },
    { parque: "PE Echo", clave: "echo", standbyMin: 60, causa: { cod: "VIENTO_BAJO" } },
    { parque: "PE Costa", clave: "costa", standbyMin: 90, causa: { cod: "VIENTO_ALTO" } },
    { parque: "PE Sur", clave: "sur", standbyMin: 30, causa: { cod: "NIEBLA" } }
  ], [
    { parque: "PE Echo", clave: "echo", atrapadaT2: 19, scoreT2: 46 },
    { parque: "PE Costa", clave: "costa", atrapadaT2: 0, scoreT2: 0 },
    { parque: "PE Norte", clave: "norte", atrapadaT2: 3, scoreT2: 5 }
  ]);
  eq("cruce n dobles 1", crV.nDobles, 1);
  eq("cruce Echo doble", crV.dobles[0].parque, "PE Echo");
  eq("cruce sb Echo 260", crV.dobles[0].standbyVientoMin, 260);
  eq("cruce Costa no doble (0 t2)", crV.filas.find(r => r.parque === "PE Costa").doble, false);
  eq("cruce lectura atrapadas", /atrapadas t2 y standby/i.test(crV.lectura), true);
  eq("cruce vacío", T.cruzarVientoStandbyHuecoT2([], []).nDobles, 0);
  eq("score doble 0", T.scoreDoblePresion(0, 0), 0);
  eq("score doble 10 + 4h", T.scoreDoblePresion(10, 240, 0.75), 13);
  eq("cruce scoreDoble Echo", crV.dobles[0].scoreDoble > crV.dobles[0].scoreT2, true);
  eq("md cruce título", /Viento y hueco t2/.test(T.mdCruceVientoT2(crV)), true);
  eq("html cruce table", /Score doble/.test(T.htmlCruceVientoT2(crV)), true);
  eq("html cruce vacío", T.htmlCruceVientoT2({ nDobles: 0 }), "");
  const tsvD = T.tsvRankingDoble(crV);
  eq("tsv doble cab", tsvD.startsWith("rank\tparque"), true);
  eq("tsv doble Echo", /PE Echo/.test(tsvD), true);
  eq("tsv doble score_doble col", /score_doble/.test(tsvD), true);
  const filD = T.filasDesdeRankingDoble(crV);
  eq("filas doble n", filD.length >= 1, true);
  const pD = T.parseTsvRankingDoble(tsvD);
  eq("parse tsv doble ok", pD.ok, true);
  eq("parse tsv doble parque", pD.filas[0].parque, filD[0].parque);
  const filD2 = filD.map((r, i) => i === 0
    ? Object.assign({}, r, { scoreDoble: (r.scoreDoble || 0) + 5, atrapadas: (r.atrapadas || 0) + 1 })
    : r);
  const dDob = T.diffRankingDoble(filD, filD2);
  eq("diff doble ok", dDob.ok, true);
  eq("diff doble dSc >0", dDob.dSc > 0, true);
  eq("texto diff doble", /Score doble total/.test(T.textoDiffRankingDoble(dDob)), true);
  eq("html diff doble", /callout/.test(T.htmlDiffRankingDoble(dDob)), true);
  const dTxtDob = T.diffTsvRankingDobleTextos(tsvD, T.tsvRankingDoble({
    filas: crV.filas.map((r, i) => i === 0
      ? Object.assign({}, r, { scoreDoble: r.scoreDoble + 3 })
      : r)
  }));
  eq("diff tsv textos doble", dTxtDob.ok, true);
  localStorage.removeItem(T.KEY_RANK_DOBLE);
  eq("guardar doble local", T.guardarRankingDobleLocal(filD, "2026-07-26").ok, true);
  eq("cargar doble local", T.cargarRankingDobleLocal().ok, true);
  eq("cargar doble fecha", T.cargarRankingDobleLocal().fecha, "2026-07-26");

  T.guardarUmbralDoble(1, 5);
  const al = T.alertaDoblePresion(crV, 1, 5);
  eq("alerta doble ok", al.ok, true);
  eq("alerta doble true", al.alerta, true);
  eq("alerta bajo umbral n", T.alertaDoblePresion(crV, 99, 999).alerta, false);
  eq("alerta sin dobles", T.alertaDoblePresion({ nDobles: 0 }).alerta, false);
  eq("leer umbral n", T.leerUmbralDobleN() >= 1, true);

  const htmlT2 = T.informeHuecoT2Html(bT2.filas, mT2, opt);
  eq("html t2 doctype", /<!doctype html>/i.test(htmlT2), true);
  eq("html t2 título hueco", /Hueco captura/.test(htmlT2), true);
  eq("html t2 prioridad", /Prioridad de subida/.test(htmlT2), true);
  eq("html t2 sin obs planilla", !/capturada en Worker, pendiente de subida/i.test(htmlT2), true);
  eq("html t2 no lista personas", !/\bEquipo 1\b|\bpiloto\b/i.test(htmlT2), true);
  eq("html t2 sin scripts ext", !/https?:\/\/cdn|unpkg/i.test(htmlT2), true);

  // Diff de instantáneas con delta t2
  const snapA = {
    v: 1, fecha: "2026-07-01", sla: 14, edad: 10,
    tot: { wtg: 30, zoom: 10, pend: 20, atrapadaT2: 18, venc: 5, porVencer: 3, reinsp: 1, standby: 100 },
    parques: [
      { p: "PE Echo", t: "", n: 25, z: 5, d: 20, a: 19 },
      { p: "PE Costa", t: "", n: 5, z: 5, d: 0, a: 0 }
    ]
  };
  const snapB = {
    v: 1, fecha: "2026-07-15", sla: 14, edad: 8,
    tot: { wtg: 30, zoom: 20, pend: 10, atrapadaT2: 8, venc: 2, porVencer: 2, reinsp: 1, standby: 80 },
    parques: [
      { p: "PE Echo", t: "", n: 25, z: 15, d: 10, a: 8 },
      { p: "PE Costa", t: "", n: 5, z: 5, d: 0, a: 0 }
    ]
  };
  const dif = T.diffInstantaneas(snapA, snapB);
  eq("diff ok", dif.ok, true);
  eq("diff t2 bajó", dif.dT2, -10);
  eq("diff titulo desatrasco", /hueco t2 bajó|desatrasc/i.test(dif.titulo), true);
  eq("diff Echo mejoró t2", dif.porParque.find(p => p.parque === "PE Echo").dT2, -11);
  eq("diff basura", T.diffInstantaneas(null, snapB).ok, false);

  // Instantánea v2 + score total
  eq("scoreTotal 0 vacío", T.scoreTotalT2([]), 0);
  eq("scoreTotal suma", T.scoreTotalT2([{ scoreT2: 10.5 }, { scoreT2: 2 }]), 12.5);
  const snapV2a = {
    v: 2, fecha: "2026-07-01", sla: 14, edad: 10,
    tot: { wtg: 10, zoom: 2, pend: 8, atrapadaT2: 6, scoreT2: 40, venc: 2, porVencer: 1, reinsp: 0, standby: 0 },
    parques: [{ p: "A", t: "", n: 10, z: 2, d: 8, a: 6, sc: 40 }]
  };
  const snapV2b = {
    v: 2, fecha: "2026-07-10", sla: 14, edad: 8,
    tot: { wtg: 10, zoom: 6, pend: 4, atrapadaT2: 3, scoreT2: 15, venc: 1, porVencer: 1, reinsp: 0, standby: 0 },
    parques: [{ p: "A", t: "", n: 10, z: 6, d: 4, a: 3, sc: 15 }]
  };
  const dif2 = T.diffInstantaneas(snapV2a, snapV2b);
  eq("diff v2 ok", dif2.ok, true);
  eq("diff v2 score bajó", dif2.dScore, -25);
  eq("diff v1 sigue ok", T.diffInstantaneas(snapA, snapB).ok, true);

  // Instantánea v3 + nDoble
  const snapV3a = {
    v: 3, fecha: "2026-07-01", sla: 14, edad: 10,
    tot: { wtg: 10, zoom: 2, pend: 8, atrapadaT2: 6, scoreT2: 40, nDoble: 1, scoreDobleTop: 12, venc: 2, porVencer: 1, reinsp: 0, standby: 0 },
    parques: [{ p: "A", t: "", n: 10, z: 2, d: 8, a: 6, sc: 40 }],
    dobles: [{ p: "A", a: 6, sbV: 120, scD: 12 }]
  };
  const snapV3b = {
    v: 3, fecha: "2026-07-10", sla: 14, edad: 8,
    tot: { wtg: 10, zoom: 6, pend: 4, atrapadaT2: 3, scoreT2: 15, nDoble: 2, scoreDobleTop: 20, venc: 1, porVencer: 1, reinsp: 0, standby: 0 },
    parques: [{ p: "A", t: "", n: 10, z: 6, d: 4, a: 3, sc: 15 }],
    dobles: [{ p: "A", a: 3, sbV: 200, scD: 20 }, { p: "B", a: 2, sbV: 60, scD: 5 }]
  };
  const dif3 = T.diffInstantaneas(snapV3a, snapV3b);
  eq("diff v3 ok", dif3.ok, true);
  eq("diff v3 dDoble +1", dif3.dDoble, 1);
  eq("diff v3 titulo doble", /doble presión/i.test(dif3.titulo), true);

  eq("spark vacío", T.sparkNDoble([]), "");
  eq("spark tiene chars", T.sparkNDoble([0, 1, 3, 2]).length, 4);
  localStorage.removeItem("tablero-ndoble-hist");
  eq("registrar ndoble", T.registrarNDobleHist(2, "2026-07-01"), true);
  eq("leer ndoble n", T.leerNDobleHist().length, 1);
  const ctx = T.packContextoOperativo(snapV3b, {
    fecha: "2026-07-10",
    filas: [{ nombre: "A", nDemo: 10, nOsm: 8, delta: -2 }]
  });
  eq("contexto ok", ctx.ok, true);
  eq("contexto tipo", ctx.tipo, "tablero-contexto-operativo");
  eq("contexto nDoble", ctx.instantanea.tot.nDoble, 2);
  eq("contexto osm", ctx.conteoOsm.n, 1);
  // Caché local del mapa → pack sin pasar conteoOsm explícito
  localStorage.setItem(T.KEY_CONTEO_OSM, JSON.stringify({
    tipo: "tablero-conteo-osm",
    fecha: "2026-07-11",
    nOsmTotal: 1200,
    filas: [
      { nombre: "A", nDemo: 10, nOsm: 8, delta: -2 },
      { nombre: "B", nDemo: 5, nOsm: 0, delta: -5 }
    ]
  }));
  eq("cargar osm prefs", !!T.cargarConteoOsmPreferencias(), true);
  const ctxAuto = T.packContextoOperativo(snapV3b, undefined);
  eq("contexto auto osm n", ctxAuto.conteoOsm.n, 2);
  eq("contexto auto sinOsm", ctxAuto.conteoOsm.sinOsm, 1);
  eq("contexto auto nOsmTotal", ctxAuto.conteoOsm.nOsmTotal, 1200);
  // null explícito = no adjuntar OSM (no leer prefs)
  const ctxNull = T.packContextoOperativo(snapV3b, null);
  eq("contexto null osm", ctxNull.conteoOsm, null);
  localStorage.removeItem(T.KEY_CONTEO_OSM);
  eq("sin prefs null", T.cargarConteoOsmPreferencias(), null);
  const tsvNd = T.tsvNDobleHist([{ f: "2026-07-01", n: 2 }, { f: "2026-07-10", n: 1 }]);
  eq("tsv ndoble cab", tsvNd.startsWith("fecha\tn_doble"), true);
  eq("tsv ndoble fila", /2026-07-01\t2/.test(tsvNd), true);

  // Diff de contextos del día
  const pCtxA = T.parseContextoOperativo(JSON.stringify({
    tipo: "tablero-contexto-operativo",
    exportado: "2026-07-10",
    instantanea: snapV3a,
    conteoOsm: { n: 2, sinOsm: 2, nOsmTotal: 100, filas: [
      { nombre: "A", nOsm: 0 }, { nombre: "B", nOsm: 0 }
    ] }
  }));
  eq("parse ctx ok", pCtxA.ok, true);
  const pCtxB = T.parseContextoOperativo({
    tipo: "tablero-contexto-operativo",
    exportado: "2026-07-11",
    instantanea: snapV3b,
    conteoOsm: { n: 2, sinOsm: 1, nOsmTotal: 120, filas: [
      { nombre: "A", nOsm: 3 }, { nombre: "B", nOsm: 0 }
    ] }
  });
  eq("parse ctx B ok", pCtxB.ok, true);
  const dCtx = T.diffContextosOperativos(pCtxA.contexto, pCtxB.contexto);
  eq("diff ctx ok", dCtx.ok, true);
  eq("diff ctx dDoble", dCtx.dDoble, 1);
  eq("diff ctx dSinOsm", dCtx.dSinOsm, -1);
  eq("diff ctx dNOsmTotal", dCtx.dNOsmTotal, 20);
  eq("diff ctx titulo", typeof dCtx.titulo === "string" && dCtx.titulo.length > 0, true);
  const pSnap = T.parseContextoOperativo(snapV3b);
  eq("parse snap suelta", pSnap.ok, true);
  eq("html diff ctx", /nDoble|doble/i.test(T.htmlDiffContextos(dCtx)), true);
  eq("parse basura", T.parseContextoOperativo("{no").ok, false);

  // Heatmap nDoble
  const ser = T.serieNDoblePorDia([
    { f: "2026-07-01", n: 1 },
    { f: "2026-07-01", n: 3 },
    { f: "2026-07-02", n: 0 }
  ]);
  eq("serie max día", ser.find(x => x.f === "2026-07-01").n, 3);
  eq("serie n días", ser.length, 2);
  const cells = T.celdasHeatmapNDoble([
    { f: "2026-07-25", n: 2 },
    { f: "2026-07-26", n: 4 }
  ], 7, "2026-07-26");
  eq("heatmap 7 celdas", cells.celdas.length, 7);
  eq("heatmap maxN", cells.maxN, 4);
  const cUlt = cells.celdas[cells.celdas.length - 1];
  eq("heatmap hoy", cUlt.f, "2026-07-26");
  eq("heatmap nivel hoy", cUlt.nivel >= 1, true);
  eq("html heatmap", /Heatmap nDoble|Calendario nDoble/.test(T.htmlHeatmapNDoble(ser, 14, "2026-07-02")), true);

  // Pack diario
  const pdA = T.packDiarioOperativo({
    snap: snapV3a,
    rankT2: [{ rank: 1, parque: "A", atrapadas: 6, score: 40 }],
    rankDoble: [{ rank: 1, parque: "A", atrapadas: 6, scoreDoble: 12, doble: true }],
    conteoOsm: { fecha: "2026-07-01", filas: [{ nombre: "A", nOsm: 0, nDemo: 10, delta: -10 }] },
    estimacion: {
      n: 10,
      ritmo: { inicial: 2, regimen: 4, mejorDia: 5, tasaPerdida: 0.2 },
      global: { productivas: 4, calendario: 5, optimista: 2, pesimista: 8 },
      porParque: [{ parque: "A", pendientes: 8, calendario: 4 }]
    },
    incluirHist: false
  });
  eq("pack diario ok", pdA.ok, true);
  eq("pack diario tipo", pdA.tipo, "tablero-pack-diario");
  eq("pack diario t2", pdA.rankingT2.filas.length, 1);
  eq("pack diario doble", pdA.rankingDoble.filas.length, 1);
  eq("pack diario osm", pdA.contexto.conteoOsm.n, 1);
  eq("pack diario estimacion", pdA.estimacion && pdA.estimacion.n, 10);
  const pdB = T.packDiarioOperativo({
    snap: snapV3b,
    rankT2: [{ rank: 1, parque: "A", atrapadas: 3, score: 15 }],
    rankDoble: [{ rank: 1, parque: "A", atrapadas: 3, scoreDoble: 20, doble: true }],
    conteoOsm: null,
    incluirHist: false
  });
  const dPd = T.diffPackDiario(pdA, pdB);
  eq("diff pack ok", dPd.ok, true);
  eq("diff pack t2", dPd.rankingT2 && dPd.rankingT2.ok, true);
  eq("diff pack doble", dPd.rankingDoble && dPd.rankingDoble.ok, true);
  eq("parse pack", T.parsePackDiario(JSON.stringify(pdA)).ok, true);
  eq("parse pack basura", T.parsePackDiario("{}").ok, false);

  // Auto-pack diario
  localStorage.removeItem(T.KEY_AUTO_PACK_DIARIO);
  localStorage.removeItem(T.KEY_PACK_DIARIO_LOCAL);
  eq("auto pack off", T.autoGuardarPackDiarioAlSalir({ met: {} }).motivo, "off");
  eq("guardar auto flag", T.guardarAutoPackDiario(true), true);
  eq("leer auto flag", T.leerAutoPackDiario(), true);
  localStorage.setItem(T.KEY_PACK_DIARIO_LOCAL, JSON.stringify(pdA));
  eq("cargar pack local", T.cargarPackDiarioLocal().ok, true);
  T.guardarAutoPackDiario(false);
}

console.log("— informe en markdown y HTML con heatmap —");
// met con jornadas para forzar el bloque de contaminación en el HTML.
const metConJ = Object.assign({}, mm, {
  jornadas: [
    { fecha: new Date(2026, 5, 20), parque: "PE Beta", contaminada: true, trasPrim: 281, standby: 265 },
    { fecha: new Date(2026, 5, 17), parque: "PE Beta", contaminada: false, trasPrim: 80, standby: 0 }
  ],
  jorn: { contaminadas: 1, n: 2, entradaMediana: 16, saltoMedio: 7, pctEntrada: 0.7, nSaltos: 1, sumEntrada: 16, sumSaltos: 12 }
});
T.setEstado({ filas: bb.filas, errs: ee, met: metConJ, opt });
const md = T.informe();
eq("tiene encabezado", md.startsWith("# Auditoría"), true);

eq("tiene tabla de avance", md.includes("## Avance por parque"), true);
eq("tiene separación de relojes", md.includes("## Separación de relojes"), true);
eq("longitud razonable", md.length > 800, true);

console.log("— informe HTML autocontenido —");
const htmlInf = T.informeHtml();
eq("es documento html", htmlInf.includes("<!doctype html>"), true);
eq("trae kpis", htmlInf.includes("Vuelos reales"), true);
eq("menciona latencia por lote", /por lote/i.test(htmlInf), true);
eq("incluye el markdown embebido", htmlInf.includes("## Avance por parque"), true);
eq("sin scripts externos", !/https?:\/\/cdn|unpkg|jsdelivr/i.test(htmlInf), true);
eq("html incluye heatmap contaminación", /Calendario de contaminación/.test(htmlInf), true);
eq("html heatmap con color fijo", /#F2B134/.test(htmlInf), true);
eq("html KPI traslado contaminado", /Traslado contaminado/.test(htmlInf), true);

// Informe HTML con bloque t2 cuando hay atrapadas
{
  const metT2 = Object.assign({}, mm, { totAtrapadaT2: 19, totSinCaptura: 1, tieneWorker: true,
    resumen: (mm.resumen || []).map((r, i) => i === 0
      ? Object.assign({}, r, { atrapadaT2: 19 })
      : Object.assign({}, r, { atrapadaT2: r.atrapadaT2 || 0 }))
  });
  T.setEstado({ filas: bb.filas, errs: ee, met: metT2, opt });
  const hT2 = T.informeHtml();
  eq("html bloque hueco t2", /Hueco captura → plataforma/.test(hT2), true);
  eq("html KPI atrapadas t2", /Atrapadas t2/.test(hT2), true);
  eq("html col t2 en tabla", />t2</.test(hT2), true);
  T.setEstado({ filas: bb.filas, errs: ee, met: metConJ, opt });
}

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
process.exit(fail ? 1 : 0);
