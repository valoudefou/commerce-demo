type SiteCurrency = {
  code: string
  name: string
  symbol: string
  position: 'left' | 'right'
}

const DEFAULT_CURRENCY = 'USD'
const CURRENCY_COOKIE = 'abt_currency'
const CURRENCY_STORAGE_KEY = 'abt_currency'

const SITE_CURRENCIES: SiteCurrency[] = [
  { code: 'USD', name: 'United States Dollar', symbol: '$', position: 'left' },
  { code: 'EUR', name: 'Euro', symbol: '€', position: 'right' },
  { code: 'GBP', name: 'British Pound Sterling', symbol: '£', position: 'left' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', position: 'left' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', position: 'left' },
  { code: 'AUD', name: 'Australian Dollar', symbol: '$', position: 'left' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: '$', position: 'left' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', position: 'right' },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: '$', position: 'left' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: '$', position: 'left' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', position: 'right' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', position: 'right' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', position: 'right' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', position: 'right' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', position: 'right' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', position: 'right' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽', position: 'right' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', position: 'left' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', position: 'left' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', position: 'left' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', position: 'left' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', position: 'right' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', position: 'left' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', position: 'left' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', position: 'left' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: '$', position: 'left' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', position: 'left' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', position: 'left' },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', position: 'left' },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', position: 'left' },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', position: 'left' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', position: 'left' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', position: 'left' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', position: 'left' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: '₵', position: 'left' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', position: 'left' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', position: 'right' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', position: 'right' },
  { code: 'QAR', name: 'Qatari Riyal', symbol: '﷼', position: 'right' },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', position: 'right' },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: '.د.ب', position: 'right' },
  { code: 'OMR', name: 'Omani Rial', symbol: '﷼', position: 'right' },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'د.ا', position: 'right' },
  { code: 'ILS', name: 'Israeli New Shekel', symbol: '₪', position: 'left' },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'د.م.', position: 'right' },
  { code: 'DZD', name: 'Algerian Dinar', symbol: 'د.ج', position: 'right' },
  { code: 'TND', name: 'Tunisian Dinar', symbol: 'د.ت', position: 'right' },
  { code: 'XOF', name: 'West African CFA Franc', symbol: 'CFA', position: 'right' },
  { code: 'XAF', name: 'Central African CFA Franc', symbol: 'FCFA', position: 'right' },
  { code: 'XPF', name: 'CFP Franc', symbol: '₣', position: 'right' }
]

const SITE_CURRENCY_BY_CODE = new Map(SITE_CURRENCIES.map((currency) => [currency.code, currency]))
const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})

const normalizeCurrency = (value: unknown) => {
  const normalized = typeof value === 'string' ? value.trim().toUpperCase() : ''
  return SITE_CURRENCY_BY_CODE.has(normalized) ? normalized : ''
}

const getCurrency = (code: string) => {
  return SITE_CURRENCY_BY_CODE.get(normalizeCurrency(code) || DEFAULT_CURRENCY) || SITE_CURRENCY_BY_CODE.get(DEFAULT_CURRENCY)!
}

export const SITE_CURRENCY_COOKIE = CURRENCY_COOKIE
export const SITE_CURRENCY_STORAGE = CURRENCY_STORAGE_KEY
export const SITE_DEFAULT_CURRENCY = DEFAULT_CURRENCY
export const SITE_SUPPORTED_CURRENCIES = SITE_CURRENCIES.map((currency) => currency.code)
export const SITE_CURRENCY_OPTIONS = SITE_CURRENCIES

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

  const availableCurrencies = SITE_CURRENCY_OPTIONS
  const currentCurrency = computed(() => getCurrency(selectedCurrency.value))

  const formatCurrency = (value: number | null | undefined, currencyCode = selectedCurrency.value) => {
    if (value === null || value === undefined || !Number.isFinite(value)) return ''

    const currency = getCurrency(currencyCode)
    const amount = amountFormatter.format(value)
    return currency.position === 'left'
      ? `${currency.symbol}${amount}`
      : `${amount}${currency.symbol}`
  }

  return {
    availableCurrencies,
    currentCurrency,
    selectedCurrency,
    setCurrency,
    formatCurrency
  }
}
