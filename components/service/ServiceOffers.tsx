'use client';

import { useEffect, useRef, useState } from 'react';
import { buttonClass } from '@/components/frame/Button';
import BookingFlow from '@/components/city/BookingFlow';
import { serviceBookingLabels } from '@/lib/services/booking';
import type { ServiceOffer } from '@/lib/services/content';

// Ціни і клініки хабу послуги. До вибору міста карток не видно, після – лише клініки цього міста
// (рішення Ігоря 24.12.2026). Усі картки є в HTML, вибір міста лише показує потрібні.
// Форма – спільний BookingFlow, одна на сторінку: клініку бере з натиснутої картки, маршрут заявок не змінено.

const CHIP =
  'min-h-11 px-4 rounded-[var(--radius-pill)] border-[1.5px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]';

interface Props {
  offers: ServiceOffer[];
  service: string;
  cta: string;
  /** Назва рядка «перевірка без послуги» (offers.md, check_label); немає – рядка немає. */
  checkLabel?: string;
  /** Підписи з offers.md: price_label, price_none, method_label. */
  priceLabel?: string;
  priceNone?: string;
  methodLabel?: string;
  /** Назва рядка другої ціни (offers.md, anesthesia_label); немає – рядка немає. */
  anesthesiaLabel?: string;
}

export default function ServiceOffers({
  offers,
  service,
  cta,
  checkLabel,
  priceLabel = 'Видалення',
  priceNone = 'після огляду',
  methodLabel = 'Спосіб',
  anesthesiaLabel,
}: Props) {
  const [city, setCity] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const [booking, setBooking] = useState<{ offer: ServiceOffer; click: number } | null>(null);
  const cities = offers.filter((o, i) => offers.findIndex((x) => x.city === o.city) === i);

  // На телефоні перелік міст займає екран: підводимо картку в видиму частину.
  useEffect(() => {
    if (city) list.current?.querySelector('li:not([hidden])')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [city]);

  // BookingFlow слухає подію після монтування; ефекти дочірнього компонента виконуються раніше за цей.
  useEffect(() => {
    if (!booking) return;
    window.dispatchEvent(
      new CustomEvent('open-booking-flow', {
        detail: { programSlug: null, sourceCta: 'service_hub_card', selectedAdditionalServices: [service] },
      }),
    );
  }, [booking, service]);

  return (
    <div>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Місто">
        {cities.map((c) => (
          <button
            key={c.city}
            type="button"
            aria-pressed={city === c.city}
            onClick={() => setCity(c.city)}
            className={`${CHIP} ${city === c.city ? 'border-link bg-[var(--brand-primary-soft)] text-link font-semibold' : 'border-[var(--border)] bg-white text-ink'}`}
          >
            {c.cityName}
          </button>
        ))}
      </div>

      <ul ref={list} className="mt-8 grid gap-[var(--space-grid)] md:grid-cols-2 lg:grid-cols-3">
        {offers.map((o) => (
          <li key={`${o.city}-${o.clinicSlug}`} hidden={city !== o.city} className="scroll-mt-6 scroll-mb-28">
            <article className="h-full flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
              <h3 className="text-[19px] font-bold text-ink leading-snug">{o.cityName}</h3>
              <p className="mt-1 text-[15px] text-text-secondary">{o.clinic}</p>
              <dl className="mt-4 text-[15px]">
                <OfferRow label={priceLabel} value={o.price ?? priceNone} strong={o.price !== null} />
                {anesthesiaLabel && (
                  <OfferRow label={anesthesiaLabel} value={o.anesthesia ?? 'уточнюйте'} strong={o.anesthesia !== null} />
                )}
                {checkLabel && (o.check || !o.visitDermoscopy) && (
                  <OfferRow label={checkLabel} value={o.check ?? 'уточнюйте'} strong={o.check !== null} />
                )}
                {o.visit && <OfferRow label="Огляд дерматолога" value={o.visit} strong />}
                {o.visitDermoscopy && <OfferRow label="Огляд з дерматоскопією" value={o.visitDermoscopy} strong />}
              </dl>
              {o.method && (
                <p className="mt-3 text-[15px] text-text-secondary leading-snug">{methodLabel}: {o.method}</p>
              )}
              {o.addresses.length > 0 && (
                <p className="mt-2 text-[14px] text-text-secondary leading-snug">{o.addresses.join('; ')}</p>
              )}
              <div className="mt-auto pt-5">
                {o.page && (
                  <a href={o.page} className="mb-3 inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline">
                    Усі ціни: {o.cityName}
                  </a>
                )}
                <button
                  type="button"
                  aria-label={`${cta}: ${o.clinic}, ${o.cityName}`}
                  className={buttonClass({ variant: 'booking', size: 'md', fullWidth: true })}
                  onClick={() => setBooking((b) => ({ offer: o, click: (b?.click ?? 0) + 1 }))}
                >
                  {cta}
                </button>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {booking && (
        <BookingFlow
          key={`${booking.offer.city}-${booking.offer.clinicSlug}`}
          programs={[]}
          branches={booking.offer.branches}
          clinicId={booking.offer.clinicId}
          clinicSlug={booking.offer.clinicSlug}
          city={booking.offer.city}
          labels={serviceBookingLabels(service, booking.offer.clinic, booking.offer.cityName)}
        />
      )}
    </div>
  );
}

function OfferRow({ label, value, strong }: { label: string; value: string; strong: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 border-t border-section-border">
      <dt className="text-text-secondary leading-snug">{label}</dt>
      <dd className={`shrink-0 whitespace-nowrap ${strong ? 'font-semibold text-ink' : 'text-text-secondary'}`}>{value}</dd>
    </div>
  );
}
