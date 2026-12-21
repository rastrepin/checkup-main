// Програми клініки компактним списком-акордеоном (рішення Ігоря 13.12: «як перелік лікарів»).
// Копія checkup-platform components/clinic-checkup/ProgramList.tsx з тим самим контрактом (components-map v8.1 §35):
// правило вибору – на сторінці клініки ProgramList, ProgramCard (тут ClinicProgramCard) – решта місць.
// Рядок – <details>, усі згорнуті: h3 назва, ціна до сплати, шеврон. Розгорнуто: склад до 4 пунктів, PriceDiscount,
// «Записатися» (secondary, коли програм 2+) → форма з обраною програмою, «Детальніше про програму» – лише з url.
// Серверний компонент: вміст згорнутих рядків лишається в HTML.

import { BookCta } from '@/components/city/BookingFlow';
import PriceDiscount from '@/components/frame/PriceDiscount';
import { formatPrice } from '@/lib/format/price';

export interface ClinicProgramListItem {
  slug: string;
  title: string;
  /** Рядок над складом (напр. лічильники «1 консультація · 3 обстеження · 11 аналізів»). */
  intro?: string;
  points?: string[];
  price: number | null;
  priceOld?: number | null;
  url?: string | null;
  /** Посилання на сторінку платформи, де ця програма стоїть поруч з програмами інших клінік (вікова сторінка міста). */
  compare?: { href: string; label: string } | null;
}

export default function ClinicProgramList({ items, sourceCta = 'clinic_program' }: { items: ClinicProgramListItem[]; sourceCta?: string }) {
  return (
    <div className="mt-[var(--space-block)] max-w-[720px] border-t border-[var(--border)]">
      {items.map((p) => (
        <details key={p.slug} className="group border-b border-[var(--border)]">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-14 py-3 flex items-center gap-3">
            <h3 className="flex-1 min-w-0 text-[17px] font-bold text-ink leading-snug">{p.title}</h3>
            {p.price != null && <span className="text-[15px] font-semibold text-ink whitespace-nowrap">{formatPrice(p.price)}</span>}
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-link transition-transform duration-200 group-open:rotate-180">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <div className="pb-5">
            {p.intro && <p className="text-[15px] text-text-secondary leading-relaxed">{p.intro}</p>}
            {(p.points?.length ?? 0) > 0 && (
              <ul className="mt-2 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
                {p.points!.slice(0, 4).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
            {p.price != null && (
              <div className="mt-4">
                <PriceDiscount price={p.price} regular={p.priceOld} />
              </div>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3">
              <BookCta programSlug={p.slug} sourceCta={sourceCta} lead={{ entryPoint: 'page' }} label="Записатися" variant={items.length > 1 ? 'secondary' : 'primary'} />
              {p.compare && (
                <a href={p.compare.href} className="text-[15px] text-link underline underline-offset-[3px]">
                  {p.compare.label}
                </a>
              )}
              {p.url && (
                <a href={p.url} className="text-[15px] text-link underline underline-offset-[3px]">
                  Детальніше про програму
                </a>
              )}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
