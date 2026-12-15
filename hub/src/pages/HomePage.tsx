import { useEffect, useState } from 'react'
import AICapabilities from '../sections/AICapabilities'
import AIHubSection from '../sections/AIHubSection'
import AgentWorldShowcase from '../sections/AgentWorldShowcase'
import CapabilitiesSection from '../sections/CapabilitiesSection'
import EngineeringShowcase from '../sections/EngineeringShowcase'
import FeaturedProjects from '../sections/FeaturedProjects'
import FinalCTA from '../sections/FinalCTA'
import HomeHero from '../sections/HomeHero'
import InfrastructureSection from '../sections/InfrastructureSection'
import LatestWriting from '../sections/LatestWriting'
import LearningSection from '../sections/LearningSection'
import ProductEcosystem from '../sections/ProductEcosystem'
import SelfHostedSection from '../sections/SelfHostedSection'
import StudioIntroduction from '../sections/StudioIntroduction'
import { GITHUB_PROFILE_URL, LINKEDIN_URL, PORTFOLIO_URL, SITE_URL } from '../lib/constants'
import { usePageMeta } from '../lib/seo'
import { getCategories, getPosts, type WPPost } from '../lib/wp'
import { useTranslation } from 'react-i18next'

const ORGANIZATION_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Nevatal',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description:
    'An independent AI studio building AI workspaces, grounded retrieval tools, learning platforms and developer utilities.',
  founder: {
    '@type': 'Person',
    name: 'Thirza Ahmad Tsaqif',
    jobTitle: 'Backend & AI Engineer',
    url: PORTFOLIO_URL,
    sameAs: [PORTFOLIO_URL, GITHUB_PROFILE_URL, LINKEDIN_URL],
  },
  sameAs: [PORTFOLIO_URL, GITHUB_PROFILE_URL, LINKEDIN_URL],
}

const HomePage = () => {
  const { i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? 'en'
  const [posts, setPosts] = useState<WPPost[]>([])
  const [categoryNames, setCategoryNames] = useState<Record<string, string>>({})
  const [postsState, setPostsState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [postTotal, setPostTotal] = useState<number | null>(null)

  usePageMeta({
    title: 'Nevatal — Independent AI Studio by Thirza Ahmad Tsaqif',
    description:
      'Nevatal is an independent AI studio built by Thirza Ahmad Tsaqif — 23 products, a 17-tool AI workspace, grounded RAG research tools, learning platforms and developer utilities.',
    path: '/',
    jsonLd: ORGANIZATION_LD,
  })

  useEffect(() => {
    let alive = true

    Promise.allSettled([getPosts({ perPage: 3, locale }), getCategories(locale)]).then(([postsResult, categoriesResult]) => {
      if (!alive) return
      if (postsResult.status === 'fulfilled') {
        setPosts(postsResult.value.posts)
        setPostTotal(postsResult.value.total)
        setPostsState('ready')
      } else {
        setPostsState('error')
      }
      if (categoriesResult.status === 'fulfilled') {
        setCategoryNames(
          Object.fromEntries(categoriesResult.value.map((category) => [String(category.id), category.name]))
        )
      }
    })

    return () => {
      alive = false
    }
  }, [locale])

  return (
    <>
      <HomeHero postTotal={postTotal} />
      <SelfHostedSection />
      <StudioIntroduction />
      <ProductEcosystem />
      <AIHubSection />
      <AgentWorldShowcase />
      <AICapabilities />
      <EngineeringShowcase />
      <FeaturedProjects />
      <LearningSection />
      <InfrastructureSection />
      <CapabilitiesSection />
      <LatestWriting posts={posts} categories={categoryNames} state={postsState} />
      <FinalCTA />
    </>
  )
}

export default HomePage
