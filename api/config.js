/**
 * Entrega al cliente lo que necesita para arrancar: la clave de navegador de
 * Google y qué servicios están disponibles en este despliegue.
 *
 * Las claves de navegador (Google, Cesium, Mapbox) son públicas por diseño —
 * viajan en cada petición desde el navegador y se restringen por dominio en el
 * panel de cada proveedor. Se sirven desde aquí y no se escriben en el HTML
 * para que el repositorio no contenga ninguna.
 *
 * Las claves de servicio web (GOOGLE_MAPS_SERVER_KEY) NUNCA salen de aquí:
 * solo las usan las funciones de /api.
 */
export default function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=3600");

  const google = process.env.GOOGLE_MAPS_WEB_KEY || null;
  const cesium = process.env.CESIUM_ION_TOKEN || null;
  const mapbox = process.env.MAPBOX_TOKEN || null;
  const servidor = !!process.env.GOOGLE_MAPS_SERVER_KEY;

  res.status(200).json({
    mapsKey: google,
    mapId: process.env.GOOGLE_MAPS_MAP_ID || null,
    cesiumToken: cesium,
    mapboxToken: mapbox,

    // El cliente necesita saber qué puede ofrecer antes de pintar la interfaz.
    servicios: {
      tiles3d: !!google,
      terrenoCesium: !!cesium,
      mapbox: !!mapbox,
      elevacion: servidor,
      rutas: servidor,
      calidadAire: servidor,
      // Street View se retiró: en un parque eólico rural casi nunca hay
      // cobertura. La vista satelital funciona en cualquier punto.
      vistaAerea: servidor,
      osm: true          // el proxy /api/osm no necesita clave
    }
  });
}
