import { Fragment, type ReactNode } from 'react';
import type { TextBlock } from '@/lib/age/no-city-content';

// Текст вікової сторінки без міста (формат – lib/age/no-city-content.ts): жирне, посилання, номери джерел.

export type Inline = (text: string) => ReactNode;

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\s?\[\d+(?:, \d+)*\])/;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

export const sourceId = (n: number) => `dzherelo-${n}`;

/**
 * Номер джерела веде прямо на джерело в новій вкладці (ui-kit §6.17 п.14). Джерело без адреси або з кількома
 * адресами – на свій рядок у переліку джерел. linkClass – колір посилань: на темному hero він свій.
 */
export function inlineWith(sources: string[], linkClass = 'text-link'): Inline {
  const refs = sources.map((s) => {
    const urls = [...s.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    return { name: s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'), href: urls.length === 1 ? urls[0] : null };
  });
  const marker = (n: number) => {
    const source = refs[n - 1];
    if (!source) throw new Error(`Вікова сторінка: немає джерела [${n}]`);
    const label = `Джерело ${n}: ${source.name}`;
    return (
      <a
        href={source.href ?? `#${sourceId(n)}`}
        {...(source.href ? { target: '_blank', rel: 'noopener' } : {})}
        title={label}
        aria-label={label}
        className={`font-semibold hover:underline ${linkClass}`}
      >
        {n}
      </a>
    );
  };
  const inline: Inline = (text) =>
    text.split(TOKEN).map((token, i) => {
      if (token.startsWith('**')) return <strong key={i} className="font-semibold">{token.slice(2, -2)}</strong>;
      const link = token.match(LINK);
      if (link) {
        return (
          <a key={i} href={link[2]} className={`font-semibold underline underline-offset-[3px] ${linkClass}`}>
            {link[1]}
          </a>
        );
      }
      if (i % 2) {
        const numbers = token.match(/\d+/g)!.map(Number);
        return (
          <span key={i} className="whitespace-nowrap text-[0.85em]">
            {'\u00a0['}
            {numbers.map((n, k) => (
              <Fragment key={n}>
                {k > 0 && ', '}
                {marker(n)}
              </Fragment>
            ))}
            ]
          </span>
        );
      }
      return token;
    });
  return inline;
}

/** Абзаци й переліки в порядку файлу. */
export function Blocks({ blocks, inline, className = 'text-text-secondary leading-relaxed' }: { blocks: TextBlock[]; inline: Inline; className?: string }) {
  return (
    <>
      {blocks.map((b, i) =>
        typeof b === 'string' ? (
          <p key={i} className={`mt-4 first:mt-0 ${className}`}>{inline(b)}</p>
        ) : (
          <ul key={i} className={`mt-3 first:mt-0 list-disc pl-5 space-y-1.5 ${className}`}>
            {b.list.map((l) => <li key={l}>{inline(l)}</li>)}
          </ul>
        ),
      )}
    </>
  );
}
