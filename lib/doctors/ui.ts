// Підписи сторінки лікаря-консультанта: українська (/ukr/doctors/{slug}) і російська (/ru/doctors/{slug}) версії.
// Тексти лікаря – з content/doctors/{slug}.md і {slug}.ru.md; тут лише підписи інтерфейсу (заголовки блоків, кнопки, форма).
// Російські підписи форми – як у docs/turkey/ui-ru.json (BookingFlow), решта – переклад (рішення Ігоря 12.12.2026: російська версія сторінки).

import { CONSENT } from '@/lib/i18n/consent';
import type { DoctorBookingLabels } from '@/components/doctor/DoctorBookingFlow';

export type DoctorLang = 'uk' | 'ru';

export interface DoctorUi {
  htmlLang: string;
  /** Префікс адреси сторінки лікаря. */
  basePath: string;
  /** Адреса головної для «хлібних крихт». */
  homePath: string;
  book: string;
  bookShort: string;
  disclaimer: string;
  pricesOn: (date: string) => string;
  payAhead: string;
  payOnVisit: string;
  nav: {
    services: string;
    consultation: string;
    prices: string;
    expertise: string;
    experience: string;
    reasons: string;
    where: string;
    price: string;
    faq: string;
    contents: string;
  };
  h: {
    services: string;
    consultation: string;
    formats: string;
    expertise: string;
    howWorks: string;
    experience: string;
    experienceMore: string;
    credentials: string;
    career: string;
    reasons: string;
    approach: string;
    prepare: string;
    where: string;
    faqV2: string;
    faqV1: string;
    cta: string;
  };
  dateByAssistant: string;
  consultationFor: (duration: string) => string;
  onlineConsultation: string;
  consultationIn: (format: string) => string;
  updated: string;
  /** Розділювач «· Оновлено:» у ключі author (.md). */
  authorUpdatedRe: RegExp;
  tableHead: [string, string, string, string];
  givesLabel: string;
  moreLabel: string;
  onlineTitle: string;
  offlineTitle: string;
  booking: Partial<DoctorBookingLabels>;
  bookingV2: Partial<DoctorBookingLabels>;
  /** Місто з .md → leads.city. */
  citySlug: Record<string, string>;
}

const UK: DoctorUi = {
  htmlLang: 'uk',
  basePath: '/ukr/doctors',
  homePath: '/ukr',
  book: 'Записатися на консультацію',
  bookShort: 'Записатися',
  disclaimer: 'Інформаційний матеріал – не замінює консультацію лікаря',
  pricesOn: (d) => `ціни на ${d}`,
  payAhead: 'Наперед',
  payOnVisit: 'Під час візиту',
  nav: {
    services: 'Послуги',
    consultation: 'Консультація',
    prices: 'Ціни і адреси',
    expertise: 'Експертиза',
    experience: 'Досвід',
    reasons: 'З чим звертаються',
    where: 'Коли і де',
    price: 'Ціна',
    faq: 'Питання',
    contents: 'Зміст',
  },
  h: {
    services: 'З чим можна записатися',
    consultation: 'Як проходить консультація',
    formats: 'Формати, адреси і ціни',
    expertise: 'Експертиза і підхід',
    howWorks: 'Як працює лікар',
    experience: 'Досвід і спеціалізація',
    experienceMore: 'Детальніше про досвід, регалії і професійний шлях',
    credentials: 'Регалії',
    career: 'Професійний шлях',
    reasons: 'З чим звертаються',
    approach: 'Підхід',
    prepare: 'Що підготувати',
    where: 'Коли і де приймає',
    faqV2: 'Питання',
    faqV1: 'Як потрапити на прийом',
    cta: 'Записатися на консультацію',
  },
  dateByAssistant: 'Дату узгоджує асистент лікаря після заявки',
  consultationFor: (d) => `Консультація ${d}`,
  onlineConsultation: 'Онлайн-консультація',
  consultationIn: (f) => `Консультація – ${f}`,
  updated: 'Оновлено',
  authorUpdatedRe: /\s*·\s*Оновлено:/,
  tableHead: ['Формат', 'Адреса', 'Ціна', 'Оплата'],
  givesLabel: 'На консультації',
  moreLabel: 'Показати ще',
  onlineTitle: 'Онлайн',
  offlineTitle: 'Очно',
  booking: {},
  bookingV2: {
    phoneLabel: 'Номер телефону',
    messengerLabel: "Як з вами зв'язатися",
    successText: "Асистент лікаря зв'яжеться з вами зручним способом.",
  },
  citySlug: { Київ: 'kyiv', Харків: 'kharkiv', Львів: 'lviv', Хмельницький: 'khmelnytskyi', Онлайн: 'online' },
};

const RU: DoctorUi = {
  htmlLang: 'ru',
  basePath: '/ru/doctors',
  homePath: '/ukr',
  book: 'Записаться на консультацию',
  bookShort: 'Записаться',
  disclaimer: 'Информационный материал – не заменяет консультацию врача',
  pricesOn: (d) => `цены на ${d}`,
  payAhead: 'Заранее',
  payOnVisit: 'Во время визита',
  nav: {
    services: 'Услуги',
    consultation: 'Консультация',
    prices: 'Цены и адреса',
    expertise: 'Экспертиза',
    experience: 'Опыт',
    reasons: 'С чем обращаются',
    where: 'Когда и где',
    price: 'Цена',
    faq: 'Вопросы',
    contents: 'Содержание',
  },
  h: {
    services: 'С чем можно записаться',
    consultation: 'Как проходит консультация',
    formats: 'Форматы, адреса и цены',
    expertise: 'Экспертиза и подход',
    howWorks: 'Как работает врач',
    experience: 'Опыт и специализация',
    experienceMore: 'Подробнее об опыте, регалиях и профессиональном пути',
    credentials: 'Регалии',
    career: 'Профессиональный путь',
    reasons: 'С чем обращаются',
    approach: 'Подход',
    prepare: 'Что подготовить',
    where: 'Когда и где принимает',
    faqV2: 'Вопросы',
    faqV1: 'Как попасть на прием',
    cta: 'Записаться на консультацию',
  },
  dateByAssistant: 'Дату согласовывает ассистент врача после заявки',
  consultationFor: (d) => `Консультация ${d}`,
  onlineConsultation: 'Онлайн-консультация',
  consultationIn: (f) => `Консультация – ${f}`,
  updated: 'Обновлено',
  authorUpdatedRe: /\s*·\s*Обновлено:/,
  tableHead: ['Формат', 'Адрес', 'Цена', 'Оплата'],
  givesLabel: 'На консультации',
  moreLabel: 'Показать еще',
  onlineTitle: 'Онлайн',
  offlineTitle: 'Очно',
  booking: {
    title: 'Запись на консультацию',
    doctorLabel: 'Врач',
    serviceLabel: 'Услуга',
    formatLabel: 'Формат',
    formLang: 'ru',
    nameLabel: 'Имя',
    phoneLabel: 'Номер для мессенджера',
    messengerLabel: 'Мессенджер',
    commentLabel: 'Комментарий',
    commentOptional: '(необязательно)',
    consentBefore: CONSENT.ru.before,
    consentLink: CONSENT.ru.link,
    submit: 'Оставить заявку',
    submitting: 'Отправляем…',
    error: 'Не удалось отправить. Попробуйте еще раз.',
    successTitle: 'ЗАЯВКА ОТПРАВЛЕНА',
    successText: 'Ассистент врача свяжется с вами удобным способом.',
    close: 'Закрыть',
    callLabel: 'Звонок',
  },
  bookingV2: {
    phoneLabel: 'Номер телефона',
    messengerLabel: 'Как с вами связаться',
    successText: 'Ассистент врача свяжется с вами удобным способом.',
  },
  citySlug: { Киев: 'kyiv', Харьков: 'kharkiv', Львов: 'lviv', Онлайн: 'online' },
};

export const DOCTOR_UI: Record<DoctorLang, DoctorUi> = { uk: UK, ru: RU };
