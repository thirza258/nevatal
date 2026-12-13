import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import PageHero from '../components/PageHero'
import PostCard, { PostSkeleton } from '../components/PostCard'
import Shape from '../components/decor/Shape'
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from '../components/icons'
import { WP_SITE_URL } from '../lib/constants'
import { easeOut, spring } from '../lib/motion'
import { usePageMeta } from '../lib/seo'
import { decodeHtml, formatNumber } from '../lib/text'
import { getCategories, getPosts, WpError, type WPCategory, type WPPost } from '../lib/wp'
import { useTranslation } from 'react-i18next'

const PER_PAGE = 9

const BlogPage = () => {
  const { i18n, t } = useTranslation(['home', 'seo'])
  const locale = i18n.resolvedLanguage ?? 'en'
  const [searchParams, setSearchParams] = useSearchParams()
  const pageValue = Number(searchParams.get('page') ?? '1')
  const page = Number.isFinite(pageValue) && pageValue > 0 ? Math.floor(pageValue) : 1
  const categorySlug = searchParams.get('category') ?? ''
  const query = searchParams.get('q') ?? ''

  const [categories, setCategories] = useState<WPCategory[] | null>(null)
  const [posts, setPosts] = useState<WPPost[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [retryToken, setRetryToken] = useState(0)
  const [searchInput, setSearchInput] = useState(query)
  const resultsRef = useRef<HTMLDivElement>(null)

  usePageMeta({
    title: 'Writing — Nevatal',
    description:
      'Architecture notes, build logs and lessons from the Nevatal portfolio — published from WordPress and readable here.',
    path: '/blog',
  })

  useEffect(() => {
    setSearchInput(query)
  }, [query])

  useEffect(() => {
    let alive = true
    getCategories(locale)
      .then((data) => {
        if (alive) setCategories(data)
      })
      .catch(() => {
        if (alive) setCategories([])
      })
    return () => {
      alive = false
    }
  }, [locale])

  useEffect(() => {
    if (!categories) return
    let alive = true
    setStatus('loading')

    const category = categorySlug
      ? categories.find((item) => item.slug === categorySlug)?.id
      : undefined

    getPosts({ page, perPage: PER_PAGE, category, search: query || undefined, locale })
      .then((result) => {
        if (!alive) return
        setPosts(result.posts)
        setTotal(result.total)
        setTotalPages(result.totalPages)
        setStatus('ready')
      })
      .catch((error) => {
        if (!alive) return
        if (error instanceof WpError && error.status === 400 && page > 1) {
          const next = new URLSearchParams(searchParams)
          next.delete('page')
          setSearchParams(next, { replace: true })
          return
        }
        setStatus('error')
      })

    return () => {
      alive = false
    }
  }, [categories, categorySlug, page, query, retryToken, locale])

  const categoryNames = useMemo(() => {
    const map: Record<string, string> = {}
    for (const category of categories ?? []) {
      map[String(category.id)] = decodeHtml(category.name)
    }
    return map
  }, [categories])

  const updateParams = (mutate: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams)
    mutate(next)
    setSearchParams(next)
  }

  const selectCategory = (slug: string) => {
    updateParams((next) => {
      if (slug) next.set('category', slug)
      else next.delete('category')
      next.delete('page')
    })
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = searchInput.trim()
    updateParams((next) => {
      if (value) next.set('q', value)
      else next.delete('q')
      next.delete('page')
    })
  }

  const goToPage = (target: number) => {
    updateParams((next) => {
      if (target <= 1) next.delete('page')
      else next.set('page', String(target))
    })
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chips = [{ slug: '', label: t('allWritingFilter') }].concat(
    (categories ?? []).slice(0, 8).map((category) => ({ slug: category.slug, label: decodeHtml(category.name) }))
  )

  return (
    <>
      <PageHero
        eyebrow={t('latestWriting')}
        shape="squiggle"
        shapeColor="cobalt"
        title={t('writingTitle')}
        accent={t('writingAccent')}
        seed="blog-hero"
        lead={
          <p>
            Architecture notes, build logs and lessons from the products in the portfolio —
            published from WordPress, read right here.
          </p>
        }
      >
        <motion.form
          onSubmit={submitSearch}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: easeOut, delay: 0.5 }}
          className="mt-10 flex max-w-xl items-center gap-2 rounded-full border border-ink/15 bg-paper p-1.5 shadow-[0_24px_50px_-34px_rgba(11,11,13,0.45)] transition-colors focus-within:border-ink"
        >
          <Search className="ml-3 h-5 w-5 flex-none text-ink/75" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t('searchArchive')}
            aria-label={t('searchArticles')}
            className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-ink placeholder:text-ink/70 focus:outline-none"
          />
          <button type="submit" className="btn btn-ink !px-5 !py-2.5">
            {t('search')}
          </button>
        </motion.form>
      </PageHero>

      <section className="bg-paper pb-24">
        <div className="container-x scroll-mt-28" ref={resultsRef}>
          <div className="flex flex-col gap-4 border-y border-ink/10 py-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/75">
              {status === 'ready'
                ? `${formatNumber(total)} ${t(total === 1 ? 'article' : 'articles')}`
                : t('loadingArchive')}
              {query && status === 'ready' ? ` for “${query}”` : ''}
            </p>

            <div className="chips-scroll no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
              {chips.map((chip) => {
                const active = chip.slug === categorySlug
                return (
                  <button
                    key={chip.slug || 'all'}
                    type="button"
                    onClick={() => selectCategory(chip.slug)}
                    className={`relative whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                      active ? 'border-ink text-paper' : 'border-ink/15 text-ink/70 hover:border-ink hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="blog-category"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={spring}
                      />
                    )}
                    <span className="relative">{chip.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {status === 'loading' && Array.from({ length: 6 }, (_, index) => <PostSkeleton key={index} />)}

            {status === 'ready' &&
              posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  className="h-full min-w-0"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: easeOut, delay: Math.min(index, 8) * 0.05 }}
                >
                  <PostCard post={post} categoryName={categoryNames[String(post.categories[0])]} />
                </motion.div>
              ))}

            {status === 'error' && (
              <div className="rounded-[30px] border border-ink/10 p-10 text-center sm:col-span-2 lg:col-span-3">
                <Shape kind="flower" color="sun" className="mx-auto h-12 w-12" />
                <p className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">
                  The archive is taking a break.
                </p>
                <p className="mx-auto mt-2 max-w-lg text-sm text-ink/75">
                  WordPress could not be reached from this browser. The posts are still online at
                  wordpress.nevatal.id.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={() => setRetryToken((token) => token + 1)} className="btn btn-ink">
                    Try again
                  </button>
                  <a href={WP_SITE_URL} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                    Open WordPress <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )}

            {status === 'ready' && posts.length === 0 && (
              <div className="rounded-[30px] border border-ink/10 p-10 text-center sm:col-span-2 lg:col-span-3">
                <Shape kind="squiggle" color="cobalt" className="mx-auto h-12 w-16" />
                <p className="mt-5 font-display text-2xl font-semibold tracking-[-0.03em]">{t('noArticlesFound')}</p>
                <p className="mt-2 text-sm text-ink/75">{t('tryDifferentSearch')}</p>
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams()
                    setSearchParams(next)
                    setSearchInput('')
                  }}
                  className="btn btn-ink mt-6"
                >
                  {t('clearSearchFilters')}
                </button>
              </div>
            )}
          </div>

          {status === 'ready' && totalPages > 1 && (
            <div className="mt-12 flex items-center justify-between gap-2 border-t border-ink/10 pt-6">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                aria-label="Previous page"
                className="btn btn-line !px-3 disabled:cursor-not-allowed disabled:opacity-40 sm:!px-5"
              >
                <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">{t('previous')}</span>
              </button>
              <p className="font-mono text-[11px] text-ink/75 sm:text-xs">
                {t('page', { page, total: totalPages })}
              </p>
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
                aria-label="Next page"
                className="btn btn-line !px-3 disabled:cursor-not-allowed disabled:opacity-40 sm:!px-5"
              >
                <span className="hidden sm:inline">{t('next')}</span> <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default BlogPage
