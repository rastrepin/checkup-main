'use client';

// Плитки «З чим можна записатися» (текст v2.4, ключ services). Вигляд – за зразком плиток операцій лікаря
// (components-map §15 DoctorOperationCard), але без ціни і без посилання на окрему сторінку: у послуги сторінки немає.
// Плитка – кнопка: відкриває форму запису (подія DOCTOR_BOOKING_EVENT) з назвою послуги – вона йде в заявку
// (аналітика попиту). Послуга «тільки очно» – у формі лише очні формати.
// Групи – H3 у порядку з файлу; плитки – сітка 1 / 2 / 3 колонки. Кольори – лише токени; crimson не використовуємо
// (плитка – не кнопка запису, дія позначена посиланням --link).

import { DOCTOR_BOOKING_EVENT, type DoctorBookingDetail } from './DoctorBookingFlow';

export interface ServiceTile {
  group: string;
  name: string;
  when: string;
  format: string;
  inPersonOnly: boolean;
}

export default function DoctorServiceTiles({ items, actionLabel = 'Записатися' }: { items: ServiceTile[]; actionLabel?: string }) {
  if (items.length === 0) return null;
  const groups: { group: string; items: ServiceTile[] }[] = [];
  for (const it of items) {
    const last = groups[groups.length - 1];
    if (last?.group === it.group) last.items.push(it);
    else groups.push({ group: it.group, items: [it] });
  }
  const open = (it: ServiceTile) => {
    const detail: DoctorBookingDetail = { sourceCta: 'doctor_service', service: it.name, inPersonOnly: it.inPersonOnly };
    window.dispatchEvent(new CustomEvent(DOCTOR_BOOKING_EVENT, { detail }));
  };
  return (
    <div className="mt-[var(--space-heading)] space-y-[var(--space-block)]">
      {groups.map((g) => (
        <div key={g.group}>
          <h3 className="text-[19px] font-bold text-ink leading-snug">{g.group}</h3>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((it) => (
              <li key={it.name} className="flex">
                <button
                  type="button"
                  onClick={() => open(it)}
                  className="group w-full text-left flex flex-col bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-5 hover:border-[var(--link)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)] transition-colors"
                >
                  <span className="text-[17px] font-semibold text-ink leading-snug">{it.name}</span>
                  <span className="mt-2 text-[15px] text-text-secondary leading-relaxed">{it.when}</span>
                  <span className="mt-auto pt-4 flex items-center justify-between gap-3">
                    <span className="text-[13px] text-text-secondary">{it.format}</span>
                    <span className="text-[15px] font-semibold text-link group-hover:underline underline-offset-[3px]">
                      {actionLabel} <span aria-hidden="true">→</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
