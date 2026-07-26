/**
 * Puente hacia las APIs de servicio web de Google Maps.
 *
 * Existe por una razón concreta: esas APIs rechazan las claves restringidas
 * por referente, así que la única forma de usarlas sin exponer una clave sin
 * restricción es llamarlas desde el servidor. La clave vive en una variable
 * de entorno de Vercel y nunca llega al navegador.
 *
 * Variable requerida: GOOGLE_MAPS_SERVER_KEY
 */

const RUTAS = {
  elevacion: {
    url: "https://maps.googleapis.com/maps/api/elevation/json",
    params: ["locations", "path", "samples"]
  },
  geocodificar: {
    url: "https://maps.googleapis.com/maps/api/geocode/json",
    params: ["address", "latlng", "language", "region", "components"]
  },
  calidadAire: {
    url: "https://airquality.googleapis.com/v1/currentConditions:lookup",
    metodo: "POST"
  },
  ruta: {
    url: "https://routes.googleapis.com/directions/v2:computeRoutes",
    metodo: "POST",
    cabeceras: { "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline" }
  },
  cercanos: {
    url: "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
    params: ["location", "radius", "type", "keyword", "language"]
  },
  solar: {
    url: "https://solar.googleapis.com/v1/dataLayers:get",
    params: ["location.latitude", "location.longitude", "radiusMeters", "view"]
  }
};

/** Límite simple por IP. Evita que un bucle accidental agote la cuota. */
const VISITAS = new Map();
const VENTANA_MS = 60_000;
const TOPE = 60;

function permitido(ip) {
  const ahora = Date.now();
  const reg = VISITAS.get(ip) || { desde: ahora, n: 0 };
  if (ahora - reg.desde > VENTANA_MS) { reg.desde = ahora; reg.n = 0; }
  reg.n++;
  VISITAS.set(ip, reg);
  if (VISITAS.size > 5000) VISITAS.clear();          // poda tosca pero suficiente
  return reg.n <= TOPE;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=1800");

  const clave = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!clave) {
    return res.status(503).json({ error: "Falta GOOGLE_MAPS_SERVER_KEY en el entorno." });
  }

  const ip = (req.headers["x-forwarded-for"] || "desconocida").split(",")[0].trim();
  if (!permitido(ip)) {
    return res.status(429).json({ error: "Demasiadas peticiones. Espera un minuto." });
  }

  const { op } = req.query;
  const def = RUTAS[op];
  if (!def) {
    return res.status(400).json({ error: "Operación no reconocida.", validas: Object.keys(RUTAS) });
  }

  try {
    let r;
    if (def.metodo === "POST") {
      const cuerpo = req.method === "POST"
        ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {}))
        : {};
      r = await fetch(def.url + "?key=" + encodeURIComponent(clave), {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, def.cabeceras || {}),
        body: JSON.stringify(cuerpo)
      });
    } else {
      const qs = new URLSearchParams();
      for (const p of def.params) {
        const v = req.query[p];
        if (v != null && v !== "") qs.set(p, String(v).slice(0, 4000));
      }
      qs.set("key", clave);
      r = await fetch(def.url + "?" + qs.toString());
    }

    const texto = await r.text();
    res.status(r.status);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.send(texto);
  } catch (e) {
    return res.status(502).json({ error: "No se pudo consultar Google: " + e.message });
  }
}
