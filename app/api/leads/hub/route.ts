import { NextRequest, NextResponse } from 'next/server';
import * as prolaps from '@/lib/hub/prolaps-content';
import * as mioma from '@/lib/hub/mioma-content';
import * as septum from '@/lib/hub/septum-content';
import * as adenoidy from '@/lib/hub/adenoidy-content';

export const runtime = 'nodejs';

// Заявки з хабу діагнозу (область пропозицій) ідуть тим самим шляхом, що із сайту лікаря
// і піддомену клініки: POST /api/leads/onclinic платформи → onclinic_leads → Telegram-група
// клініки за clinic_slug. Цей маршрут лише пересилає заявку сервер-сервер, бо ендпоінт
// платформи не приймає запити з браузера іншого домену. У базу тут нічого не пишеться.
// Наявний /api/leads (таблиця leads, потік чекапів) не змінюється.

// Хаби діагнозу: адреса сторінки, source_cta і перелік клінік пропозицій. Без поля hub – пролапс
// (так надсилала форма до появи другого хабу).
const HUBS: Record<string, { path: string; sourceCta: string; clinicSlugs: string[] }> = {
  prolaps: { path: prolaps.HUB_PATH, sourceCta: prolaps.HUB_SOURCE_CTA, clinicSlugs: prolaps.HUB_CLINIC_SLUGS },
  mioma: { path: mioma.HUB_PATH, sourceCta: mioma.HUB_SOURCE_CTA, clinicSlugs: mioma.HUB_CLINIC_SLUGS },
  septum: { path: septum.HUB_PATH, sourceCta: septum.HUB_SOURCE_CTA, clinicSlugs: septum.HUB_CLINIC_SLUGS },
  adenoidy: { path: adenoidy.HUB_PATH, sourceCta: adenoidy.HUB_SOURCE_CTA, clinicSlugs: adenoidy.HUB_CLINIC_SLUGS },
};

const PLATFORM_ORIGIN = (process.env.LEADS_PLATFORM_ORIGIN ?? 'https://onclinic.check-up.in.ua').replace(/\/+$/, '');

interface HubLeadPayload {
  hub?: string;
  name?: string;
  phone?: string;
  consent_given?: boolean;
  clinic_slug?: string;
  preferred_doctor?: string;
  session_id?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
  referrer?: string | null;
  /** honeypot – має бути порожнім */
  website?: string;
}

function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) digits = `38${digits}`;
  return digits.length === 12 && digits.startsWith('380') ? `+${digits}` : null;
}

export async function POST(req: NextRequest) {
  let body: HubLeadPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  // Honeypot: тихо приймаємо, нікуди не пересилаємо
  if (body.website) return NextResponse.json({ ok: true });

  const name = (body.name ?? '').trim();
  const phone = normalizePhone(body.phone ?? '');
  if (name.length < 2 || !phone || body.consent_given !== true) {
    return NextResponse.json({ error: 'validation failed' }, { status: 422 });
  }

  const hub = HUBS[(body.hub ?? 'prolaps').trim()];
  if (!hub) {
    return NextResponse.json({ error: 'unknown hub' }, { status: 422 });
  }

  // Клініка – лише з переліку пропозицій хабу.
  const clinicSlug = (body.clinic_slug ?? '').trim();
  if (!hub.clinicSlugs.includes(clinicSlug)) {
    return NextResponse.json({ error: 'unknown clinic' }, { status: 422 });
  }
  const doctor = (body.preferred_doctor ?? '').trim();
  if (!/^[a-z0-9-]{2,80}$/.test(doctor)) {
    return NextResponse.json({ error: 'unknown doctor' }, { status: 422 });
  }

  const payload = {
    name,
    phone,
    contact_channels: ['call'],
    consent_given: true,
    // Хаб діагнозу: операцію не обрано, лікар підбирає метод на консультації.
    // case_slug = null, тому платформа не пише quoted_price і не виводить рядок «Операція».
    consultation_intent: 'method_selection',
    case_slug: null,
    preferred_doctor: doctor,
    clinic_slug: clinicSlug,
    source_cta: hub.sourceCta,
    source_page: hub.path,
    // Домен сторінки-джерела: посилання в Telegram веде на хаб, а не на сайт клініки.
    source_origin: 'https://check-up.in.ua',
    session_id: body.session_id ?? null,
    utm_source: body.utm_source ?? null,
    utm_medium: body.utm_medium ?? null,
    utm_campaign: body.utm_campaign ?? null,
    utm_content: body.utm_content ?? null,
    utm_term: body.utm_term ?? null,
    referrer: body.referrer ?? null,
  };

  const clientIp = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for');
  try {
    const res = await fetch(`${PLATFORM_ORIGIN}/api/leads/onclinic`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Адреса відвідувача – для карантину зайвих заявок на платформі (там зберігається лише її хеш).
        ...(clientIp ? { 'x-lead-client-ip': clientIp } : {}),
        'User-Agent': req.headers.get('user-agent') ?? 'check-up.in.ua hub',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      console.error('[leads/hub] platform', res.status, clinicSlug);
      return NextResponse.json({ error: 'lead not accepted' }, { status: 502 });
    }
  } catch (err: unknown) {
    console.error('[leads/hub] platform', err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: 'lead not accepted' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
