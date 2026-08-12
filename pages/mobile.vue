<script setup lang="ts">
useHead({
  title: 'Commerce Demo — iOS App',
  link: [{ rel: 'canonical', href: 'https://demo.live-server1.com/mobile' }],
})
useSeoMeta({
  description: 'Open the Commerce Demo iOS app or scan the QR code to preview the mobile storefront.',
  robots: 'noindex, nofollow',
})

type LaunchPayload = {
  siteUrl: string
  mobilePageUrl: string
  appStoreUrl: string | null
  testFlightUrl: string | null
  expoUrl: string | null
  devClientUrl: string | null
  activeHost: string | null
  activeRole: 'primary' | 'backup' | null
  hosts: Array<{ host: string; role: string; healthy: boolean; port: number }>
}

const { data, pending, error, refresh } = await useFetch<LaunchPayload>('/api/mobile/launch')

const isIos = ref(false)

onMounted(() => {
  if (!import.meta.client) return
  isIos.value = /iPhone|iPad|iPod/i.test(navigator.userAgent)

  const launch = data.value
  if (!isIos.value || !launch) return

  if (launch.testFlightUrl) {
    window.location.href = launch.testFlightUrl
    return
  }

  if (launch.appStoreUrl) {
    window.location.href = launch.appStoreUrl
    return
  }

  if (launch.devClientUrl) {
    window.location.href = launch.devClientUrl
    return
  }

  if (launch.expoUrl) {
    window.location.href = launch.expoUrl
  }
})

const qrTarget = computed(() => {
  if (data.value?.testFlightUrl) return data.value.testFlightUrl
  if (data.value?.appStoreUrl) return data.value.appStoreUrl
  return data.value?.devClientUrl || data.value?.expoUrl || ''
})
const qrReady = computed(() => Boolean(qrTarget.value))
const statusLabel = computed(() => {
  if (pending.value) return 'Checking mobile launch services…'
  if (error.value) return 'Unable to reach the mobile launch API.'
  if (data.value?.testFlightUrl) return 'TestFlight build available.'
  if (data.value?.appStoreUrl) return 'App Store build available.'
  if (data.value?.devClientUrl || data.value?.expoUrl) {
    return `Dev client / Metro ready on ${data.value.activeHost} (${data.value.activeRole}). Scan with the dev build installed on your iPhone.`
  }
  return 'Standalone iOS app loads demo.live-server1.com directly once installed from TestFlight or the App Store.'
})
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <NavigationBar />
    <main class="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <p class="text-sm font-semibold uppercase tracking-wide text-primary-600">Mobile</p>
        <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Commerce Demo for iOS
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
          The iOS app is an exact replica of the live storefront. It loads
          <strong>demo.live-server1.com</strong> inside a native shell with cart, checkout, and orders support.
        </p>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section class="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 class="text-lg font-semibold text-slate-900">Install on iPhone</h2>
          <ol class="mt-6 space-y-4 text-sm leading-6 text-slate-600">
            <li>
              <span class="font-semibold text-slate-900">Production:</span>
              install from TestFlight or the App Store once the build is published.
            </li>
            <li>
              <span class="font-semibold text-slate-900">Dev build (Swift):</span>
              run <code class="rounded bg-slate-100 px-1">eas build --platform ios --profile development-device</code>
              once, install on iPhone, then scan the QR to load JS from Metro. The blue header is native Swift.
            </li>
            <li>
              <span class="font-semibold text-slate-900">Expo Go fallback:</span>
              still works via the legacy <code class="rounded bg-slate-100 px-1">exp://</code> link if you use App Store Expo Go (SDK 54).
            </li>
            <li>
              <span class="font-semibold text-slate-900">After install:</span>
              the app opens directly to the live demo catalog at `/trial`.
            </li>
          </ol>

          <div class="mt-8 flex flex-wrap gap-3">
            <a
              v-if="data?.testFlightUrl"
              :href="data.testFlightUrl"
              class="inline-flex items-center rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              Open TestFlight
            </a>
            <a
              v-if="data?.appStoreUrl"
              :href="data.appStoreUrl"
              class="inline-flex items-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              Download on the App Store
            </a>
            <a
              v-if="data?.devClientUrl"
              :href="data.devClientUrl"
              class="inline-flex items-center rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              Open dev build
            </a>
            <a
              v-if="data?.expoUrl"
              :href="data.expoUrl"
              class="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-primary-500 hover:text-primary-600"
            >
              Open in Expo Go
            </a>
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-primary-500 hover:text-primary-600"
              @click="refresh()"
            >
              Refresh status
            </button>
          </div>

          <p class="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {{ statusLabel }}
          </p>
        </section>

        <MobileQrCode
          v-if="qrReady"
          :target-url="qrTarget"
          title="Scan for dev build (Swift)"
          description="Install the development build once via EAS, then scan to connect to Metro. The native header is rendered in Swift."
        />
        <div
          v-else
          class="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600"
        >
          <p class="font-semibold text-slate-900">Expo dev server unavailable</p>
          <p>Start the Metro service on .53 or .63, then refresh this page to generate an Expo Go QR code.</p>
          <button
            type="button"
            class="rounded-full border border-slate-200 px-5 py-2 font-semibold text-slate-700 hover:border-primary-500 hover:text-primary-600"
            @click="refresh()"
          >
            Refresh
          </button>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>
</template>
