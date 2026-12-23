// Картка програми клініки на сторінці клініки основного домену (ui-kit v1.25 §6.12а «Програми і запис»).
// Спільна для всіх сторінок клінік (Файна, РОКЛ…): зміна тут – на всіх сторінках.
// Склад: назва (h3), вступ, до 4 пунктів, ціна – спільний PriceDiscount (ui-kit 6.8),
// «Записатися» – secondary (програм на сторінці 2+, ui-kit §6.1) → форма з обраною програмою, «Детальніше про програму» – текстове посилання.

import { BookCta } from '@/components/city/BookingFlow';
import PriceDiscount from '@/components/frame/PriceDiscount';

export interface ClinicProgramCardProps {
  title: string;
  intro?: string;
  points?: string[];
  price: number | null;
  priceOld?: number | null;
  /** slug програми у формі запису (BookingFlow programs). */
  programSlug: string;
  /** Адреса сторінки програми. Немає – посилання не показується. */
  url?: string | null;
  sourceCta?: string;
  bookLabel?: string;
  moreLabel?: string;
}

export default function ClinicProgramCard({
  title,
  intro,
  points = [],
  price,
  priceOld,
  programSlug,
  url,
  sourceCta = 'clinic_program',
  bookLabel = 'Записатися',
  moreLabel = 'Детальніше про програму',
}: ClinicProgramCardProps) {
  return (
    <article className="flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[19px] font-bold text-ink leading-snug">{title}</h3>
      {intro && <p className="mt-2 text-[15px] text-text-secondary leading-relaxed">{intro}</p>}
      {points.length > 0 && (
        <ul className="mt-3 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
          {points.slice(0, 4).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        {price != null && <PriceDiscount price={price} regular={priceOld} />}
        <BookCta programSlug={programSlug} sourceCta={sourceCta} lead={{ entryPoint: 'page' }} label={bookLabel} variant="secondary" className="mt-3" />
        {url && (
          <a href={url} className="mt-3 inline-block text-[15px] text-link underline underline-offset-[3px]">
            {moreLabel}
          </a>
        )}
      </div>
    </article>
  );
}
