'use client';

// «Для кого шукаєте інформацію?» – вибір на сторінці клініки (Ігор 23.12.2026, Кредоклінік): спершу хто, потім вік,
// далі – лише потрібні лікарі, програми і можливості. Панелі готує сервер (node), усі вони є в HTML;
// компонент лише ховає зайві (як components/city/BankFilter). Вибір рахує подія clinic_for_whom.
// Програми для однієї статі у спільній панелі ховає обгортка: group-data-[who=…]/who:hidden.

import { useState, type ReactNode } from 'react';
import { track } from '@vercel/analytics';

export interface ForWhomGroup {
  key: string;
  label: string;
  /** Панелі групи. Одна панель – питання про вік не показуємо. */
  options: { panel: string; label: string }[];
}

const OPTION =
  'min-h-12 px-4 py-2.5 rounded-[var(--radius-lg)] border-[1.5px] text-[16px] font-semibold leading-snug text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]';
const ON = 'bg-brand-primary text-brand-primary-text border-brand-primary';
const OFF = 'bg-white text-ink border-[var(--border-strong)] hover:bg-brand-primary-soft';

export default function ClinicForWhom({
  clinic,
  groups,
  panels,
  whoLabel,
  ageLabel,
}: {
  clinic: string;
  groups: ForWhomGroup[];
  panels: { key: string; node: ReactNode }[];
  whoLabel: string;
  ageLabel: string;
}) {
  const [who, setWho] = useState<string | null>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const group = groups.find((g) => g.key === who);

  const show = (w: string, p: string) => {
    setPanel(p);
    // Vercel Analytics приймає до 2 властивостей події.
    track('clinic_for_whom', { clinic, segment: `${w}/${p}` });
  };
  const pickWho = (g: ForWhomGroup) => {
    if (g.key === who) return;
    setWho(g.key);
    if (g.options.length === 1) show(g.key, g.options[0].panel);
    else setPanel(null);
  };

  return (
    <div className="group/who mt-6" data-who={who ?? undefined}>
      <div role="group" aria-label={whoLabel} className="grid grid-cols-2 gap-3 md:grid-cols-4 max-w-[720px]">
        {groups.map((g) => (
          <button key={g.key} type="button" aria-pressed={g.key === who} onClick={() => pickWho(g)} className={`${OPTION} ${g.key === who ? ON : OFF}`}>
            {g.label}
          </button>
        ))}
      </div>
      {group && group.options.length > 1 && (
        <div className="mt-6">
          <p className="text-[17px] font-semibold text-ink">{ageLabel}</p>
          <div role="group" aria-label={ageLabel} className="mt-3 flex flex-wrap gap-3">
            {group.options.map((o) => (
              <button key={o.panel} type="button" aria-pressed={o.panel === panel} onClick={() => o.panel !== panel && show(group.key, o.panel)} className={`${OPTION} ${o.panel === panel ? ON : OFF}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div aria-live="polite">
        {panels.map((p) => (
          <div key={p.key} className={p.key === panel ? 'mt-10' : 'hidden'}>
            {p.node}
          </div>
        ))}
      </div>
    </div>
  );
}
