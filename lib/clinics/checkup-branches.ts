// Філії, яких не показують сторінки чекапів основного домену (хаб міста, хаб статі, вікові сторінки, «Мій план»).
// РОКЛ (Рівне): «Центр оперативної та малоінвазивної гінекології» – відділення в тій самій будівлі, що й поліклініка;
// для чекапів це одна філія (Ігор 13.12.2026). Запис центру лишається в базі для хірургії на rokl.check-up.in.ua.
export const CHECKUP_HIDDEN_BRANCH_SLUGS = ['rokl-gynecology'] as const;

/** Фільтр запиту clinic_branches: прибирає філії зі списку вище. */
export function withoutHiddenCheckupBranches<Q extends { not: (col: string, op: string, val: string) => Q }>(q: Q): Q {
  return q.not('slug', 'in', `(${CHECKUP_HIDDEN_BRANCH_SLUGS.join(',')})`);
}
