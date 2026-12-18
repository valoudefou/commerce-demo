const DEFAULT_PRIMARY = '192.168.1.53'
const DEFAULT_BACKUP = '192.168.1.63'
const EXPO_PORT = 8191
const DEV_CLIENT_SCHEME = 'commercedemo'
const PROBE_TIMEOUT_MS = 2000

export type MobileHostRole = 'primary' | 'backup'

export type MobileHostStatus = {
  host: string
  role: MobileHostRole
  healthy: boolean
  port: number
}

type ManifestPayload = {
  extra?: {
    expoClient?: {
      hostUri?: string
    }
  }
  launchAsset?: {
    url?: string
  }
}

function hostFromEnv(primary?: string, backup?: string) {
  return {
    primary: primary || DEFAULT_PRIMARY,
    backup: backup || DEFAULT_BACKUP,
  }
}

async function probeExpo(host: string, port = EXPO_PORT): Promise<boolean> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS)

  try {
    const response = await fetch(`http://${host}:${port}/status`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    return response.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

async function fetchManifest(host: string, port = EXPO_PORT): Promise<ManifestPayload | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS)

  try {
    const response = await fetch(`http://${host}:${port}/manifest`, {
      signal: controller.signal,
      headers: { Accept: 'application/json, application/expo+json' },
    })
    if (!response.ok) return null
    return await response.json() as ManifestPayload
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function getMobileHostStatuses(primary?: string, backup?: string, includeBackup = true): Promise<MobileHostStatus[]> {
  const hosts = hostFromEnv(primary, backup)
  const entries: Array<[MobileHostRole, string]> = [
    ['primary', hosts.primary],
  ]
  if (includeBackup) {
    entries.push(['backup', hosts.backup])
  }

  const results = await Promise.all(
    entries.map(async ([role, host]) => ({
      host,
      role,
      healthy: await probeExpo(host),
      port: EXPO_PORT,
    })),
  )

  return results
}

function buildExpoGoUrl(hostUri: string): string {
  // *.exp.direct tunnels: Expo Go uses HTTP on port 80. Do NOT append :443 —
  // exp:// speaks plain HTTP, so :443 hits ngrok's HTTPS port and drops the connection.
  if (hostUri.includes('exp.direct')) {
    const hostname = hostUri.split(':')[0]
    return `exp://${hostname}`
  }
  // LAN hostUri already includes the Metro port (e.g. 192.168.1.53:8191).
  return `exp://${hostUri}`
}

function buildDevClientUrl(manifest: ManifestPayload | null, hostUri: string): string {
  const bundleBase = manifest?.launchAsset?.url
  if (bundleBase) {
    try {
      const metroUrl = new URL(bundleBase)
      metroUrl.pathname = ''
      metroUrl.search = ''
      return `exp+${DEV_CLIENT_SCHEME}://expo-development-client/?url=${encodeURIComponent(metroUrl.toString())}`
    } catch {
      // fall through
    }
  }
  return `exp+${DEV_CLIENT_SCHEME}://expo-development-client/?url=${encodeURIComponent(`https://${hostUri}`)}`
}

export async function resolveExpoUrl(primary?: string, backup?: string, options?: { backupEnabled?: boolean }): Promise<{
  expoUrl: string | null
  devClientUrl: string | null
  host: string | null
  role: MobileHostRole | null
  hosts: MobileHostStatus[]
}> {
  const hosts = await getMobileHostStatuses(primary, backup, options?.backupEnabled !== false)
  const active = hosts.find((entry) => entry.healthy)

  if (!active) {
    return { expoUrl: null, devClientUrl: null, host: null, role: null, hosts }
  }

  const manifest = await fetchManifest(active.host, active.port)
  const hostUri = manifest?.extra?.expoClient?.hostUri

  if (!hostUri) {
    return { expoUrl: null, devClientUrl: null, host: null, role: null, hosts }
  }

  return {
    expoUrl: buildExpoGoUrl(hostUri),
    devClientUrl: buildDevClientUrl(manifest, hostUri),
    host: hostUri,
    role: active.role,
    hosts,
  }
}
