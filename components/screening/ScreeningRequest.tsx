'use client';

// Заявка на скринінг 40+ (/ukr/screening-40): кнопка ScreeningCta і одна форма на сторінку ScreeningRequest.
// Окремо від BookingFlow: там – програма клініки з ціною і філії однієї клініки, тут – без програми й ціни,
// а людина обирає місто, потім клініку й адресу в ньому. Маршрут заявки той самий – POST /api/leads.

import { useAttempt, invalidProps, FieldError, MissingSummary, RequiredMark, RequiredNote, INVALID, type FieldState } from '@/components/shared/formMissing';
import { CONSENT, POLICY_HREF } from '@/lib/i18n/consent';
import { useEffect, useRef, useState } from 'react';
import { buttonClass, type ButtonVariant } from '@/components/frame/Button';
import { getSessionId } from '@/components/city/BookingFlow';
import { formatPhone } from '@/lib/format/phone';
import { ga4 } from '@/lib/ga4';
import { requiresFullName, isNameValid, requiresBirthdate, isBirthdateValid, FULL_NAME_LABEL, FULL_NAME_PLACEHOLDER, FULL_NAME_HINT } from '@/lib/clinics/booking-name-rule';
import { BirthdateField } from '@/components/shared/BirthdateField';

const EVENT = 'open-screening-request';

export interface ScreeningPlace {
  /** `${clinic.key}:${номер адреси}` */
  key: string;
  clinicName: string;
  address: string;
  citySlug: string;
  cityName: string;
  clinicSlug: string | null;
  clinicId: string | null;
  branchId: string | null;
}

export function ScreeningCta({
  label,
  sourceCta,
  placeKey,
  variant = 'booking',
  className = '',
  ariaLabel,
}: {
  label: string;
  sourceCta: string;
  /** Адреса, обрана у формі одразу. Без неї людина обирає сама. */
  placeKey?: string;
  variant?: ButtonVariant;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={`${buttonClass({ variant, size: 'lg' })} ${className}`}
      onClick={() => window.dispatchEvent(new CustomEvent(EVENT, { detail: { placeKey: placeKey ?? '', sourceCta } }))}
    >
      {label}
    </button>
  );
}

type Contact = 'call' | 'telegram' | 'viber';
const CONTACTS: [Contact, string][] = [['call', 'Дзвінок'], ['telegram', 'Telegram'], ['viber', 'Viber']];
const FIELD = 'w-full min-h-12 border border-[var(--border-strong)] rounded-[var(--radius-md)] bg-white px-4 py-3 text-[16px] text-ink';
const LABEL = 'block text-[15px] font-semibold text-ink mb-2';

export default function ScreeningRequest({ places, note, leadNote }: { places: ScreeningPlace[]; note: string; leadNote: string }) {
  const [open, setOpen] = useState(false);
  const [citySlug, setCitySlug] = useState('');
  const [placeKey, setPlaceKey] = useState('');
  const [sourceCta, setSourceCta] = useState('');
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [phone, setPhone] = useState('');
  const [contact, setContact] = useState<Contact>('call');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const { attempted, check, reset } = useAttempt();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const d = (e as CustomEvent).detail as { placeKey: string; sourceCta: string };
      opener.current = document.activeElement as HTMLElement | null;
      // Кнопка картки клініки задає і місто, і адресу; загальна кнопка лишає попередній вибір людини.
      const preset = places.find((p) => p.key === d.placeKey);
      if (preset) {
        setCitySlug(preset.citySlug);
        setPlaceKey(preset.key);
      }
      setSourceCta(d.sourceCta);
      setState('idle');
      reset();
      setOpen(true);
    };
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, [places]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], select, input:not([tabindex="-1"])')];
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      opener.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  const place = places.find((p) => p.key === placeKey) ?? null;
  const cities = [...new Map(places.map((p) => [p.citySlug, p.cityName]))];
  const cityPlaces = places.filter((p) => p.citySlug === citySlug);
  const fullNameRequired = requiresFullName(place?.clinicSlug);
  const cityField: FieldState = { field: 'city', ok: citySlug !== '', id: 'sr-city' };
  const placeField: FieldState = { field: 'place', ok: citySlug === '' || place !== null, id: 'sr-place' };
  const nameField: FieldState = { field: fullNameRequired ? 'fullName' : 'name', ok: isNameValid(name, place?.clinicSlug), id: 'sr-name' };
  const phoneField: FieldState = { field: 'phone', ok: phone.replace(/\D/g, '').length >= 12, id: 'sr-phone' };
  const consentField: FieldState = { field: 'consent', ok: consent, id: 'sr-consent' };
    // Дата народження – вимога клініки (РОКЛ 01.01.2027); для інших клінік поля немає.
  const birthdateRequired = requiresBirthdate(place?.clinicSlug);
  const birthdateField: FieldState = { field: 'birthdate', ok: !birthdateRequired || isBirthdateValid(birthdate), id: 'sr-birthdate' };
  const fields = [cityField, placeField, nameField, birthdateField, phoneField, consentField];

  const onCity = (slug: string) => {
    const inCity = places.filter((p) => p.citySlug === slug);
    setCitySlug(slug);
    // Одна адреса в місті – обирати нічого.
    setPlaceKey(inCity.length === 1 ? inCity[0].key : '');
  };

  const onPhone = (raw: string) => {
    let v = raw;
    if (v && !v.startsWith('+')) v = v.startsWith('380') ? `+${v}` : `+38${v}`;
    setPhone(formatPhone(v));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === 'sending' || !check(fields) || !place || website !== '') return;
    setState('sending');
    try {
      const q = new URLSearchParams(window.location.search);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          birthdate: birthdateRequired && birthdate ? birthdate : null,
          phone,
          preferred_contact: contact,
          city: place.citySlug,
          clinic_id: place.clinicId,
          clinic_slug: place.clinicSlug,
          selected_program_slug: 'screening-40',
          program_name: "Скринінг здоров'я 40+ (державна програма)",
          price: null,
          selected_branch_id: place.branchId,
          branch_address: `${place.clinicName}, ${place.address}`,
          selected_date_label: null,
          source_page: window.location.pathname,
          source_cta: sourceCta,
          entry_point: 'page',
          comment: leadNote,
          session_id: getSessionId(),
          utm_source: q.get('utm_source'),
          utm_medium: q.get('utm_medium'),
          utm_campaign: q.get('utm_campaign'),
          consent_given: true,
          website,
        }),
      });
      if (!res.ok) throw new Error('submit failed');
      ga4.formSubmit(place.citySlug, 'screening-40');
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="screening-request-h">
      <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
      <div ref={panel} tabIndex={-1} className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-6 max-h-[92vh] overflow-y-auto outline-none">
        <div className="flex items-start justify-between gap-4">
          <h2 id="screening-request-h" className="text-[22px] font-bold text-ink leading-tight pt-2">
            {state === 'sent' ? 'Заявку надіслано' : "Заявка на скринінг здоров'я 40+"}
          </h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Закрити" className="-mt-1 -mr-2 shrink-0 w-11 h-11 text-[18px] text-text-secondary hover:text-ink">
            ✕
          </button>
        </div>

        {state === 'sent' && place ? (
          <div role="status">
            <p className="mt-4 text-ink">
              {place.clinicName}, {place.address}
            </p>
            <p className="mt-3 text-text-secondary leading-relaxed">{note}</p>
            <button type="button" onClick={() => setOpen(false)} className={`${buttonClass({ variant: 'secondary', size: 'lg', fullWidth: true })} mt-6`}>
              Закрити
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={submit}>
            <p className="mt-3 mb-5 text-[15px] text-text-secondary leading-relaxed">{note}</p>

            <RequiredNote className="mb-4" />
            <div className="mb-4">
              <label htmlFor="sr-city" className={LABEL}>Місто<RequiredMark /></label>
              <select {...invalidProps(attempted, cityField)} value={citySlug} onChange={(e) => onCity(e.target.value)} className={`${FIELD} ${INVALID}`}>
                <option value="">Оберіть місто</option>
                {cities.map(([slug, cityName]) => (
                  <option key={slug} value={slug}>{cityName}</option>
                ))}
              </select>
              <FieldError attempted={attempted} f={cityField} />
            </div>

            {cityPlaces.length > 0 && (
              <fieldset className="mb-4">
                <legend className={LABEL}>Клініка й адреса<RequiredMark /></legend>
                <div className="flex flex-col gap-2">
                  {cityPlaces.map((p, i) => (
                    <label
                      key={p.key}
                      className={`flex items-start gap-3 min-h-12 px-4 py-3 rounded-[var(--radius-md)] border cursor-pointer ${placeKey === p.key ? 'border-brand-primary bg-brand-primary-soft' : 'border-[var(--border-strong)]'}`}
                    >
                      <input {...(i === 0 ? invalidProps(attempted, placeField) : {})} type="radio" name="sr-place" value={p.key} checked={placeKey === p.key} onChange={() => setPlaceKey(p.key)} className="mt-0.5 w-5 h-5 shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-[16px] font-semibold text-ink">{p.clinicName}</span>
                        <span className="block text-[14px] text-text-secondary">{p.address}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <FieldError attempted={attempted} f={placeField} />
              </fieldset>
            )}

            <div className="mb-4">
              <label htmlFor="sr-name" className={LABEL}>{fullNameRequired ? FULL_NAME_LABEL : <>Ім&apos;я</>}<RequiredMark /></label>
              <input {...invalidProps(attempted, nameField)} type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={fullNameRequired ? FULL_NAME_PLACEHOLDER : undefined} className={`${FIELD} ${INVALID}`} />
              <FieldError attempted={attempted} f={nameField} />
              {fullNameRequired && <p className="mt-1 text-xs text-gray-500">{FULL_NAME_HINT}</p>}
            </div>

            {birthdateRequired && (
              <div className="mb-4">
                <BirthdateField id="sr-birthdate" attempted={attempted} value={birthdate} onChange={setBirthdate} labelClassName={LABEL} inputClassName={FIELD} />
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="sr-phone" className={LABEL}>Телефон<RequiredMark /></label>
              <input {...invalidProps(attempted, phoneField)} type="tel" inputMode="tel" value={phone} onChange={(e) => onPhone(e.target.value)} placeholder="+38 0__ ___ __ __" autoComplete="tel" className={`${FIELD} ${INVALID}`} />
              <FieldError attempted={attempted} f={phoneField} filled={phone !== ''} />
            </div>

            <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute opacity-0 pointer-events-none h-0 w-0" />

            <fieldset className="mb-4">
              <legend className={LABEL}>Спосіб зв&apos;язку</legend>
              <div className="flex gap-2">
                {CONTACTS.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={contact === value}
                    onClick={() => setContact(value)}
                    className={`flex-1 min-h-11 rounded-[var(--radius-md)] border text-[15px] font-medium ${contact === value ? 'border-brand-primary bg-brand-primary-soft text-link' : 'border-[var(--border-strong)] text-text-secondary'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="flex items-start gap-3 mb-5 py-1 cursor-pointer">
              <input {...invalidProps(attempted, consentField)} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0" />
              <span className="text-[14px] text-text-secondary">
                {CONSENT.uk.before}{' '}
                <a href={POLICY_HREF} target="_blank" rel="noopener" className="text-link underline">
                  {CONSENT.uk.link}
                </a>
                <FieldError attempted={attempted} f={consentField} />
              </span>
            </label>

            <MissingSummary attempted={attempted} fields={fields} />
            {state === 'error' && <p role="alert" className="mb-3 text-[15px] text-[var(--danger-text)]">Не вдалося надіслати. Спробуйте ще раз.</p>}

            <button type="submit" disabled={state === 'sending'} className={`${buttonClass({ variant: 'booking', size: 'lg', fullWidth: true })} disabled:opacity-50`}>
              {state === 'sending' ? 'Надсилаємо…' : 'Залишити заявку'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
