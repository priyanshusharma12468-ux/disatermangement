// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest'
import { nearbyHospitals } from './places.js'
import workflowApi from '../src/services/workflowApi.js'
import { readFileSync } from 'node:fs'

afterEach(() => vi.unstubAllGlobals())

async function request(query) {
  let status, data
  await nearbyHospitals({ method: 'GET', url: '/api/hospitals/nearby?' + query }, {
    writeHead(code) { status = code },
    end(body) { data = JSON.parse(body) },
  })
  return { status, data }
}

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
