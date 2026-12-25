import { db } from '@/lib/supabase';
import type { CheckupProgram } from '@/lib/types';
import { OFFER_NAME_RX, type TildaHubEntry } from './registry';

export interface TildaHubOffer {
  program: CheckupProgram;
  clinicName: string;
}

/** Програми клінік міста з бази (checkup_programs, program_type = 'clinic'), що підходять хабу за назвою. */
export async function fetchTildaHubOffers(hub: TildaHubEntry): Promise<TildaHubOffer[]> {
  const rx = OFFER_NAME_RX[hub.kind];
  if (!rx || !hub.dbCity) return [];
  try {
    const sb = db() as any;
    const { data: clinics } = await sb.from('clinics').select('id, name').eq('city', hub.dbCity).eq('is_active', true);
    const ids = ((clinics ?? []) as { id: string }[]).map((c) => c.id);
    if (ids.length === 0) return [];
    const { data: programs } = await sb
      .from('checkup_programs')
      .select('*')
      .in('clinic_id', ids)
      .eq('program_type', 'clinic')
      .eq('is_active', true);
    const nameById: Record<string, string> = Object.fromEntries(((clinics ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));
    return ((programs ?? []) as CheckupProgram[])
      .filter((p) => rx.test(p.name_ua ?? ''))
      .sort((a, b) => (a.price_discount ?? 0) - (b.price_discount ?? 0))
      .map((program) => ({ program, clinicName: nameById[program.clinic_id] ?? '' }));
  } catch {
    return [];
  }
}
