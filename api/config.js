/**
 * Entrega al cliente lo que necesita para arrancar.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * DOS CLASES DE CREDENCIAL, Y LA DIFERENCIA IMPORTA
 *
 * Token de NAVEGADOR (Google JS, Mapbox, Cesium)
 *   Esas librerías corren dentro del navegador y firman cada petición con su
 *   token. No existe forma técnica de ocultarlo: si el navegador lo usa, el
 *   navegador lo tiene. Se protegen restringiéndolos por dominio en el panel
 *   de cada proveedor, no escondiéndolos.
 *
 *   Lo que sí se evita aquí: que estén escritos en el HTML o en el
 *   repositorio, y que se los pueda pedir desde otro sitio. Este endpoint
 *   solo responde a peticiones que vienen de este mismo despliegue.
 *
 * Clave de SERVIDOR (GOOGLE_MAPS_SERVER_KEY, XWEATHER_*)
 *   Nunca sale de aquí. Solo la usan las funciones de /api, que hacen la
 *   consulta y devuelven el resultado ya procesado.
 * ─────────────────────────────────────────────────────────────────────────
 */

/** Acepta solo peticiones del propio despliegue o de localhost. */
function delSitio(req) {
  const propio = req.headers.host || "";
  const fuente = req.headers.origin || req.headers.referer || "";
  if (!fuente) return false;                    // curl sin cabeceras: fuera
  try {
    const h = new URL(fuente).host;
    return h === propio || /^localhost(:\d+)?$/.test(h) || /^127\.0\.0\.1(:\d+)?$/.test(h);
  } catch (e) {
    return false;
  }
}

export default function handler(req, res) {
  const servidor = !!process.env.GOOGLE_MAPS_SERVER_KEY;

  // Qué hay disponible se puede decir siempre: no revela nada.
  const servicios = {
    tiles3d: !!process.env.GOOGLE_MAPS_WEB_KEY,
    terrenoCesium: !!process.env.CESIUM_ION_TOKEN,
    mapbox: !!process.env.MAPBOX_TOKEN,
    elevacion: servidor,
    rutas: servidor,
    calidadAire: servidor,
    vistaAerea: servidor,
    vientoBuje: true,                            // Open-Meteo, sin clave
    osm: true                                    // proxy propio, sin clave
  };

  if (!delSitio(req)) {
    // Sin tokens, pero se dice por qué: un 403 mudo confunde al depurar.
    res.setHeader("Cache-Control", "no-store");
    return res.status(403).json({
      error: "Este endpoint solo responde desde el propio sitio.",
      servicios
    });
  }

  // Varía por Origin: si no, la caché del borde serviría la respuesta buena
  // a una petición de fuera.
  res.setHeader("Vary", "Origin, Referer");
  res.setHeader("Cache-Control", "private, max-age=600");

  return res.status(200).json({
    mapsKey: process.env.GOOGLE_MAPS_WEB_KEY || null,
    mapId: process.env.GOOGLE_MAPS_MAP_ID || null,
    cesiumToken: process.env.CESIUM_ION_TOKEN || null,
    mapboxToken: process.env.MAPBOX_TOKEN || null,
    servicios
  });
}
