import type { Metadata } from 'next';
import ClinicTypicalPage from '@/components/clinic/ClinicTypicalPage';
import { readClinic, readClinicData } from '@/lib/clinics/content';
import { fetchProgramComposition, type ProgramComposition } from '@/lib/programs/composition';
import { countText } from '@/components/frame/ProgramCard';
import { db } from '@/lib/supabase';
import { loadCheckupBranches } from '@/lib/clinics/checkup-branches';
import { SITE_URL } from '@/lib/seo/approved-routes';
import { INDEX_ROBOTS } from '@/lib/seo/robots';
import type { CheckupProgram } from '@/lib/types';

// Сторінка клініки на основному домені: ЦМСД, Полтава (правило Ігоря 23.12.2026: типова, як R+).
// Тексти – content/clinics/cmsd.md, дані – content/clinics/cmsd.data.json; збірка – ClinicTypicalPage.
// Програми – з бази (checkup_programs ЦМСД), ті самі, що в каталогах Полтави. Заявки – канал клініки cmsd-poltava.
// Перемикання = адреса в approved-routes.json; до того – чернетка (?drafts=1 на прев'ю).

export const revalidate = 3600;

const SLUG = 'cmsd';
const URL = `${SITE_URL}/ukr/${SLUG}`;
const CLINIC_ID = 'f1a85e4a-aabf-4891-ac1a-21a9af699b4d';
const PHOTO = { src: '/assets/clinics/cmsd/klinika.jpg', w: 800, h: 600, alt: 'Приватна клініка ЦМСД, вул. Симона Петлюри, 3, Полтава' };

const content = readClinic(SLUG);
const data = readClinicData(SLUG);

export const metadata: Metadata = {
  title: { absolute: content.front.title },
  description: content.front.description,
  robots: INDEX_ROBOTS,
  alternates: { canonical: URL },
  openGraph: {
    title: content.front.title,
    description: content.front.description,
    url: URL,
    locale: 'uk_UA',
    type: 'website',
    images: [{ url: `${SITE_URL}${PHOTO.src}`, width: PHOTO.w, height: PHOTO.h }],
  },
};

interface Row {
  program: CheckupProgram;
  composition: ProgramComposition;
}

async function loadPrograms(): Promise<Row[]> {
  try {
    const sb = db() as any;
    const { data: rows } = await sb
      .from('checkup_programs')
      .select('*')
      .eq('clinic_id', CLINIC_ID)
      .eq('program_type', 'clinic')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    const list = (rows ?? []) as CheckupProgram[];
    const comps = await Promise.all(
      list.map((p) => fetchProgramComposition(p.id, { programName: p.name_ua, clinicName: 'ЦМСД' }, p.composition)),
    );
    return list.map((program, i) => ({ program, composition: comps[i] }));
  } catch {
    return [];
  }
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

// Перелінковка (SEO): програма → вікова сторінка Полтави, де вона стоїть поруч з програмами інших клінік
// (platform_program_offers ЦМСД, перевірено 23.12). Формула тексту – як у DENIS (Ігор 20.12, «2а»).
const AGES: Record<string, { path: string; label: string }> = {
  'do-30': { path: 'do-30-rokiv', label: 'до 30 років' },
  '30-40': { path: 'do-40-rokiv', label: '30–40 років' },
  '40-50': { path: '40-50-rokiv', label: '40–50 років' },
  'vid-50': { path: 'vid-50-rokiv', label: 'від 50 років' },
};

function compareOf(slug: string): { href: string; label: string } | null {
  const m = slug.match(/-(zhinky|choloviky)-(do-30|30-40|40-50|vid-50)$/);
  if (!m) return null;
  const female = m[1] === 'zhinky';
  const age = AGES[m[2]];
  return {
    href: `/ukr/${female ? 'female' : 'male'}-checkup/${age.path}/poltava`,
    label: `Чекап для ${female ? 'жінок' : 'чоловіків'} ${age.label} у Полтаві`,
  };
}

const payable = (p: CheckupProgram) => p.price_discount ?? p.price_regular ?? null;

export default async function Page() {
  const [bookingBranches, programs] = await Promise.all([loadCheckupBranches(CLINIC_ID), loadPrograms()]);

  return (
    <ClinicTypicalPage
      content={content}
      data={data}
      name="ЦМСД"
      city={{ slug: 'poltava', name: 'Полтава', hubLabel: 'Check-up у Полтаві', hubHref: '/ukr/poltava', hasNav: true }}
      eyebrow="Клініка в Полтаві"
      heroPhoto={PHOTO}
      locations={[
        { name: 'ЦМСД', street: 'вул. Симона Петлюри, 3', hours: ['Mo-Fr 08:00-20:00', 'Sa-Su 09:00-16:00'] },
      ]}
      programs={programs.map(({ program: p, composition }) => ({
        program: p,
        item: {
          slug: p.slug,
          title: p.name_ua,
          intro: countsLine(composition),
          points: [composition.consultationsSummary, composition.instrumentalSummary, composition.labSummary].filter(Boolean),
          price: payable(p),
          priceOld: p.price_discount != null && p.price_regular !== p.price_discount ? p.price_regular : null,
          compare: compareOf(p.slug),
        },
      }))}
      bookingBranches={bookingBranches}
      clinicId={CLINIC_ID}
      clinicSlug={content.front.clinic_slug}
    />
  );
}
