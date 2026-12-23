'use client';

// Форма «Замовити сертифікат» (/ukr/podarunok/<місто>): поля як у формі Tilda – ім'я, телефон, спосіб зв'язку, згода.
// POST /api/leads без клініки (clinic_id = null): клініку підбирає менеджер. Honeypot і згода обов'язкові.
// Поля, формат телефону і підписи – як у components/plan/PlanBooking.tsx.

import { useState, type FormEvent } from 'react';
import Button from '@/components/frame/Button';

type Contact = 'call' | 'telegram' | 'viber';

const CONTACTS: [Contact, string][] = [
  ['call', 'Дзвінок'],
  ['telegram', 'Telegram'],
  ['viber', 'Viber'],
];

function formatPhone(value: string): string {
  let d = value.replace(/\D/g, '');
  if (!d) return '';
  if (!value.startsWith('+') && !d.startsWith('38')) d = '38' + d;
  return `+${[d.slice(0, 2), d.slice(2, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean).join(' ')}`;
}

const FIELD = 'w-full border border-[var(--border-strong)] rounded-[var(--radius-md)] bg-white px-4 py-3 text-[16px]';
const LABEL = 'block text-sm font-semibold text-ink mb-2';

export default function CertificateForm({ city }: { city: string }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contact, setContact] = useState<Contact>('call');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const canSubmit = name.trim().length >= 2 && phone.replace(/\D/g, '').length >= 12 && consent && state !== 'sending';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || website !== '') return;
    setState('sending');
    try {
      const q = new URLSearchParams(window.location.search);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone,
          preferred_contact: contact,
          city,
          program_name: 'Подарунковий сертифікат',
          source_page: window.location.pathname,
          source_cta: 'certificate',
          utm_source: q.get('utm_source'),
          utm_medium: q.get('utm_medium'),
          utm_campaign: q.get('utm_campaign'),
          consent_given: true,
          website,
        }),
      });
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div role="status" className="max-w-md">
        <h2 className="text-[24px] font-bold text-ink mb-2">Заявку надіслано</h2>
        <p className="text-text-secondary">Менеджер зв&apos;яжеться з вами найближчим часом.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative max-w-md">
      <h2 className="font-display font-bold text-ink text-[24px] lg:text-[30px] leading-[1.2] mb-5">Замовити сертифікат</h2>
      <div className="mb-4">
        <label htmlFor="cert-name" className={LABEL}>Ім&apos;я</label>
        <input id="cert-name" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={FIELD} />
      </div>
      <div className="mb-4">
        <label htmlFor="cert-phone" className={LABEL}>Телефон</label>
        <input
          id="cert-phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          placeholder="+38 0__ ___ __ __"
          autoComplete="tel"
          className={FIELD}
        />
      </div>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none h-0 w-0"
      />
      <fieldset className="mb-4">
        <legend className={LABEL}>Спосіб зв&apos;язку</legend>
        <div className="flex gap-2">
          {CONTACTS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={contact === value}
              onClick={() => setContact(value)}
              className={`flex-1 min-h-11 rounded-[var(--radius-md)] border text-sm font-medium ${
                contact === value ? 'border-link bg-brand-primary-soft text-link' : 'border-[var(--border)] bg-white text-text-secondary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-3 mb-5 cursor-pointer">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
        <span className="text-xs text-text-secondary">
          Погоджуюся на{' '}
          <a href="/ukr/policy" target="_blank" rel="noopener" className="text-link underline">
            обробку персональних даних
          </a>
        </span>
      </label>
      {state === 'error' && (
        <p role="alert" className="text-sm text-[var(--danger)] mb-3">Не вдалося надіслати. Спробуйте ще раз.</p>
      )}
      <Button type="submit" fullWidth disabled={!canSubmit} className="disabled:opacity-50">
        {state === 'sending' ? 'Надсилаємо…' : 'Залишити заявку'}
      </Button>
    </form>
  );
}
