import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { Project } from '../data/projects'
import { hostOf } from '../lib/categories'
import { spring } from '../lib/motion'
import { ArrowUpRight, Close, ImageIcon, Monitor } from './icons'

const LIVE_TIMEOUT_MS = 9000
const SHOT_RETRY_MS = 7000
const SHOT_MAX_ATTEMPTS = 8
const SHOT_READY_WIDTH = 1000

type Tab = 'live' | 'screenshot'

const shotSource = (url: string, seed: string, attempt: number) =>
  `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=1280&h=800&v=${seed}${attempt}`

const TABS = [
  { id: 'live', label: 'Live', icon: Monitor },
  { id: 'screenshot', label: 'Screenshot', icon: ImageIcon },
] as const

// These sites send `X-Frame-Options: DENY`/`SAMEORIGIN` or a CSP
// `frame-ancestors` policy that forbids nevatal.id. Start them on the
// screenshot so the dialog never shows the browser's "content is blocked"
// frame; Live stays available for anyone who wants to try.
const FRAME_BLOCKED = new Set([
  'ai-hub',
  'divinityai',
  'adcontrol-learning',
  'sdg-country-profiles',
  'uptime-medics',
  'nevatal-cloud',
  'webisaurus',
  'videotex',
  'url-shortener',
  'noelle',
  'english-practice',
  'linghwa',
  'endorbit',
])

const ProjectPreview = ({
  project,
  url,
  onClose,
}: {
  project: Project
  url: string
  onClose: () => void
}) => {
  const [tab, setTab] = useState<Tab>(FRAME_BLOCKED.has(project.slug) ? 'screenshot' : 'live')
  const [liveReady, setLiveReady] = useState(false)
  const [liveTimedOut, setLiveTimedOut] = useState(false)
  const [shotMode, setShotMode] = useState<'local' | 'remote'>('local')
  const [shotAttempt, setShotAttempt] = useState(0)
  const [shotReady, setShotReady] = useState(false)
  const [seed, setSeed] = useState(() => Math.random().toString(36).slice(2, 8))
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const root = dialogRef.current
      if (!root) return
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  useEffect(() => {
    if (tab !== 'live' || liveReady || liveTimedOut) return
    const timer = window.setTimeout(() => {
      setLiveTimedOut(true)
      setTab('screenshot')
    }, LIVE_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [tab, liveReady, liveTimedOut])

  useEffect(() => {
    if (tab !== 'screenshot' || shotMode !== 'remote' || shotReady) return
    if (shotAttempt >= SHOT_MAX_ATTEMPTS - 1) return
    const timer = window.setTimeout(() => setShotAttempt((attempt) => attempt + 1), SHOT_RETRY_MS)
    return () => window.clearTimeout(timer)
  }, [tab, shotMode, shotAttempt, shotReady])

  const shotExhausted =
    shotMode === 'remote' && tab === 'screenshot' && !shotReady && shotAttempt >= SHOT_MAX_ATTEMPTS - 1
  const host = hostOf(url)
  const localShot = `/previews/${project.slug}.webp`

  const retryScreenshot = () => {
    setSeed(Math.random().toString(36).slice(2, 8))
    setShotMode('remote')
    setShotAttempt(0)
    setShotReady(false)
  }

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex bg-ink/60 backdrop-blur-md sm:items-center sm:justify-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.name} preview`}
        initial={{ opacity: 0, scale: 0.92, y: 40, clipPath: 'inset(8% 8% 8% 8% round 48px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={spring}
        className="flex h-full w-full flex-col overflow-hidden bg-paper shadow-2xl sm:h-[82vh] sm:max-w-6xl sm:rounded-[28px]"
      >
        <header className="flex items-center gap-2 border-b border-ink/10 px-3 py-3 sm:gap-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[15px] font-semibold tracking-[-0.02em]">{project.name}</p>
            <p className="truncate font-mono text-[11px] text-ink/75">{host}</p>
          </div>

          <div className="flex flex-none rounded-full border border-ink/15 bg-ink/[0.04] p-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition-colors ${
                    active ? 'text-paper' : 'text-ink/75 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="preview-tab-pill"
                      className="absolute inset-0 rounded-full bg-ink shadow-sm"
                      transition={spring}
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10 hidden sm:inline">{label}</span>
                </button>
              )
            })}
          </div>

          {project.note && (
            <span className="hidden lg:inline-block rounded-full bg-sun-soft px-2.5 py-1 font-mono text-[10px] text-ink/80">
              {project.note}
            </span>
          )}

          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-none items-center gap-1 rounded-full border border-ink/20 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink transition hover:border-ink hover:bg-ink hover:text-paper"
            >
              <span className="hidden sm:inline">Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-none items-center gap-1 rounded-full bg-sun px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink transition hover:bg-ink hover:text-sun"
          >
            <span className="hidden sm:inline">Open site</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>

          <motion.button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            whileHover={{ rotate: 90 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="flex-none rounded-full border border-ink/15 p-1.5 text-ink/70 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            <Close className="h-4 w-4" />
          </motion.button>
        </header>

        <AnimatePresence initial={false}>
          {tab === 'screenshot' && liveTimedOut && !liveReady && (
            <motion.p
              key="notice"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="border-b border-sun bg-sun-soft px-4 py-2 text-xs leading-relaxed text-ink"
            >
              The live view didn’t load in time, so a screenshot is shown instead. You can switch
              back to Live anytime.
            </motion.p>
          )}
        </AnimatePresence>

        <div className="relative flex-1 overflow-hidden bg-ink/[0.03]">
          <AnimatePresence mode="wait" initial={false}>
            {tab === 'live' ? (
              <motion.div
                key="live"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0"
              >
                <iframe
                  src={url}
                  title={`${project.name} live preview`}
                  className="h-full w-full border-0 bg-paper"
                  onLoad={() => setLiveReady(true)}
                  allow="fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
                />
                {!liveReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper">
                    <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-sun border-t-ink" />
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/75">Loading live preview…</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="screenshot"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0"
              >
                <img
                  key={shotMode === 'local' ? 'local' : shotAttempt}
                  src={shotMode === 'local' ? localShot : shotSource(url, seed, shotAttempt)}
                  alt={`Screenshot of ${project.name}`}
                  className={`h-full w-full object-cover object-top transition-opacity duration-700 ${
                    shotReady ? 'opacity-100' : 'opacity-30'
                  }`}
                  onLoad={(event) => {
                    if (shotMode === 'local' || event.currentTarget.naturalWidth >= SHOT_READY_WIDTH) {
                      setShotReady(true)
                    }
                  }}
                  onError={() => {
                    if (shotMode === 'local') {
                      setShotReady(false)
                      setShotMode('remote')
                    }
                  }}
                />
                {!shotReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                    {shotExhausted ? (
                      <>
                        <p className="text-sm font-semibold">The screenshot is still rendering.</p>
                        <p className="max-w-sm text-xs leading-relaxed text-ink/75">
                          A fresh capture can take a minute. Try again, or open the site directly.
                        </p>
                        <motion.button
                          type="button"
                          onClick={retryScreenshot}
                          whileTap={{ scale: 0.96 }}
                          className="btn btn-ink mt-1 !px-4 !py-2 text-xs"
                        >
                          Retry screenshot
                        </motion.button>
                      </>
                    ) : (
                      <>
                        <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-sun border-t-ink" />
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink/75">
                          {shotMode === 'local'
                            ? 'Loading preview…'
                            : `Generating screenshot… ${
                                shotAttempt > 0
                                  ? `attempt ${shotAttempt + 1} of ${SHOT_MAX_ATTEMPTS}`
                                  : ''
                              }`}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-ink/10 px-5 py-3">
          <p className="text-[11px] leading-relaxed text-ink/75">
            {tab === 'live'
              ? 'Blank frame? The site may block embedding — switch to Screenshot.'
              : shotMode === 'local'
                ? 'Preview captured from the live site.'
                : 'Screenshots render on demand via WordPress mShots.'}
          </p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-none text-xs font-medium text-ink/70 underline underline-offset-4 hover:text-ink"
          >
            Open {host}
          </a>
        </footer>
      </motion.div>
    </motion.div>,
    document.body
  )
}

export default ProjectPreview
