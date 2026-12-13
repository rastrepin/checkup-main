-- «Мій план»: трактування аналізів і консультації вузьких спеціалістів (DATABASE.md §6.9).
-- Підстави: рішення Ігоря 13.12.2026 – RULE-therapist-2026-12-13 v0.2 (задача 2 Нормативу),
--           RULE-specialist-consult-2026-12-13 v0.2 (1А 2А 3А).
-- Запуск у базі – лише після «так» Ігоря на PR. Агенти міграцію без «так» не запускають.
-- На сайті після запуску нічого не змінюється: код нові поля і таблицю ще не читає,
-- нові обстеження мають offer_as_extra = false і порожній min_age (у «Додати дослідження» не потрапляють),
-- рядки specialty_visit_exams без reviewed_at публічно не читаються.

begin;

-- 1. examinations.needs_interpretation – аналіз крові або сечі, результат якого пояснює терапевт.
--    Жіночий план: рядок терапевта є, лише коли в плані є хоч одне обстеження з true.
alter table public.examinations
  add column if not exists needs_interpretation boolean not null default false;

update public.examinations
set needs_interpretation = true
where slug in (
  'lipidohrama', 'analiz-na-tsukor', 'zak-z-leikoformuloiu', 'pechinkovi-proby', 'nyrkovi-proby',
  'ekspres-test-infektsii', 'psa',
  'analiz-na-kholesteryn', 'hepatyt-b', 'hepatyt-c', 'syfilis'   -- неактивні, позначка на майбутнє
);

-- 2. clinic_services.specialty – спеціальність консультації (код як doctors.specialty, consultation_prices.specialty).
--    Лише для service_type = 'consultation'. Конкретний лікар не прив'язується (рішення 1А).
alter table public.clinic_services
  add column if not exists specialty text;

alter table public.clinic_services drop constraint if exists clinic_services_specialty_check;
alter table public.clinic_services
  add constraint clinic_services_specialty_check
  check (specialty is null or (service_type = 'consultation' and specialty ~ '^[a-z_]+$'));

create index if not exists clinic_services_specialty_idx
  on public.clinic_services (clinic_id, specialty) where specialty is not null;

-- 2а. Наявні 31 консультація – спеціальність за назвою послуги (порядок умов важливий: «сімейний» раніше за «терапевт»).
update public.clinic_services
set specialty = case
  when name_ua ilike '%сімейн%'          then 'family_medicine'
  when name_ua ilike '%гінеколог%' or name_ua ilike '%гинеколог%' then 'gynecology'
  when name_ua ilike '%терапевт%'        then 'therapy'
  when name_ua ilike '%офтальмолог%'     then 'ophthalmology'
  when name_ua ilike '%гастроентеролог%' then 'gastroenterology'
  when name_ua ilike '%невропатолог%' or name_ua ilike '%невролог%' then 'neurology'
  when name_ua ilike '%проктолог%'       then 'proctology'
end
where service_type = 'consultation' and specialty is null;

-- 3. Нові обстеження «під час візиту». Без обґрунтування (вибір людини, не рекомендація), без тексту шкоди
--    до рецензента. offer_as_extra = false, min_age порожній – не з'являються в «Додати дослідження».
insert into public.examinations (slug, name_ua, gender_scope, offer_as_extra, is_active, sort_order)
values
  ('dermatoskopiia',             'Дерматоскопія новоутворень', 'any', false, true, 200),
  ('hostrota-zoru',              'Перевірка гостроти зору',    'any', false, true, 210),
  ('vymiriuvannia-ochnoho-tysku','Вимірювання очного тиску',   'any', false, true, 211),
  ('ohliad-ochnoho-dna',         'Огляд очного дна',           'any', false, true, 212),
  ('endoskopiia-lor-orhaniv',    'Ендоскопія ЛОР-органів',     'any', false, true, 220)
on conflict (slug) do nothing;

-- 4. Спеціальність → дослідження, які можна зробити під час візиту.
create table if not exists public.specialty_visit_exams (
  specialty text not null check (specialty ~ '^[a-z_]+$'),
  examination_slug text not null
    references public.examinations(slug) on update cascade on delete cascade,
  sort_order integer not null default 0,
  reviewed_by text,
  reviewed_at date,                                  -- без дати рядок публічно не читається (PLATFORM-LINE 9.1)
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (specialty, examination_slug),
  check (reviewed_at is null or reviewed_by is not null)
);

alter table public.specialty_visit_exams enable row level security;
drop policy if exists "Public read reviewed specialty_visit_exams" on public.specialty_visit_exams;
create policy "Public read reviewed specialty_visit_exams" on public.specialty_visit_exams
  for select using (is_active and reviewed_at is not null);
-- Запис – лише Table Editor і міграції. Політик insert/update немає.

-- 4а. Чернетка переліку з RULE-specialist-consult v0.2. reviewed_at порожній: на сайті не видно до рецензента.
insert into public.specialty_visit_exams (specialty, examination_slug, sort_order) values
  ('dermatology',      'dermatoskopiia',                   1),
  ('ophthalmology',    'hostrota-zoru',                    1),
  ('ophthalmology',    'vymiriuvannia-ochnoho-tysku',      2),
  ('ophthalmology',    'ohliad-ochnoho-dna',               3),
  ('gastroenterology', 'uzd-orhaniv-cherevnoi-porozhnyny', 1),
  ('endocrinology',    'uzd-shchytopodibnoi-zalozy',       1),
  ('cardiology',       'ekg',                              1),
  ('cardiology',       'uzd-sertsia',                      2),
  ('urology',          'uzd-prostaty',                     1),
  ('urology',          'uzd-sechovydilnoi-systemy',        2),
  ('mammology',        'uzd-molochnykh-zaloz',             1),
  ('ent',              'endoskopiia-lor-orhaniv',          1)
on conflict do nothing;

commit;

-- Перевірка після запуску:
--   select slug, is_active from examinations where needs_interpretation order by slug;          -- 11 рядків
--   select specialty, count(*) from clinic_services where service_type = 'consultation' group by 1; -- 31, null – 0
--   select count(*) from specialty_visit_exams;                                                   -- 12
--   анонімним ключем specialty_visit_exams повертає порожній список.
--
-- Відкат (оборотний):
--   drop table if exists public.specialty_visit_exams;
--   delete from public.examinations where slug in ('dermatoskopiia','hostrota-zoru','vymiriuvannia-ochnoho-tysku','ohliad-ochnoho-dna','endoskopiia-lor-orhaniv');
--   drop index if exists public.clinic_services_specialty_idx;
--   alter table public.clinic_services drop constraint if exists clinic_services_specialty_check, drop column if exists specialty;
--   alter table public.examinations drop column if exists needs_interpretation;
