// Картка місця прийому лікаря (специфікація 2026-12-doctor-consultant §5). Не ProgramLocation (CM §29.11 – філія клініки).
// Очно: місто (17 px 600) → клініка → адреса → дні → тривалість. Онлайн: «Онлайн» → канал → дні → тривалість.
// Днів у даних немає – рядок `noDaysLabel` («Дату узгоджує менеджер після заявки»).
// Без годин, телефону, посилання на сайт клініки і без кнопки (ui-kit §6.1, §6.8).
// Білий фон, рамка --border, радіус 12, поле --space-card. Сітку (1 / 2 з 768 / 3 з 1280) задає LocationGrid.

import type { ReactNode } from 'react';

export interface LocationCardProps {
  title: string;
  /** Очно – назва клініки; онлайн – канал. */
  name?: string;
  address?: string;
  /** Дні прийому – лише з даних. */
  days?: string;
  noDaysLabel?: string;
  /** «Консультація 30 хв». */
  duration?: string;
}

export default function LocationCard({ title, name, address, days, noDaysLabel, duration }: LocationCardProps) {
  return (
    <div className="bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[17px] font-semibold text-text-primary leading-snug">{title}</h3>
      {name && <p className="mt-2 text-ink leading-snug">{name}</p>}
      {address && <p className="mt-1 text-[15px] text-text-secondary leading-snug">{address}</p>}
      {(days || noDaysLabel) && <p className="mt-3 text-[15px] text-text-secondary leading-snug">{days ?? noDaysLabel}</p>}
      {duration && <p className="mt-1 text-[15px] text-text-secondary leading-snug">{duration}</p>}
    </div>
  );
}

export function LocationGrid({ children }: { children: ReactNode }) {
  return <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
