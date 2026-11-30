# Task Tracker

Практический курс веб-разработки: React + TypeScript + Node.js + Supabase  
Приднестровский государственный университет им. Т. Г. Шевченко

## Тема

**Task Tracker** — личный список задач со сроками и приоритетами.

Автор: Газ Артем Андреевич
Группа: ФТ24ВР62ИВ

## Основной сценарий

Task Tracker помогает студенту вести личные задачи. Пользователь добавляет задачу, указывает срок и приоритет, меняет статус и находит просроченные записи. Теги помогают группировать задачи.

## Стек

- React
- TypeScript
- Vite
- React Router
- Supabase (Auth и личные задачи)
- Node.js + Express (сводка)

## Версия Node.js

`24.15.0` (файл `.node-version` в корне репозитория)

## Что работает сейчас (ЛР 8)

- Всё из ЛР 7 (Auth + полный CRUD в Supabase)
- Отдельный backend-процесс на Express
- `GET /api/health`
- `POST /api/summary/tasks` — считает active / completed / overdue по переданному списку
- Экран «Сводка» на фронтенде
- Понятные ошибки, если backend не запущен

## Переменные окружения

Файл `frontend/.env.local` (не коммитится):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_API_BASE_URL=http://localhost:3000`

Backend читает (необязательно):

- `PORT` (по умолчанию 3000)
- `FRONTEND_ORIGIN` (по умолчанию `http://localhost:5173`)

## Запуск двух процессов

Терминал 1 (backend):

```bash
cd backend
npm ci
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
- На сайте вкладка «Сводка» → кнопка «Рассчитать»

Откройте адрес из терминала (обычно `http://localhost:5173`).

Если `npm ci` тянет пакеты с чужого адреса, выполните:

```bash
npm install --registry https://registry.npmjs.org/
```

## Проверка сборки

Остановите dev через Ctrl+C. Выполните в `frontend`:

```bash
npm run build
npm run preview
```

