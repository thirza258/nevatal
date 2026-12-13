import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ProjectPreview from './ProjectPreview'
import Shape from './decor/Shape'
import type { Project } from '../data/projects'
import { portfolioUrl } from '../lib/constants'
import { trackEvent } from '../lib/analytics'
import { CATEGORY_SHAPE } from '../lib/categories'
import { revealProps } from '../lib/inview'
import { cardIn, spring } from '../lib/motion'
import { translateCategory, translateProject } from '../lib/projectTranslations'
import { ArrowUpRight, Eye } from './icons'
import { useTranslation } from 'react-i18next'

const ProjectCard = ({ project, showScreenshot = false }: { project: Project; showScreenshot?: boolean }) => {
  const { t } = useTranslation('home')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [shotVisible, setShotVisible] = useState(true)
  const previewTriggerRef = useRef<HTMLButtonElement>(null)
  const glyph = CATEGORY_SHAPE[project.category]
  const localizedProject = translateProject(project, t)

  return (
    <>
      <motion.article
        layout
        variants={cardIn}
        {...revealProps()}
        exit="out"
        whileHover={{ y: -8 }}
        transition={spring}
        className="group flex h-full flex-col rounded-[30px] border border-ink/10 bg-paper p-2.5 transition-[border-color,box-shadow] duration-300 hover:border-ink/20 hover:shadow-[0_34px_70px_-40px_rgba(11,11,13,0.45)]"
      >
        {showScreenshot && shotVisible && (
          <div className="relative overflow-hidden rounded-[22px] bg-paper-2">
            <picture>
              <source srcSet={`/previews/${project.slug}.webp`} type="image/webp" />
              <img
                src={`/previews/${project.slug}.jpg`}
                alt={t('projectUi.screenshotAlt', { name: project.name })}
                loading="lazy"
                decoding="async"
                width={1280}
                height={800}
                onError={() => setShotVisible(false)}
                className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
            </picture>
            <Shape
              kind={glyph.kind}
              color={glyph.color === 'ink' ? 'sun' : glyph.color}
              className="absolute -bottom-6 -right-6 h-20 w-20 rotate-12 scale-0 transition-transform duration-500 ease-out group-hover:rotate-45 group-hover:scale-100"
            />
          </div>
        )}

        <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-5">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink/75">
              <Shape kind={glyph.kind} color={glyph.color} className="h-3.5 w-3.5" />
              {translateCategory(project.category, t)}
            </span>
            {project.url ? (
              <span className="flex items-center gap-1.5">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('projectUi.visitDemo', { name: project.name })}
                    className="flex items-center gap-1 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink/75 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {t('projectUi.demo')}
                  </a>
                )}
                <motion.button
                  ref={previewTriggerRef}
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  aria-label={t('projectUi.previewProject', { name: project.name })}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink/75 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('projectUi.preview')}</span>
                </motion.button>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('projectUi.openProject', { name: project.name })}
                  className="grid h-8 w-8 place-items-center rounded-full bg-sun text-ink transition-transform duration-300 hover:rotate-45"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </span>
            ) : (
              <span className="rounded-full border border-ink/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/75">
                {t('projectUi.internal')}
              </span>
            )}
          </div>

          <h3 className="mt-5 font-display text-2xl font-semibold tracking-[-0.035em]">{project.name}</h3>
          <p className="mt-1.5 font-medium text-ink/75">{localizedProject.tagline}</p>
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/75">{localizedProject.description}</p>
          {localizedProject.note && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-sun/60 bg-sun-soft/60 px-3 py-1.5 text-xs text-ink/85">
              <span className="inline-block h-2 w-2 flex-none rounded-full bg-sun animate-pulse" />
              <span>{localizedProject.note}</span>
            </div>
          )}

          <div className="mt-auto flex flex-wrap gap-1.5 pt-6">
            {project.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 border-t border-ink/10 pt-3">
            <a
              href={portfolioUrl('product_card', '/#portfolio')}
              target="_blank"
              rel="noopener noreferrer me"
              onClick={() => trackEvent('builder_link_click', { placement: 'product_card' })}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[12px] font-medium leading-none text-ink/60 transition-colors hover:text-ink"
            >
              {t('projectUi.builtBy')} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </motion.article>
      <AnimatePresence onExitComplete={() => previewTriggerRef.current?.focus()}>
        {previewOpen && project.url && (
          <ProjectPreview
            key="preview"
            project={project}
            url={project.url}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default ProjectCard
