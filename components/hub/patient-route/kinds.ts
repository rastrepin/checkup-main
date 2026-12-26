import type { RouteKind, RoutePosition, RouteStageId } from './types'

/** «Де ви зараз?» і порядок етапів: однакові на всіх сторінках одного набору, тому тут, а не в .md (ui-kit §6.15 п.15.1). */
export const ROUTE_POSITION_LABEL = 'Де ви зараз?'

export const ROUTE_KINDS: Record<RouteKind, { order: RouteStageId[]; positions: RoutePosition[] }> = {
  surgery: {
    order: ['contact', 'decision', 'preparation', 'surgery', 'recovery', 'next'],
    positions: [
      { id: 'considering', label: 'Думаю про операцію', stage: 'decision' },
      { id: 'scheduled', label: 'Операцію призначено', stage: 'preparation' },
      { id: 'after', label: 'Після операції', stage: 'recovery' },
    ],
  },
  procedure: {
    order: ['decision', 'booking', 'preparation', 'procedure', 'result'],
    positions: [
      { id: 'considering', label: 'Думаю про процедуру', stage: 'decision' },
      { id: 'scheduled', label: 'Процедуру призначено', stage: 'preparation' },
      { id: 'after', label: 'Після процедури', stage: 'result' },
    ],
  },
  checkup: {
    order: ['preparation', 'exam', 'results'],
    positions: [
      { id: 'considering', label: 'Планую чекап', stage: 'preparation' },
      { id: 'after', label: 'Уже маю результати', stage: 'results' },
    ],
  },
}
