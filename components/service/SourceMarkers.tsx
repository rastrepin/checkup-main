import { Fragment, type ReactNode } from 'react';
import { pair } from '@/lib/services/content';

export type Cite = (text: string) => ReactNode;

/**
 * Маркери джерел [n] у тексті хабу: посилання на джерело з common.md у новій вкладці, назва джерела – при наведенні.
 * Рядок списку джерел: «[n] назва | адреса» або «[n] назва» для джерела без адреси (маркер тоді – текст з назвою при наведенні).
 * Маркер без джерела лишається текстом.
 */
export function citeWith(sources: string[]): Cite {
  const byNumber = new Map(
    sources.map((l) => {
      const [name, href] = pair(l);
      const n = name.match(/^\[(\d+)\] /);
      return [n?.[1], { name: name.slice(n?.[0].length ?? 0), href }] as const;
    }),
  );
  return (text) =>
    text.split(/(\s?\[\d+\])/).map((part, i) => {
      const n = part.match(/^\s?\[(\d+)\]$/)?.[1];
      const source = n && byNumber.get(n);
      if (!source) return part;
      const label = `Джерело ${n}: ${source.name}`;
      if (!source.href) {
        return (
          <Fragment key={i}>
            {'\u00a0'}
            <span title={label} aria-label={label} className="whitespace-nowrap text-[0.85em] font-semibold text-text-secondary">[{n}]</span>
          </Fragment>
        );
      }
      return (
        <Fragment key={i}>
          {'\u00a0'}
          <a
            href={source.href}
            target="_blank"
            rel="noopener"
            title={label}
            aria-label={label}
            className="whitespace-nowrap text-[0.85em] font-semibold text-link hover:underline"
          >
            [{n}]
          </a>
        </Fragment>
      );
    });
}
