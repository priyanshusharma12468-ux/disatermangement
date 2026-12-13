// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { nearbyHospitals, nearbyShelters } from './places.js'
import workflowApi from '../src/services/workflowApi.js'
import { readFileSync } from 'node:fs'

afterEach(() => vi.unstubAllGlobals())

async function request(query, handler = nearbyHospitals) {
  let status, data
  await handler({ method: 'GET', url: '/nearby?' + query }, {
    writeHead(code) { status = code },
    end(body) { data = JSON.parse(body) },
  })
  return { status, data }
}

it('returns nearby shelter landmarks during an outage and separates historical sites', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  const {status, data} = await request('lat=30.48&lng=76.59', nearbyShelters)
  expect(status).toBe(200)
  expect(data.places[0].name).toMatch(/Sector 43/)
  expect(data.places.every(p => p.distanceKm <= 100)).toBe(true)
  expect(data.seasonal.some(site => site.name.includes('GMCH'))).toBe(true)
})

it('limits the static shelter fallback to the requested radius', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('<html/>'))
    .mockResolvedValueOnce(new Response(readFileSync('public/shelters.json'))))
  const result = await workflowApi.fetchNearbyPlaces('shelter', 30.48, 76.59, 500)
  expect(result.success).toBe(true)
  expect(result.places).toEqual([])
  expect(result.seasonal).toEqual([])
})

it('excludes private facilities and ordinary roadside shelters from live results', async () => {
  const elements = [{access:'private', emergency:'shelter'}, {amenity:'shelter'}, {emergency:'shelter'}]
    .map((tags,id) => ({id, type:'node', lat:28.61, lon:77.21, tags}))
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({elements})))
  const {data} = await request('lat=28.61&lng=77.21', nearbyShelters)
  expect(data.places.map(p=>p.id)).toEqual(['node-2'])
})

it('finds Neelam Hospital when providers return XML or rate-limit requests', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('<xml/>'))
    .mockResolvedValue(new Response('', { status: 429 })))
  const { status, data } = await request('lat=30.48&lng=76.59&radius=100000')
  expect(status).toBe(200)
  expect(data.snapshot).toBeTruthy()
  expect(data.places.some(p => p.name === 'Neelam Hospital')).toBe(true)
  const distances = data.places.map(p => p.distanceKm)
  expect(distances).toEqual([...distances].sort((a,b) => a-b))
  expect(distances.at(-1)).toBeLessThanOrEqual(100)
})

it('rejects invalid locations and excessive radii', async () => {
  expect((await request('lat=91&lng=76')).status).toBe(400)
  expect((await request('lat=30&lng=76&radius=100001')).status).toBe(400)
})

it('uses the static directory if the host serves HTML for the API', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('<html/>'))
    .mockResolvedValueOnce(new Response(readFileSync('public/hospitals.json'))))
  const result = await workflowApi.fetchNearbyPlaces('hospital', 28.61, 77.21, 5000)
  expect(result.places.length).toBeGreaterThan(0)
  expect(result.places.every(p => p.distanceKm <= 5)).toBe(true)
})
