const DEFAULT_CURRENCY = 'USD'
const CURRENCY_COOKIE = 'abt_currency'
const CURRENCY_STORAGE_KEY = 'abt_currency'

const getSupportedCurrencies = () => {
  if (typeof Intl !== 'undefined' && typeof Intl.supportedValuesOf === 'function') {
    try {
      return Intl.supportedValuesOf('currency')
        .map((currency) => currency.toUpperCase())
        .sort((a, b) => a.localeCompare(b))
    } catch {
      // Ignore and fall back to the default list below.
    }
  }

  return [DEFAULT_CURRENCY]
}

const SUPPORTED_CURRENCIES = getSupportedCurrencies()
const SUPPORTED_CURRENCY_SET = new Set(SUPPORTED_CURRENCIES)
const formatterCache = new Map<string, Intl.NumberFormat>()

const normalizeCurrency = (value: unknown) => {
  const normalized = typeof value === 'string' ? value.trim().toUpperCase() : ''
  return SUPPORTED_CURRENCY_SET.has(normalized) ? normalized : ''
}

const getFormatter = (currency: string) => {
  const normalized = normalizeCurrency(currency) || DEFAULT_CURRENCY
  const cached = formatterCache.get(normalized)
  if (cached) return cached

  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: normalized
  })
  formatterCache.set(normalized, formatter)
  return formatter
}

export const SITE_CURRENCY_COOKIE = CURRENCY_COOKIE
export const SITE_CURRENCY_STORAGE = CURRENCY_STORAGE_KEY
export const SITE_DEFAULT_CURRENCY = DEFAULT_CURRENCY
export const SITE_SUPPORTED_CURRENCIES = SUPPORTED_CURRENCIES

export const useSiteCurrency = () => {
  const cookie = useCookie<string | null>(CURRENCY_COOKIE, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365
  })

  const selectedCurrency = useState<string>('site-currency', () => {
    const fromCookie = normalizeCurrency(cookie.value)
    return fromCookie || DEFAULT_CURRENCY
  })

  const setCurrency = (value: string) => {
    const normalized = normalizeCurrency(value) || DEFAULT_CURRENCY
    selectedCurrency.value = normalized
    cookie.value = normalized
    if (import.meta.client) {
      localStorage.setItem(CURRENCY_STORAGE_KEY, normalized)
    }
  }

  if (import.meta.client) {
    const fromStorage = normalizeCurrency(localStorage.getItem(CURRENCY_STORAGE_KEY))
    const fromCookie = normalizeCurrency(cookie.value)
    const nextCurrency = fromStorage || fromCookie || selectedCurrency.value
    if (nextCurrency !== selectedCurrency.value) {
      selectedCurrency.value = nextCurrency
    }
    if (nextCurrency !== fromCookie) {
      cookie.value = nextCurrency
    }
    if (nextCurrency !== fromStorage) {
      localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency)
    }
  }

  const availableCurrencies = SITE_SUPPORTED_CURRENCIES

  const formatCurrency = (value: number | null | undefined, currency = selectedCurrency.value) => {
    if (value === null || value === undefined || !Number.isFinite(value)) return ''
    return getFormatter(currency).format(value)
  }

  return {
    availableCurrencies,
    selectedCurrency,
    setCurrency,
    formatCurrency
  }
}
