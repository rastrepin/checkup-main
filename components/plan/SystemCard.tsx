'use client';

// Картка системи (SystemCard) – «Додати дослідження» у «Мій план» (docs/ux/specs/2026-11-my-plan.md v0.9 §4а, рішення Ігоря 22.11).
// Нейтральна картка платформи: білий фон, рамка --border, радіус 12, відступ 18, без тіні (тінь – лише в картки плану).
// Зверху вниз: назва системи (H4) і «Що варто знати ↻» (лише коли в наборі є текст шкоди з датою рецензента) → «для чого»
// → вибір набору (дві опції «Базовий» / «Розширений», aria-pressed; набір один – одна опція «Додати») → «Що входить»
// (акордеон, вміст у серверному HTML). Назва системи, «для чого», підписи позицій і назви досліджень – з бази,
// у коді лише сталі написи специфікації (lib/plan/texts.ts). Обґрунтування і джерел на картці немає (набір – опція, не рекомендація).

import { useEffect, useRef } from 'react';
import Accordion from '@/components/frame/Accordion';
import { PLAN_T } from '@/lib/plan/texts';

export interface SystemOption {
  level: 'base' | 'extended';
  /** Скільки досліджень додає набір (без тих, що вже в плані). */
  k: number;
  /** Ціна в обраній клініці; null – ціни нема або клініку не обрано. */
  price: number | null;
  selected: boolean;
}

export interface SystemRow {
  slug: string;
  /** «оцінка функції печінки: печінкові проби» – підпис і назва з бази. */
  text: string;
  /** Рядок додає лише розширений набір («+ у розширеному»). */
  onlyExtended: boolean;
  /** Дослідження вже в плані (інше джерело): «вже в плані», без ціни. */
  inPlan: boolean;
  /** Ціна дослідження в обраній клініці або «Немає в {клініка}». */
  price: { text: string; strong: boolean } | null;
}

export default function SystemCard({
  idPrefix,
  name,
  purpose,
  options,
  rows,
  note,
  harms,
  flipped,
  onFlip,
  onPick,
  fmtPrice,
}: {
  idPrefix: string;
  name: string;
  purpose: string | null;
  options: SystemOption[];
  rows: SystemRow[];
  /** Рядок під опціями: «Ціна – після вибору клініки» або «Немає в {клініка}: {назви}.» */
  note: string | null;
  /** Тексти шкоди досліджень набору (лише з harm_reviewed_at): назва дослідження і текст. */
  harms: { slug: string; name: string; text: string }[];
  flipped: boolean;
  onFlip: (open: boolean) => void;
  onPick: (level: 'base' | 'extended') => void;
  fmtPrice: (n: number) => string;
}) {
  const backId = `${idPrefix}-back`;
  const flipBtn = useRef<HTMLButtonElement>(null);
  const backTitle = useRef<HTMLHeadingElement>(null);
  const wasFlipped = useRef(flipped);

  useEffect(() => {
    if (flipped && !wasFlipped.current) backTitle.current?.focus();
    if (!flipped && wasFlipped.current) flipBtn.current?.focus();
    wasFlipped.current = flipped;
  }, [flipped]);

  const single = options.length === 1;
  const label = (o: SystemOption) => (single ? PLAN_T.setAddOne : o.level === 'extended' ? PLAN_T.setExtended : PLAN_T.setBase);
  const sub = (o: SystemOption) => {
    if (o.selected) return PLAN_T.addedBtn;
    return o.price !== null ? `${PLAN_T.setCount(o.k)} · ${fmtPrice(o.price)}` : PLAN_T.setCount(o.k);
  };

  return (
    <article className="flex flex-col">
      <div hidden={flipped} className="flex-1 flex flex-col bg-white border border-[var(--border)] rounded-[var(--radius-lg)] p-[18px]">
        <div className="flex items-start justify-between gap-3">
          <h4 className="text-[17px] font-bold leading-snug text-ink">{name}</h4>
          {harms.length > 0 && (
            <button
              ref={flipBtn}
              type="button"
              aria-expanded={flipped}
              aria-controls={backId}
              onClick={() => onFlip(true)}
              className="relative shrink-0 inline-flex items-center min-h-9 px-3 rounded-[var(--radius-md)] border border-border-strong bg-white text-ink text-[13px] font-semibold hover:bg-bg-muted after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
            >
              {PLAN_T.flip}
            </button>
          )}
        </div>
        {purpose && <p className="mt-1 text-[14px] leading-snug text-ink">{purpose}</p>}

        <div role="group" aria-label={name} className={`mt-4 grid gap-2 ${single ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {options.map((o) => (
            <button
              key={o.level}
              type="button"
              aria-pressed={o.selected}
              onClick={() => onPick(o.level)}
              className={`min-h-14 px-3 py-2 text-left rounded-[var(--radius-md)] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)] ${
                o.selected ? 'border-2 border-link' : 'border border-border-strong hover:bg-bg-muted'
              }`}
            >
              <span className="block text-[15px] font-semibold leading-snug text-ink">{label(o)}</span>
              <span className={`block mt-0.5 text-[13px] leading-snug ${o.selected ? 'font-semibold text-link' : 'text-text-secondary'}`}>{sub(o)}</span>
            </button>
          ))}
        </div>
        {note && <p className="mt-2 text-[13px] leading-snug text-text-secondary">{note}</p>}

        <div className="mt-3 [&>.acc:last-child]:border-b [&>.acc:last-child]:border-section-border">
          <Accordion summary={PLAN_T.setIncludes} size="sm">
            <ul className="pb-2 space-y-2">
              {rows.map((r) => (
                <li key={r.slug} className="flex items-start justify-between gap-3 text-[14px] leading-snug text-ink">
                  <span className="min-w-0">
                    {r.text}
                    {r.onlyExtended && <span className="block text-[12px] font-semibold text-text-secondary">{PLAN_T.setPlusExtended}</span>}
                  </span>
                  <span className={`shrink-0 text-right ${r.price?.strong && !r.inPlan ? 'font-semibold text-text-primary' : 'text-text-secondary'}`}>
                    {r.inPlan ? PLAN_T.setInPlan : r.price?.text}
                  </span>
                </li>
              ))}
            </ul>
          </Accordion>
        </div>
      </div>

      {harms.length > 0 && (
        <div id={backId} hidden={!flipped} className="exam-flip-in flex-1 flex flex-col bg-bg-muted border border-[var(--border)] rounded-[var(--radius-lg)] p-[18px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">{PLAN_T.backEyebrow}</p>
          <h4 ref={backTitle} tabIndex={-1} className="mt-2 text-[17px] font-bold leading-snug text-ink outline-none">
            {name}
          </h4>
          <div className="mt-2 space-y-3">
            {harms.map((h) => (
              <div key={h.slug}>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-secondary">{h.name}</p>
                <p className="mt-0.5 text-[15px] leading-relaxed text-ink">{h.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <button
              type="button"
              onClick={() => onFlip(false)}
              className="inline-flex items-center min-h-11 text-[14px] font-semibold text-link underline decoration-1 underline-offset-[3px] hover:decoration-2"
            >
              {PLAN_T.flipBack}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
