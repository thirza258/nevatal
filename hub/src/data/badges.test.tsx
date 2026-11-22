import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PROJECTS } from './projects'
import ProjectCard from '../components/ProjectCard'

describe('product card badge audit', () => {
  it('audits all 23 product cards for the builder badge', () => {
    expect(PROJECTS.length).toBe(23)

    for (const project of PROJECTS) {
      const html = renderToString(<ProjectCard project={project} showScreenshot={false} />)

      expect(html).toContain('Built by Thirza')
      expect(html).toContain('utm_source=nevatal')
      expect(html).toContain('utm_medium=referral')
      expect(html).toContain('utm_campaign=product_card')
      expect(html).toContain('rel="noopener noreferrer me"')
      expect(html).toContain('whitespace-nowrap')
    }
  })
})
