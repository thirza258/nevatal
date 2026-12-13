import { Link, useLocation } from 'react-router-dom'
import { getLocaleFromPath, localizedPath } from '../lib/locales'
import { useTranslation } from 'react-i18next'
import { motion, type Variants } from 'framer-motion'
import {
  AI_HUB_COURSES_URL,
  AI_HUB_URL,
  GITHUB_PROFILE_URL,
  GITHUB_URL,
  portfolioUrl,
  WP_SITE_URL,
} from '../lib/constants'
import { revealProps } from '../lib/inview'
import { easeOut, springPop } from '../lib/motion'
import ShapeField from './decor/ShapeField'
import LogoMark from './LogoMark'
import { ArrowUp, ArrowUpRight } from './icons'
import { scrollToTop } from '../lib/scroll'
import { useTheme } from '../context/ThemeContext'

const FooterColumn = ({
  title,
  links,
}: {
  title: string
  links: Array<{ label: string; href: string; external?: boolean }>
}) => (
  <LocalizedFooterColumn title={title} links={links} />
)

const LocalizedFooterColumn = ({
  title,
  links,
}: {
  title: string
  links: Array<{ label: string; href: string; external?: boolean }>
}) => {
  const { pathname } = useLocation()
  const locale = getLocaleFromPath(pathname) ?? 'en'
  return (
  <div>
    <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink/75">{title}</h3>
    <ul className="mt-5 space-y-3 text-[15px]">
      {links.map((link) => (
        <li key={`${link.label}-${link.href}`}>
          {link.external ? (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline group inline-flex items-center gap-1 text-ink"
            >
              {link.label}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <Link to={localizedPath(link.href, locale)} className="link-underline text-ink">
              {link.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  </div>
  )
}

const LETTERS = 'NEVATAL'.split('')
// The plum dots of the logo, hung off a few of the letters.
const DOTS: Record<number, 'top' | 'bottom'> = { 2: 'bottom', 3: 'top', 4: 'bottom', 5: 'top', 6: 'bottom' }

const word: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const letter: Variants = {
  hidden: { y: '60%', opacity: 0, rotate: -8 },
  show: { y: '0%', opacity: 1, rotate: 0, transition: { duration: 0.9, ease: easeOut } },
}

const Wordmark = () => {
  const { isChristmas } = useTheme()
  const { t } = useTranslation('home')

  return (
    <div className="relative mt-16 select-none px-2 sm:mt-20">
      {isChristmas && (
        <div className="mb-4 flex items-center justify-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
          <span role="img" aria-label="Christmas tree">🎄</span>
          <span>Season's Greetings from Nevatal</span>
          <span role="img" aria-label="Snowflake">❄️</span>
        </div>
      )}
      <motion.p
        aria-hidden="true"
        className="relative flex justify-center font-display font-bold leading-[0.8] tracking-[-0.06em] text-cobalt"
        style={{ fontSize: 'clamp(3.8rem, 21vw, 19rem)' }}
        variants={word}
        {...revealProps()}
      >
        {LETTERS.map((character, index) => (
          <motion.span
            key={`${character}-${index}`}
            variants={letter}
            whileHover={{ y: '-0.1em', rotate: index % 2 ? 7 : -7, transition: springPop }}
            className="relative inline-block cursor-default"
          >
            {character}
            {DOTS[index] && (
              <span
                className={`absolute left-[42%] h-[0.075em] w-[0.075em] rounded-full bg-plum ${
                  DOTS[index] === 'top' ? '-top-[0.06em]' : '-bottom-[0.02em]'
                }`}
              />
            )}
          </motion.span>
        ))}
      </motion.p>
      <ShapeField seed="footer" tone="sun" count={7} mobileCount={4} layout="scatter" sizes={[44, 100]} className="z-10" />
      <button
        type="button"
        onClick={scrollToTop}
        className="absolute right-5 top-0 z-20 flex items-center gap-2 rounded-full border border-ink/20 bg-sun px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink shadow-sm transition-all hover:border-ink hover:bg-ink hover:text-sun"
        aria-label="Scroll back to top"
      >
        <span>{t('backTop')}</span>
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

const Footer = () => {
  const { pathname } = useLocation()
  const { t } = useTranslation(['home', 'navigation'])
  const locale = getLocaleFromPath(pathname) ?? 'en'
  return (
  <footer className="relative overflow-clip rounded-t-[36px] bg-sun text-ink sm:rounded-t-[64px]">
    <div className="container-x pt-20 sm:pt-24">
      <div className="mb-12 flex justify-center border-b border-ink/15 pb-10">
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={portfolioUrl('hire_builder', '/#contact')}
            target="_blank"
            rel="noopener noreferrer me"
            className="btn btn-ink"
          >
            Hire the Builder <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href="mailto:nevatalapp@gmail.com"
            className="btn btn-paper border border-ink/20"
          >
            Contact Nevatal
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark tone="paper" />
            <span className="font-display text-lg font-semibold tracking-[-0.03em]">Nevatal</span>
          </div>
          <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-ink/80">
            An independent AI studio building products that earn their place — and keeping them
            running on hardware we control. Built by{' '}
            <a
              href={portfolioUrl('about_builder')}
              target="_blank"
              rel="noopener noreferrer me"
              className="font-medium text-ink underline underline-offset-2 hover:text-cobalt"
            >
              Thirza Ahmad
            </a>.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ink"
            >
              GitHub <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={portfolioUrl('about_builder')}
              target="_blank"
              rel="noopener noreferrer me"
              className="btn btn-paper border border-ink/20"
            >
              Portfolio <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <FooterColumn
          title={t('explore')}
          links={[
            { label: t('about', { ns: 'navigation' }), href: '/about' },
            { label: t('projects', { ns: 'navigation' }), href: '/projects' },
            { label: t('writing', { ns: 'navigation' }), href: '/blog' },
            { label: t('privacy', { ns: 'seo', defaultValue: 'Privacy Policy' }), href: '/privacy' },
            { label: t('terms', { ns: 'seo', defaultValue: 'Terms of Service' }), href: '/terms' },
          ]}
        />

        <FooterColumn
          title={t('products')}
          links={[
            { label: 'Nevatal AI Hub', href: AI_HUB_URL, external: true },
            { label: 'Free AI courses', href: AI_HUB_COURSES_URL, external: true },
            { label: 'Noelle Model Lab', href: 'https://noelle.nevatal.id', external: true },
            { label: 'LeetBug', href: 'https://leetbug.nevatal.id', external: true },
            { label: 'Recommendica', href: 'https://recommendica.nevatal.id', external: true },
            { label: 'Uptime Medics', href: 'https://uptime.nevatal.id', external: true },
            { label: 'AdControl Learning', href: 'https://marketing.nevatal.id/', external: true },
            { label: 'Nevatal Cloud', href: 'https://cloud.nevatal.id/', external: true },
          ]}
        />

        <FooterColumn
          title={t('elsewhere')}
          links={[
            { label: t('portfolio'), href: portfolioUrl('about_builder'), external: true },
            { label: t('githubProfile'), href: GITHUB_PROFILE_URL, external: true },
            { label: t('nevatalSource'), href: GITHUB_URL, external: true },
            { label: t('wpArchive'), href: WP_SITE_URL, external: true },
          ]}
        />
      </div>
    </div>

    <Wordmark />

    <div className="container-x pb-10">
      <div className="border-t border-ink/15 pt-6 text-xs leading-relaxed text-ink/75">
        <p>
          Nevatal is an independent, personal open-source software project developed in Indonesia, documented as technical articles, case studies, and educational resources. All Nevatal projects are strictly personal projects and are not affiliated with any commercial entity. The name was sourced from an automated business name generator for hackathons. The platform operates on a 100% free, non-profit basis (MIT licensed) and takes zero commercial profit. Any marketing, search engine optimization (SEO), and social media outreach conducted for this project is undertaken purely for educational and experimental purposes to study and observe the effectiveness of organic distribution. Not affiliated with, sponsored by, or endorsed by any external corporate entities, commercial enterprises, or medical EMR software platforms sharing a similar name, nor does it use their logos or branding. This project is under nevatal.id for educational purposes. Contact:{' '}
          <a href="mailto:nevatalapp@gmail.com" className="font-medium text-ink underline underline-offset-2">
            nevatalapp@gmail.com
          </a>
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-ink/15 pt-6 text-xs text-ink/75 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Nevatal. MIT Licensed. This project is under nevatal.id for educational purposes.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link to={localizedPath('/about', locale)} className="hover:text-ink hover:underline">
            About
          </Link>
          <a
            href={portfolioUrl('about_builder')}
            target="_blank"
            rel="noopener noreferrer me"
            className="hover:text-ink hover:underline"
          >
            Portfolio
          </a>
          <a
            href={portfolioUrl('for_recruiters', '/#career')}
            target="_blank"
            rel="noopener noreferrer me"
            className="hover:text-ink hover:underline"
          >
            For recruiters <span aria-hidden="true">→</span>
          </a>
          <Link to={localizedPath('/privacy', locale)} className="hover:text-ink hover:underline">
            Privacy Policy
          </Link>
          <Link to={localizedPath('/terms', locale)} className="hover:text-ink hover:underline">
            Terms of Service
          </Link>
          <span>
            Writing powered by{' '}
            <a href={WP_SITE_URL} className="underline decoration-ink/30 underline-offset-4 hover:text-ink">
              WordPress
            </a>
          </span>
        </div>
      </div>
    </div>
  </footer>
  )
}

export default Footer
