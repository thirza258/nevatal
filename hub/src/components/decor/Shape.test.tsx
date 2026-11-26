import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import Shape, {
  CHRISTMAS_MERCH_KINDS,
  SHAPE_KINDS,
  type ChristmasMerchKind,
  type StandardShapeKind,
} from './Shape'
import ShapeField from './ShapeField'
import { ThemeProvider } from '../../context/ThemeContext'

describe('Shape', () => {
  it('renders all standard shape kinds', () => {
    for (const kind of SHAPE_KINDS) {
      const html = renderToString(<Shape kind={kind as StandardShapeKind} color="sun" />)
      expect(html).toContain('<svg')
      expect(html).toContain('viewBox="0 0 100 100"')
    }
  })

  it('renders all Christmas merchandise kinds without errors', () => {
    expect(CHRISTMAS_MERCH_KINDS).toHaveLength(12)
    for (const kind of CHRISTMAS_MERCH_KINDS) {
      const html = renderToString(<Shape kind={kind as ChristmasMerchKind} color="sun" />)
      expect(html).toContain('<svg')
      expect(html).toContain('viewBox="0 0 100 100"')
      expect(html).not.toBe('')
    }
  })

  it('renders ShapeField inside ThemeProvider with Christmas merch', () => {
    const html = renderToString(
      <ThemeProvider>
        <ShapeField seed="test-hero" count={6} />
      </ThemeProvider>
    )
    expect(html).toContain('pointer-events-none')
    expect(html).toContain('<svg')
  })
})
