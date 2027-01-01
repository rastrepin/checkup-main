import { pair, priceLabel } from '@/lib/services/content';

/** Рядки «назва – ціна» з .md («назва | ціна»). */
export default function PriceRows({ rows }: { rows: string[] }) {
  return (
    <dl>
      {rows.map((r) => {
        const [name, price] = pair(r);
        return (
          <div key={r} className="flex items-baseline justify-between gap-4 py-2.5 border-t border-section-border first:border-t-0">
            <dt className="text-[15px] text-text-secondary leading-snug">{name}</dt>
            <dd className="shrink-0 whitespace-nowrap font-semibold text-ink">{priceLabel(price)}</dd>
          </div>
        );
      })}
    </dl>
  );
}
