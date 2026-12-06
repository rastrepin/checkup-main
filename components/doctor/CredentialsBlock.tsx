'use client';

// CredentialsBlock (components-map §23; специфікація 2026-12-doctor-consultant §3, блок 6).
// Регалії лікаря: перші `visible` (5) видно одразу, решта – під «Показати ще». Усі пункти в DOM з першого рендеру
// (SEO, пошук на сторінці): приховані – класом, не умовним рендером.
// kind – закритий перелік CM §23 (degree, category, position, specialization, membership, award, publication, patent);
// на вигляд не впливає, лише порядок і групування робить сторінка/дані.

import { useState } from 'react';

export interface Credential {
  label: string;
  kind: string;
  detail?: string;
}

export default function CredentialsBlock({
  items,
  visible = 5,
  title,
  moreLabel = 'Показати ще',
}: {
  items: Credential[];
  visible?: number;
  /** Підзаголовок H3; без нього – лише список. */
  title?: string;
  moreLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  const hidden = items.length - visible;
  return (
    <div className="mt-[var(--space-block)]">
      {title && <h3 className="text-[17px] font-semibold text-ink leading-snug">{title}</h3>}
      <ul className="mt-4 grid gap-x-8 gap-y-3 lg:grid-cols-2">
        {items.map((c, i) => (
          <li
            key={`${c.kind}-${c.label}`}
            data-kind={c.kind}
            className={`${!open && i >= visible ? 'hidden' : 'flex'} gap-3 items-start text-ink leading-relaxed`}
          >
            <span aria-hidden="true" className="shrink-0 mt-[10px] w-1.5 h-1.5 rounded-full bg-[var(--brand-secondary)]" />
            <span>
              {c.label}
              {c.detail && <span className="block text-[15px] text-text-secondary">{c.detail}</span>}
            </span>
          </li>
        ))}
      </ul>
      {hidden > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 min-h-11 text-[15px] font-semibold text-link underline decoration-1 underline-offset-[3px]"
        >
          {moreLabel} ({hidden})
        </button>
      )}
    </div>
  );
}
