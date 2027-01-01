<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Тестові заявки і перевірка після деплою (рішення Ігоря 15.11.2026)

Повні правила – `docs/QA-AFTER-DEPLOY.md`.

- `TELEGRAM_CHAT_ID` ніколи не вказує на чат клініки чи партнера, лише на групу «тест бот з лідами».
- Тестові заявки ніколи не йдуть у робочі чати клінік чи на пошту клінік.
- Масове надсилання тестових заявок у Telegram не вмикати без рішення Ігоря.
- Будь-яка зміна перевірки після деплою, маршруту заявок чи цих змінних – лише через PR і лише зі згоди Ігоря.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
