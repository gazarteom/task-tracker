# Task Tracker

Практический курс веб-разработки: React + TypeScript + Node.js + Supabase  
Приднестровский государственный университет им. Т. Г. Шевченко

## Тема

**Task Tracker** — личный список задач со сроками и приоритетами.

Автор: Газ Артем Андреевич
Группа: ФТ24ВР62ИВ

## Стек

* React, TypeScript, Vite, React Router;
* Supabase Auth, PostgreSQL и Row Level Security;
* Node.js, Express и Supabase JS.

## Основной функционал (ЛР 1–9)

* Регистрация и вход через Supabase Auth.
* Личные задачи, теги, фильтры и CRUD под защитой RLS.
* Создание задачи через `POST /api/tasks` с проверкой Bearer token на Node API.
* Личная сводка через `GET /api/summary?from=...\&to=...`.
* Публичный `GET /api/health` для health check хостинга.
* Проверка и нормализация входящих данных, единый формат ошибок.

Чтение, изменение и удаление задач и загрузка тегов по-прежнему выполняются frontend напрямую через Supabase под RLS. Создание задачи и серверная сводка выполняются через Node API.

## Локальная разработка

Требуется Node.js версии из `.node-version`.

Скопируйте `backend/.env.example` в `backend/.env`, а `frontend/.env.example` в `frontend/.env.local`. Укажите URL и publishable key одного Supabase-проекта. Не коммитьте реальные env-файлы.

Backend, терминал 1:

```bash
cd backend
npm ci
npm run dev
```

Frontend, терминал 2:

```bash
cd frontend
npm ci
npm run dev
```

Локальная проверка backend:

```text
http://localhost:3000/api/health
```

Ожидаемый ответ: `{"status":"ok"}`.

## Production-сборка и тесты

Backend:

```bash
cd backend
npm ci
npm run typecheck
npm test
npm run build
npm start
```

Frontend:

```bash
cd frontend
npm ci
npm run build
npm run preview
```

## Лабораторная работа 10 — публикация

Пошаговая инструкция для публикации backend как Render Web Service, frontend как Render Static Site, настройки production CORS, Vite build-time variables, Supabase Auth redirect URL и SPA fallback находится в [`docs/deployment.md`](docs/deployment.md).

Для Render подготовлен Blueprint [`render.yaml`](render.yaml). Supabase URL, publishable key и публичные адреса сервисов задаются в настройках окружения Render; секреты не хранятся в YAML и Git.

## Переменные окружения

Backend (`backend/.env` локально или Environment в Render):

* `SUPABASE\_URL` — URL проекта Supabase;
* `SUPABASE\_PUBLISHABLE\_KEY` — публичный ключ проекта;
* `FRONTEND\_ORIGIN` — точный frontend origin; несколько origin можно перечислить через запятую;
* `PORT` — порт процесса, на хостинге задаётся платформой;
* `HOST` — интерфейс прослушивания, по умолчанию `0.0.0.0`.

Frontend (`frontend/.env.local` локально или build Environment в Render):

* `VITE\_SUPABASE\_URL`;
* `VITE\_SUPABASE\_PUBLISHABLE\_KEY`;
* `VITE\_API\_BASE\_URL` — базовый публичный адрес backend без `/api`.

Значения `VITE\_` попадают в клиентскую сборку во время `npm run build`; после их изменения frontend нужно пересобрать и redeploy. Не помещайте secret key, `service\_role`, пароли или пользовательские JWT в `VITE\_` переменные.

## SQL

Миграции находятся в `supabase/migrations/`, seed справочников — в `supabase/seed.sql`. Применяйте миграции по порядку и сверяйте RLS policies с фактической схемой Supabase.

