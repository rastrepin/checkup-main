// Рядок ціни консультації з датою (специфікація 2026-12-doctor-consultant §6).
// Рядок на формат: «Харків · 1 500 грн · 30 хв». Під рядками – дата («ціни на 12.2026») і, якщо є, що входить.
// Ціна – Source Serif 4, 20 px 700, --text-primary; дата і «що входить» – 14 px --text-secondary.
// Числа – лише з даних (.md); запасних чисел немає. Немає рядків – компонент нічого не рендерить.

export interface PriceRow {
  format: string;
  price: string;
  duration?: string;
}

export default function ConsultationPrice({
  rows,
  dateLabel,
  includes,
}: {
  rows: PriceRow[];
  /** Готовий підпис дати: «ціни на 12.2026». */
  dateLabel?: string;
  includes?: string;
}) {
  if (rows.length === 0) return null;
  return (
    <div>
      <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {rows.map((r) => (
          <li key={r.format} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3.5">
            <span className="text-[17px] font-semibold text-ink">{r.format}</span>
            <span className="flex items-baseline gap-3">
              <span className="text-[20px] font-bold text-text-primary" style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}>
                {r.price}
              </span>
              {r.duration && <span className="text-[14px] text-text-secondary">· {r.duration}</span>}
            </span>
          </li>
        ))}
      </ul>
      {dateLabel && <p className="mt-3 text-[14px] text-text-secondary">{dateLabel}</p>}
      {includes && <p className="mt-1 text-[14px] text-text-secondary">{includes}</p>}
    </div>
  );
}
