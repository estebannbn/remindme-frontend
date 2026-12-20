import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './locales/en'
import { es } from './locales/es'

export const SUPPORTED_LANGUAGES = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
] as const

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]['code']

const LANGUAGE_STORAGE_KEY = 'remindme.language'
const FALLBACK_LANGUAGE: SupportedLanguage = 'es'

function normalizeSupportedLanguage(value: string | null | undefined): SupportedLanguage | null {
  if (!value) return null
  const baseCode = value.toLowerCase().split('-')[0]
  const match = SUPPORTED_LANGUAGES.find((language) => language.code === baseCode)
  return match ? match.code : null
}

function detectInitialLanguage(): SupportedLanguage {
  try {
    const stored = normalizeSupportedLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY))
    if (stored) return stored
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions).
  }

  const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language]

  for (const candidate of browserLanguages) {
    const normalized = normalizeSupportedLanguage(candidate)
    if (normalized) return normalized
  }

  return FALLBACK_LANGUAGE
}

function syncDocumentLanguage(language: string) {
  document.documentElement.lang = language
}

const initialLanguage = detectInitialLanguage()

void i18n.use(initReactI18next).init({
  resources: {
    es: { translation: es },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: FALLBACK_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES.map((language) => language.code),
  interpolation: {
    escapeValue: false,
  },
})

syncDocumentLanguage(i18n.resolvedLanguage ?? initialLanguage)

i18n.on('languageChanged', (language) => {
  syncDocumentLanguage(language)
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // Ignore storage access errors.
  }
})

export default i18n
