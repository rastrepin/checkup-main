'use client';

// Фільтр «Лівий / Правий берег» для карток клінік хабу міста (Ігор 12.12, Київ: «Хаб: фільтр у першій версії»).
// Усі картки є в серверному HTML; фільтр лише ховає зайві (атрибут клас hidden), як фільтр «Вік» каталогу хабу статі.
// Вигляд – той самий select, що у фільтрі каталогу (components/city/ProgramCatalog.tsx).

import { useState, type ReactNode } from 'react';
import { CatalogLink } from '@/components/city/BookingFlow';

import { bankMatches, type Bank, type ClinicBank } from '@/lib/cities/banks';

export type { Bank };

const SELECT =
  'min-h-[44px] w-full sm:w-auto rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-white px-3 text-[15px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]';

export interface BankFilterLabels {
  label: string;
  all: string;
  right: string;
  left: string;
}

export const BANK_FILTER_LABELS: BankFilterLabels = {
  label: 'Берег',
  all: 'Усі',
  right: 'Правий берег',
  left: 'Лівий берег',
};

export default function BankFilter({
  items,
  gridClassName,
  labels = BANK_FILTER_LABELS,
  labelClassName = 'mt-6',
  after,
  catalogLink,
}: {
  items: { key: string; bank: ClinicBank | null; node: ReactNode }[];
  gridClassName: string;
  labels?: BankFilterLabels;
  /** Відступ над полем: хаб – mt-6; зона програм вікової сторінки – без відступу. */
  labelClassName?: string;
  /** Під картками (зона вікової сторінки): примітка «Порядок – не рейтинг». */
  after?: ReactNode;
  /** Посилання на каталог сторінки статі: вибраний берег додається до адреси (#age=…&bank=…), Київ, Ігор 20.12. */
  catalogLink?: { href: string; label: string; filterAge: string; programsCount: number; note?: string | null } | null;
}) {
  const [bank, setBank] = useState<'' | Bank>('');
  return (
    <div>
      <label className={`${labelClassName} flex flex-col gap-1 text-[14px] text-text-secondary`}>
        {labels.label}
        <select value={bank} onChange={(e) => setBank(e.target.value === 'left' || e.target.value === 'right' ? e.target.value : '')} className={SELECT}>
          <option value="">{labels.all}</option>
          <option value="right">{labels.right}</option>
          <option value="left">{labels.left}</option>
        </select>
      </label>
      <div className={gridClassName}>
        {items.map((it) => (
          <div key={it.key} className={bankMatches(it.bank, bank) ? 'contents' : 'hidden'}>
            {it.node}
          </div>
        ))}
      </div>
      {after}
      {catalogLink && (
        <div className="mt-4 flex flex-col gap-1">
          <CatalogLink
            href={bank ? `${catalogLink.href}&bank=${bank}` : catalogLink.href}
            label={catalogLink.label}
            filterAge={catalogLink.filterAge}
            programsCount={catalogLink.programsCount}
          />
          {catalogLink.note && <p className="text-[14px] leading-snug text-text-secondary">{catalogLink.note}</p>}
        </div>
      )}
    </div>
  );
}
