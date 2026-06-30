<template>
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="-translate-y-full opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="-translate-y-full opacity-0"
  >
    <section
      v-if="isShowing"
      class="fixed inset-x-0 top-0 z-50 bg-gradient-to-r from-primary-600 via-primary-500 to-sky-500 text-white shadow-lg"
      role="region"
      aria-label="Announcement"
      aria-live="polite"
    >
      <div class="mx-auto flex h-12 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <p class="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">
          {{ normalizedMessage }}
        </p>
        <button
          type="button"
          class="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-600"
          aria-label="Dismiss announcement"
          @click="dismiss"
        >
          <XMarkIcon class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  </Transition>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/solid'

const props = defineProps<{
  message: string
  visible: boolean
}>()

const emit = defineEmits<{
  dismiss: []
}>()

const dismissed = ref(false)
const normalizedMessage = computed(() => props.message.trim())
const isShowing = computed(() => props.visible && !dismissed.value && normalizedMessage.value.length > 0)

const dismiss = () => {
  dismissed.value = true
  emit('dismiss')
}
</script>
