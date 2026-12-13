import Heading from '../components/motion/Heading'
import Reveal from '../components/motion/Reveal'
import AgentWorldSection from '../features/agent-world/AgentWorldSection'
import { useAgentWorld } from '../features/agent-world/useAgentWorld'
import { useTranslation } from 'react-i18next'

/**
 * Agent World as one section of the studio homepage.
 *
 * The hub is public, so with no live runtime configured the section starts in
 * a clearly labelled Preview: sample agents keep the buildings alive while the
 * visitor is looking at the studio. A configured runtime replaces the preview
 * with real agent state.
 */
const AgentWorldShowcase = () => {
  const { t } = useTranslation('home')
  const world = useAgentWorld(import.meta.env, { initialPreviewWhenOffline: true })

  return (
    <section
      id="agent-world"
      className="relative scroll-mt-24 border-t border-ink/10 bg-paper py-20 sm:scroll-mt-28 sm:py-28"
    >
      <div className="container-x">
        <Reveal>
          <div>
            <p className="eyebrow text-ink">
              <span className="h-2 w-2 rounded-full bg-cobalt" aria-hidden="true" />
              {t('agentWorldCopy.eyebrow')}
            </p>
            <Heading
              text={t('agentWorldCopy.title')}
              accent={t('agentWorldCopy.titleAccent')}
              className="h-section mt-6 max-w-4xl"
            />
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
              {t('agentWorldCopy.description')}
            </p>
          </div>
        </Reveal>

        <div className="mt-10">
          <AgentWorldSection world={world} />
        </div>
      </div>
    </section>
  )
}

export default AgentWorldShowcase