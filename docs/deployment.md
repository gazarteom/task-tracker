# Публикация Task Tracker (ЛР 10)

В этой инструкции используется Render: backend публикуется как Node.js Web Service, frontend — как Static Site. Используется тот же репозиторий и тот же Supabase-проект, что и в ЛР 9.

> Публикация выполнена через Render. Использованы публичные адреса ниже. Не записывайте в этот файл API keys, пароли, access token или другие секреты.

## 1. Проверка перед публикацией

**Отдельное замечание по исходному архиву ЛР 9:** в нём уже есть `frontend/package-lock.json`, но отсутствует `backend/package-lock.json`. Для обязательного `npm ci` backend lock-файл нужно один раз создать на компьютере с доступом к npm registry:

```bash
cd backend
npm install --package-lock-only
```

Затем добавить `backend/package-lock.json` в Git. После этого и локально, и на Render использовать `npm ci`. Это разовая подготовка lock-файла, а не замена `npm ci` в production build.

В корне репозитория должна быть структура:

- `backend/` — Express + TypeScript API;
- `frontend/` — React + Vite SPA;
- `supabase/migrations/` — SQL миграции;
- `render.yaml` — описание двух Render-сервисов.

Выполните локальные production-проверки.

Backend:

```bash
cd backend
npm ci
npm run typecheck
npm test
npm run build
npm start
```

В другом терминале проверьте `http://localhost:3000/api/health`, затем остановите backend через `Ctrl+C`.

Frontend:

```bash
cd frontend
npm ci
npm run build
npm run preview
```

Проверьте сценарий через адрес Vite Preview. `vite preview` используется только для локальной проверки папки `dist`, не как production-хостинг.

Перед запуском заполните локальные `backend/.env` и `frontend/.env.local` по соответствующим `.env.example`. Реальные env-файлы не коммитятся.

## 2. Подготовка Git-репозитория

Используется тот же Git-репозиторий ЛР 1–9: `https://github.com/gazarteom/task-tracker`. Для публикации Render настроена отдельная ветка `lab10-deploy`; основная ветка `main` сохраняет историю ЛР 9. Перед финальным оформлением проверьте, что изменения ЛР 10 находятся в рабочей ветке:

```bash
git status
git add .
git diff --cached --stat
git commit -m "Lab 10: prepare production deployment"
git push
```

Не добавляйте в Git `.env`, `.env.local`, пароли, access token, Supabase Secret key или `service_role`.

## 3. Публикация Node API в Render

Создан Web Service `task-tracker-api` на бесплатном плане Render. Публичный адрес: `https://task-tracker-api-5tnz.onrender.com`. Бесплатный Web Service может переходить в состояние сна при бездействии, поэтому первый запрос после паузы может отвечать с задержкой.

Создайте **New → Web Service**, подключите репозиторий проекта и задайте:

| Поле Render | Значение |
|---|---|
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` (если поле доступно) |

Добавьте Environment Variables:

| Имя | Значение |
|---|---|
| `SUPABASE_URL` | URL того же Supabase-проекта, который использует frontend |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key этого Supabase-проекта |
| `FRONTEND_ORIGIN` | `https://task-tracker-frontend-5664.onrender.com` |

`PORT` задаётся платформой автоматически. Приложение читает `process.env.PORT` и слушает `0.0.0.0`. Не зашивайте порт `3000` в production-настройки Render.

Если адрес frontend ещё неизвестен, сначала создайте static site и затем вернитесь к `FRONTEND_ORIGIN`. Для локальной разработки допустимо перечислить несколько точных origin через запятую, например `https://task-tracker-frontend-5664.onrender.com,http://localhost:5173`. Не добавляйте путь или завершающий `/`.

После успешного deploy откройте:

```text
https://task-tracker-api-5tnz.onrender.com/api/health
```

Ожидаемый ответ:

```json
{"status":"ok"}
```

Публичный health endpoint возвращает только статус процесса и не раскрывает переменные окружения или состояние пользователей.

## 4. Публикация React frontend как Static Site

Создан Static Site `task-tracker-frontend`. Публичный адрес: `https://task-tracker-frontend-5664.onrender.com`.

Создайте **New → Static Site**, подключите тот же репозиторий и задайте:

| Поле Render | Значение |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

Добавьте build-time Environment Variables:

| Имя | Значение |
|---|---|
| `VITE_SUPABASE_URL` | URL того же Supabase-проекта |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key этого проекта |
| `VITE_API_BASE_URL` | `https://task-tracker-api-5tnz.onrender.com` (без `/api` в конце) |

`VITE_` переменные встраиваются Vite в frontend во время сборки. После изменения любой из них обязательно выполните новый deploy/rebuild static site. Не помещайте в `VITE_` secret key, `service_role`, пароли или пользовательские токены.

### SPA fallback

В Render Dashboard откройте настройки Static Site → Redirects/Rewrites и добавьте правило:

| Action | Source | Destination |
|---|---|---|
| Rewrite | `/*` | `/index.html` |

Без этого React Router может работать при переходах из главной страницы, но прямое открытие или обновление `/tasks/<id>` вернёт хостинговый 404.

## 5. Синхронизация CORS

Фактическое значение `FRONTEND_ORIGIN` в Render Backend: `https://task-tracker-frontend-5664.onrender.com`.

Скопируйте реальный публичный адрес Static Site из Render. В настройках backend установите `FRONTEND_ORIGIN` равным этому адресу, без пути и завершающего слеша, например:

```text
https://task-tracker-frontend-5664.onrender.com
```

Если нужен одновременно локальный запуск, можно указать точные origin через запятую:

```text
https://task-tracker-frontend-5664.onrender.com,http://localhost:5173
```

После изменения переменной сохраните настройки и дождитесь перезапуска backend. CORS разрешает браузеру обращаться к API с перечисленных origin; проверка токена `requireUser` и RLS остаются отдельными механизмами безопасности.

## 6. Настройка Supabase Auth redirect URL

Фактическая конфигурация production: Site URL — `https://task-tracker-frontend-5664.onrender.com`; Redirect URL — `https://task-tracker-frontend-5664.onrender.com/**`. Для локальной разработки сохранены `http://localhost:5173/**` и `http://localhost:4173/**`.

В Supabase Dashboard откройте **Authentication → URL Configuration**.

Установите:

- **Site URL** — `https://task-tracker-frontend-5664.onrender.com`;
- **Redirect URLs** — `https://task-tracker-frontend-5664.onrender.com/**`;
- для разработки можно сохранить `http://localhost:5173/**`.

Используйте реальный выданный Render адрес, а не пример. Не отключайте подтверждение email для обхода неправильного redirect. Проверьте регистрацию нового пользователя, подтверждение email (если включено) и вход.

## 7. Проверка production-сценария

Проверка выполнена в опубликованной версии и повторена с телефона. Не используйте сохранённые токены из DevTools.

1. Откройте публичный frontend.
2. Откройте внутренний маршрут напрямую, например `/tasks`, затем обновите страницу. Для проверки карточки откройте `/tasks/<id>`.
3. Зарегистрируйте нового пользователя, подтвердите email при необходимости и войдите.
4. Создайте задачу. В DevTools → Network проверьте, что `POST /api/tasks` идёт на публичный HTTPS адрес Node API и возвращает `201`.
5. Перезагрузите страницу, откройте карточку, измените задачу, проверьте связь с тегом и оба фильтра.
6. Откройте сводку. Запрос `GET /api/summary?from=...&to=...` должен идти на публичный Node API и возвращать `200`.
7. Войдите вторым аккаунтом и убедитесь, что он видит только свои записи и свою сводку.
8. Удалите тестовую запись, выйдите из аккаунта и проверьте, что защищённый личный URL требует входа.
9. Повторите основной путь с другого устройства без локальных процессов.

В Network должны быть публичные HTTPS адреса, не `localhost`. Прямые операции чтения, изменения и удаления и загрузка тегов продолжают обращаться к Supabase напрямую и ограничиваются RLS; создание и сводка проходят через Node API.

### Результат фактической проверки

- Frontend: `https://task-tracker-frontend-5664.onrender.com` — сайт открывается по HTTPS, внутренние страницы работают при прямом открытии и обновлении.
- Backend: `https://task-tracker-api-5tnz.onrender.com`; `GET /api/health` возвращает `{"status":"ok"}`.
- Создание задачи через Node API проверено: `POST /api/tasks` возвращает `201`.
- Сводка проверена: `GET /api/summary` возвращает `200`.
- Регистрация, вход, выход, CRUD, связь с тегами и оба фильтра проверены.
- Проверка двух аккаунтов пройдена: второй аккаунт видит только собственные записи; личная страница после выхода требует авторизацию.
- Основной сценарий повторён на телефоне; приложение работает без локальных процессов.

## 8. Миграции и секреты

Проверьте, что production Supabase project содержит все миграции проекта в правильном порядке и seed справочника тегов. В текущем репозитории SQL-файлы находятся в `supabase/migrations/` и `supabase/seed.sql`. Сравните фактические RLS policies в Dashboard с SQL из Git. Не вставляйте пользователей вручную в `auth.users` и не переносите демонстрационные личные записи.

Проверьте репозиторий, Git history, Render Environment, frontend `dist` и browser bundle:

- `SUPABASE_PUBLISHABLE_KEY` публичен и ожидаем во frontend;
- Secret key, `service_role`, пароли и пользовательские JWT не должны находиться в Git или клиентском bundle;
- backend не должен журналировать токены или тела с секретами;
- временные диагностические `console.log` из `auth.ts` удалите перед финальным коммитом.

## 9. Финальная документация и Git

После успешного deploy обновите README и `docs/progress.md` фактическими данными:

- Frontend: `https://task-tracker-frontend-5664.onrender.com`
- API health: `https://task-tracker-api-5tnz.onrender.com/api/health`
- Repository: `https://github.com/gazarteom/task-tracker`
- Ветка публикации Render: `lab10-deploy`
- Первый подтверждённый production deploy: commit `080218e` — `https://github.com/gazarteom/task-tracker/commit/080218e`. Render отслеживает ветку `lab10-deploy` и автоматически запускает новый deploy после последующих push.

После окончательной проверки документации и кода выполните в корне репозитория:

```bash
git status
git add .
git diff --cached --stat
git commit -m "Lab 10: deploy full-stack application"
git push
```

После push дождитесь deploy обоих сервисов и повторите короткую проверку health, входа, создания, сводки и SPA refresh.
