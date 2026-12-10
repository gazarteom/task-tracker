import express from 'express'
import cors from 'cors'
import type { NextFunction, Request, Response } from 'express'
import { requireUser, type AuthContext } from './auth.js'
import { config } from './config.js'
import { parseCreateTask, parseDateRange } from './parse.js'
import { calculateTaskSummary } from './summary.js'
import { createUserClient, HttpError, mapSupabaseError } from './supabase.js'

const app = express()

const taskColumns = `
  id, owner_id, tag_id, title, description,
  status, due_date, priority, created_at,
  tags(id, name)
`

type AuthenticatedResponse = Response<any, Record<string, any>>

function getAuth(response: AuthenticatedResponse): AuthContext {
  const auth = response.locals.auth as AuthContext | undefined
  if (!auth) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Требуется вход')
  }
  return auth
}

app.use(
  cors({
    // Разрешаем только точные production/development origin из FRONTEND_ORIGIN.
    origin: (origin, callback) => {
      if (!origin || config.frontendOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(null, false)
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  }),
)
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request: Request, response: Response) => {
  response.status(200).json({ status: 'ok' })
})

app.post(
  '/api/tasks',
  requireUser,
  (request: Request, response: AuthenticatedResponse, next: NextFunction) => {
    void (async () => {
      const input = parseCreateTask(request.body)
      const { token, userId } = getAuth(response)
      const supabase = createUserClient(token)
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          owner_id: userId,
          tag_id: input.tagId,
          title: input.title,
          description: input.description,
          status: input.status,
          due_date: input.dueDate,
          priority: input.priority,
        })
        .select(taskColumns)
        .single()

      if (error) throw mapSupabaseError(error)
      response.status(201).json({ data })
    })().catch(next)
  },
)

app.get(
  '/api/summary',
  requireUser,
  (request: Request, response: AuthenticatedResponse, next: NextFunction) => {
    void (async () => {
      const range = parseDateRange(request.query)
      const { token } = getAuth(response)
      const supabase = createUserClient(token)
      const items = await loadAllTasksForSummary(supabase, range)
      const data = calculateTaskSummary(items, range.today)
      response.status(200).json({ data })
    })().catch(next)
  },
)

async function loadAllTasksForSummary(
  supabase: ReturnType<typeof createUserClient>,
  range: ReturnType<typeof parseDateRange>,
) {
  const pageSize = 500
  const result: { status: 'todo' | 'in_progress' | 'done'; dueDate: string }[] = []

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from('tasks')
      .select('id, status, due_date')
      .gte('due_date', range.from)
      .lte('due_date', range.to)
      .order('due_date', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1)

    if (error) throw mapSupabaseError(error)
    const rows = (data ?? []) as Array<{
      id: string
      status: 'todo' | 'in_progress' | 'done'
      due_date: string
    }>
    result.push(
      ...rows.map((row) => ({
        status: row.status as 'todo' | 'in_progress' | 'done',
        dueDate: row.due_date as string,
      })),
    )

    if (rows.length < pageSize) return result
  }
}

app.use((_request: Request, response: Response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  })
})

app.use(
  (
    error: unknown,
    _request: Request,
    response: Response,
    _next: NextFunction,
  ) => {
    if (error instanceof HttpError) {
      return response.status(error.status).json({
        error: {
          code: error.code,
          message: error.message,
          ...(error.fields ? { fields: error.fields } : {}),
        },
      })
    }

    if (
      error instanceof SyntaxError &&
      'status' in error &&
      error.status === 400
    ) {
      return response.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Некорректный JSON' },
      })
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      error.status === 413
    ) {
      return response.status(413).json({
        error: { code: 'PAYLOAD_TOO_LARGE', message: 'Тело запроса слишком большое' },
      })
    }

    console.error('Необработанная ошибка API:', error)
    return response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    })
  },
)

app.listen(config.port, config.host, () => {
  console.log(`API is listening on ${config.host}:${config.port}`)
})
