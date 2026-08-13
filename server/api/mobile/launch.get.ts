import { resolveExpoUrl } from '@/server/utils/mobileHosts'
import { ensurePrimaryMetroRunning, touchMetroAccess } from '@/server/utils/metroWake'

const APP_STORE_URL = process.env.NUXT_MOBILE_APP_STORE_URL || ''
const TESTFLIGHT_URL = process.env.NUXT_MOBILE_TESTFLIGHT_URL || ''

export default defineEventHandler(async (event) => {
  event.node.req.setTimeout(120_000)
  event.node.res.setTimeout(120_000)

  const config = useRuntimeConfig()
  const mobile = config.mobile as {
    expoPrimaryHost?: string
    expoBackupHost?: string
    expoSshUser?: string
    siteEntryUrl?: string
  }

  const metroWake = await ensurePrimaryMetroRunning({
    primary: mobile.expoPrimaryHost,
    sshUser: mobile.expoSshUser,
  })

  const resolved = await resolveExpoUrl(mobile.expoPrimaryHost, mobile.expoBackupHost, {
    backupEnabled: false,
  })

  if (resolved.expoUrl) {
    await touchMetroAccess(mobile.expoPrimaryHost, mobile.expoSshUser)
  }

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
    metroWake,
  }
})
