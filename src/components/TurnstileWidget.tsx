import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface TurnstileRenderOptions {
  sitekey: string
  action?: string
  theme?: 'light' | 'dark' | 'auto'
  language?: string
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'timeout-callback'?: () => void
  'error-callback'?: () => boolean | void
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
    __onTurnstileLoad?: () => void
  }
}

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__onTurnstileLoad'
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? ''

let scriptLoadPromise: Promise<TurnstileApi> | null = null

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile)
  }
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise<TurnstileApi>((resolve, reject) => {
    window.__onTurnstileLoad = () => {
      if (window.turnstile) {
        resolve(window.turnstile)
      } else {
        scriptLoadPromise = null
        reject(new Error('Turnstile API unavailable after load'))
      }
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-cf-turnstile="true"]',
    )
    if (existing) {
      existing.addEventListener(
        'error',
        () => {
          scriptLoadPromise = null
          reject(new Error('Failed to load Turnstile script'))
        },
        { once: true },
      )
      return
    }

    const script = document.createElement('script')
    script.src = TURNSTILE_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.dataset.cfTurnstile = 'true'
    script.onerror = () => {
      scriptLoadPromise = null
      script.remove()
      reject(new Error('Failed to load Turnstile script'))
    }
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

interface TurnstileWidgetProps {
  action: 'register' | 'quick_reminder'
  theme: 'light' | 'dark'
  resetKey?: number
  onTokenChange: (token: string | null) => void
}

export default function TurnstileWidget({
  action,
  theme,
  resetKey = 0,
  onTokenChange,
}: TurnstileWidgetProps) {
  const { t, i18n } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)
  const onTokenChangeRef = useRef(onTokenChange)
  const [hasLoadError, setHasLoadError] = useState(false)

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange
  }, [onTokenChange])

  const language = (i18n.resolvedLanguage ?? 'es').split('-')[0]

  useEffect(() => {
    if (!SITE_KEY) return

    let cancelled = false

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return
        setHasLoadError(false)
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          action,
          theme,
          language,
          callback: (token) => {
            if (!cancelled) onTokenChangeRef.current(token)
          },
          'expired-callback': () => {
            if (!cancelled) onTokenChangeRef.current(null)
          },
          'timeout-callback': () => {
            if (!cancelled) onTokenChangeRef.current(null)
          },
          'error-callback': () => {
            if (!cancelled) onTokenChangeRef.current(null)
          },
        })
      })
      .catch(() => {
        if (!cancelled) {
          setHasLoadError(true)
          onTokenChangeRef.current(null)
        }
      })

    return () => {
      cancelled = true
      const currentWidgetId = widgetIdRef.current
      widgetIdRef.current = null
      if (currentWidgetId && window.turnstile) {
        try {
          window.turnstile.remove(currentWidgetId)
        } catch {
          // Ignore cleanup errors if iframe was already detached.
        }
      }
    }
  }, [action, theme, language])

  useEffect(() => {
    if (resetKey === 0) return
    const currentWidgetId = widgetIdRef.current
    if (currentWidgetId && window.turnstile) {
      try {
        window.turnstile.reset(currentWidgetId)
      } catch {
        // Ignore reset errors if widget is not ready yet.
      }
    }
  }, [resetKey])

  if (!SITE_KEY) {
    return (
      <p
        className={`rounded-md p-3 text-sm ${
          theme === 'dark'
            ? 'border border-red-300/30 bg-red-950/50 text-red-100'
            : 'bg-red-50 text-red-700'
        }`}
        role="alert"
      >
        {t('turnstile.errors.missingSiteKey')}
      </p>
    )
  }

  if (hasLoadError) {
    return (
      <p
        className={`rounded-md p-3 text-sm ${
          theme === 'dark'
            ? 'border border-red-300/30 bg-red-950/50 text-red-100'
            : 'bg-red-50 text-red-700'
        }`}
        role="alert"
      >
        {t('turnstile.errors.loadFailed')}
      </p>
    )
  }

  return <div className="flex justify-center" ref={containerRef} />
}
