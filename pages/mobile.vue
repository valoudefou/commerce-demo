<script setup lang="ts">
useHead({
  title: 'Commerce Demo — Expo Go',
  link: [{ rel: 'canonical', href: 'https://demo.live-server1.com/mobile' }],
})
useSeoMeta({
  description: 'Open Commerce Demo on iPhone with Expo Go — scan the QR code.',
  robots: 'noindex, nofollow',
})

type LaunchPayload = {
  siteUrl: string
  mobilePageUrl: string
  expoUrl: string | null
  activeHost: string | null
  activeRole: 'primary' | 'backup' | null
  metroWake?: 'ready' | 'started' | 'starting' | 'timeout' | 'error'
  hosts: Array<{ host: string; role: string; healthy: boolean; port: number }>
}

const { data, pending, error, refresh } = await useFetch<LaunchPayload>('/api/mobile/launch')

onMounted(() => {
  if (!import.meta.client) return
  const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  if (isIos && data.value?.expoUrl) {
    window.location.href = data.value.expoUrl
  }
})

const qrTarget = computed(() => data.value?.expoUrl || '')
const qrReady = computed(() => Boolean(qrTarget.value))
const statusLabel = computed(() => {
  if (pending.value) return 'Starting Expo Metro tunnel (first visit may take up to 60 seconds)…'
  if (error.value) return 'Unable to reach the launch API.'
  if (data.value?.expoUrl) {
    return `Expo Go ready (${data.value.activeHost}). Scan the QR or tap Open in Expo Go.`
  }
  if (data.value?.metroWake === 'timeout') {
    return 'Metro is still starting — wait a moment and tap Refresh.'
  }
  if (data.value?.metroWake === 'error') {
    return 'Could not start Metro on the demo server. Try again in a minute.'
  }
  return 'Metro is starting. Tap Refresh if the QR code does not appear.'
})
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <NavigationBar />
    <main class="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <div class="mb-10 text-center">
        <p class="text-sm font-semibold uppercase tracking-wide text-primary-600">Expo Go</p>
        <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Commerce Demo on iPhone
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Exact replica of <strong>demo.live-server1.com</strong> — cart, checkout, and orders included.
        </p>
      </div>

      <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section class="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 class="text-lg font-semibold text-slate-900">3 steps</h2>
          <ol class="mt-6 space-y-4 text-sm leading-6 text-slate-600">
            <li>
              <span class="font-semibold text-slate-900">1. Install Expo Go</span> from the
              <a
                href="https://apps.apple.com/app/expo-go/id982107779"
                class="text-primary-600 underline hover:text-primary-700"
                target="_blank"
                rel="noopener noreferrer"
              >App Store</a>.
            </li>
            <li>
              <span class="font-semibold text-slate-900">2. Open the link</span> — works on Wi‑Fi or mobile data (served over HTTPS).
            </li>
            <li>
              <span class="font-semibold text-slate-900">3. Scan the QR</span> with the iPhone Camera app → tap <strong>Open in Expo Go</strong>.
            </li>
          </ol>

          <div class="mt-8 flex flex-wrap gap-3">
            <a
              v-if="data?.expoUrl"
              :href="data.expoUrl"
              class="inline-flex items-center rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              Open in Expo Go
            </a>
            <a
              href="https://apps.apple.com/app/expo-go/id982107779"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-primary-500 hover:text-primary-600"
            >
              Get Expo Go
            </a>
            <button
              type="button"
              class="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-primary-500 hover:text-primary-600"
              @click="refresh()"
            >
              Refresh
            </button>
          </div>

          <p class="mt-6 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            {{ statusLabel }}
          </p>
        </section>

        <MobileQrCode
          v-if="qrReady"
          :target-url="qrTarget"
          title="Scan to open in Expo Go"
          description="Use the iPhone Camera app. It should offer Expo Go — not Chrome or Safari."
        />
        <div
          v-else
          class="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600"
        >
          <p class="font-semibold text-slate-900">Starting Metro…</p>
          <p>First visit starts the dev server. This can take up to a minute.</p>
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
