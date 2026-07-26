/**
 * Vista aérea de las coordenadas de una turbina.
 *
 * Reemplaza a Street View, que en un parque eólico rural casi nunca tiene
 * cobertura: el coche de Google no entra por los caminos internos. La imagen
 * satelital sí existe en cualquier punto del planeta, y para lo que hace falta
 * —ver el acceso, la plataforma de montaje, la distancia al camino— es mejor.
 *
 * Variable requerida: GOOGLE_MAPS_SERVER_KEY
 */
export default async function handler(req, res) {
  const clave = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!clave) return res.status(503).json({ error: "Falta GOOGLE_MAPS_SERVER_KEY." });

  const lat = parseFloat(req.query.lat), lon = parseFloat(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) ||
      Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: "Coordenadas inválidas." });
  }

  // 18 ≈ 60 m de ancho: se ve la plataforma y el camino de acceso.
  // 16 ≈ 240 m: se ve la turbina dentro de su entorno.
  const zoom = Math.min(20, Math.max(13, parseInt(req.query.zoom, 10) || 18));
  const punto = lat.toFixed(6) + "," + lon.toFixed(6);

  const qs = new URLSearchParams({
    center: punto, zoom: String(zoom), size: "600x340", scale: "2",
    maptype: "satellite", format: "jpg",
    // Una cruz marca el punto exacto sin tapar lo que hay debajo.
    markers: "color:0x32d296|size:small|" + punto,
    key: clave
  });

  try {
    const r = await fetch("https://maps.googleapis.com/maps/api/staticmap?" + qs.toString());
    if (!r.ok) {
      const txt = await r.text().catch(() => "");
      return res.status(r.status).json({
        error: "La imagen satelital respondió " + r.status,
        detalle: txt.slice(0, 200)
      });
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", r.headers.get("content-type") || "image/jpeg");
    // La imagen de un punto fijo no cambia: se cachea agresivamente.
    res.setHeader("Cache-Control", "public, s-maxage=2592000, immutable");
    return res.send(buf);
  } catch (e) {
    return res.status(502).json({ error: "No se pudo obtener la vista: " + e.message });
  }
}
