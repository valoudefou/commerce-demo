import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

const DEFAULT_PRIMARY = '192.168.1.53'
const DEFAULT_SSH_USER = 'ubuntu'
const WAKE_TIMEOUT_MS = Number(process.env.NUXT_MOBILE_METRO_WAKE_TIMEOUT_MS || 90000)
const POLL_INTERVAL_MS = 2000
const EXPO_PORT = 8191

export type MetroWakeStatus = 'ready' | 'started' | 'starting' | 'timeout' | 'error'

function primaryHost(primary?: string) {
  return primary || DEFAULT_PRIMARY
}

function sshTarget(primary?: string, sshUser?: string) {
  return `${sshUser || DEFAULT_SSH_USER}@${primaryHost(primary)}`
}

async function sshExec(command: string, primary?: string, sshUser?: string) {
  await execFileAsync('ssh', [
    '-o',
    'BatchMode=yes',
    '-o',
    'ConnectTimeout=5',
    sshTarget(primary, sshUser),
    command,
  ])
}

export async function touchMetroAccess(primary?: string, sshUser?: string) {
  try {
    await sshExec('sudo mkdir -p /var/lib/demo-expo && sudo touch /var/lib/demo-expo/last-access', primary, sshUser)
  } catch {
    // Non-fatal: idle stop may be slightly early.
  }
}

export async function probeMetro(host: string, port = EXPO_PORT): Promise<boolean> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2000)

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

async function fetchTunnelHostUri(host: string): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3000)

  try {
    const response = await fetch(`http://${host}:${EXPO_PORT}/manifest`, {
      signal: controller.signal,
      headers: { Accept: 'application/json, application/expo+json' },
    })
    if (!response.ok) return null
    const manifest = await response.json() as {
      extra?: { expoClient?: { hostUri?: string } }
    }
    const hostUri = manifest.extra?.expoClient?.hostUri
    return hostUri?.includes('exp.direct') ? hostUri : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function isTunnelReady(host: string): Promise<boolean> {
  if (!(await probeMetro(host))) return false
  return (await fetchTunnelHostUri(host)) !== null
}

export async function ensurePrimaryMetroRunning(options?: {
  primary?: string
  sshUser?: string
}): Promise<MetroWakeStatus> {
  const host = primaryHost(options?.primary)

  if (await isTunnelReady(host)) {
    await touchMetroAccess(options?.primary, options?.sshUser)
    return 'ready'
  }

  const alreadyRunning = await probeMetro(host)

  if (!alreadyRunning) {
    try {
      await sshExec('sudo systemctl start demo-expo', options?.primary, options?.sshUser)
    } catch {
      return 'error'
    }
  }

  const deadline = Date.now() + WAKE_TIMEOUT_MS
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    if (await isTunnelReady(host)) {
      await touchMetroAccess(options?.primary, options?.sshUser)
      return alreadyRunning ? 'ready' : 'started'
    }
  }

  return 'timeout'
}
