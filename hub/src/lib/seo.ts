import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { SITE_NAME, SITE_URL } from './constants'
import { LOCALES, resolveLocale } from '../i18n'
import { getLocaleFromPath, stripLocaleFromPath } from './locales'

interface PageMeta {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  image?: string
  jsonLd?: Record<string, unknown>
  noindex?: boolean
}

const upsertMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

const upsertCanonical = (href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.rel = 'canonical'
    document.head.appendChild(element)
  }
  element.href = href
}

const upsertAlternate = (locale: string, href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${locale}"]`)
  if (!element) {
    element = document.createElement('link')
    element.rel = 'alternate'
    element.setAttribute('hreflang', locale)
    document.head.appendChild(element)
  }
  element.href = href
}

export const usePageMeta = ({
  title,
  description,
  path,
  type = 'website',
  image = `${SITE_URL}/og-image.png`,
  jsonLd,
  noindex = false,
}: PageMeta) => {
  const { t, i18n } = useTranslation('seo')
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const locale = getLocaleFromPath(window.location.pathname) ?? resolveLocale(i18n.resolvedLanguage)
    const strippedPath = stripLocaleFromPath(path)
    const staticKey = strippedPath === '/' ? 'home'
      : strippedPath === '/about' ? 'about'
      : strippedPath === '/projects' ? 'projects'
      : strippedPath === '/blog' ? 'blog'
      : strippedPath === '/privacy' ? 'privacy'
      : strippedPath === '/terms' ? 'terms'
      : null
    const localizedTitle = staticKey ? t(`${staticKey}.title`, { defaultValue: title }) : title
    const localizedDescription = staticKey ? t(`${staticKey}.description`, { defaultValue: description }) : description
    const canonicalPath = locale === 'en' ? strippedPath : `/${locale}${strippedPath === '/' ? '' : strippedPath}`
    const canonical = `${SITE_URL}${canonicalPath}`
    document.title = localizedTitle
    document.documentElement.lang = locale
    upsertCanonical(canonical)
    upsertMeta('name', 'description', localizedDescription)
    upsertMeta(
      'name',
      'robots',
      noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'
    )
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:title', localizedTitle)
    upsertMeta('property', 'og:description', localizedDescription)
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:locale', ({
      en: 'en_US', 'zh-CN': 'zh_CN', ja: 'ja_JP', hi: 'hi_IN',
      id: 'id_ID', es: 'es_ES', ru: 'ru_RU',
    } as const)[locale])
    upsertMeta('property', 'og:image', image)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', localizedTitle)
    upsertMeta('name', 'twitter:description', localizedDescription)
    upsertMeta('name', 'twitter:image', image)

    for (const alternateLocale of LOCALES) {
      const alternatePath = alternateLocale === 'en'
        ? strippedPath
        : `/${alternateLocale}${strippedPath === '/' ? '' : strippedPath}`
      upsertAlternate(alternateLocale, `${SITE_URL}${alternatePath}`)
    }
    upsertAlternate('x-default', `${SITE_URL}${strippedPath}`)

    const existing = document.getElementById('page-jsonld')
    if (!jsonLdString) {
      existing?.remove()
      return
    }

    let script = existing as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'page-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = jsonLdString
  }, [title, description, path, type, image, jsonLdString, noindex, i18n.resolvedLanguage, t])
}
