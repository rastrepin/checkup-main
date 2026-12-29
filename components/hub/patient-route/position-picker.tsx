'use client'

import {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
  type KeyboardEvent, type MouseEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { routeEvents } from '@/lib/ga4'
import { RouteShare } from './route-share'
import { ROUTE_POSITION_LABEL } from './kinds'
import type { RoutePosition, RoutePositionId, RouteStageId } from './types'

/**
 * Клієнтський острів PatientRoute (ui-kit §6.15): усе, що потребує JS, і нічого більше.
 * Шкала (`children`) – серверний HTML; острів не перерендерює її, а лише ставить на її елементи
 * атрибути стану (data-state, data-active, ARIA) і відкриває <details>. Без JS шкала – список розкриттів.
 *
 *  - «Де ви зараз?» – радіогрупа (стрілки клавіатури – рідна поведінка radio): розкриває етап,
 *    ставить «Ви тут» / «Що далі», прокручує до етапу, шле route_position. Вибір не зберігається:
 *    ні cookie, ні localStorage, ні URL – лише стан у памʼяті сторінки.
 *  - route_stage_open – лише коли пацієнтка сама розкрила етап (клік по «Детальніше»; на desktop – вкладка
 *    чи «Попередній/Наступний»). Розкриття через вибір події не шле.
 *  - Від lg: вкладки (role="tablist", ←/→), картка «Що далі» і кнопки.
 *  - «Поділитися маршрутом» зʼявляється після першого розкритого етапу.
 */

const DESKTOP_QUERY = '(min-width: 1024px)'
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

interface StageBrief { id: RouteStageId; title: string; summary: string }

interface Props {
  route: string
  baseId: string
  title: string
  order: RouteStageId[]
  positions: RoutePosition[]
  stages: StageBrief[]
  shareUrl: string
  /** H2 і лід (серверний HTML). */
  intro: ReactNode
  /** Шкала `<ol>` (серверний HTML). */
  children: ReactNode
}

export function PositionPicker({
  route, baseId, title, order, positions, stages, shareUrl, intro, children,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const userOpen = useRef(new Set<RouteStageId>())
  const [mounted, setMounted] = useState(false)
  const [desktop, setDesktop] = useState(false)
  const [position, setPosition] = useState<RoutePositionId | null>(null)
  const [active, setActive] = useState<RouteStageId>(stages[0].id)
  const [opened, setOpened] = useState(false)
  const [slot, setSlot] = useState<HTMLElement | null>(null)

  /** Етап, до якого веде вибір: перший наявний на сторінці з порядком ≥ заданого (сторінка може мати не всі етапи). */
  const resolveStage = useCallback((target: RouteStageId): RouteStageId => {
    const at = order.indexOf(target)
    return (stages.find((s) => order.indexOf(s.id) >= at) ?? stages[stages.length - 1]).id
  }, [stages, order])

  const hereId = position ? resolveStage(positions.find((p) => p.id === position)!.stage) : null
  const hereIdx = hereId ? stages.findIndex((s) => s.id === hereId) : -1
  const activeIdx = stages.findIndex((s) => s.id === active)

  // ── монтування: після гідрації вмикаємо вибір і desktop-розкладку ──────────────────────
  useIsoLayoutEffect(() => {
    setMounted(true)
    setSlot(rootRef.current?.querySelector<HTMLElement>('[data-pr-aside]') ?? null)
    const mq = window.matchMedia(DESKTOP_QUERY)
    const sync = () => setDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const stageEls = useCallback(
    () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('li[data-stage]') ?? []),
    [],
  )

  // ── стан етапів на шкалі: «Ви тут» / «Що далі» / попередні; поточна вкладка ───────────
  useEffect(() => {
    if (!mounted) return
    stageEls().forEach((li, i) => {
      const state = hereIdx < 0 ? '' : i < hereIdx ? 'past' : i === hereIdx ? 'here' : i === hereIdx + 1 ? 'next' : ''
      if (state) li.dataset.state = state
      else delete li.dataset.state
      if (desktop && li.dataset.stage === active) li.dataset.active = ''
      else delete li.dataset.active
    })
  }, [mounted, desktop, hereIdx, active, stageEls])

  // ── desktop: вкладки (ARIA) і текст усіх етапів відкритий; mobile: <details> за вибором ──
  useEffect(() => {
    if (!mounted || !desktop) return
    const root = rootRef.current!
    const ol = root.querySelector<HTMLElement>('ol.pr-list')!
    const lis = stageEls()
    const userOpened = userOpen.current
    ol.setAttribute('role', 'tablist')
    ol.setAttribute('aria-label', title)
    ol.querySelectorAll(':scope > li').forEach((li) => li.setAttribute('role', 'presentation'))
    for (const li of lis) {
      const tab = li.querySelector<HTMLElement>('.pr-tab')!
      const panel = li.querySelector<HTMLElement>('.pr-body')!
      tab.setAttribute('role', 'tab')
      tab.setAttribute('aria-controls', panel.id)
      panel.setAttribute('role', 'tabpanel')
      panel.setAttribute('aria-labelledby', tab.id)
      const d = li.querySelector('details')
      if (d) d.open = true
    }
    return () => {
      ol.removeAttribute('role')
      ol.removeAttribute('aria-label')
      ol.querySelectorAll(':scope > li').forEach((li) => li.removeAttribute('role'))
      for (const li of lis) {
        const tab = li.querySelector<HTMLElement>('.pr-tab')!
        const panel = li.querySelector<HTMLElement>('.pr-body')!
        for (const a of ['role', 'aria-controls', 'aria-selected', 'tabindex']) tab.removeAttribute(a)
        for (const a of ['role', 'aria-labelledby']) panel.removeAttribute(a)
        const d = li.querySelector('details')
        if (d) d.open = userOpened.has(li.dataset.stage as RouteStageId)
      }
    }
  }, [mounted, desktop, title, stageEls])

  useEffect(() => {
    if (!mounted || !desktop) return
    for (const li of stageEls()) {
      const tab = li.querySelector<HTMLElement>('.pr-tab')!
      const on = li.dataset.stage === active
      tab.setAttribute('aria-selected', on ? 'true' : 'false')
      tab.setAttribute('tabindex', on ? '0' : '-1')
    }
  }, [mounted, desktop, active, stageEls])

  // ── дії ───────────────────────────────────────────────────────────────────────────────
  /** Пацієнтка сама перейшла до етапу (desktop: вкладка, «Попередній/Наступний»). */
  const goToStage = useCallback((id: RouteStageId) => {
    if (id === active) return
    routeEvents.stageOpen({ route, stage: id })
    setActive(id)
    setOpened(true)
  }, [active, route])

  function choose(p: RoutePosition) {
    const target = resolveStage(p.stage)
    setPosition(p.id)
    setActive(target)
    setOpened(true)
    userOpen.current.add(target)
    const li = stageEls().find((el) => el.dataset.stage === target)
    const d = li?.querySelector('details')
    if (d) d.open = true
    routeEvents.position({ route, position: p.id })
    if (!desktop && li) {
      const behavior = window.matchMedia(REDUCED_QUERY).matches ? 'auto' : 'smooth'
      requestAnimationFrame(() => li.scrollIntoView({ behavior, block: 'start' }))
    }
  }

  function onClick(e: MouseEvent<HTMLElement>) {
    const target = e.target as Element
    const summary = target.closest('summary')
    if (summary) {
      // Клік іде до перемикання <details>: open – ще стан «до». Закрите → зараз відкривається.
      const d = summary.parentElement as HTMLDetailsElement
      const id = d.closest<HTMLElement>('li[data-stage]')?.dataset.stage as RouteStageId | undefined
      if (!id) return
      if (!d.open) {
        userOpen.current.add(id)
        routeEvents.stageOpen({ route, stage: id })
        setOpened(true)
      } else {
        userOpen.current.delete(id)
      }
      return
    }
    if (desktop) {
      const id = target.closest<HTMLElement>('.pr-tab')?.closest<HTMLElement>('li[data-stage]')?.dataset.stage as RouteStageId | undefined
      if (id) goToStage(id)
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (!desktop) return
    const tab = (e.target as Element).closest<HTMLElement>('[role="tab"]')
    if (!tab) return
    const id = tab.closest<HTMLElement>('li[data-stage]')?.dataset.stage as RouteStageId | undefined
    if (!id) return
    const i = stages.findIndex((s) => s.id === id)
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % stages.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + stages.length) % stages.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = stages.length - 1
    else if (e.key === 'Enter' || e.key === ' ') next = i
    if (next < 0) return
    e.preventDefault()
    const nextId = stages[next].id
    goToStage(nextId)
    document.getElementById(`${baseId}-tab-${nextId}`)?.focus()
  }

  const prev = activeIdx > 0 ? stages[activeIdx - 1] : null
  const next = activeIdx < stages.length - 1 ? stages[activeIdx + 1] : null

  return (
    <div ref={rootRef} className="pr" data-route={route} onClick={onClick} onKeyDown={onKeyDown}>
      <div className="pr-head">
        <div className="pr-intro">{intro}</div>
        {/* Без JS вибір прихований (patient-route.css): шкала працює як список. */}
        <fieldset className="pr-picker">
          <legend className="pr-picker__legend">{ROUTE_POSITION_LABEL}</legend>
          <div className="pr-picker__options">
            {positions.map((p) => (
              <label key={p.id} className="pr-pill">
                <input
                  type="radio"
                  name={`${baseId}-position`}
                  value={p.id}
                  checked={position === p.id}
                  onChange={() => choose(p)}
                  className="pr-pill__input"
                />
                <span className="pr-pill__text">{p.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {children}

      {opened && <RouteShare route={route} url={shareUrl} title={title} />}

      {slot && desktop && createPortal(
        <div className="pr-aside">
          {next && (
            <div className="pr-next-card">
              <p className="pr-next-card__label">Що далі</p>
              <p className="pr-next-card__title">{next.title}</p>
              <p className="pr-next-card__text">{next.summary}</p>
            </div>
          )}
          <div className="pr-nav">
            <button type="button" className="pr-btn" disabled={!prev} onClick={() => prev && goToStage(prev.id)}>Попередній</button>
            <button type="button" className="pr-btn" disabled={!next} onClick={() => next && goToStage(next.id)}>Наступний</button>
          </div>
        </div>,
        slot,
      )}
    </div>
  )
}
