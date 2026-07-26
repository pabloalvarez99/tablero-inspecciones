/**
 * Viento a altura de buje.
 *
 * Dos fuentes, en este orden:
 *
 *  1. Xweather (Vaisala) si hay credenciales. Modelo comercial, resolución
 *     temporal más fina y ráfaga a altura, que es justo lo que Open-Meteo no
 *     publica. Las credenciales NUNCA salen de esta función.
 *  2. Open-Meteo si no, o si la primera falla. Gratis, sin clave, y entrega
 *     viento a 80, 100, 120 y 180 m.
 *
 * Por qué importa la altura: el umbral de vuelo se decide por el viento que
 * encuentra la pala, no por el de superficie. En el mismo punto y hora se han
 * medido 8,0 m/s a 10 m contra 9,06 a 100 m — con el límite en 10, uno pasa
 * holgado y el otro está al borde.
 */

const HORA_INI = 7, HORA_FIN = 18;      // ventana operativa

const num = (v, min, max) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

/** Xweather · devuelve null si no hay credenciales o si la respuesta no sirve. */
async function xweather(lat, lon, dias) {
  const id = process.env.XWEATHER_CLIENT_ID;
  const secreto = process.env.XWEATHER_CLIENT_SECRET;
  if (!id || !secreto) return null;

  const qs = new URLSearchParams({
    format: "json", filter: "1hr", limit: String(dias * 24),
    fields: "periods.timestamp,periods.dateTimeISO,periods.windSpeedKPH,"
          + "periods.windGustKPH,periods.windDirDEG,periods.precipMM,periods.visibilityKM",
    client_id: id, client_secret: secreto
  });

  const url = `https://data.api.xweather.com/forecasts/${lat},${lon}?${qs}`;
  const ctl = new AbortController();
  const reloj = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    if (!j.success || !j.response || !j.response[0]) return null;

    const per = j.response[0].periods || [];
    const horas = per.map(p => ({
      t: p.dateTimeISO,
      // A altura de buje mediante el perfil logarítmico; ver perfilBuje().
      viento: perfilBuje((p.windSpeedKPH || 0) / 3.6),
      viento10: (p.windSpeedKPH || 0) / 3.6,
      rafaga: (p.windGustKPH || 0) / 3.6,
      dir: p.windDirDEG,
      lluvia: p.precipMM || 0,
      vis: p.visibilityKM != null ? p.visibilityKM * 1000 : null
    }));
    return { fuente: "Xweather (Vaisala)", altura: 100, horas };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}

/**
 * Perfil logarítmico de viento. Xweather entrega superficie; el buje está a
 * ~100 m. Con rugosidad de 0,03 m —terreno abierto, que es donde van los
 * parques— el factor sale de ln(100/z0) / ln(10/z0).
 */
function perfilBuje(v10, z0) {
  const z = z0 || 0.03;
  return v10 * (Math.log(100 / z) / Math.log(10 / z));
}

/** Open-Meteo · gratis y con viento a altura real, no extrapolado. */
async function openMeteo(lat, lon, dias) {
  const qs = new URLSearchParams({
    latitude: lat.toFixed(4), longitude: lon.toFixed(4),
    // wind_gusts_100m NO existe: pedirlo hace que la consulta entera dé 400.
    hourly: "wind_speed_10m,wind_speed_100m,wind_gusts_10m,wind_direction_100m,precipitation,visibility",
    wind_speed_unit: "ms", forecast_days: String(dias), timezone: "auto"
  });
  const r = await fetch("https://api.open-meteo.com/v1/forecast?" + qs);
  if (!r.ok) throw new Error("Open-Meteo respondió " + r.status);
  const j = await r.json();
  const H = j.hourly || {};

  const horas = (H.time || []).map((t, i) => ({
    t,
    viento: H.wind_speed_100m ? H.wind_speed_100m[i] : H.wind_speed_10m[i],
    viento10: H.wind_speed_10m[i],
    // La ráfaga solo se publica a superficie: es la única que hay.
    rafaga: H.wind_gusts_10m ? H.wind_gusts_10m[i] : null,
    dir: H.wind_direction_100m ? H.wind_direction_100m[i] : null,
    lluvia: H.precipitation ? H.precipitation[i] : 0,
    vis: H.visibility ? H.visibility[i] : null
  }));
  return { fuente: "Open-Meteo", altura: 100, horas, zona: j.timezone };
}

/** Agrupa por día contando horas volables dentro de la ventana operativa. */
function porDia(horas, u) {
  const dias = new Map();
  for (const h of horas) {
    const hh = +String(h.t).slice(11, 13);
    if (hh < HORA_INI || hh > HORA_FIN) continue;
    const d = String(h.t).slice(0, 10);
    if (!dias.has(d)) dias.set(d, []);

    const motivos = [];
    if (h.viento > u.viento) motivos.push("viento");
    if (h.rafaga != null && h.rafaga > u.rafaga) motivos.push("ráfaga");
    if (h.lluvia > u.lluvia) motivos.push("lluvia");
    if (h.vis != null && h.vis < u.vis) motivos.push("visibilidad");
    dias.get(d).push({ hora: hh, ...h, ok: !motivos.length, motivos });
  }

  return [...dias.entries()].map(([fecha, hs]) => {
    hs.sort((a, b) => a.hora - b.hora);
    const vol = hs.filter(x => x.ok).length;

    // Franja contigua más larga: es lo que se puede planificar de verdad.
    let mejor = null, ini = null;
    for (let i = 0; i <= hs.length; i++) {
      if (i < hs.length && hs[i].ok) { if (ini == null) ini = i; continue; }
      if (ini != null) {
        const largo = i - ini;
        if (!mejor || largo > mejor.largo) {
          mejor = { largo, desde: hs[ini].hora, hasta: hs[i - 1].hora + 1 };
        }
        ini = null;
      }
    }

    const cuenta = {};
    hs.filter(x => !x.ok).forEach(x => x.motivos.forEach(m => { cuenta[m] = (cuenta[m] || 0) + 1; }));

    return {
      fecha, volables: vol, total: hs.length, mejor,
      limita: Object.entries(cuenta).sort((a, b) => b[1] - a[1])
        .map(([m, n]) => `${m} ${n}h`).join(" · "),
      vientoMax: Math.max(...hs.map(x => x.viento || 0)),
      viento10Max: Math.max(...hs.map(x => x.viento10 || 0)),
      estado: vol >= 8 ? "o" : vol >= 4 ? "c" : "a"
    };
  });
}

export default async function handler(req, res) {
  const lat = num(req.query.lat, -90, 90);
  const lon = num(req.query.lon, -180, 180);
  if (lat == null || lon == null) {
    return res.status(400).json({ error: "Coordenadas inválidas." });
  }
  const dias = Math.min(14, Math.max(1, parseInt(req.query.dias, 10) || 7));
  const u = {
    viento: num(req.query.viento, 1, 40) || 10,
    rafaga: num(req.query.rafaga, 1, 60) || 12,
    lluvia: num(req.query.lluvia, 0, 50) || 0.3,
    vis: num(req.query.vis, 0, 50000) || 3000
  };

  try {
    const datos = (await xweather(lat, lon, dias)) || (await openMeteo(lat, lon, dias));
    res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
    return res.status(200).json({
      fuente: datos.fuente,
      altura: datos.altura,
      ventana: `${HORA_INI}:00-${HORA_FIN}:00`,
      umbral: u,
      dias: porDia(datos.horas, u).slice(0, dias)
    });
  } catch (e) {
    return res.status(502).json({ error: "No se pudo obtener el pronóstico: " + e.message });
  }
}
