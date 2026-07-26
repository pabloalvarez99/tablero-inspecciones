/**
 * Corre las cuatro suites y devuelve un resumen.
 *
 *   node tests/todas.mjs
 *
 * `xlsx` y `clima` necesitan Chrome y conexión; las otras dos son puras.
 */
import { spawnSync } from "node:child_process";

const SUITES = [
  { id: "tablero",     que: "lógica del tablero",              red: false },
  { id: "apps-script", que: "validador de Google Sheets",      red: false },
  { id: "mapa",        que: "resumen por parque (vista país)", red: false },
  { id: "checklist",   que: "huella pre-vuelo",                red: false },
  { id: "xlsx",        que: "lector de .xlsx en Chrome real",  red: true },
  { id: "clima",       que: "integración con Open-Meteo",      red: true }
];

let totalOk = 0, totalFallas = 0, rotas = 0;
const filas = [];

for (const s of SUITES) {
  const r = spawnSync(process.execPath, [`tests/${s.id}.mjs`], {
    encoding: "utf8", maxBuffer: 40e6
  });
  const salida = (r.stdout || "") + (r.stderr || "");
  const m = salida.match(/(\d+) pruebas ok, (\d+) fallas/);

  if (!m) {
    rotas++;
    filas.push([s.id, s.que, "no completó", ""]);
    const pista = salida.split("\n").filter(l => l.trim()).slice(-3).join(" · ");
    filas.push(["", "", "", pista.slice(0, 120)]);
    continue;
  }
  const ok = +m[1], fallas = +m[2];
  totalOk += ok; totalFallas += fallas;
  filas.push([s.id, s.que, `${ok} ok`, fallas ? `${fallas} fallas` : ""]);

  if (fallas) {
    for (const l of salida.split("\n")) {
      if (/FALLA/.test(l)) filas.push(["", "", "", l.trim().slice(0, 110)]);
    }
  }
}

const anchos = [0, 1, 2, 3].map(i => Math.max(...filas.map(f => (f[i] || "").length)));
for (const f of filas) {
  console.log(f.map((c, i) => (c || "").padEnd(anchos[i])).join("  ").trimEnd());
}

console.log("");
console.log(`${totalOk} pruebas ok, ${totalFallas} fallas` +
            (rotas ? `, ${rotas} suite(s) sin completar` : ""));
process.exitCode = (totalFallas || rotas) ? 1 : 0;
