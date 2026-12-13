import { afterEach, describe, expect, it } from 'vitest'
import i18n, { changeLanguage, resolveLocale } from './i18n'

describe('hub language support', () => {
  afterEach(async () => {
    await changeLanguage('en')
  })

  it.each([
    ['zh-CN', 'zh-CN'],
    ['zh', 'zh-CN'],
    ['ja-JP', 'ja'],
    ['hi-IN', 'hi'],
    ['id-ID', 'id'],
    ['es-MX', 'es'],
    ['ru-RU', 'ru'],
    ['unsupported', 'en'],
  ])('resolves %s to %s', (input, expected) => {
    expect(resolveLocale(input)).toBe(expected)
  })

  it.each([
    ['zh-CN', '项目'],
    ['ja', 'プロジェクト'],
    ['hi', 'परियोजनाएँ'],
    ['id', 'Proyek'],
    ['es', 'Proyectos'],
    ['ru', 'Проекты'],
  ] as const)('loads and persists the %s navigation locale', async (locale, label) => {
    await changeLanguage(locale)
    expect(i18n.t('projects', { ns: 'navigation' })).toBe(label)
    expect(localStorage.getItem('nevatal_hub_language')).toBe(locale)
    expect(document.documentElement.lang).toBe(locale)
  })
})
