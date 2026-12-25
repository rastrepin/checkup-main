'use client'

import { useEffect, useRef, useState } from 'react'
import { routeEvents } from '@/lib/ga4'
import { RouteIcon } from './icons'

/**
 * «Поділитися маршрутом» (ui-kit §6.15 п.12): вторинна кнопка під шкалою.
 * navigator.share, якщо він є; інакше копія посилання і «Посилання скопійовано».
 * Посилання – адреса сторінки + #marshrut, без стану вибору. Подія route_share {route, method}.
 */

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    /* clipboard API недоступний (http, дозвіл): запасний шлях нижче */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function RouteShare({ route, url, title }: { route: string; url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  async function onShare() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url })
        routeEvents.share({ route, method: 'share' })
      } catch {
        /* людина закрила меню «Поділитися»: це не поширення, подію не шлемо */
      }
      return
    }
    if (await copyText(url)) {
      routeEvents.share({ route, method: 'copy' })
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 4000)
    }
  }

  return (
    <div className="pr-share">
      <button type="button" className="pr-btn pr-btn--link" onClick={onShare}>
        <RouteIcon name="share" width={16} height={16} />
        Поділитися маршрутом
      </button>
      <span role="status" aria-live="polite" className="pr-share__status">
        {copied ? 'Посилання скопійовано' : ''}
      </span>
    </div>
  )
}
