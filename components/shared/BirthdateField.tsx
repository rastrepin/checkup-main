'use client';

// Поле «Дата народження» для форм заявки, де клініка вимагає дату (lib/clinics/booking-name-rule.ts,
// requiresBirthdate – РОКЛ 01.01.2027). Форма показує поле лише для такої клініки і не пускає далі без дати.
// Класи поля й підпису передає форма, щоб поле виглядало як сусідні.

import { isBirthdateValid } from '@/lib/clinics/booking-name-rule';

export function BirthdateField({
  id,
  value,
  onChange,
  labelClassName,
  inputClassName,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  labelClassName: string;
  inputClassName: string;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const invalid = value !== '' && !isBirthdateValid(value);
  return (
    <>
      <label htmlFor={id} className={labelClassName}>
        Дата народження <span aria-hidden="true">*</span>
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min="1900-01-01"
        max={today}
        required
        aria-required
        aria-invalid={invalid || undefined}
        autoComplete="bday"
        className={inputClassName}
        style={{ fontSize: 16 }}
      />
      <p className="mt-1 text-xs text-gray-500">
        {invalid ? 'Перевірте дату народження.' : 'Вкажіть дату народження: без неї лікарня не знайде ваш запис.'}
      </p>
    </>
  );
}
