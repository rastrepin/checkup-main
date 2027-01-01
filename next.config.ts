import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Погоджені сторінки Next.js (Р42). Читається напряму з JSON, бо
// next.config.ts виконується поза бандлером застосунку.
const APPROVED: string[] = JSON.parse(
  readFileSync(join(process.cwd(), "lib/seo/approved-routes.json"), "utf8"),
);
const isApproved = (path: string) => APPROVED.includes(path.replace(/\/+$/, "") || "/");

// 301 хвилі 1 міграції міст (SEO-MIGRATION v2.4 §3–4): дані – lib/seo/redirects-wave1.json, логіка збігу – та сама,
// що в lib/seo/redirects-wave1.ts (sitemap-фільтр). Правило активне лише коли ціль погоджена (approved-routes.json).
type Wave1Redirect = { source: string; destination: string; match: "path-and-children" | "path" | "tproduct-id" };
const WAVE1: Wave1Redirect[] = JSON.parse(
  readFileSync(join(process.cwd(), "lib/seo/redirects-wave1.json"), "utf8"),
);

function wave1Rules() {
  return WAVE1.filter((r) => isApproved(r.destination)).flatMap((r) => {
    if (r.match === "tproduct-id") {
      // Картка товару Tilda: «<каталог>/tproduct/<id>-<uid>[-<слаг>]» – збіг за id, слаг Tilda може змінюватися.
      const i = r.source.lastIndexOf("/");
      const dir = r.source.slice(0, i);
      const id = r.source.slice(i + 1).match(/^\d+-\d+/)?.[0] ?? r.source.slice(i + 1);
      return [{ source: `${dir}/:p(${id}(?:-.*)?)`, destination: r.destination, permanent: true }];
    }
    if (r.match === "path") return [{ source: r.source, destination: r.destination, permanent: true }];
    // Тематична сторінка разом із товарами під нею (SEO-MIGRATION §3).
    return [
      { source: r.source, destination: r.destination, permanent: true },
      { source: `${r.source}/:path*`, destination: r.destination, permanent: true },
    ];
  });
}

// Вимкнені правила (хвиля 1, 01.11.2026). Поки /ukr/kharkiv не був погоджений, вони не діяли; з погодженням хабу
// Харкова вони б увімкнулися і суперечили SEO-MIGRATION v2.4 §3: сторінки клінік і лікарів, тематичні сторінки з
// трафіком (колоноскопія, дитячий чекап – на них веде блок «Інші послуги» хабу) і RU-сторінки не чіпаємо; посилання
// «Сторінка клініки →» (/ukr/onclinic-kharkiv) інакше вело б назад на хаб. Перевірка зору Харкова – тепер у
// redirects-wave1.json. Повернути – лише рішенням власника, з ціллю – субдоменом клініки.
//
// const LEGACY_DISABLED = [
    //  // === Пріоритет 1: сторінки з трафіком ===

    //  // /onclinic/kharkov (257 кліків) → тимчасово на /ukr/kharkiv
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/onclinic/kharkov', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/onclinic/kharkov/:path*', destination: '/ukr/kharkiv', permanent: true },

    //  // /ukr/onclinic-kharkiv → тимчасово на /ukr/kharkiv
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/ukr/onclinic-kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/ukr/onclinic-kharkiv/:path*', destination: '/ukr/kharkiv', permanent: true },

    //  // /blog/medcenter-doctor-kharkov (205 кліків)
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/blog/medcenter-doctor-kharkov', destination: '/ukr/kharkiv', permanent: true },

    //  // /doctor-kharkov (55 кліків)
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/doctor-kharkov', destination: '/ukr/kharkiv', permanent: true },

    //  { source: '/ukr/child-checkup/kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  // === Пріоритет 2: лікарі → тимчасово на /ukr/kharkiv ===
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/ukr/doctors/kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/ukr/doctors/kharkiv/:path*', destination: '/ukr/kharkiv', permanent: true },

    //  // === Пріоритет 3: решта onclinic paths ===
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/onclinic-kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/onclinic-kharkiv/:path*', destination: '/ukr/kharkiv', permanent: true },

    //  // Перевірка зору → тимчасово на /ukr/kharkiv
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/ukr/perevirka-zoru/kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/ukr/perevirka-zoru/kharkiv/:path*', destination: '/ukr/kharkiv', permanent: true },

    //  // Колоноскопія → тимчасово на /ukr/kharkiv
    //  // TODO: change to onclinic.check-up.in.ua/kharkiv when subdomain is ready
    //  { source: '/ukr/kolonoskopiya/kharkiv', destination: '/ukr/kharkiv', permanent: true },
    //  { source: '/ukr/kolonoskopiya/kharkiv/:path*', destination: '/ukr/kharkiv', permanent: true },
// ];

// Хвиля B: 301 з abroad.check-up.in.ua на check-up.in.ua/turkey* (TURKEY-MIGRATION v0.7, розділ 1 і розділ 7, PR 3).
// Лише для запитів з Host = abroad.check-up.in.ua: інші хости (check-up.in.ua, піддомени, прев'ю) правила не бачать.
// Цілі – абсолютні https://check-up.in.ua/..., статус 301 (permanent: true дав би 308). Правила не залежать від
// approved-routes.json: усі цілі вже погоджені. Порядок важливий: конкретні – раніше, `/:path*` (усе інше, включно з
// `/`, /ru/thanks/, /page53016105.html, /robots.txt, /sitemap.xml) – останнім. Домен у Vercel і DNS – окремо (Ігор).
const ABROAD_HOST = 'abroad.check-up.in.ua';
const ABROAD_TARGET = 'https://check-up.in.ua';

function abroadRules() {
  const has = [{ type: 'host' as const, value: ABROAD_HOST }];
  const to = (path: string) => ({ destination: `${ABROAD_TARGET}${path}`, has, statusCode: 301 as const });
  const clinic = (slug: string, target: string) => [
    { source: `/ru/clinic/${slug}`, ...to(target) },
    { source: `/ru/clinic/${slug}/tproduct/:path*`, ...to(target) },
  ];
  return [
    ...clinic('livhospital', '/turkey/livhospital'),
    ...clinic('anadolumedicalcenter', '/turkey/anadolu'),
    { source: '/:path*', ...to('/turkey') },
  ];
}

// 301 застарілих карток Tilda на сторінку клініки на Tilda (TILDA-STALE-CLINICS-RULE, рішення Ігоря 11.12.2026):
// лікар більше не працює в клініці, картку приховано в каталозі Tilda. Редирект Tilda для /tproduct/ не діє,
// тому правило тут. Ціль – сторінка Tilda (200), не Next.js, тож без умови approved-routes. Збіг – за id картки.
type StaleTildaRedirect = { source: string; destination: string };
const STALE_TILDA: StaleTildaRedirect[] = JSON.parse(
  readFileSync(join(process.cwd(), "lib/seo/redirects-stale-tilda.json"), "utf8"),
);

function staleTildaRules() {
  return STALE_TILDA.map((r) => {
    const i = r.source.lastIndexOf("/");
    const dir = r.source.slice(0, i);
    const id = r.source.slice(i + 1).match(/^\d+-\d+/)?.[0] ?? r.source.slice(i + 1);
    return { source: `${dir}/:p(${id}(?:-.*)?)`, destination: r.destination, permanent: true };
  });
}

// 301 карток лікарів Tilda на сторінки лікарів піддоменів клінік: дані – lib/seo/redirects-subdomain.json
// (збіг для sitemap – lib/seo/redirects-subdomain.ts). Ціль – абсолютна адреса піддомену, статус 301.
type SubdomainRedirect = { uid?: string; source?: string; destination: string };
const SUBDOMAIN: SubdomainRedirect[] = JSON.parse(
  readFileSync(join(process.cwd(), "lib/seo/redirects-subdomain.json"), "utf8"),
);

function subdomainRules() {
  return SUBDOMAIN.map((r) => ({
    // Сторінка Tilda (source) – точна адреса; картка – за uid товару.
    source: r.source ?? `/:prefix*/tproduct/:p(\\d+-${r.uid}(?:-.*)?)`,
    destination: r.destination,
    statusCode: 301 as const,
  }));
}

const nextConfig: NextConfig = {
  // Фото простору Файної Клініки з її сайту (рішення Ігоря 12.12, «2А»): оптимізує next/image на нашому домені.
  images: {
    remotePatterns: [new URL('https://back.fajna.clinic/wp-content/uploads/**')],
  },
  // Необов'язкові блоки сторінок міста читаються з content/ під час рендеру (lib/content/city-md.ts);
  // при ревалідації (ISR) файли мають бути в серверній збірці.
  outputFileTracingIncludes: {
    '/ukr': ['./content/home/*.md', './content/city-template/*.md'],
    '/ukr/*': ['./content/kharkiv/*.md', './content/city-template/*.md'],
    // Сторінки лікарів читають content/doctors/{slug}.md (lib/doctors/content.ts).
    '/ukr/doctors/*': ['./content/doctors/*.md'],
    '/ukr/fajna-clinic': ['./content/clinics/*'],
    '/ukr/dubrovskyi': ['./content/clinics/*'],
    '/ukr/impulsemedical': ['./content/clinics/*'],
    '/ukr/healthyandhappy': ['./content/clinics/*'],
    '/ukr/klinika-dobrogo-doktora': ['./content/clinics/*'],
    '/ukr/outre-clinic': ['./content/clinics/*'],
    '/ukr/reproduktyvna-klinika-lita': ['./content/clinics/*'],
    '/ukr/avz-clinic': ['./content/clinics/*'],
    '/ukr/adonis': ['./content/clinics/*'],
    '/ukr/lancet-clinic': ['./content/clinics/*'],
    '/ukr/viva-clinic': ['./content/clinics/*'],
    '/ukr/top-clinic-denis': ['./content/clinics/*'],
    '/ukr/lviv-medical-center': ['./content/clinics/*'],
    '/ukr/1simeinyi': ['./content/clinics/*'],
    '/ukr/medicalcenterup': ['./content/clinics/*'],
    '/ukr/experthospital': ['./content/clinics/*'],
    // Лайт-сторінки клінік Харкова за старими адресами Tilda (34Б, 01.01.2027).
    '/klinika-rishon': ['./content/clinics/*'],
    '/doctor-kharkov': ['./content/clinics/*'],
    '/female-checkup/doctor-kharkov': ['./content/clinics/*'],
    '/male-checkup/doctor-kharkov': ['./content/clinics/*'],
    '/ukr/medok': ['./content/clinics/*'],
    // RU-версії Києва (/kiev, /female-checkup/kiev, /male-checkup/kiev), Харкова (…/kharkov), Черкас, Кропивницького, Чернігова – content/city-template/*.ru.md.
    '/kiev': ['./content/city-template/*.md'],
    '/kharkov': ['./content/city-template/*.md'],
    '/cherkassy': ['./content/city-template/*.md'],
    '/kropivnickij': ['./content/city-template/*.md'],
    '/chernigov': ['./content/city-template/*.md'],
    '/female-checkup/*': ['./content/city-template/*.md'],
    '/male-checkup/*': ['./content/city-template/*.md'],
    // RU вікові сторінки Харкова (/{female,male}-checkup/{вік}/kharkov) – ключі 4p_plan і 6c_clinic_zone.
    '/female-checkup/*/kharkov': ['./content/kharkiv/*.md', './content/city-template/*.md'],
    '/male-checkup/*/kharkov': ['./content/kharkiv/*.md', './content/city-template/*.md'],
  },
  // Проксі на Tilda під час міграції живе в middleware.ts (allow-list
  // lib/seo/approved-routes.json, рішення Р42). Fallback rewrites тут свідомо
  // немає: він віддавав би з Next.js будь-яку сторінку, що є в репо,
  // включно з чернетками.
  // Редиректи вмикаються лише коли їхня ціль – погоджена сторінка Next.js.
  // Поки ціль не погоджена, джерело (жива сторінка Tilda) віддається з Tilda
  // без змін – за правилом "усе, чого нема в переліку, відкриває Tilda".
  // Виняток – корінь: Tilda сама віддає / як 301 → /ukr (production,
  // перевірено 06.09.2026), Next.js повторює це, щоб прев'ю не стрибало
  // на production-домен.
  // Фото лікарів: нова версія = нове ім'я файлу (-v2), тож кеш на рік без перевірки (SEO-AUDIT п. 9).
  async headers() {
    return [
      {
        source: '/assets/doctors/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  async redirects() {
    const rules = [
      { source: '/', destination: '/ukr', permanent: true },
      // Російськомовна політика Tilda → єдина політика на Next.js (23.12.2026).
      { source: '/policy', destination: '/ukr/policy', statusCode: 301 as const },

      // Правила «тематичні RU-сторінки Харкова → /kharkov» (спорт, дитячий, beauty, корпоративний, клініки, COVID,
      // планування вагітності) прибрано 22.12: вони увімкнулися б разом із /kharkov, а ці сторінки лишаються на Tilda
      // до свого рішення (задача ru-чекапів Харкова). Їхні 301 – у lib/seo/redirects-wave1.json.
    ];
    return [
      // abroad першим: інакше `/` спіймало б правило '/' → '/ukr' (воно без умови на хост).
      ...abroadRules(),
      ...rules.filter((r) => r.destination === '/ukr' || isApproved(r.destination)),
      ...wave1Rules(),
      ...subdomainRules(),
      ...staleTildaRules(),
    ];
  },
};

export default nextConfig;
