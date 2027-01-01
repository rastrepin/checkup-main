// Список програм вікової сторінки – age-page-zones v0.9.2 §2.4, §4.1, §6.1; ui-kit v1.17.1 §6.1 (НОРМАТИВ 22.11, пакет 1).
// Спільний для 8 шаблонів app/ukr/{female,male}-checkup/{вік}/city-page.tsx.
// Не більше 3 карток (місто з ageCardsUnlimited – без межі), порядок – з конфігурації міста; під картками «Порядок – не рейтинг.».
// Картка: назва → рядок клініки (одна філія – адреса з метро; кілька – «{N} філії в {cityLoc}») → лічильники →
// акордеон «Що входить» (у серверному HTML) → ціна і «Записатися». Інших акордеонів немає.
// Одна crimson-кнопка на екрані (ui-kit §6.1): одна програма – «Записатися» booking у картці; 2+ – у картках secondary.
// Шторки «Обрати програму» і плаваючого блоку немає: закріплена панель вікової сторінки – лише панель плану (MyPlanClient).
// Посилання на каталог хабу статі – проп catalogLink, за замовчуванням вимкнено (до рішення оркестратора).

import type { ReactNode } from 'react';
import { CatalogLink } from '@/components/city/BookingFlow';
import BankFilter from '@/components/city/BankFilter';
import { hasBothBanks, type ClinicBank } from '@/lib/cities/banks';
import { mergeLabels } from '@/lib/format/labels';
import {
  AgeProgramCard,
  AGE_PROGRAMS_ZONE_LABELS,
  AGE_PROGRAMS_ZONE_LABELS_RU,
  visitsMeta,
  type AgeProgramsZoneLabels,
  type AgeZoneCard,
} from '@/components/city/AgeProgramCard';
import type { Currency } from '@/lib/format/price';
import { HUB_UI, type HubLang } from '@/lib/i18n/hub-ui';

// AgeProgramCard і підписи живуть у AgeProgramCard.tsx; тут – re-export, щоб шаблони сторінок не міняли імпорти.
export { AgeProgramCard, AGE_PROGRAMS_ZONE_LABELS, visitsMeta };
export type { AgeProgramsZoneLabels, AgeZoneCard };

/** Не більше стількох карток програм на вікову сторінку (§2.4). */
export const MAX_AGE_CARDS = 3;

/** Посилання на каталог хабу статі з фільтром за віком (§2.4). Сторінки передають його для пар «стать + місто», де є каталог (задача НОРМАТИВ 26.11). */
export interface AgeCatalogLink {
  href: string;
  /** Готовий текст з .md (catalog_more / catalog_all). */
  label: string;
  /** Вік фільтра для події catalog_link_click: сегмент адреси, напр. 40-50-rokiv. */
  filterAge: string;
  /** Кількість програм каталогу для цього віку (не показаних карток) – параметр події і {n} у тексті. */
  programsCount: number;
  /** Речення під посиланням (Київ): у каталозі є й програми для будь-якого віку. */
  note?: string | null;
}

export default function AgeProgramsZone({
  cards,
  cityLoc,
  sourceCta,
  children,
  labels,
  currency = 'UAH',
  nature,
  catalogLink = null,
  maxCards = MAX_AGE_CARDS,
  banks,
  lang = 'uk',
}: {
  cards: AgeZoneCard[];
  cityLoc: string;
  sourceCta: string;
  /** Під картками: примітка «лікар визначає» тощо – як у шаблоні. */
  children?: ReactNode;
  /** Підписи: передаються лише змінені ключі, решта – українські дефолти. */
  labels?: Partial<AgeProgramsZoneLabels>;
  /** Валюта цін у картках, дефолт 'UAH'. */
  currency?: Currency;
  /** Природа пропозиції клініки (6c_clinic_zone.nature) – рядок над картками; null – рядка немає. */
  nature?: string | null;
  /** Посилання на каталог хабу статі під картками. За замовчуванням null – не виводиться. */
  catalogLink?: AgeCatalogLink | null;
  /** Межа карток; null – без межі (city.ageCardsUnlimited, Київ, Ігор 19.12 «1Б»). */
  maxCards?: number | null;
  /** Берег клініки за clinics.slug (city.clinicBanks, Київ). Фільтр «Берег» – лише коли серед карток є обидва береги (Ігор 20.12). */
  banks?: Record<string, ClinicBank>;
  /** Мова підписів зони і карток. */
  lang?: HubLang;
}) {
  const L = mergeLabels(lang === 'ru' ? AGE_PROGRAMS_ZONE_LABELS_RU : AGE_PROGRAMS_ZONE_LABELS, labels);
  const shown = maxCards === null ? cards : cards.slice(0, maxCards);
  const multi = shown.length > 1;
  const bankMode = hasBothBanks(shown.map((c) => banks?.[c.clinic.slug]));
  const link = catalogLink && shown.length > 0 ? catalogLink : null;
  return (
    <div className="max-w-[720px]">
      <div className="min-w-0 flex flex-col gap-4">
        {nature && shown.length > 0 && <p className="text-[15px] leading-relaxed text-text-secondary">{nature}</p>}
        {bankMode ? (
          // Фільтр берега (Київ, Ігор 20.12): той самий select, що на хабі; картки в серверному HTML, фільтр лише ховає.
          <BankFilter
            labelClassName="sm:self-start"
            gridClassName="mt-4 flex flex-col gap-4"
            items={shown.map((card, i) => ({
              key: card.key,
              bank: banks?.[card.clinic.slug] ?? null,
              node: <AgeProgramCard card={card} index={i} cityLoc={cityLoc} sourceCta={sourceCta} multi={multi} currency={currency} labels={L} lang={lang} />,
            }))}
            after={multi ? <p className="mt-4 text-[13px] leading-snug text-text-secondary">{L.orderNote}</p> : null}
            catalogLink={link}
            labels={HUB_UI[lang].bank}
          />
        ) : (
          shown.map((card, i) => (
            <AgeProgramCard key={card.key} card={card} index={i} cityLoc={cityLoc} sourceCta={sourceCta} multi={multi} currency={currency} labels={L} lang={lang} />
          ))
        )}
        {!bankMode && multi && <p className="text-[13px] leading-snug text-text-secondary">{L.orderNote}</p>}
        {!bankMode && link && (
          <div className="flex flex-col gap-1">
            <CatalogLink href={link.href} label={link.label} filterAge={link.filterAge} programsCount={link.programsCount} />
            {link.note && <p className="text-[14px] leading-snug text-text-secondary">{link.note}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
