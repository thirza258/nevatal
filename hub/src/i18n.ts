import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import english from './locales/en/navigation.json'
import englishSeo from './locales/en/seo.json'
import englishAgentWorld from './locales/en/agentWorld.json'
import englishMarketing from './locales/en/marketing.json'
import englishLegal from './locales/en/legal.json'
import englishHome from './locales/en/home.json'

export const LOCALES = ['en', 'zh-CN', 'ja', 'hi', 'id', 'es', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  'zh-CN': '简体中文',
  ja: '日本語',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  es: 'Español',
  ru: 'Русский',
}

const localeLoaders: Partial<Record<Locale, () => Promise<{ default: unknown }>>> = {
  'zh-CN': () => import('./locales/zh-CN/navigation.json'),
  ja: () => import('./locales/ja/navigation.json'),
  hi: () => import('./locales/hi/navigation.json'),
  id: () => import('./locales/id/navigation.json'),
  es: () => import('./locales/es/navigation.json'),
  ru: () => import('./locales/ru/navigation.json'),
}

const seoLoaders: Partial<Record<Locale, () => Promise<{ default: typeof englishSeo }>>> = {
  'zh-CN': () => import('./locales/zh-CN/seo.json'),
  ja: () => import('./locales/ja/seo.json'),
  hi: () => import('./locales/hi/seo.json'),
  id: () => import('./locales/id/seo.json'),
  es: () => import('./locales/es/seo.json'),
  ru: () => import('./locales/ru/seo.json'),
}

const agentWorldLoaders: Partial<Record<Locale, () => Promise<{ default: typeof englishAgentWorld }>>> = {
  'zh-CN': () => import('./locales/zh-CN/agentWorld.json'),
  ja: () => import('./locales/ja/agentWorld.json'),
  hi: () => import('./locales/hi/agentWorld.json'),
  id: () => import('./locales/id/agentWorld.json'),
  es: () => import('./locales/es/agentWorld.json'),
  ru: () => import('./locales/ru/agentWorld.json'),
}

const marketingLoaders: Partial<Record<Locale, () => Promise<{ default: typeof englishMarketing }>>> = {
  'zh-CN': () => import('./locales/zh-CN/marketing.json'),
  ja: () => import('./locales/ja/marketing.json'),
  hi: () => import('./locales/hi/marketing.json'),
  id: () => import('./locales/id/marketing.json'),
  es: () => import('./locales/es/marketing.json'),
  ru: () => import('./locales/ru/marketing.json'),
}

const legalLoaders: Partial<Record<Locale, () => Promise<{ default: typeof englishLegal }>>> = {
  'zh-CN': () => import('./locales/zh-CN/legal.json'),
  ja: () => import('./locales/ja/legal.json'),
  hi: () => import('./locales/hi/legal.json'),
  id: () => import('./locales/id/legal.json'),
  es: () => import('./locales/es/legal.json'),
  ru: () => import('./locales/ru/legal.json'),
}

const homeLoaders: Partial<Record<Locale, () => Promise<{ default: typeof englishHome }>>> = {
  'zh-CN': () => import('./locales/zh-CN/home.json'),
  ja: () => import('./locales/ja/home.json'),
  hi: () => import('./locales/hi/home.json'),
  id: () => import('./locales/id/home.json'),
  es: () => import('./locales/es/home.json'),
  ru: () => import('./locales/ru/home.json'),
}

const loadedLocales = new Set<Locale>(['en'])

export const resolveLocale = (language: string | undefined): Locale => {
  if (!language) return 'en'
  const normalized = language.trim().replace('_', '-').toLowerCase()
  if (normalized === 'zh' || normalized.startsWith('zh-')) return 'zh-CN'

  const exact = LOCALES.find((locale) => locale.toLowerCase() === normalized)
  if (exact) return exact

  const languageCode = normalized.split('-')[0]
  return LOCALES.find((locale) => locale.toLowerCase() === languageCode) ?? 'en'
}

const storedLanguage = () => {
  if (typeof window === 'undefined') return undefined
  try {
    return window.localStorage.getItem('nevatal_hub_language') ?? undefined
  } catch {
    return undefined
  }
}

const browserLanguage = () => {
  if (typeof navigator === 'undefined') return undefined
  return navigator.languages?.[0] ?? navigator.language
}

const initialLocale = resolveLocale(storedLanguage() ?? browserLanguage())
const initialized = i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: [...LOCALES],
  defaultNS: 'navigation',
  resources: { en: { navigation: english, seo: englishSeo, agentWorld: englishAgentWorld, marketing: englishMarketing, legal: englishLegal, home: englishHome } },
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

const loadLocale = async (locale: Locale) => {
  if (loadedLocales.has(locale)) return
  const loader = localeLoaders[locale]
  const seoLoader = seoLoaders[locale]
  const agentWorldLoader = agentWorldLoaders[locale]
  const marketingLoader = marketingLoaders[locale]
  const legalLoader = legalLoaders[locale]
  const homeLoader = homeLoaders[locale]
  if (loader) {
    const { default: messages } = await loader()
    i18n.addResourceBundle(locale, 'navigation', messages as Record<string, unknown>, true, true)
  }
  if (seoLoader) {
    const { default: messages } = await seoLoader()
    i18n.addResourceBundle(locale, 'seo', messages, true, true)
  }
  if (agentWorldLoader) {
    const { default: messages } = await agentWorldLoader()
    i18n.addResourceBundle(locale, 'agentWorld', messages, true, true)
  }
  if (marketingLoader) {
    const { default: messages } = await marketingLoader()
    i18n.addResourceBundle(locale, 'marketing', messages, true, true)
  }
  if (legalLoader) {
    const { default: messages } = await legalLoader()
    i18n.addResourceBundle(locale, 'legal', messages, true, true)
  }
  if (homeLoader) {
    const { default: messages } = await homeLoader()
    i18n.addResourceBundle(locale, 'home', messages, true, true)
  }
  loadedLocales.add(locale)
}

const setLanguage = async (locale: Locale, persist: boolean) => {
  await initialized
  await loadLocale(locale)
  await i18n.changeLanguage(locale)
  if (typeof document !== 'undefined') document.documentElement.lang = locale
  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem('nevatal_hub_language', locale)
    } catch {
      // The selected language still applies for this session if storage is unavailable.
    }
  }
}

export const changeLanguage = (locale: Locale) => setLanguage(locale, true)

void setLanguage(initialLocale, false)

export default i18n
