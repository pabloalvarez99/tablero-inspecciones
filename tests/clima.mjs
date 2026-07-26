/* Comprueba que las URL que construye el tablero devuelven la forma que el
   código espera. Sin esto, el módulo de clima es una afirmación sin evidencia. */

const u = { viento: 10, rafaga: 12, lluvia: 0.3, vis: 3000 };
let ok = 0, fail = 0;
const eq = (n, real, esp) => {
  const a = JSON.stringify(real), b = JSON.stringify(esp);
  if (a === b) { ok++; console.log(`  ok   ${n}`); }
  else { fail++; console.log(`  FALLA ${n}\n        esperado ${b}\n        real     ${a}`); }
};
const yes = (n, v) => eq(n, !!v, true);

console.log("— geocodificación —");
const gUrl = "https://geocoding-api.open-meteo.com/v1/search?count=6&language=es&name="
           + encodeURIComponent("Olavarria");
const gr = await fetch(gUrl);
eq("HTTP 200", gr.status, 200);
const gj = await gr.json();
yes("trae resultados", Array.isArray(gj.results) && gj.results.length);
const p = gj.results[0];
console.log(`    ${p.name} · ${p.admin1} · ${p.country_code} · ${p.latitude}, ${p.longitude}`);
yes("tiene name", typeof p.name === "string");
yes("tiene latitude numérica", typeof p.latitude === "number");
yes("tiene longitude numérica", typeof p.longitude === "number");
yes("tiene admin1", "admin1" in p);
yes("tiene country_code", "country_code" in p);

console.log("— pronóstico —");
const lat = p.latitude, lon = p.longitude;
const fUrl = "https://api.open-meteo.com/v1/forecast"
  + `?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`
  + "&hourly=wind_speed_10m,wind_gusts_10m,precipitation,visibility"
  + "&wind_speed_unit=ms&forecast_days=7&timezone=auto";
const fr = await fetch(fUrl);
eq("HTTP 200", fr.status, 200);
const fj = await fr.json();
const H = fj.hourly || {};
yes("trae hourly.time", Array.isArray(H.time) && H.time.length > 0);
yes("trae wind_speed_10m", Array.isArray(H.wind_speed_10m));
yes("trae wind_gusts_10m", Array.isArray(H.wind_gusts_10m));
yes("trae precipitation", Array.isArray(H.precipitation));
yes("trae visibility", Array.isArray(H.visibility));
eq("7 días de horas", H.time.length, 24 * 7);
eq("formato de hora ISO local", /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(H.time[0]), true);
eq("unidad de viento en m/s", fj.hourly_units.wind_speed_10m, "m/s");
console.log(`    zona ${fj.timezone} · desde ${H.time[0]} hasta ${H.time[H.time.length-1]}`);

console.log("— agregación por día, misma lógica que el tablero —");
const porDia = new Map();
H.time.forEach((t, i) => {
  const hora = +t.slice(11, 13);
  if (hora < 7 || hora > 18) return;
  const dia = t.slice(0, 10);
  if (!porDia.has(dia)) porDia.set(dia, { viento: 0, rafaga: 0, lluvia: 0, vis: Infinity, n: 0 });
  const d = porDia.get(dia);
  d.viento = Math.max(d.viento, H.wind_speed_10m?.[i] ?? 0);
  d.rafaga = Math.max(d.rafaga, H.wind_gusts_10m?.[i] ?? 0);
  d.lluvia += H.precipitation?.[i] ?? 0;
  const v = H.visibility?.[i];
  if (v != null) d.vis = Math.min(d.vis, v);
  d.n++;
});
eq("siete días agregados", porDia.size, 7);
eq("doce horas por día (07 a 18)", [...porDia.values()].every(d => d.n === 12), true);

const filas = [...porDia.entries()].map(([dia, d]) => {
  const fallas = [];
  if (d.viento > u.viento) fallas.push(`viento ${d.viento.toFixed(1)}`);
  if (d.rafaga > u.rafaga) fallas.push(`ráfaga ${d.rafaga.toFixed(1)}`);
  if (d.lluvia > u.lluvia) fallas.push(`lluvia ${d.lluvia.toFixed(1)}`);
  if (d.vis !== Infinity && d.vis < u.vis) fallas.push(`visibilidad ${Math.round(d.vis)}`);
  const cerca = !fallas.length && (d.viento > u.viento * 0.85 || d.rafaga > u.rafaga * 0.85);
  return { dia, viento: d.viento, rafaga: d.rafaga,
           estado: fallas.length ? "a" : (cerca ? "c" : "o"), limita: fallas.join(" · ") };
});
console.log("");
for (const f of filas) {
  const sem = { o: "verde ", c: "ambar ", a: "ROJO  " }[f.estado];
  console.log(`    ${f.dia}  ${sem}  viento ${f.viento.toFixed(1).padStart(5)} m/s  ` +
              `rafaga ${f.rafaga.toFixed(1).padStart(5)} m/s  ${f.limita}`);
}
console.log("");
eq("todos los días tienen semáforo", filas.every(f => "oca".includes(f.estado)), true);
eq("viento en rango plausible", filas.every(f => f.viento >= 0 && f.viento < 60), true);
eq("ráfaga nunca menor que viento", filas.every(f => f.rafaga >= f.viento - 0.01), true);

console.log(`\n${ok} pruebas ok, ${fail} fallas`);
// process.exit() cortaría las conexiones keep-alive que deja fetch y Node
// aborta con una aserción de libuv. Marcar el código deja que drene solo.
process.exitCode = fail ? 1 : 0;
