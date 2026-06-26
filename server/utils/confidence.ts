import { Confidence } from '@spotify-confidence/sdk'

let _instance: ReturnType<typeof Confidence.create> | null = null

export function getConfidence(secret: string) {
  if (!_instance) {
    _instance = Confidence.create({
      clientSecret: secret,
      region: 'eu',
      environment: 'production',
      timeout: 1000,
    })
  }
  return _instance
}
