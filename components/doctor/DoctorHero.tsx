// Hero сторінки лікаря-консультанта (специфікація 2026-12-doctor-consultant §2; ui-kit §5.1 «профіль лікаря» – світлий).
// Аналог DiagnosisHero variant="doctor" з checkup-platform (CM §1) для checkup-main: світлий hero П1 + фото.
// Спільний Hero (components/frame/Hero.tsx) не змінюємо – у нього немає фото і mobileCtaFirst (специфікація §15, п. 2).
//
// mobileCtaFirst (за замовчуванням true): на mobile (< 1024 px) – ui-kit §5.8 (v1.21): фото 3:4 над текстом
// (висота clamp(160px, 100svh − 400px, 267px)), H1 28px → спеціальність → досвід → лід (якщо разом з досвідом
// ≤ 200 знаків, ≈4–5 рядків) → meta → кнопка на всю ширину → reassurance → застереження → довгий лід.
// Кнопка не розриває текст про лікаря (рішення Ігоря 13.12, ui-kit §5.8 v1.26). Фото, ПІБ, спеціальність і кнопка – на першому
// екрані 390×690 і 375×548. З 1024 px – звичайний порядок hero, фото праворуч (desktop без змін).
// eyebrow – лише тимчасовий запасний варіант для сторінок, де спеціальність ще не перенесена в subtitle
// (ui-kit §5.8: без eyebrow; переносить власник тексту). На mobile він стоїть одразу під H1.
// Кожен елемент у DOM один раз (SEO): порядок змінює CSS order, не дублювання.
// Кольори – лише токени світлого hero (--hero-*-light), без нових hex.

import type { ReactNode } from 'react';
import Eyebrow from '@/components/frame/Eyebrow';
import { DOCTOR_HERO_SIZES } from '@/lib/doctors/photos';

export interface DoctorHeroProps {
  /** Хлібні крихти (ui-kit §6.3: колір --text-secondary). */
  breadcrumbs?: ReactNode;
  /** Спеціальності капсом через «·», до 3. */
  eyebrow?: ReactNode;
  /** Повне ПІБ – текстом у серверному HTML. */
  h1: string;
  /** Формати прийому: «Київ · Харків · онлайн». */
  subtitle?: ReactNode;
  /** Рядок досвіду (лише з experience_since; немає даних – не передавати). */
  experience?: ReactNode;
  lead?: ReactNode;
  /** Довжина ліду в знаках: до 200 разом з досвідом – лід над кнопкою на mobile; не передано – під кнопкою. */
  leadChars?: number;
  /** Кнопка запису (booking lg). */
  cta: ReactNode;
  /** Ціна з датою і що станеться після заявки, до 120 знаків. */
  reassurance?: ReactNode;
  /** Рядок над кнопкою: міста і ціна «від» (текст v2.4, hero_meta). */
  meta?: ReactNode;
  /** Медичне застереження – окремий рядок з галочкою, ≥ 13 px (S1). */
  disclaimer: ReactNode;
  /** srcSet – ширини 3:4 (lib/doctors/photos.ts); sizes – під макет §5.8. */
  photo: { src: string; alt: string; width: number; height: number; srcSet?: string };
  /** true – на mobile кнопка запису одразу після H1 і форматів (специфікація §2). */
  mobileCtaFirst?: boolean;
  id?: string;
}

/** Скільки знаків тексту (лід + досвід) ще ставимо над кнопкою на mobile (≈4–5 рядків по ~44 знаки). */
const HERO_TEXT_ABOVE_CTA_MAX = 200;

export default function DoctorHero({
  breadcrumbs,
  eyebrow,
  h1,
  subtitle,
  experience,
  lead,
  leadChars,
  cta,
  reassurance,
  meta,
  disclaimer,
  photo,
  mobileCtaFirst = true,
  id = 'hero',
}: DoctorHeroProps) {
  // Порядок: [mobile, desktop]. Без mobileCtaFirst – однаковий.
  // Класи – літерали (Tailwind бачить лише повні назви класів у коді).
  const M = ['', 'order-1', 'order-2', 'order-3', 'order-4', 'order-5', 'order-6', 'order-7', 'order-8', 'order-9', 'order-10'];
  const D = ['', 'lg:order-1', 'lg:order-2', 'lg:order-3', 'lg:order-4', 'lg:order-5', 'lg:order-6', 'lg:order-7', 'lg:order-8', 'lg:order-9', 'lg:order-10'];
  const expChars = typeof experience === 'string' ? experience.length : 0;
  const leadAbove = leadChars !== undefined && leadChars + expChars <= HERO_TEXT_ABOVE_CTA_MAX;
  // mobile: H1 1 · eyebrow (запасний) 2 · підзаголовок 3 · досвід 4 · лід (короткий) 5 · meta 6 · кнопка 7 ·
  // reassurance 8 · застереження 9 · лід (довгий) 10
  // desktop: eyebrow 1 · H1 2 · підзаголовок 3 · досвід 4 · лід 5 · meta 6 · кнопка 7 · reassurance 8 · застереження 9
  const o = (m: number, d: number) => (mobileCtaFirst ? `${M[m]} ${D[d]}` : M[d]);
  return (
    <section id={id} style={{ background: 'var(--hero-bg-light)' }} className="relative">
      <div className="max-w-[1200px] mx-auto px-[var(--space-gutter)] pt-6 lg:pt-[var(--space-hero-top)] pb-[var(--space-hero-bottom)]">
        {breadcrumbs && (
          <div data-hero="crumbs" className="truncate lg:overflow-visible lg:whitespace-normal text-[13px] text-text-secondary [&_a]:text-text-secondary [&_a:hover]:underline">
            {breadcrumbs}
          </div>
        )}
        <div className="mt-5 lg:mt-[var(--space-hero-crumbs)] grid grid-cols-1 gap-5 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14 items-start">
          {/* Фото: mobile – над текстом, desktop – праворуч */}
          <div className="lg:order-2 justify-self-start lg:justify-self-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes={photo.srcSet ? DOCTOR_HERO_SIZES : undefined}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              fetchPriority="high"
              decoding="async"
              className="block h-[clamp(160px,calc(100svh-400px),267px)] w-auto max-w-[200px] aspect-[3/4] object-cover object-top lg:h-auto lg:w-full lg:max-w-[380px] lg:aspect-[526/716] lg:object-center rounded-[var(--radius-lg)] border border-[var(--hero-line-light)]"
            />
          </div>

          <div className="flex flex-col lg:order-1 max-w-3xl">
            {eyebrow && (
              <div className={`${o(2, 1)} mt-[10px] lg:mt-0`}>
                <Eyebrow marker="dash" tone="hero-light">
                  {eyebrow}
                </Eyebrow>
              </div>
            )}
            <h1
              className={`${o(1, 2)} ${eyebrow ? 'lg:mt-[var(--space-hero-eyebrow)]' : ''} font-serif font-bold tracking-[-0.02em] text-[var(--hero-text-light)] [text-wrap:balance] text-[28px] leading-[1.08] lg:text-[clamp(30px,4.4vw,52px)] lg:leading-[1.06]`}
              style={{ fontFamily: "'Source Serif 4', Georgia, serif" }}
            >
              {h1}
            </h1>
            {subtitle && (
              <p className={`${o(3, 3)} mt-[10px] lg:mt-[var(--space-hero-sub)] text-[15px] lg:text-[17px] font-semibold text-[var(--hero-decor-light)]`}>{subtitle}</p>
            )}
            {experience && (
              <p className={`${o(4, 4)} mt-[var(--space-hero-meta)] text-[15px] text-[var(--hero-muted-light)]`}>{experience}</p>
            )}
            {lead && (
              <div className={`${o(leadAbove ? 5 : 10, 5)} mt-4 lg:mt-[var(--space-hero-lead)] text-[17px] leading-[1.6] text-[var(--hero-muted-light)]`}>
                {lead}
              </div>
            )}
            {meta && (
              <p className={`${o(6, 6)} mt-4 lg:mt-[var(--space-hero-lead)] text-[15px] font-semibold text-[var(--hero-text-light)]`}>{meta}</p>
            )}
            <div className={`${o(7, 7)} mt-[14px] ${meta ? 'lg:mt-5' : 'lg:mt-[var(--space-hero-cta)]'} flex flex-wrap items-center gap-x-6 gap-y-3`}>{cta}</div>
            {reassurance && (
              <div className={`${o(8, 8)} mt-[var(--space-hero-caption)] text-[14px] leading-snug text-[var(--hero-muted-light)]`}>
                {reassurance}
              </div>
            )}
            <p className={`${o(9, 9)} mt-3 flex items-start gap-2 text-[13px] leading-snug text-[var(--hero-muted-light)]`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 mt-[1px] text-[var(--hero-decor-light)]">
                <path d="M5 12l5 5 9-10" />
              </svg>
              <span>{disclaimer}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
