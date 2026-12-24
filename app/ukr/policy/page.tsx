import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Header from '@/components/frame/Header';
import Hero from '@/components/frame/Hero';
import Section from '@/components/frame/Section';
import SiteFooter from '@/components/frame/SiteFooter';
import { LEGAL_OWNER } from '@/lib/config/legal-owner';
import { SITE_URL } from '@/lib/seo/approved-routes';

// Політика конфіденційності /ukr/policy – замінює сторінку Tilda; /policy веде сюди 301 (next.config.ts).
// Текст – дослівно з документа «Коротка політика конфіденційності check-up.in.ua» (23.12.2026,
// https://claude.ai/artifact/VoAavuyeBAHvwCoemmamcm). Змінюється лише разом із ним.
// Назва й пошта володільця – lib/config/legal-owner.ts.
// Як і на Tilda, адреса закрита в robots.txt (tilda-robots-disallow.ts), тому в sitemap її немає.

/** Дата версії – день публікації. */
const VERSION = { iso: '2026-12-23', text: '23.12.2026' };

const PATH = '/ukr/policy';
const TITLE = 'Політика конфіденційності – check-up.in.ua';
const SCOPE = 'Ця політика діє для check-up.in.ua, його українських піддоменів і bondaruk.com.ua.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: SCOPE,
  alternates: { canonical: SITE_URL + PATH },
  openGraph: { title: TITLE, description: SCOPE, url: SITE_URL + PATH, locale: 'uk_UA', type: 'website' },
};

const Mail = () => (
  <a href={`mailto:${LEGAL_OWNER.privacyEmail}`} className="text-link underline underline-offset-[3px] whitespace-nowrap">
    {LEGAL_OWNER.privacyEmail}
  </a>
);

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-display font-bold text-ink text-[22px] lg:text-[26px] leading-[1.25] mb-3">{title}</h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

const LIST = 'list-disc pl-5 space-y-1.5 marker:text-link';

export default function PolicyPage() {
  return (
    <div className="bg-white min-h-screen">
      <Header city={null} tone="light" />
      <main>
        <Hero tone="light" h1="Політика конфіденційності" h1Size="clamp(30px, 4.4vw, 52px)" lead={SCOPE} />
        <Section width="read">
          <div className="space-y-9 text-[16px] leading-relaxed text-text-secondary">
            <Part title="Хто відповідає за дані">
              <p>Володілець персональних даних – {LEGAL_OWNER.name}. Пошта: <Mail />.</p>
            </Part>

            <Part title="Які дані ми отримуємо">
              <ul className={LIST}>
                <li>Те, що ви вказуєте у формі: ім&apos;я, телефон, спосіб зв&apos;язку, нікнейм у Telegram, дату народження, місто, клініку, лікаря або послугу, бажаний день, наявність направлення, коментар, відповіді опитувальника.</li>
                <li>Технічні дані: сторінку, тип браузера, рекламну мітку, а також закодовані IP-адресу й телефон для захисту від спаму.</li>
              </ul>
              <p>Вибір послуги, коментар або відповіді опитувальника можуть стосуватися вашого здоров&apos;я. Ми обробляємо їх за вашою згодою, яку ви даєте у формі.</p>
            </Part>

            <Part title="Навіщо нам дані">
              <p>Щоб передати заявку клініці або лікарю, допомогти із записом, відповісти вам, провести розрахунки з клінікою і проаналізувати звернення, щоб поліпшувати сервіс.</p>
            </Part>

            <Part title="Хто отримує дані">
              <ul className={LIST}>
                <li>Клініка або лікар, яких ви обрали. Далі вони самі відповідають за ці дані.</li>
                <li>Технічні сервіси, через які працюють сайт, база заявок, пошта, повідомлення, облік і аналіз звернень, зокрема сервіси штучного інтелекту. Частина з них працює за межами України.</li>
              </ul>
            </Part>

            <Part title="Скільки ми зберігаємо дані">
              <p>Доки вони потрібні для вашої заявки, розрахунків із клінікою та обліку. Ви можете попросити видалити їх раніше.</p>
            </Part>

            <Part title="Статистика і cookie">
              <p>Ми користуємося сервісами статистики й реклами, які можуть зберігати cookie і записувати дії на сторінці. Cookie можна вимкнути в налаштуваннях браузера.</p>
            </Part>

            <Part title="Ваші права">
              <p>Ви можете дізнатися, які ваші дані ми маємо, виправити їх, відкликати згоду або попросити видалити дані. Напишіть на <Mail />, ми відповімо протягом 30 календарних днів. Усі ваші права перелічено у статті 8 Закону України «Про захист персональних даних».</p>
              <p>Нова версія політики з&apos;являється на цій сторінці.</p>
            </Part>

            <p className="text-[14px] text-gray-500">Версія від <time dateTime={VERSION.iso}>{VERSION.text}</time></p>
          </div>
        </Section>
      </main>
      <SiteFooter city={null} />
    </div>
  );
}
