import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import RotatingBadge from '../components/decor/RotatingBadge'
import Shape, { type ShapeColor, type ShapeKind } from '../components/decor/Shape'
import ShapeField from '../components/decor/ShapeField'
import AnimatedCounter from '../components/motion/AnimatedCounter'
import Magnetic from '../components/motion/Magnetic'
import { MaskWord } from '../components/motion/SplitText'
import VelocityMarquee from '../components/motion/VelocityMarquee'
import { ArrowDown, ArrowRight, ArrowUpRight } from '../components/icons'
import { PROJECTS } from '../data/projects'
import { AI_HUB_URL, AI_TOOL_COUNT, BLOG_TOTAL_FALLBACK } from '../lib/constants'
import { useFinePointer } from '../lib/hooks'
import { cardIn, easeOut, fadeUp } from '../lib/motion'
import { scrollToSection } from '../lib/scroll'
import { useTheme } from '../context/ThemeContext'

const SEPARATORS: Array<{ kind: ShapeKind; color: ShapeColor }> = [
  { kind: 'sparkle', color: 'sun' },
  { kind: 'circle', color: 'cobalt' },
  { kind: 'flower', color: 'plum' },
  { kind: 'square', color: 'sun' },
  { kind: 'half', color: 'cobalt' },
  { kind: 'burst', color: 'plum' },
]

const CHRISTMAS_SEPARATORS: Array<{ kind: ShapeKind; color: ShapeColor }> = [
  { kind: 'tree', color: 'sun' },
  { kind: 'gift', color: 'cobalt' },
  { kind: 'candycane', color: 'sun' },
  { kind: 'bauble', color: 'plum' },
  { kind: 'gingerbread', color: 'sun' },
  { kind: 'bell', color: 'sun' },
  { kind: 'santa-hat', color: 'sun' },
  { kind: 'stocking', color: 'cobalt' },
]

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
}

/** A product screenshot cut into a shape, which tilts towards the pointer. */
const ShapeCard = ({
  href,
  slug,
  name,
  tagline,
  frame,
  className = '',
  imageClassName = 'aspect-square',
  progress,
  depth,
  chip,
  tint = false,
  eager = false,
}: {
  href: string
  slug: string
  name: string
  tagline: string
  frame: string
  className?: string
  imageClassName?: string
  progress: MotionValue<number>
  depth: number
  chip?: string
  /** Print the screenshot in yellow until hovered, so a pale UI still shows its shape. */
  tint?: boolean
  eager?: boolean
}) => {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const rotateX = useSpring(tiltX, { stiffness: 200, damping: 18 })
  const rotateY = useSpring(tiltY, { stiffness: 200, damping: 18 })
  const y = useTransform(progress, [0, 1], [0, depth * 0.45])
  const tilts = fine && !reduce

  return (
    <motion.div variants={cardIn} className={className}>
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group block will-change-transform"
        style={{ y: reduce ? 0 : y, rotateX, rotateY, transformPerspective: 900 }}
        onPointerMove={(event) => {
          if (!tilts) return
          const box = event.currentTarget.getBoundingClientRect()
          tiltY.set(((event.clientX - box.left) / box.width - 0.5) * 12)
          tiltX.set(-((event.clientY - box.top) / box.height - 0.5) * 12)
        }}
        onPointerLeave={() => {
          tiltX.set(0)
          tiltY.set(0)
        }}
      >
        <div className={`relative overflow-hidden bg-paper-2 ${frame} ${imageClassName}`}>
          <picture>
            <source srcSet={`/previews/${slug}.webp`} type="image/webp" />
            <img
              src={`/previews/${slug}.jpg`}
              alt={`${name} interface`}
              width={1280}
              height={800}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'high' : 'low'}
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />
          </picture>
          {tint && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-sun mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0"
            />
          )}
          <span className="absolute right-3 top-3 grid h-9 w-9 scale-0 place-items-center rounded-full bg-sun text-ink transition-transform duration-300 group-hover:scale-100">
            <ArrowUpRight className="h-4 w-4" />
          </span>
          {chip && (
            <span className="absolute bottom-4 left-4 rounded-full bg-paper px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink shadow-[0_8px_24px_-12px_rgba(11,11,13,0.5)]">
              {chip}
            </span>
          )}
        </div>
        <p className="mt-3 text-sm font-semibold tracking-[-0.01em]">{name}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-ink/75">{tagline}</p>
      </motion.a>
    </motion.div>
  )
}

const HomeHero = ({ postTotal }: { postTotal: number | null }) => {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { isChristmas } = useTheme()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])

  const stats = [
    { value: AI_TOOL_COUNT, suffix: '', label: 'AI tools in the flagship workspace', shape: 'sparkle' as const, color: 'sun' as const },
    { value: PROJECTS.length, suffix: '', label: 'products across the portfolio', shape: 'circle' as const, color: 'cobalt' as const },
    {
      value: postTotal ?? BLOG_TOTAL_FALLBACK,
      suffix: postTotal ? '' : '+',
      label: 'articles published on the blog',
      shape: 'flower' as const,
      color: 'plum' as const,
    },
  ]

  return (
    <section ref={ref} className="relative overflow-clip bg-paper">
      {/* Festive Christmas ambient glow in hero */}
      {isChristmas && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-r from-red-500/10 via-amber-400/10 to-emerald-500/10 blur-[100px] rounded-full -z-0"
        />
      )}

      <ShapeField seed="hero" count={8} mobileCount={3} sizes={[46, 124]} />

      <div className="container-x relative pt-12 sm:pt-16 lg:pt-20">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <motion.p
              className="eyebrow min-w-0 text-ink"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: easeOut }}
            >
              <Shape kind="sparkle" color="sun" className="h-4 w-4 flex-none" /> Independent AI studio
            </motion.p>
            {isChristmas && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-950/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                <span role="img" aria-label="Christmas tree">🎄</span>
                <span>Holiday Edition</span>
                <span role="img" aria-label="Sparkles">✨</span>
              </span>
            )}
          </div>
          <motion.button
            type="button"
            onClick={() => scrollToSection('studio')}
            whileTap={{ scale: 0.95 }}
            className="eyebrow flex-none rounded-full border border-ink/15 px-2.5 py-1.5 text-[10px] text-ink/75 transition-colors hover:border-ink hover:bg-ink hover:text-paper sm:px-3 sm:py-2 sm:text-[11px]"
            aria-label="Scroll to studio section"
          >
            <span className="whitespace-nowrap">Explore studio</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        <motion.h1
          style={{ y: reduce ? 0 : titleY, willChange: 'transform' }}
          className="mt-8 font-display text-[clamp(3rem,8.6vw,8rem)] font-semibold leading-[0.92] tracking-[-0.055em]"
        >
          <span className="sr-only">AI products that earn their place.</span>
          <span aria-hidden="true" className="block">
            <MaskWord delay={0.02}>AI</MaskWord> <MaskWord delay={0.05}>products</MaskWord>{' '}
            <MaskWord delay={0.08}>that</MaskWord>
          </span>
          <span aria-hidden="true" className="block">
            <MaskWord delay={0.11}>earn</MaskWord> <MaskWord delay={0.14}>their</MaskWord>{' '}
            <span className="relative isolate inline-block">
              <motion.span
                className="absolute -inset-x-[0.06em] bottom-[0.04em] top-[0.2em] -z-10 origin-left rounded-[0.18em] bg-sun"
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.28, duration: 0.45, ease: easeOut }}
              />
              <MaskWord delay={0.17} className="pr-[0.06em] font-serif font-normal italic tracking-[-0.02em]">
                place.
              </MaskWord>
            </span>
          </span>
        </motion.h1>

        <div className="mt-12 grid grid-cols-1 gap-14 pb-16 lg:mt-16 lg:grid-cols-[0.92fr_1.08fr] lg:items-start lg:gap-12">
          <motion.div initial="hidden" animate="show" variants={group}>
            <motion.p variants={fadeUp} className="max-w-md text-lg leading-relaxed text-ink/80 sm:text-xl">
              Nevatal builds practical AI products, developer tools, and intelligent experiences
              designed to solve real problems.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link to="/projects" className="btn btn-ink">
                  Explore the portfolio <ArrowRight className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Magnetic>
                <a href={AI_HUB_URL} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                  Open the AI Hub <ArrowUpRight className="h-4 w-4" />
                </a>
              </Magnetic>
              <Magnetic>
                <button
                  type="button"
                  onClick={() => scrollToSection('ecosystem')}
                  className="btn btn-line"
                >
                  View ecosystem <ArrowDown className="h-4 w-4" />
                </button>
              </Magnetic>
            </motion.div>

            <motion.dl variants={fadeUp} className="mt-12 grid max-w-lg grid-cols-3 border-t border-ink/10 sm:mt-14">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`min-w-0 pt-5 sm:pt-6 ${index > 0 ? 'border-l border-ink/10 pl-3 sm:pl-5' : 'pr-3 sm:pr-5'}`}
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="flex items-center gap-1.5 font-display text-3xl font-semibold tracking-[-0.04em] sm:gap-2 sm:text-5xl">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    <Shape kind={stat.shape} color={stat.color} className="h-3.5 w-3.5 flex-none sm:h-4 sm:w-4" />
                  </dd>
                  <dd className="mt-2 text-[11px] leading-snug text-ink/75 sm:text-xs">{stat.label}</dd>
                </div>
              ))}
            </motion.dl>

            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink/75">Jump to:</span>
              {[
                { id: 'studio', label: 'Studio' },
                { id: 'ecosystem', label: 'Ecosystem' },
                { id: 'ai-hub', label: 'AI Hub' },
                { id: 'applied-ai', label: 'Applied AI' },
                { id: 'engineering', label: 'Stack' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="flex items-center gap-1 rounded-full border border-ink/10 bg-paper-2 px-2.5 py-1 font-mono text-[11px] text-ink/80 transition-colors hover:border-ink hover:text-ink"
                >
                  <span>{item.label}</span>
                  <ArrowDown className="h-3 w-3 opacity-60" />
                </button>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            variants={group}
            className="relative grid grid-cols-6 gap-x-4 gap-y-6"
          >
            <RotatingBadge
              text="Independent AI studio • Nevatal • "
              className="absolute -left-10 -top-12 z-10 hidden h-32 w-32 text-ink lg:block"
            />
            <ShapeCard
              href={AI_HUB_URL}
              slug="ai-hub"
              name="Nevatal AI Hub"
              chip="Flagship · chat.nevatal.id"
              tagline="Seventeen focused tools. One key. No subscription."
              frame="rounded-b-[28px] rounded-t-[999px]"
              imageClassName="aspect-[4/5] sm:aspect-[3/4]"
              className="col-span-6 sm:col-span-4 sm:row-span-2"
              progress={scrollYProgress}
              depth={-40}
              eager
            />
            <ShapeCard
              href="https://rag.nevatal.id"
              slug="ragreader"
              tint
              name="RAGReader"
              tagline="Dense, sparse and hybrid search — then the models vote."
              frame="rounded-full"
              className="col-span-3 sm:col-span-2"
              progress={scrollYProgress}
              depth={-110}
            />
            <ShapeCard
              href="https://leetbug.nevatal.id"
              slug="leetbug"
              tint
              name="LeetBug"
              tagline="Debugging challenges that grade the fix, not the answer."
              frame="rounded-[38%]"
              className="col-span-3 sm:col-span-2"
              progress={scrollYProgress}
              depth={-70}
            />
            <motion.a
              variants={cardIn}
              href="https://uptime.nevatal.id"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.015 }}
              className="col-span-6 flex items-center justify-between gap-4 rounded-full bg-sun py-3 pl-6 pr-3"
            >
              <span className="min-w-0">
                <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.18em]">
                  Uptime Medics
                </span>
                <span className="mt-0.5 block truncate text-sm text-ink/80">
                  Rust-powered probes, public status pages, alerts that actually arrive.
                </span>
              </span>
              <span className="flex flex-none items-center gap-1.5 rounded-full bg-paper px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Live
              </span>
            </motion.a>
          </motion.div>
        </div>
      </div>

      <div className="relative border-y border-ink/10 bg-paper py-5">
        <VelocityMarquee baseVelocity={-2}>
          {PROJECTS.map((project, index) => {
            const activeSeparators = isChristmas ? CHRISTMAS_SEPARATORS : SEPARATORS
            const separator = activeSeparators[index % activeSeparators.length]
            return (
              <span key={project.slug} className="flex items-center">
                <span className="whitespace-nowrap px-6 font-display text-[clamp(1.6rem,3.6vw,3rem)] font-semibold tracking-[-0.04em]">
                  {project.name}
                </span>
                <Shape kind={separator.kind} color={separator.color} className="h-7 w-7 flex-none sm:h-9 sm:w-9" />
              </span>
            )
          })}
        </VelocityMarquee>
      </div>
    </section>
  )
}

export default HomeHero
