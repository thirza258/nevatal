import Heading from '../components/motion/Heading'
import Reveal from '../components/motion/Reveal'
import AgentWorldSection from '../features/agent-world/AgentWorldSection'
import { useAgentWorld } from '../features/agent-world/useAgentWorld'

/**
 * Agent World as one section of the studio homepage.
 *
 * The hub is public, so with no live runtime configured the section starts in
 * a clearly labelled Preview: sample agents keep the buildings alive while the
 * visitor is looking at the studio. A configured runtime replaces the preview
 * with real agent state.
 */
const AgentWorldShowcase = () => {
  const world = useAgentWorld(import.meta.env, { initialPreviewWhenOffline: true })

  return (
    <section
      id="agent-world"
      className="relative scroll-mt-24 border-t border-ink/10 bg-paper py-20 sm:scroll-mt-28 sm:py-28"
    >
      <div className="container-x">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow text-ink">
                <span className="h-2 w-2 rounded-full bg-cobalt" aria-hidden="true" />
                Studio in motion
              </p>
              <Heading
                text="A living studio, in pixels."
                accent="in pixels."
                className="h-section mt-6 max-w-4xl"
              />
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
                Every project in the studio has an agent and a room. When an execution starts, one
                wakes up, walks through the transit lane and works at its office desk; when it
                finishes, it walks home and goes back to sleep. What you see is the agents’ real
                state — or a clearly labelled preview when no runtime is connected.
              </p>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-ink/60">
              Two cutaway buildings, one profile per project, live floor by floor. Open a
              character or a room label to inspect its profile, project and current task.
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