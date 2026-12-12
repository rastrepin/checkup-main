// Картка програми на сторінці клініки (нове, 12.12.2026; ui-kit v1.25 §6.12а «Програми і запис»).
// Один компонент для всіх сторінок клінік (/ukr/fajna-clinic, /ukr/rokl …): зміна тут оновлює всі сторінки.
// Склад: назва, intro, до 4 пунктів, ціна (ui-kit 6.8: ціна Source Serif 20/700, закреслена ціна в клініці 14px, бейдж «−N%»),
// «Записатися» – secondary BookCta з обраною програмою (програм на сторінці 2+, ui-kit §6.1), «Детальніше» – посиланням.

import { BookCta } from '@/components/city/BookingFlow';
import { priceDiscount } from '@/lib/programs/price';
import type { ClinicProgram } from '@/lib/clinics/content';

const formatPrice = (n: number) => `${n.toLocaleString('uk-UA').replace(/ /g, ' ')} грн`;

export default function ClinicProgramCard({
  program: p,
  programSlug,
  bookLabel,
  maxPoints = 4,
}: {
  program: ClinicProgram;
  /** selected_program_slug у заявці, напр. «fajna-<uid Tilda>». */
  programSlug: string;
  bookLabel: string;
  maxPoints?: number;
}) {
  const intro = p.blocks.find((b): b is { text: string[] } => 'text' in b)?.text[0];
  const list = p.blocks.find((b): b is { list: string[] } => 'list' in b)?.list ?? [];
  const disc = priceDiscount(p.price_old, p.price);
  return (
    <article className="flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[19px] font-bold text-ink leading-snug">{p.title}</h3>
      {intro && <p className="mt-2 text-[15px] text-text-secondary leading-relaxed">{intro}</p>}
      {list.length > 0 && (
        <ul className="mt-3 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
          {list.slice(0, maxPoints).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-serif text-[20px] font-bold text-ink leading-tight">{formatPrice(p.price)}</span>
          {disc && (
            <>
              <s className="text-[14px] text-text-secondary">
                <span className="sr-only">Ціна в клініці без знижки: </span>
                {formatPrice(disc.regular)}
              </s>
              <span className="text-[13px] font-semibold text-ink bg-bg-subtle rounded-[var(--radius-sm)] px-1.5 py-0.5">−{disc.pct}%</span>
            </>
          )}
        </p>
        <BookCta programSlug={programSlug} sourceCta="clinic_program" lead={{ entryPoint: 'page' }} label={bookLabel} variant="secondary" className="mt-3" />
        <a href={p.url} className="mt-3 inline-block text-[15px] text-link underline underline-offset-[3px]">
          Детальніше про програму
        </a>
      </div>
    </article>
  );
}
