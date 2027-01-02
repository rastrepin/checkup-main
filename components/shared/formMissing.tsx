'use client';

/**
 * Помилки незаповнених полів – одне правило для всіх форм заявки (ui-kit v1.44 §6.8).
 * Кнопка надсилання неактивна лише під час надсилання. Натискання з незаповненим полем:
 * помилка під кожним таким полем, фокус на перше і рядок «Заповніть: …» над кнопкою.
 */
import { useState } from 'react';

export type FormLang = 'uk' | 'ru';
export type MissingField = 'city' | 'place' | 'format' | 'name' | 'fullName' | 'birthdate' | 'phone' | 'consent';

const T: Record<FormLang, { required: string; fill: string; label: Record<MissingField, string>; error: Record<MissingField, string>; phoneWrong: string }> = {
  uk: {
    required: "обов'язкові поля",
    fill: 'Заповніть',
    label: { city: 'місто', place: 'клініка й адреса', format: 'формат', name: "ім'я", fullName: "прізвище, ім'я та по батькові", birthdate: 'дата народження', phone: 'телефон', consent: 'згода на обробку даних' },
    error: {
      city: 'Оберіть місто',
      place: 'Оберіть клініку й адресу',
      format: 'Оберіть формат',
      name: "Введіть ім'я",
      fullName: "Введіть прізвище, ім'я та по батькові повністю",
      birthdate: 'Вкажіть дату народження',
      phone: 'Вкажіть номер телефону',
      consent: 'Підтвердіть згоду на обробку даних',
    },
    phoneWrong: 'Перевірте правильність номера',
  },
  ru: {
    required: 'обязательные поля',
    fill: 'Заполните',
    label: { city: 'город', place: 'клиника и адрес', format: 'формат', name: 'имя', fullName: 'фамилия, имя и отчество', birthdate: 'дата рождения', phone: 'телефон', consent: 'согласие на обработку данных' },
    error: {
      city: 'Выберите город',
      place: 'Выберите клинику и адрес',
      format: 'Выберите формат',
      name: 'Введите имя',
      fullName: 'Введите фамилию, имя и отчество полностью',
      birthdate: 'Укажите дату рождения',
      phone: 'Укажите номер телефона',
      consent: 'Подтвердите согласие на обработку данных',
    },
    phoneWrong: 'Проверьте правильность номера',
  },
};

/** Рамка помилки: додати до className поля; спрацьовує з aria-invalid. */
export const INVALID = 'aria-invalid:border-danger!';

/** Чого бракує: поле → чи заповнене. Порядок – як на екрані. */
export type FieldState = { field: MissingField; ok: boolean; id: string };

/** attempted – людина вже натискала «Надіслати». Хук викликати до будь-якого раннього return. */
export function useAttempt() {
  const [attempted, setAttempted] = useState(false);
  return {
    attempted,
    reset: () => setAttempted(false),
    /** true – усе заповнено. Інакше показує помилки й переводить до першого незаповненого поля. */
    check(fields: FieldState[]): boolean {
      setAttempted(true);
      const first = fields.find((f) => !f.ok);
      if (!first) return true;
      const el = document.getElementById(first.id);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'center' });
      return false;
    },
  };
}

/** Атрибути поля з помилкою. */
export function invalidProps(attempted: boolean, f: FieldState) {
  const bad = attempted && !f.ok;
  return { id: f.id, 'aria-invalid': bad || undefined, 'aria-describedby': bad ? `${f.id}-error` : undefined };
}

export function RequiredMark() {
  return <span aria-hidden="true" className="text-danger"> *</span>;
}

export function RequiredNote({ lang = 'uk', className = '' }: { lang?: FormLang; className?: string }) {
  return (
    <p className={`text-[13px] text-text-secondary ${className}`}>
      <span className="text-danger">*</span> – {T[lang].required}
    </p>
  );
}

/** Помилка під полем. filled – у полі вже щось є (для телефону: «Перевірте правильність номера»). */
export function FieldError({ attempted, f, lang = 'uk', filled = false, className = 'mt-1' }: { attempted: boolean; f: FieldState; lang?: FormLang; filled?: boolean; className?: string }) {
  if (!attempted || f.ok) return null;
  return (
    <span id={`${f.id}-error`} className={`block text-[13px] text-danger ${className}`}>
      {f.field === 'phone' && filled ? T[lang].phoneWrong : T[lang].error[f.field]}
    </span>
  );
}

/** Рядок над кнопкою. Контейнер є завжди, щоб читач екрана озвучив зміну. */
export function MissingSummary({ attempted, fields, lang = 'uk' }: { attempted: boolean; fields: FieldState[]; lang?: FormLang }) {
  const missing = attempted ? fields.filter((f) => !f.ok) : [];
  return (
    <p aria-live="polite" className={`text-[14px] text-danger ${missing.length ? 'mb-3' : ''}`}>
      {missing.length > 0 && `${T[lang].fill}: ${missing.map((f) => T[lang].label[f.field]).join(', ')}`}
    </p>
  );
}
