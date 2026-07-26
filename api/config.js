/**
 * Entrega la clave de navegador al cliente.
 *
 * Esa clave está restringida por referente HTTP, así que es pública por
 * diseño: fuera de los dominios permitidos no sirve para nada. Aun así se
 * entrega desde aquí y no se escribe en el HTML, para que el repositorio
 * no contenga ninguna clave.
 */
export default function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=3600");
  res.status(200).json({
    mapsKey: process.env.GOOGLE_MAPS_WEB_KEY || null,
    mapId: process.env.GOOGLE_MAPS_MAP_ID || null,
    // El cliente necesita saber qué puede ofrecer antes de pintar la interfaz.
    servicios: {
      tiles3d: !!process.env.GOOGLE_MAPS_WEB_KEY,
      elevacion: !!process.env.GOOGLE_MAPS_SERVER_KEY,
      rutas: !!process.env.GOOGLE_MAPS_SERVER_KEY,
      calidadAire: !!process.env.GOOGLE_MAPS_SERVER_KEY,
      calles: !!process.env.GOOGLE_MAPS_SERVER_KEY
    }
  });
}
