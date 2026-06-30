<template>
  <div class="relative -mx-4 overflow-hidden pb-16 text-slate-900 sm:-mx-6 lg:-mx-8">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="-translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="-translate-y-3 opacity-0"
    >
      <div
        v-if="isHeroCollapsed"
        class="fixed inset-x-0 top-20 z-30 px-4 sm:px-6 lg:px-8"
      >
        <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-rose-100 bg-white/90 px-5 py-3 shadow-lg shadow-rose-100/60 backdrop-blur">
          <p class="truncate text-sm font-semibold text-rose-700 sm:text-base">
            {{ heroHeadline }}
          </p>
          <button
            type="button"
            class="shrink-0 rounded-full bg-rose-500 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-sm transition hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
            @click="scrollToCategories"
          >
            Browse
          </button>
        </div>
      </div>
    </Transition>

    <section
      ref="heroRef"
      class="valentine-hero relative isolate overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50 px-4 py-14 shadow-inner sm:px-6 sm:py-20 lg:px-8"
    >
      <div class="absolute inset-0 -z-10 opacity-70">
        <span class="floating-heart floating-heart-one">&#9829;</span>
        <span class="floating-heart floating-heart-two">&#9829;</span>
        <span class="floating-heart floating-heart-three">&#9829;</span>
        <span class="ribbon ribbon-one"></span>
        <span class="ribbon ribbon-two"></span>
      </div>

      <div class="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr,0.95fr]">
        <div class="space-y-7">
          <p class="inline-flex rounded-full border border-rose-200 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-rose-500 shadow-sm">
            {{ windDownMode ? 'Seasonal wind-down' : 'Valentine edit' }}
          </p>
          <div class="space-y-5">
            <h1 class="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              {{ heroHeadline }}
            </h1>
            <p class="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {{ windDownMode ? 'The romance can keep going with thoughtful picks for anniversaries, birthdays, and just-because moments.' : 'A playful guide to thoughtful favorites, sweet surprises, cozy nights, and gifts that feel personal.' }}
            </p>
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-full bg-rose-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              @click="scrollToCategories"
            >
              Start Browsing
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center rounded-full border border-rose-200 bg-white/80 px-7 py-3 text-sm font-semibold text-rose-600 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
              @click="openQuiz"
            >
              Not sure? Let us help
            </button>
          </div>
        </div>

        <div class="gift-stage relative mx-auto flex min-h-[25rem] w-full max-w-lg items-center justify-center">
          <div class="gift-glow absolute h-72 w-72 rounded-full bg-rose-200/40 blur-3xl"></div>
          <div class="gift-box relative z-10">
            <div class="gift-lid"></div>
            <div class="gift-bow gift-bow-left"></div>
            <div class="gift-bow gift-bow-right"></div>
            <div class="gift-body">
              <div class="gift-ribbon-vertical"></div>
              <div class="gift-ribbon-horizontal"></div>
            </div>
            <div class="gift-reveal rounded-3xl border border-white/80 bg-white/85 p-6 text-center shadow-xl backdrop-blur">
              <p class="text-xs font-semibold uppercase tracking-[0.28em] text-rose-400">Unwrap the edit</p>
              <p class="mt-3 text-2xl font-semibold text-rose-700">Perfect gifts, sorted by love language.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section
      class="sticky z-20 border-y px-4 py-3 shadow-sm backdrop-blur sm:px-6 lg:px-8"
      :class="[countdownBannerClass, isHeroCollapsed ? 'top-36' : 'top-20']"
      aria-live="polite"
    >
      <div class="mx-auto flex max-w-7xl flex-col gap-2 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between">
        <span>{{ deliveryMessage }}</span>
        <span v-if="countdownPhase !== 'passed'" class="font-mono text-xs uppercase tracking-[0.2em]">
          {{ countdownLabel }}
        </span>
      </div>
      <span class="sr-only">{{ countdownLiveText }}</span>
    </section>

    <section
      ref="categoryGridRef"
      class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-rose-400">
            {{ windDownMode ? 'Gifts for any occasion' : 'Choose a lane' }}
          </p>
          <h2 class="mt-3 text-3xl font-semibold text-slate-950">
            {{ windDownMode ? 'Gifts for any occasion' : 'Shop by Valentine mood' }}
          </h2>
        </div>
        <button
          v-if="expandedCategory"
          type="button"
          class="rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:text-rose-700"
          @click="backToCategories"
        >
          Back to categories
        </button>
      </div>

      <div
        id="valentines-category-grid"
        class="grid gap-5 md:grid-cols-6"
      >
        <button
          v-for="(category, index) in categories"
          :key="category.id"
          type="button"
          class="category-card group min-h-[16rem] rounded-[2rem] border border-rose-100 bg-white/85 p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 md:col-span-2"
          :class="[
            categoryGridClasses[index],
            expandedCategory && expandedCategory !== category.id ? 'opacity-45' : 'opacity-100',
            categoriesInView ? 'category-card-visible' : ''
          ]"
          :style="{ transitionDelay: categoriesInView ? `${index * 150}ms` : '0ms' }"
          @click="selectCategory(category.id)"
        >
          <div
            class="category-illustration mb-6 flex h-20 w-20 items-center justify-center rounded-3xl text-sm font-black uppercase tracking-[0.18em] text-white shadow-lg transition duration-300 group-hover:scale-105"
            :class="category.illustrationClass"
          >
            {{ category.shortLabel }}
          </div>
          <h3 class="text-xl font-semibold text-slate-950">{{ category.name }}</h3>
          <p class="mt-2 text-sm leading-6 text-slate-600">{{ category.tagline }}</p>
          <p class="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
            {{ categoryProductCounts[category.id] }} picks
          </p>
        </button>
      </div>

      <Transition
        enter-active-class="transition duration-300 ease-out"
        enter-from-class="translate-y-4 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-200 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="translate-y-4 opacity-0"
      >
        <div
          v-if="expandedCategory && selectedCategory"
          id="expanded-gifts"
          class="mt-8 rounded-[2rem] border border-rose-100 bg-white/90 p-5 shadow-xl shadow-rose-100/60 sm:p-7"
        >
          <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.28em] text-rose-400">Now browsing</p>
              <h3 class="mt-2 text-2xl font-semibold text-slate-950">{{ selectedCategory.name }}</h3>
              <p class="mt-1 text-sm text-slate-600">{{ selectedCategory.tagline }}</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="tier in priceTiers"
                :key="tier.key"
                type="button"
                class="rounded-full border px-4 py-2 text-xs font-semibold transition"
                :class="activePriceTier === tier.key ? 'border-rose-500 bg-rose-500 text-white shadow-sm' : 'border-rose-100 bg-rose-50 text-rose-600 hover:border-rose-300'"
                @click="activePriceTier = tier.key"
              >
                {{ tier.label }}
              </button>
            </div>
          </div>

          <div v-if="productsPending" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="index in 6" :key="index" class="h-72 animate-pulse rounded-3xl bg-rose-50"></div>
          </div>
          <div v-else-if="productsError" class="mt-8 rounded-3xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700">
            We could not load gifts right now.
            <button type="button" class="ml-2 underline" @click="refreshProducts()">Try again</button>
          </div>
          <div v-else-if="!expandedProducts.length" class="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-sm font-semibold text-slate-600">
            No gifts match this price tier yet. Try another range.
          </div>
          <div v-else class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <article
              v-for="(product, index) in expandedProducts"
              :key="`${selectedCategory.id}-${product.id}`"
              class="minimal-product group relative overflow-hidden rounded-3xl border border-rose-100 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-100"
            >
              <NuxtLink :to="product.link || `/products/${product.id}`" class="block">
                <div class="relative aspect-square overflow-hidden rounded-[1.35rem] bg-rose-50">
                  <img
                    :src="product.image || placeholderImage"
                    :alt="product.name"
                    loading="lazy"
                    class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span
                    v-if="index < 3"
                    class="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-rose-600 shadow-sm"
                  >
                    Bestseller
                  </span>
                  <div class="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                    <span class="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-950">
                      {{ formatCurrency(product.price) }}
                    </span>
                    <button
                      type="button"
                      class="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-semibold text-rose-500 shadow-sm"
                      :aria-label="`Save ${product.name} to wishlist`"
                      @click.prevent
                    >
                      &#9825;
                    </button>
                  </div>
                </div>
                <h4 class="px-2 pb-2 pt-4 text-base font-semibold leading-6 text-slate-950">{{ product.name }}</h4>
              </NuxtLink>
            </article>
          </div>
        </div>
      </Transition>
    </section>

    <button
      v-if="isHeroCollapsed"
      type="button"
      class="fixed bottom-6 right-5 z-30 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-2xl shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
      @click="openQuiz"
    >
      Find my gift
    </button>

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
        class="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 px-4 py-6 backdrop-blur-sm sm:px-6"
        @click.self="closeQuiz"
      >
        <div class="mx-auto min-h-full max-w-5xl rounded-[2rem] bg-gradient-to-br from-white via-rose-50 to-amber-50 p-5 shadow-2xl sm:p-8">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-rose-400">Gift finder</p>
              <h2 class="mt-2 text-2xl font-semibold text-slate-950">Find a gift that feels personal</h2>
            </div>
            <button
              type="button"
              class="rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-rose-600"
              @click="closeQuiz"
            >
              Close
            </button>
          </div>

          <div class="mt-8 flex items-center gap-3">
            <span
              v-for="step in 3"
              :key="step"
              class="h-2.5 flex-1 rounded-full transition"
              :class="step - 1 <= Math.min(quizStep, 2) ? 'bg-rose-500' : 'bg-rose-100'"
            ></span>
            <span class="text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
              {{ Math.min(quizStep + 1, 3) }}/3
            </span>
          </div>

          <div v-if="quizStep < quizQuestions.length" class="mt-10">
            <h3 class="text-3xl font-semibold text-slate-950">{{ currentQuizQuestion.question }}</h3>
            <div
              class="mt-7 grid gap-4"
              :class="currentQuizQuestion.kind === 'pill' ? 'sm:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-4'"
            >
              <button
                v-for="option in currentQuizQuestion.options"
                :key="option.value"
                type="button"
                class="rounded-3xl border bg-white/85 p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-rose-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                :class="quizAnswers[currentQuizQuestion.key] === option.value ? 'border-rose-500 ring-2 ring-rose-200' : 'border-rose-100'"
                @click="selectQuizOption(option.value)"
              >
                <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-sm font-black uppercase tracking-[0.18em] text-rose-600">
                  {{ option.initials }}
                </span>
                <span class="mt-4 block text-lg font-semibold text-slate-950">{{ option.label }}</span>
                <span v-if="option.description" class="mt-2 block text-sm leading-6 text-slate-600">{{ option.description }}</span>
              </button>
            </div>
          </div>

          <div v-else class="mt-10">
            <div class="rounded-[2rem] border border-rose-100 bg-white/80 p-6 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-[0.3em] text-rose-400">Your shortlist</p>
              <h3 class="mt-3 text-3xl font-semibold text-slate-950">
                Gifts for {{ quizAnswers.recipient || 'someone special' }}
              </h3>
              <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Based on a {{ quizAnswers.vibe || 'thoughtful' }} vibe and a {{ budgetLabel }} budget.
              </p>
            </div>

            <div v-if="productsPending" class="mt-8 grid gap-5 md:grid-cols-2">
              <div v-for="index in 4" :key="index" class="h-64 animate-pulse rounded-3xl bg-white/70"></div>
            </div>
            <div v-else class="mt-8 grid gap-5 md:grid-cols-2">
              <article
                v-for="(product, index) in quizResultProducts"
                :key="`quiz-${product.id}`"
                class="grid gap-4 rounded-3xl border border-rose-100 bg-white p-4 shadow-sm sm:grid-cols-[9rem,1fr]"
              >
                <NuxtLink :to="product.link || `/products/${product.id}`" class="block overflow-hidden rounded-2xl bg-rose-50">
                  <img
                    :src="product.image || placeholderImage"
                    :alt="product.name"
                    loading="lazy"
                    class="h-40 w-full object-cover transition duration-500 hover:scale-[1.03] sm:h-full"
                  />
                </NuxtLink>
                <div class="flex flex-col justify-between">
                  <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.2em] text-rose-400">Why this gift</p>
                    <NuxtLink :to="product.link || `/products/${product.id}`" class="mt-2 block text-lg font-semibold text-slate-950">
                      {{ product.name }}
                    </NuxtLink>
                    <p class="mt-2 text-sm leading-6 text-slate-600">{{ whyThisGift(product, index) }}</p>
                  </div>
                  <p class="mt-4 text-sm font-semibold text-rose-600">{{ formatCurrency(product.price) }}</p>
                </div>
              </article>
            </div>

            <div v-if="!productsPending && !quizResultProducts.length" class="mt-8 rounded-3xl border border-rose-100 bg-white/80 p-6 text-center text-sm font-semibold text-slate-600">
              We could not match a shortlist yet. Try a different vibe or budget.
            </div>
          </div>

          <div class="mt-10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              class="rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-600 transition hover:border-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="quizStep === 0"
              @click="goBackInQuiz"
            >
              Back
            </button>
            <button
              v-if="quizStep >= quizQuestions.length"
              type="button"
              class="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-600"
              @click="restartQuiz"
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

type ValentinesResponse = {
  products?: Product[]
  fetchedAt?: number
}

type CategoryId =
  | 'romantic-classics'
  | 'experience-gifts'
  | 'thoughtful-personal'
  | 'sweet-treats'
  | 'cozy-together'

type PriceTierKey = 'all' | 'under-25' | '25-50' | '50-100' | '100-plus'
type QuizAnswerKey = 'recipient' | 'budget' | 'vibe'

type CategoryDefinition = {
  id: CategoryId
  name: string
  tagline: string
  shortLabel: string
  illustrationClass: string
  keywords: string[]
}

type QuizOption = {
  value: string
  label: string
  initials: string
  description?: string
}

type QuizQuestion = {
  key: QuizAnswerKey
  question: string
  kind: 'card' | 'pill'
  options: QuizOption[]
}

const placeholderImage = '/images/placeholder.svg'

const categories: CategoryDefinition[] = [
  {
    id: 'romantic-classics',
    name: 'Romantic Classics',
    tagline: "Timeless gifts they'll treasure",
    shortLabel: 'Rose',
    illustrationClass: 'from-rose-400 to-pink-500',
    keywords: ['romantic', 'romance', 'rose', 'flower', 'floral', 'heart', 'love', 'jewelry', 'necklace', 'ring', 'watch', 'perfume', 'fragrance']
  },
  {
    id: 'experience-gifts',
    name: 'Experience Gifts',
    tagline: 'Make memories together',
    shortLabel: 'Date',
    illustrationClass: 'from-fuchsia-400 to-rose-500',
    keywords: ['experience', 'ticket', 'travel', 'trip', 'spa', 'class', 'dinner', 'date', 'adventure', 'game', 'concert', 'kit']
  },
  {
    id: 'thoughtful-personal',
    name: 'Thoughtful & Personal',
    tagline: 'From the heart',
    shortLabel: 'Note',
    illustrationClass: 'from-pink-400 to-amber-400',
    keywords: ['personal', 'personalized', 'custom', 'monogram', 'card', 'book', 'photo', 'art', 'handmade', 'journal', 'minimal', 'keepsake']
  },
  {
    id: 'sweet-treats',
    name: 'Sweet Treats',
    tagline: 'Indulge together',
    shortLabel: 'Cake',
    illustrationClass: 'from-rose-300 to-red-400',
    keywords: ['chocolate', 'candy', 'sweet', 'dessert', 'cake', 'cookie', 'honey', 'wine', 'coffee', 'tea', 'snack']
  },
  {
    id: 'cozy-together',
    name: 'Cozy Together',
    tagline: 'Nights in, together',
    shortLabel: 'Cozy',
    illustrationClass: 'from-amber-300 to-rose-400',
    keywords: ['cozy', 'blanket', 'pajama', 'robe', 'slipper', 'candle', 'mug', 'home', 'knit', 'sweater', 'pillow', 'throw']
  }
]

const categoryGridClasses = ['', '', '', 'md:col-start-2', 'md:col-start-4']

const priceTiers: Array<{ key: PriceTierKey, label: string, min?: number, max?: number }> = [
  { key: 'all', label: 'All prices' },
  { key: 'under-25', label: 'Under $25', max: 25 },
  { key: '25-50', label: '$25-$50', min: 25, max: 50 },
  { key: '50-100', label: '$50-$100', min: 50, max: 100 },
  { key: '100-plus', label: '$100+', min: 100 }
]

const budgetOptions: QuizOption[] = priceTiers
  .filter((tier) => tier.key !== 'all')
  .map((tier) => ({
    value: tier.key,
    label: tier.label,
    initials: tier.label.replace(/[^0-9+]/g, '').slice(0, 3) || '$'
  }))

const quizQuestions: QuizQuestion[] = [
  {
    key: 'recipient',
    question: 'Who are you shopping for?',
    kind: 'card',
    options: [
      { value: 'Partner', label: 'Partner', initials: 'Pa', description: 'A meaningful gift for your favorite person.' },
      { value: 'Crush', label: 'Crush', initials: 'Cr', description: 'A sweet signal without overdoing it.' },
      { value: 'Best Friend', label: 'Best Friend', initials: 'BF', description: 'A thoughtful pick for your ride-or-die.' },
      { value: 'Myself', label: 'Myself', initials: 'Me', description: 'A little self-love, very deserved.' }
    ]
  },
  {
    key: 'budget',
    question: "What's your budget?",
    kind: 'pill',
    options: budgetOptions
  },
  {
    key: 'vibe',
    question: "What's their vibe?",
    kind: 'card',
    options: [
      { value: 'Classic romantic', label: 'Classic romantic', initials: 'CR', description: 'Rose-colored, timeless, and sentimental.' },
      { value: 'Adventurous', label: 'Adventurous', initials: 'Ad', description: 'For plans, stories, and new memories.' },
      { value: 'Cozy homebody', label: 'Cozy homebody', initials: 'Co', description: 'Soft textures, warm nights, and comfort.' },
      { value: 'Sweet tooth', label: 'Sweet tooth', initials: 'Sw', description: 'Treats, indulgence, and shareable joy.' },
      { value: 'Minimalist', label: 'Minimalist', initials: 'Mi', description: 'Clean, useful, and quietly special.' }
    ]
  }
]

const vibeCategoryMap: Record<string, CategoryId[]> = {
  'Classic romantic': ['romantic-classics', 'thoughtful-personal'],
  Adventurous: ['experience-gifts', 'romantic-classics'],
  'Cozy homebody': ['cozy-together', 'sweet-treats'],
  'Sweet tooth': ['sweet-treats', 'cozy-together'],
  Minimalist: ['thoughtful-personal', 'experience-gifts']
}

const { data: productsData, pending: productsPending, error: productsError, refresh: refreshProducts } = await useAsyncData<ValentinesResponse>(
  'valentines-day-redesign-products',
  () => $fetch<ValentinesResponse>('/api/valentines-products')
)

const { formatCurrency } = useSiteCurrency()

const heroRef = ref<HTMLElement | null>(null)
const categoryGridRef = ref<HTMLElement | null>(null)
const isHeroCollapsed = ref(false)
const categoriesInView = ref(false)
const expandedCategory = ref<CategoryId | null>(null)
const activePriceTier = ref<PriceTierKey>('all')
const now = ref(new Date())
const isQuizOpen = ref(false)
const quizStep = ref(0)
const quizAnswers = ref<Record<QuizAnswerKey, string>>({
  recipient: '',
  budget: '',
  vibe: ''
})

let countdownTimer: ReturnType<typeof setInterval> | null = null
let categoryObserver: IntersectionObserver | null = null

const products = computed(() => productsData.value?.products ?? [])

const valentinesEnd = computed(() => new Date(now.value.getFullYear(), 1, 14, 23, 59, 59))
const deliveryCutoff = computed(() => new Date(now.value.getFullYear(), 1, 12, 23, 59, 59))
const windDownMode = computed(() => now.value.getTime() > valentinesEnd.value.getTime())
const heroHeadline = computed(() =>
  windDownMode.value
    ? "Valentine's has passed - but great gifts never go out of style."
    : 'Find the perfect gift for your Valentine'
)

const countdownMs = computed(() => deliveryCutoff.value.getTime() - now.value.getTime())
const countdownParts = computed(() => {
  const remaining = Math.max(0, countdownMs.value)
  const dayMs = 24 * 60 * 60 * 1000
  const hourMs = 60 * 60 * 1000
  const minuteMs = 60 * 1000
  const days = Math.floor(remaining / dayMs)
  const hours = Math.floor((remaining % dayMs) / hourMs)
  const minutes = Math.floor((remaining % hourMs) / minuteMs)
  return { days, hours, minutes }
})
const countdownPhase = computed<'comfortable' | 'urgent' | 'last-chance' | 'passed'>(() => {
  if (windDownMode.value || countdownMs.value <= 0) return 'passed'
  const daysRemaining = countdownMs.value / (24 * 60 * 60 * 1000)
  if (daysRemaining < 3) return 'last-chance'
  if (daysRemaining <= 5) return 'urgent'
  return 'comfortable'
})
const countdownLabel = computed(() => {
  const { days, hours, minutes } = countdownParts.value
  return `${days}d ${hours}h ${minutes}m left`
})
const countdownLiveText = computed(() =>
  countdownPhase.value === 'passed'
    ? 'Same-day pickup and e-gift cards still available.'
    : `Order by February 12 for guaranteed Valentine's delivery. ${countdownLabel.value}.`
)
const deliveryMessage = computed(() =>
  countdownPhase.value === 'passed'
    ? 'Same-day pickup and e-gift cards still available'
    : "Order by Feb 12 for guaranteed Valentine's delivery"
)
const countdownBannerClass = computed(() => {
  if (countdownPhase.value === 'passed') return 'border-amber-200 bg-amber-50/90 text-amber-800'
  if (countdownPhase.value === 'last-chance') return 'animate-pulse border-red-200 bg-red-50/95 text-red-700'
  if (countdownPhase.value === 'urgent') return 'border-rose-200 bg-rose-100/95 text-rose-700'
  return 'border-rose-100 bg-pink-50/90 text-rose-600'
})

const selectedCategory = computed(() => categories.find((category) => category.id === expandedCategory.value) ?? null)

const normalizeProductText = (product: Product) => [
  product.name,
  product.title,
  product.description,
  product.category,
  product.brand,
  product.vendor,
  product.category_level2,
  product.category_level3,
  product.category_level4,
  ...(product.categoryIds ?? []),
  ...(product.highlights ?? [])
].filter(Boolean).join(' ').toLowerCase()

const scoreProductForCategory = (product: Product, category: CategoryDefinition) => {
  const text = normalizeProductText(product)
  let score = 0
  for (const keyword of category.keywords) {
    if (text.includes(keyword)) score += 2
  }
  if (category.id === 'sweet-treats' && product.price < 35) score += 1
  if (category.id === 'thoughtful-personal' && product.price < 60) score += 1
  if (category.id === 'cozy-together' && product.price >= 25 && product.price < 100) score += 1
  if (category.id === 'romantic-classics' && product.price >= 50) score += 1
  if (category.id === 'experience-gifts' && product.price >= 100) score += 1
  return score
}

const categorizeProduct = (product: Product, index: number): CategoryId => {
  const ranked = categories
    .map((category) => ({ id: category.id, score: scoreProductForCategory(product, category) }))
    .sort((left, right) => right.score - left.score)
  const best = ranked[0]
  if (!best || best.score <= 0) {
    return categories[index % categories.length].id
  }
  return best.id
}

const createCategoryProductGroups = (): Record<CategoryId, Product[]> => ({
  'romantic-classics': [],
  'experience-gifts': [],
  'thoughtful-personal': [],
  'sweet-treats': [],
  'cozy-together': []
})

const productsByCategory = computed<Record<CategoryId, Product[]>>(() => {
  const groups = createCategoryProductGroups()
  products.value.forEach((product, index) => {
    groups[categorizeProduct(product, index)].push(product)
  })

  categories.forEach((category, categoryIndex) => {
    if (groups[category.id].length) return
    groups[category.id] = products.value.filter((_, index) => index % categories.length === categoryIndex).slice(0, 12)
  })

  return groups
})

const categoryProductCounts = computed<Record<CategoryId, number>>(() => {
  return {
    'romantic-classics': productsByCategory.value['romantic-classics'].length,
    'experience-gifts': productsByCategory.value['experience-gifts'].length,
    'thoughtful-personal': productsByCategory.value['thoughtful-personal'].length,
    'sweet-treats': productsByCategory.value['sweet-treats'].length,
    'cozy-together': productsByCategory.value['cozy-together'].length
  }
})

const selectedPriceTier = computed(() => priceTiers.find((tier) => tier.key === activePriceTier.value) ?? priceTiers[0])
const quizBudgetTier = computed(() => priceTiers.find((tier) => tier.key === quizAnswers.value.budget) ?? priceTiers[0])
const productMatchesPriceTier = (product: Product, tierKey: PriceTierKey) => {
  const tier = priceTiers.find((entry) => entry.key === tierKey)
  if (!tier || tier.key === 'all') return true
  if (tier.min !== undefined && product.price < tier.min) return false
  if (tier.max !== undefined && product.price >= tier.max) return false
  return true
}

const expandedProducts = computed(() => {
  if (!expandedCategory.value) return []
  return productsByCategory.value[expandedCategory.value]
    .filter((product) => productMatchesPriceTier(product, activePriceTier.value))
    .slice(0, 12)
})

const currentQuizQuestion = computed(() => quizQuestions[Math.min(quizStep.value, quizQuestions.length - 1)])
const budgetLabel = computed(() => quizBudgetTier.value.label)
const quizResultProducts = computed(() => {
  const mappedCategories = vibeCategoryMap[quizAnswers.value.vibe] ?? ['thoughtful-personal', 'romantic-classics']
  const seen = new Set<string>()
  const shortlist: Product[] = []
  const addProduct = (product: Product) => {
    const key = String(product.id)
    if (seen.has(key)) return
    if (!productMatchesPriceTier(product, quizAnswers.value.budget as PriceTierKey)) return
    seen.add(key)
    shortlist.push(product)
  }

  for (const categoryId of mappedCategories) {
    for (const product of productsByCategory.value[categoryId]) {
      addProduct(product)
    }
  }

  if (shortlist.length < 4) {
    for (const product of products.value) {
      addProduct(product)
      if (shortlist.length >= 6) break
    }
  }

  return shortlist.slice(0, 6)
})

const scrollToCategories = () => {
  if (!import.meta.client) return
  categoryGridRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const selectCategory = async (categoryId: CategoryId) => {
  expandedCategory.value = categoryId
  activePriceTier.value = 'all'
  await nextTick()
  if (!import.meta.client) return
  document.getElementById('expanded-gifts')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const backToCategories = () => {
  expandedCategory.value = null
  activePriceTier.value = 'all'
}

const openQuiz = () => {
  isQuizOpen.value = true
}

const closeQuiz = () => {
  isQuizOpen.value = false
}

const selectQuizOption = (value: string) => {
  const question = currentQuizQuestion.value
  quizAnswers.value = { ...quizAnswers.value, [question.key]: value }
  quizStep.value = Math.min(quizStep.value + 1, quizQuestions.length)
}

const goBackInQuiz = () => {
  quizStep.value = Math.max(0, quizStep.value - 1)
}

const restartQuiz = () => {
  quizStep.value = 0
  quizAnswers.value = {
    recipient: '',
    budget: '',
    vibe: ''
  }
}

const whyThisGift = (product: Product, index: number) => {
  const vibe = quizAnswers.value.vibe || 'thoughtful'
  const recipient = quizAnswers.value.recipient || 'them'
  const reasonByVibe: Record<string, string> = {
    'Classic romantic': `A timeless pick for ${recipient} with just enough romance to feel intentional.`,
    Adventurous: `A gift that can turn into a plan, a story, or a memorable date together.`,
    'Cozy homebody': `Comfort-forward and easy to enjoy during a quiet night in.`,
    'Sweet tooth': `A shareable treat that makes the moment feel celebratory.`,
    Minimalist: `Clean, useful, and thoughtful without feeling overdone.`
  }
  return reasonByVibe[vibe] ?? `A curated pick with enough personality to stand out. ${product.description ? product.description.slice(0, 90) : `It ranked #${index + 1} for your answers.`}`
}

const updateHeroCollapseState = () => {
  if (!heroRef.value) return
  isHeroCollapsed.value = heroRef.value.getBoundingClientRect().bottom < 120
}

watch(isQuizOpen, (open) => {
  if (!import.meta.client) return
  document.documentElement.classList.toggle('overflow-hidden', open)
})

onMounted(() => {
  updateHeroCollapseState()
  window.addEventListener('scroll', updateHeroCollapseState, { passive: true })
  countdownTimer = setInterval(() => {
    now.value = new Date()
  }, 60 * 1000)

  if (typeof IntersectionObserver === 'undefined') {
    categoriesInView.value = true
  } else if (categoryGridRef.value) {
    categoryObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          categoriesInView.value = true
          categoryObserver?.disconnect()
          categoryObserver = null
        }
      },
      { threshold: 0.2 }
    )
    categoryObserver.observe(categoryGridRef.value)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('scroll', updateHeroCollapseState)
    document.documentElement.classList.remove('overflow-hidden')
  }
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  categoryObserver?.disconnect()
})
</script>

<style scoped>
.valentine-hero {
  animation: hero-fade 700ms ease-out both;
}

.floating-heart {
  position: absolute;
  color: rgba(244, 63, 94, 0.28);
  font-size: 3rem;
  line-height: 1;
  animation: float-heart 7s ease-in-out infinite;
}

.floating-heart-one {
  left: 8%;
  top: 18%;
}

.floating-heart-two {
  right: 12%;
  top: 12%;
  animation-delay: 1.2s;
}

.floating-heart-three {
  bottom: 18%;
  left: 45%;
  animation-delay: 2.1s;
}

.ribbon {
  position: absolute;
  width: 13rem;
  height: 5rem;
  border: 0.45rem solid rgba(251, 113, 133, 0.22);
  border-left-color: transparent;
  border-bottom-color: transparent;
  border-radius: 9999px;
  animation: curl-ribbon 8s ease-in-out infinite;
}

.ribbon-one {
  left: 16%;
  bottom: 13%;
  transform: rotate(-16deg);
}

.ribbon-two {
  right: 8%;
  bottom: 24%;
  transform: rotate(28deg);
  animation-delay: 1.6s;
}

.gift-box {
  width: 18rem;
  height: 18rem;
}

.gift-body {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  width: 15rem;
  height: 11rem;
  transform: translateX(-50%);
  border-radius: 1.75rem;
  background: linear-gradient(135deg, #fb7185, #f43f5e);
  box-shadow: 0 2rem 4rem rgba(244, 63, 94, 0.25);
}

.gift-lid {
  position: absolute;
  left: 50%;
  top: 4.25rem;
  z-index: 3;
  width: 16rem;
  height: 4rem;
  transform: translateX(-50%);
  transform-origin: left bottom;
  border-radius: 1.35rem;
  background: linear-gradient(135deg, #fecdd3, #fb7185);
  animation: gift-open 3.8s ease-in-out infinite;
}

.gift-ribbon-vertical,
.gift-ribbon-horizontal {
  position: absolute;
  background: rgba(255, 255, 255, 0.5);
}

.gift-ribbon-vertical {
  left: 50%;
  top: 0;
  width: 2.4rem;
  height: 100%;
  transform: translateX(-50%);
}

.gift-ribbon-horizontal {
  left: 0;
  top: 3.7rem;
  width: 100%;
  height: 2.2rem;
}

.gift-bow {
  position: absolute;
  top: 2.7rem;
  z-index: 4;
  width: 4.5rem;
  height: 3rem;
  border: 0.8rem solid #f43f5e;
  background: rgba(255, 255, 255, 0.2);
}

.gift-bow-left {
  left: 5rem;
  border-radius: 9999px 9999px 0 9999px;
  transform: rotate(-18deg);
}

.gift-bow-right {
  right: 5rem;
  border-radius: 9999px 9999px 9999px 0;
  transform: rotate(18deg);
}

.gift-reveal {
  position: absolute;
  left: 50%;
  top: 1.4rem;
  z-index: 2;
  width: 16rem;
  transform: translate(-50%, 2rem);
  opacity: 0;
  animation: reveal-message 3.8s ease-in-out infinite;
}

.category-card {
  opacity: 0;
  transform: scale(0.9) translateY(1rem);
}

.category-card-visible {
  opacity: 1;
  transform: scale(1) translateY(0);
}

.category-illustration {
  position: relative;
  overflow: hidden;
  background-image: linear-gradient(135deg, var(--tw-gradient-stops));
}

.category-illustration::after {
  position: absolute;
  inset: auto -20% -35% 20%;
  height: 70%;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.28);
  content: "";
  animation: icon-bob 3.5s ease-in-out infinite;
}

@keyframes hero-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes float-heart {
  0%,
  100% {
    transform: translateY(0) rotate(-8deg);
  }
  50% {
    transform: translateY(-1.4rem) rotate(8deg);
  }
}

@keyframes curl-ribbon {
  0%,
  100% {
    opacity: 0.55;
    transform: translateY(0) rotate(var(--tw-rotate, 0deg));
  }
  50% {
    opacity: 0.9;
    transform: translateY(-0.8rem) rotate(var(--tw-rotate, 0deg));
  }
}

@keyframes gift-open {
  0%,
  25% {
    transform: translateX(-50%) rotate(0deg);
  }
  48%,
  74% {
    transform: translateX(-62%) translateY(-2.6rem) rotate(-13deg);
  }
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
}

@keyframes reveal-message {
  0%,
  28% {
    opacity: 0;
    transform: translate(-50%, 2rem) scale(0.94);
  }
  45%,
  76% {
    opacity: 1;
    transform: translate(-50%, -2.3rem) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, 2rem) scale(0.94);
  }
}

@keyframes icon-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-0.45rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .valentine-hero,
  .floating-heart,
  .ribbon,
  .gift-lid,
  .gift-reveal,
  .category-illustration::after {
    animation: none !important;
  }

  .gift-lid {
    transform: translateX(-50%) translateY(-1.8rem) rotate(-8deg);
  }

  .gift-reveal {
    opacity: 1;
    transform: translate(-50%, -2.3rem) scale(1);
  }

  .category-card,
  .category-card-visible,
  .minimal-product,
  img,
  button {
    transition: none !important;
  }
}
</style>
