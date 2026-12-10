# API-контракт (Лабораторная 9)

Backend использует `SUPABASE_URL` и `SUPABASE_PUBLISHABLE_KEY`. Для защищённых маршрутов frontend передаёт access token текущей Supabase-сессии в заголовке `Authorization: Bearer <token>`. Сервер проверяет его через `auth.getUser(token)`. Пользовательский токен не помещается в URL и не журналируется.

Для каждого защищённого запроса backend создаёт отдельный Supabase-клиент через `accessToken`. Запросы выполняются с JWT пользователя, поэтому действуют политики RLS. `service_role` и secret key не используются.

## GET /api/health

Публичная проверка, что процесс запущен. Заголовок Authorization не требуется.

**Успех (200)**

```json
{ "status": "ok" }
```

## POST /api/tasks

Создаёт основную запись Task Tracker. Маршрут защищён `requireUser`. Владелец берётся только из `user.id`, возвращённого Supabase Auth после проверки токена.

**Заголовки**

```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

**Тело запроса**

```json
{
  "tagId": "study",
  "title": "Подготовить лабораторную",
  "description": "Проверить работу приложения",
  "status": "todo",
  "dueDate": "2026-12-10",
  "priority": "medium"
}
```

Допустимые статусы: `todo`, `in_progress`, `done`. Допустимые приоритеты: `low`, `medium`, `high`. Название обрезается по краям и должно содержать от 3 до 100 символов. Дата должна существовать в календаре и передаётся в формате `YYYY-MM-DD`. Для завершённой задачи требуется описание результата. Поля `owner_id`, `ownerId`, `id`, `created_at` и любые другие неизвестные поля не принимаются.

**Успех (201)**

```json
{
  "data": {
    "id": "uuid",
    "owner_id": "uuid текущего пользователя",
    "tag_id": "study",
    "title": "Подготовить лабораторную",
    "description": "Проверить работу приложения",
    "status": "todo",
    "due_date": "2026-12-10",
    "priority": "medium",
    "created_at": "timestamp",
    "tags": { "id": "study", "name": "Учёба" }
  }
}
```

**Подмена владельца (400)**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Поле владельца не принимается. Владелец определяется по проверенной сессии",
    "fields": { "owner_id": "Поле нельзя передавать из браузера" }
  }
}
```

## GET /api/summary?from=YYYY-MM-DD&to=YYYY-MM-DD

Защищённый маршрут личной сводки. Браузер передаёт только границы периода и access token. Backend сам загружает строки `tasks` из Supabase в контексте JWT, учитывает RLS, читает все страницы по 500 строк и запускает `calculateTaskSummary`.

Обе границы календарного периода включаются. Начало не может быть позже окончания. Максимальная длина периода — 366 дней. Просрочка определяется относительно текущей даты часового пояса `Europe/Chisinau`. `owner_id` из query не принимается как источник ограничения доступа, строки ограничиваются политиками RLS.

**Успех (200)**

```json
{
  "data": {
    "active": 2,
    "completed": 1,
    "overdue": 1
  }
}
```

Сводка считает активные записи со статусом, отличным от `done`; завершённые записи со статусом `done`; просроченные активные записи, у которых `due_date` раньше текущей даты.

## Формат ошибок

Все ошибки API возвращаются в одном формате:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте заполнение полей задачи",
    "fields": { "title": "Название должно содержать от 3 до 100 символов" }
  }
}
```

`fields` необязателен.

| HTTP | Код | Значение |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Неверные поля или параметры периода |
| 401 | `UNAUTHORIZED` | Отсутствует или недействителен Bearer token |
| 404 | `NOT_FOUND` | Неизвестный маршрут или недоступный объект |
| 409 | `CONFLICT` | Реальное нарушение уникальности |
| 413 | `PAYLOAD_TOO_LARGE` | Тело запроса превышает лимит |
| 500 | `INTERNAL_ERROR` | Непредвиденная ошибка или недоступность сервиса |

Временный маршрут ЛР 8 `POST /api/summary/:kind` удалён. Клиент больше не отправляет серверу массив задач для расчёта.

## Production deployment (Лабораторная 10)

Публичный базовый адрес Node API:

```text
https://task-tracker-api-5tnz.onrender.com
```

Публичные маршруты:

- Health check: `GET https://task-tracker-api-5tnz.onrender.com/api/health`
- Создание задачи: `POST https://task-tracker-api-5tnz.onrender.com/api/tasks`
- Личная сводка: `GET https://task-tracker-api-5tnz.onrender.com/api/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`

Frontend опубликован по адресу:

```text
https://task-tracker-frontend-5664.onrender.com
```

В production frontend использует этот Node API через `VITE_API_BASE_URL`. Чтение/изменение/удаление задач и загрузка справочника тегов по-прежнему выполняются frontend напрямую через Supabase и ограничиваются RLS.
