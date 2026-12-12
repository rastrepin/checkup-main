'use client'

import { useEffect } from 'react'
import { Analytics } from '@vercel/analytics/next'

/**
 * Аналітика Next-сторінок check-up.in.ua (рішення Ігоря 11.12.2026: 1А, 2А, 3А).
 * Копія components/analytics/SiteAnalytics.tsx з checkup-platform – тримати однаковими.
 * Сторінки Tilda, що віддаються через middleware, мають власні лічильники Tilda.
 *
 * 1. Vercel Web Analytics – на всіх хостах. Без cookie. Домен Vercel пише сам
 *    (вкладка Hostnames у звіті).
 * 2. Microsoft Clarity (вебвізор) – лише на робочих доменах (не *.vercel.app) і не на pl.check-up.in.ua
 *    (сайт для ЄС: потрібен банер згоди на cookie). Вантажиться після події
 *    load і в момент простою браузера – на швидкість першого показу не впливає.
 *    Маскування тексту і форм – режим Strict у налаштуваннях проекту Clarity.
 *
 * Свої пристрої: ?va=off вимикає обидва лічильники в цьому браузері, ?va=on
 * вмикає назад (localStorage 'va-disable', спосіб із документації Vercel).
 */
// ID проекту Clarity «check-up» (Ігор 11.12). Не секрет: він і так видний у коді сторінки.
// Змінна NEXT_PUBLIC_CLARITY_ID у Vercel, якщо задана, має пріоритет.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || 'wiq5wjj9hv'
const CLARITY_EXCLUDED_HOSTS = ['pl.check-up.in.ua']

function isDisabled(): boolean {
  try {
    const flag = new URLSearchParams(window.location.search).get('va')
    if (flag === 'off') localStorage.setItem('va-disable', '1')
    if (flag === 'on') localStorage.removeItem('va-disable')
    return !!localStorage.getItem('va-disable')
  } catch {
    return false
  }
}

function loadClarity(id: string) {
  const host = window.location.hostname
  if (host.endsWith('.vercel.app') || host === 'localhost') return
  if (CLARITY_EXCLUDED_HOSTS.includes(host)) return
  if (isDisabled()) return
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any
  if (w.clarity) return
  w.clarity = function (...args: unknown[]) {
    ;(w.clarity.q = w.clarity.q || []).push(args)
  }
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.clarity.ms/tag/${id}`
  document.head.appendChild(s)
}

function useClarity() {
  useEffect(() => {
    if (!CLARITY_ID) return
    const id = CLARITY_ID
    const start = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ric = (window as any).requestIdleCallback as ((cb: () => void) => void) | undefined
      if (ric) ric(() => loadClarity(id))
      else setTimeout(() => loadClarity(id), 2000)
    }
    if (document.readyState === 'complete') start()
    else {
      window.addEventListener('load', start, { once: true })
      return () => window.removeEventListener('load', start)
    }
  }, [])
}

export function SiteAnalytics() {
  useClarity()
  return <Analytics beforeSend={(event) => (isDisabled() ? null : event)} />
}
