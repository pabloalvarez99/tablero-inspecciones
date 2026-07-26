import fs from "node:fs";

let src = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/apps-script/Codigo.gs", "utf8");

/* ── Stubs de Google Apps Script ─────────────────────────── */
let HOJAS = {};
let ESCRITO = {};
let CORREOS = [];
let TOASTS = [];

function hojaFalsa(nombre, datos) {
  return {
    nombre,
    getDataRange: () => ({ getValues: () => datos }),
    getLastRow: () => datos.length,
    getLastColumn: () => Math.max(...datos.map(r => r.length)),
    clear() { return this; },
    setFrozenRows() { return this; },
    autoResizeColumns() { return this; },
    autoResizeColumn() { return this; },
    setColumnWidth() { return this; },
    setConditionalFormatRules(r) { ESCRITO[nombre + ":reglas"] = r.length; return this; },
    getRange(...a) {
      const key = nombre + ":" + a.join(",");
      return {
        setValues(v) { ESCRITO[key] = v; return this; },
        setValue(v) { ESCRITO[key] = v; return this; },
        setFontWeight() { return this; }, setBackground() { return this; },
        setFontColor() { return this; }, setFontSize() { return this; },
        setDataValidation() { return this; },
      };
    },
  };
}

const SpreadsheetApp = {
  getActiveSpreadsheet: () => ({
    getSheetByName: n => HOJAS[n] || null,
    insertSheet: n => (HOJAS[n] = hojaFalsa(n, [])),
    toast: (m, t) => TOASTS.push(t + ": " + m),
  }),
  getUi: () => ({
    createMenu: () => { const m = { addItem: () => m, addSeparator: () => m, addToUi: () => m }; return m; },
    alert: () => "YES", ButtonSet: { YES_NO: 1, OK: 2 }, Button: { YES: "YES" },
  }),
  newConditionalFormatRule: () => {
    const b = { whenFormulaSatisfied: () => b, setBackground: () => b, setRanges: () => b, build: () => ({}) };
    return b;
  },
  newDataValidation: () => {
    const b = { requireValueInList: () => b, setAllowInvalid: () => b, setHelpText: () => b, build: () => ({}) };
    return b;
  },
};

const Utilities = {
  formatDate: (d, tz, fmt) => {
    const p = n => String(n).padStart(2, "0");
    return fmt.replace("dd", p(d.getDate())).replace("MM", p(d.getMonth() + 1)).replace("yyyy", d.getFullYear());
  },
};
const Session = { getEffectiveUser: () => ({ getEmail: () => "prueba@ejemplo.com" }) };
const MailApp = { sendEmail: o => CORREOS.push(o) };
const ScriptApp = {
  getProjectTriggers: () => [],
  newTrigger: () => { const t = { timeBased: () => t, atHour: () => t, everyDays: () => t, create: () => {} }; return t; },
  deleteTrigger: () => {},
};
const PROPS = Object.create(null);
const PropertiesService = {
  getScriptProperties: () => ({
    getProperty: k => (k in PROPS ? PROPS[k] : null),
    setProperty: (k, v) => { PROPS[k] = String(v); return this; },
    deleteProperty: k => { delete PROPS[k]; }
  })
};

src += `
globalThis.__G = { leerDetalle_, validar_, calcular_, aFecha_, aMinutos_, aMinutosONull_,
                   aHora_, mediana_, estimarCampana_, clasificar_, aWorker_, enAppCaptura_,
                   estacionCadena_, scoreDesatascarT2_, rankingPrioridadT2_,
                   truncarAsuntoCorreo_, construirAsuntoResumen_, kpiJornadaAsunto_, tsvRankingT2_,
                   packSnapshotRankingT2_, diffRankingT2Listas_, leerSnapshotRankingT2_,
                   guardarSnapshotRankingT2_, bloqueDiffRankingCorreo_, contarDoblePresion_,
                   packSnapshotNDoble_, leerSnapshotNDoble_, guardarSnapshotNDoble_,
                   diffNDobleSnapshot_, htmlDiffNDobleCorreo_,
                   estimarCampana_, estimarCampanaPorParques_, tsvEstimacionCampana_,
                   scoreDoblePresionGs_, packSnapshotRankingDoble_,
                   leerSnapshotRankingDoble_, guardarSnapshotRankingDoble_,
                   diffRankingDobleListas_, bloqueDiffRankingDobleCorreo_,
                   claveParque_, normalizarWtg_, mapearColumnas_, minutosDelTexto_,
                   validarAhora, construirResumen, enviarResumen, CFG };`;

const run = new Function("SpreadsheetApp", "Utilities", "Session", "MailApp", "ScriptApp", "PropertiesService", src);
try { run(SpreadsheetApp, Utilities, Session, MailApp, ScriptApp, PropertiesService); }
catch (e) { console.error("FALLO AL CARGAR:", e); process.exit(1); }

const G = globalThis.__G;
console.log("Codigo.gs cargado sin errores\n");

let ok = 0, fail = 0;
const eq = (n, real, esp) => {
  const a = JSON.stringify(real), b = JSON.stringify(esp);
  if (a === b) { ok++; console.log(`  ok   ${n}`); }
  else { fail++; console.log(`  FALLA ${n}\n        esperado ${b}\n        real     ${a}`); }
};

/* ── Hoja de prueba con los bugs reales de la planilla ───── */
const H = new Date(); H.setHours(0, 0, 0, 0);
const dm = n => { const d = new Date(H.getTime() - n * 86400000); return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`; };

HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Auditoría de inspecciones", "", "", "", "", ""],           // título suelto arriba
  ["row_id", "Parque", "WTG", "Fecha de Inspección", "Zoomable", "Stand by", "Observaciones"],
  ["a1", "PE Alfa", "1",  dm(40), dm(26), "0:00", ""],
  ["a2", "PE Alfa", "2",  dm(38), dm(26), "0:00", ""],
  ["a3", "PE Alfa", "3",  dm(36), dm(26), "0:00", ""],
  ["b1", "PE Beta", "1",  dm(20), "",     "4:25", "Niebla sin STOP"],
  ["b2", "PE Beta", "2",  dm(20), "",     "4:25", "Niebla sin STOP"],   // standby repetido
  ["b3", "PE Beta", "3",  dm(20), "",     "4:25", "Niebla sin STOP"],   // idem
  ["b4", "PE Beta", "4",  dm(9),  "",     "3:00", "STANDBY POR RENOVACION GWO"],
  ["b5", "PE Beta", "5",  dm(2),  "",     "0:00", ""],
  ["c1", "pe beta", "6",  dm(3),  "",     "0:00", ""],                  // grafía distinta
  ["d1", "PE Gama", "1",  dm(5),  dm(12), "0:00", ""],                  // fechas invertidas
  ["e1", "PE Alfa", "1",  dm(40), dm(26), "0:00", ""],                  // duplicado exacto
  ["f1", "PE Delta","1",  dm(6),  "",     "5:00", "esperando confirmacion"],  // sin causa
  ["TOTAL", "", "", "", "", "", ""],                                    // fila resumen
]);

console.log("— lectura —");
const d = G.leerDetalle_();
eq("filas de datos leídas", d.filas.length, 12);
eq("fila de resumen apartada", d.resumen.length, 1);
eq("encabezado detectado bajo el título", d.mapa.parque, 1);
eq("columna zoomable mapeada", d.mapa.zoomable, 4);
eq("columna observaciones mapeada", d.mapa.obs, 6);
eq("numero de fila real de la primera", d.filas[0].nFila, 3);

console.log("— conversion —");
eq("fecha dia/mes/año", G.aFecha_("08/06/2026").getDate(), 8);
eq("mes correcto", G.aFecha_("08/06/2026").getMonth() + 1, 6);
eq("basura", G.aFecha_("nada"), null);
eq("duracion 4:25", G.aMinutos_("4:25"), 265);
eq("duracion 31:05:00", G.aMinutos_("31:05:00"), 1865);
eq("wtg normalizada", G.normalizarWtg_("WTG 6"), "WTG-06");
eq("wtg desde numero", G.normalizarWtg_("6"), "WTG-06");
eq("clave de parque tolera espacio", G.claveParque_("PE Beta "), G.claveParque_("PE Beta"));
eq("clave conserva digitos", G.claveParque_("Genoveva1") === G.claveParque_("Genoveva2"), false);

console.log("— clasificador —");
eq("niebla", G.clasificar_("Niebla sin STOP"), "NIEBLA");
eq("gwo", G.clasificar_("STANDBY POR RENOVACION GWO"), "CAPACITACION_GWO");
eq("bajo viento antes que viento", G.clasificar_("BAJO VIENTO PARA BLOQUEO HIDRAULICO"), "VIENTO_BAJO");
eq("desconocido", G.clasificar_("esperando confirmacion"), "OTRO");
eq("rango horario", G.minutosDelTexto_("09:00HS A 11:30HS por viento"), 150);

console.log("— validacion —");
const errs = G.validar_(d);
const tipos = {};
errs.forEach(e => { tipos[e[2]] = (tipos[e[2]] || 0) + 1; });
console.log("    " + Object.keys(tipos).map(k => k + "=" + tipos[k]).join(" · "));
eq("duplicado detectado", tipos.DUPLICADO, 1);
eq("fechas invertidas detectadas", tipos.FECHAS_INVERTIDAS, 1);
eq("standby repetido detectado", tipos.STANDBY_REPETIDO, 1);
eq("standby sin causa detectado", tipos.STANDBY_SIN_CAUSA, 1);
eq("fila resumen detectada", tipos.FILA_RESUMEN, 1);
eq("grafia multiple detectada", tipos.PARQUE_MULTIPLE_GRAFIA, 1);
eq("errores primero", errs[0][1], "error");

console.log("— metricas —");
const m = G.calcular_(d);
console.log("    " + m.resumen.map(r => `${r.parque}:${r.total}/${r.zoom}`).join(" · "));
eq("PE Beta unificado pese a la grafia", m.resumen.filter(r => /beta/i.test(r.parque)).length, 1);
eq("turbinas unicas", m.totWtg, 11);   // Alfa 3 + Beta 6 + Gama 1 + Delta 1; el duplicado no suma
eq("standby sin contar de mas", Math.round(m.totStandby), 265 + 180 + 300);
eq("planificable aislado", Math.round(m.planificable), 180);
eq("suma de tramos = pendientes", m.buckets.reduce((a, b) => a + b.wtg.length, 0), m.totPend);

console.log("— paridad con el tablero: lote y reinspeccion —");
// Campaña de 20 días, lote subido 5 días después de la última inspección.
// Lectura ingenua de la turbina 1 = 25 días. Latencia real = 5.
HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Parque", "WTG", "Fecha de Inspección", "Zoomable"],
  ["PE Lote", "1", "01/06/2026", "26/06/2026"],
  ["PE Lote", "2", "10/06/2026", "26/06/2026"],
  ["PE Lote", "3", "21/06/2026", "26/06/2026"],
  ["PE Lote", "1", "05/06/2026", "26/06/2026"],   // reinspección de la turbina 1
]);
const d2 = G.leerDetalle_();
const m2 = G.calcular_(d2);
eq("un solo lote", m2.lotes.length, 1);
eq("tres turbinas en el lote", m2.lotes[0].n, 3);
eq("campaña de 20 días", m2.lotes[0].campana, 20);
eq("latencia real de 5 días", m2.lotes[0].latencia, 5);
eq("una reinspección", m2.reinspecciones, 1);
eq("cuatro vuelos reales", m2.vuelos, 4);
eq("tres turbinas únicas", m2.totWtg, 3);

CORREOS.length = 0;
G.enviarResumen();
eq("el correo muestra la latencia por lote", /Latencia de subida, por lote/.test(CORREOS[0].htmlBody), true);
eq("el correo explica por qué no por turbina", /suma los días de campaña/.test(CORREOS[0].htmlBody), true);
eq("el correo reporta la reinspección", /reinspección\(es\)/.test(CORREOS[0].htmlBody), true);
eq("el correo da los vuelos reales", /vuelos reales son/.test(CORREOS[0].htmlBody), true);

console.log("— ritmo y proyección de cola —");
// Tres jornadas productivas (2, 3 y 4 WTG) y 6 pendientes sin Zoomable.
HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Parque", "WTG", "Fecha de Inspección", "Zoomable"],
  ["PE Ritmo", "1", "01/06/2026", "10/06/2026"],
  ["PE Ritmo", "2", "01/06/2026", "10/06/2026"],
  ["PE Ritmo", "3", "05/06/2026", "12/06/2026"],
  ["PE Ritmo", "4", "05/06/2026", "12/06/2026"],
  ["PE Ritmo", "5", "05/06/2026", "12/06/2026"],
  ["PE Ritmo", "6", "10/06/2026", "15/06/2026"],
  ["PE Ritmo", "7", "10/06/2026", "15/06/2026"],
  ["PE Ritmo", "8", "10/06/2026", "15/06/2026"],
  ["PE Ritmo", "9", "10/06/2026", "15/06/2026"],
  ["PE Ritmo", "10", dm(5), ""],
  ["PE Ritmo", "11", dm(4), ""],
  ["PE Ritmo", "12", dm(3), ""],
  ["PE Ritmo", "13", dm(2), ""],
  ["PE Ritmo", "14", dm(1), ""],
  ["PE Ritmo", "15", dm(1), ""],
]);
const m3 = G.calcular_(G.leerDetalle_());
eq("ritmo calculado", !!m3.ritmo, true);
eq("tres jornadas productivas mínimas", m3.ritmo.jornadas >= 3, true);
eq("hay pendientes", m3.totPend, 6);
eq("estima días de cola", m3.ritmo.diasCola != null && m3.ritmo.diasCola > 0, true);
// Orden cronológico (no por conteo). Primera mitad temporal = arranque.
eq("arranque definido", m3.ritmo.inicial > 0, true);
eq("régimen definido", m3.ritmo.regimen > 0, true);
eq("mejor día ≥ 4 (jornada del 10/06)", m3.ritmo.mejor >= 4, true);
// Contra-ejemplo del bug viejo: ordenar por conteo haría "arranque" = días de 1 WTG.
eq("arranque no es el mínimo (bug cronológico)", m3.ritmo.inicial > 1.01, true);
eq("estimación de campaña presente", !!m3.ritmo.estimacion, true);
eq("estimación productivas > 0", m3.ritmo.estimacion.productivas > 0, true);
eq("pesimista ≥ optimista", m3.ritmo.estimacion.pesimista >= m3.ritmo.estimacion.optimista, true);

const est = G.estimarCampana_(20, {
  inicial: 2, regimen: 4, mejor: 5, tasaPerdida: 0.2, global: 3
});
eq("estimarCampana_ productivas", est.productivas > 0, true);
eq("estimarCampana_ calendario ≥ productivas", est.calendario >= est.productivas, true);
eq("estimarCampana_ sin n", G.estimarCampana_(0, { inicial: 2, regimen: 4, mejor: 5 }), null);

CORREOS.length = 0;
G.enviarResumen();
eq("el correo muestra ritmo y cola", /Ritmo y cola pendiente/.test(CORREOS[0].htmlBody), true);
eq("el correo da WTG por día", /WTG\/día/.test(CORREOS[0].htmlBody), true);
eq("el correo estima cuánto falta", /Cuánto falta para vaciar la cola/.test(CORREOS[0].htmlBody), true);
eq("el correo da mejor y peor caso", /Mejor caso/.test(CORREOS[0].htmlBody) && /Peor caso/.test(CORREOS[0].htmlBody), true);

console.log("— paridad: entrada al parque y traslado contaminado —");
// Día clásico H5: traslado 4:41 + standby 4:25 → entrada real ~0:16, contaminada.
// Segundo día limpio: entrada 1:23, saltos 0:05+0:07, sin standby.
// Orden por STOP: 9:23, 10:18, 11:39.
HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Parque", "WTG", "Fecha de Inspección", "Traslado", "STOP", "Stand by", "Observaciones"],
  ["PE Entrada", "21", "20/06/2026", "4:41", "12:41", "4:25", "Niebla sin STOP"],
  ["PE Entrada", "20", "20/06/2026", "0:08", "13:00", "4:25", "Niebla sin STOP"],
  ["PE Entrada", "19", "20/06/2026", "0:07", "13:20", "4:25", "Niebla sin STOP"],
  ["PE Entrada", "9",  "17/06/2026", "1:23", "9:23",  "0:00", ""],
  ["PE Entrada", "8",  "17/06/2026", "0:05", "10:18", "0:00", ""],
  ["PE Entrada", "7",  "17/06/2026", "0:07", "11:39", "0:00", ""],
]);
const dEnt = G.leerDetalle_();
eq("columna traslado mapeada", dEnt.mapa.traslado != null, true);
eq("columna stop mapeada", dEnt.mapa.ingreso != null, true);
eq("traslado leído 4:41", dEnt.filas[0].trasladoMin, 4 * 60 + 41);
eq("hIn leído 9:23", dEnt.filas.filter(f => f.wtg === "WTG-09")[0].hIn, 9 * 60 + 23);

const mEnt = G.calcular_(dEnt);
eq("dos jornadas con descomposición", mEnt.jornadas.length, 2);
eq("jorn agregado presente", !!mEnt.jorn, true);

const contam = mEnt.jornadas.find(j => j.contaminada);
eq("jornada contaminada detectada", !!contam, true);
eq("entrada real ~16 min", contam && contam.entradaReal, 16); // 4:41 − 4:25
eq("traslado declarado 4:41", contam && contam.trasPrim, 4 * 60 + 41);
eq("una jornada contaminada en el total", mEnt.jorn.contaminadas, 1);

const limpia = mEnt.jornadas.find(j => !j.contaminada);
eq("día limpio: entrada 1:23", limpia && limpia.entradaReal, 1 * 60 + 23);
eq("día limpio: dos saltos", limpia && limpia.saltos, 2);
eq("día limpio: resto 0:12", limpia && limpia.trasResto, 12);

// Mediana de entradas reales: 16 y 83 → mediana (16+83)/2 = 50 si par, o… dos valores.
eq("mediana de entrada real", mEnt.jorn.entradaMediana, Math.round((16 + 83) / 2));
eq("% del tiempo de traslado en la entrada", mEnt.jorn.pctEntrada > 0.5, true);

eq("aHora 12:41", G.aHora_("12:41"), 12 * 60 + 41);
eq("aMinutosONull vacío es null", G.aMinutosONull_(""), null);
eq("mediana de tres", G.mediana_([10, 30, 20]), 20);

CORREOS.length = 0;
G.enviarResumen();
eq("el correo muestra entrada al parque", /Entrada al parque y traslados/.test(CORREOS[0].htmlBody), true);
eq("el correo marca jornadas contaminadas", /jornada\(s\) contaminadas/.test(CORREOS[0].htmlBody), true);
eq("el correo da % del total", /% del total/.test(CORREOS[0].htmlBody), true);
eq("el correo lista días contaminados", /Días:/.test(CORREOS[0].htmlBody), true);
eq("el correo da entrada real", /Entrada real/.test(CORREOS[0].htmlBody), true);
eq("el correo tiene deep-link al tablero", /Abrir en el tablero/.test(CORREOS[0].htmlBody), true);
eq("link jornada", /tab=jornada/.test(CORREOS[0].htmlBody), true);
eq("link demo jornada", /demo&tab=jornada/.test(CORREOS[0].htmlBody), true);
eq("CFG.urlTablero definida", !!G.CFG.urlTablero, true);
eq("CFG.umbralContamMes", G.CFG.umbralContamMes >= 1, true);

// Forzar alerta: umbral 1% y jornadas del mes actual contaminadas.
{
  const prevU = G.CFG.umbralContamMes;
  G.CFG.umbralContamMes = 1;
  // Reusar hoja de entrada (tiene jornada contaminada con fechas fijas en junio 2026).
  // Si "hoy" no es junio, pctMes del mes en curso puede ser 0 — fabricamos filas con hoy.
  const H2 = new Date(); H2.setHours(0, 0, 0, 0);
  const d0 = `${String(H2.getDate()).padStart(2, "0")}/${String(H2.getMonth() + 1).padStart(2, "0")}/${H2.getFullYear()}`;
  HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
    ["Parque", "WTG", "Fecha de Inspección", "Traslado", "STOP", "Stand by", "Observaciones"],
    ["PE Ahora", "1", d0, "4:41", "12:41", "4:25", "Niebla"],
    ["PE Ahora", "2", d0, "0:08", "13:00", "4:25", "Niebla"],
    ["PE Ahora", "3", d0, "0:07", "13:20", "4:25", "Niebla"],
  ]);
  CORREOS.length = 0;
  G.enviarResumen();
  eq("alerta calidad en cuerpo", /Alerta de calidad de dato/.test(CORREOS[0].htmlBody), true);
  eq("prefijo asunto calidad", /^\[Calidad dato\]/.test(CORREOS[0].subject), true);
  G.CFG.umbralContamMes = prevU;
}

// Hueco t2 Worker → Zoomable en correo
{
  HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
    ["Parque", "WTG", "Fecha de Inspección", "Worker", "Zoomable", "Stand by"],
    ["PE Echo", "1", dm(20), "sí", dm(5), "0:00"],
    ["PE Echo", "2", dm(19), "sí", "", "0:00"],
    ["PE Echo", "3", dm(18), "sí", "", "0:00"],
    ["PE Echo", "4", dm(17), "sí", "", "0:00"],
    ["PE Echo", "5", dm(16), "sí", "", "0:00"],
  ]);
  const mHueco = G.calcular_(G.leerDetalle_());
  eq("GS totAtrapadaT2", mHueco.totAtrapadaT2, 4);
  eq("GS tieneWorker", mHueco.tieneWorker, true);
  eq("GS estacion atrapada", G.estacionCadena_({ wtg: "1", fecha: H, worker: true, zoomable: null }, true), "atrapada_t2");
  eq("GS aWorker si", G.aWorker_("sí"), true);
  CORREOS.length = 0;
  G.enviarResumen();
  eq("correo hueco t2", /Hueco captura → plataforma/.test(CORREOS[0].htmlBody), true);
  eq("correo 4 atrapadas", /t2\): 4 turbina/.test(CORREOS[0].htmlBody), true);
  eq("asunto menciona atrapadas t2", /atrapadas t2/.test(CORREOS[0].subject), true);
  eq("asunto menciona score sc", /sc \d/.test(CORREOS[0].subject), true);
  eq("asunto 1º parque", /1º PE Echo/.test(CORREOS[0].subject), true);
  eq("asunto ≤ maxAsunto", CORREOS[0].subject.length <= (G.CFG.maxAsunto || 100), true);
  eq("correo KPI atrapadas t2", /Atrapadas t2/.test(CORREOS[0].htmlBody), true);
  eq("correo prioridad #1", /Prioridad de subida #1/.test(CORREOS[0].htmlBody), true);
  const rk = G.rankingPrioridadT2_([{ parque: "A", atrapadaT2: 2, medDiasT2: 7, scoreT2: 3 },
    { parque: "B", atrapadaT2: 10, medDiasT2: 14, scoreT2: 20 }], 14);
  eq("ranking top B", rk.top.parque, "B");
  eq("ranking total sc", rk.total, 23);
  // 4/5 = 80% ≥ umbral 15% → prefijo [Subida]
  eq("asunto prefijo Subida", /\[Subida\]/.test(CORREOS[0].subject), true);
  eq("CFG.umbralAtrapadaT2", G.CFG.umbralAtrapadaT2 >= 1, true);
  eq("correo Prioridad t2", /Prioridad:/.test(CORREOS[0].htmlBody), true);
  eq("GS medDiasT2 en resumen", mHueco.resumen[0].medDiasT2 != null, true);
  eq("GS scoreT2 en resumen", (mHueco.resumen[0].scoreT2 || 0) > 0, true);
  eq("GS score fórmula", G.scoreDesatascarT2_(19, 20, 14), Math.round(19 * (1 + 20 / 14) * 100) / 100);
  eq("correo sc en prioridad", /sc /.test(CORREOS[0].htmlBody), true);

  // Truncado inteligente del asunto (bandeja Gmail ~100)
  eq("truncar corto intacto", G.truncarAsuntoCorreo_("hola", 100), "hola");
  eq("truncar largo ≤ max", G.truncarAsuntoCorreo_("x".repeat(150), 100).length <= 100, true);
  const largoCon1 = "[Subida] Inspecciones · 12 pendientes, 3 vencidas, 19 atrapadas t2, sc 46.14 · 1º PE Echo Muy Largo Nombre";
  const tr = G.truncarAsuntoCorreo_(largoCon1, 100);
  eq("truncar conserva 1º", /1º PE Echo/.test(tr), true);
  eq("truncar ≤ 100", tr.length <= 100, true);
  eq("truncar tiene ellipsis o cabe", tr.length < largoCon1.length ? /…/.test(tr) : true, true);
  const asu = G.construirAsuntoResumen_({
    totPend: 12, totAtrapadaT2: 19,
    resumen: [{ parque: "PE Echo del Norte Extremadamente Largo", atrapadaT2: 19, medDiasT2: 20, scoreT2: 46.14 }]
  }, 3, "[Subida] ");
  eq("construir asunto ≤ max", asu.length <= (G.CFG.maxAsunto || 100), true);
  eq("construir tiene 1º o sc", /1º |sc /.test(asu), true);
  eq("construir prefijo Subida", asu.indexOf("[Subida]") === 0, true);

  const tsvGs = G.tsvRankingT2_(mHueco.resumen, 14);
  eq("tsv GS cabecera", tsvGs.indexOf("rank\tparque") === 0, true);
  eq("tsv GS Echo", /PE Echo/.test(tsvGs), true);
  eq("correo incluye pre TSV", /<pre[\s\S]*rank\tparque/.test(CORREOS[0].htmlBody), true);
  eq("correo TSV ranking título", /Ranking t2 \(TSV/.test(CORREOS[0].htmlBody), true);

  // Snapshot ranking en PropertiesService + diff en 2º correo
  const snap = G.packSnapshotRankingT2_(mHueco.resumen, 14, "2026-07-01");
  eq("snap tipo", snap.tipo, "tablero-rank-t2-gs");
  eq("snap filas", snap.filas.length >= 1, true);
  eq("guardar snap", G.guardarSnapshotRankingT2_(snap), true);
  eq("leer snap ok", G.leerSnapshotRankingT2_().ok, true);
  const difL = G.diffRankingT2Listas_(
    [{ parque: "PE Echo", atrapadas: 19, score: 46, rank: 1 }],
    [{ parque: "PE Echo", atrapadas: 8, score: 15, rank: 1 }]
  );
  eq("diff listas ok", difL.ok, true);
  eq("diff listas dAtr", difL.dAtr, -11);
  // Segundo envío: debe mencionar cambio de ranking
  CORREOS.length = 0;
  G.enviarResumen();
  eq("2º correo diff ranking", /Cambio del ranking t2/.test(CORREOS[0].htmlBody), true);

  // Doble presión GS
  const dob = G.contarDoblePresion_([
    { parque: "PE Echo", claveParque: G.claveParque_("PE Echo"), standbyMin: 120, causa: { cod: "VIENTO_ALTO" } },
    { parque: "PE Costa", claveParque: G.claveParque_("PE Costa"), standbyMin: 60, causa: { cod: "VIENTO_BAJO" } }
  ], [
    { parque: "PE Echo", atrapadaT2: 4 },
    { parque: "PE Costa", atrapadaT2: 0 }
  ]);
  eq("GS doble n 1", dob.n, 1);
  eq("GS doble Echo", dob.dobles[0].parque, "PE Echo");
  const asuDob = G.construirAsuntoResumen_({
    totPend: 2, totAtrapadaT2: 4, nDoblePresion: 1,
    resumen: [{ parque: "PE Echo", atrapadaT2: 4, medDiasT2: 10, scoreT2: 7 }]
  }, 0, "");
  eq("asunto menciona doble", /doble/.test(asuDob), true);

  // Prefijo [Doble] en correo cuando hay doble presión
  // (requiere filas con viento + atrapadas; el harness de Echo puede no tener obs de viento)
  // Probar vía construirAsunto con nDoble ya set + simular prefijo en lógica unitaria
  const asuPref = G.construirAsuntoResumen_({
    totPend: 5, totAtrapadaT2: 10, nDoblePresion: 2,
    resumen: [{ parque: "X", atrapadaT2: 10, scoreT2: 12 }]
  }, 1, "[Doble] ");
  eq("prefijo Doble en asunto", asuPref.indexOf("[Doble]") === 0, true);
  eq("CFG umbralDoble", G.CFG.umbralDoblePresion >= 1, true);
  eq("CFG umbralEntrada", G.CFG.umbralEntradaMin >= 60, true);

  // KPI jornada en asunto (entrada + contaminadas)
  eq("kpi jorn vacío", G.kpiJornadaAsunto_(null), "");
  eq("kpi jorn ent", G.kpiJornadaAsunto_({
    n: 4, entradaMediana: 83, entradaDeclarada: 281, contaminadas: 1, pctEntrada: 0.7
  }), "ent 1:23, decl 4:41, 1 contam, 70% ent");
  const asuEnt = G.construirAsuntoResumen_({
    totPend: 3, totAtrapadaT2: 0,
    jorn: { n: 2, entradaMediana: 95, entradaDeclarada: 100, contaminadas: 0, pctEntrada: 0.6 }
  }, 0, "[Acceso] ");
  eq("asunto prefijo Acceso", asuEnt.indexOf("[Acceso]") === 0, true);
  eq("asunto menciona ent", /ent 1:35/.test(asuEnt), true);

  // Cobertura Zoomable en asunto
  const asuCob = G.construirAsuntoResumen_({
    totPend: 8, totAtrapadaT2: 0, totWtg: 20, totZoom: 6
  }, 0, "[Cobertura] ");
  eq("prefijo Cobertura", asuCob.indexOf("[Cobertura]") === 0, true);
  eq("asunto % zoom", /30% zoom/.test(asuCob), true);
  eq("CFG umbral cobertura", G.CFG.umbralCoberturaZoom <= 50, true);
  eq("CFG min wtg cobertura", G.CFG.minWtgCobertura >= 5, true);

  // Snapshot nDoble + alerta de subida
  Object.keys(PROPS).forEach(k => { delete PROPS[k]; });
  eq("ndoble sin prev", G.diffNDobleSnapshot_(2, 2).hayPrev, false);
  eq("guardar ndoble", G.guardarSnapshotNDoble_(G.packSnapshotNDoble_(1, "2026-07-01")), true);
  const dN = G.diffNDobleSnapshot_(4, 2);
  eq("ndoble hay prev", dN.hayPrev, true);
  eq("ndoble d +3", dN.d, 3);
  eq("ndoble alerta", dN.alertaSubida, true);
  eq("ndoble estable", G.diffNDobleSnapshot_(1, 2).alertaSubida, false);
  eq("html ndoble alerta", /Alerta/.test(G.htmlDiffNDobleCorreo_(dN)), true);
  eq("CFG umbral subida ndoble", G.CFG.umbralSubidaNDoble >= 2, true);

  // Estimación campaña TSV (paridad tablero)
  const rit = { inicial: 2, regimen: 4, mejor: 5, tasaPerdida: 0.2 };
  const eGs = G.estimarCampana_(20, rit);
  eq("GS estima productivas", eGs && eGs.productivas > 0, true);
  const porGs = G.estimarCampanaPorParques_([
    { parque: "PE A", pend: 8 },
    { parque: "PE B", pend: 3 }
  ], rit);
  eq("GS por parque n", porGs.length, 2);
  const tsvGsC = G.tsvEstimacionCampana_(20, Object.assign({ estimacion: eGs }, rit), [
    { parque: "PE A", pend: 8 }
  ]);
  eq("GS tsv camp cab", tsvGsC.indexOf("ambito\tparque") === 0, true);
  eq("GS tsv camp global", /global\t\t20/.test(tsvGsC), true);
  eq("GS tsv camp parque", /parque\tPE A\t8/.test(tsvGsC), true);

  // Diff ranking doble GS
  eq("score doble gs", G.scoreDoblePresionGs_(10, 240, 0.75), 13);
  const snapD1 = G.packSnapshotRankingDoble_([
    { parque: "PE Echo", atrapadaT2: 4, standbyVientoMin: 120, scoreDoble: 5.5 }
  ], "2026-07-01");
  eq("snap doble tipo", snapD1.tipo, "tablero-rank-doble-gs");
  eq("guardar snap doble", G.guardarSnapshotRankingDoble_(snapD1), true);
  const difD = G.diffRankingDobleListas_(snapD1.filas, [
    { rank: 1, parque: "PE Echo", atrapadas: 6, scoreDoble: 9 }
  ]);
  eq("diff doble ok", difD.ok, true);
  eq("diff doble dSc >0", difD.dSc > 0, true);
  eq("diff doble empeoró", difD.peor && difD.peor.parque, "PE Echo");
  const blkD = G.bloqueDiffRankingDobleCorreo_([
    { parque: "PE Echo", atrapadaT2: 6, standbyVientoMin: 180, scoreDoble: 9 }
  ], "2026-07-10");
  eq("bloque doble hayDiff", blkD.hayDiff, true);
  eq("bloque doble html", /Cambio del ranking doble/.test(blkD.html), true);
}

// Restaurar la hoja original para las pruebas de salida
HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Auditoría de inspecciones", "", "", "", "", ""],
  ["row_id", "Parque", "WTG", "Fecha de Inspección", "Zoomable", "Stand by", "Observaciones"],
  ["a1", "PE Alfa", "1",  dm(40), dm(26), "0:00", ""],
  ["b1", "PE Beta", "1",  dm(20), "",     "4:25", "Niebla sin STOP"],
  ["b2", "PE Beta", "2",  dm(20), "",     "4:25", "Niebla sin STOP"],
  ["b4", "PE Beta", "4",  dm(9),  "",     "3:00", "STANDBY POR RENOVACION GWO"],
  ["TOTAL", "", "", "", "", "", ""],
]);
CORREOS.length = 0;

console.log("— salida —");
G.validarAhora();
eq("hoja _Errores creada", !!HOJAS["_Errores"], true);
eq("encabezado escrito", ESCRITO["_Errores:1,1,1,4"][0][0], "Fila");
eq("formato condicional aplicado", ESCRITO["_Errores:reglas"], 3);

// Resumen con columnas t2
{
  HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
    ["Parque", "WTG", "Fecha de Inspección", "Worker", "Zoomable", "Stand by"],
    ["PE Echo", "1", dm(20), "sí", dm(5), "0:00"],
    ["PE Echo", "2", dm(19), "sí", "", "0:00"],
    ["PE Echo", "3", dm(18), "sí", "", "0:00"],
  ]);
  ESCRITO = {};
  G.construirResumen();
  const hojaR = Object.keys(ESCRITO).find(k => k.includes("1,1,") && Array.isArray(ESCRITO[k]) && ESCRITO[k][0] && /Resumen/.test(String(ESCRITO[k][0][0])));
  eq("resumen escrito", !!hojaR, true);
  if (hojaR) {
    const rows = ESCRITO[hojaR];
    const cab = rows.find(r => r[0] === "Parque");
    eq("cabecera Atrap. t2", cab && cab.indexOf("Atrap. t2") >= 0, true);
    eq("cabecera Score t2", cab && cab.indexOf("Score t2") >= 0, true);
    const prio = rows.find(r => r[0] === "Prioridad de subida (t2)");
    eq("bloque prioridad subida", !!prio, true);
  }
}

// Restaurar planilla con GWO (planificable) para el correo final de salida.
HOJAS["Detalle WTG"] = hojaFalsa("Detalle WTG", [
  ["Auditoría de inspecciones", "", "", "", "", ""],
  ["row_id", "Parque", "WTG", "Fecha de Inspección", "Zoomable", "Stand by", "Observaciones"],
  ["a1", "PE Alfa", "1",  dm(40), dm(26), "0:00", ""],
  ["b1", "PE Beta", "1",  dm(20), "",     "4:25", "Niebla sin STOP"],
  ["b2", "PE Beta", "2",  dm(20), "",     "4:25", "Niebla sin STOP"],
  ["b4", "PE Beta", "4",  dm(9),  "",     "3:00", "STANDBY POR RENOVACION GWO"],
  ["TOTAL", "", "", "", "", "", ""],
]);
CORREOS.length = 0;

G.construirResumen();
eq("hoja _Resumen creada", !!HOJAS["_Resumen"], true);

G.enviarResumen();
eq("un correo enviado", CORREOS.length, 1);
eq("destinatario por defecto", CORREOS[0].to, "prueba@ejemplo.com");
eq("asunto con pendientes", /pendientes/.test(CORREOS[0].subject), true);
eq("cuerpo menciona lo planificable", /agendan/.test(CORREOS[0].htmlBody), true);

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
process.exit(fail ? 1 : 0);
