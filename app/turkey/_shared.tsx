// Спільне для сторінок «Чекап у Туреччині» обох мов (TURKEY-MIGRATION.md v0.6, розділ 3; хвиля C – _locale.ts).
// Тексти, підписи, SEO і поля мовою сторінки – app/turkey/_locale.ts.

import Link from 'next/link';
import type { ReactNode } from 'react';

export { TURKEY_SITE } from './_locale';

/** Дата ціни: ISO (checkup_programs.price_date) → ДД.ММ.РРРР. */
export function formatPriceDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}

/** Місто в заявці (поле leads.city) – slug міста клінік у таблиці clinics. */
export const TURKEY_CITY = 'istanbul';

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={it.label}>
          {i > 0 && <span className="mx-1.5">/</span>}
          {it.href ? (
            <Link href={it.href} className="hover:underline">
              {it.label}
            </Link>
          ) : (
            <span aria-current="page">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function JsonLd({ data }: { data: unknown }): ReactNode {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/** Медичне застереження під H1 (ui-kit §5.3): галочка + текст, не менше 13 px. */
export function Disclaimer({ text }: { text: string }) {
  return (
    <span className="inline-flex gap-2 items-start">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 mt-[3px]">
        <path d="M5 12l5 5 9-10" />
      </svg>
      <span>{text}</span>
    </span>
  );
}
