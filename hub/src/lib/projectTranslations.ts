import type { TFunction } from 'i18next'
import type { Project } from '../data/projects'

const CATEGORY_KEYS: Record<Project['category'], string> = {
  'AI & Research': 'category.aiResearch',
  Learning: 'category.learning',
  Creative: 'category.creative',
  Data: 'category.data',
  'Tools & Ops': 'category.toolsOps',
}

export function translateProject(project: Project, t: TFunction): Project {
  const key = `projectContent.${project.slug}`
  return {
    ...project,
    tagline: t(`${key}.tagline`, { defaultValue: project.tagline }),
    description: t(`${key}.description`, { defaultValue: project.description }),
    note: project.note
      ? t(`${key}.note`, { defaultValue: project.note })
      : undefined,
  }
}

export function translateCategory(category: Project['category'], t: TFunction): string {
  return t(CATEGORY_KEYS[category], { defaultValue: category })
}
