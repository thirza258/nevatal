import { useEffect } from 'react'
import { Outlet, useParams } from 'react-router-dom'
import { changeLanguage, LOCALES, resolveLocale, type Locale } from '../i18n'

export const getLocaleFromPath = (pathname: string): Locale | undefined => {
  const first = pathname.split('/').filter(Boolean)[0]
  return LOCALES.find((locale) => locale === first)
}

export const stripLocaleFromPath = (pathname: string) => {
  const locale = getLocaleFromPath(pathname)
  if (!locale) return pathname
  const stripped = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '')
  return stripped || '/'
}

export const localizedPath = (pathname: string, locale: Locale) => {
  const unlocalized = stripLocaleFromPath(pathname)
  return locale === 'en' ? unlocalized : `/${locale}${unlocalized === '/' ? '' : unlocalized}`
}

export const LocaleLayout = ({ locale: explicitLocale }: { locale?: Locale } = {}) => {
  const { locale } = useParams()
  const resolved = explicitLocale ?? resolveLocale(locale)

  useEffect(() => {
    void changeLanguage(resolved)
  }, [resolved])

  return <Outlet />
}
