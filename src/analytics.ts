const PROD_HOSTNAME = 'azurpromiliawiki.github.io'
const CLARITY_PROJECT_ID = 'zw1japi2r6'
const GA_MEASUREMENT_ID = 'G-59BWHZRKMZ'

interface ClarityFn {
  (...args: unknown[]): void
  q?: IArguments[]
}

declare global {
  interface Window {
    clarity?: ClarityFn
    dataLayer?: IArguments[]
    gtag?: (...args: unknown[]) => void
  }
}

let initialized = false

function loadScript(src: string): void {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

function initClarity(projectId: string): void {
  if (!window.clarity) {
    const queueFn: ClarityFn = function () {
      ;(queueFn.q ??= []).push(arguments)
    }
    window.clarity = queueFn
  }
  loadScript(`https://www.clarity.ms/tag/${projectId}`)
}

function initGoogleAnalytics(measurementId: string): void {
  const dataLayer = (window.dataLayer ??= [])
  const gtag: (...args: unknown[]) => void = function () {
    dataLayer.push(arguments)
  }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', measurementId)
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`)
}

export function initAnalytics(): void {
  if (initialized) return
  if (!import.meta.env.PROD) return
  if (window.location.hostname !== PROD_HOSTNAME) return
  initialized = true
  initClarity(CLARITY_PROJECT_ID)
  initGoogleAnalytics(GA_MEASUREMENT_ID)
}
