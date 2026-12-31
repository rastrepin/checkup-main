-- «Мій план», чекаут PlanBooking: прибрані в чекауті послуги (DATABASE.md §6.10).
-- Підстава: checkup-platform docs/ux/specs/2026-11-my-plan.md v0.10 §8в.3 (PR 351), рішення Ігоря 16–17.12.2026.
-- Запуск у базі – лише після «так» Ігоря на PR. Агенти міграцію без «так» не запускають.
-- На сайті після запуску нічого не змінюється: код нове поле ще не пише; наявні заявки отримують порожній масив.
--
-- comment у leads уже є (text, без обмеження довжини). Межу 500 знаків для заявки за планом тримає код
-- (/api/leads для variant = 2), не база: форма запису до лікаря дозволяє коментар до 1000 знаків.

begin;

alter table public.leads
  add column if not exists removed_service_ids uuid[] not null default '{}';

comment on column public.leads.removed_service_ids is
  'Мій план, чекаут: id clinic_services, які людина прибрала в PlanBooking (my-plan v0.10 §8в.3). Лише для variant = 2.';

commit;

-- Перевірка після запуску:
--   select column_name, data_type, is_nullable, column_default from information_schema.columns
--   where table_schema = 'public' and table_name = 'leads' and column_name = 'removed_service_ids';  -- ARRAY, NO, '{}'::uuid[]
--   select count(*) from public.leads where removed_service_ids <> '{}';                              -- 0
--
-- Відкат (оборотний, дані поля втрачаються):
--   alter table public.leads drop column if exists removed_service_ids;
