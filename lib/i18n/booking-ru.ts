// Російські підписи форми запису BookingFlow для RU-сторінок міст (Київ, Ігор 19.12).
// Ключі – BookingFlowLabels (components/city/BookingFlow.tsx); відповідають українським дефолтам дослівно за змістом.
// Тексти після заявки – про запис у клініку (не медтуризм, як у docs/turkey/ui-ru.json).
// leadAdditional не перекладається: це коментар заявки для клініки, не текст на екрані.

import { CONSENT } from '@/lib/i18n/consent';
import type { BookingFlowLabels } from '@/components/city/BookingFlow';

export const BOOKING_FLOW_LABELS_RU: Partial<BookingFlowLabels> = {
  close: 'Закрыть',
  successTitle: 'ЗАЯВКА ОТПРАВЛЕНА',
  successTextProgram: 'Менеджер свяжется с вами в ближайшее время, подтвердит состав программы и запишет на удобное время.',
  successTextNoProgram: 'Менеджер свяжется с вами в ближайшее время, поможет выбрать программу и запишет на удобное время.',
  successClose: 'Закрыть',
  otherProgram: '← Другая программа',
  step: 'Шаг {step} из 2',
  consultations: ['консультация', 'консультации', 'консультаций'],
  analyses: ['анализ', 'анализа', 'анализов'],
  diagnostics: ['обследование', 'обследования', 'обследований'],
  additionalChosen: 'Дополнительно выбрано:',
  noProgramHint: 'Администратор поможет выбрать программу под ваш возраст и потребности.',
  programLabel: 'Программа',
  dontKnow: 'Не знаю – посоветуйте по телефону',
  branchLabel: 'Филиал',
  dateLabel: 'Желаемый день',
  dateOptional: '(по желанию)',
  datePlaceholder: 'Напр., суббота утром',
  next: 'Далее →',
  formLang: 'ru',
  nameLabel: 'Имя',
  phoneLabel: 'Телефон',
  contactLabel: 'Способ связи',
  contactCall: 'Звонок',
  consentBefore: CONSENT.ru.before,
  consentLink: CONSENT.ru.link,
  error: 'Не удалось отправить. Попробуйте ещё раз.',
  submit: 'Оставить заявку',
  submitting: 'Отправляем…',
  back: '← Назад',
};
