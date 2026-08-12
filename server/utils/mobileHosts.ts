const DEFAULT_PRIMARY = '192.168.1.53'
const DEFAULT_BACKUP = '192.168.1.63'
const EXPO_PORT = 8191
const DEV_CLIENT_SCHEME = 'commercedemo'
const PROBE_TIMEOUT_MS = 1500

export type MobileHostRole = 'primary' | 'backup'

export type MobileHostStatus = {
  host: string
  role: MobileHostRole
  healthy: boolean
  port: number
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

export async function getMobileHostStatuses(primary?: string, backup?: string): Promise<MobileHostStatus[]> {
  const hosts = hostFromEnv(primary, backup)
  const entries: Array<[MobileHostRole, string]> = [
    ['primary', hosts.primary],
    ['backup', hosts.backup],
  ]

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

export function buildDevClientUrl(host: string, port = EXPO_PORT, scheme = DEV_CLIENT_SCHEME): string {
  const metroUrl = `http://${host}:${port}`
  return `exp+${scheme}://expo-development-client/?url=${encodeURIComponent(metroUrl)}`
}

export async function resolveExpoUrl(primary?: string, backup?: string): Promise<{
  expoUrl: string | null
  devClientUrl: string | null
  host: string | null
  role: MobileHostRole | null
  hosts: MobileHostStatus[]
}> {
  const hosts = await getMobileHostStatuses(primary, backup)
  const active = hosts.find((entry) => entry.healthy)

  if (!active) {
    return { expoUrl: null, devClientUrl: null, host: null, role: null, hosts }
  }

  return {
    expoUrl: `exp://${active.host}:${active.port}`,
    devClientUrl: buildDevClientUrl(active.host, active.port),
    host: active.host,
    role: active.role,
    hosts,
  }
}
