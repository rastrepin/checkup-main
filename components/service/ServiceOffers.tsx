'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { buttonClass } from '@/components/frame/Button';
import BookingFlow from '@/components/city/BookingFlow';
import { PlanBudget, ScenarioPicker } from '@/components/service/ServicePlan';
import { serviceBookingLabels } from '@/lib/services/booking';
import { DEFAULT_SCENARIO, SCENARIO_EVENT, lowerFirst, type ScenarioKey, type ServicePlanTexts } from '@/lib/services/plan';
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
  /** Назва рядка ціни огляду лікаря (offers.md, visit_label); за замовчуванням – дерматолог, як у хабах родимок. */
  visitLabel?: string;
  /** Заголовок огляду цін до вибору міста (offers.md, overview_title); немає – огляду немає. */
  overviewTitle?: string;
  /** Хаб-план (hub.md, «## scenarios:»): сценарії і бюджет замість цін. Тоді склад має бути в кожної клініки. */
  plan?: ServicePlanTexts;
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
  visitLabel = 'Огляд дерматолога',
  overviewTitle,
  plan,
}: Props) {
  const [city, setCity] = useState<string | null>(null);
  const [scenario, setScenario] = useState<ScenarioKey>(DEFAULT_SCENARIO);
  const list = useRef<HTMLDivElement>(null);
  const [booking, setBooking] = useState<{ offer: ServiceOffer; click: number } | null>(null);
  const scenarioName = (key: ScenarioKey) => lowerFirst(plan?.scenarios.find((s) => s.key === key)?.name ?? '');
  // Сценарій іде в заявку разом із назвою послуги: «Колоноскопія – огляд з анестезією».
  const requested = plan ? `${service} – ${scenarioName(scenario)}` : service;
  const closed = (o: ServiceOffer) => o.plan?.unavailable.includes(scenario) ?? false;
  const cities = offers.filter((o, i) => offers.findIndex((x) => x.city === o.city) === i);

  // На телефоні перелік міст займає екран: підводимо картку в видиму частину. У хабі-плані після міста йде вибір сценарію, він уже поруч.
  useEffect(() => {
    if (city && !plan) list.current?.querySelector('li:not([hidden])')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [city, plan]);

  // Квіз і розвилки вмикають сценарій подією: вони в інших розділах сторінки.
  useEffect(() => {
    const onScenario = (e: Event) => setScenario((e as CustomEvent<ScenarioKey>).detail);
    window.addEventListener(SCENARIO_EVENT, onScenario);
    return () => window.removeEventListener(SCENARIO_EVENT, onScenario);
  }, []);

  // BookingFlow слухає подію після монтування; ефекти дочірнього компонента виконуються раніше за цей.
  useEffect(() => {
    if (!booking) return;
    window.dispatchEvent(
      new CustomEvent('open-booking-flow', {
        detail: { programSlug: null, sourceCta: 'service_hub_card', selectedAdditionalServices: [requested] },
      }),
    );
    // Лише натиск на кнопку відкриває форму: зміна сценарію після нього – ні.
  }, [booking]);

  const card = (o: ServiceOffer) => (
    <article className="h-full flex flex-col bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[19px] font-bold text-ink leading-snug">{plan ? o.clinic : o.cityName}</h3>
      {!plan && <p className="mt-1 text-[15px] text-text-secondary">{o.clinic}</p>}
      {plan && <OfferAddresses offer={o} />}
      {plan && o.limit && <PlanLimit>{o.limit}</PlanLimit>}
      {plan && o.plan && <PlanBudget plan={o.plan} texts={plan} scenario={scenario} />}
      {!plan && (
        <dl className="mt-4 text-[15px]">
          <OfferRow label={priceLabel} value={o.price ?? priceNone} strong={o.price !== null} />
          {anesthesiaLabel && (
            <OfferRow label={anesthesiaLabel} value={o.anesthesia ?? 'уточнюйте'} strong={o.anesthesia !== null} />
          )}
          {checkLabel && (o.check || !o.visitDermoscopy) && (
            <OfferRow label={checkLabel} value={o.check ?? 'уточнюйте'} strong={o.check !== null} />
          )}
          {o.visit && <OfferRow label={visitLabel} value={o.visit} strong />}
          {o.visitDermoscopy && <OfferRow label="Огляд з дерматоскопією" value={o.visitDermoscopy} strong />}
        </dl>
      )}
      {o.method && (
        <p className="mt-3 text-[15px] text-text-secondary leading-snug">{methodLabel}: {o.method}</p>
      )}
      {!plan && o.limit && <p className="mt-3 text-[15px] text-ink leading-snug">{o.limit}</p>}
      {!plan && <OfferAddresses offer={o} />}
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
  );

  return (
    <div>
      {plan && <p className="mt-6 text-[14px] font-semibold text-ink">Місто</p>}
      <div className={`${plan ? 'mt-2' : 'mt-6'} flex flex-wrap gap-2`} role="group" aria-label="Місто">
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

      {overviewTitle && !city && (
        <OffersOverview
          offers={offers}
          title={overviewTitle}
          priceLabel={priceLabel}
          priceNone={priceNone}
          anesthesiaLabel={anesthesiaLabel}
          onSelect={setCity}
        />
      )}

      {plan && <div hidden={!city}><ScenarioPicker texts={plan} value={scenario} onChange={setScenario} /></div>}

      <div ref={list}>
        <ul className="mt-8 grid gap-[var(--space-grid)] md:grid-cols-2 lg:grid-cols-3">
          {offers.filter((o) => !closed(o)).map((o) => (
            <li key={`${o.city}-${o.clinicSlug}`} hidden={city !== o.city} className="scroll-mt-6 scroll-mb-28">
              {card(o)}
            </li>
          ))}
        </ul>

        {plan && offers.some((o) => o.city === city && closed(o)) && (
          <>
            <h3 className="mt-8 text-[17px] font-bold text-ink leading-snug">Цей варіант тут недоступний</h3>
            <ul className="mt-4 grid gap-[var(--space-grid)] md:grid-cols-2 lg:grid-cols-3">
              {offers.filter((o) => o.city === city && closed(o)).map((o) => (
                <li key={`${o.city}-${o.clinicSlug}`} className="scroll-mt-6 scroll-mb-28">
                  <article className="h-full bg-[var(--bg-muted)] border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
                    <h4 className="text-[19px] font-bold text-ink leading-snug">{o.clinic}</h4>
                    <OfferAddresses offer={o} />
                    <PlanLimit>{o.limit}</PlanLimit>
                    {plan.scenarios.filter((s) => !o.plan?.unavailable.includes(s.key)).slice(0, 1).map((s) => (
                      <button
                        key={s.key}
                        type="button"
                        onClick={() => setScenario(s.key)}
                        className="mt-3 min-h-11 text-left text-[15px] font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
                      >
                        Показати бюджет: {lowerFirst(s.name)}
                      </button>
                    ))}
                  </article>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {booking && (
        <BookingFlow
          key={`${booking.offer.city}-${booking.offer.clinicSlug}`}
          programs={[]}
          branches={booking.offer.branches}
          clinicId={booking.offer.clinicId}
          clinicSlug={booking.offer.clinicSlug}
          city={booking.offer.city}
          labels={serviceBookingLabels(requested, booking.offer.clinic, booking.offer.cityName)}
        />
      )}
    </div>
  );
}

/** Огляд цін до вибору міста: рядок на клініку. Назва міста відкриває картки цього міста. */
function OffersOverview({
  offers,
  title,
  priceLabel,
  priceNone,
  anesthesiaLabel,
  onSelect,
}: {
  offers: ServiceOffer[];
  title: string;
  priceLabel: string;
  priceNone: string;
  anesthesiaLabel?: string;
  onSelect: (city: string) => void;
}) {
  const cell = 'md:py-3 md:pr-5 md:text-right whitespace-nowrap max-md:flex max-md:justify-between max-md:gap-3';
  const prefix = 'md:hidden font-normal text-text-secondary whitespace-normal';
  const price = (value: string | null, none: string) => (
    <span className={value ? 'font-semibold text-ink' : 'text-text-secondary'}>{value ?? none}</span>
  );
  return (
    <div className="mt-8 max-w-[860px] bg-white border-[1.5px] border-[var(--border)] rounded-[var(--radius-lg)] p-[var(--space-card)]">
      <h3 className="text-[19px] font-bold text-ink leading-snug">{title}</h3>
      <table aria-label={title} className="mt-3 w-full text-left text-[15px] max-md:block">
        <thead className="max-md:sr-only">
          <tr className="text-[13px] text-text-secondary">
            <th scope="col" className="py-2 pr-5 font-semibold">Місто</th>
            <th scope="col" className="py-2 pr-5 font-semibold">Клініка</th>
            <th scope="col" className="py-2 pr-5 font-semibold text-right">{priceLabel}</th>
            {anesthesiaLabel && <th scope="col" className="py-2 pr-5 font-semibold text-right">{anesthesiaLabel}</th>}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {offers.map((o) => (
            <tr key={`${o.city}-${o.clinicSlug}`} className="border-t border-section-border max-md:block max-md:pt-1 max-md:pb-3">
              <th scope="row" className="font-normal md:pr-5 max-md:inline-block max-md:mr-2">
                <button
                  type="button"
                  aria-label={`${o.cityName}: показати клініки`}
                  onClick={() => onSelect(o.city)}
                  className="min-h-11 font-semibold text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link)]"
                >
                  {o.cityName}
                </button>
              </th>
              <td className="text-text-secondary md:py-3 md:pr-5 max-md:inline">
                {o.clinic}
                {o.limit && <span className="block text-[14px] text-ink leading-snug max-md:mb-1">{o.limit}</span>}
              </td>
              <td className={cell}>
                <span className={prefix}>{priceLabel}</span>
                {price(o.price, priceNone)}
              </td>
              {anesthesiaLabel && (
                <td className={o.anesthesia ? cell : `${cell} max-md:hidden!`}>
                  <span className={prefix}>{anesthesiaLabel}</span>
                  {price(o.anesthesia, 'уточнюйте')}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <a href="#tsina" className="mt-3 inline-flex min-h-11 items-center text-[15px] font-semibold text-link hover:underline">
        Від чого залежить ціна
      </a>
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

function OfferAddresses({ offer }: { offer: ServiceOffer }) {
  if (offer.addresses.length === 0) return null;
  return <p className="mt-2 text-[14px] text-text-secondary leading-snug">{offer.addresses.join('; ')}</p>;
}

/** Умова клініки в хабі-плані: вона впливає на вибір, тому стоїть до складу. */
function PlanLimit({ children }: { children: ReactNode }) {
  return <p className="mt-3 border-l-[3px] border-ink pl-3 text-[15px] font-semibold text-ink leading-snug">{children}</p>;
}
