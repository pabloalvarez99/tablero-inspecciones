/**
 * Pruebas de la lógica pura del mapa 3D (resumen por parque, color).
 * Extrae funciones del HTML sin levantar Google Maps ni WebGL.
 */
import fs from "node:fs";

const HTML = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/mapa-3d.html", "utf8");
const m = HTML.match(/<script>([\s\S]*)<\/script>/);
if (!m) { console.error("no se encontró el <script> en mapa-3d.html"); process.exit(1); }

// Solo el tramo de helpers de datos: hasta el puente de APIs.
const bloque = m[1];
const start = bloque.indexOf("const centroDe =");
const end = bloque.indexOf("/* ── Puente hacia las APIs");
if (start < 0 || end < 0) {
  console.error("no se localizaron las funciones de resumen de parque");
  process.exit(1);
}
let src = bloque.slice(start, end);
src += `
globalThis.__M = { centroDe, resumenParque, colorEstado, COLOR_HEX, CHILE_BOUNDS };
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
  eq("peor espera 18", r.maxDias, 18);
  eq("centro entre turbinas", Math.abs(r.lat - (-37.51)) < 0.01, true);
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

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
process.exit(fail ? 1 : 0);
