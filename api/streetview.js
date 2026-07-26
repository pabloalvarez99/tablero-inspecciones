/**
 * Devuelve la imagen de Street View más cercana a unas coordenadas.
 *
 * Va aparte de /api/gmaps porque responde una imagen, no JSON, y porque
 * conviene comprobar antes si hay cobertura: en un parque eólico rural
 * lo habitual es que no la haya, y una imagen gris sin explicación
 * confunde más de lo que ayuda.
 */
export default async function handler(req, res) {
  const clave = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!clave) return res.status(503).json({ error: "Falta GOOGLE_MAPS_SERVER_KEY." });

  const lat = parseFloat(req.query.lat), lon = parseFloat(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) ||
      Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: "Coordenadas inválidas." });
  }

  const punto = lat.toFixed(6) + "," + lon.toFixed(6);
  const radio = Math.min(5000, Math.max(50, parseInt(req.query.radio, 10) || 1500));

  try {
    // Los metadatos son gratuitos y dicen si hay panorámica antes de pedirla.
    const meta = await fetch("https://maps.googleapis.com/maps/api/streetview/metadata"
      + `?location=${punto}&radius=${radio}&key=${encodeURIComponent(clave)}`);
    const mj = await meta.json();

    if (mj.status !== "OK") {
      res.setHeader("Cache-Control", "public, s-maxage=86400");
      return res.status(404).json({
        error: "Sin cobertura de Street View en un radio de " + radio + " m.",
        estado: mj.status
      });
    }

    const img = await fetch("https://maps.googleapis.com/maps/api/streetview"
      + `?size=600x300&location=${punto}&radius=${radio}&fov=90&pitch=6`
      + `&return_error_code=true&key=${encodeURIComponent(clave)}`);
    if (!img.ok) return res.status(img.status).json({ error: "Street View respondió " + img.status });

    const buf = Buffer.from(await img.arrayBuffer());
    res.setHeader("Content-Type", img.headers.get("content-type") || "image/jpeg");
    res.setHeader("Cache-Control", "public, s-maxage=604800, immutable");
    return res.send(buf);
  } catch (e) {
    return res.status(502).json({ error: "No se pudo consultar Street View: " + e.message });
  }
}
