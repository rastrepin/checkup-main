import { db } from '@/lib/supabase';
import type { BranchLite } from '@/components/city/BookingFlow';

// Філії, яких не показують сторінки чекапів основного домену (хаб міста, хаб статі, вікові сторінки, «Мій план»).
// РОКЛ (Рівне): «Центр оперативної та малоінвазивної гінекології» – відділення в тій самій будівлі, що й поліклініка;
// для чекапів це одна філія (Ігор 13.12.2026). Запис центру лишається в базі для хірургії на rokl.check-up.in.ua.
// MED OK (Вінниця): філія «Вишенька» (вул. Ващука, 20Б) – не для чекапів (Ігор 21.12.2026); лікарі там приймають.
export const CHECKUP_HIDDEN_BRANCH_SLUGS = ['rokl-gynecology', 'medok-vinnytsia-vyshenka'] as const;

/** Фільтр запиту clinic_branches: прибирає філії зі списку вище. */
export function withoutHiddenCheckupBranches<Q extends { not: (col: string, op: string, val: string) => Q }>(q: Q): Q {
  return q.not('slug', 'in', `(${CHECKUP_HIDDEN_BRANCH_SLUGS.join(',')})`);
}

/** Філії клініки для форми запису (BookingFlow) на сторінці клініки: без прихованих, за sort_order.
 *  Помилка бази → порожній список (форма тоді не показує вибір філії). Ігор 21.12: у формі має бути вибір філії. */
export async function loadCheckupBranches(clinicId: string): Promise<BranchLite[]> {
  try {
    const sb = db() as any;
    const { data } = await withoutHiddenCheckupBranches(
      sb.from('clinic_branches').select('id, name_ua, address_ua, metro_ua').eq('clinic_id', clinicId),
    ).order('sort_order', { ascending: true });
    return (data ?? []) as BranchLite[];
  } catch {
    return [];
  }
}
