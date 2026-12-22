// Написи блоку «Мій план» – дослівно з docs/ux/specs/2026-11-my-plan.md v0.5 (checkup-platform dev, PR #194).
// Склад плану, назви, умови, обґрунтування, тексти шкоди і фактори ризику – лише з бази (DATABASE.md 2.1 §6.2).
// Написи, яких у специфікації немає дослівно, позначено «немає в spec» – їх перелік у описі PR.

import type { SiteLang } from '@/lib/nav/header';

/** Відмінювання: 1 обстеження / 2–4 обстеження / 5+ обстежень (11–14 – як 5+). */
function plural(n: number, [one, few, many]: [string, string, string]): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

const PLAN_T = {
  eyebrow: 'Від платформи',
  title: 'Мій план обстеження',
  /** немає в spec: лід під H2 (§1 називає блок, тексту не дає). Порожній рядок – лід не виводиться. */
  lead: '',
  always: 'Завжди',
  inConsultation: 'У консультації',
  drop: 'Не потрібно',
  dropped: 'Не потрібно',
  restore: 'Повернути',
  /** my-plan v0.7 §1 (2а): рядок над карткою плану; N – рядки Базового плану без прибраних плюс додані. */
  planCount: (n: number) => `У плані ${n} ${plural(n, ['обстеження', 'обстеження', 'обстежень'])} · консультація входить`,
  addedTitle: 'Додано вами',
  addedExtra: 'Додаткове дослідження',
  addedRisk: 'За фактором ризику',
  removeAdded: 'Прибрати',
  notInClinicShort: 'Немає в клініці',
  /** немає в spec: рішення Ігоря 07.11.2026 – рядок Базового плану, якого обрана клініка не виконує («без галочки та як disable з поясненням, що клініка не виконує цього»). */
  notPerformed: 'Клініка не виконує це дослідження',
  riskLink: 'Я в групі ризику →',

  clinicLegend: 'Щоб побачити вартість, оберіть клініку',
  clinicPriceFrom: (date: string) => `Прайс від ${date}`,
  clinicOrderNote: 'Порядок клінік – не рейтинг.',
  totalIn: (clinic: string) => `Разом у ${clinic}`,
  priceNote: (date: string) => `Ціни з прайсу клініки від ${date}, без знижок.`,
  notInSum: (names: string) => `Не входить у суму – немає в цій клініці: ${names}.`,
  /** {city_loc} spec – з прийменником: «в Ужгороді» (CheckupCity.inCity). */
  noPricesCity: (inCity: string) =>
    `Цін клінік ${inCity} на ці дослідження поки немає. Збережіть план і візьміть його на консультацію.`,
  book: 'Записатися за цим планом',
  save: 'Зберегти план',
  /** немає в spec дослівно: стан після копіювання посилання (age-page-zones §3.4: «Посилання скопійовано»). */
  copied: 'Посилання скопійовано',
  // Панель плану mobile (§8б v0.5)
  panelPick: 'Оберіть клініку, щоб побачити суму',
  panelPickBtn: 'Обрати',
  panelBook: 'Записатися',
  disclaimer: 'Це ваш вибір до консультації, не призначення. Повний комплекс визначає лікар.',

  extraTitle: 'Додати дослідження',
  extraLead: "Дослідження, відкриті для вашого віку. Додане з'явиться в плані, сума перерахується.",
  /** Ігор 16.12: на сторінках з 2+ клініками – чиї ціни в картках «Додати дослідження». */
  extraPricesIn: (clinic: string) => `Ціни вказано для клініки ${clinic}.`,
  extraNone: (cityLoc: string) => `Додаткових досліджень з цінами для вашого віку в ${cityLoc} поки немає.`,
  showMore: (n: number) => `Показати ще ${n}`,

  riskTitle: 'Якщо ви в групі ризику',
  riskLead:
    'Оберіть, що стосується вас. Покажемо дослідження, які настанови радять у такому разі. Ваш вибір бачите лише ви: ми його не зберігаємо.',
  riskBack: '← Повернутися до плану',
  riskNone: (group: string) =>
    `Для ${group} окремих досліджень за факторами ризику настанови не радять. Обговоріть свою історію з лікарем на консультації.`,

  // Картка дослідження (§4)
  badgeGuideline: (source: string | null) => (source ? `Настанова · ${source}` : 'Настанова'),
  badgeNorm: 'Точка відліку', // Ігор 16.12 «1а»: «Знати свою норму» не пасує до УЗД
  badgeDoctor: 'Рекомендація лікаря',
  flip: 'Що варто знати ↻',
  backEyebrow: 'Що варто знати',
  flipBack: '← До картки',
  add: 'Додати',
  addedBtn: 'Додано ✓',
  priceAfterPick: 'Ціна – після вибору клініки',
  notIn: (clinic: string) => `Немає в ${clinic}`,
};

/** Написи блоку мовою сторінки: RU – переклад PLAN_T (Харків, Ігор 22.12 «1а»). */
export type PlanT = typeof PLAN_T;

const PLAN_T_RU: PlanT = {
  eyebrow: 'От платформы',
  title: 'Мой план обследования',
  lead: '',
  always: 'Всегда',
  inConsultation: 'На консультации',
  drop: 'Не нужно',
  dropped: 'Не нужно',
  restore: 'Вернуть',
  planCount: (n) => `В плане ${n} ${plural(n, ['обследование', 'обследования', 'обследований'])} · консультация входит`,
  addedTitle: 'Добавлено вами',
  addedExtra: 'Дополнительное исследование',
  addedRisk: 'По фактору риска',
  removeAdded: 'Убрать',
  notInClinicShort: 'Нет в клинике',
  notPerformed: 'Клиника не выполняет это исследование',
  riskLink: 'Я в группе риска →',

  clinicLegend: 'Чтобы увидеть стоимость, выберите клинику',
  clinicPriceFrom: (date) => `Прайс от ${date}`,
  clinicOrderNote: 'Порядок клиник – не рейтинг.',
  totalIn: (clinic) => `Итого в ${clinic}`,
  priceNote: (date) => `Цены из прайса клиники от ${date}, без скидок.`,
  notInSum: (names) => `Не входит в сумму – нет в этой клинике: ${names}.`,
  noPricesCity: (inCity) => `Цен клиник ${inCity} на эти исследования пока нет. Сохраните план и возьмите его на консультацию.`,
  book: 'Записаться по этому плану',
  save: 'Сохранить план',
  copied: 'Ссылка скопирована',
  panelPick: 'Выберите клинику, чтобы увидеть сумму',
  panelPickBtn: 'Выбрать',
  panelBook: 'Записаться',
  disclaimer: 'Это ваш выбор до консультации, не назначение. Полный комплекс определяет врач.',

  extraTitle: 'Добавить исследование',
  extraLead: 'Исследования, доступные для вашего возраста. Добавленное появится в плане, сумма пересчитается.',
  extraPricesIn: (clinic) => `Цены указаны для клиники ${clinic}.`,
  extraNone: (cityLoc) => `Дополнительных исследований с ценами для вашего возраста в ${cityLoc} пока нет.`,
  showMore: (n) => `Показать ещё ${n}`,

  riskTitle: 'Если вы в группе риска',
  riskLead:
    'Выберите, что касается вас. Покажем исследования, которые руководства советуют в таком случае. Ваш выбор видите только вы: мы его не сохраняем.',
  riskBack: '← Вернуться к плану',
  riskNone: (group) =>
    `Для ${group} отдельных исследований по факторам риска руководства не советуют. Обсудите свою историю с врачом на консультации.`,

  badgeGuideline: (source) => (source ? `Руководство · ${source}` : 'Руководство'),
  badgeNorm: 'Точка отсчёта',
  badgeDoctor: 'Рекомендация врача',
  flip: 'Что стоит знать ↻',
  backEyebrow: 'Что стоит знать',
  flipBack: '← К карточке',
  add: 'Добавить',
  addedBtn: 'Добавлено ✓',
  priceAfterPick: 'Цена – после выбора клиники',
  notIn: (clinic) => `Нет в ${clinic}`,
};

export function planT(lang: SiteLang): PlanT {
  return lang === 'ru' ? PLAN_T_RU : PLAN_T;
}

/** Підписи форми «Записатися за цим планом» (PlanBooking). Українські – як були у формі. */
const PLAN_BOOKING_T = {
  close: 'Закрити',
  successTitle: 'ЗАЯВКУ НАДІСЛАНО',
  successText: "Менеджер зв'яжеться з вами найближчим часом і запише на зручний час.",
  step: (n: number) => `Крок ${n} з 2`,
  exams: ['дослідження', 'дослідження', 'досліджень'] as [string, string, string],
  branch: 'Філія',
  date: 'Бажаний день',
  optional: '(опційно)',
  datePlaceholder: 'Напр., субота вранці',
  next: 'Далі →',
  name: "Ім'я",
  phone: 'Телефон',
  contact: "Спосіб зв'язку",
  call: 'Дзвінок',
  consentBefore: 'Погоджуюся на',
  consentLink: 'обробку персональних даних',
  consentAfter: 'для запису на обстеження',
  error: 'Не вдалося надіслати. Спробуйте ще раз.',
  submit: 'Залишити заявку',
  submitting: 'Надсилаємо…',
  back: '← Назад',
};

const PLAN_BOOKING_T_RU: typeof PLAN_BOOKING_T = {
  close: 'Закрыть',
  successTitle: 'ЗАЯВКА ОТПРАВЛЕНА',
  successText: 'Менеджер свяжется с вами в ближайшее время и запишет на удобное время.',
  step: (n) => `Шаг ${n} из 2`,
  exams: ['исследование', 'исследования', 'исследований'],
  branch: 'Филиал',
  date: 'Желаемый день',
  optional: '(по желанию)',
  datePlaceholder: 'Напр., суббота утром',
  next: 'Далее →',
  name: 'Имя',
  phone: 'Телефон',
  contact: 'Способ связи',
  call: 'Звонок',
  consentBefore: 'Соглашаюсь на',
  consentLink: 'обработку персональных данных',
  consentAfter: 'для записи на обследование',
  error: 'Не удалось отправить. Попробуйте ещё раз.',
  submit: 'Оставить заявку',
  submitting: 'Отправляем…',
  back: '← Назад',
};

export function planBookingT(lang: SiteLang): typeof PLAN_BOOKING_T {
  return lang === 'ru' ? PLAN_BOOKING_T_RU : PLAN_BOOKING_T;
}

/** «жінок 30–40 років» – група в тексті ризик-флоу без факторів. */
export function groupText(gender: 'female' | 'male', ageLabel: string): string {
  return `${gender === 'female' ? 'жінок' : 'чоловіків'} ${ageLabel}`;
}

export function fmtUah(n: number): string {
  return `${n.toLocaleString('uk-UA')} грн`;
}

export function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}
