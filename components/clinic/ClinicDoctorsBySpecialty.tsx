// Лікарі клініки за спеціальностями (нове, 12.12.2026; рішення Ігоря: на сторінці клініки – спеціальності, лікарі з фото – після вибору).
// Кожна спеціальність – акордеон <details> (6.10: згорнутий вміст лишається в HTML). Усередині – компактні рядки: фото 64px, ПІБ, інші ролі, ціна, «Про лікаря».
// Лікар із кількома спеціальностями показується в кожній. Рядки «володіє англійською», «стаж» і категорія – не спеціальності.

import type { ClinicDoctor } from '@/lib/clinics/content';

const NOT_SPECIALTY = /англійськ|стаж/i;
const normalize = (r: string) => r.replace(/\s+(першої|другої|вищої)\s+категорії$/i, '').trim();

export function specialtiesOf(d: ClinicDoctor): string[] {
  return d.roles.filter((r) => !NOT_SPECIALTY.test(r)).map(normalize);
}

function doctorsWord(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return 'лікар';
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'лікарі';
  return 'лікарів';
}

export default function ClinicDoctorsBySpecialty({ doctors, price }: { doctors: ClinicDoctor[]; price: (n: number) => string }) {
  const groups = new Map<string, ClinicDoctor[]>();
  for (const d of doctors) {
    for (const s of specialtiesOf(d)) {
      if (!groups.has(s)) groups.set(s, []);
      groups.get(s)!.push(d);
    }
  }
  const list = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'uk'));

  return (
    <div className="mt-[var(--space-block)] max-w-[720px] border-t border-section-border">
      {list.map(([spec, docs]) => (
        <details key={spec} className="group border-b border-section-border">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-12 py-3 flex items-center gap-3">
            <span className="flex-1 text-[17px] font-semibold text-ink leading-snug">{spec}</span>
            <span className="text-[14px] text-text-secondary whitespace-nowrap">
              {docs.length} {doctorsWord(docs.length)}
            </span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-link transition-transform duration-200 group-open:rotate-180">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <ul className="pb-4 space-y-3">
            {docs.map((d) => {
              const other = specialtiesOf(d).filter((s) => s !== spec);
              return (
                <li key={d.uid}>
                  <a href={d.url} className="flex items-center gap-3 p-2 -mx-2 rounded-[var(--radius-lg)] hover:bg-bg-subtle">
                    {d.photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={d.photo} alt={d.name} loading="lazy" width={64} height={64} className="w-16 h-16 shrink-0 rounded-[var(--radius-xl)] object-cover object-top bg-bg-muted" />
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block text-[16px] font-semibold text-ink leading-snug">{d.name}</span>
                      {other.length > 0 && <span className="block text-[14px] text-text-secondary leading-snug">{other.join(' · ')}</span>}
                      <span className="block text-[14px] text-text-secondary leading-snug">
                        Консультація <span className="font-semibold text-ink">{price(d.price)}</span>
                      </span>
                    </span>
                    <span className="hidden sm:inline shrink-0 text-[14px] text-link underline underline-offset-[3px]">Про лікаря</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}
