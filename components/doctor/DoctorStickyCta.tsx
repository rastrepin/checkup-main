'use client';

// Закріплена панель mobile сторінки лікаря (специфікація 2026-12-doctor-consultant §8; CM §30.1 – StickyMobileCta).
// Кнопка запису (booking) і «Зміст» (перехід до меню розділів). З'являється після hero (revealAfterId),
// ховається, поки на екрані CtaBanner (hideWhenVisibleId) – дві кнопки запису одночасно не видно. Лише < 768 px.
// Ціна в панелі – лише з даних (price); без неї рядка ціни немає.

import { useEffect, useState } from 'react';
import { buttonClass } from '@/components/frame/Button';
import { DoctorBookCta } from './DoctorBookingFlow';

export default function DoctorStickyCta({
  revealAfterId,
  hideWhenVisibleId,
  navId,
  bookLabel = 'Записатися',
  navLabel = 'Зміст',
  price,
}: {
  revealAfterId: string;
  hideWhenVisibleId?: string;
  /** id меню розділів (InPageNav); немає – кнопки «Зміст» немає. */
  navId?: string;
  bookLabel?: string;
  navLabel?: string;
  price?: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const after = document.getElementById(revealAfterId)?.getBoundingClientRect();
      const hide = hideWhenVisibleId ? document.getElementById(hideWhenVisibleId)?.getBoundingClientRect() : undefined;
      const hideOnScreen = hide ? hide.top < window.innerHeight && hide.bottom > 0 : false;
      setVisible(Boolean(after && after.bottom < 0) && !hideOnScreen);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [revealAfterId, hideWhenVisibleId]);

  if (!visible) return null;
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[150] md:hidden bg-white border-t border-[var(--border)] px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] flex items-center gap-3"
      style={{ boxShadow: '0 -8px 24px rgba(0,0,0,0.04)' }}
    >
      {navId && (
        <a href={`#${navId}`} className={`${buttonClass({ variant: 'secondary', size: 'lg' })} shrink-0 px-5`}>
          {navLabel}
        </a>
      )}
      <div className="flex-1 min-w-0">
        {price && <p className="text-[12px] text-text-secondary truncate leading-tight mb-1">{price}</p>}
        <DoctorBookCta sourceCta="doctor_sticky" label={bookLabel} fullWidth />
      </div>
    </div>
  );
}
