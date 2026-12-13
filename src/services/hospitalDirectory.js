export function distance(lat, lng, point) {
  const rad = Math.PI / 180
  const h = Math.sin((point.lat - lat) * rad / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(point.lat * rad) * Math.sin((point.lon - lng) * rad / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)))
}

export function searchDirectory(directory, lat, lng, radius) {
  const places = []
  for (const [id, latitude, lon, name, type, address, reference] of directory.rows) {
    if (latitude < lat - radius / 110000) continue
    if (latitude > lat + radius / 110000) break
    const distanceKm = distance(lat, lng, { lat: latitude, lon })
    if (distanceKm <= radius / 1000) {
      places.push({ id: id.replace('/', '-'), name, type, address, lat: latitude, lng: lon,
        distanceKm, osmUrl: 'https://www.openstreetmap.org/' + id,
        landmarkSource: reference === 'landmark' ? directory.landmarkSource : undefined })
    }
  }
  places.sort((a,b) => a.distanceKm - b.distanceKm)
  const seasonal = (directory.seasonal || []).map(([name, latitude, lon]) => ({
    name, distanceKm: distance(lat, lng, { lat: latitude, lon })
  })).filter(site => site.distanceKm <= radius / 1000).sort((a,b) => a.distanceKm - b.distanceKm)
  return { success: true, places, seasonal, source: directory.source, snapshot: directory.date, partial: true }
}
