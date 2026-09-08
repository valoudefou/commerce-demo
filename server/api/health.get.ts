import { resolveRequestCountry } from '@/server/utils/geo'

export default defineEventHandler((event) => {
  const { country, source } = resolveRequestCountry(event)
  return {
    ok: true,
    service: 'demo.live-server1.com',
    timestamp: new Date().toISOString(),
    geo: {
      country: country || null,
      source
    }
  }
})
