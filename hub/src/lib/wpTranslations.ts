import type { TFunction } from 'i18next'

const ARTICLE_KEYS: Record<string, string> = {
  'DivinityAI – Islamic Grounded RAG: The Best Free Alternative to Expensive Proprietary Religious Research Apps':
    'divinityai',
  'Nevatal Cloud (Proxmox VE Control Plane & VPS Orchestrator): The Best 100% Free Alternative to DigitalOcean Droplets & AWS Lightsail':
    'nevatalCloud',
  'VoltQuest: Gamified Electronics Laboratory & MCU Simulator Architecture Benchmark':
    'voltquest',
}

const CATEGORY_KEYS: Record<string, string> = {
  'Artificial Intelligence & Machine Learning': 'ai',
  'Cloud Infrastructure & Virtualization': 'cloud',
  'Electronics & Educational Tech': 'education',
}

export function translatePostText(
  title: string,
  excerpt: string,
  t: TFunction,
): { title: string; excerpt: string } {
  const key = ARTICLE_KEYS[title]
  if (!key) return { title, excerpt }
  return {
    title: t(`blogPosts.${key}.title`, { defaultValue: title }),
    excerpt: t(`blogPosts.${key}.excerpt`, { defaultValue: excerpt }),
  }
}

export function translatePostCategory(category: string, t: TFunction): string {
  const key = CATEGORY_KEYS[category]
  return key ? t(`blogCategories.${key}`, { defaultValue: category }) : category
}
