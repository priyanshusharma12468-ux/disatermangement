import { nearbyShelters, nearbyHospitals } from './server/places.js'

function attach(middlewares) {
  middlewares.use('/api/shelters/nearby', nearbyShelters)
  middlewares.use('/api/hospitals/nearby', nearbyHospitals)
}

export default function nearbyShelterApi() {
  return {
    name: 'local-nearby-shelter-api',
    configureServer(server) { attach(server.middlewares) },
    configurePreviewServer(server) { attach(server.middlewares) },
  }
}
