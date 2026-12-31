// Галерея простору клініки на основному домені (нове, 12.12.2026; на перевірку чату UX перед перемиканням).
// Сітка-«цегла» (CSS columns): 1 колонка на телефоні (фото на всю ширину), 2 з 640px, 3 з 1024px; підпис в один рядок; фото з рідними пропорціями, радіус --radius-lg, підпис 13px.
// Перші `initial` фото – одразу; решта – у <details> (6.10: згорнутий вміст лишається в HTML). Без каруселі, свайпу і анімацій.
// Підпис – caption (коротко, без назви клініки), інакше alt; гілка (філія) – дрібно після підпису, коли відома.

import Image from 'next/image';

export interface GalleryPhoto {
  src: string;
  w: number;
  h: number;
  alt: string;
  caption?: string;
  branch?: string | null;
}

function Tile({ p, eager }: { p: GalleryPhoto; eager: boolean }) {
  return (
    <figure className="mb-[var(--space-grid)] break-inside-avoid">
      <Image
        src={p.src}
        alt={p.alt}
        width={p.w}
        height={p.h}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
        loading={eager ? 'eager' : 'lazy'}
        className="w-full h-auto rounded-[var(--radius-lg)] bg-bg-muted"
      />
      <figcaption className="mt-1.5 text-[13px] leading-snug text-text-secondary truncate">
        {p.caption ?? p.alt}
        {p.branch && <span> · {p.branch}</span>}
      </figcaption>
    </figure>
  );
}

export default function ClinicGallery({ photos, initial = 6, moreLabel }: { photos: GalleryPhoto[]; initial?: number; moreLabel: (n: number) => string }) {
  const first = photos.slice(0, initial);
  const rest = photos.slice(initial);
  return (
    <div className="mt-[var(--space-block)]">
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-[var(--space-grid)]">
        {first.map((p, i) => (
          <Tile key={p.src} p={p} eager={i < 2} />
        ))}
      </div>
      {rest.length > 0 && (
        <details className="group">
          <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer min-h-12 flex items-center gap-2 text-[15px] font-semibold text-link border-t border-section-border">
            <span className="group-open:hidden">{moreLabel(rest.length)}</span>
            <span className="hidden group-open:inline">Згорнути</span>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="transition-transform duration-200 group-open:rotate-180">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <div className="mt-[var(--space-grid)] columns-1 sm:columns-2 lg:columns-3 gap-[var(--space-grid)]">
            {rest.map((p) => (
              <Tile key={p.src} p={p} eager={false} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
