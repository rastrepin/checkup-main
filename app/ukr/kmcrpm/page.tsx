import Image from 'next/image';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import Accordion from '@/components/frame/Accordion';
import SiteFooter from '@/components/frame/SiteFooter';
import { InfoCard, Lead } from '@/components/frame/TextBlocks';
import { ClinicInfoGrid, ClinicParagraphs, ClinicQuote, ClinicSectionHeading } from '@/components/clinic/ClinicText';
import ClinicFounder from '@/components/clinic/ClinicFounder';
import { DoctorBookCta } from '@/components/doctor/DoctorBookingFlow';
import { KmcrpmBookingBanner, KmcrpmBookingLayer } from '@/components/kmcrpm/KmcrpmBooking';
import { BUILDING_PHOTO, kmcrpmPageMetadata, readKmcrpmPage, splitPair } from '@/lib/kmcrpm/pages';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Сторінка закладу КМЦРПМ («4-й пологовий», Київ) на адресі сторінки Tilda. Тексти і порядок розділів – content/clinics/kmcrpm.md.

const page = readKmcrpmPage('kmcrpm');
const S = page.sections;
const LIST = '/ukr/kmcrpm/likari';
const url = `${SITE_URL}${page.front.path}`;
const LEADER_PHOTO: Record<string, { src: string; w: number; h: number }> = {
  'Голікова Оксана Сергіївна': { src: '/assets/clinics/kmcrpm/holikova-oksana.webp', w: 347, h: 347 },
  'Воробей Людмила Ігнатівна': { src: '/assets/doctors/kmcrpm/vorobei-lyudmila-gnatvna.webp', w: 400, h: 400 },
};

export const metadata = kmcrpmPageMetadata(page);

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Hospital',
      '@id': `${url}#clinic`,
      name: page.front.h1,
      alternateName: ['КНП "КМЦРПМ"', 'Київський міський пологовий будинок №4'],
      url,
      description: page.front.description,
      image: `${SITE_URL}${BUILDING_PHOTO.src}`,
      foundingDate: '1934',
      address: { '@type': 'PostalAddress', streetAddress: 'проспект Володимира Івасюка, 16', addressLocality: 'Київ', addressCountry: 'UA' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Check-up в Києві', item: `${SITE_URL}/ukr/kiev` },
        { '@type': 'ListItem', position: 2, name: page.front.h1, item: url },
      ],
    },
  ],
};

function Numbers({ rows }: { rows: string[] }) {
  return (
    <dl className="mt-[var(--space-block)] grid grid-cols-2 lg:grid-cols-4 gap-[var(--space-grid)]">
      {rows.map(splitPair).map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="mt-1 text-[15px] text-text-secondary leading-snug">{label}</dt>
          <dd className="text-[28px] lg:text-[34px] font-bold text-ink leading-tight">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc pl-5 space-y-1 text-[15px] text-text-secondary leading-relaxed">
      {items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

export default function Page() {
  const areas = [S.area_maternity, S.area_women, S.area_surgery, S.area_reproduction];
  return (
    <>
      <Header city="kiev" tone="light" />
      <main lang="uk" className="text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Hero
          tone="light"
          h1Size="clamp(28px, 4vw, 48px)"
          breadcrumbs={
            <nav aria-label="Breadcrumb">
              <a href="/ukr/kiev">Check-up в Києві</a>
              <span className="mx-1.5" aria-hidden="true">›</span>
              <span aria-current="page">{page.front.h1}</span>
            </nav>
          }
          h1={page.front.h1}
          lead={<p>{page.front.subtitle}</p>}
          cta={
            <>
              <DoctorBookCta sourceCta="doctor_hero" label="Записатися" className="w-full lg:w-auto" />
              <a href={LIST} className="text-link underline underline-offset-[3px]">Усі лікарі КМЦРПМ</a>
            </>
          }
          reassurance="Реєстратура КМЦРПМ працює з 8:00 до 15:00"
          aside={
            <Image
              src={BUILDING_PHOTO.src}
              alt={BUILDING_PHOTO.alt}
              width={BUILDING_PHOTO.width}
              height={BUILDING_PHOTO.height}
              priority
              sizes="(min-width: 1024px) 520px, 100vw"
              className="w-full h-auto rounded-[var(--radius-lg)]"
            />
          }
        />

        <Section tone="white" id="pro-tsentr">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.about.title}</ClinicSectionHeading>
            <Lead>{S.about.paragraphs[0]}</Lead>
          </div>
          <ClinicInfoGrid items={S.about.groups} />
          <div className="mt-[var(--space-block)] max-w-[720px]">
            <ClinicQuote text={S.quote.paragraphs[0]} author={S.quote.title} />
          </div>
        </Section>

        <Section tone="muted" id="perevahy">
          <ClinicSectionHeading>{S.why.title}</ClinicSectionHeading>
          <ClinicInfoGrid items={S.why.groups} />
        </Section>

        <Section tone="white" width="read" id="napriamky">
          <ClinicSectionHeading>{S.areas.title}</ClinicSectionHeading>
          <div className="mt-[var(--space-heading)] border-b border-section-border">
            {areas.map((a) => (
              <Accordion key={a.title} as="h3" summary={a.title}>
                {a.groups.map((g) => (
                  <div key={g.title} className="mt-5 first:mt-1">
                    <h4 className="text-[16px] font-semibold text-ink leading-snug">{g.title}</h4>
                    <Bullets items={g.list} />
                  </div>
                ))}
              </Accordion>
            ))}
          </div>
        </Section>

        <Section tone="muted" width="read" id="derzhavna-prohrama">
          <ClinicSectionHeading>{S.state.title}</ClinicSectionHeading>
          <ClinicParagraphs items={S.state.paragraphs} />
          <h3 className="mt-6 text-[19px] font-bold text-ink leading-snug">{S.state.groups[0].title}</h3>
          <Bullets items={S.state.groups[0].list} />
        </Section>

        <Section tone="white" width="read" id="kerivnytstvo">
          <ClinicSectionHeading>{S.lead.title}</ClinicSectionHeading>
          {S.lead.groups.map((p) => (
            <ClinicFounder key={p.title} name={p.title} role={p.paragraphs[0]} photo={LEADER_PHOTO[p.title]} paragraphs={p.paragraphs.slice(1)} />
          ))}
        </Section>

        <Section tone="muted" id="komanda">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.team.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.team.paragraphs} />
          </div>
          <Numbers rows={S.team.list} />
          <div className="mt-[var(--space-block)] max-w-[720px]">
            <ClinicParagraphs items={S.team.after} />
          </div>
        </Section>

        <Section tone="white" id="likari">
          <div className="max-w-[720px]">
            <ClinicSectionHeading>{S.doctors.title}</ClinicSectionHeading>
            <ClinicParagraphs items={S.doctors.paragraphs} />
            <p className="mt-4">
              <a href={LIST} className="font-semibold text-link underline underline-offset-[3px]">Познайомтеся з усіма спеціалістами центру →</a>
            </p>
          </div>
          <div className="mt-[var(--space-block)] grid gap-[var(--space-grid)] md:grid-cols-2">
            {S.doctors.groups.map((g) => {
              const [anchor, label] = splitPair(g.list[0]);
              return (
                <InfoCard key={g.title} title={g.title}>
                  <p className="text-[15px] text-text-secondary leading-relaxed">{g.paragraphs[0]}</p>
                  <p className="mt-3">
                    <a href={`${LIST}${anchor}`} className="text-[15px] font-semibold text-link underline underline-offset-[3px]">{label}</a>
                  </p>
                </InfoCard>
              );
            })}
          </div>
        </Section>

        <Section tone="muted" id="tsyfry">
          <ClinicSectionHeading>{S.numbers.title}</ClinicSectionHeading>
          <Numbers rows={S.numbers.list} />
        </Section>

        <Section tone="white" width="read" id="adresa">
          <ClinicSectionHeading>{S.address.title}</ClinicSectionHeading>
          <p className="mt-4 text-ink leading-relaxed">
            <span className="font-semibold">Адреса:</span> {S.address.paragraphs[0]}
          </p>
          {S.address.groups.map((g) => (
            <div key={g.title} className="mt-6">
              <h3 className="text-[17px] font-bold text-ink leading-snug">{g.title}</h3>
              {g.paragraphs.map((p) => (
                <p key={p} className="mt-2 text-[15px] text-text-secondary leading-relaxed">{p}</p>
              ))}
              {g.list.length > 0 && <Bullets items={g.list} />}
            </div>
          ))}
        </Section>

        <KmcrpmBookingBanner tone="muted" />
      </main>
      <SiteFooter city="kiev" stickyPad />
      <KmcrpmBookingLayer />
    </>
  );
}
