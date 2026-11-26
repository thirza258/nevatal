import { renderToString } from 'react-dom/server'
import { describe, it, expect } from 'vitest'
import { ThemeProvider, useTheme } from './ThemeContext'
import ChristmasThemeToggle from '../components/christmas/ChristmasThemeToggle'

function ThemeConsumer() {
  const { theme, isChristmas } = useTheme()
  return (
    <div>
      <span data-testid="theme-name">{theme}</span>
      <span data-testid="is-christmas">{String(isChristmas)}</span>
    </div>
  )
}

describe('Hub ThemeContext and Christmas Theme', () => {
  it('renders with default christmas theme in SSR/server context', () => {
    const html = renderToString(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    )

    expect(html).toContain('christmas')
    expect(html).toContain('true')
  })

  it('renders ChristmasThemeToggle in active holiday mode by default', () => {
    const html = renderToString(
      <ThemeProvider>
        <ChristmasThemeToggle />
      </ThemeProvider>
    )

    expect(html).toContain('Holiday')
    expect(html).toContain('🎄')
  })
})
