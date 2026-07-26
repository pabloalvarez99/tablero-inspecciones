/**
 * Turbinas públicas de OpenStreetMap, servidas desde el servidor.
 *
 * Por qué no se consulta directo desde el navegador:
 *
 *  1. La política de uso de Overpass pide un User-Agent descriptivo que
 *     identifique la aplicación. Un navegador no puede fijarlo — lo bloquea
 *     la especificación — y varias instancias devuelven 406 por eso.
 *  2. Cada instancia nueva que se quiera probar obliga a tocar la CSP.
 *  3. Sin caché, cada clic vuelve a pedir lo mismo. Las posiciones de las
 *     turbinas no cambian de un día para otro.
 *
 * Desde aquí se resuelve lo tres: cabecera correcta, cascada de instancias
 * sin tocar la CSP, y caché en el borde.
 */

/* Dos oleadas de dos. En paralelo dentro de cada oleada porque probarlas en
   serie da 56 s de peor caso, que ningún usuario espera; y en oleadas en vez
   de las cuatro a la vez porque son servidores públicos y gratuitos, y no
   corresponde gastarles cuota a todos por cada consulta.

   Peor caso: 24 s. Caso típico: la primera responde en 2-3 s. */
const OLEADAS = [
  ["https://overpass-api.de/api/interpreter",
   "https://overpass.kumi.systems/api/interpreter"],
  ["https://overpass.private.coffee/api/interpreter",
   "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
];

const POR_INSTANCIA_MS = 12000;

const AGENTE = "Barlovento/1.0 (auditoria de campanas de inspeccion eolica; contacto via el sitio)";

/** Limita el daño de un bucle accidental en el cliente. */
const VISITAS = new Map();
function permitido(ip) {
  const ahora = Date.now();
  const reg = VISITAS.get(ip) || { desde: ahora, n: 0 };
  if (ahora - reg.desde > 60000) { reg.desde = ahora; reg.n = 0; }
  reg.n++;
  VISITAS.set(ip, reg);
  if (VISITAS.size > 5000) VISITAS.clear();
  return reg.n <= 20;
}

const num = (v, min, max) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
};

/** Generadores eólicos en un bbox. Se piden nodos, vías y relaciones: en OSM
    una turbina puede estar mapeada de las tres formas. */
function consulta(s, w, n, e) {
  return `[out:json][timeout:25];`
       + `nwr["generator:source"="wind"](${s},${w},${n},${e});`
       + `out center tags;`;
}

export default async function handler(req, res) {
  const ip = (req.headers["x-forwarded-for"] || "desconocida").split(",")[0].trim();
  if (!permitido(ip)) {
    return res.status(429).json({ error: "Demasiadas consultas. Espera un minuto." });
  }

  const s = num(req.query.s, -90, 90), n = num(req.query.n, -90, 90);
  const w = num(req.query.w, -180, 180), e = num(req.query.e, -180, 180);
  if (s == null || n == null || w == null || e == null || s >= n || w >= e) {
    return res.status(400).json({ error: "Faltan o son inválidos los límites s, w, n, e." });
  }
  // Un bbox enorme tumba cualquier instancia y tarda minutos.
  if ((n - s) * (e - w) > 400) {
    return res.status(400).json({ error: "El área pedida es demasiado grande." });
  }

  const cuerpo = "data=" + encodeURIComponent(consulta(s, w, n, e));
  const fallos = [];

  /** Consulta una instancia. Rechaza con un mensaje legible si no sirve. */
  async function intentar(url) {
    const ctl = new AbortController();
    const reloj = setTimeout(() => ctl.abort(), POR_INSTANCIA_MS);
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": AGENTE,
          "Accept": "application/json"
        },
        body: cuerpo,
        signal: ctl.signal
      });
      if (!r.ok) throw new Error("HTTP " + r.status);

      const j = await r.json().catch(() => null);
      if (!j || !Array.isArray(j.elements)) throw new Error("respuesta ilegible");

      const puntos = j.elements.map(el => {
        const lat = el.lat != null ? el.lat : (el.center && el.center.lat);
        const lon = el.lon != null ? el.lon : (el.center && el.center.lon);
        if (lat == null || lon == null) return null;
        const t = el.tags || {};
        return {
          id: el.type + "/" + el.id,
          lat, lon,
          nombre: t.name || t.ref || "",
          potencia: t["generator:output:electricity"] || "",
          operador: t.operator || ""
        };
      }).filter(Boolean);

      return { n: puntos.length, fuente: host(url), puntos };
    } catch (err) {
      const causa = err.name === "AbortError" ? "sin respuesta" : err.message;
      fallos.push(host(url) + ": " + causa);
      throw err;
    } finally {
      clearTimeout(reloj);
    }
  }

  for (const oleada of OLEADAS) {
    try {
      // La primera que responda gana; las demás quedan descartadas.
      const dato = await Promise.any(oleada.map(intentar));
      // Las turbinas no se mueven: una hora de caché evita repetir la consulta.
      res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
      return res.status(200).json(dato);
    } catch (e) {
      // AggregateError: las dos de esta oleada fallaron. Se pasa a la siguiente.
    }
  }

  // Ninguna respondió. Se devuelve el detalle para poder decir por qué.
  res.setHeader("Cache-Control", "no-store");
  return res.status(503).json({
    error: "Ninguna instancia de OpenStreetMap respondió.",
    intentos: fallos
  });
}

function host(u) { try { return new URL(u).host; } catch (e) { return u; } }
