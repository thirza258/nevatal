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

  it.each([
    ['zh-CN', '17 款 AI 工具，一个工作区，使用你自己的密钥。'],
    ['ja', '17のAIツールをひとつのワークスペースに。APIキーは自分のものを。'],
    ['hi', 'एक वर्कस्पेस में 17 AI टूल। अपनी API कुंजी इस्तेमाल करें।'],
    ['id', '17 alat AI dalam satu workspace, gunakan kunci API Anda sendiri.'],
    ['es', 'Diecisiete herramientas de IA, un espacio de trabajo y tu propia clave.'],
    ['ru', 'Семнадцать инструментов ИИ в одной среде. Используйте свой ключ.'],
  ] as const)('loads localized project copy for %s', async (locale, tagline) => {
    await changeLanguage(locale)
    expect(i18n.t('projectContent.ai-hub.tagline', { ns: 'home' })).toBe(tagline)
  })
})
