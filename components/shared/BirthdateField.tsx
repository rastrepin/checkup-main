'use client';

// Поле «Дата народження» для форм заявки, де клініка вимагає дату (lib/clinics/booking-name-rule.ts,
// requiresBirthdate – РОКЛ 01.01.2027). Форма показує поле лише для такої клініки і не пускає далі без дати.
// Класи поля й підпису передає форма, щоб поле виглядало як сусідні.

import { isBirthdateValid } from '@/lib/clinics/booking-name-rule';
import { INVALID, RequiredMark } from '@/components/shared/formMissing';

export function BirthdateField({
  id,
  value,
  onChange,
  labelClassName,
  inputClassName,
  attempted = false,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  labelClassName: string;
  inputClassName: string;
  /** Людина вже натискала «Надіслати»: порожнє поле показуємо як помилку. */
  attempted?: boolean;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const wrong = value !== '' && !isBirthdateValid(value);
  const invalid = wrong || (attempted && value === '');
  return (
    <>
      <label htmlFor={id} className={labelClassName}>
        Дата народження<RequiredMark />
      </label>
      <input
        id={id}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min="1900-01-01"
        max={today}
        aria-required
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-hint`}
        autoComplete="bday"
        className={`${inputClassName} ${INVALID}`}
        style={{ fontSize: 16 }}
      />
      <p id={`${id}-hint`} className={`mt-1 text-xs ${invalid ? 'text-danger' : 'text-gray-500'}`}>
        {wrong ? 'Перевірте дату народження.' : 'Вкажіть дату народження: без неї лікарня не знайде ваш запис.'}
      </p>
    </>
  );
}
