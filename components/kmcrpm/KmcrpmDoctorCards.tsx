// Картки лікарів КМЦРПМ: уся картка – посилання на сторінку лікаря, без кнопки запису
// (docs/ux/specs/2026-12-doctors-list.md §3). Mobile – фото 88px ліворуч; з 768px – дві колонки, з 1280px – три.
// Посилання – звичайні <a>: картка Бондарука веде на його власний сайт.

import type { DoctorCard } from '@/lib/kmcrpm/pages';

export default function KmcrpmDoctorCards({ doctors }: { doctors: DoctorCard[] }) {
  return (
    <ul className="mt-[var(--space-heading)] grid gap-[var(--space-grid)] md:grid-cols-2 xl:grid-cols-3">
      {doctors.map((d) => (
        <li key={d.path}>
          <a
            href={d.path}
            className="flex h-full items-start gap-4 bg-white border border-[var(--border)] hover:border-link rounded-[var(--radius-lg)] p-[var(--space-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.photo.src} alt={d.photo.alt} width={88} height={88} loading="lazy" className="w-[88px] h-[88px] shrink-0 rounded-[var(--radius-lg)] object-cover object-top bg-bg-muted" />
            <span className="min-w-0">
              <span className="block text-[18px] font-semibold text-ink leading-snug">{d.name}</span>
              <span className="mt-1 block text-[15px] text-text-secondary leading-snug">{d.specialty}</span>
              {d.department && <span className="mt-1 block text-[14px] text-text-secondary leading-snug">{d.department}</span>}
              {d.experience && <span className="mt-1 block text-[14px] text-text-secondary leading-snug">{d.experience}</span>}
              <span className="mt-2 block text-[14px] font-semibold text-link">{d.linkLabel ?? 'Сторінка лікаря'} →</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
