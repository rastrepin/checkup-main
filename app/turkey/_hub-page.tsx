// Хаб «Чекап у Туреччині» обох мов: /turkey (ru) і /ukr/turkey (uk) – TURKEY-MIGRATION.md v0.6, розділ 3; хвиля C.
// H1 і вступ – затверджені тексти мови; три клініки рядками LinkRows з ціною «от/від {minPrice} USD» з бази;
// 5 кроків (StageScale); форма консультації без вибору програми (виняток для хабу Туреччини, рішення Ігоря 17.11.2026).
// Кнопок запису на хабі, окрім форми консультації, немає (ui-kit §6.13а).

import type { Metadata } from 'next';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import SiteFooter from '@/components/frame/SiteFooter';
import { CheckList, StageScale } from '@/components/frame/TextBlocks';
import BookingFlow, { BookCta } from '@/components/city/BookingFlow';
import { LinkRows } from '@/components/city/HubBlocks';
import { formatPrice, type Currency } from '@/lib/format/price';
import { fillLabel } from '@/lib/format/labels';
import { fetchTurkeyClinic, fetchTurkeyHubLeadClinic, minPriceUsd, type TurkeyClinicKey } from '@/lib/turkey/data';
import { Breadcrumbs, Disclaimer, JsonLd, TURKEY_CITY } from './_shared';
import { TURKEY_SITE, turkeyAlternates, turkeyLocale, turkeyPath, type TurkeyLang } from './_locale';

// ru: Title – як на Tilda (знімок 15.11.2026, розділ 1 документа), absolute – без суфікса root layout.
const TITLE_RU = 'ᐈ Пройдите Check-up в Турции ᐈ 3 Лучших Мед. Центра';

export function turkeyHubMetadata(lang: TurkeyLang): Metadata {
  const L = turkeyLocale(lang);
  const seo = L.seo();
  const url = `${TURKEY_SITE}${turkeyPath(lang)}`;
  const title = lang === 'ru' ? TITLE_RU : (seo.title as string);
  return {
    title: lang === 'ru' ? { absolute: title } : title,
    description: seo.description,
    alternates: turkeyAlternates(lang),
    openGraph: { title, description: seo.ogDescription, url, type: 'website', ...(lang === 'uk' ? { locale: 'uk_UA' } : {}) },
  };
}

export default async function TurkeyHubPage({ lang }: { lang: TurkeyLang }) {
  const L = turkeyLocale(lang);
  const h = L.texts.hub;
  const heading = L.seo();
  const url = `${TURKEY_SITE}${turkeyPath(lang)}`;
  const currency = L.currency as Currency;
  const keys = h.cards.map((c) => c.clinic as TurkeyClinicKey);
  const [data, leadClinic] = await Promise.all([Promise.all(keys.map((k) => fetchTurkeyClinic(k))), fetchTurkeyHubLeadClinic()]);
  const items = h.cards.map((card, i) => {
    const min = minPriceUsd(data[i].programs);
    return {
      label: card.title,
      href: turkeyPath(lang, card.clinic as TurkeyClinicKey),
      // Ціна на рядку – лише коли вона є в базі (ui-kit §6.13а); «от/від» – зі словника мови.
      line: min === null ? null : fillLabel(L.fromPrice, { price: formatPrice(min, currency) }),
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: h.h2,
    itemListElement: h.cards.map((card, i) => {
      const min = minPriceUsd(data[i].programs);
      return {
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'MedicalClinic',
          name: data[i].clinic?.name ?? card.title,
          url: `${url}/${card.clinic}`,
          ...(min === null ? {} : { makesOffer: { '@type': 'AggregateOffer', priceCurrency: currency, lowPrice: min } }),
        },
      };
    }),
  };

  return (
    <div lang={lang}>
      <Header city={null} tone="dark" lang={lang} />
      <main className="text-[#0b1a24]">
        <JsonLd data={jsonLd} />
        <Hero
          tone="dark"
          breadcrumbs={<Breadcrumbs items={[{ label: h.crumbs[0], href: L.homeHref }, { label: heading.breadcrumb ?? h.crumbs[1] }]} />}
          h1Size="clamp(30px, 5vw, 56px)"
          h1={heading.h1}
          lead={h.sub}
          reassurance={L.disclaimer ? <Disclaimer text={L.disclaimer} /> : undefined}
        />

        <Section tone="white" width="read" id="kliniki">
          <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{h.h2}</h2>
          <LinkRows items={items} />
        </Section>

        <Section tone="muted" width="read" id="kak-prohodit">
          <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{h.steps.title}</h2>
          <StageScale
            items={h.steps.steps.map((s) => [
              s.num,
              <span key={s.num}>
                <span className="font-semibold">{s.name}.</span> {s.text}
              </span>,
            ])}
          />
        </Section>

        {/* Блок довіри з abroad (хвиля B, розділ 3, п. 3а): 3 пункти, без заголовка. */}
        <Section tone="white" width="read" id="doverie">
          <CheckList items={[...h.trust]} />
        </Section>

        <Section tone="white" width="read" id="forma">
          <h2 className="text-[24px] lg:text-[28px] font-bold text-ink leading-tight">{h.formTitle}</h2>
          <div className="mt-5 max-w-sm">
            <BookCta sourceCta="turkey_hub_form" label={L.bookCtaLabel} />
          </div>
        </Section>
      </main>
      <SiteFooter city={null} lang={lang} />
      {/* Форма консультації без вибору програми. Заявки з хабу – на клініку dmu-turkey (група DMU, рішення Ігоря 17.11.2026);
          у списку клінік хабу її немає. Немає запису в clinics – як раніше, без клініки. */}
      <BookingFlow
        programs={[]}
        branches={[]}
        clinicId={leadClinic?.id ?? ''}
        clinicSlug={leadClinic?.slug ?? ''}
        city={TURKEY_CITY}
        labels={L.bookingLabels}
        currency={currency}
        policyHref={L.policyHref}
      />
    </div>
  );
}
