// Таблиця «Формат · Адреса · Ціна · Оплата» (текст v2.4: prices + locations однією таблицею).
// Desktop (≥ 1024 px) – справжня таблиця; mobile – той самий рядок карткою (одна таблиця в DOM, CSS змінює вигляд).
// Під таблицею – дата цін і примітка про дату прийому. Кольори – токени.

export interface FormatRow {
  format: string;
  place: string;
  address?: string;
  price?: string;
  duration?: string;
  payment: string;
}

const TH = 'text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-text-secondary px-4 py-3';
const TD = 'px-0 lg:px-4 py-1 lg:py-4 align-top';

export default function FormatsTable({
  rows,
  head = ['Формат', 'Адреса', 'Ціна', 'Оплата'],
  notes,
}: {
  rows: FormatRow[];
  head?: [string, string, string, string];
  notes?: string[];
}) {
  if (rows.length === 0) return null;
  return (
    <div className="mt-[var(--space-heading)]">
      <table className="w-full border-collapse block lg:table">
        <thead className="sr-only lg:not-sr-only lg:table-header-group">
          <tr className="border-b border-[var(--border)]">
            {head.map((h) => (
              <th key={h} scope="col" className={TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block lg:table-row-group space-y-3 lg:space-y-0">
          {rows.map((r, i) => (
            <tr
              key={`${r.format}-${i}`}
              className="block lg:table-row bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-4 lg:p-0 lg:border-0 lg:border-b lg:rounded-none"
            >
              <td className={`${TD} block lg:table-cell text-[17px] font-semibold text-ink`}>{r.format}</td>
              <td className={`${TD} block lg:table-cell text-ink`}>
                {r.place}
                {r.address && <span className="block text-[15px] text-text-secondary">{r.address}</span>}
              </td>
              <td className={`${TD} block lg:table-cell whitespace-nowrap`}>
                {r.price && <span className="text-[17px] font-bold text-text-primary">{r.price}</span>}
                {r.duration && <span className="text-[15px] text-text-secondary"> · {r.duration}</span>}
              </td>
              <td className={`${TD} block lg:table-cell text-[15px] text-text-secondary`}>
                <span className="lg:hidden">{head[3]}: </span>
                {r.payment}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {notes && notes.length > 0 && (
        <div className="mt-4 space-y-1">
          {notes.map((n) => (
            <p key={n} className="text-[14px] text-text-secondary">
              {n}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
