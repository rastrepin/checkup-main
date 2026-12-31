// Картка філії клініки на сторінці клініки основного домену (нове, 12.12.2026; на перевірку чату UX).
// Фото фасаду 3:2 зверху (коли є) → назва → адреса → графік → напрямки і діагностика → опис.
// Без телефону і посилання на сайт клініки (ui-kit 6.8). Білий фон, рамка 1.5px --border, радіус --radius-lg.
// Графік – тут, бо це сторінка самої клініки з її філіями (не зона клініки на сторінці чекапу).

import Image from 'next/image';
import type { ReactNode } from 'react';

export interface BranchPhoto { src: string; w: number; h: number; alt: string }

export default function ClinicBranchCard({
  title,
  address,
  hours,
  photo,
  details,
  children,
}: {
  title: string;
  address?: string;
  hours?: string;
  photo?: BranchPhoto;
  details?: { label: string; value: string }[];
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] overflow-hidden">
      {photo && (
        <Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="(min-width: 768px) 560px, 100vw" className="w-full aspect-[3/2] object-cover bg-bg-muted" />
      )}
      <div className="p-[var(--space-card)]">
        <h3 className="text-[19px] font-bold text-ink leading-snug">{title}</h3>
        {address && <p className="mt-2 text-ink leading-snug">{address}</p>}
        {hours && <p className="mt-1 text-[15px] text-text-secondary">{hours}</p>}
        {details?.map((d) => (
          <p key={d.label} className="mt-3 text-[15px] text-text-secondary leading-relaxed">
            <span className="font-semibold text-ink">{d.label}: </span>
            {d.value}
          </p>
        ))}
        {children}
      </div>
    </article>
  );
}
