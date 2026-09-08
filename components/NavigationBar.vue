<template>
  <div>
    <header
      ref="headerRef"
      class="fixed inset-x-0 z-40 bg-white/90 backdrop-blur"
      :style="{ top: headerTopOffset }"
    >
      <nav class="mx-auto flex max-w-7xl items-center px-4 py-4 sm:px-6 lg:px-8">
        <NuxtLink
          to="/"
          class="flex flex-1 items-center gap-2 text-xl font-semibold text-primary-600"
          @click="handleNavClick"
        >
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-600">
            <ShoppingBagIcon class="h-6 w-6" />
          </span>
          Commerce Demo
        </NuxtLink>
        <div class="hidden flex-1 items-center justify-center gap-8 text-sm font-medium md:flex">
          <NuxtLink
            v-for="item in navigation"
            :key="item.href"
            :to="item.href"
            :class="['inline-flex items-center gap-2', desktopLinkClass(item.href)]"
            @click="handleNavClick"
          >
            <component
              :is="item.icon"
              v-if="item.icon"
              class="h-4 w-4 text-rose-500"
              aria-hidden="true"
            />
            {{ item.label }}
          </NuxtLink>
        </div>
        <div class="flex flex-1 items-center justify-end gap-4">
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-primary-500 hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            aria-label="Search products"
            @click="openOverlay"
          >
            <MagnifyingGlassIcon class="h-5 w-5" />
          </button>
          <NuxtLink
            :to="cartHref"
            class="relative inline-flex items-center rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-md"
            @click="handleNavClick"
          >
            <ShoppingCartIcon class="mr-2 h-5 w-5" />
            Cart
            <span
              v-if="totalItems"
              class="ml-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-white px-2 text-xs font-semibold text-primary-600"
            >
              {{ totalItems }}
            </span>
          </NuxtLink>
          <button
            type="button"
            class="hidden h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-primary-500 hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 md:inline-flex"
            aria-label="Preview cart"
            :aria-expanded="isCartDrawerOpen"
            @click="openCartDrawer"
          >
            <ChevronDownIcon class="h-5 w-5" />
          </button>
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-primary-500 hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 md:hidden"
            :aria-expanded="isMobileMenuOpen"
            aria-label="Toggle navigation menu"
            @click="toggleMobileMenu"
          >
            <Bars3Icon class="h-6 w-6" v-if="!isMobileMenuOpen" />
            <XMarkIcon class="h-6 w-6" v-else />
          </button>
        </div>
      </nav>
    </header>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-x-4"
      enter-to-class="opacity-100 translate-x-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-x-0"
      leave-to-class="opacity-0 translate-x-4"
    >
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm md:hidden"
        @click.self="closeMobileMenu"
      >
        <div class="absolute right-0 top-0 flex h-full w-72 max-w-[80%] flex-col border-l border-slate-200 bg-white shadow-2xl">
          <div class="flex items-center justify-between border-b border-slate-200 px-4 py-4">
            <span class="text-sm font-semibold text-slate-700">Menu</span>
            <button
              type="button"
              class="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              aria-label="Close navigation menu"
              @click="closeMobileMenu"
            >
              <XMarkIcon class="h-5 w-5" />
            </button>
          </div>
          <nav class="flex flex-col gap-1 p-4">
            <NuxtLink
              v-for="item in navigation"
              :key="item.href"
              :to="item.href"
              :class="mobileLinkClass(item.href)"
              @click="handleNavClick"
            >
              <span class="flex items-center gap-2">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                  class="h-4 w-4 text-rose-500"
                  aria-hidden="true"
                />
                {{ item.label }}
              </span>
              <span aria-hidden="true" class="text-sm text-slate-400">&gt;</span>
            </NuxtLink>
          </nav>
        </div>
      </div>
    </Transition>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <section
        v-if="isOverlayOpen"
        ref="overlaySectionRef"
        class="fixed inset-x-0 bottom-0 z-50 overflow-y-auto border-t border-slate-200 bg-white/95 backdrop-blur"
        :style="{ top: overlayOffset }"
        @scroll.passive="handleOverlayScroll"
      >
        <div class="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div class="relative flex-1">
              <MagnifyingGlassIcon class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                name="overlay-search"
                inputmode="search"
                enterkeyhint="search"
                class="h-12 w-full rounded-full border border-slate-200 bg-white/90 pl-12 pr-14 text-base text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                placeholder="Search the catalog"
                autocomplete="off"
                spellcheck="false"
                @focus="handleSearchInputFocus"
              />
              <button
                v-if="searchQuery"
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:text-slate-600"
                aria-label="Clear search"
                @click="clearSearch"
              >
                <XMarkIcon class="h-5 w-5" />
              </button>
            </div>
            <button
              type="button"
              class="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              @click="closeOverlay"
            >
              <XMarkIcon class="h-5 w-5" />
              Close
            </button>
          </div>

          <div class="flex flex-col gap-6">
            <div v-if="hasMinimumQuery" class="flex flex-col gap-6 lg:flex-row">
              <aside
                v-if="isDesktop || isFilterPanelOpen"
                class="sticky top-6 flex flex-col gap-6 self-start rounded-2xl border border-slate-200 bg-white/70 p-4 lg:w-64 lg:border-0 lg:bg-transparent lg:p-0"
              >
                <div class="flex items-center justify-between">
                  <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Filters</p>
                  <button
                    v-if="hasActiveFilters"
                    type="button"
                    class="text-xs font-semibold text-primary-600 hover:text-primary-500"
                    @click="clearAllFilters"
                  >
                    Clear all
                  </button>
                </div>
                <div v-if="showCategoryFilter">
                  <div class="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center gap-2 rounded text-xs font-semibold uppercase tracking-wide text-slate-500 transition hover:text-slate-700"
                      :aria-expanded="!isFacetCollapsed('category')"
                      @click="toggleFacetCollapsed('category')"
                    >
                      <ChevronDownIcon class="h-3 w-3 shrink-0 transition-transform" :class="isFacetCollapsed('category') ? '-rotate-90' : ''" />
                      <span>Categories</span>
                      <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{{ categoryOptions.length }}</span>
                      <span v-if="selectedCategories.length" class="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-primary-700">{{ selectedCategories.length }} selected</span>
                    </button>
                    <button
                      v-if="selectedCategories.length"
                      type="button"
                      class="shrink-0 text-xs font-semibold text-primary-600 hover:text-primary-500"
                      @click="clearCategoryFilter"
                    >
                      Clear
                    </button>
                  </div>
                  <div v-show="!isFacetCollapsed('category')" class="mt-3 space-y-1 rounded-2xl border border-slate-200 bg-white/80 p-2">
                    <button
                      v-for="category in visibleCategoryOptions"
                      :key="category"
                      type="button"
                      class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition"
                      :class="selectedCategories.includes(category)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-100'"
                      @click="toggleCategoryFilter(category)"
                    >
                      <span class="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          class="h-4 w-4 shrink-0 rounded-full border"
                          :class="selectedCategories.includes(category)
                            ? 'border-primary-600 bg-primary-600'
                            : 'border-slate-300 bg-white'"
                        ></span>
                        <span class="truncate">{{ category }}</span>
                      </span>
                      <span v-if="categoryCounts[category]" class="shrink-0 text-xs text-slate-400">{{ categoryCounts[category] }}</span>
                    </button>
                    <button
                      v-if="categoryOptions.length > FACET_PREVIEW_LIMIT"
                      type="button"
                      class="mt-1 flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-primary-600 transition hover:bg-primary-50 hover:text-primary-700"
                      @click="toggleFacetExpanded('category')"
                    >
                      <span>{{ isFacetExpanded('category') ? 'Show less' : `Show all (${categoryOptions.length})` }}</span>
                      <ChevronDownIcon class="h-3 w-3 transition-transform" :class="isFacetExpanded('category') ? 'rotate-180' : ''" />
                    </button>
                  </div>
                </div>
                <div v-if="showColorFilter">
                  <div class="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center gap-2 rounded text-xs font-semibold uppercase tracking-wide text-slate-500 transition hover:text-slate-700"
                      :aria-expanded="!isFacetCollapsed('color')"
                      @click="toggleFacetCollapsed('color')"
                    >
                      <ChevronDownIcon class="h-3 w-3 shrink-0 transition-transform" :class="isFacetCollapsed('color') ? '-rotate-90' : ''" />
                      <span>Colors</span>
                      <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{{ colorOptions.length }}</span>
                      <span v-if="selectedColors.length" class="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-primary-700">{{ selectedColors.length }} selected</span>
                    </button>
                    <button
                      v-if="selectedColors.length"
                      type="button"
                      class="shrink-0 text-xs font-semibold text-primary-600 hover:text-primary-500"
                      @click="clearColorFilter"
                    >
                      Clear
                    </button>
                  </div>
                  <div v-show="!isFacetCollapsed('color')" class="mt-3 space-y-1 rounded-2xl border border-slate-200 bg-white/80 p-2">
                    <button
                      v-for="color in visibleColorOptions"
                      :key="color"
                      type="button"
                      class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition"
                      :class="selectedColors.includes(color)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-100'"
                      @click="toggleColorFilter(color)"
                    >
                      <span class="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          class="h-4 w-4 shrink-0 rounded-full border"
                          :class="selectedColors.includes(color)
                            ? 'border-primary-600 bg-primary-600'
                            : 'border-slate-300 bg-white'"
                        ></span>
                        <span class="truncate">{{ color }}</span>
                      </span>
                      <span v-if="colorCounts[color]" class="shrink-0 text-xs text-slate-400">{{ colorCounts[color] }}</span>
                    </button>
                    <button
                      v-if="colorOptions.length > FACET_PREVIEW_LIMIT"
                      type="button"
                      class="mt-1 flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-primary-600 transition hover:bg-primary-50 hover:text-primary-700"
                      @click="toggleFacetExpanded('color')"
                    >
                      <span>{{ isFacetExpanded('color') ? 'Show less' : `Show all (${colorOptions.length})` }}</span>
                      <ChevronDownIcon class="h-3 w-3 transition-transform" :class="isFacetExpanded('color') ? 'rotate-180' : ''" />
                    </button>
                  </div>
                </div>
                <div v-if="showMaterialFilter">
                  <div class="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center gap-2 rounded text-xs font-semibold uppercase tracking-wide text-slate-500 transition hover:text-slate-700"
                      :aria-expanded="!isFacetCollapsed('material')"
                      @click="toggleFacetCollapsed('material')"
                    >
                      <ChevronDownIcon class="h-3 w-3 shrink-0 transition-transform" :class="isFacetCollapsed('material') ? '-rotate-90' : ''" />
                      <span>Materials</span>
                      <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{{ materialOptions.length }}</span>
                      <span v-if="selectedMaterials.length" class="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-primary-700">{{ selectedMaterials.length }} selected</span>
                    </button>
                    <button
                      v-if="selectedMaterials.length"
                      type="button"
                      class="shrink-0 text-xs font-semibold text-primary-600 hover:text-primary-500"
                      @click="clearMaterialFilter"
                    >
                      Clear
                    </button>
                  </div>
                  <div v-show="!isFacetCollapsed('material')" class="mt-3 space-y-1 rounded-2xl border border-slate-200 bg-white/80 p-2">
                    <button
                      v-for="material in visibleMaterialOptions"
                      :key="material"
                      type="button"
                      class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition"
                      :class="selectedMaterials.includes(material)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-100'"
                      @click="toggleMaterialFilter(material)"
                    >
                      <span class="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          class="h-4 w-4 shrink-0 rounded-full border"
                          :class="selectedMaterials.includes(material)
                            ? 'border-primary-600 bg-primary-600'
                            : 'border-slate-300 bg-white'"
                        ></span>
                        <span class="truncate">{{ material }}</span>
                      </span>
                      <span v-if="materialCounts[material]" class="shrink-0 text-xs text-slate-400">{{ materialCounts[material] }}</span>
                    </button>
                    <button
                      v-if="materialOptions.length > FACET_PREVIEW_LIMIT"
                      type="button"
                      class="mt-1 flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-primary-600 transition hover:bg-primary-50 hover:text-primary-700"
                      @click="toggleFacetExpanded('material')"
                    >
                      <span>{{ isFacetExpanded('material') ? 'Show less' : `Show all (${materialOptions.length})` }}</span>
                      <ChevronDownIcon class="h-3 w-3 transition-transform" :class="isFacetExpanded('material') ? 'rotate-180' : ''" />
                    </button>
                  </div>
                </div>
                <div v-if="showSizeFilter">
                  <div class="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center gap-2 rounded text-xs font-semibold uppercase tracking-wide text-slate-500 transition hover:text-slate-700"
                      :aria-expanded="!isFacetCollapsed('size')"
                      @click="toggleFacetCollapsed('size')"
                    >
                      <ChevronDownIcon class="h-3 w-3 shrink-0 transition-transform" :class="isFacetCollapsed('size') ? '-rotate-90' : ''" />
                      <span>Sizes</span>
                      <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{{ sizeOptions.length }}</span>
                      <span v-if="selectedSizes.length" class="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-primary-700">{{ selectedSizes.length }} selected</span>
                    </button>
                    <button
                      v-if="selectedSizes.length"
                      type="button"
                      class="shrink-0 text-xs font-semibold text-primary-600 hover:text-primary-500"
                      @click="clearSizeFilter"
                    >
                      Clear
                    </button>
                  </div>
                  <div v-show="!isFacetCollapsed('size')" class="mt-3 space-y-1 rounded-2xl border border-slate-200 bg-white/80 p-2">
                    <button
                      v-for="size in visibleSizeOptions"
                      :key="size"
                      type="button"
                      class="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition"
                      :class="selectedSizes.includes(size)
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-700 hover:bg-slate-100'"
                      @click="toggleSizeFilter(size)"
                    >
                      <span class="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          class="h-4 w-4 shrink-0 rounded-full border"
                          :class="selectedSizes.includes(size)
                            ? 'border-primary-600 bg-primary-600'
                            : 'border-slate-300 bg-white'"
                        ></span>
                        <span class="truncate">{{ size }}</span>
                      </span>
                      <span v-if="sizeCounts[size]" class="shrink-0 text-xs text-slate-400">{{ sizeCounts[size] }}</span>
                    </button>
                    <button
                      v-if="sizeOptions.length > FACET_PREVIEW_LIMIT"
                      type="button"
                      class="mt-1 flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-primary-600 transition hover:bg-primary-50 hover:text-primary-700"
                      @click="toggleFacetExpanded('size')"
                    >
                      <span>{{ isFacetExpanded('size') ? 'Show less' : `Show all (${sizeOptions.length})` }}</span>
                      <ChevronDownIcon class="h-3 w-3 transition-transform" :class="isFacetExpanded('size') ? 'rotate-180' : ''" />
                    </button>
                  </div>
                </div>
                <div>
                  <div class="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      class="flex min-w-0 flex-1 items-center gap-2 rounded text-xs font-semibold uppercase tracking-wide text-slate-500 transition hover:text-slate-700"
                      :aria-expanded="!isFacetCollapsed('price')"
                      @click="toggleFacetCollapsed('price')"
                    >
                      <ChevronDownIcon class="h-3 w-3 shrink-0 transition-transform" :class="isFacetCollapsed('price') ? '-rotate-90' : ''" />
                      <span>Price</span>
                      <span v-if="hasCustomPriceRange" class="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-semibold normal-case tracking-normal text-primary-700">{{ formatPrice(selectedPriceMin) }} – {{ formatPrice(selectedPriceMax) }}</span>
                    </button>
                    <button
                      v-if="hasCustomPriceRange"
                      type="button"
                      class="shrink-0 text-xs font-semibold text-primary-600 hover:text-primary-500"
                      @click="resetPriceFilter"
                    >
                      Reset
                    </button>
                  </div>
                  <div v-show="!isFacetCollapsed('price')" class="mt-3 space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-4">
                    <div class="flex items-center justify-between text-sm font-semibold text-slate-700">
                      <span>{{ formatPrice(selectedPriceMin) }}</span>
                      <span class="text-slate-400">to</span>
                      <span>{{ formatPrice(selectedPriceMax) }}</span>
                    </div>
                    <div class="relative pt-5 pb-2">
                      <div class="pointer-events-none absolute inset-x-1 top-1/2 h-2 -translate-y-1/2 rounded-full bg-slate-200">
                        <div
                          class="absolute h-2 rounded-full bg-primary-300"
                          :style="{ left: priceFillStyle.left, right: priceFillStyle.right }"
                        />
                      </div>
                      <input
                        type="range"
                        :min="PRICE_SLIDER_MIN"
                        :max="PRICE_SLIDER_MAX"
                        :step="PRICE_SLIDER_STEP"
                        :value="selectedPriceMin"
                        class="range-input absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2 transform cursor-pointer"
                        @input="handleMinPriceInput"
                      />
                      <input
                        type="range"
                        :min="PRICE_SLIDER_MIN"
                        :max="PRICE_SLIDER_MAX"
                        :step="PRICE_SLIDER_STEP"
                        :value="selectedPriceMax"
                        class="range-input absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2 transform cursor-pointer"
                        @input="handleMaxPriceInput"
                      />
                    </div>
                    <div class="flex items-center justify-between text-xs text-slate-500">
                      <span>{{ formatPrice(PRICE_SLIDER_MIN) }}</span>
                      <span>{{ formatPrice(PRICE_SLIDER_MAX) }}</span>
                    </div>
                  </div>
                </div>
              </aside>
              <div class="flex-1">
                <div class="sticky top-0 z-10 -mx-4 px-4 pb-1 pt-2 lg:hidden">
                  <div class="flex items-center justify-end">
                    <button
                      type="button"
                      class="inline-flex items-center gap-2 rounded-full bg-white/95 border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-primary-500 hover:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                      @click="toggleFiltersPanel"
                    >
                      <AdjustmentsHorizontalIcon class="h-5 w-5" />
                      <span>{{ isFilterPanelOpen ? 'Hide filters' : 'Filters' }}</span>
                    </button>
                  </div>
                </div>
                <div
                  v-if="isSearching"
                  class="rounded-2xl border border-slate-200 bg-white/80 px-6 py-12 text-center text-sm text-slate-500"
                >
                  Searching products...
                </div>
                <div
                  v-else-if="searchError"
                  class="rounded-2xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
                >
                  {{ searchError }}
                </div>
                <div v-else class="space-y-4">
                  <div v-if="autocompleteSuggestions.length" class="pointer-events-auto max-w-full px-1 py-2">
                    <div class="flex max-w-full flex-wrap gap-2">
                      <button
                        v-for="suggestion in autocompleteSuggestions"
                        :key="suggestion"
                        type="button"
                        class="inline-flex max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:max-w-[32rem]"
                        @click="applySuggestion(suggestion)"
                      >
                        <MagnifyingGlassIcon class="h-4 w-4 flex-none text-slate-500" />
                        <span class="min-w-0 flex-1 truncate">{{ suggestion }}</span>
                      </button>
                    </div>
                  </div>
                  <div
                    v-if="searchResults.length === 0"
                    class="space-y-6"
                  >
                    <div
                      v-if="searchQuery.trim().length >= 2"
                      class="rounded-2xl border border-slate-200 bg-white/80 px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No products found for "{{ searchQuery.trim() }}".
                      <div
                        v-if="isLoadingNoResultsRecommendations"
                        class="mt-6 text-center text-sm text-slate-500"
                      >
                        Loading best sellers...
                      </div>
                      <div
                        v-else-if="noResultsRecommendations.length"
                        class="mt-6 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-3"
                      >
                        <article
                          v-for="item in noResultsRecommendations"
                          :key="item.id"
                          class="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                          <div class="relative overflow-hidden rounded-xl bg-slate-100">
                            <span
                              v-if="item.product.tag"
                              class="absolute left-3 top-3 z-10 max-w-[75%] truncate rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm ring-1 ring-black/5 backdrop-blur"
                            >
                              {{ item.product.tag }}
                            </span>
                            <img :src="item.product.image || FALLBACK_IMAGE" :alt="item.product.name" class="h-48 w-full object-cover" />
                          </div>
                          <p v-if="item.product.sku" class="mt-3 text-xs font-medium text-slate-500">
                            <CopyToClipboard
                              :text="String(item.product.sku)"
                              title="Copy SKU"
                              :aria-label="`Copy SKU ${item.product.sku} to clipboard`"
                              notify
                              notify-title="Copied"
                              :notify-message="`SKU ${item.product.sku} copied to clipboard.`"
                              class="hover:text-slate-700"
                            >
                              <span>SKU</span>
                              <span class="font-mono">{{ item.product.sku }}</span>
                            </CopyToClipboard>
                          </p>
                          <div class="mt-4">
                            <p class="text-sm font-semibold text-slate-900">
                              {{ item.product.name }}
                            </p>
                            <p v-if="item.product.brand" class="text-xs uppercase tracking-wide text-slate-500">
                              {{ item.product.brand }}
                            </p>
                            <div class="mt-1">
                              <div
                                v-if="item.product.price_before_discount !== null
                                  && item.product.discountPercentage !== null
                                  && item.product.price > 0
                                  && Number(item.product.price_before_discount) > item.product.price"
                                class="flex items-center gap-2"
                              >
                                <span class="text-xs font-semibold text-rose-600">
                                  -{{ Math.round(Number(item.product.discountPercentage ?? 0)) }}%
                                </span>
                                <span class="text-xs font-semibold text-slate-400 line-through">
                                  {{ formatPrice(Number(item.product.price_before_discount)) }}
                                </span>
                              </div>
                              <p class="text-base font-semibold text-primary-600">
                                {{ formatPrice(item.product.price) }}
                              </p>
                            </div>
                            <p class="mt-2 text-xs font-semibold text-emerald-600">
                              Handpicked for you
                            </p>
                          </div>
                          <div class="mt-6 flex flex-row items-center gap-3">
                            <button
                              type="button"
                              class="inline-flex basis-1/3 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 p-2 text-white shadow-sm transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                              :disabled="isAddingToCart[item.id] === true"
                              @click="addNoResultsRecommendationToCart(item)"
                            >
                              <ShoppingCartIcon class="h-5 w-5" />
                              <span class="sr-only">Add to cart</span>
                            </button>
                            <a
                              v-if="item.externalUrl"
                              :href="item.externalUrl"
                              class="inline-flex flex-1 items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
                            >
                              View detail
                            </a>
                            <NuxtLink
                              v-else
                              :to="item.detailUrl || `/products/${item.id}`"
                              class="inline-flex flex-1 items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
                              @click="closeOverlay"
                            >
                              View detail
                            </NuxtLink>
                          </div>
                        </article>
                      </div>
                    </div>
                    <div
                      v-else-if="searchQuery.trim().length === 0"
                      class="space-y-6"
                    >
                      <div
                        v-if="autocompleteSuggestions.length"
                        class="rounded-2xl border border-slate-200 bg-white/80 px-6 py-6 text-center text-sm text-slate-500"
                      >
                        Recent suggestions
                      </div>
                      <RecommendationsCarousel filter-field="homepage" :show-header="false" />
                    </div>
                    <div
                      v-else
                      class="space-y-6"
                    >
                      <div
                        v-if="autocompleteSuggestions.length"
                        class="rounded-2xl border border-slate-200 bg-white/80 px-6 py-6 text-center text-sm text-slate-500"
                      >
                        Recent suggestions
                      </div>
                      <RecommendationsCarousel filter-field="homepage" :show-header="false" />
                    </div>
                  </div>
                  <div
                    v-else
                    class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                  >
	                    <article
	                      v-for="product in searchResults"
	                      :key="product.id"
	                      class="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
	                    >
	                      <div class="relative overflow-hidden rounded-xl bg-slate-100">
	                        <span
	                          v-if="product.tag"
	                          class="absolute left-3 top-3 z-10 max-w-[75%] truncate rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm ring-1 ring-black/5 backdrop-blur"
	                        >
	                          {{ product.tag }}
	                        </span>
	                        <img :src="product.image" :alt="product.name" class="h-48 w-full object-cover" />
	                      </div>
	                      <p v-if="product.sku" class="mt-3 text-xs font-medium text-slate-500">
	                        <CopyToClipboard
	                          :text="product.sku"
	                          title="Copy SKU"
	                          :aria-label="`Copy SKU ${product.sku} to clipboard`"
	                          notify
	                          notify-title="Copied"
	                          :notify-message="`SKU ${product.sku} copied to clipboard.`"
	                          class="hover:text-slate-700"
	                        >
	                          <span>SKU</span>
	                          <span class="font-mono">{{ product.sku }}</span>
	                        </CopyToClipboard>
	                      </p>
		                      <div class="mt-4">
		                        <p class="text-sm font-semibold text-slate-900">
		                          {{ product.name }}
		                        </p>
		                        <p class="text-xs uppercase tracking-wide text-slate-500" v-if="product.brand">
	                          {{ product.brand }}
	                        </p>
	                        <div v-if="product.price !== null" class="mt-1">
                            <div
                              v-if="product.beforePrice !== null
                                && product.discountPercentage !== null
                                && product.price > 0
                                && product.beforePrice > product.price"
                              class="flex items-center gap-2"
                            >
                              <span class="text-xs font-semibold text-rose-600">
                                -{{ Math.round(product.discountPercentage) }}%
                              </span>
                              <span class="text-xs font-semibold text-slate-400 line-through">
                                {{ formatPrice(product.beforePrice) }}
                              </span>
                            </div>
	                          <p class="text-base font-semibold text-primary-600">
	                            {{ formatPrice(product.price) }}
                          </p>
                  </div>
                </div>
                      <div class="mt-6 flex flex-row items-center gap-3">
                        <button
                          type="button"
                          class="inline-flex basis-1/3 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 p-2 text-white shadow-sm transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:bg-slate-300"
                          :disabled="isAddingToCart[product.id] === true"
                          @click="addSearchResultToCart(product)"
                        >
                          <ShoppingCartIcon class="h-5 w-5" />
                          <span class="sr-only">Add to cart</span>
                        </button>
                        <NuxtLink
                          :to="product.link"
                          class="inline-flex flex-1 items-center justify-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
                          @click="closeOverlay"
                        >
                          View detail
                        </NuxtLink>
                      </div>
                    </article>
                  </div>
                  <div class="mt-6 flex flex-col items-center gap-3">
                    <div
                      v-if="canLoadMore"
                      ref="infiniteScrollSentinelRef"
                      class="h-px w-full"
                      aria-hidden="true"
                    />
	                    <p v-if="canLoadMore" class="text-xs text-slate-500">
	                      <span v-if="isLoadingMore">Loading more...</span>
	                      <span v-else>Scroll to load more</span>
	                    </p>
	                  </div>
	                </div>
	              </div>
	            </div>
            <div v-else class="space-y-6">
              <div
                v-if="autocompleteSuggestions.length"
                class="pointer-events-auto max-w-full px-1 py-2"
              >
                <div class="flex max-w-full flex-wrap gap-2">
                  <button
                    v-for="suggestion in autocompleteSuggestions"
                    :key="suggestion"
                    type="button"
                    class="inline-flex max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:max-w-[32rem]"
                    @click="applySuggestion(suggestion)"
                  >
                    <MagnifyingGlassIcon class="h-4 w-4 flex-none text-slate-500" />
                    <span class="min-w-0 flex-1 truncate">{{ suggestion }}</span>
                  </button>
                </div>
              </div>
              <RecommendationsCarousel filter-field="homepage" :show-header="false" />
            </div>
          </div>
        </div>
      </section>
    </Transition>

    <CartDrawer v-model:open="isCartDrawerOpen" :cart-href="cartHref" :checkout-href="checkoutHref" />
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import {
  AdjustmentsHorizontalIcon,
  Bars3Icon,
  ChevronDownIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  XMarkIcon
} from '@heroicons/vue/24/solid'

import type { Product } from '@/types/product'
import { proxiedImageUrl } from '@/utils/proxiedImage'

interface ApiSearchHit {
  id: number | string
  name?: string
  title?: string
  img_link?: string
  link?: string
  beforePrice?: number | string | null
  before_price?: number | string | null
  price_before_discount?: number | string | { amount?: number | string | null } | null
  price?: number | string | null
  discountPercentage?: number | string | null
  discount_percentage?: number | string | null
  discount_percent?: number | string | null
  discountpercentage?: number | string | null
  sku?: string | number | null
  size?: string[] | string | number | null
  color?: string[] | string | null
  colors?: string[] | string | null
  material?: string[] | string | null
  materials?: string[] | string | null
  brand?: string | null
  tag?: string | null
  tags?: string[] | string | null
  vendor?: string | null
  category_id?: string | null
  categories_ids?: string[] | null
}

interface ApiFacetResponse {
  size?: {
    values?: [string, number][]
  }
  color?: {
    values?: [string, number][]
  }
  material?: {
    values?: [string, number][]
  }
}

interface ApiSearchResponse {
  hits?: ApiSearchHit[]
  facets?: ApiFacetResponse
  totalPages?: number
  page?: number
  hitsPerPage?: number
  totalHits?: number
}

interface SearchHit {
  id: string
  name: string
  image: string
  link: string
  beforePrice: number | null
  price: number | null
  discountPercentage: number | null
  sku: string | null
  sizes: string[]
  colors: string[]
  materials: string[]
  recoSource: 'internal' | null
  brand: string | null
  tag: string | null
  categories: string[]
}

interface RecommendationResponse {
  title: string
  items: Array<{
    id: string
    product: Product
    detailUrl?: string
    externalUrl?: string
  }>
}

interface NoResultsRecommendationItem {
  id: string
  product: Product
  detailUrl: string | null
  externalUrl: string | null
}

const SEARCH_ENDPOINT = '/search-api/search'
const AUTOCOMPLETE_ENDPOINT = '/autocomplete-api/autocomplete'
const AUTOCOMPLETE_STORAGE_KEY = 'header-search-autocomplete-suggestions'
const FALLBACK_IMAGE = '/images/placeholder.svg'
const PRICE_SLIDER_MIN = 0
const PRICE_SLIDER_MAX = 500
const PRICE_SLIDER_STEP = 5
const SEARCH_HITS_PER_PAGE = 24

const props = withDefaults(defineProps<{
  topOffset?: string
}>(), {
  topOffset: '0px'
})

const cart = useCart()
const { totalItems } = cart
const activeVendor = useState<string>('active-vendor', () => '')

type NavigationItem = {
  label: string
  href: string
  icon?: Component
}

const withVendorPrefix = (href: string) => {
  const vendor = activeVendor.value?.trim()
  if (!vendor) return href
  const suffix = href === '/' ? '' : href
  return `/v/${encodeURIComponent(vendor)}${suffix}`
}

const cartHref = computed(() => withVendorPrefix('/cart'))
const checkoutHref = computed(() => withVendorPrefix('/checkout'))

const navigation = computed<NavigationItem[]>(() => [
  { label: 'Home', href: withVendorPrefix('/') },
  { label: 'Categories', href: withVendorPrefix('/categories') },
  { label: 'Valentines', href: withVendorPrefix('/valentines-day'), icon: HeartIcon }
])

const route = useRoute()

const isActiveLink = (href: string) => route.path === href

const desktopLinkClass = (href: string) =>
  [
    'transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
    isActiveLink(href) ? 'text-primary-600' : 'text-slate-600 hover:text-primary-600'
  ].join(' ')

const mobileLinkClass = (href: string) =>
  [
    'flex items-center justify-between rounded-xl px-4 py-3 text-base font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
    isActiveLink(href)
      ? 'bg-primary-50 text-primary-700'
      : 'text-slate-700 hover:bg-primary-50 hover:text-primary-700'
  ].join(' ')

const headerRef = ref<HTMLElement | null>(null)
const overlaySectionRef = ref<HTMLElement | null>(null)
const overlayOffset = ref('4.5rem')
const searchInputRef = ref<HTMLInputElement | null>(null)
const isOverlayOpen = ref(false)
const isCartDrawerOpen = ref(false)
const isMobileMenuOpen = ref(false)
const isFilterPanelOpen = ref(true)
const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1024)
const searchQuery = ref('')
const searchResults = ref<SearchHit[]>([])
const searchError = ref('')
const isSearching = ref(false)
const isLoadingMore = ref(false)
const sizeOptions = ref<string[]>([])
const colorOptions = ref<string[]>([])
const materialOptions = ref<string[]>([])
const categoryOptions = ref<string[]>([])
const sizeCounts = ref<Record<string, number>>({})
const colorCounts = ref<Record<string, number>>({})
const materialCounts = ref<Record<string, number>>({})
const categoryCounts = ref<Record<string, number>>({})
const FACET_PREVIEW_LIMIT = 8
const expandedFacets = ref<Record<string, boolean>>({})
const collapsedFacets = ref<Record<string, boolean>>({})
const selectedSizes = ref<string[]>([])
const selectedColors = ref<string[]>([])
const selectedMaterials = ref<string[]>([])
const selectedCategories = ref<string[]>([])
const selectedPriceMin = ref(PRICE_SLIDER_MIN)
const selectedPriceMax = ref(PRICE_SLIDER_MAX)
const autocompleteSuggestions = ref<string[]>([])
const noResultsRecommendations = ref<NoResultsRecommendationItem[]>([])
const noResultsRecommendationsTitle = ref('Best sellers')
const isLoadingNoResultsRecommendations = ref(false)
const currentPage = ref(0)
const totalPages = ref(0)
const totalHits = ref(0)
const infiniteScrollSentinelRef = ref<HTMLElement | null>(null)
const infiniteScrollLastPageRequested = ref(-1)

let infiniteScrollObserver: IntersectionObserver | null = null

const disconnectInfiniteScrollObserver = () => {
  if (infiniteScrollObserver) {
    infiniteScrollObserver.disconnect()
    infiniteScrollObserver = null
  }
}

const hasMinimumQuery = computed(() => searchQuery.value.trim().length >= 2)
const headerTopOffset = computed(() => props.topOffset)
const isDesktop = computed(() => viewportWidth.value >= 1024)
const hasCustomPriceRange = computed(
  () => selectedPriceMin.value > PRICE_SLIDER_MIN || selectedPriceMax.value < PRICE_SLIDER_MAX
)
const hasActiveFilters = computed(
  () => selectedSizes.value.length > 0
    || selectedColors.value.length > 0
    || selectedMaterials.value.length > 0
    || selectedCategories.value.length > 0
    || hasCustomPriceRange.value
)
const showCategoryFilter = computed(() => categoryOptions.value.length > 0 || selectedCategories.value.length > 0)
const showColorFilter = computed(() => colorOptions.value.length > 0 || selectedColors.value.length > 0)
const showMaterialFilter = computed(() => materialOptions.value.length > 0 || selectedMaterials.value.length > 0)
const showSizeFilter = computed(() => sizeOptions.value.length > 0 || selectedSizes.value.length > 0)
const isFacetExpanded = (key: string) => expandedFacets.value[key] === true
const toggleFacetExpanded = (key: string) => {
  expandedFacets.value = { ...expandedFacets.value, [key]: !expandedFacets.value[key] }
}
const isFacetCollapsed = (key: string) => collapsedFacets.value[key] === true
const toggleFacetCollapsed = (key: string) => {
  collapsedFacets.value = { ...collapsedFacets.value, [key]: !collapsedFacets.value[key] }
}
const visibleCategoryOptions = computed(() =>
  isFacetExpanded('category') ? categoryOptions.value : categoryOptions.value.slice(0, FACET_PREVIEW_LIMIT)
)
const visibleColorOptions = computed(() =>
  isFacetExpanded('color') ? colorOptions.value : colorOptions.value.slice(0, FACET_PREVIEW_LIMIT)
)
const visibleMaterialOptions = computed(() =>
  isFacetExpanded('material') ? materialOptions.value : materialOptions.value.slice(0, FACET_PREVIEW_LIMIT)
)
const visibleSizeOptions = computed(() =>
  isFacetExpanded('size') ? sizeOptions.value : sizeOptions.value.slice(0, FACET_PREVIEW_LIMIT)
)
const priceFillStyle = computed(() => {
  const span = PRICE_SLIDER_MAX - PRICE_SLIDER_MIN || 1
  const left = ((selectedPriceMin.value - PRICE_SLIDER_MIN) / span) * 100
  const right = ((selectedPriceMax.value - PRICE_SLIDER_MIN) / span) * 100
  return {
    left: `${Math.max(0, Math.min(left, 100))}%`,
    right: `${Math.max(0, Math.min(100 - right, 100))}%`
  }
})

const { formatCurrency } = useSiteCurrency()
const formatPrice = (value: number) => formatCurrency(value)
const saveAutocompleteSuggestions = (suggestions: string[]) => {
  if (!import.meta.client) return
  try {
    localStorage.setItem(AUTOCOMPLETE_STORAGE_KEY, JSON.stringify(suggestions.slice(0, 6)))
  } catch {
    // Ignore storage failures.
  }
}

const restoreAutocompleteSuggestions = () => {
  if (!import.meta.client) return
  try {
    const raw = localStorage.getItem(AUTOCOMPLETE_STORAGE_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return
    autocompleteSuggestions.value = parsed
      .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
      .filter(Boolean)
      .slice(0, 6)
  } catch {
    // Ignore storage failures.
  }
}

const triggerSearchWithFilters = () => {
  if (hasMinimumQuery.value) {
    performSearch(searchQuery.value)
  }
}

const normalizePrice = (value: number | string | null | undefined): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

const normalizeDiscountPercentage = (value: unknown): number | null => {
  const normalized = normalizePrice(value as number | string | null | undefined)
  return normalized !== null && normalized > 0 ? normalized : null
}

const normalizeTag = (value: unknown): string | null => {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : null
  }

  if (Array.isArray(value)) {
    for (const entry of value) {
      const candidate = normalizeTag(entry)
      if (candidate) return candidate
    }
    return null
  }

  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return normalizeTag(record.label) ?? normalizeTag(record.name) ?? null
  }

  return null
}

const normalizeStringList = (value: unknown): string[] => {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) {
    return value.flatMap((entry) => normalizeStringList(entry))
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return [String(value)]
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return []
    const looksLikeJsonArray = trimmed.startsWith('[') && trimmed.endsWith(']')
    const looksLikeQuotedJson = trimmed.startsWith('"') && trimmed.endsWith('"')
    if (looksLikeJsonArray || looksLikeQuotedJson) {
      try {
        const parsed = JSON.parse(trimmed) as unknown
        const parsedList = normalizeStringList(parsed)
        if (parsedList.length) return parsedList
      } catch {
        // Fall back below.
      }
    }
    if (trimmed.includes(',')) {
      const split = trimmed.split(',').map((part) => part.trim()).filter(Boolean)
      if (split.length > 1) return split
    }
    return [trimmed]
  }
  return []
}

const normalizeHit = (hit: ApiSearchHit): SearchHit => ({
  id: String(hit.id),
  name: hit.name?.trim() || hit.title?.trim() || 'Product',
  image: proxiedImageUrl(hit.img_link),
  link: hit.link || `/products/${hit.id}`,
  beforePrice: normalizePrice(hit.beforePrice)
    ?? normalizePrice(hit.before_price)
    ?? (() => {
      const candidate = hit.price_before_discount
      if (candidate && typeof candidate === 'object' && 'amount' in candidate) {
        return normalizePrice((candidate as { amount?: unknown }).amount as number | string | null | undefined)
      }
      return normalizePrice(candidate as number | string | null | undefined)
    })(),
  price: normalizePrice(hit.price),
  discountPercentage: normalizeDiscountPercentage(hit.discountPercentage)
    ?? normalizeDiscountPercentage(hit.discount_percentage)
    ?? normalizeDiscountPercentage(hit.discount_percent)
    ?? normalizeDiscountPercentage(hit.discountpercentage),
  sku: typeof hit.sku === 'string' || typeof hit.sku === 'number' ? String(hit.sku).trim() || null : null,
  sizes: (() => {
    return normalizeStringList(hit.size)
  })(),
  colors: normalizeStringList(hit.color).concat(normalizeStringList(hit.colors))
    .filter((entry, index, list) => list.findIndex((candidate) => candidate.toLowerCase() === entry.toLowerCase()) === index),
  materials: normalizeStringList(hit.material).concat(normalizeStringList(hit.materials))
    .filter((entry, index, list) => list.findIndex((candidate) => candidate.toLowerCase() === entry.toLowerCase()) === index),
  recoSource: 'internal',
  brand: hit.brand?.trim() || null,
  tag: normalizeTag(hit.tag) ?? normalizeTag(hit.tags),
  categories: Array.isArray(hit.categories_ids)
    ? hit.categories_ids.map((entry) => entry?.trim()).filter((entry): entry is string => Boolean(entry))
    : hit.category_id
      ? [hit.category_id.trim()].filter(Boolean)
      : []
})

const isAddingToCart = ref<Record<string, boolean>>({})

let latestRequestId = 0
let debounceTimeout: ReturnType<typeof setTimeout> | null = null
let autocompleteRequestId = 0
let noResultsRecommendationsRequestId = 0
let noResultsRecommendationsKey = ''
let suppressAutocomplete = false

const addSearchResultToCart = async (hit: SearchHit) => {
  const id = String(hit.id).trim()
  if (!id) return
  if (isAddingToCart.value[id]) return

  isAddingToCart.value = { ...isAddingToCart.value, [id]: true }
  try {
    const product = await $fetch<Product>(`/api/products/${encodeURIComponent(id)}`)
    cart.addItem(product)
  } catch (error) {
    console.error('Failed to add search result to cart', { id }, error)
  } finally {
    isAddingToCart.value = { ...isAddingToCart.value, [id]: false }
  }
}

const clearNoResultsRecommendations = () => {
  noResultsRecommendations.value = []
  noResultsRecommendationsTitle.value = 'Best sellers'
  isLoadingNoResultsRecommendations.value = false
  noResultsRecommendationsKey = ''
}

const fetchNoResultsRecommendations = async () => {
  const normalizedVendor = activeVendor.value?.trim() || ''
  const nextKey = JSON.stringify({
    vendor: normalizedVendor || null,
    mode: 'homepage'
  })

  if (nextKey === noResultsRecommendationsKey && noResultsRecommendations.value.length > 0) {
    return
  }

  noResultsRecommendationsKey = nextKey
  const requestId = ++noResultsRecommendationsRequestId
  isLoadingNoResultsRecommendations.value = true

  try {
    const payload = await $fetch<RecommendationResponse>('/api/reco', {
      method: 'POST',
      body: {
        filterField: 'homepage',
        ...(normalizedVendor ? { vendorId: normalizedVendor } : {})
      }
    })

    if (requestId !== noResultsRecommendationsRequestId) {
      return
    }

    noResultsRecommendationsTitle.value = payload.title?.trim() || 'Best sellers'
    noResultsRecommendations.value = (payload.items ?? []).slice(0, 6).map((item) => ({
      id: String(item.id),
      product: item.product,
      detailUrl: item.detailUrl?.trim() || item.product.link?.trim() || `/products/${encodeURIComponent(String(item.id))}`,
      externalUrl: item.externalUrl?.trim() || null
    }))
  } catch (error) {
    if (requestId !== noResultsRecommendationsRequestId) {
      return
    }
    console.error('Failed to load no-results recommendations', error)
    noResultsRecommendations.value = []
    noResultsRecommendationsTitle.value = 'Best sellers'
  } finally {
    if (requestId === noResultsRecommendationsRequestId) {
      isLoadingNoResultsRecommendations.value = false
    }
  }
}

const addNoResultsRecommendationToCart = async (item: NoResultsRecommendationItem) => {
  const id = String(item.id).trim()
  if (!id) return
  if (isAddingToCart.value[id]) return

  isAddingToCart.value = { ...isAddingToCart.value, [id]: true }
  try {
    cart.addItem(item.product)
  } catch (error) {
    console.error('Failed to add recommendation to cart', { id }, error)
  } finally {
    isAddingToCart.value = { ...isAddingToCart.value, [id]: false }
  }
}

const performSearch = async (query: string, options: { page?: number; append?: boolean } = {}) => {
  const trimmed = query.trim()
  const requestId = ++latestRequestId
  const normalizedVendor = activeVendor.value?.trim() || ''
  const requestedPage = options.page ?? 0
  const shouldAppend = Boolean(options.append)

  if (trimmed.length < 2) {
    console.debug('[Search] skip: query too short', { query: trimmed })
    searchResults.value = []
    searchError.value = ''
    isSearching.value = false
    currentPage.value = 0
    totalPages.value = 0
    totalHits.value = 0
    infiniteScrollLastPageRequested.value = -1
    clearNoResultsRecommendations()
    return
  }

  if (!shouldAppend) {
    infiniteScrollLastPageRequested.value = -1
  }

  if (shouldAppend) {
    isLoadingMore.value = true
  } else {
    isSearching.value = true
  }
  searchError.value = ''
  console.debug('[Search] start', {
    query: trimmed,
    vendor: normalizedVendor || null,
    sizes: selectedSizes.value,
    colors: selectedColors.value,
    materials: selectedMaterials.value,
    price: {
      min: selectedPriceMin.value,
      max: selectedPriceMax.value,
      custom: hasCustomPriceRange.value
    },
    page: requestedPage
  })

  try {
    const url = new URL(SEARCH_ENDPOINT, window.location.origin)
    url.searchParams.set('q', trimmed)
    url.searchParams.set('page', String(requestedPage))
    url.searchParams.set('hitsPerPage', String(SEARCH_HITS_PER_PAGE))
    if (normalizedVendor) {
      url.searchParams.set('vendor', normalizedVendor)
    }

    if (selectedSizes.value.length) {
      for (const size of selectedSizes.value) {
        url.searchParams.append('size', size)
      }
    }
    if (selectedColors.value.length) {
      for (const color of selectedColors.value) {
        url.searchParams.append('color', color)
      }
    }
    if (selectedMaterials.value.length) {
      for (const material of selectedMaterials.value) {
        url.searchParams.append('material', material)
      }
    }
    if (selectedCategories.value.length) {
      for (const category of selectedCategories.value) {
        url.searchParams.append('category', category)
      }
    }
    if (hasCustomPriceRange.value) {
      url.searchParams.append('priceMin', String(selectedPriceMin.value))
      url.searchParams.append('priceMax', String(selectedPriceMax.value))
    }

    console.debug('[Search] request', {
      url: url.toString(),
      vendor: normalizedVendor || null,
      sizes: selectedSizes.value,
      colors: selectedColors.value,
      materials: selectedMaterials.value,
      categories: selectedCategories.value,
      priceRange: hasCustomPriceRange.value
        ? { min: selectedPriceMin.value, max: selectedPriceMax.value }
        : null,
      page: requestedPage
    })

    const response = await fetch(url.toString(), {
      cache: 'no-store'
    })

    if (!response.ok) {
      console.error('[Search] response error', {
        status: response.status,
        statusText: response.statusText
      })
      throw new Error(`Search failed with status ${response.status}`)
    }

    const data = (await response.json()) as ApiSearchResponse

    if (requestId !== latestRequestId) {
      console.debug('[Search] stale response ignored', { requestId, latestRequestId })
      return
    }

    const normalizedHits = (data.hits ?? []).map(normalizeHit)
    if (shouldAppend) {
      searchResults.value = [...searchResults.value, ...normalizedHits]
    } else {
      searchResults.value = normalizedHits
      if (normalizedHits.length === 0) {
        void fetchNoResultsRecommendations()
      } else {
        clearNoResultsRecommendations()
      }
    }
    currentPage.value = Number.isFinite(data.page) ? Number(data.page) : requestedPage
    totalPages.value = Number.isFinite(data.totalPages) ? Number(data.totalPages) : 0
    totalHits.value = Number.isFinite(data.totalHits) ? Number(data.totalHits) : searchResults.value.length
    console.debug('[Search] results', {
      totalHits: normalizedHits.length,
      sizeFacetCount: data.facets?.size?.values?.length ?? 0,
      colorsFacetCount: data.facets?.color?.values?.length ?? 0,
      materialsFacetCount: data.facets?.material?.values?.length ?? 0,
      page: currentPage.value,
      totalPages: totalPages.value,
      totalHitsAll: totalHits.value
    })

    const sourceHits = shouldAppend ? searchResults.value : normalizedHits
    const sizesFromFacets =
      data.facets?.size?.values
        ?.map(([label]) => label?.trim())
        .filter((label): label is string => Boolean(label)) ?? []

    const sizesFromHits = Array.from(
      new Set(
        sourceHits
          .flatMap((hit) => hit.sizes.map((size) => size.trim()))
          .filter((size): size is string => Boolean(size))
      )
    ).sort((a, b) => a.localeCompare(b))

    const baseSizeOptions = sizesFromFacets.length > 0 ? sizesFromFacets : sizesFromHits
    sizeOptions.value = selectedSizes.value.length
      ? Array.from(new Set([...baseSizeOptions, ...selectedSizes.value])).sort((a, b) => a.localeCompare(b))
      : baseSizeOptions
    sizeCounts.value = Object.fromEntries(
      (data.facets?.size?.values ?? [])
        .filter(([label]) => Boolean(label?.trim?.()))
        .map(([label, count]) => [String(label).trim(), Number(count) || 0])
    )
    console.debug('[Search] size options', { count: sizeOptions.value.length })

    const colorsFromFacets =
      data.facets?.color?.values
        ?.map(([label]) => label?.trim())
        .filter((label): label is string => Boolean(label)) ?? []

    const colorsFromHits = Array.from(
      new Set(
        sourceHits
          .flatMap((hit) => hit.colors.map((color) => color.trim()))
          .filter((color): color is string => Boolean(color))
      )
    ).sort((a, b) => a.localeCompare(b))

    const baseColorOptions = colorsFromFacets.length > 0 ? colorsFromFacets : colorsFromHits
    colorOptions.value = selectedColors.value.length
      ? Array.from(new Set([...baseColorOptions, ...selectedColors.value])).sort((a, b) => a.localeCompare(b))
      : baseColorOptions
    colorCounts.value = Object.fromEntries(
      (data.facets?.color?.values ?? [])
        .filter(([label]) => Boolean(label?.trim?.()))
        .map(([label, count]) => [String(label).trim(), Number(count) || 0])
    )
    console.debug('[Search] color options', { count: colorOptions.value.length })

    const materialsFromHits = Array.from(
      new Set(
        sourceHits
          .flatMap((hit) => hit.materials.map((material) => material.trim()))
          .filter((material): material is string => Boolean(material))
      )
    ).sort((a, b) => a.localeCompare(b))

    if (materialsFromHits.length > 0) {
      materialOptions.value = selectedMaterials.value.length
        ? Array.from(new Set([...materialsFromHits, ...selectedMaterials.value])).sort((a, b) => a.localeCompare(b))
        : materialsFromHits
    } else {
      const materialsFromFacets =
        data.facets?.material?.values
          ?.map(([label]) => label?.trim())
          .filter((label): label is string => Boolean(label)) ?? []
      materialOptions.value = selectedMaterials.value.length
        ? Array.from(new Set([...materialsFromFacets, ...selectedMaterials.value])).sort((a, b) => a.localeCompare(b))
        : materialsFromFacets
    }
    materialCounts.value = Object.fromEntries(
      (data.facets?.material?.values ?? [])
        .filter(([label]) => Boolean(label?.trim?.()))
        .map(([label, count]) => [String(label).trim(), Number(count) || 0])
    )
    console.debug('[Search] material options', { count: materialOptions.value.length })

    const categoriesFromHits = Array.from(
      new Set(
        sourceHits.flatMap((hit) => hit.categories)
      )
    ).sort((a, b) => a.localeCompare(b))

    if (categoriesFromHits.length > 0) {
      const selected = selectedCategories.value
      categoryOptions.value = selected.length
        ? Array.from(new Set([...categoriesFromHits, ...selected])).sort((a, b) => a.localeCompare(b))
        : categoriesFromHits
    } else {
      categoryOptions.value = selectedCategories.value.slice().sort((a, b) => a.localeCompare(b))
    }
    const categoryCountMap: Record<string, number> = {}
    for (const hit of sourceHits) {
      for (const cat of hit.categories) {
        if (cat) categoryCountMap[cat] = (categoryCountMap[cat] || 0) + 1
      }
    }
    categoryCounts.value = categoryCountMap
    console.debug('[Search] category options', { count: categoryOptions.value.length })
  } catch (error) {
    if (requestId !== latestRequestId) {
      console.debug('[Search] error ignored for stale request', { requestId, latestRequestId })
      return
    }
    console.error('Failed to search products from header search', error)
    searchError.value = 'We were unable to search products right now.'
    searchResults.value = []
    currentPage.value = 0
    totalPages.value = 0
    totalHits.value = 0
    infiniteScrollLastPageRequested.value = -1
    sizeOptions.value = []
    colorOptions.value = []
    materialOptions.value = []
    categoryOptions.value = []
    sizeCounts.value = {}
    colorCounts.value = {}
    materialCounts.value = {}
    categoryCounts.value = {}
    clearNoResultsRecommendations()
  } finally {
    if (requestId === latestRequestId) {
      isSearching.value = false
      isLoadingMore.value = false
    }
  }
}

const scheduleSearch = (value: string) => {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout)
    debounceTimeout = null
  }

  debounceTimeout = setTimeout(() => performSearch(value), 300)
}

watch(searchQuery, (value) => {
  const trimmed = value.trim()
  if (!trimmed) {
    searchResults.value = []
    searchError.value = ''
    isSearching.value = false
    if (!suppressAutocomplete) {
      restoreAutocompleteSuggestions()
    } else {
      suppressAutocomplete = false
    }
    clearNoResultsRecommendations()
    return
  }

  if (trimmed.length < 2) {
    searchResults.value = []
    searchError.value = ''
    isSearching.value = false
    if (!suppressAutocomplete) {
      void performAutocomplete(trimmed)
    } else {
      suppressAutocomplete = false
    }
    return
  }

  if (!suppressAutocomplete) {
    void performAutocomplete(trimmed)
  } else {
    suppressAutocomplete = false
  }
  scheduleSearch(trimmed)
})

watch(isOverlayOpen, (isOpen) => {
  nextTick(() => {
    if (isOpen) {
      searchInputRef.value?.focus()
      ensureInfiniteScrollObserver()
      return
    }
    disconnectInfiniteScrollObserver()
  })
})

watch(
  () => route.fullPath,
  () => {
    if (isMobileMenuOpen.value) {
      closeMobileMenu()
    }
    if (isCartDrawerOpen.value) {
      closeCartDrawer()
    }
  }
)

const updateOverlayOffset = () => {
  const rect = headerRef.value?.getBoundingClientRect()
  overlayOffset.value = rect ? `${Math.max(0, rect.bottom)}px` : `calc(${props.topOffset} + 4.5rem)`
}

watch(headerTopOffset, () => nextTick(updateOverlayOffset))

const handleResize = () => {
  viewportWidth.value = window.innerWidth
  if (isDesktop.value) {
    isFilterPanelOpen.value = true
  }
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const closeCartDrawer = () => {
  isCartDrawerOpen.value = false
}

const handleNavClick = () => {
  closeOverlay()
  closeCartDrawer()
  closeMobileMenu()
}

const toggleMobileMenu = () => {
  closeOverlay()
  closeCartDrawer()
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const toggleFiltersPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value
}

const handleOverlayScroll = () => {
  if (isDesktop.value || !overlaySectionRef.value) {
    return
  }

  if (overlaySectionRef.value.scrollTop > 12 && isFilterPanelOpen.value) {
    isFilterPanelOpen.value = false
  }
}

const openOverlay = () => {
  closeCartDrawer()
  closeMobileMenu()
  isOverlayOpen.value = true
  isFilterPanelOpen.value = true
  if (!searchQuery.value.trim()) {
    restoreAutocompleteSuggestions()
    clearNoResultsRecommendations()
  }
}

const openCartDrawer = () => {
  closeOverlay()
  closeMobileMenu()
  isCartDrawerOpen.value = true
}

const clearSearch = () => {
  searchQuery.value = ''
  searchResults.value = []
  searchError.value = ''
  isSearching.value = false
  selectedSizes.value = []
  selectedColors.value = []
  selectedMaterials.value = []
  selectedCategories.value = []
  selectedPriceMin.value = PRICE_SLIDER_MIN
  selectedPriceMax.value = PRICE_SLIDER_MAX
  sizeOptions.value = []
  colorOptions.value = []
  materialOptions.value = []
  categoryOptions.value = []
  restoreAutocompleteSuggestions()
  currentPage.value = 0
  totalPages.value = 0
  totalHits.value = 0
  infiniteScrollLastPageRequested.value = -1
  clearNoResultsRecommendations()
  nextTick(() => searchInputRef.value?.focus())
}

const closeOverlay = () => {
  isOverlayOpen.value = false
  searchQuery.value = ''
  searchResults.value = []
  searchError.value = ''
  isSearching.value = false
  selectedSizes.value = []
  selectedColors.value = []
  selectedMaterials.value = []
  sizeOptions.value = []
  colorOptions.value = []
  materialOptions.value = []
  selectedCategories.value = []
  categoryOptions.value = []
  autocompleteSuggestions.value = []
  selectedPriceMin.value = PRICE_SLIDER_MIN
  selectedPriceMax.value = PRICE_SLIDER_MAX
  isFilterPanelOpen.value = true
  currentPage.value = 0
  totalPages.value = 0
  totalHits.value = 0
  infiniteScrollLastPageRequested.value = -1
  clearNoResultsRecommendations()
}

const toggleMaterialFilter = (material: string) => {
  const normalized = material.trim()

  if (!normalized) {
    return
  }

  const next = new Set(selectedMaterials.value)
  if (next.has(normalized)) {
    next.delete(normalized)
  } else {
    next.add(normalized)
  }
  selectedMaterials.value = Array.from(next)

  triggerSearchWithFilters()
}

const toggleSizeFilter = (size: string) => {
  const normalized = size.trim()
  if (!normalized) {
    return
  }

  const next = new Set(selectedSizes.value)
  if (next.has(normalized)) {
    next.delete(normalized)
  } else {
    next.add(normalized)
  }
  selectedSizes.value = Array.from(next)

  triggerSearchWithFilters()
}

const toggleCategoryFilter = (category: string) => {
  const normalized = category.trim()
  if (!normalized) {
    return
  }
  const next = new Set(selectedCategories.value)
  if (next.has(normalized)) {
    next.delete(normalized)
  } else {
    next.add(normalized)
  }
  selectedCategories.value = Array.from(next)
  triggerSearchWithFilters()
}

const clearCategoryFilter = () => {
  if (!selectedCategories.value.length) {
    return
  }
  selectedCategories.value = []
  triggerSearchWithFilters()
}

const toggleColorFilter = (color: string) => {
  const normalized = color.trim()

  if (!normalized) {
    return
  }

  const next = new Set(selectedColors.value)
  if (next.has(normalized)) {
    next.delete(normalized)
  } else {
    next.add(normalized)
  }
  selectedColors.value = Array.from(next)

  triggerSearchWithFilters()
}

const clearMaterialFilter = () => {
  if (!selectedMaterials.value.length) {
    return
  }

  selectedMaterials.value = []

  triggerSearchWithFilters()
}

const clearSizeFilter = () => {
  if (!selectedSizes.value.length) {
    return
  }

  selectedSizes.value = []

  triggerSearchWithFilters()
}

const clearColorFilter = () => {
  if (!selectedColors.value.length) {
    return
  }

  selectedColors.value = []

  triggerSearchWithFilters()
}

const clearAllFilters = () => {
  if (!hasActiveFilters.value) {
    return
  }

  selectedSizes.value = []
  selectedColors.value = []
  selectedMaterials.value = []
  selectedCategories.value = []
  selectedPriceMin.value = PRICE_SLIDER_MIN
  selectedPriceMax.value = PRICE_SLIDER_MAX

  triggerSearchWithFilters()
}

const handleSearchInputFocus = () => {
  if (!searchQuery.value.trim()) {
    clearNoResultsRecommendations()
  }
}

const clampMinPrice = (value: number) =>
  Math.min(Math.max(value, PRICE_SLIDER_MIN), selectedPriceMax.value - PRICE_SLIDER_STEP)
const clampMaxPrice = (value: number) =>
  Math.max(Math.min(value, PRICE_SLIDER_MAX), selectedPriceMin.value + PRICE_SLIDER_STEP)

const updateMinPrice = (value: number) => {
  const next = clampMinPrice(value)
  if (next !== selectedPriceMin.value) {
    selectedPriceMin.value = next
    triggerSearchWithFilters()
  }
}

const updateMaxPrice = (value: number) => {
  const next = clampMaxPrice(value)
  if (next !== selectedPriceMax.value) {
    selectedPriceMax.value = next
    triggerSearchWithFilters()
  }
}

const canLoadMore = computed(() => totalPages.value > 0 && currentPage.value + 1 < totalPages.value)

const loadMoreResults = () => {
  if (isSearching.value || isLoadingMore.value || !canLoadMore.value) {
    return
  }
  const nextPage = currentPage.value + 1
  if (nextPage <= infiniteScrollLastPageRequested.value) {
    return
  }
  infiniteScrollLastPageRequested.value = nextPage
  void performSearch(searchQuery.value, { page: nextPage, append: true })
}

const ensureInfiniteScrollObserver = () => {
  if (!isOverlayOpen.value) return
  if (typeof IntersectionObserver === 'undefined') return

  const root = overlaySectionRef.value
  const sentinel = infiniteScrollSentinelRef.value
  if (!root || !sentinel) return

  disconnectInfiniteScrollObserver()

  infiniteScrollObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      if (!entry?.isIntersecting) return
      loadMoreResults()
    },
    {
      root,
      rootMargin: '300px 0px',
      threshold: 0.01
    }
  )

  infiniteScrollObserver.observe(sentinel)
}

watch(
  [isOverlayOpen, canLoadMore, overlaySectionRef, infiniteScrollSentinelRef],
  ([isOpen, shouldLoad]) => {
    if (!isOpen || !shouldLoad) {
      disconnectInfiniteScrollObserver()
      return
    }
    nextTick(() => ensureInfiniteScrollObserver())
  },
  { flush: 'post' }
)

const handleMinPriceInput = (event: Event) => {
  const value = Number((event.target as HTMLInputElement).value)
  updateMinPrice(value)
}

const handleMaxPriceInput = (event: Event) => {
  const value = Number((event.target as HTMLInputElement).value)
  updateMaxPrice(value)
}

const resetPriceFilter = () => {
  selectedPriceMin.value = PRICE_SLIDER_MIN
  selectedPriceMax.value = PRICE_SLIDER_MAX
  triggerSearchWithFilters()
}

const applySuggestion = (suggestion: string) => {
  const normalized = suggestion.trim()
  if (!normalized) {
    return
  }

  suppressAutocomplete = true
  searchQuery.value = normalized
  autocompleteSuggestions.value = []
  nextTick(() => searchInputRef.value?.focus())
}

const performAutocomplete = async (query: string) => {
  const trimmed = query.trim()
  const requestId = ++autocompleteRequestId

  if (!trimmed) {
    console.debug('[Search][Autocomplete] skip: empty query')
    restoreAutocompleteSuggestions()
    return
  }

  try {
    const url = new URL(AUTOCOMPLETE_ENDPOINT, window.location.origin)
    url.searchParams.set('query', trimmed)
    url.searchParams.set('hits_per_page', '6')
    const normalizedVendor = activeVendor.value?.trim() || ''
    if (normalizedVendor) {
      url.searchParams.set('vendor', normalizedVendor)
    }

    console.debug('[Search][Autocomplete] request', { url: url.toString(), vendor: normalizedVendor || null })
    const response = await fetch(url.toString())

    if (!response.ok) {
      console.error('[Search][Autocomplete] response error', {
        status: response.status,
        statusText: response.statusText
      })
      throw new Error(`Autocomplete failed with status ${response.status}`)
    }

    const data = (await response.json()) as { suggestions?: { text?: string }[] }

    if (requestId !== autocompleteRequestId) {
      console.debug('[Search][Autocomplete] stale response ignored', {
        requestId,
        latestRequestId: autocompleteRequestId
      })
      return
    }

    autocompleteSuggestions.value =
      data.suggestions?.map((suggestion) => suggestion.text?.trim())
        .filter((text): text is string => Boolean(text))
        .slice(0, 6) ?? []
    saveAutocompleteSuggestions(autocompleteSuggestions.value)
    console.debug('[Search][Autocomplete] results', {
      count: autocompleteSuggestions.value.length
    })
  } catch (error) {
    if (requestId !== autocompleteRequestId) {
      console.debug('[Search][Autocomplete] error ignored for stale request', {
        requestId,
        latestRequestId: autocompleteRequestId
      })
      return
    }
    console.error('Failed to fetch autocomplete suggestions', error)
  }
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') {
    return
  }

  if (isOverlayOpen.value) {
    event.preventDefault()
    closeOverlay()
    return
  }

  if (isMobileMenuOpen.value) {
    event.preventDefault()
    closeMobileMenu()
  }
}

const initializeFromRouteQuery = () => {
  const param = route.query?.search
  const value = Array.isArray(param) ? param?.[0] : param

  if (typeof value === 'string' && value.trim()) {
    openOverlay()
    searchQuery.value = value
  }
}

onMounted(() => {
  restoreAutocompleteSuggestions()
  updateOverlayOffset()
  handleResize()
  window.addEventListener('resize', updateOverlayOffset, { passive: true })
  window.addEventListener('resize', handleResize, { passive: true })
  window.addEventListener('keydown', handleGlobalKeydown)
  initializeFromRouteQuery()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateOverlayOffset)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleGlobalKeydown)
  disconnectInfiniteScrollObserver()

  if (debounceTimeout) {
    clearTimeout(debounceTimeout)
    debounceTimeout = null
  }
})
</script>

<style scoped>
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>

<style scoped>
.range-input {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  pointer-events: none;
}
.range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  height: 18px;
  width: 18px;
  border-radius: 9999px;
  border: 2px solid #5d63ec;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
  margin-top: -5px; /* pull thumb to the center of the custom track */
}
.range-input::-moz-range-thumb {
  height: 18px;
  width: 18px;
  border-radius: 9999px;
  border: 2px solid #5d63ec;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  pointer-events: auto;
}
.range-input::-webkit-slider-runnable-track {
  height: 8px;
}
.range-input::-moz-range-track {
  height: 8px;
}
</style>
