<template>
  <div class="valentines-redesign relative -mx-4 -mt-4 overflow-hidden bg-white sm:-mx-6 lg:-mx-8">
    <section
      ref="heroRef"
      class="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 px-4 py-20 sm:px-8 lg:px-16"
    >
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span class="valentines-heart heart-one"></span>
        <span class="valentines-heart heart-two"></span>
        <span class="valentines-heart heart-three"></span>
        <span class="valentines-ribbon ribbon-one"></span>
        <span class="valentines-ribbon ribbon-two"></span>
        <span class="valentines-gift">
          <span class="gift-lid"></span>
          <span class="gift-bow"></span>
          <span class="gift-ribbon gift-ribbon-vertical"></span>
          <span class="gift-ribbon gift-ribbon-horizontal"></span>
        </span>
      </div>

      <div class="relative z-10 mx-auto flex min-h-[calc(100vh-15rem)] max-w-5xl flex-col items-center justify-center text-center">
        <p class="text-xs font-bold uppercase tracking-[0.4em] text-rose-400">Seasonal edit</p>
        <h1 class="mt-6 max-w-4xl text-5xl font-black tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
          {{ heroHeadline }}
        </h1>
        <p class="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
          A softer, sweeter way to shop: choose a mood, browse curated gifts, or let the gift finder turn your clues into a short list.
        </p>
        <div class="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          <button
            type="button"
            class="rounded-full bg-rose-500 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-white shadow-xl shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            @click="scrollToCategories"
          >
            Start Browsing
          </button>
          <button
            type="button"
            class="rounded-full border border-rose-200 bg-white/75 px-8 py-4 text-sm font-bold uppercase tracking-[0.2em] text-rose-600 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-rose-300 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
            @click="openQuiz"
          >
            Not sure? Let us help
          </button>
        </div>
      </div>
    </section>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-full opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-full opacity-0"
    >
      <div
        v-if="isPastHero"
        class="fixed inset-x-0 top-16 z-40 border-y border-rose-100 bg-white/90 px-4 py-3 shadow-lg shadow-rose-100/60 backdrop-blur"
      >
        <div class="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <p class="truncate text-sm font-bold text-slate-900 sm:text-base">{{ heroHeadline }}</p>
          <button
            type="button"
            class="shrink-0 rounded-full bg-rose-500 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            @click="scrollToCategories"
          >
            Browse
          </button>
        </div>
      </div>
    </Transition>

    <div
      class="px-4 py-3 text-center text-sm font-semibold sm:px-8"
      :class="countdownBannerClasses"
      aria-live="polite"
    >
      {{ countdownText }}
    </div>

    <section
      id="valentines-categories"
      ref="categoriesRef"
      class="bg-gradient-to-b from-white to-rose-50/70 px-4 py-16 sm:px-8 lg:px-16"
    >
      <div class="mx-auto max-w-7xl">
        <div class="mx-auto max-w-3xl text-center">
          <p class="text-xs font-bold uppercase tracking-[0.35em] text-rose-400">Shop by feeling</p>
          <h2 class="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
            {{ categorySectionTitle }}
          </h2>
        </div>

        <Transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
          mode="out-in"
        >
          <div
            v-if="!selectedCategory"
            key="category-grid"
            class="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6"
          >
            <button
              v-for="(category, index) in categoryDefinitions"
              :key="category.id"
              type="button"
              class="group rounded-[2rem] border border-rose-100 bg-white/90 p-7 text-left shadow-lg shadow-rose-100/50 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
              :class="[categoryGridSpanClass(index), isCategoryVisible(category.id) ? 'scale-100 opacity-100' : 'scale-90 opacity-0']"
              :style="{ transitionDelay: `${index * 150}ms` }"
              data-category-card
              :data-category-id="category.id"
              @click="selectCategory(category.id)"
            >
              <span class="text-5xl" aria-hidden="true">{{ category.icon }}</span>
              <span class="mt-6 block text-2xl font-black text-slate-950">{{ category.name }}</span>
              <span class="mt-2 block text-sm leading-6 text-slate-600">{{ category.description }}</span>
              <span class="mt-6 inline-flex items-center rounded-full bg-rose-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-rose-500 transition group-hover:bg-rose-500 group-hover:text-white">
                Explore {{ categoryProductCounts[category.id] }}
              </span>
            </button>
          </div>

          <div
            v-else
            key="expanded-category"
            class="mt-12 rounded-[2rem] border border-rose-100 bg-white p-5 shadow-2xl shadow-rose-100/70 sm:p-8"
          >
            <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div class="flex items-center gap-4">
                  <span class="text-5xl" aria-hidden="true">{{ selectedCategory.icon }}</span>
                  <div>
                    <p class="text-xs font-bold uppercase tracking-[0.25em] text-rose-400">Selected mood</p>
                    <h3 class="mt-1 text-3xl font-black text-slate-950">{{ selectedCategory.name }}</h3>
                  </div>
                </div>
                <p class="mt-4 max-w-2xl text-sm leading-6 text-slate-600">{{ selectedCategory.description }}</p>
              </div>
              <button
                type="button"
                class="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-rose-300 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                @click="clearSelectedCategory"
              >
                Back to categories
              </button>
            </div>

            <div class="mt-8 flex flex-wrap gap-2">
              <button
                v-for="filter in priceFilters"
                :key="filter.id"
                type="button"
                class="rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                :class="selectedPriceFilter === filter.id ? 'border-rose-500 bg-rose-500 text-white' : 'border-rose-100 bg-rose-50 text-rose-600 hover:border-rose-300'"
                @click="selectedPriceFilter = filter.id"
              >
                {{ filter.label }}
              </button>
            </div>

            <div v-if="selectedCategoryProducts.length" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <article
                v-for="(product, index) in selectedCategoryProducts"
                :key="product.id"
                class="group"
              >
                <NuxtLink
                  :to="product.link || `/products/${product.id}`"
                  class="relative block overflow-hidden rounded-2xl bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                >
                  <img
                    :src="product.image || PLACEHOLDER_IMAGE"
                    :alt="product.name"
                    loading="lazy"
                    class="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span
                    v-if="index < 3"
                    class="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-rose-600 shadow-sm backdrop-blur"
                  >
                    Bestseller
                  </span>
                  <span class="absolute inset-0 flex items-center justify-center bg-slate-950/45 opacity-0 transition duration-300 group-hover:opacity-100">
                    <span class="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-950">
                      {{ formatCurrency(product.price) }} <span aria-hidden="true">♡</span>
                    </span>
                  </span>
                </NuxtLink>
                <NuxtLink
                  :to="product.link || `/products/${product.id}`"
                  class="mt-3 block text-base font-bold text-slate-900 transition hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                >
                  {{ product.name }}
                </NuxtLink>
              </article>
            </div>
            <div v-else class="mt-8 rounded-3xl border border-dashed border-rose-200 bg-rose-50 p-8 text-center text-sm font-semibold text-rose-600">
              No gifts matched this price range. Try another budget.
            </div>
          </div>
        </Transition>
      </div>
    </section>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-4 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-4 opacity-0"
    >
      <button
        v-if="isPastHero"
        type="button"
        class="fixed bottom-6 right-6 z-40 rounded-full bg-rose-500 px-6 py-4 text-sm font-bold text-white shadow-2xl shadow-rose-300 transition hover:-translate-y-0.5 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
        @click="openQuiz"
      >
        Find my gift
      </button>
    </Transition>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isQuizOpen"
        class="fixed inset-0 z-50 overflow-y-auto bg-rose-950/35 px-4 py-6 backdrop-blur sm:px-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-finder-title"
        @click.self="closeQuiz"
      >
        <div class="mx-auto min-h-full max-w-4xl rounded-[2rem] bg-white p-5 shadow-2xl sm:p-8">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-[0.3em] text-rose-400">Gift finder</p>
              <h2 id="gift-finder-title" class="mt-2 text-3xl font-black text-slate-950">
                {{ quizTitle }}
              </h2>
            </div>
            <button
              type="button"
              class="rounded-full border border-slate-200 px-3 py-2 text-sm font-bold text-slate-500 transition hover:border-rose-300 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
              aria-label="Close gift finder"
              @click="closeQuiz"
            >
              X
            </button>
          </div>

          <div class="mt-6 flex items-center gap-2" aria-label="Gift finder progress">
            <span
              v-for="step in 3"
              :key="step"
              class="h-2.5 rounded-full transition-all"
              :class="step - 1 <= Math.min(quizStep, 2) ? 'w-10 bg-rose-500' : 'w-2.5 bg-rose-100'"
            ></span>
          </div>

          <div v-if="quizStep === 0" class="mt-8">
            <p class="text-lg font-bold text-slate-900">Who are you shopping for?</p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <button
                v-for="option in recipientOptions"
                :key="option"
                type="button"
                class="rounded-3xl border border-rose-100 bg-rose-50/60 p-6 text-left text-lg font-black text-slate-900 transition hover:-translate-y-1 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                @click="selectRecipient(option)"
              >
                {{ option }}
              </button>
            </div>
          </div>

          <div v-else-if="quizStep === 1" class="mt-8">
            <p class="text-lg font-bold text-slate-900">What's your budget?</p>
            <div class="mt-5 flex flex-wrap gap-3">
              <button
                v-for="filter in priceFilters"
                :key="filter.id"
                type="button"
                class="rounded-full border border-rose-100 bg-rose-50 px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                @click="selectBudget(filter.id)"
              >
                {{ filter.label }}
              </button>
            </div>
          </div>

          <div v-else-if="quizStep === 2" class="mt-8">
            <p class="text-lg font-bold text-slate-900">What's their vibe?</p>
            <div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <button
                v-for="option in vibeOptions"
                :key="option.label"
                type="button"
                class="rounded-3xl border border-rose-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                @click="selectVibe(option)"
              >
                <span class="block text-lg font-black text-slate-950">{{ option.label }}</span>
                <span class="mt-2 block text-sm text-slate-600">{{ option.helper }}</span>
              </button>
            </div>
          </div>

          <div v-else class="mt-8">
            <div class="rounded-3xl bg-gradient-to-r from-rose-50 to-amber-50 p-5">
              <p class="text-xs font-bold uppercase tracking-[0.25em] text-rose-400">Your shortlist</p>
              <h3 class="mt-2 text-2xl font-black text-slate-950">
                {{ selectedVibeLabel }} gifts for {{ selectedRecipient || 'your Valentine' }}
              </h3>
            </div>

            <div v-if="quizResultProducts.length" class="mt-6 space-y-4">
              <article
                v-for="product in quizResultProducts"
                :key="product.id"
                class="grid gap-4 rounded-3xl border border-rose-100 bg-white p-4 shadow-sm sm:grid-cols-[160px,1fr] sm:items-center"
              >
                <NuxtLink
                  :to="product.link || `/products/${product.id}`"
                  class="overflow-hidden rounded-2xl bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                >
                  <img
                    :src="product.image || PLACEHOLDER_IMAGE"
                    :alt="product.name"
                    loading="lazy"
                    class="aspect-square w-full object-cover"
                  />
                </NuxtLink>
                <div>
                  <NuxtLink
                    :to="product.link || `/products/${product.id}`"
                    class="text-xl font-black text-slate-950 transition hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
                  >
                    {{ product.name }}
                  </NuxtLink>
                  <p class="mt-2 text-sm font-bold text-rose-500">{{ formatCurrency(product.price) }}</p>
                  <p class="mt-3 text-sm leading-6 text-slate-600">
                    <span class="font-bold text-slate-900">Why this gift:</span>
                    {{ getQuizBlurb(product) }}
                  </p>
                </div>
              </article>
            </div>
            <div v-else class="mt-6 rounded-3xl border border-dashed border-rose-200 bg-rose-50 p-8 text-center text-sm font-semibold text-rose-600">
              We could not find a match for that combination yet. Try a different budget or vibe.
            </div>
          </div>

          <div class="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              class="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:border-rose-300 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2"
              :disabled="quizStep === 0"
              @click="goBackInQuiz"
            >
              Back
            </button>
            <button
              v-if="quizStep === 3"
              type="button"
              class="rounded-full bg-rose-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
              @click="resetQuiz"
            >
              Start over
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import type { Product } from '@/types/product'

type CategoryId = 'romantic' | 'experience' | 'thoughtful' | 'sweet' | 'cozy'
type PriceFilterId = 'under-25' | '25-50' | '50-100' | '100-plus'
type CountdownPhase = 'comfortable' | 'urgent' | 'last-chance' | 'cutoff-passed'
type QuizStep = 0 | 1 | 2 | 3

type CategoryDefinition = {
  id: CategoryId
  icon: string
  name: string
  description: string
}

type PriceFilter = {
  id: PriceFilterId
  label: string
  min: number
  max: number | null
}

type VibeOption = {
  label: string
  helper: string
  categoryId: CategoryId
}

const props = defineProps<{ products: Product[] }>()

const PLACEHOLDER_IMAGE = '/images/placeholder.svg'
const ONE_DAY_MS = 24 * 60 * 60 * 1000
const CUTOFF_MONTH_INDEX = 1
const CUTOFF_DAY = 12
const VALENTINES_PASSED_MONTH_INDEX = 1
const VALENTINES_PASSED_DAY = 15

const { formatCurrency } = useSiteCurrency()

const categoryDefinitions: CategoryDefinition[] = [
  {
    id: 'romantic',
    icon: '💍',
    name: 'Romantic Classics',
    description: "Timeless gifts they'll treasure"
  },
  {
    id: 'experience',
    icon: '🎭',
    name: 'Experience Gifts',
    description: 'Make memories together'
  },
  {
    id: 'thoughtful',
    icon: '💝',
    name: 'Thoughtful & Personal',
    description: 'From the heart'
  },
  {
    id: 'sweet',
    icon: '🍫',
    name: 'Sweet Treats',
    description: 'Indulge together'
  },
  {
    id: 'cozy',
    icon: '🕯️',
    name: 'Cozy Together',
    description: 'Nights in, together'
  }
]

const priceFilters: PriceFilter[] = [
  { id: 'under-25', label: 'Under $25', min: 0, max: 25 },
  { id: '25-50', label: '$25-$50', min: 25, max: 50 },
  { id: '50-100', label: '$50-$100', min: 50, max: 100 },
  { id: '100-plus', label: '$100+', min: 100, max: null }
]

const keywordMap: Record<CategoryId, string[]> = {
  romantic: [
    'ring',
    'jewel',
    'jewelry',
    'necklace',
    'bracelet',
    'watch',
    'flower',
    'rose',
    'perfume',
    'fragrance',
    'diamond',
    'heart',
    'lace'
  ],
  experience: [
    'ticket',
    'experience',
    'travel',
    'trip',
    'adventure',
    'game',
    'workshop',
    'class',
    'date',
    'camera',
    'concert'
  ],
  thoughtful: [
    'personal',
    'personalized',
    'custom',
    'monogram',
    'photo',
    'journal',
    'book',
    'card',
    'keepsake',
    'art',
    'print',
    'frame'
  ],
  sweet: [
    'chocolate',
    'candy',
    'sweet',
    'dessert',
    'truffle',
    'cocoa',
    'cookie',
    'cake',
    'honey',
    'sugar'
  ],
  cozy: [
    'candle',
    'blanket',
    'pajama',
    'robe',
    'slipper',
    'mug',
    'tea',
    'coffee',
    'home',
    'cozy',
    'throw',
    'wellness',
    'bath'
  ]
}

const recipientOptions = ['Partner', 'Crush', 'Best Friend', 'Myself']
const vibeOptions: VibeOption[] = [
  { label: 'Classic romantic', helper: 'Polished, sentimental, and timeless.', categoryId: 'romantic' },
  { label: 'Adventurous', helper: 'For the person who wants a story to tell.', categoryId: 'experience' },
  { label: 'Cozy homebody', helper: 'Warm nights in and little luxuries.', categoryId: 'cozy' },
  { label: 'Sweet tooth', helper: 'Treats, indulgence, and shareable joy.', categoryId: 'sweet' },
  { label: 'Minimalist', helper: 'Personal without feeling overdone.', categoryId: 'thoughtful' }
]

const heroRef = ref<HTMLElement | null>(null)
const categoriesRef = ref<HTMLElement | null>(null)
const isHeroVisible = ref(true)
const visibleCategoryIds = ref<string[]>([])
const selectedCategoryId = ref<CategoryId | null>(null)
const selectedPriceFilter = ref<PriceFilterId>('under-25')
const now = ref(new Date())
const isQuizOpen = ref(false)
const quizStep = ref<QuizStep>(0)
const selectedRecipient = ref('')
const selectedBudget = ref<PriceFilterId | null>(null)
const selectedVibe = ref<VibeOption | null>(null)

let countdownInterval: ReturnType<typeof setInterval> | null = null
let heroObserver: IntersectionObserver | null = null
let categoryObserver: IntersectionObserver | null = null
let previousBodyOverflow = ''

const isPostValentines = computed(() => {
  const current = now.value
  const passedDate = new Date(current.getFullYear(), VALENTINES_PASSED_MONTH_INDEX, VALENTINES_PASSED_DAY)
  return current >= passedDate
})

const heroHeadline = computed(() =>
  isPostValentines.value
    ? "Valentine's has passed — but great gifts never go out of style."
    : 'Find the perfect gift for your Valentine'
)

const categorySectionTitle = computed(() =>
  isPostValentines.value ? 'Gifts for any occasion' : 'Gifts by love language'
)

const cutoffDate = computed(() => new Date(now.value.getFullYear(), CUTOFF_MONTH_INDEX, CUTOFF_DAY, 23, 59, 59))
const remainingMs = computed(() => cutoffDate.value.getTime() - now.value.getTime())

const countdownPhase = computed<CountdownPhase>(() => {
  if (remainingMs.value <= 0) return 'cutoff-passed'
  const remainingDays = remainingMs.value / ONE_DAY_MS
  if (remainingDays > 5) return 'comfortable'
  if (remainingDays >= 3) return 'urgent'
  return 'last-chance'
})

const countdownText = computed(() => {
  if (countdownPhase.value === 'cutoff-passed') {
    return 'Same-day pickup and e-gift cards still available'
  }

  const totalMinutes = Math.max(0, Math.floor(remainingMs.value / (60 * 1000)))
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes - days * 60 * 24) / 60)
  const minutes = totalMinutes % 60
  return `${days}d ${hours}h ${minutes}m left for delivery by Valentine's Day`
})

const countdownBannerClasses = computed(() => {
  if (countdownPhase.value === 'urgent') return 'bg-rose-500 text-white'
  if (countdownPhase.value === 'last-chance') return 'animate-pulse bg-rose-600 text-white'
  if (countdownPhase.value === 'cutoff-passed') return 'bg-slate-900 text-white'
  return 'bg-rose-100 text-rose-700'
})

const isPastHero = computed(() => !isHeroVisible.value)

const selectedCategory = computed(() =>
  categoryDefinitions.find((category) => category.id === selectedCategoryId.value) || null
)

const createEmptyBuckets = () =>
  Object.fromEntries(categoryDefinitions.map((category) => [category.id, [] as Product[]])) as Record<CategoryId, Product[]>

const productSearchText = (product: Product) =>
  [
    product.name,
    product.title,
    product.description,
    product.brand,
    product.vendor,
    product.category,
    product.category_level2,
    product.category_level3,
    product.category_level4,
    ...(product.categoryIds ?? [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

const scoreProductCategory = (product: Product) => {
  const scores = Object.fromEntries(categoryDefinitions.map((category) => [category.id, 0])) as Record<CategoryId, number>
  const haystack = productSearchText(product)

  for (const category of categoryDefinitions) {
    for (const keyword of keywordMap[category.id]) {
      if (haystack.includes(keyword)) {
        scores[category.id] += 2
      }
    }
  }

  if (Number.isFinite(product.price)) {
    if (product.price < 25) {
      scores.thoughtful += 1
      scores.sweet += 1
    } else if (product.price < 50) {
      scores.thoughtful += 1
      scores.cozy += 1
    } else if (product.price < 100) {
      scores.romantic += 1
      scores.cozy += 1
    } else {
      scores.romantic += 1
      scores.experience += 1
    }
  }

  let bestCategory: CategoryId | null = null
  let bestScore = 0
  for (const category of categoryDefinitions) {
    if (scores[category.id] > bestScore) {
      bestScore = scores[category.id]
      bestCategory = category.id
    }
  }

  return bestCategory
}

const categoryProducts = computed(() => {
  const buckets = createEmptyBuckets()
  let fallbackIndex = 0

  for (const product of props.products) {
    const categoryId = scoreProductCategory(product)
    if (categoryId) {
      buckets[categoryId].push(product)
      continue
    }

    const fallbackCategory = categoryDefinitions[fallbackIndex % categoryDefinitions.length]
    buckets[fallbackCategory.id].push(product)
    fallbackIndex += 1
  }

  return buckets
})

const categoryProductCounts = computed(() =>
  Object.fromEntries(
    categoryDefinitions.map((category) => [category.id, categoryProducts.value[category.id].length])
  ) as Record<CategoryId, number>
)

const selectedCategoryProducts = computed(() => {
  if (!selectedCategoryId.value) return []
  const filter = priceFilters.find((entry) => entry.id === selectedPriceFilter.value) || priceFilters[0]
  return categoryProducts.value[selectedCategoryId.value]
    .filter((product) => product.price >= filter.min && (filter.max === null || product.price < filter.max))
    .slice(0, 12)
})

const selectedVibeLabel = computed(() => selectedVibe.value?.label || 'Thoughtful')

const quizTitle = computed(() => {
  if (quizStep.value === 3) return 'We found a few gifts'
  return 'Let us narrow it down'
})

const quizResultProducts = computed(() => {
  if (!selectedVibe.value) return []

  const filter = priceFilters.find((entry) => entry.id === selectedBudget.value)
  const matchesBudget = (product: Product) =>
    !filter || (product.price >= filter.min && (filter.max === null || product.price < filter.max))

  const primary = categoryProducts.value[selectedVibe.value.categoryId].filter(matchesBudget)
  const fallback = props.products.filter((product) => !primary.some((entry) => entry.id === product.id) && matchesBudget(product))
  return [...primary, ...fallback].slice(0, 6)
})

const prefersReducedMotion = () =>
  import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth')

const scrollToCategories = () => {
  if (!import.meta.client) return
  document.getElementById('valentines-categories')?.scrollIntoView({
    behavior: scrollBehavior(),
    block: 'start'
  })
}

const openQuiz = () => {
  isQuizOpen.value = true
}

const closeQuiz = () => {
  isQuizOpen.value = false
}

const resetQuiz = () => {
  quizStep.value = 0
  selectedRecipient.value = ''
  selectedBudget.value = null
  selectedVibe.value = null
}

const selectRecipient = (option: string) => {
  selectedRecipient.value = option
  quizStep.value = 1
}

const selectBudget = (budget: PriceFilterId) => {
  selectedBudget.value = budget
  quizStep.value = 2
}

const selectVibe = (option: VibeOption) => {
  selectedVibe.value = option
  quizStep.value = 3
}

const goBackInQuiz = () => {
  if (quizStep.value === 0) return
  quizStep.value = (quizStep.value - 1) as QuizStep
}

const getQuizBlurb = (product: Product) => {
  const recipient = selectedRecipient.value || 'them'
  const vibe = selectedVibe.value?.label.toLowerCase() || 'thoughtful'
  const detail = product.description?.trim()
  if (detail) {
    return `${detail.slice(0, 120)}${detail.length > 120 ? '...' : ''}`
  }
  return `It fits a ${vibe} mood, lands in your chosen budget, and feels personal enough for ${recipient}.`
}

const selectCategory = (categoryId: CategoryId) => {
  selectedCategoryId.value = categoryId
  selectedPriceFilter.value = 'under-25'
}

const clearSelectedCategory = () => {
  selectedCategoryId.value = null
}

const categoryGridSpanClass = (index: number) => {
  if (index === 3) return 'lg:col-span-2 lg:col-start-2'
  return 'lg:col-span-2'
}

const isCategoryVisible = (categoryId: string) => visibleCategoryIds.value.includes(categoryId)

const revealCategory = (categoryId: string) => {
  if (visibleCategoryIds.value.includes(categoryId)) return
  visibleCategoryIds.value = [...visibleCategoryIds.value, categoryId]
}

const revealAllCategories = () => {
  visibleCategoryIds.value = categoryDefinitions.map((category) => category.id)
}

watch(isQuizOpen, (open) => {
  if (!import.meta.client) return
  if (open) {
    previousBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return
  }
  document.body.style.overflow = previousBodyOverflow
})

onMounted(() => {
  countdownInterval = setInterval(() => {
    now.value = new Date()
  }, 60 * 1000)

  if ('IntersectionObserver' in window && heroRef.value) {
    heroObserver = new IntersectionObserver(
      ([entry]) => {
        isHeroVisible.value = entry?.isIntersecting ?? false
      },
      { threshold: 0.05 }
    )
    heroObserver.observe(heroRef.value)
  }

  void nextTick(() => {
    if (!categoriesRef.value) return
    const cards = Array.from(categoriesRef.value.querySelectorAll<HTMLElement>('[data-category-card]'))
    if (!('IntersectionObserver' in window)) {
      revealAllCategories()
      return
    }

    categoryObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const categoryId = (entry.target as HTMLElement).dataset.categoryId
          if (categoryId) revealCategory(categoryId)
          categoryObserver?.unobserve(entry.target)
        }
      },
      { threshold: 0.2 }
    )

    for (const card of cards) {
      categoryObserver.observe(card)
    }
  })
})

onBeforeUnmount(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval)
    countdownInterval = null
  }
  heroObserver?.disconnect()
  categoryObserver?.disconnect()
  if (import.meta.client) {
    document.body.style.overflow = previousBodyOverflow
  }
})
</script>

<style scoped>
.valentines-heart {
  position: absolute;
  width: 3.5rem;
  height: 3.5rem;
  background: rgba(244, 63, 94, 0.18);
  transform: rotate(-45deg);
  animation: float-heart 8s ease-in-out infinite;
}

.valentines-heart::before,
.valentines-heart::after {
  position: absolute;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 9999px;
  background: inherit;
  content: '';
}

.valentines-heart::before {
  top: -1.75rem;
  left: 0;
}

.valentines-heart::after {
  left: 1.75rem;
  top: 0;
}

.heart-one {
  left: 8%;
  top: 20%;
}

.heart-two {
  right: 12%;
  top: 18%;
  width: 2.5rem;
  height: 2.5rem;
  animation-delay: -2s;
}

.heart-two::before,
.heart-two::after {
  width: 2.5rem;
  height: 2.5rem;
}

.heart-two::before {
  top: -1.25rem;
}

.heart-two::after {
  left: 1.25rem;
}

.heart-three {
  bottom: 18%;
  left: 18%;
  width: 2rem;
  height: 2rem;
  animation-delay: -4s;
}

.heart-three::before,
.heart-three::after {
  width: 2rem;
  height: 2rem;
}

.heart-three::before {
  top: -1rem;
}

.heart-three::after {
  left: 1rem;
}

.valentines-ribbon {
  position: absolute;
  display: block;
  width: 16rem;
  height: 5rem;
  border-top: 0.35rem solid rgba(251, 113, 133, 0.36);
  border-radius: 50%;
  animation: curl-ribbon 9s ease-in-out infinite;
}

.ribbon-one {
  right: 4%;
  bottom: 16%;
  transform: rotate(-18deg);
}

.ribbon-two {
  left: -3rem;
  top: 58%;
  width: 18rem;
  animation-delay: -3s;
  transform: rotate(18deg);
}

.valentines-gift {
  position: absolute;
  bottom: 10%;
  right: 18%;
  width: 7rem;
  height: 6rem;
  border-radius: 1rem;
  background: linear-gradient(135deg, #fb7185, #f43f5e);
  box-shadow: 0 1.5rem 4rem rgba(244, 63, 94, 0.25);
  animation: gift-bob 7s ease-in-out infinite;
}

.gift-lid {
  position: absolute;
  left: -0.35rem;
  top: -1rem;
  width: 7.7rem;
  height: 1.4rem;
  border-radius: 0.75rem;
  background: #be123c;
}

.gift-bow {
  position: absolute;
  left: 50%;
  top: -2.1rem;
  width: 2.8rem;
  height: 2rem;
  border: 0.45rem solid #be123c;
  border-radius: 9999px 9999px 0 9999px;
  transform: translateX(-50%) rotate(45deg);
}

.gift-ribbon {
  position: absolute;
  background: rgba(255, 255, 255, 0.55);
}

.gift-ribbon-vertical {
  left: 50%;
  top: 0;
  width: 1rem;
  height: 100%;
  transform: translateX(-50%);
}

.gift-ribbon-horizontal {
  left: 0;
  top: 2.2rem;
  width: 100%;
  height: 1rem;
}

@keyframes float-heart {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(-45deg) scale(1);
  }
  50% {
    transform: translate3d(0.75rem, -1.5rem, 0) rotate(-45deg) scale(1.08);
  }
}

@keyframes curl-ribbon {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(var(--ribbon-rotation, -18deg));
  }
  50% {
    transform: translate3d(1rem, -0.6rem, 0) rotate(var(--ribbon-rotation, -12deg));
  }
}

@keyframes gift-bob {
  0%,
  100% {
    transform: translateY(0) rotate(2deg);
  }
  50% {
    transform: translateY(-0.9rem) rotate(-2deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .valentines-redesign *,
  .valentines-redesign *::before,
  .valentines-redesign *::after {
    animation: none !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
