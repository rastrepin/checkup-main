import { countText } from '@/components/frame/ProgramCard';
import type { ClinicProgramListItem } from '@/components/clinic/ClinicProgramList';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { db } from '@/lib/supabase';
import type { CheckupProgram } from '@/lib/types';

// Програми клініки з бази (checkup_programs, program_type 'clinic', активні) для сторінки клініки на основному домені:
// картка акордеона ClinicProgramList + запис для BookingFlow. Спільне для ClinicPage (Київ) і сторінок Львова (26.12).

export interface DbProgramItem {
  item: ClinicProgramListItem;
  booking: CheckupProgram;
}

/** «2 консультації · 4 обстеження · 9 аналізів» – лічильники складу з бази, як у каталогах міст. */
function countsLine(c: ProgramComposition): string | undefined {
  const parts = [
    ...(c.counts.consultations > 0 ? [countText(c.counts.consultations, ['консультація', 'консультації', 'консультацій'])] : []),
    ...(c.counts.diagnostics > 0 ? [countText(c.counts.diagnostics, ['обстеження', 'обстеження', 'обстежень'])] : []),
    ...(c.counts.analyses > 0 ? [countText(c.counts.analyses, ['аналіз', 'аналізи', 'аналізів'])] : []),
  ];
  return parts.length ? parts.join(' · ') : undefined;
}

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;

export async function loadDbPrograms(clinicId: string | null | undefined, clinicName: string): Promise<DbProgramItem[]> {
  if (!clinicId) return [];
  try {
    const sb = db() as any;
    const { data: rows } = await sb
      .from('checkup_programs')
      .select('*')
      .eq('clinic_id', clinicId)
      .eq('program_type', 'clinic')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    return await Promise.all(
      ((rows ?? []) as CheckupProgram[]).map(async (p) => {
        const c = await fetchProgramComposition(p.id, { programName: p.name_ua, clinicName }, p.composition);
        return {
          booking: p,
          item: {
            slug: p.slug,
            title: p.name_ua,
            intro: countsLine(c),
            points: [c.consultationsSummary, c.instrumentalSummary, c.labSummary].filter(Boolean) as string[],
            price: payable(p),
            priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
          },
        };
      }),
    );
  } catch {
    return [];
  }
}
