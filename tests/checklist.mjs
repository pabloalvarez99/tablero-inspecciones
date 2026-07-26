/**
 * Pruebas de la huella del checklist pre-vuelo (hash FNV + canon).
 * Extrae las funciones puras del HTML sin DOM real de checkboxes:
 * se reimplementa la lógica de fnv1a/canon con los mismos algoritmos
 * y se verifica estabilidad + sensibilidad a cambios.
 */
import fs from "node:fs";

const HTML = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/checklist-prevuelo.html", "utf8");
let ok = 0, fail = 0;
const eq = (n, real, esp) => {
  const a = JSON.stringify(real), b = JSON.stringify(esp);
  if (a === b) { ok++; console.log(`  ok   ${n}`); }
  else { fail++; console.log(`  FALLA ${n}\n        esperado ${b}\n        real     ${a}`); }
};

// Extraer fnv1a + compararHuella
const m = HTML.match(/function fnv1a\(str\) \{[\s\S]*?return \(h >>> 0\)\.toString\(16\)\.padStart\(8, "0"\);\n\}/);
const m2 = HTML.match(/function compararHuella\(a, b\) \{[\s\S]*?return \{ ok: x === y, motivo: x === y \? "coincide" : "no coincide" \};\n\}/);
if (!m) {
  console.error("no se encontró fnv1a en checklist-prevuelo.html");
  process.exit(1);
}
const fnv1a = new Function(m[0] + "; return fnv1a;")();
const compararHuella = m2
  ? new Function(m2[0] + "; return compararHuella;")()
  : null;

console.log("checklist-prevuelo helpers\n");
console.log("— fnv1a —");
eq("estable", fnv1a("v1|p=alfa|f=2026-07-26|c=c-0-0=1"), fnv1a("v1|p=alfa|f=2026-07-26|c=c-0-0=1"));
eq("cambia con casilla", fnv1a("v1|c=c-0-0=1") === fnv1a("v1|c=c-0-0=0"), false);
eq("cambia con parque", fnv1a("v1|p=a") === fnv1a("v1|p=b"), false);
eq("8 hex", /^[0-9a-f]{8}$/.test(fnv1a("demo")), true);
eq("vacío definido", fnv1a("").length, 8);

console.log("— comparar huella —");
if (compararHuella) {
  const h = fnv1a("demo");
  eq("coincide exacta", compararHuella(h, h).ok, true);
  eq("coincide mayúsculas", compararHuella(h.toUpperCase(), h).ok, true);
  eq("no coincide", compararHuella(h, "00000000").ok, false);
  eq("formato corto", compararHuella("abc", h).motivo, "formato (se esperan 8 hex)");
  eq("falta", compararHuella("", h).motivo, "falta huella");
} else {
  eq("compararHuella presente", false, true);
}

console.log("— presencia en HTML —");
eq("canvas huella", /id="huellaCanvas"/.test(HTML), true);
eq("texto huella", /id="huellaTxt"/.test(HTML), true);
eq("función dibujarHuella", /function dibujarHuella/.test(HTML), true);
eq("función canonChecklist", /function canonChecklist/.test(HTML), true);
eq("huella en PNG", /Huella:/.test(HTML), true);
eq("botón verificar", /id="btnVerificarHuella"/.test(HTML), true);
eq("input pegar", /id="huellaPegar"/.test(HTML), true);

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
process.exit(fail ? 1 : 0);
