// Текстові блоки сторінки клініки основного домену (ui-kit v1.25 §6.12а; ієрархія тексту – §6.12, components/frame/TextBlocks).
// Спільні для всіх сторінок клінік: ClinicSectionHeading (H2 розділу), ClinicParagraphs (абзаци), ClinicQuote (цитата, ui-kit 6.9:
// риска роль 5, без accent), ClinicInfoGrid (групи розділу на InfoCard). Тексти передає сторінка з .md.

import type { ReactNode } from 'react';
import { InfoCard } from '@/components/frame/TextBlocks';

export function ClinicSectionHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">
      {children}
    </h2>
  );
}

export function ClinicParagraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((p) => (
        <p key={p} className="mt-4 text-text-secondary leading-relaxed">
          {p}
        </p>
      ))}
    </>
  );
}

export function ClinicQuote({ text, author }: { text?: string; author?: string }) {
  if (!text) return null;
  return (
    <figure className="mt-6 border-l-[3px] border-[var(--border)] pl-5">
      <blockquote className="font-serif text-[18px] leading-[1.6] text-ink italic">{text}</blockquote>
      {author && <figcaption className="mt-2 text-[15px] text-text-secondary">{author}</figcaption>}
    </figure>
  );
}

export interface ClinicInfoItem {
  title: string;
  paragraphs: string[];
  list: string[];
}

export function ClinicInfoGrid({ items }: { items: ClinicInfoItem[] }) {
  return (
    <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
      {items.map((it) => (
        <InfoCard key={it.title} title={it.title}>
          {it.paragraphs.map((p) => (
            <p key={p} className="text-[15px] text-text-secondary leading-relaxed">
              {p}
            </p>
          ))}
          {it.list.length > 0 && (
            <ul className="mt-3 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
              {it.list.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          )}
        </InfoCard>
      ))}
    </div>
  );
}
