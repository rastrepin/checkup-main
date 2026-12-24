'use client';

// Текст після заявки клініці, що отримує її лише на пошту (lib/clinics/email-leads.ts): чесно «це ще не запис»
// і телефони клініки – кнопки дзвінка. Спільний для форм BookingFlow, DoctorBookingFlow і PlanBooking.

import { track } from '@vercel/analytics';
import { buttonClass } from '@/components/frame/Button';
import { telHref, type EmailLeadClinic } from '@/lib/clinics/email-leads';

export default function EmailLeadSuccess({ clinic, clinicSlug }: { clinic: EmailLeadClinic; clinicSlug: string }) {
  return (
    <div data-email-lead={clinicSlug}>
      <p className="text-[15px] text-text-secondary">Заявку передано клініці «{clinic.name}». Це ще не запис.</p>
      <p className="mt-2 text-[15px] text-text-secondary">Щоб записатися швидше, зателефонуйте:</p>
      <ul className="mt-4 flex flex-col gap-2">
        {clinic.phones.map((phone) => (
          <li key={phone}>
            <a
              href={telHref(phone)}
              onClick={() => track('clinic_phone_click', { clinic: clinicSlug, place: 'after_lead' })}
              className={buttonClass({ variant: 'booking', size: 'md', fullWidth: true })}
            >
              {phone}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
