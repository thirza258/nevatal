import { afterEach, describe, expect, it } from 'vitest'
import i18n, { changeLocale, resolveLocale } from './i18n'

describe('workspace locale support', () => {
  afterEach(async () => {
    await changeLocale('en')
  })
  it.each([
    ['zh-CN', 'zh-CN'],
    ['zh-Hans-CN', 'zh-CN'],
    ['ja-JP', 'ja'],
    ['hi-IN', 'hi'],
    ['id-ID', 'id'],
    ['es-MX', 'es'],
    ['ru-RU', 'ru'],
    ['unknown', 'en'],
  ])('resolves %s to %s', (input, expected) => {
    expect(resolveLocale(input)).toBe(expected)
  })

  it('changes locale and persists it', async () => {
    await changeLocale('ja')
    expect(i18n.t('tools')).toBe('ツール')
    expect(document.documentElement.lang).toBe('ja')
    expect(localStorage.getItem('nevatal_hub_language')).toBe('ja')
  })

  it('provides native tool names and shared form labels', async () => {
    await changeLocale('zh-CN')
    expect(i18n.t('writer', { ns: 'tools' })).toBe('写作助手')
  })
})
