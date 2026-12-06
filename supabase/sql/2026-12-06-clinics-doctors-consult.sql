-- Канал заявок сторінок лікарів-консультантів /ukr/doctors/* (LEADS-TRANSPORT-STANDARD §5: канал = рядок у clinics).
-- Прецедент – clinics.slug = 'bondaruk'. ВИКОНУЄ Data registry, не Код. Не міграція: файл поза supabase/migrations.
--
-- telegram_chat_id = NULL: поки групи немає, платформа (checkup-platform /api/leads/checkup) шле заявку лише
-- в контрольний чат, як для клініки без групи. Коли Ігор створить групу і додасть бота, вписати chat_id:
--   update clinics set telegram_chat_id = '<chat_id>', updated_at = now() where slug = 'doctors-consult';
-- Код не змінюється.
--
-- Каталоги і списки клінік рядок не показують: checkup-main і checkup-platform читають clinics лише за конкретним
-- slug (перевірено 06.12.2026: lib/programs/*, lib/hub/offers.ts, lib/cities/hub-data.ts, lib/plan/data.ts,
-- app/kharkov, lib/turkey/*, platform lib/clinic-notify.ts, api/leads/*). Програм у рядка немає.
-- checkup_capable = false (за замовчуванням), tier = 'catalog' (за замовчуванням, як у bondaruk).

insert into clinics (slug, name, city, is_active, telegram_chat_id)
values ('doctors-consult', 'Лікарі-консультанти check-up.in.ua', 'kyiv', true, null)
on conflict do nothing;

-- Перевірка:
-- select slug, name, city, is_active, telegram_chat_id, checkup_capable from clinics where slug = 'doctors-consult';
