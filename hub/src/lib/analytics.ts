type AnalyticsProps = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>
    gtag?: (...args: unknown[]) => void
    plausible?: (name: string, options?: { props?: AnalyticsProps }) => void
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined

/**
 * GA4 is optional. Events still reach dataLayer, plausible, and the debug
 * CustomEvent when no provider is configured.
 */
export const initAnalytics = () => {
  if (!measurementId || document.getElementById('ga4-script')) return

  const script = document.createElement('script')
  script.id = 'ga4-script'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer || []
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args as unknown as Record<string, unknown>)
  }
  window.gtag('js', new Date())
  window.gtag('config', measurementId, { send_page_view: true })
}

export const trackEvent = (name: string, props: AnalyticsProps = {}) => {
  const payload: AnalyticsProps = {
    ...props,
    page_location: window.location.href,
  }

  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...payload })
  window.gtag?.('event', name, payload)
  window.plausible?.(name, { props: payload })
  window.dispatchEvent(
    new CustomEvent('nevatal:analytics', { detail: { name, props: payload } })
  )

  if (import.meta.env.DEV) {
    console.debug('[analytics]', name, payload)
  }
}

const isPortfolioHost = (hostname: string) =>
  hostname === 'thirza258.github.io' || hostname.endsWith('.thirza258.github.io')

/**
 * One delegated listener covers every studio → portfolio link, including
 * links rendered later by React. Direction is always nevatal→portfolio here.
 */
export const initCrosslinkTracking = () => {
  const onClick = (event: MouseEvent) => {
    const element = event.target as Element | null
    const anchor = element?.closest('a')
    if (!anchor?.href) return

    let target: URL
    try {
      target = new URL(anchor.href)
    } catch {
      return
    }

    if (!isPortfolioHost(target.hostname)) return

    trackEvent('crosslink_click', {
      direction: 'nevatal→portfolio',
      campaign: target.searchParams.get('utm_campaign') ?? 'unknown',
      page_location: window.location.href,
    })
  }

  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
