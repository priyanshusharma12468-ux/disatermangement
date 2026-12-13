import { readFileSync } from 'node:fs'
import { distance, searchDirectory } from '../src/services/hospitalDirectory.js'

let directory
let shelters
const cache = new Map()
const pending = new Map()
const providers = ['https://overpass-api.de', 'https://overpass.private.coffee']
const filters = {
  hospital: ['["amenity"~"^(hospital|clinic)$"]', '["healthcare"~"^(hospital|clinic)$"]'],
  shelter: ['["emergency"="shelter"]', '["social_facility"~"^(shelter|homeless_shelter)$"]',
    '["amenity"="shelter"]["shelter_type"~"^(emergency|disaster|civil_defense|cyclone|flood|storm_shelter)$"]',
    '["amenity"~"^(shelter|social_facility)$"]["name"~"night shelter|rain *basera|cyclone shelter|flood shelter|रैन बसेरा",i]']
}

async function lookup(kind, lat, lng, radius) {
  const isShelter = kind === 'shelter'
  let local
  if (isShelter) {
    try {
      shelters ??= JSON.parse(readFileSync('public/shelters.json', 'utf8'))
      local = searchDirectory(shelters, lat, lng, radius)
    } catch (error) {
      console.warn('Shelter directory unavailable', error.name)
    }
  }
  // Indexed bounding boxes narrow the query. Check exact distances below.
  const dy = radius / 110000
  const dx = dy / Math.max(0.001, Math.cos(lat * Math.PI / 180))
  const box = [Math.max(-90, lat-dy), Math.max(-180, lng-dx), Math.min(90, lat+dy), Math.min(180, lng+dx)]
  const selectors = filters[kind].map(filter => `nwr${filter}(${box});`).join('')
  const query = `[out:json][timeout:12];(${selectors});out body center qt;`
  for (const host of isShelter ? [...providers].reverse() : providers) {
    try {
      const response = await fetch(host + '/api/interpreter', {
        method: 'POST', body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(isShelter ? 2500 : 4000),
        headers: { Accept: 'application/json', 'User-Agent': 'SaferIndia/1.0 (+https://disatermangement-flame.vercel.app/)' }
      })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const data = await response.json()
      if (data.remark || !Array.isArray(data.elements)) throw new Error('Incomplete map response')
      const places = []
      for (const item of data.elements) {
        const point = item.center || item
        if (!Number.isFinite(point.lat) || !Number.isFinite(point.lon)) continue
        const distanceKm = distance(lat, lng, point)
        if (distanceKm > radius / 1000) continue
        const t = item.tags || {}
        if (isShelter && !isPublicShelter(t)) continue
        const type = kind === 'hospital' ? ([t.amenity, t.healthcare].includes('hospital') ? 'hospital' : 'clinic')
          : /night shelter|rain *basera|रैन बसेरा/i.test(t.name) ? 'night_shelter'
          : t.social_facility || 'emergency_shelter'
        places.push({
          id: item.type + '-' + item.id, type, distanceKm, lat: point.lat, lng: point.lon,
          name: t.name || t['name:en'] || 'Unnamed ' + type.replaceAll('_', ' '),
          address: [t['addr:street'], t['addr:suburb'], t['addr:city']].filter(Boolean).join(', '),
          phone: (t.phone || t['contact:phone'] || '').split(';')[0],
          osmUrl: `https://www.openstreetmap.org/${item.type}/${item.id}`
        })
      }
      if (!places.length && (kind === 'hospital' || local)) break
      places.sort((a,b) => a.distanceKm - b.distanceKm)
      return { success: true, places, seasonal: local?.seasonal, source: 'OpenStreetMap contributors', updatedAt: data.osm3s?.timestamp_osm_base || null }
    } catch (error) {
      console.warn(kind, host, error.cause?.code || error.name, error.message.slice(0, 100))
    }
  }
  if (local) return local
  if (kind === 'hospital') {
    let backup
    try {
      directory ??= JSON.parse(readFileSync('public/hospitals.json', 'utf8'))
      backup = searchDirectory(directory, lat, lng, radius)
      if (backup.places.length) return backup
    } catch (error) {
      console.warn('Hospital directory unavailable', error.name)
    }
    // A name index can provide partial coverage during an Overpass outage.
    const results = await Promise.allSettled(['hospital', 'clinic'].map(async term => {
      const params = new URLSearchParams({ q: term, lat, lon: lng, limit: 50,
        bbox: [box[1], box[0], box[3], box[2]].join(','), lang: 'en' })
      const response = await fetch('https://photon.komoot.io/api/?' + params, { signal: AbortSignal.timeout(6000) })
      if (!response.ok) throw new Error('Index unavailable')
      return (await response.json()).features
    }))
    const matches = new Map()
    for (const result of results) {
      if (result.status !== 'fulfilled' || !Array.isArray(result.value)) continue
      for (const feature of result.value) {
        const t = feature.properties
        if (!['hospital', 'clinic'].includes(t?.osm_value) || !['amenity','healthcare'].includes(t.osm_key)) continue
        const [lon, latitude] = feature.geometry?.coordinates || []
        const distanceKm = distance(lat, lng, { lat: latitude, lon })
        if (!Number.isFinite(distanceKm) || distanceKm > radius / 1000 || !t.name) continue
        const id = t.osm_type + '-' + t.osm_id
        matches.set(id, { id, name: t.name, type: t.osm_value, lat: latitude, lng: lon, distanceKm,
          address: [t.street, t.district, t.city].filter(Boolean).join(', ') })
      }
    }
    if (matches.size) return { success: true, partial: true, source: 'Photon / OpenStreetMap',
      places: Array.from(matches.values()).sort((a,b) => a.distanceKm - b.distanceKm) }
    if (backup && results.some(r => r.status === 'fulfilled')) return backup
  }
  throw new Error('Map providers unavailable')
}

function isPublicShelter(tags) {
  if (['private', 'no'].includes(tags.access)) return false
  if (tags['social_facility:for'] && !/^(homeless|displaced_people|general_public)$/.test(tags['social_facility:for'])) return false
  return tags.emergency === 'shelter' || tags.social_facility === 'homeless_shelter' ||
    /^(emergency|disaster|civil_defense|cyclone|flood|storm_shelter)$/.test(tags.shelter_type) ||
    /night shelter|rain *basera|रैन बसेरा|cyclone shelter|flood shelter|homeless/i.test(tags.name) ||
    tags['social_facility:for'] === 'homeless'
}

function handler(kind) {
  return async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    if (req.method !== 'GET') return send(405, { success: false, places: [] })
    const params = new URL(req.url, 'https://localhost').searchParams
    const lat = Number(params.get('lat')), lng = Number(params.get('lng'))
    const radius = Number(params.get('radius') ?? 100000)
    if (!params.get('lat')?.trim() || !params.get('lng')?.trim() ||
        !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && radius > 0 && radius <= 100000)) {
      return send(400, { success: false, places: [], error: 'Invalid location or radius' })
    }
    const key = [kind, lat, lng, radius].join(':')
    const stored = cache.get(key)
    if (stored && Date.now() - stored.time < (stored.data.partial ? 60000 : 900000)) return send(200, stored.data)
    if (!pending.has(key)) {
      const request = lookup(kind, lat, lng, radius).then(data => {
        if (cache.size >= 24) cache.delete(cache.keys().next().value)
        cache.set(key, { time: Date.now(), data })
        return data
      }).finally(() => pending.delete(key))
      pending.set(key, request)
    }
    try {
      return send(200, await pending.get(key))
    } catch {
      if (stored && Date.now() - stored.time < 86400000) return send(200, { ...stored.data, stale: true })
      return send(503, { success: false, places: [], error: 'Map providers unavailable' })
    }
  }
}

export const nearbyShelters = handler('shelter')
export const nearbyHospitals = handler('hospital')
