import type { ClinicItem, ClinicMore } from '@/lib/clinics/content';
import ScenarioLink from '@/components/service/ScenarioLink';
import type { Cite } from '@/components/service/SourceMarkers';

// Блоки необов'язкових розділів хабу послуги (ui-kit v1.33 §6.17). Тексти – content/services/<послуга>/hub.md.

/** Підрозділ з переліком: абзац із двокрапкою в кінці – вступ до переліку, решта абзаців – після нього. */
function ItemBody({ item, className, cite }: { item: ClinicItem; className: string; cite: Cite }) {
  // «- день процедури: …» парсер вважає полем «ключ: значення»; тут це звичайний пункт переліку.
  const fields = Object.entries(item.fields).map(([k, v]) => `${k}: ${v}`);
  if (fields.length && item.list.length) throw new Error(`«${item.title}»: перелік змішує поля й пункти, порядок загубиться`);
  const list = fields.length ? fields : item.list;
  const before = !list.length ? item.paragraphs.length : item.paragraphs[0]?.endsWith(':') ? 1 : 0;
  const intro = item.paragraphs.slice(0, before);
  const rest = item.paragraphs.slice(before);
  return (
    <>
      {intro.map((p) => <p key={p} className={className}>{cite(p)}</p>)}
      {list.length > 0 && (
        <ul className="mt-3 list-disc pl-5 space-y-1.5 text-text-secondary leading-relaxed">
          {list.map((l) => <li key={l}>{cite(l)}</li>)}
        </ul>
      )}
      {rest.map((p) => <p key={p} className={className}>{cite(p)}</p>)}
      <ServiceMore more={item.more} cite={cite} />
    </>
  );
}

/** Підрозділ «### Назва» у колонці читання. */
export function ServiceSubsection({ item, cite }: { item: ClinicItem; cite: Cite }) {
  return (
    <div className="mt-[var(--space-block)] max-w-[720px]">
      <h3 className="text-[19px] font-bold text-ink leading-snug">{item.title}</h3>
      <ItemBody item={item} cite={cite} className="mt-3 text-text-secondary leading-relaxed" />
    </div>
  );
}

/**
 * «Коли звернутися терміново», «Телефонуйте 103»: один вигляд на всій сторінці.
 * collapsed (urgent_collapsed: так у hub.md, рішення Ігоря 01.01.2027 для хабу зору): видно рамку і заголовок,
 * перелік ознак відкривається за кліком. Закритий <details>: вміст завжди в HTML.
 */
export function ServiceDangerBlock({ title, item, cite, collapsed }: { title: string; item: ClinicItem; cite: Cite; collapsed?: boolean }) {
  if (collapsed) {
    return (
      <details className="group mt-[var(--space-block)] max-w-[720px] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
        <summary className="flex min-h-11 cursor-pointer items-start justify-between gap-3 list-none [&::-webkit-details-marker]:hidden">
          <h3 className="text-[18px] font-bold text-[var(--danger-text)] leading-snug">{cite(title)}</h3>
          <span aria-hidden="true" className="shrink-0 pt-0.5 text-[15px] font-bold text-[var(--danger-text)]">
            <span className="group-open:hidden">Детальніше</span>
            <span className="hidden group-open:inline">Згорнути</span>
          </span>
        </summary>
        <ItemBody item={item} cite={cite} className="mt-2 text-text-secondary leading-relaxed" />
      </details>
    );
  }
  return (
    <div className="mt-[var(--space-block)] max-w-[720px] bg-[var(--danger-bg)] border-[1.5px] border-[var(--danger)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[18px] font-bold text-[var(--danger-text)] leading-snug">{cite(title)}</h3>
      <ItemBody item={item} cite={cite} className="mt-2 text-text-secondary leading-relaxed" />
    </div>
  );
}

function StepMarker({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="shrink-0 w-8 h-8 rounded-full bg-[var(--brand-primary-soft)] text-link text-[15px] font-bold flex items-center justify-center">
      {n}
    </span>
  );
}

/** Етапи підготовки з номером кроку, без згортання – підготовку читають повністю (§6.17 п.23). */
export function ServiceStages({ items, cite }: { items: ClinicItem[]; cite: Cite }) {
  return (
    <ol className="mt-[var(--space-block)] space-y-6">
      {items.map((item, i) => (
        <li key={item.title} className="flex items-start gap-3.5">
          <StepMarker n={i + 1} />
          <div className="min-w-0 pt-1">
            <h3 className="text-[16px] font-bold text-ink leading-snug">{item.title}</h3>
            <ItemBody item={item} cite={cite} className="mt-2 text-text-secondary leading-relaxed" />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ServiceSteps({ items, cite }: { items: string[]; cite: Cite }) {
  return (
    <ol className="mt-6 space-y-4">
      {items.map((text, i) => (
        <li key={text} className="flex items-start gap-3.5">
          <StepMarker n={i + 1} />
          <span className="pt-1 text-text-secondary leading-relaxed">{cite(text)}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Таблиця з рядків .md «комірка | комірка», перший рядок – заголовки. Одна розмітка для всіх ширин:
 * до 768 px рядок стає карткою, комірка має підпис колонки (data-label).
 */
export function ServiceTable({ rows, label, cite }: { rows: string[]; label: string; cite: Cite }) {
  const [head, ...body] = rows.map((r) => r.split(' | '));
  return (
    <table aria-label={label} className="mt-6 w-full text-left text-[15px] leading-relaxed max-md:block">
      <thead className="max-md:sr-only">
        <tr>
          {head.map((h) => (
            <th key={h} scope="col" className="py-2 pr-5 align-bottom text-[13px] font-semibold text-text-secondary">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block max-md:space-y-3">
        {body.map(([first, ...cells]) => (
          <tr
            key={first}
            className="md:border-t md:border-[var(--border)] max-md:block max-md:bg-white max-md:border max-md:border-[var(--border)] max-md:rounded-[var(--radius-lg)] max-md:p-[var(--space-card)]"
          >
            <th scope="row" className="align-top font-bold text-ink md:py-3 md:pr-5 max-md:block">{cite(first)}</th>
            {cells.map((c, i) => (
              <td
                key={head[i + 1]}
                data-label={head[i + 1]}
                className="align-top text-text-secondary md:py-3 md:pr-5 max-md:block max-md:mt-3 max-md:before:block max-md:before:text-[13px] max-md:before:font-bold max-md:before:content-[attr(data-label)]"
              >
                {cite(c)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Абзаци розділу: вигляд ClinicParagraphs, маркери [n] – посилання на джерела. */
export function ServiceParagraphs({ items, cite }: { items: string[]; cite: Cite }) {
  return (
    <>
      {items.map((p) => <p key={p} className="mt-4 text-text-secondary leading-relaxed">{cite(p)}</p>)}
    </>
  );
}

/** «*Початок.* решта» – початок абзацу жирним. */
function lead(text: string, cite: Cite) {
  const m = text.match(/^\*([^*]+)\*\s*(.*)$/);
  return m ? <><strong className="font-semibold text-ink">{m[1]}</strong> {cite(m[2])}</> : cite(text);
}

/** Текст після «Далі:» у .md (§6.17 п.18). Закритий <details>: вміст завжди в HTML. */
export function ServiceMore({ more, cite }: { more?: ClinicMore; cite: Cite }) {
  if (!more) return null;
  return (
    <details className="group mt-2">
      <summary className="inline-flex min-h-11 cursor-pointer items-center text-[15px] font-bold text-link list-none [&::-webkit-details-marker]:hidden hover:underline">
        <span className="group-open:hidden">Показати більше</span>
        <span className="hidden group-open:inline">Згорнути</span>
      </summary>
      {more.map((block) => {
        if (typeof block === 'string') return <p key={block} className="mt-3 text-text-secondary leading-relaxed">{lead(block, cite)}</p>;
        if (block[0].includes(' | ')) return <ServiceTable key={block[0]} rows={block} label={block[0].split(' | ')[0]} cite={cite} />;
        return (
          <ul key={block[0]} className="mt-3 list-disc pl-5 space-y-1.5 text-text-secondary leading-relaxed">
            {block.map((l) => <li key={l}>{cite(l)}</li>)}
          </ul>
        );
      })}
    </details>
  );
}

/**
 * Розвилки маршруту під час процедури (§6.17 п.21): рядок .md «що сталося | що далі | що з бюджетом».
 * Четверта частина – текст посилання, яке вмикає сценарій «Відомий поліп»; така картка має темну рамку.
 */
export function ServiceForks({ rows, offersHref, cite }: { rows: string[]; offersHref: string; cite: Cite }) {
  return (
    <ul className="mt-6 space-y-3">
      {rows.map((row) => {
        const [what, next, budget, link] = row.split('|').map((v) => v.trim());
        if (!budget) throw new Error(`Розвилка: потрібно три частини в рядку «${row}»`);
        return (
          <li key={what} className={`bg-white border-[1.5px] rounded-[var(--radius-lg)] p-[var(--space-card)] ${link ? 'border-ink' : 'border-[var(--border)]'}`}>
            <h3 className="text-[16px] font-bold text-ink leading-snug">{cite(what)}</h3>
            <dl className="mt-1 leading-relaxed">
              <dt className="mt-2 text-[13px] font-bold text-ink">Що далі</dt>
              <dd className="text-text-secondary">{cite(next)}</dd>
              <dt className="mt-2 text-[13px] font-bold text-ink">Бюджет</dt>
              <dd className="text-text-secondary">{cite(budget)}</dd>
            </dl>
            {link && (
              <ScenarioLink scenario="polyp" href={offersHref} className="mt-2 inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline">
                {link}
              </ScenarioLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
