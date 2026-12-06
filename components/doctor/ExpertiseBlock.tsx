// «Експертиза і підхід» (текст v2.4, ключ expertise): напрям – що лікар досліджує – що це дає на консультації.
// Картки InfoCard-подібні (components-map §29.20): H3 19 px, без кнопки; з 1024 px – 2 колонки.
// Підпис другої частини – «На консультації», мітка 13 px капсом (не eyebrow перед H2). Кольори – токени.

export interface ExpertiseItem {
  title: string;
  research: string;
  gives: string;
}

export default function ExpertiseBlock({ items, givesLabel = 'На консультації' }: { items: ExpertiseItem[]; givesLabel?: string }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-[var(--space-heading)] grid gap-5 lg:grid-cols-2">
      {items.map((it) => (
        <article key={it.title} className="bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-5 lg:p-6">
          <h3 className="text-[19px] font-bold text-ink leading-snug">{it.title}</h3>
          <p className="mt-3 text-text-secondary leading-relaxed">{it.research}</p>
          {it.gives && (
            <div className="mt-4 pt-4 border-t border-[var(--border)]">
              <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-text-secondary">{givesLabel}</p>
              <p className="mt-2 text-ink leading-relaxed">{it.gives}</p>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
