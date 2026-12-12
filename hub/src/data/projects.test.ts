import { describe, expect, it } from 'vitest'
import { FEATURED_PROJECTS, PROJECTS } from './projects'

describe('project catalog', () => {
  it('keeps slugs unique', () => {
    const slugs = PROJECTS.map((project) => project.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('only gives live projects an https url', () => {
    for (const project of PROJECTS) {
      if (project.url) expect(project.url).toMatch(/^https:\/\//)
    }
  })

  it('features a spread of live projects', () => {
    expect(FEATURED_PROJECTS.length).toBeGreaterThanOrEqual(6)
    for (const project of FEATURED_PROJECTS) expect(project.url).toBeTruthy()
  })

  it('does not surface the telenursing work', () => {
    expect(PROJECTS.some((project) => /telenursing/i.test(`${project.name} ${project.slug}`))).toBe(false)
  })

  it('includes AdControl Learning and Nevatal Cloud with demo link', () => {
    const marketing = PROJECTS.find((p) => p.slug === 'adcontrol-learning')
    expect(marketing).toBeDefined()
    expect(marketing?.url).toBe('https://marketing.nevatal.id/')

    const cloud = PROJECTS.find((p) => p.slug === 'nevatal-cloud')
    expect(cloud).toBeDefined()
    expect(cloud?.url).toBe('https://cloud.nevatal.id/')
    expect(cloud?.demoUrl).toBe('https://demo.nevatal.id/')
    expect(cloud?.note).toContain('weekends')
  })

  it('registers the newer studio projects on their live hosts', () => {
    const live: Record<string, string> = {
      pasalva: 'https://law.nevatal.id',
      linghwa: 'https://linghwa.nevatal.id',
      endorbit: 'https://endorbit.nevatal.id',
      dinnerbits: 'https://dinnerbits.nevatal.id',
    }

    for (const [slug, url] of Object.entries(live)) {
      const project = PROJECTS.find((entry) => entry.slug === slug)
      expect(project, slug).toBeDefined()
      expect(project?.url).toBe(url)
    }
  })
})
