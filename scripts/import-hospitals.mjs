// Download https://production-raw-data-api.s3.amazonaws.com/ISO3/IND/health_facilities/hotosm_ind_health_facilities_osm_geojson.zip
// Run node scripts/import-hospitals.mjs path/to/archive.zip from the project root.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const read = file => execFileSync('tar', ['-xOf', process.argv[2], file], {
  encoding: 'utf8', maxBuffer: 256 * 1024 ** 2,
})
const date = read('README.txt').match(/Snapshot:\s+([\d-]+)/)[1]
const rows = []
for (const { properties: p, geometry } of JSON.parse(read('health_facilities.geojson')).features) {
  const type = ['hospital', 'clinic'].find(tag => p.amenity === tag || p.healthcare === tag)
  const name = (p.name_en || p.name || p.name_hi || '').trim()
  if (!type || !name || !geometry || !p.id) continue
  // Approximate mapped buildings by their bounding box centre, as Overpass does.
  const points = geometry.coordinates.flat(Infinity)
  function midpoint(axis) {
    const values = points.filter((_, i) => i % 2 === axis)
    return Number(((Math.min(...values) + Math.max(...values)) / 2).toFixed(6))
  }
  const lat = midpoint(1), lng = midpoint(0)
  if (!(lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98)) continue
  const area = p.addr_full || [...new Set([p.addr_city || p.adm3_name, p.adm2_name].filter(Boolean))].join(', ')
  rows.push([p.id, lat, lng, name, type, area])
}
if (!rows.length) throw new Error('No hospital records')
rows.sort((a,b) => a[1] - b[1])
mkdirSync('public', { recursive: true })
writeFileSync('public/hospitals.json', JSON.stringify({
  source: '© OpenStreetMap contributors via HOT India Health Facilities',
  license: 'https://opendatacommons.org/licenses/odbl/1-0/', date, rows,
}, null, 0).replaceAll('],["', '],\n["'))
console.log(date, rows.length)
