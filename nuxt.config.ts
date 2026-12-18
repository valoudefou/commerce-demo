// Last build trigger: 2026-07-16
// https://nuxt.com/docs/api/configuration/nuxt-config
const env =
  ((globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env) ||
  {}

const extractRecommendationId = (input?: string) => {
  if (!input) return undefined
  try {
    const url = new URL(input)
    const segments = url.pathname.split('/').filter(Boolean)
    return segments.at(-1)
  } catch {
    return undefined
  }
}

const recommendationEndpoints = {
  brand:
    env.NUXT_RECOMMENDATIONS_ENDPOINT
    || 'https://demo.live-server1.com/recommendations-api/recos/brand',
  category:
    env.NUXT_RECOMMENDATIONS_CATEGORY_ENDPOINT
    || 'https://demo.live-server1.com/recommendations-api/recos/category',
  cart:
    env.NUXT_RECOMMENDATIONS_CART_ENDPOINT
    || 'https://demo.live-server1.com/recommendations-api/recos/cart',
  viewed:
    env.NUXT_RECOMMENDATIONS_VIEWED_ENDPOINT
    || 'https://demo.live-server1.com/recommendations-api/recos/viewed',
  homepage:
    env.NUXT_RECOMMENDATIONS_HOMEPAGE_ENDPOINT
    || 'https://demo.live-server1.com/recommendations-api/recos/homepage'
}

const defaultRecommendationFields = JSON.stringify([
  'beforePrice',
  'price',
  'discountPercentage',
  'name',
  'img_link',
  'absolute_link',
  'sku',
  'size'
])

const withRecommendationFields = (endpoint: string) => {
  try {
    const url = new URL(endpoint)
    if (!url.searchParams.has('fields')) {
      url.searchParams.set('fields', defaultRecommendationFields)
    }
    return url.toString()
  } catch {
    return endpoint
  }
}

const defaultStrategyNames = {
  brand: env.NUXT_RECOMMENDATIONS_BRAND_NAME || 'Personalized picks',
  homepage: env.NUXT_RECOMMENDATIONS_HOMEPAGE_NAME || 'Homepage inspiration',
  category: env.NUXT_RECOMMENDATIONS_CATEGORY_NAME || 'Category highlights',
  cart_products: env.NUXT_RECOMMENDATIONS_CART_NAME || 'Cart recommendations',
  viewed_items: env.NUXT_RECOMMENDATIONS_VIEWED_NAME || 'Recently viewed'
} as const

const defaultStrategyIds = {
  brand: extractRecommendationId(recommendationEndpoints.brand),
  homepage: extractRecommendationId(recommendationEndpoints.homepage),
  category: extractRecommendationId(recommendationEndpoints.category),
  cart_products: extractRecommendationId(recommendationEndpoints.cart),
  viewed_items: extractRecommendationId(recommendationEndpoints.viewed)
} as const

export default defineNuxtConfig({
  app: {
    head: {
      title: 'Commerce Demo',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Modern e-commerce demo built with Nuxt 3 showcasing a responsive storefront, product detail pages, and a shopping cart experience.'
        }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
        }
      ],
      script: [
        {
          src: 'https://demo.live-server1.com/umami/script.js',
          defer: true,
          'data-website-id': 'd338060c-3d76-4652-a5e0-d6e0fb89a46f',
          'data-host-url': 'https://demo.live-server1.com/umami'
        }
      ]
    }
  },
  css: ['@/assets/css/tailwind.css'],
  modules: ['@nuxtjs/tailwindcss'],
  routeRules: {
    // Proxy checkout API calls server-side to the local checkout service.
    '/checkout-api/**': { proxy: `${process.env.NUXT_CHECKOUT_API_TARGET || 'http://127.0.0.1:3002'}/**` },
    // Proxy receipt API calls server-side to the local receipt service.
    '/receipt-api/**': { proxy: `${process.env.NUXT_RECEIPT_API_TARGET || 'http://127.0.0.1:8082'}/**` },
    // Proxy email/newsletter API calls server-side to the local email service.
    '/email-api/**': { proxy: `${process.env.NUXT_EMAIL_API_TARGET || 'http://127.0.0.1:3002'}/**` },
    // Proxy order API calls server-side to the local order service.
    '/order-api/**': { proxy: `${process.env.NUXT_ORDER_API_TARGET || 'http://127.0.0.1:3002'}/**` },
    // Proxy products/store API calls server-side to the local API service.
    '/store-api/**': { proxy: `${process.env.NUXT_STORE_API_TARGET || 'http://127.0.0.1:3001'}/**` },
    // Proxy search-api calls server-side to the haproxy LB (.53 + .20 search-api).
    '/search-api/**': { proxy: `${process.env.NUXT_SEARCH_API_TARGET || 'http://127.0.0.1:9010'}/**` },
    // Proxy autocomplete-api calls to the haproxy LB (.53 + .20 autocomplete service).
    '/autocomplete-api/**': { proxy: `${process.env.NUXT_AUTOCOMPLETE_API_TARGET || 'http://127.0.0.1:9015'}/**` },
    // Proxy recommendations-api calls to the haproxy LB (.53 + .20 recommendations service).
    '/recommendations-api/**': { proxy: `${process.env.NUXT_RECOMMENDATIONS_API_TARGET || 'http://127.0.0.1:9016'}/**` },

    // Homepage uses per-user feature flags resolved during SSR; disable caching.
    // Other public storefront pages are cached at the edge to reduce Vercel SSR compute.
    '/': { headers: { 'cache-control': 'private, no-store' } },
    '/products/**': { swr: 300 },
    '/categories/**': { swr: 300 },
    '/brands/**': { swr: 300 },
    '/valentines-day': { swr: 300 },
    '/trial': { swr: 300 },
    '/mobile': { headers: { 'cache-control': 'private, no-store' } },
    '/api/mobile/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/health': { headers: { 'cache-control': 'private, no-store' } },

    // Never cache user-specific flows.
    '/cart': { headers: { 'cache-control': 'private, no-store' } },
    '/checkout': { headers: { 'cache-control': 'private, no-store' } },
    '/orders': { headers: { 'cache-control': 'private, no-store' } },
    '/orders/**': { headers: { 'cache-control': 'private, no-store' } },
    '/order-confirmation': { ssr: false, headers: { 'cache-control': 'private, no-store' } },
    '/order-confirmation/**': { ssr: false, headers: { 'cache-control': 'private, no-store' } },

    // Product APIs are cached server-side (see server/utils/products.ts).
    // Avoid edge caching here to prevent caching oversized-header errors (413) across users.
    '/api/vendors': { swr: 3600 },
    '/api/valentines-products': { swr: 300 },
    '/api/recommendations': { swr: 120 },

    // Receipts can contain personal/order info; never cache.
    '/api/receipt/**': { headers: { 'cache-control': 'private, no-store' } },

    // Company-scoped storefront pages.
    // Use `*` for the companyId segment and keep `**` only at the end to produce valid Vercel route regexes.
    '/v/*': { swr: 120 },
    '/v/*/products/**': { swr: 300 },
    '/v/*/categories': { swr: 300 },
    '/v/*/brands/**': { swr: 300 },
    '/v/*/valentines-day': { swr: 300 },
    '/v/*/trial': { swr: 300 },

    '/v/companyId/*': { swr: 120 },
    '/v/companyId/*/products/**': { swr: 300 },
    '/v/companyId/*/categories': { swr: 300 },
    '/v/companyId/*/brands/**': { swr: 300 },
    '/v/companyId/*/valentines-day': { swr: 300 },
    '/v/companyId/*/trial': { swr: 300 },

    // Company-scoped user-specific flows.
    '/v/*/cart': { headers: { 'cache-control': 'private, no-store' } },
    '/v/*/checkout': { headers: { 'cache-control': 'private, no-store' } },
    '/v/*/orders': { headers: { 'cache-control': 'private, no-store' } },
    '/v/*/orders/**': { headers: { 'cache-control': 'private, no-store' } },
    '/v/*/order-confirmation': { ssr: false, headers: { 'cache-control': 'private, no-store' } },
    '/v/*/order-confirmation/**': { ssr: false, headers: { 'cache-control': 'private, no-store' } },
    '/v/*/api/receipt/**': { headers: { 'cache-control': 'private, no-store' } },

    '/v/companyId/*/cart': { headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/checkout': { headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/orders': { headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/orders/**': { headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/order-confirmation': { ssr: false, headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/order-confirmation/**': { ssr: false, headers: { 'cache-control': 'private, no-store' } },
    '/v/companyId/*/api/receipt/**': { headers: { 'cache-control': 'private, no-store' } }
  },
  runtimeConfig: {
    mobile: {
      expoPrimaryHost: env.NUXT_MOBILE_EXPO_PRIMARY_HOST || '192.168.1.53',
      expoBackupHost: env.NUXT_MOBILE_EXPO_BACKUP_HOST || '192.168.1.63',
      siteEntryUrl: env.NUXT_MOBILE_SITE_ENTRY_URL || 'https://demo.live-server1.com/trial',
    },
    confidence: {
      clientSecret: env.NUXT_CONFIDENCE_CLIENT_SECRET || ''
    },
    receiptApiBase:
      env.NUXT_RECEIPT_API_BASE
      || env.NUXT_PUBLIC_RECEIPT_API_BASE
      || env.NUXT_RECEIPT_BASE
      || 'https://demo.live-server1.com/receipt-api',
    getAddress: {
      apiKey: env.NUXT_GETADDRESS_KEY || ''
    },
    recommendations: {
      debug: env.NUXT_RECOMMENDATIONS_DEBUG || '',
      apiKey: env.NUXT_RECOMMENDATIONS_API_KEY || 'internal',
      endpoint: withRecommendationFields(recommendationEndpoints.brand),
      categoryEndpoint: withRecommendationFields(recommendationEndpoints.category),
      cartEndpoint: withRecommendationFields(recommendationEndpoints.cart),
      viewedItemsEndpoint: withRecommendationFields(recommendationEndpoints.viewed),
      homepageEndpoint: withRecommendationFields(recommendationEndpoints.homepage),
      siteUrl: env.NUXT_RECOMMENDATIONS_SITE_URL || env.NUXT_PUBLIC_SITE_URL || 'https://demo.live-server1.com',
      strategyNames: defaultStrategyNames,
      strategyIds: defaultStrategyIds
    },
    public: {
      companyName: 'Commerce Demo',
      supportEmail: 'hello@commerce.demo',
      ordersApiBase:
        env.NUXT_PUBLIC_ORDERS_API_BASE
        || env.NUXT_ORDERS_API_BASE
        || 'https://demo.live-server1.com/order-api',
      ordersWsBase:
        env.NUXT_PUBLIC_ORDERS_WS_BASE
        || env.NUXT_ORDERS_WS_BASE
        || 'wss://demo.live-server1.com/order-ws/orders',
      receiptApiBase:
        env.NUXT_PUBLIC_RECEIPT_API_BASE
        || env.NUXT_RECEIPT_API_BASE
        || 'https://demo.live-server1.com/receipt-api',
      apiBase: env.NUXT_PUBLIC_API_BASE || '',
      // Checkout lifecycle (start/abandon) endpoint. Set this to your Java service base URL if needed.
      // Example: NUXT_PUBLIC_CHECKOUTS_API_BASE="https://checkout-java.yourdomain.com"
      checkoutsApiBase:
        env.NUXT_PUBLIC_CHECKOUTS_API_BASE
        || env.NUXT_CHECKOUTS_API_BASE
        || 'https://demo.live-server1.com/checkout-api',
      emailApiBase:
        env.NUXT_PUBLIC_EMAIL_API_BASE
        || env.NUXT_EMAIL_API_BASE
        || 'https://demo.live-server1.com/email-api',
      productsApiBase:
        env.NUXT_PRODUCTS_API_BASE
        || env.NUXT_PUBLIC_API_BASE
        || env.NUXT_API_BASE
        || 'https://demo.live-server1.com/store-api',
      searchApiBase:
        env.NUXT_PUBLIC_SEARCH_API_BASE
        || env.NUXT_SEARCH_API_BASE
        || 'https://demo.live-server1.com/search-api',
      autocompleteApiBase:
        env.NUXT_PUBLIC_AUTOCOMPLETE_API_BASE
        || env.NUXT_AUTOCOMPLETE_API_BASE
        || 'https://demo.live-server1.com/autocomplete-api',
      productsVendorId:
        env.NUXT_PUBLIC_PRODUCTS_VENDOR_ID
        || env.NUXT_PRODUCTS_VENDOR_ID
        || 'karkkainen',
      productsDisableRemote: env.NUXT_PRODUCTS_DISABLE_REMOTE === 'true',
      siteUrl: env.NUXT_PUBLIC_SITE_URL || 'https://demo.live-server1.com',
      recommendations: {
        debug: env.NUXT_RECOMMENDATIONS_DEBUG || '',
        strategyNames: defaultStrategyNames,
        strategyIds: defaultStrategyIds
      },
      getAddress: {
        enabled: Boolean(env.NUXT_GETADDRESS_KEY)
      }
    }
  },
  nitro: {
    compatibilityDate: '2026-02-04',
    experimental: {
      websocket: true
    }
  },
  vite: {
    resolve: {
      alias: {
        '#app-manifest': new URL('./utils/appManifestStub.ts', import.meta.url).pathname,
        // Stub React Native AsyncStorage for web builds to avoid optional dependency resolution errors
        '@react-native-async-storage/async-storage': new URL(
          './utils/asyncStorageShim.ts',
          import.meta.url
        ).pathname
      }
    }
  },
  typescript: {
    typeCheck: true
  }
})
