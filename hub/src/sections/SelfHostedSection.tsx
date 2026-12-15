import MorphSection from '../components/decor/MorphSection'
import Shape, { type ShapeColor, type ShapeKind } from '../components/decor/Shape'
import ShapeField from '../components/decor/ShapeField'
import Heading from '../components/motion/Heading'
import Magnetic from '../components/motion/Magnetic'
import Reveal from '../components/motion/Reveal'
import { Stagger, StaggerItem } from '../components/motion/Stagger'
import { ArrowDown, ArrowUpRight } from '../components/icons'
import { scrollToSection } from '../lib/scroll'
import { useTranslation } from 'react-i18next'

type HardwareId = 'r640' | 'm720q' | 'a405uq'

interface HardwareNode {
  id: HardwareId
  number: string
  name: string
  shortBadge: string
  shape: ShapeKind
  accent: ShapeColor
  tags: string[]
}

const HARDWARE_NODES: HardwareNode[] = [
  {
    id: 'r640',
    number: '01',
    name: 'Dell PowerEdge R640',
    shortBadge: 'R640',
    shape: 'arch',
    accent: 'sun',
    tags: ['Proxmox VE', 'KVM VMs', 'Nevatal Cloud'],
  },
  {
    id: 'm720q',
    number: '02',
    name: 'Lenovo M720q',
    shortBadge: '1L Tiny',
    shape: 'square',
    accent: 'cobalt',
    tags: ['Docker Host', 'Web & APIs', 'Postgres · Redis'],
  },
  {
    id: 'a405uq',
    number: '03',
    name: 'Asus A405UQ',
    shortBadge: 'Laptop → Server',
    shape: 'burst',
    accent: 'plum',
    tags: ['Linux Server', 'Workers', 'Built-in UPS'],
  },
]

const NodeGlyph = ({ id }: { id: HardwareId }) => {
  const common = {
    viewBox: '0 0 64 40',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (id) {
    case 'r640':
      // 1U enterprise rack chassis with drive bays
      return (
        <svg {...common} className="h-10 w-16 text-sun">
          <rect x="4" y="10" width="56" height="20" rx="3" />
          <path d="M12 16v8M18 16v8M24 16v8M30 16v8" />
          <circle cx="48" cy="20" r="2.2" fill="currentColor" stroke="none" />
          <path d="M54 17v6" />
        </svg>
      )
    case 'm720q':
      // 1L Tiny desktop compute box
      return (
        <svg {...common} className="h-10 w-16 text-cobalt">
          <rect x="14" y="8" width="36" height="24" rx="4" />
          <path d="M21 15h14M21 21h8" />
          <circle cx="42" cy="24" r="2" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'a405uq':
      // Laptop converted into an always-on server
      return (
        <svg {...common} className="h-10 w-16 text-sun">
          <rect x="13" y="6" width="38" height="21" rx="2.5" />
          <path d="M8 29h48l-3 5H11l-3-5Z" />
          <path d="M22 14l4 3-4 3M29 20h7" />
        </svg>
      )
  }
}

const SelfHostedSection = () => {
  const { t } = useTranslation('home')

  const highlights = [
    { value: '3', label: t('selfHostedSection.stats.nodes') },
    { value: '100%', label: t('selfHostedSection.stats.selfHosted') },
    { value: '$0', label: t('selfHostedSection.stats.cloudRent') },
  ]

  return (
    <MorphSection
      morph="pill"
      tone="sun"
      id="self-hosted"
      className="scroll-mt-24 py-20 sm:scroll-mt-28 sm:py-32"
    >
      <ShapeField seed="self-hosted" tone="sun" count={6} mobileCount={2} sizes={[44, 110]} />

      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <Reveal className="max-w-4xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-sun">
              <Shape kind="burst" color="sun" className="h-3.5 w-3.5 flex-none" />
              {t('selfHostedSection.eyebrow')}
            </p>

            <Heading
              text={t('selfHostedSection.title')}
              accent={t('selfHostedSection.titleAccent')}
              className="mt-7 font-display text-[clamp(2.8rem,6.6vw,5.8rem)] font-semibold leading-[0.94] tracking-[-0.05em] text-ink"
            />

            <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-ink/85 sm:text-xl">
              {t('selfHostedSection.description')}
            </p>
          </Reveal>

          <Reveal delay={0.08} className="grid grid-cols-3 gap-3 sm:gap-4 lg:flex-none">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-[22px] border-2 border-ink bg-paper px-4 py-4 shadow-[0_14px_30px_-18px_rgba(11,11,13,0.45)] sm:min-w-[122px] sm:px-5 sm:py-5"
              >
                <p className="font-display text-3xl font-bold tracking-[-0.04em] text-ink sm:text-4xl">
                  {item.value}
                </p>
                <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink/75">
                  {item.label}
                </p>
              </div>
            ))}
          </Reveal>
        </div>

        <Stagger
          as="ul"
          gap={0.08}
          className="mt-12 grid grid-cols-1 gap-5 lg:mt-16 lg:grid-cols-3 lg:gap-6"
        >
          {HARDWARE_NODES.map((node) => (
            <StaggerItem key={node.id} as="li" pop className="flex">
              <article className="group relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] border-2 border-ink bg-ink p-6 text-paper shadow-[0_32px_70px_-36px_rgba(11,11,13,0.75)] transition-transform duration-300 hover:-translate-y-1 sm:rounded-[32px] sm:p-8">
                <Shape
                  kind={node.shape}
                  color={node.accent}
                  className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 opacity-15 transition-transform duration-500 group-hover:scale-110"
                />

                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold tracking-[0.18em] text-sun">
                      {node.number}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60" />
                        <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      {t(`selfHostedSection.nodes.${node.id}.badge`, { defaultValue: node.shortBadge })}
                    </span>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <NodeGlyph id={node.id} />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/65">
                      {t(`selfHostedSection.nodes.${node.id}.role`)}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-3xl font-semibold tracking-[-0.04em] text-paper sm:text-[2.15rem] sm:leading-[1.04]">
                    {node.name}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-paper/80 sm:text-base">
                    {t(`selfHostedSection.nodes.${node.id}.detail`)}
                  </p>
                </div>

                <div className="relative mt-8 flex flex-wrap gap-2 border-t border-paper/15 pt-5">
                  {node.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-paper/20 bg-paper/5 px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-paper/90"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal
          delay={0.12}
          className="mt-10 flex flex-col justify-between gap-5 rounded-[24px] border-2 border-ink bg-paper px-6 py-5 shadow-[0_20px_50px_-30px_rgba(11,11,13,0.4)] sm:flex-row sm:items-center sm:px-8"
        >
          <div className="flex items-center gap-3.5">
            <Shape kind="sparkle" color="cobalt" className="h-6 w-6 flex-none" />
            <p className="text-sm font-medium leading-snug text-ink sm:text-base">
              {t('selfHostedSection.footerNote')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => scrollToSection('infrastructure')}
                className="btn btn-ink !py-2.5"
              >
                {t('selfHostedSection.exploreInfra')} <ArrowDown className="h-4 w-4" />
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href="https://uptime.nevatal.id"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line !py-2.5"
              >
                {t('selfHostedSection.liveStatus')} <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </MorphSection>
  )
}

export default SelfHostedSection
