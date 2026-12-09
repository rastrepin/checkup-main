import type { Metadata } from 'next';

// robots для індексованих сторінок (SEO-AUDIT п. 9, норма «Фото лікаря» v1.0 §3):
// «index, follow, max-image-preview:large» – Google може показувати велике прев'ю фото.
// Сторінки з noindex мають власний robots і цей набір не беруть.
export const INDEX_ROBOTS: NonNullable<Metadata['robots']> = {
  index: true,
  follow: true,
  'max-image-preview': 'large',
  googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
};
