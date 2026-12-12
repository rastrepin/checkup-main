// Ціна зі знижкою (ui-kit 6.8): ціна до сплати – Source Serif 4, 20px 700, --ink; закреслена ціна в клініці – 14px --text-secondary;
// бейдж «−N%» – --discount-badge-text на --teal-soft (4.94). Закреслена ціна – лише коли ціна в клініці більша (lib/programs/price.ts).
// Спільний компонент: картки програм клінік (§6.12а). Вікові сторінки (AgeProgramCard) мають копію – перенесення на цей компонент – задача Library Engineer.

import { priceDiscount } from '@/lib/programs/price';
import { formatPrice, type Currency } from '@/lib/format/price';

export default function PriceDiscount({ price, regular, currency = 'UAH', className = '' }: { price: number; regular?: number | null; currency?: Currency; className?: string }) {
  const disc = priceDiscount(regular ?? null, price);
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className="font-serif text-[20px] font-bold text-ink leading-tight">{formatPrice(price, currency)}</span>
      {disc && (
        <>
          <s className="text-[14px] text-text-secondary">
            <span className="sr-only">Ціна в клініці без знижки: </span>
            {formatPrice(disc.regular, currency)}
          </s>
          <span className="text-[13px] font-semibold text-[var(--discount-badge-text)] bg-teal-soft rounded-[var(--radius-sm)] px-1.5 py-0.5">−{disc.pct}%</span>
        </>
      )}
    </p>
  );
}
