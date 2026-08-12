<template>
  <div class="mx-auto flex max-w-md flex-col items-center gap-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
    <div
      class="rounded-2xl border border-slate-100 bg-slate-50 p-4"
      aria-hidden="true"
      v-html="qrSvg"
    />
    <div class="text-center">
      <p class="text-sm font-semibold uppercase tracking-wide text-primary-600">iOS app</p>
      <h2 class="mt-2 text-xl font-bold text-slate-900">{{ title }}</h2>
      <p class="mt-2 text-sm leading-6 text-slate-600">{{ description }}</p>
    </div>
    <p class="break-all text-center text-xs text-slate-400">{{ targetUrl }}</p>
  </div>
</template>

<script setup lang="ts">
import QRCode from 'qrcode'

const props = withDefaults(defineProps<{
  targetUrl: string
  title?: string
  description?: string
}>(), {
  title: 'Scan to open on iPhone',
  description: 'Install Expo Go for development previews, or use TestFlight once the iOS build is published.',
})

const qrSvg = ref('')

watch(
  () => props.targetUrl,
  async (url) => {
    if (!url) {
      qrSvg.value = ''
      return
    }
    qrSvg.value = await QRCode.toString(url, {
      type: 'svg',
      margin: 1,
      width: 240,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
  },
  { immediate: true },
)
</script>
