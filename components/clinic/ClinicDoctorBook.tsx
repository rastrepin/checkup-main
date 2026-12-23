'use client';

// Запис до лікаря клініки, у якого немає власної сторінки: відкриває спільну форму DoctorBookingFlow, ПІБ іде в заявку.
// Вигляд – текстова дія у рядку лікаря (не кнопка запису crimson: у списку лікарів їх було б багато).

import { DOCTOR_BOOKING_EVENT, type DoctorBookingDetail } from '@/components/doctor/DoctorBookingFlow';

export default function ClinicDoctorBook({ name }: { name: string }) {
  const detail: DoctorBookingDetail = { sourceCta: 'clinic_doctor', service: name };
  return (
    <button
      type="button"
      aria-label={`Записатися: ${name}`}
      onClick={() => window.dispatchEvent(new CustomEvent(DOCTOR_BOOKING_EVENT, { detail }))}
      className="mt-1 min-h-11 text-[15px] font-semibold text-link underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
    >
      Записатися
    </button>
  );
}
