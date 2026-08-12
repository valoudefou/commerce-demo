import { resolveExpoUrl } from '@/server/utils/mobileHosts'

const APP_STORE_URL = process.env.NUXT_MOBILE_APP_STORE_URL || ''
const TESTFLIGHT_URL = process.env.NUXT_MOBILE_TESTFLIGHT_URL || ''

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const mobile = config.mobile as {
    expoPrimaryHost?: string
    expoBackupHost?: string
    siteEntryUrl?: string
  }

  const resolved = await resolveExpoUrl(mobile.expoPrimaryHost, mobile.expoBackupHost)

  return {
    siteUrl: mobile.siteEntryUrl || 'https://demo.live-server1.com/trial',
    mobilePageUrl: `${config.public.siteUrl.replace(/\/$/, '')}/mobile`,
    appStoreUrl: APP_STORE_URL || null,
    testFlightUrl: TESTFLIGHT_URL || null,
    expoUrl: resolved.expoUrl,
    devClientUrl: resolved.devClientUrl,
    activeHost: resolved.host,
    activeRole: resolved.role,
    hosts: resolved.hosts,
  }
})
