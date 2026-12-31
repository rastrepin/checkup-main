import Link from 'next/link';
import { ageStepPagesFor, ageStepPagesRu, type AgeStepGender } from '@/lib/programs/age-pages';

interface CrossAgeNavProps {
  /** href поточної сторінки — рядок у переліку рендериться без посилання */
  currentHref: string;
  className?: string;
  /** Задача v2 (24.09.2026): коротке тире в підписах («30–40 років»). За замовчуванням – як у реєстрі. */
  typographicDash?: boolean;
  /** RU-версія: слаг міста в російських адресах (kharkov); немає – українська. */
  ruSlug?: string;
  /** Слаг міста, вікові сторінки якого показує блок. */
  citySlug?: string;
}

const GENDER_LABEL: Record<AgeStepGender, string> = {
  female: 'Жінки',
  male: 'Чоловіки',
};
const GENDER_LABEL_RU: Record<AgeStepGender, string> = { female: 'Женщины', male: 'Мужчины' };

// Блок 8а MD: статичний HTML, показує лише сторінки, що реально існують
// (реєстр — lib/programs/age-pages.ts). Посилання на невидану сторінку заборонене.
// Поточна сторінка позначена, але не є посиланням.
// ОНОВЛЕНО 29.08.2026 (завдання "Скорочення складу і розділення сторінки", п.2):
// заголовок полегшено (text-base замість text-lg, text-gray-700 замість -900) —
// компонент відкриває "додаткову частину" сторінки, менша типографічна вага
// сигналізує це без приховування контенту (він лишається повністю в DOM).
export default function CrossAgeNav({ currentHref, className = '', typographicDash = false, citySlug = 'kharkiv', ruSlug }: CrossAgeNavProps) {
  const label = (s: string) => (typographicDash ? s.replace(/(\d)-(\d)/g, '$1–$2') : s);
  const title = ruSlug ? 'Обследования для других возрастных групп' : 'Обстеження для інших вікових груп';
  const genderLabel = ruSlug ? GENDER_LABEL_RU : GENDER_LABEL;
  const genders: AgeStepGender[] = ['female', 'male'];
  const groups = genders
    .map((gender) => ({
      gender,
      pages: (ruSlug ? ageStepPagesRu(ruSlug) : ageStepPagesFor(citySlug)).filter((p) => p.gender === gender),
    }))
    .filter((group) => group.pages.length > 0);

  if (groups.length === 0) return null;

  return (
    <section className={`py-8 border-t border-gray-100 ${className}`} aria-label={title}>
      <h2 className="text-base font-semibold text-gray-700 mb-4">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {groups.map((group) => (
          <div key={group.gender}>
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
              {genderLabel[group.gender]}
            </p>
            <ul className="space-y-1.5">
              {group.pages.map((page) => {
                const isCurrent = page.href === currentHref;
                return (
                  <li key={page.href}>
                    {isCurrent ? (
                      <span className="text-sm font-medium text-gray-900" aria-current="page">
                        {label(page.ageStepLabel)}
                      </span>
                    ) : (
                      <Link href={page.href} className="text-sm text-[#005485] hover:underline">
                        {label(page.ageStepLabel)}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
