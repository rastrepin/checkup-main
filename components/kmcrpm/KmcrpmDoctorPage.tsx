// Сторінка лікаря КМЦРПМ (Київ) на адресі картки Tilda. Блоки каркаса ті самі, що в DoctorConsultantPage;
// відмінність – кнопка «Записатися» відкриває телефони реєстратури (RegistryPhones), форми заявки немає.
// Назви розділів – як у картці Tilda. Тексти – content/kmcrpm/{slug}.md.

import Header from '@/components/frame/Header';
import Section from '@/components/frame/Section';
import CtaBanner from '@/components/frame/CtaBanner';
import SiteFooter from '@/components/frame/SiteFooter';
import { CheckList } from '@/components/frame/TextBlocks';
import InPageNav from '@/components/shared/InPageNav';
import DoctorHero from '@/components/doctor/DoctorHero';
import DoctorStickyCta from '@/components/doctor/DoctorStickyCta';
import ConsultationPrice from '@/components/doctor/ConsultationPrice';
import { DoctorBookCta } from '@/components/doctor/DoctorBookingFlow';
import { DOCTOR_UI } from '@/lib/doctors/ui';
import { SITE_URL } from '@/lib/seo/approved-routes';
import type { KmcrpmBlock, KmcrpmDoctor } from '@/lib/kmcrpm/content';
import RegistryPhones from './RegistryPhones';

const CLINIC = {
  name: 'КНП «Київський міський центр репродуктивної та перинатальної медицини» («4-й пологовий»)',
  street: 'проспект Володимира Івасюка, буд. 16',
  listPath: '/ukr/kmcrpm/likari',
};
const UPDATED = '22.12.2026';
const SECTION_ID: Record<string, string> = {
  'Про лікаря': 'pro-likaria',
  'Рекомендовані звернення': 'zvernennia',
  Кваліфікація: 'kvalifikatsiia',
  'Напрямки роботи': 'napriamky',
};
const WHERE_ID = 'adresa';
const CTA_ID = 'zapys';

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-bold text-ink [text-wrap:balance]" style={{ fontSize: 'clamp(24px, 3vw, 32px)', lineHeight: 1.2 }}>
      {children}
    </h2>
  );
}

function Block({ b }: { b: KmcrpmBlock }) {
  if (b.type === 'h3') return <h3 className="mt-6 text-[19px] font-bold text-ink leading-snug">{b.text}</h3>;
  if (b.type === 'p') return <p className="mt-4 text-text-secondary leading-relaxed">{b.text}</p>;
  return (
    <ul className="mt-3 space-y-2 list-disc pl-6 text-text-secondary leading-relaxed marker:text-link">
      {b.items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

export default function KmcrpmDoctorPage({ doc }: { doc: KmcrpmDoctor }) {
  const url = `${SITE_URL}${doc.path}`;
  const { disclaimer } = DOCTOR_UI.uk;
  // Без номерів реєстратури (лікарі акушерського відділення) – сторінка без кнопок запису.
  const canBook = doc.booking.length > 0;
  let n = 0;
  const tone = (): 'white' | 'muted' => (n++ % 2 === 0 ? 'white' : 'muted');
  const nav = [
    ...doc.sections.map((s) => ({ id: SECTION_ID[s.title], label: s.title })),
    { id: WHERE_ID, label: doc.price ? 'Адреса і ціна' : 'Адреса' },
  ];

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': `${url}#webpage`,
      url,
      name: doc.title,
      description: doc.description,
      inLanguage: 'uk',
      mainEntity: { '@id': `${url}#physician` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Physician',
      '@id': `${url}#physician`,
      name: doc.h1,
      url,
      image: `${SITE_URL}${doc.photo.src}`,
      description: doc.description,
      location: {
        '@type': 'MedicalClinic',
        name: CLINIC.name,
        address: { '@type': 'PostalAddress', streetAddress: CLINIC.street, addressLocality: 'Київ', addressCountry: 'UA' },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'check-up.in.ua', item: `${SITE_URL}/ukr` },
        { '@type': 'ListItem', position: 2, name: 'Лікарі КМЦРПМ', item: `${SITE_URL}${CLINIC.listPath}` },
        { '@type': 'ListItem', position: 3, name: doc.h1, item: url },
      ],
    },
  ];

  return (
    <>
      <Header city={null} tone="light" />
      <main lang="uk" className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* Перелік лікарів ще на Tilda, тому посилання – звичайні <a> з повним завантаженням. */}
        <DoctorHero
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr">check-up.in.ua</a>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <a href={CLINIC.listPath}>Лікарі КМЦРПМ</a>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <span aria-current="page">{doc.h1}</span>
            </nav>
          }
          h1={doc.h1}
          subtitle={doc.specialty}
          experience={doc.experience}
          lead={doc.lead ? <p>{doc.lead}</p> : undefined}
          leadChars={doc.lead?.length}
          cta={canBook ? <DoctorBookCta sourceCta="doctor_hero" label="Записатися" className="w-full lg:w-auto" /> : null}
          reassurance={canBook ? 'Реєстратура КМЦРПМ працює з 8:00 до 15:00' : doc.department}
          disclaimer={disclaimer}
          photo={doc.photo}
        />

        <div id="zmist" className="scroll-mt-0">
          <InPageNav items={nav} />
        </div>

        {doc.sections.map((s) => (
          <Section key={s.title} tone={tone()} id={SECTION_ID[s.title]} width="read">
            <H2>{s.title}</H2>
            {s.title === 'Рекомендовані звернення'
              ? s.blocks.map((b, i) => (b.type === 'ul' ? <CheckList key={i} items={b.items} /> : <Block key={i} b={b} />))
              : s.blocks.map((b, i) => <Block key={i} b={b} />)}
          </Section>
        ))}

        <Section tone={tone()} id={WHERE_ID} width="read">
          <H2>{doc.price ? 'Адреса і ціна' : 'Адреса'}</H2>
          <p className="mt-4 font-semibold text-ink leading-snug">{CLINIC.name}</p>
          <p className="mt-1 text-text-secondary">Київ, {CLINIC.street}</p>
          {doc.department && <p className="mt-1 text-text-secondary">{doc.department}</p>}
          {doc.price && (
            <div className="mt-[var(--space-heading)]">
              <ConsultationPrice rows={[{ format: doc.price.label, price: doc.price.value }]} />
            </div>
          )}
          <p className="mt-5">
            <a href={CLINIC.listPath} className="text-link underline underline-offset-[3px]">Усі лікарі КМЦРПМ</a>
          </p>
        </Section>

        {canBook && (
          <CtaBanner
            id={CTA_ID}
            tone={tone()}
            h2="Записатися до лікаря"
            text={<p>Запис веде реєстратура КМЦРПМ за телефоном, з 8:00 до 15:00.</p>}
            cta={<DoctorBookCta sourceCta="doctor_cta_banner" label="Записатися" className="w-full sm:w-auto" />}
            caption={doc.bookingNote}
          />
        )}

        <Section tone={tone()} width="read">
          <div className="space-y-2 text-text-secondary">
            <p className="text-[15px]">Автор: Ігор Растрепін, засновник check-up.in.ua</p>
            <p className="text-[13px]">Оновлено: {UPDATED}</p>
            <p className="text-sm">{disclaimer}.</p>
          </div>
        </Section>
      </main>
      <SiteFooter city={null} stickyPad={canBook} />
      {canBook && <DoctorStickyCta revealAfterId="hero" hideWhenVisibleId={CTA_ID} navId="zmist" />}
      {canBook && <RegistryPhones doctorName={doc.h1} services={doc.booking} note={doc.bookingNote} />}
    </>
  );
}
