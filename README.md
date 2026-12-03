# Task Tracker

Практический курс веб-разработки: React + TypeScript + Node.js + Supabase  
Приднестровский государственный университет им. Т. Г. Шевченко

## Тема

**Task Tracker** — личный список задач со сроками и приоритетами.

Автор: Газ А.А.  
Группа: ФТ24ВР62ИВ

## Основной сценарий

Task Tracker помогает студенту вести личные задачи. Пользователь добавляет задачу, указывает срок и приоритет, меняет статус и находит просроченные записи. Теги помогают группировать задачи.

## Стек

- React
- TypeScript
- Vite
- React Router
- Supabase (Auth, личные задачи и RLS)
- Node.js + Express + Supabase JS (создание задачи и серверная сводка)

## Версия Node.js

`24.15.0` (файл `.node-version` в корне репозитория)

## Что реализовано (ЛР 9)

- Всё из ЛР 7: Supabase Auth, личные задачи, RLS, CRUD, связь с тегами и фильтры.
- Отдельный Express + TypeScript backend.
- `GET /api/health` — публичная проверка процесса.
- `POST /api/tasks` — создаёт задачу через Node после проверки Bearer token.
- `GET /api/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` — загружает личные строки из Supabase и считает сводку на сервере.
- Отдельный Supabase data client для каждого HTTP-запроса.
- Проверка входных данных, единый формат ошибок, постраничная загрузка сводки.
- Чтение, обновление и удаление задач по-прежнему выполняются frontend напрямую через Supabase под RLS.
- Временный маршрут `POST /api/summary/tasks` из ЛР 8 удалён.

## Переменные окружения

Файл `frontend/.env.local` (не коммитится):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL=http://localhost:3000`

Backend читает переменные из `backend/.env` (создайте копию `backend/.env.example`):

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `FRONTEND_ORIGIN` (по умолчанию `http://localhost:5173`)
- `PORT` (по умолчанию 3000)

Для frontend по-прежнему нужен `frontend/.env.local` с переменными из `frontend/.env.example`. Реальные `.env` и `.env.local` не коммитятся.

## Запуск двух процессов

Сначала заполните `backend/.env` и `frontend/.env.local` своими URL и publishable key одного проекта Supabase.

Терминал 1 (backend):

```bash
cd backend
npm install
npm run dev
```

Терминал 2 (frontend):

```bash
cd frontend
npm ci
npm run dev
```

Проверка:

- http://localhost:3000/api/health → `{"status":"ok"}`
- Создайте задачу в интерфейсе: в Network запрос должен идти на `POST /api/tasks`.
- На вкладке «Сводка» выберите период и нажмите «Рассчитать»: запрос `GET /api/summary?from=...&to=...`.

Откройте адрес из терминала (обычно `http://localhost:5173`).

Первый `npm install` в `backend` создаёт `backend/package-lock.json`; добавьте его в Git. После появления lock-файла для последующих чистых установок можно использовать `npm ci`. Если registry недоступен, сначала восстановите сетевое подключение к npm registry.

## Проверка сборки

Остановите dev через Ctrl+C. Выполните в `frontend`:

```bash
npm run build
npm run preview
```

## Проверки ЛР 9

В `backend` выполните `npm test`, затем `npm run typecheck` и `npm run build`. Во `frontend` выполните `npm run build`. Для полной интеграционной проверки нужны доступный проект Supabase, применённые миграции ЛР 5–7 и два тестовых аккаунта. Сценарий проверки двух аккаунтов и API описан в `docs/progress.md`.


