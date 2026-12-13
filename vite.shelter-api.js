const shelterCache = new Map()

export async function nearbyShelters(req, res) {
    const url = new URL(req.url || '/', 'http://localhost')
    const lat = Number(url.searchParams.get('lat'))
    const lng = Number(url.searchParams.get('lng'))
    const radiusM = Math.min(100000, Math.max(1000, Number(url.searchParams.get('radius')) || 100000))

    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    if (!url.searchParams.get('lat')?.trim() || !url.searchParams.get('lng')?.trim() || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      res.statusCode = 400
      res.end(JSON.stringify({ success: false, places: [], error: 'A valid map location is required.' }))
      return
    }

    const cacheKey = `${lat.toFixed(3)}:${lng.toFixed(3)}:${radiusM}`
    const cached = shelterCache.get(cacheKey)
    if (cached && Date.now() - cached.savedAt < 15 * 60 * 1000) {
      res.end(JSON.stringify({ ...cached.payload, cached: true }))
      return
    }

    const query = `[out:json][timeout:25];(nwr(around:${radiusM},${lat},${lng})["amenity"="shelter"];nwr(around:${radiusM},${lat},${lng})["emergency"="shelter"];nwr(around:${radiusM},${lat},${lng})["social_facility"~"shelter|homeless_shelter"];);out center tags;`
    let lastError = null

    for (const endpoint of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) {
      try {
        const response = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(28000) })
        if (!response.ok) throw new Error(`Map provider returned ${response.status}`)
        const body = await response.text()
        if (!body.trimStart().startsWith('{')) throw new Error('Map provider returned an invalid response')
        const data = JSON.parse(body)
        if (!Array.isArray(data.elements)) throw new Error('Map provider returned invalid listings')

        const toRad = (value) => value * Math.PI / 180
        const distanceKm = (aLat, aLng, bLat, bLng) => {
          const dLat = toRad(bLat - aLat), dLng = toRad(bLng - aLng)
          const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
          return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
        }
        const places = data.elements.map((item) => {
          const tags = item.tags || {}
          const point = item.center || item
          return {
            id: `${item.type}-${item.id}`,
            name: tags.name || tags['name:en'] || 'Unnamed mapped shelter',
            type: tags.amenity || tags.social_facility || tags.emergency || 'shelter',
            lat: Number(point.lat), lng: Number(point.lon),
            phone: tags.phone || tags['contact:phone'] || '',
            address: [tags['addr:street'], tags['addr:suburb'] || tags['addr:city']].filter(Boolean).join(', '),
            osmUrl: `https://www.openstreetmap.org/${item.type}/${item.id}`,
          }
        }).filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng))
          .map((place) => ({ ...place, distanceKm: distanceKm(lat, lng, place.lat, place.lng) }))
          .filter((place) => place.distanceKm <= radiusM / 1000)
          .sort((a, b) => a.distanceKm - b.distanceKm)

        const payload = { success: true, places, source: 'OpenStreetMap contributors', updatedAt: data.osm3s?.timestamp_osm_base || new Date().toISOString() }
        shelterCache.set(cacheKey, { payload, savedAt: Date.now() })
        res.end(JSON.stringify(payload))
        return
      } catch (error) {
        lastError = error
      }
    }

    if (cached) {
      res.end(JSON.stringify({ ...cached.payload, cached: true, stale: true }))
      return
    }
    res.end(JSON.stringify({ success: false, places: [], error: 'Nearby shelter data is temporarily unavailable. Retry shortly.' }))
    console.warn('[local shelter API]', lastError?.message || 'upstream unavailable')
}

function attach(middlewares) {
  middlewares.use('/api/shelters/nearby', nearbyShelters)
}

export default function nearbyShelterApi() {
  return {
    name: 'local-nearby-shelter-api',
    configureServer(server) { attach(server.middlewares) },
    configurePreviewServer(server) { attach(server.middlewares) },
  }
}
