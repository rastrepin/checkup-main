'use client';

// Форма запису на консультацію лікаря (специфікація 2026-12-doctor-consultant §8; components-map §30.3 – BookingFlow).
// Чому окремий компонент: BookingFlow міста побудований навколо програм і філій клініки (крок «Програма/Філія/День»);
// у лікаря-консультанта інший склад – ім'я, номер для месенджера, месенджер, формат прийому, коментар.
// Механіка та сама: одна форма на сторінку, усі кнопки запису (DoctorBookCta) відкривають її подією
// 'open-doctor-booking'; лікар заповнений наперед (prefilledDoctor). Формат – вибір з місць прийому;
// одне місце – поля немає. Submit – booking (crimson); помилки – --danger, не crimson.
//
// Заявка: POST /api/leads (той самий маршрут, змін у ньому немає). clinic_slug – канал заявок лікарів
// (рядок clinics.slug = 'doctors-consult', LEADS-TRANSPORT-STANDARD §5); program_name – «Консультація: {ПІБ}»;
// формат – у city (slug) і branch_address (місто, клініка, адреса). entry_point = 'page'.

import { useAttempt, invalidProps, FieldError, MissingSummary, RequiredMark, RequiredNote, INVALID, type FieldState, type FormLang } from '@/components/shared/formMissing';
import { POLICY_HREF } from '@/lib/i18n/consent';
import { formatPhone } from '@/lib/format/phone';
import { useEffect, useState } from 'react';
import { buttonClass } from '@/components/frame/Button';
import { BOOKING_FLOW_LABELS } from '@/components/city/BookingFlow';
import { mergeLabels } from '@/lib/format/labels';
import { requiresFullName, isNameValid, requiresBirthdate, isBirthdateValid, FULL_NAME_LABEL, FULL_NAME_PLACEHOLDER, FULL_NAME_HINT } from '@/lib/clinics/booking-name-rule';
import { BirthdateField } from '@/components/shared/BirthdateField';
import { emailLeadClinic, emailLeadConsent } from '@/lib/clinics/email-leads';
import EmailLeadSuccess from '@/components/clinic/EmailLeadSuccess';

export interface DoctorBookingFormat {
  /** Унікальний ключ варіанта у формі (два місця в одному місті мають однаковий value). */
  id: string;
  /** Значення для leads.city: 'kyiv' | 'kharkiv' | 'online' … */
  value: string;
  /** Підпис у формі: «Харків». */
  label: string;
  /** У leads.branch_address і в повідомлення: «Харків – Медичний центр «Your Family», вул. Кооперативна 28а». */
  address: string;
  /** Те саме українською – у заявку, коли сторінка іншою мовою; немає – іде address. */
  leadAddress?: string;
  /** Ціна формату числом (з .md) – у leads.price; немає – null. */
  price: number | null;
  /** Підказка під підписом: «1 500 грн · 30 хв». */
  hint?: string;
  /** Адреса очного місця (вулиця, будинок) – окремим рядком під підписом; онлайн – немає. */
  street?: string;
}

export interface DoctorBookingLabels {
  title: string;
  doctorLabel: string;
  serviceLabel: string;
  formatLabel: string;
  /** Мова помилок форми (components/shared/formMissing.tsx), дефолт 'uk'. */
  formLang?: FormLang;
  nameLabel: string;
  phoneLabel: string;
  phonePlaceholder: string;
  messengerLabel: string;
  commentLabel: string;
  commentOptional: string;
  consentBefore: string;
  consentLink: string;
  submit: string;
  submitting: string;
  error: string;
  successTitle: string;
  successText: string;
  close: string;
  /** Підпис способу зв'язку «дзвінок». */
  callLabel: string;
}

export const DOCTOR_BOOKING_LABELS: DoctorBookingLabels = {
  title: 'Запис на консультацію',
  doctorLabel: 'Лікар',
  serviceLabel: 'Послуга',
  formatLabel: 'Формат',
  nameLabel: BOOKING_FLOW_LABELS.nameLabel,
  phoneLabel: 'Номер для месенджера',
  phonePlaceholder: BOOKING_FLOW_LABELS.phonePlaceholder,
  messengerLabel: 'Месенджер',
  commentLabel: 'Коментар',
  commentOptional: BOOKING_FLOW_LABELS.dateOptional,
  consentBefore: BOOKING_FLOW_LABELS.consentBefore,
  consentLink: BOOKING_FLOW_LABELS.consentLink,
  submit: BOOKING_FLOW_LABELS.submit,
  submitting: BOOKING_FLOW_LABELS.submitting,
  error: BOOKING_FLOW_LABELS.error,
  successTitle: BOOKING_FLOW_LABELS.successTitle,
  successText: 'Менеджер сервісу напише вам у месенджер.',
  close: BOOKING_FLOW_LABELS.close,
  callLabel: 'Дзвінок',
};

export const DOCTOR_BOOKING_EVENT = 'open-doctor-booking';

/** Спосіб зв'язку (leads.preferred_contact): месенджер або дзвінок. */
export type DoctorContact = 'telegram' | 'viber' | 'call';
type Messenger = DoctorContact;
const CONTACT_LABEL: Record<Exclude<DoctorContact, 'call'>, string> = { telegram: 'Telegram', viber: 'Viber' };

/** Деталі події відкриття форми. service – назва плитки послуги; inPersonOnly – у формі лише очні формати. */
export interface DoctorBookingDetail {
  sourceCta: string;
  service?: string;
  inPersonOnly?: boolean;
}

/** Кнопка запису: відкриває форму. sourceCta – doctor_hero | doctor_sticky | doctor_cta_banner. */
export function DoctorBookCta({
  sourceCta,
  label,
  fullWidth = false,
  className = '',
}: {
  sourceCta: 'doctor_hero' | 'doctor_sticky' | 'doctor_cta_banner' | 'doctor_service';
  label: string;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`${buttonClass({ variant: 'booking', size: 'lg', fullWidth })} ${className}`}
      onClick={() => window.dispatchEvent(new CustomEvent(DOCTOR_BOOKING_EVENT, { detail: { sourceCta } }))}
    >
      {label}
    </button>
  );
}

function getSessionId(): string {
  try {
    const KEY = 'cu_session_id';
    let sid = window.sessionStorage.getItem(KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      window.sessionStorage.setItem(KEY, sid);
    }
    return sid;
  } catch {
    return '';
  }
}

const FIELD = 'w-full border border-[var(--border-strong)] rounded-[var(--radius-md)] px-4 py-3 text-ink bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--link)]';
const LABEL = 'block text-[14px] font-semibold text-ink mb-2';
const CHOICE = (on: boolean) =>
  `flex items-center gap-3 border-[1.5px] rounded-[var(--radius-md)] px-4 py-3 cursor-pointer min-h-11 ${
    on ? 'border-[var(--link)] bg-[var(--brand-primary-soft)]' : 'border-[var(--border)]'
  }`;

export default function DoctorBookingFlow({
  doctorName,
  clinicSlug,
  formats,
  labels,
  policyHref = POLICY_HREF,
  contactOptions = ['telegram', 'viber'],
  leadDoctorName = doctorName,
  leadServices,
}: {
  /** prefilledDoctor: ПІБ лікаря – у форму і в program_name. */
  doctorName: string;
  /** ПІБ українською для program_name: клініка отримує заявку українською з будь-якої мови сторінки. */
  leadDoctorName?: string;
  /** Назва послуги з плитки → українська назва для program_name; немає пари – іде назва з плитки. */
  leadServices?: Record<string, string>;
  /** Канал заявок: clinics.slug ('doctors-consult'). */
  clinicSlug: string;
  /** Місця прийому з блоку «Коли і де приймає». Одне – поля «Формат» немає. */
  formats: DoctorBookingFormat[];
  labels?: Partial<DoctorBookingLabels>;
  policyHref?: string;
  /** Способи зв'язку у формі; за замовчуванням – Telegram і Viber. */
  contactOptions?: DoctorContact[];
}) {
  const L = mergeLabels(DOCTOR_BOOKING_LABELS, labels);
  const [open, setOpen] = useState(false);
  const [sourceCta, setSourceCta] = useState('');
  const [service, setService] = useState<string | null>(null);
  const [inPersonOnly, setInPersonOnly] = useState(false);
  const [format, setFormat] = useState<string>(formats.length === 1 ? formats[0].id : '');
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [phone, setPhone] = useState('');
  const [messenger, setMessenger] = useState<Messenger>(contactOptions[0] ?? 'telegram');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const emailClinic = emailLeadClinic(clinicSlug);
  const [error, setError] = useState<string | null>(null);
  const { attempted, check, reset } = useAttempt();

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as Partial<DoctorBookingDetail>;
      setSourceCta(detail?.sourceCta ?? '');
      setService(detail?.service ?? null);
      const only = Boolean(detail?.inPersonOnly);
      setInPersonOnly(only);
      // Онлайн-формат, обраний раніше, для послуги «тільки очно» скидаємо.
      if (only) setFormat((cur) => (formats.find((f) => f.id === cur)?.value === 'online' ? '' : cur));
      setSubmitted(false);
      setError(null);
      reset();
      setOpen(true);
    };
    window.addEventListener(DOCTOR_BOOKING_EVENT, handler);
    return () => window.removeEventListener(DOCTOR_BOOKING_EVENT, handler);
  }, [formats]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  const shown = inPersonOnly ? formats.filter((f) => f.value !== 'online') : formats;
  const chosen = shown.find((f) => f.id === format) ?? (shown.length === 1 ? shown[0] : null);
  const phoneDigits = phone.replace(/\D/g, '');
  const fullNameRequired = requiresFullName(clinicSlug);
  const formatField: FieldState = { field: 'format', ok: Boolean(chosen), id: 'doctor-booking-format' };
  const nameField: FieldState = { field: fullNameRequired ? 'fullName' : 'name', ok: isNameValid(name, clinicSlug), id: 'doctor-booking-name' };
  const phoneField: FieldState = { field: 'phone', ok: phoneDigits.length >= 12, id: 'doctor-booking-phone' };
  const consentField: FieldState = { field: 'consent', ok: consent, id: 'doctor-booking-consent' };
    // Дата народження – вимога клініки (РОКЛ 01.01.2027); для інших клінік поля немає.
  const birthdateRequired = requiresBirthdate(clinicSlug);
  const birthdateField: FieldState = { field: 'birthdate', ok: !birthdateRequired || isBirthdateValid(birthdate), id: 'doctor-booking-birthdate' };
  const fields = [formatField, nameField, birthdateField, phoneField, consentField];
  const close = () => setOpen(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !check(fields) || !chosen) return;
    if (website !== '') return;
    setSubmitting(true);
    setError(null);
    try {
      const params = new URLSearchParams(window.location.search);
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          birthdate: birthdateRequired && birthdate ? birthdate : null,
          phone,
          preferred_contact: messenger,
          city: chosen.value,
          clinic_id: null,
          clinic_slug: clinicSlug,
          selected_program_slug: null,
          // Послуга з плитки – у назві заявки (аналітика попиту), маршрут заявок не змінюється.
          program_name: service
            ? `Консультація: ${leadDoctorName} · ${leadServices?.[service] ?? service}`
            : `Консультація: ${leadDoctorName}`,
          price: chosen.price,
          selected_branch_id: null,
          branch_address: chosen.leadAddress ?? chosen.address,
          selected_date_label: null,
          source_page: window.location.pathname,
          source_cta: sourceCta,
          entry_point: 'page',
          comment: comment.trim() || null,
          session_id: getSessionId(),
          utm_source: params.get('utm_source'),
          utm_medium: params.get('utm_medium'),
          utm_campaign: params.get('utm_campaign'),
          consent_given: true,
          website,
        }),
      });
      if (!res.ok) throw new Error('submit failed');
      setSubmitted(true);
    } catch {
      setError(L.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="doctor-booking-title">
      <div className="absolute inset-0 bg-black/50" onClick={close} />
      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-6 max-h-[92vh] overflow-y-auto">
        <div className="sm:hidden w-10 h-1 rounded-full bg-[var(--border)] mx-auto mb-4" />
        <button
          type="button"
          onClick={close}
          aria-label={L.close}
          className="absolute top-3 right-3 w-11 h-11 flex items-center justify-center text-text-secondary hover:text-ink"
        >
          ✕
        </button>

        {submitted ? (
          <div className="text-center py-8">
            <div className="text-2xl mb-3 text-link" aria-hidden="true">✓</div>
            <h2 id="doctor-booking-title" className="text-lg font-bold text-ink mb-2">{L.successTitle}</h2>
            {emailClinic ? (
              <EmailLeadSuccess clinic={emailClinic} clinicSlug={clinicSlug} />
            ) : (
              <p className="text-[15px] text-text-secondary">{L.successText}</p>
            )}
            <button type="button" onClick={close} className={`mt-6 ${buttonClass({ variant: 'secondary', size: 'md' })}`}>
              {L.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 id="doctor-booking-title" className="text-[20px] font-bold text-ink pr-10">{L.title}</h2>
            <div className="mt-4 bg-[var(--bg-muted)] border border-[var(--border)] rounded-[var(--radius-md)] px-4 py-3">
              <p className="text-[13px] text-text-secondary">{L.doctorLabel}</p>
              <p className="text-[15px] font-semibold text-ink">{doctorName}</p>
              {service && (
                <>
                  <p className="mt-2 text-[13px] text-text-secondary">{L.serviceLabel}</p>
                  <p className="text-[15px] font-semibold text-ink">{service}</p>
                </>
              )}
            </div>

            <RequiredNote lang={L.formLang} className="mt-4" />

            {shown.length > 1 && (
              <fieldset className="mt-5">
                <legend className={LABEL}>{L.formatLabel}<RequiredMark /></legend>
                <div className="space-y-2">
                  {shown.map((f, i) => (
                    <label key={f.id} className={CHOICE(format === f.id)}>
                      <input {...(i === 0 ? invalidProps(attempted, formatField) : {})} type="radio" name="doctor-format" checked={format === f.id} onChange={() => setFormat(f.id)} />
                      <span className="text-[15px]">
                        <span className="font-semibold text-ink">{f.label}</span>
                        {f.hint && <span className="text-text-secondary"> · {f.hint}</span>}
                        {f.street && <span className="block text-[14px] text-text-secondary">{f.street}</span>}
                      </span>
                    </label>
                  ))}
                </div>
                <FieldError attempted={attempted} f={formatField} lang={L.formLang} />
              </fieldset>
            )}

            <div className="mt-5">
              <label htmlFor="doctor-booking-name" className={LABEL}>{fullNameRequired ? FULL_NAME_LABEL : L.nameLabel}<RequiredMark /></label>
              <input {...invalidProps(attempted, nameField)} type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder={fullNameRequired ? FULL_NAME_PLACEHOLDER : undefined} className={`${FIELD} ${INVALID}`} style={{ fontSize: 16 }} />
              <FieldError attempted={attempted} f={nameField} lang={L.formLang} />
              {fullNameRequired && <p className="mt-1 text-xs text-gray-500">{FULL_NAME_HINT}</p>}
            </div>

            {birthdateRequired && (
              <div className="mt-4">
                <BirthdateField id="doctor-booking-birthdate" attempted={attempted} value={birthdate} onChange={setBirthdate} labelClassName={LABEL} inputClassName={FIELD} />
              </div>
            )}

            <div className="mt-4">
              <label htmlFor="doctor-booking-phone" className={LABEL}>{L.phoneLabel}<RequiredMark /></label>
              <input
                {...invalidProps(attempted, phoneField)}
                type="tel"
                value={phone}
                onChange={(e) => {
                  let v = e.target.value;
                  if (v && !v.startsWith('+')) v = '+38' + v;
                  setPhone(formatPhone(v));
                }}
                placeholder={L.phonePlaceholder}
                autoComplete="tel"
                inputMode="tel"
                className={`${FIELD} ${INVALID}`}
                style={{ fontSize: 16 }}
              />
              <FieldError attempted={attempted} f={phoneField} lang={L.formLang} filled={phone !== ''} />
            </div>

            <fieldset className="mt-4">
              <legend className={LABEL}>{L.messengerLabel}</legend>
              <div className="flex gap-2">
                {contactOptions.map((m) => (
                  <label key={m} className={`flex-1 justify-center ${CHOICE(messenger === m)}`}>
                    <input type="radio" name="doctor-messenger" className="sr-only" checked={messenger === m} onChange={() => setMessenger(m)} />
                    <span className={`text-[15px] font-medium ${messenger === m ? 'text-link' : 'text-text-secondary'}`}>
                      {m === 'call' ? L.callLabel : CONTACT_LABEL[m]}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-4">
              <label htmlFor="doctor-booking-comment" className={LABEL}>
                {L.commentLabel} <span className="font-normal text-text-secondary">{L.commentOptional}</span>
              </label>
              <textarea id="doctor-booking-comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} maxLength={1000} className={FIELD} style={{ fontSize: 16 }} />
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

            <label className="mt-5 flex items-start gap-3 cursor-pointer">
              <input {...invalidProps(attempted, consentField)} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
              <span className="text-[13px] text-text-secondary">
                {emailClinic ? emailLeadConsent(emailClinic) : L.consentBefore}{' '}
                <a href={policyHref} target="_blank" rel="noopener" className="text-link underline">
                  {L.consentLink}
                </a>
                <FieldError attempted={attempted} f={consentField} lang={L.formLang} />
              </span>
            </label>

            <div className="mt-3"><MissingSummary attempted={attempted} fields={fields} lang={L.formLang} /></div>
            {error && (
              <p role="alert" className="mt-3 text-[14px] text-[var(--danger-text)]">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className={`mt-2 ${buttonClass({ variant: 'booking', size: 'lg', fullWidth: true })} disabled:opacity-50`}>
              {submitting ? L.submitting : L.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
