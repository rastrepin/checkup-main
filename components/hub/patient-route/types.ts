/**
 * Контракт PatientRoute: ui-kit §6.15, components-map §36 (checkup-platform). Копія для агрегатора:
 * без «Підходу лікаря» і даних відділення (вони лише на сайті лікаря), з набором етапів (kind).
 */

/** surgery – операція (міома, опущення), procedure – процедура без стаціонару (колоноскопія). */
export type RouteKind = 'surgery' | 'procedure'

export type RouteStageId =
  | 'contact' | 'decision' | 'preparation' | 'surgery' | 'recovery' | 'next'
  | 'booking' | 'procedure' | 'result'

export type RoutePositionId = 'considering' | 'scheduled' | 'after'

export interface RoutePosition {
  id: RoutePositionId
  label: string
  /** Етап, який відкриває цей вибір. */
  stage: RouteStageId
}

export interface RouteStage {
  id: RouteStageId
  title: string
  /** 1–2 речення, видимі завжди. */
  summary: string
  /** Абзаци під «Детальніше». Немає – розкриття немає, посилання видно одразу. */
  details?: string[]
  /** Мітка часу над заголовком. */
  timeLabel?: string
  /** Строк під колом етапу на desktop (лише з даних). */
  duration?: string
  /** Бюджет кроку: лише сума з джерелом, без середніх між клініками. */
  budget?: string
  links?: { label: string; href: string }[]
}

export interface PatientRouteProps {
  /** id для аналітики: 'hub-kolonoskopiya'. */
  route: string
  kind: RouteKind
  h2: string
  lead?: string
  stages: RouteStage[]
  /** Адреса сторінки + '#marshrut' (без стану вибору). */
  shareUrl: string
}
