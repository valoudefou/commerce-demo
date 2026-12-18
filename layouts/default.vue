<template>
  <div>
    <HomepageBanner
      v-if="showHomepageBanner"
      :message="bannerMessage"
      :visible="bannerEnabled"
      @dismiss="bannerDismissed = true"
    />
    <NavigationBar :top-offset="navigationTopOffset" />
    <main :class="mainClasses">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const BANNER_HEIGHT = '3rem'
const VISITOR_COOKIE_NAME = 'confidence-visitor-id'

const generateVisitorId = () => {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  const bytes = new Uint8Array(16)
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join('')
  ].join('-')
}

const visitorIdCookie = useCookie<string>(VISITOR_COOKIE_NAME, {
  maxAge: 60 * 60 * 24 * 365,
  path: '/',
  sameSite: 'lax'
})

if (!visitorIdCookie.value) {
  visitorIdCookie.value = generateVisitorId()
}

const visitorId = computed(() => visitorIdCookie.value || '')
const { data: confidenceFlags } = await useConfidenceFlags(visitorId)

const bannerDismissed = ref(false)
const homepageBanner = computed(() => confidenceFlags.value?.flags['homepage-banner'])
const bannerMessage = computed(() => homepageBanner.value?.message?.trim() || '')
const bannerEnabled = computed(() => homepageBanner.value?.enabled === true && bannerMessage.value.length > 0)
const showHomepageBanner = computed(() => bannerEnabled.value && !bannerDismissed.value)
const navigationTopOffset = computed(() => (showHomepageBanner.value ? BANNER_HEIGHT : '0px'))
const mainClasses = computed(() => [
  'mx-auto min-h-screen max-w-7xl px-4 pb-24 sm:px-6 lg:px-8',
  showHomepageBanner.value ? 'pt-32' : 'pt-20'
])
</script>
