const COUNTRY_CODE_RE = /^[A-Z]{2}$/

const COUNTRY_ALIASES: Record<string, string> = {
  CHINA: 'CN',
  PRC: 'CN',
  CNY: 'CN',
  MAINLAND: 'CN',
  'MAINLAND-CHINA': 'CN',
  'MAINLAND_CHINA': 'CN'
}

export const CONFIDENCE_COUNTRY_COOKIE = 'confidence-country'

export function normalizeCountry(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim().toUpperCase().replace(/\s+/g, '-')
  if (!trimmed) return ''
  if (COUNTRY_ALIASES[trimmed]) return COUNTRY_ALIASES[trimmed]
  if (!COUNTRY_CODE_RE.test(trimmed)) return ''
  if (trimmed === 'XX' || trimmed === 'T1' || trimmed === 'ZZ') return ''
  return trimmed
}

export function countryFromAcceptLanguage(header?: string | null): string {
  if (!header) return ''
  const lower = header.toLowerCase()
  if (/(?:^|,|\s)zh-cn\b/.test(lower) || /zh-hans/.test(lower)) return 'CN'
  return ''
}

export function countryFromQueryValue(value: unknown): string {
  if (Array.isArray(value)) return normalizeCountry(value[0])
  return normalizeCountry(value)
}
