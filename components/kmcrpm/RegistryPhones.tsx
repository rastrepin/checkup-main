'use client';

// Вікно «Записатися» на сторінках лікарів КМЦРПМ: телефони реєстратури замість форми заявки (Ігор 22.12.2026).
// Відкривається тією самою подією, що й форма лікаря, тому кнопки DoctorBookCta і DoctorStickyCta не змінюються.
// Заявка в базі не створюється; рахуємо лише натискання на номер.

import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { buttonClass } from '@/components/frame/Button';
import { DOCTOR_BOOKING_EVENT } from '@/components/doctor/DoctorBookingFlow';
import { REGISTRY_HOURS, REGISTRY_PHONES, isRegistryClosed, type RegistryService } from '@/lib/kmcrpm/registry';

export default function RegistryPhones({ doctorName, services, note }: { /** Немає – вікно закладу, без рядка «Запис до лікаря». */ doctorName?: string; services: RegistryService[]; note?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const open = () => {
      setClosed(isRegistryClosed(new Date()));
      if (!ref.current?.open) ref.current?.showModal();
    };
    window.addEventListener(DOCTOR_BOOKING_EVENT, open);
    return () => window.removeEventListener(DOCTOR_BOOKING_EVENT, open);
  }, []);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby="registry-title"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-x-0 bottom-0 top-auto sm:inset-0 m-0 sm:m-auto w-full max-w-none sm:max-w-md bg-white text-ink rounded-t-2xl sm:rounded-2xl p-0 max-h-[92vh] overflow-y-auto backdrop:bg-black/50"
    >
      <div className="relative p-6 pb-[calc(24px+env(safe-area-inset-bottom,0px))]">
        <button
          type="button"
          onClick={close}
          aria-label="Закрити"
          className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-text-secondary hover:text-ink"
        >
          ✕
        </button>
        <h2 id="registry-title" className="text-[20px] font-bold text-ink pr-10">Реєстратура КМЦРПМ</h2>
        {doctorName && <p className="mt-1 text-[15px] text-text-secondary">Запис до лікаря: {doctorName}</p>}
        <p className="mt-4 text-[17px] font-semibold text-ink">Телефонуйте з 8:00 до 15:00</p>
        {closed && (
          <p role="status" className="mt-3 bg-[var(--bg-muted)] border border-[var(--border)] rounded-[var(--radius-md)] px-4 py-3 text-[15px] text-ink">
            Зараз реєстратура зачинена. Години роботи: {REGISTRY_HOURS.label}.
          </p>
        )}
        <ul className="mt-5 space-y-4">
          {services.map((s) => {
            const p = REGISTRY_PHONES[s];
            return (
              <li key={s}>
                <p className="text-[15px] font-semibold text-ink">{p.label}</p>
                <a
                  href={`tel:${p.tel}`}
                  onClick={() => track('kmcrpm_phone_click', { service: s, page: window.location.pathname })}
                  className={`mt-2 ${buttonClass({ variant: 'booking', size: 'lg', fullWidth: true })}`}
                >
                  <span className="text-[18px]">{p.display}</span>
                </a>
              </li>
            );
          })}
        </ul>
        {note && <p className="mt-5 text-[15px] text-text-secondary leading-snug">{note}</p>}
      </div>
    </dialog>
  );
}
