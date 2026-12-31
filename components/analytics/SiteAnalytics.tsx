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
 * 3. PostHog (проба 2 тижні, Ігор 30–31.12.2026) – лише check-up.in.ua.
 *    Хмара ЄС (eu.i.posthog.com), без cookie: стан сесії в sessionStorage вкладки.
 *    Профілі людей не створюються (identified_only, ми нікого не ідентифікуємо).
 *    Запис сесій: усі поля форм і весь текст сторінки приховані (як Strict
 *    у Clarity); у подіях кліків текст і атрибути елементів не зберігаються. Бібліотека вантажиться окремим чанком після load
 *    і в момент простою – як Clarity, на перший показ не впливає.
 *    Ключ phc_… публічний (його бачить кожен браузер), тому запасне значення в коді.
 *
 * Свої пристрої: ?va=off вимикає обидва лічильники в цьому браузері, ?va=on
 * вмикає назад (localStorage 'va-disable', спосіб із документації Vercel).
 */
// ID проекту Clarity «check-up» (Ігор 11.12). Не секрет: він і так видний у коді сторінки.
// Змінна NEXT_PUBLIC_CLARITY_ID у Vercel, якщо задана, має пріоритет.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || 'wiq5wjj9hv'
const CLARITY_EXCLUDED_HOSTS = ['pl.check-up.in.ua']

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || 'phc_v29iXdNr4YYpSBDPKDXJy8PD9ZaTwdgu5nitHV7WyGxg'
// Вимикач без зміни коду: NEXT_PUBLIC_POSTHOG_OFF=1 у Vercel + redeploy.
const POSTHOG_OFF = process.env.NEXT_PUBLIC_POSTHOG_OFF === '1'
const POSTHOG_HOST = 'https://eu.i.posthog.com'
const POSTHOG_HOSTS = ['check-up.in.ua', 'www.check-up.in.ua']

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

async function loadPostHog() {
  if (POSTHOG_OFF || !POSTHOG_KEY) return
  if (!POSTHOG_HOSTS.includes(window.location.hostname)) return
  if (isDisabled()) return
  const { default: posthog } = await import('posthog-js')
  if (posthog.__loaded) return
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    persistence: 'sessionStorage',
    person_profiles: 'identified_only',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    // Медичний сайт: у кліках не зберігаємо текст і атрибути елементів.
    mask_all_text: true,
    mask_all_element_attributes: true,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: '*',
    },
  })
}

/** Запуск після події load і в момент простою браузера. */
function useAfterLoad(run: () => void) {
  useEffect(() => {
    const start = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ric = (window as any).requestIdleCallback as ((cb: () => void) => void) | undefined
      if (ric) ric(run)
      else setTimeout(run, 2000)
    }
    if (document.readyState === 'complete') start()
    else {
      window.addEventListener('load', start, { once: true })
      return () => window.removeEventListener('load', start)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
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
  useAfterLoad(() => {
    void loadPostHog()
  })
  return <Analytics beforeSend={(event) => (isDisabled() ? null : event)} />
}
