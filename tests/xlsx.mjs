/* Genera un .xlsx real y lo pasa por el lector del tablero DENTRO DE CHROME,
   que es donde va a correr de verdad: DOMParser y DecompressionStream reales.
   Node no tiene DOMParser, así que probarlo ahí sería probar otra cosa. */
import fs from "node:fs";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";

const TMP = process.env.TEMP;
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

/* ── Constructor mínimo de ZIP ─────────────────────────── */
function crc32(buf) {
  let c, t = crc32.t;
  if (!t) {
    t = crc32.t = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
  }
  let x = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) x = t[(x ^ buf[i]) & 0xFF] ^ (x >>> 8);
  return (x ^ 0xFFFFFFFF) >>> 0;
}

function zip(entradas) {
  const loc = [], cen = [];
  let off = 0;
  for (const [nombre, texto] of entradas) {
    const datos = Buffer.from(texto, "utf8");
    const comp = zlib.deflateRawSync(datos);
    const nom = Buffer.from(nombre, "utf8");
    const crc = crc32(datos);

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(8, 8); lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(datos.length, 22);
    lh.writeUInt16LE(nom.length, 26);
    loc.push(lh, nom, comp);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(8, 10); ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(datos.length, 24);
    ch.writeUInt16LE(nom.length, 28); ch.writeUInt32LE(off, 42);
    cen.push(ch, nom);
    off += lh.length + nom.length + comp.length;
  }
  const cuerpo = Buffer.concat(loc), dir = Buffer.concat(cen);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entradas.length, 8); eocd.writeUInt16LE(entradas.length, 10);
  eocd.writeUInt32LE(dir.length, 12); eocd.writeUInt32LE(cuerpo.length, 16);
  return Buffer.concat([cuerpo, dir, eocd]);
}

/* ── Libro de prueba: dos hojas, fechas como serial, cadenas compartidas,
      celdas ausentes, inlineStr y una fila de resumen intrusa ── */
const strs = ["Parque", "WTG", "Fecha de Inspección", "Zoomable", "Observaciones",
              "PE Alfa", "PE Beta", "Niebla sin STOP", "TOTAL"];
const S = i => `t="s"><v>${i}</v>`;

const files = [
  ["[Content_Types].xml", `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>`],
  ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
 xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="Detalle WTG" sheetId="1" r:id="rId1"/><sheet name="PE Beta" sheetId="2" r:id="rId2"/></sheets></workbook>`],
  ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
</Relationships>`],
  ["xl/sharedStrings.xml", `<?xml version="1.0" encoding="UTF-8"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strs.length}" uniqueCount="${strs.length}">
${strs.map(s => `<si><t>${s}</t></si>`).join("")}</sst>`],
  // numFmtId 14 = fecha corta; el estilo 1 la aplica
  ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>`],
  ["xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>
<row r="1"><c r="A1" ${S(0)}</c><c r="B1" ${S(1)}</c><c r="C1" ${S(2)}</c><c r="D1" ${S(3)}</c><c r="E1" ${S(4)}</c></row>
<row r="2"><c r="A2" ${S(5)}</c><c r="B2"><v>1</v></c><c r="C2" s="1"><v>46181</v></c><c r="D2" s="1"><v>46219</v></c></row>
<row r="3"><c r="A3" ${S(5)}</c><c r="B3"><v>2</v></c><c r="C3" s="1"><v>46182</v></c><c r="D3" s="1"><v>46219</v></c></row>
<row r="4"><c r="A4" ${S(5)}</c><c r="B4"><v>3</v></c><c r="C4" s="1"><v>46183</v></c><c r="E4" ${S(7)}</c></row>
<row r="6"><c r="A6" ${S(8)}</c></row>
</sheetData></worksheet>`],
  ["xl/worksheets/sheet2.xml", `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>
<row r="1"><c r="A1" ${S(0)}</c><c r="B1" ${S(1)}</c><c r="C1" ${S(2)}</c></row>
<row r="2"><c r="A2" ${S(6)}</c><c r="B2" t="inlineStr"><is><t>WTG 07</t></is></c><c r="C2" s="1"><v>46205</v></c></row>
</sheetData></worksheet>`],
];

const buf = zip(files);
fs.writeFileSync(TMP + "/prueba.xlsx", buf);
console.log(`xlsx generado: ${buf.length} bytes`);

/* ── Página de prueba con el código real del tablero ────── */
const HTML = fs.readFileSync("C:/Users/Administrator/Desktop/tablero-iner/tablero.html", "utf8");
const codigo = HTML.match(/<script>([\s\S]*)<\/script>/)[1];
// Solo la parte que no necesita DOM: hasta la sección 8 (render).
const soloLogica = codigo.slice(0, codigo.indexOf("/* ═══════════════════════════════════════════════════════════════════\n   8. RENDER"));

const pagina = `<!doctype html><meta charset="utf-8"><title>t</title><pre id="out">corriendo</pre>
<script>
${soloLogica}
</script>
<script>
const B64 = "${buf.toString("base64")}";
const L = [];
let ok = 0, fail = 0;
const eq = (n, r, e) => {
  const a = JSON.stringify(r), b = JSON.stringify(e);
  if (a === b) { ok++; L.push("  ok   " + n); }
  else { fail++; L.push("  FALLA " + n + "\\n        esperado " + b + "\\n        real     " + a); }
};
(async () => {
  try {
    L.push("— utilidades —");
    eq("A → 0", colDeRef("A1"), 0);
    eq("B → 1", colDeRef("B2"), 1);
    eq("Z → 25", colDeRef("Z9"), 25);
    eq("AA → 26", colDeRef("AA1"), 26);
    eq("AB → 27", colDeRef("AB100"), 27);
    eq("serial 46181", serialAFecha(46181), "08/06/2026");
    eq("serial 46219", serialAFecha(46219), "16/07/2026");

    L.push("— apertura del ZIP —");
    const bin = Uint8Array.from(atob(B64), c => c.charCodeAt(0));
    const files = await abrirZip(bin.buffer);
    eq("trae workbook.xml", files.has("xl/workbook.xml"), true);
    eq("trae sharedStrings", files.has("xl/sharedStrings.xml"), true);
    eq("trae styles", files.has("xl/styles.xml"), true);
    eq("trae las dos hojas",
       files.has("xl/worksheets/sheet1.xml") && files.has("xl/worksheets/sheet2.xml"), true);
    eq("descomprime a XML legible",
       new TextDecoder().decode(files.get("xl/workbook.xml")).includes("Detalle WTG"), true);

    L.push("— lectura del libro —");
    const hojas = await leerXlsx(bin.buffer);
    eq("dos hojas con datos", hojas.length, 2);
    eq("nombre real de la primera", hojas[0].nombre, "Detalle WTG");
    eq("nombre real de la segunda", hojas[1].nombre, "PE Beta");
    eq("cinco filas útiles", hojas[0].filas.length, 5);
    eq("encabezado desde sharedStrings", hojas[0].filas[0].slice(0, 4),
       ["Parque", "WTG", "Fecha de Inspección", "Zoomable"]);
    eq("fecha convertida, no serial", hojas[0].filas[1][2], "08/06/2026");
    eq("zoomable convertida", hojas[0].filas[1][3], "16/07/2026");
    eq("numérico sin formato de fecha queda crudo", hojas[0].filas[1][1], "1");
    eq("celda ausente rellenada", hojas[0].filas[3][3], "");
    eq("observación leída", hojas[0].filas[3][4], "Niebla sin STOP");
    eq("fila de resumen conservada", hojas[0].filas[4][0], "TOTAL");
    eq("inlineStr leída", hojas[1].filas[1][1], "WTG 07");

    L.push("— el resultado entra al pipeline del tablero —");
    const tsv = hojas[0].filas.map(f => {
      const r = f.slice(); while (r.length < hojas[0].ancho) r.push("");
      return r.join("\\t");
    }).join("\\n");
    const g = parseDelimited(tsv, "\\t");
    const map = autoMap(g[0]);
    eq("mapea parque", map.parque, 0);
    eq("mapea turbina", map.wtg, 1);
    eq("mapea fecha", map.fecha, 2);
    eq("mapea zoomable", map.zoomable, 3);
    const opt = { dayFirst: true, sla: 14, warn: 4, excluirResumen: true, standbyDia: true };
    const b = construir(g.slice(1), g[0], map, opt);
    const m = metricas(b.filas, opt);
    const errs = validar(b.filas, b.excluidas, b.ambiguas, opt);
    eq("tres turbinas, sin contar el TOTAL", m.totWtg, 3);
    eq("dos ya en plataforma", m.totZoom, 2);
    eq("una pendiente", m.totPend, 1);
    eq("detecta la fila de resumen", errs.filter(e => e.cod === "FILA_RESUMEN").length, 1);
    eq("clasifica la niebla", b.filas[2].causa.cod, "NIEBLA");
  } catch (e) {
    fail++; L.push("EXCEPCIÓN: " + (e && e.stack || e));
  }
  L.push("");
  L.push(ok + " pruebas ok, " + fail + " fallas");
  document.getElementById("out").textContent = L.join("\\n");
})();
</script>`;

fs.writeFileSync(TMP + "/prueba-xlsx.html", pagina, "utf8");

const dom = execFileSync(CHROME, [
  "--headless", "--disable-gpu", "--virtual-time-budget=8000", "--dump-dom",
  "file:///" + (TMP + "/prueba-xlsx.html").replace(/\\/g, "/")
], { encoding: "utf8", maxBuffer: 40e6, stdio: ["ignore", "pipe", "ignore"] });

const m = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
const salida = m ? m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : "(sin salida)";
console.log(salida);
process.exit(/0 fallas/.test(salida) ? 0 : 1);
