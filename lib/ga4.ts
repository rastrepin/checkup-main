/**
 * GA4 events для check-up.in.ua
 * Використовувати в client components: import { trackEvent } from '@/lib/ga4'
 */

declare global {
  // eslint-disable-next-line no-var
  var gtag: (cmd: string, event: string, params?: Record<string, unknown>) => void;
}

function track(event: string, params?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', event, params);
  }
}

// Quiz
export const ga4 = {
  quizStart: (city: string, page: string) =>
    track('quiz_start', { city, page }),

  quizStep: (step: string, value: string) =>
    track('quiz_step', { step, value }),

  quizRoadmapView: (program: string, city: string) =>
    track('quiz_roadmap_view', { program, city }),

  quizBranchSelect: (branch: string, city: string) =>
    track('quiz_branch_select', { branch, city }),

  // Leads
  formStart: (city: string) =>
    track('form_start', { city }),

  formSubmit: (city: string, program: string) =>
    track('form_submit', { city, program }),

  leadCreated: (city: string, value: number) =>
    track('lead_created', { city, value }),
};

/** Події блоку «Мій план» (docs/ux/specs/2026-11-my-plan.md §9). Без назв факторів ризику і причин (PLATFORM-LINE 7.1).
 *  Кожна – з variant і entry_point. Якщо GA на сторінці немає, подія нікуди не йде. */
export type PlanEventBase = { variant: number; entry_point: string };
export const planEvents = {
  clinicPick: (p: PlanEventBase & { clinic: string; position: number }) => track('plan_clinic_pick', p),
  itemDrop: (p: PlanEventBase & { slug: string }) => track('plan_item_drop', p),
  itemBack: (p: PlanEventBase & { slug: string }) => track('plan_item_back', p),
  /** Лише з ризик-флоу (my-plan v0.9 §9): slug, без назви фактора. */
  examAdd: (p: PlanEventBase & { slug: string; source: 'risk' }) => track('plan_exam_add', p),
  examRemove: (p: PlanEventBase & { slug: string; source: 'risk' }) => track('plan_exam_remove', p),
  cardFlip: (p: PlanEventBase & ({ slug: string } | { system: string })) => track('exam_card_flip', p),
  /** Набір системи додано / прибрано (§9): система і рівень. Заміна рівня – remove старого і add нового. */
  setAdd: (p: PlanEventBase & { system: string; level: 'base' | 'extended' }) => track('plan_set_add', p),
  setRemove: (p: PlanEventBase & { system: string; level: 'base' | 'extended' }) => track('plan_set_remove', p),
  riskFlowOpen: (p: PlanEventBase) => track('risk_flow_open', p),
  bookStart: (p: PlanEventBase & { items: number; clinic: string; price: number }) => track('plan_book_start', p),
};

/** Події каталогу програм клінік на хабі статі (gender-hub v0.1 §8). Усі – з variant і entry_point каталогу.
 *  Це параметри подій аналітики, не поля ліда: у лід каталог передає entry_point 'page' (маршрут заявок не змінюється). */
export const CATALOG_EVENT_BASE = { variant: 3, entry_point: 'gender-hub' } as const;
export const catalogEvents = {
  listFilter: (p: { filter: 'age' | 'bank'; value: string; source: 'link' | 'manual' }) => track('list_filter', { ...p, ...CATALOG_EVENT_BASE }),
  listSort: (p: { value: string }) => track('list_sort', { ...p, ...CATALOG_EVENT_BASE }),
  listMore: (p: { shown: number; total: number }) => track('list_more', { ...p, ...CATALOG_EVENT_BASE }),
  clinicOpen: (p: { clinic: string; program: string; position: number; sort: string; filters: string; has_discount: boolean }) =>
    track('clinic_open', { ...p, ...CATALOG_EVENT_BASE }),
};

/** Події списку програм вікової сторінки (age-page-zones v0.9.2 §8). Без GA подія нікуди не йде.
 *  catalog_link_click – клік по посиланню на каталог хабу статі; спрацьовує лише коли посилання увімкнене.
 */
export const programEvents = {
  catalogLinkClick: (p: { filter_age: string; programs_count: number }) => track('catalog_link_click', p),
};
