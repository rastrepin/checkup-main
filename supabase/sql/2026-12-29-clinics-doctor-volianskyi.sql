-- Окремий канал заявок лікаря Волянського (сторінки /ukr|/ru/doctors/volianskyi-andrii).
-- Група адміністраторів лікаря бачить лише його пацієнтів; решта лікарів лишається у 'doctors-consult'.
-- ВИКОНАТИ ДО злиття в main: без рядка заявка йде лише в контрольний чат. <chat_id> – id групи, у репозиторій не вписувати.
insert into clinics (slug, name, city, is_active, telegram_chat_id)
values ('doctor-volianskyi', 'Лікар Волянський Андрій Юрійович', 'kharkiv', true, '<chat_id>')
on conflict (slug) do update set telegram_chat_id = excluded.telegram_chat_id, updated_at = now();

-- Перевірка:
-- select slug, name, city, telegram_chat_id from clinics where slug = 'doctor-volianskyi';
