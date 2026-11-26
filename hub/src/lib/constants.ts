import metrics from '../data/metrics.json'

export const SITE_NAME = 'Nevatal'
export const SITE_URL = 'https://nevatal.id'

export const AI_HUB_URL = 'https://chat.nevatal.id'
export const AI_HUB_COURSES_URL = 'https://chat.nevatal.id/courses'
export const GITHUB_URL = 'https://github.com/thirza258/nevatal'
export const GITHUB_PROFILE_URL = 'https://github.com/thirza258'
export const PORTFOLIO_URL = 'https://thirza258.github.io'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/thirza-ahmad'

/**
 * One source of truth for every number shown across the studio. The same JSON
 * is copied to /metrics.json at build time so the portfolio can sync it.
 */
export const NEVATAL_METRICS = metrics
export const AI_TOOL_COUNT = metrics.aiTools
export const BLOG_TOTAL_FALLBACK = metrics.articles

export type PortfolioCampaign =
  | 'about_builder'
  | 'product_card'
  | 'hire_builder'
  | 'for_recruiters'

/**
 * Every studio → portfolio link is tagged with the fixed UTM taxonomy. Paths
 * keep their query before the hash so GitHub Pages and analytics both see the
 * campaign parameters.
 */
export const portfolioUrl = (campaign: PortfolioCampaign, path = '/') => {
  const target = new URL(path, PORTFOLIO_URL)
  target.searchParams.set('utm_source', 'nevatal')
  target.searchParams.set('utm_medium', 'referral')
  target.searchParams.set('utm_campaign', campaign)
  return target.toString()
}

export const WP_SITE_URL = 'https://wordpress.nevatal.id'

const configuredBase = import.meta.env.VITE_WP_API_BASE as string | undefined

export const WP_API_BASES = [
  configuredBase,
  'https://wordpress.nevatal.id/wp-json/wp/v2',
  'https://nevatal.id/wp-json/wp/v2',
].filter((value): value is string => Boolean(value))

export const NAV_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog', label: 'Writing' },
]

export const THEME_STORAGE_KEY = 'nevatal_hub_theme'

export const AI_TOOLS = [
  'Prompt',
  'Writer',
  'Translator',
  'Document AI',
  'Image Gen',
  'Data Analysis',
  'Batch',
]
