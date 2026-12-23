'use client';

// Вікно з телефонами кол-центру клініки замість форми заявки (Ігор 23.12.2026: «СМЦ робимо за прикладом КМЦРПМ»).
// Відкривають усі кнопки запису сторінки: BookCta (подія open-booking-flow) і рядки лікарів (DOCTOR_BOOKING_EVENT).
// Заявка в базі не створюється. Рахуємо відкриття вікна (clinic_phone_modal_open) і натискання на номер (clinic_phone_click);
// Vercel Analytics приймає до 2 властивостей події.

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { buttonClass } from '@/components/frame/Button';
import { DOCTOR_BOOKING_EVENT } from '@/components/doctor/DoctorBookingFlow';

export interface ClinicPhoneHours {
  label: string;
  from: number;
  to: number;
  /** Вихідні дні: 0 – неділя … 6 – субота. */
  daysOff: number[];
}

/** Чи зачинено зараз за годинами Києва. */
function isClosed(h: ClinicPhoneHours, now: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const hour = Number(get('hour'));
  return h.daysOff.includes(day) || hour < h.from || hour >= h.to;
}

export default function ClinicPhoneModal({
  clinic,
  title,
  phones,
  hours,
  programNames,
}: {
  /** Slug клініки – властивість clinic у подіях. */
  clinic: string;
  title: string;
  phones: { display: string; tel: string }[];
  hours: ClinicPhoneHours;
  /** slug програми → назва: рядок «Програма» у вікні. */
  programNames: Record<string, string>;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closed, setClosed] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [source, setSource] = useState('');

  useEffect(() => {
    const open = (e: Event) => {
      const d = ((e as CustomEvent).detail ?? {}) as { sourceCta?: string; service?: string; programSlug?: string | null };
      const program = d.programSlug ? programNames[d.programSlug] : null;
      const src = d.sourceCta ?? '';
      setTopic(program ?? d.service ?? null);
      setSource(src);
      setClosed(isClosed(hours, new Date()));
      if (ref.current?.open) return;
      ref.current?.showModal();
      track('clinic_phone_modal_open', { clinic, source: src });
    };
    window.addEventListener('open-booking-flow', open);
    window.addEventListener(DOCTOR_BOOKING_EVENT, open);
    return () => {
      window.removeEventListener('open-booking-flow', open);
      window.removeEventListener(DOCTOR_BOOKING_EVENT, open);
    };
  }, [clinic, hours, programNames]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="clinic-phone-title"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-x-0 bottom-0 top-auto sm:inset-0 m-0 sm:m-auto w-full max-w-none sm:max-w-md bg-white text-ink rounded-t-2xl sm:rounded-2xl p-0 max-h-[92vh] overflow-y-auto backdrop:bg-black/50"
    >
      <div className="relative p-6 pb-[calc(24px+env(safe-area-inset-bottom,0px))]">
        <button type="button" onClick={close} aria-label="Закрити" className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-text-secondary hover:text-ink">
          ✕
        </button>
        <h2 id="clinic-phone-title" className="text-[20px] font-bold text-ink pr-10">{title}</h2>
        {topic && <p className="mt-1 text-[15px] text-text-secondary">{topic}</p>}
        <p className="mt-4 text-[17px] font-semibold text-ink">Телефонуйте: {hours.label}</p>
        {closed && (
          <p role="status" className="mt-3 bg-[var(--bg-muted)] border border-[var(--border)] rounded-[var(--radius-md)] px-4 py-3 text-[15px] text-ink">
            Зараз зачинено. Години роботи: {hours.label}.
          </p>
        )}
        <ul className="mt-5 space-y-3">
          {phones.map((p, i) => (
            <li key={p.tel}>
              <a
                href={`tel:${p.tel}`}
                onClick={() => track('clinic_phone_click', { clinic, source })}
                className={buttonClass({ variant: i === 0 ? 'booking' : 'secondary', size: 'lg', fullWidth: true })}
              >
                <span className="text-[18px]">{p.display}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
