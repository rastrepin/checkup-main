// CareerTimeline (специфікація 2026-12-doctor-consultant §3, блок 7; копія контракту для checkup-main).
// Рік – подія, від ранніх до пізніх. Немає пунктів – компонент нічого не рендерить (блоку немає).
// Вертикальна лінія – --border, маркер – роль 5 (--brand-secondary), рік – Source Serif, --text-primary.

export interface CareerItem {
  year: string;
  event: string;
}

export default function CareerTimeline({ items }: { items: CareerItem[] }) {
  if (items.length === 0) return null;
  return (
    <ol className="mt-[var(--space-heading)] relative border-l-2 border-[var(--border)] ml-1.5 space-y-6">
      {items.map((it) => (
        <li key={`${it.year}-${it.event}`} className="relative pl-6">
          <span aria-hidden="true" className="absolute -left-[7px] top-[7px] w-3 h-3 rounded-full bg-[var(--brand-secondary)] ring-4 ring-white" />
          <p className="text-[19px] font-bold text-text-primary leading-tight" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
            {it.year}
          </p>
          <p className="mt-1 text-text-secondary leading-relaxed">{it.event}</p>
        </li>
      ))}
    </ol>
  );
}
