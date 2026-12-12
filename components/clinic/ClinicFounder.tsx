// Слово засновника клініки (нове, 12.12.2026; на перевірку чату UX).
// Фото 96px з радіусом --radius-xl (як фото лікаря, ui-kit 2.7), ім'я 17px 600, роль 15px; текст – абзаци body.
// Без лапок-прикрас і emoji (ui-kit 2.8).

import Image from 'next/image';

export default function ClinicFounder({
  name,
  role,
  photo,
  paragraphs,
}: {
  name: string;
  role?: string;
  photo?: { src: string; w: number; h: number };
  paragraphs: string[];
}) {
  return (
    <div className="mt-[var(--space-block)]">
      {paragraphs.map((p) => (
        <p key={p} className="mt-4 first:mt-0 text-[17px] leading-[1.6] text-text-secondary">
          {p}
        </p>
      ))}
      <div className="mt-6 flex items-center gap-4">
        {photo && (
          <Image src={photo.src} alt={name} width={photo.w} height={photo.h} className="w-24 h-24 rounded-[var(--radius-xl)] object-cover bg-bg-muted" />
        )}
        <div>
          <p className="text-[17px] font-semibold text-ink leading-snug">{name}</p>
          {role && <p className="mt-0.5 text-[15px] text-text-secondary leading-snug">{role}</p>}
        </div>
      </div>
    </div>
  );
}
