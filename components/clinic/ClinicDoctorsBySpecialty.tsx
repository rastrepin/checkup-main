// Лікарі клініки за спеціальностями (нове, 12.12.2026; ui-kit v1.25 §6.12а).
// Рядок = основна спеціальність лікаря (перша роль без категорії); кожен лікар показується один раз.
// Під назвою рядка – «також: …» (додаткові спеціальності лікарів групи). «Лікар УЗД», мова, стаж – не спеціальності.
// Кількість лікарів у рядку – лише коли їх 2 і більше (Ігор 21.12).
// Рядок – акордеон <details> (6.10: згорнутий вміст лишається в HTML). Усередині – фото 64px, ПІБ, стрілка переходу.
// Ціна: однакова в усіх – один раз над списком; різна – у рядку лікаря; немає ціни – рядок без ціни.
// Лікар без сторінки (url: null, Ігор 23.12: усі лікарі з сайту клініки) – рядок без посилання: замість фото – ініціали,
// під ціною – «Записатися» (на сторінці має бути форма DoctorBookingFlow або вікно ClinicPhoneModal).
// Виняток (ui-kit v1.25 §6.12а, 12.12): лікар лише з «Лікар УЗД» – група «Лікар УЗД».

import ClinicDoctorBook from '@/components/clinic/ClinicDoctorBook';
import type { ClinicDoctor } from '@/lib/clinics/content';

const NOT_SPECIALTY = /англійськ|стаж|^лікар узд$|^узд-спеціаліст$/i;
const normalize = (r: string) => r.replace(/\s+(першої|другої|вищої|\d-ї|[IІ]{1,3})\s+категорії$/i, '').trim();

export function specialtiesOf(d: ClinicDoctor): string[] {
  const list = d.roles.map(normalize).filter((r) => !NOT_SPECIALTY.test(r));
  if (list.length === 0 && d.roles.some((r) => /^лікар узд$/i.test(normalize(r)))) return ['Лікар УЗД'];
  return list;
}

function doctorsWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'лікар';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'лікарі';
  return 'лікарів';
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const initials = (name: string) => name.split(' ').slice(0, 2).map((w) => w.charAt(0)).join('');

/** Рядок лікаря: фото 64px (коли є), ПІБ, примітка, ціна; з url – посилання зі стрілкою. */
export function ClinicDoctorRow({ doctor: d, note, price }: { doctor: ClinicDoctor; note?: string; price?: (n: number) => string }) {
  const body = (
    <>
      {d.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={d.photo} alt={d.name} loading="lazy" width={64} height={64} className="w-16 h-16 shrink-0 rounded-[var(--radius-xl)] object-cover object-top bg-bg-muted" />
      )}
      {!d.photo && !d.url && (
        <span aria-hidden="true" className="w-16 h-16 shrink-0 rounded-[var(--radius-xl)] bg-brand-primary-soft text-link text-[18px] font-bold flex items-center justify-center">
          {initials(d.name)}
        </span>
      )}
      <span className="flex-1 min-w-0">
        <span className="block text-[16px] font-semibold text-ink leading-snug">{d.name}</span>
        {note && <span className="block text-[14px] text-text-secondary leading-snug">{note}</span>}
        {price && d.price != null && (
          <span className="block text-[14px] text-text-secondary leading-snug">
            {d.price_label ?? 'Консультація'} {d.price_from && 'від '}
            <span className="font-semibold text-ink">{price(d.price)}</span>
          </span>
        )}
        {!d.url && <ClinicDoctorBook name={d.name} />}
      </span>
    </>
  );
  if (!d.url) return <div className="flex items-center gap-3 p-2 -mx-2">{body}</div>;
  return (
    <a href={d.url} className="flex items-center gap-3 p-2 -mx-2 rounded-[var(--radius-lg)] hover:bg-bg-subtle">
      {body}
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-link">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </a>
  );
}

export default function ClinicDoctorsBySpecialty({ doctors, price }: { doctors: ClinicDoctor[]; price: (n: number) => string }) {
  const groups = new Map<string, ClinicDoctor[]>();
  for (const d of doctors) {
    const main = specialtiesOf(d)[0];
    if (!main) continue;
    if (!groups.has(main)) groups.set(main, []);
    groups.get(main)!.push(d);
  }
  const list = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'uk'));
  const prices = new Set(doctors.map((d) => d.price ?? null));
  const samePrice = prices.size === 1 ? doctors[0]?.price : null;

  return (
    <div className="mt-[var(--space-block)] max-w-[720px]">
      {samePrice != null && (
        <p className="mb-4 text-[16px] text-ink">
          Консультація лікаря – <span className="font-semibold">{price(samePrice)}</span>
        </p>
      )}
      <div className="border-t border-section-border">
        {list.map(([spec, docs]) => {
          const also = [...new Set(docs.flatMap((d) => specialtiesOf(d).slice(1)))].map(lower);
          return (
            <details key={spec} className="group border-b border-section-border">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-14 py-3 flex items-center gap-3">
                <span className="flex-1 min-w-0">
                  <h3 className="text-[17px] font-bold text-ink leading-snug">{spec}</h3>
                  {also.length > 0 && <span className="block text-[14px] text-text-secondary leading-snug">також: {also.join(', ')}</span>}
                </span>
                {docs.length > 1 && (
                  <span className="text-[14px] text-text-secondary whitespace-nowrap">
                    {docs.length} {doctorsWord(docs.length)}
                  </span>
                )}
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-link transition-transform duration-200 group-open:rotate-180">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <ul className="pb-4 space-y-2">
                {docs.map((d) => (
                  <li key={d.uid}>
                    <ClinicDoctorRow doctor={d} note={specialtiesOf(d).slice(1).join(' · ')} price={samePrice == null ? price : undefined} />
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
