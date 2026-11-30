import express from 'express'
import cors from 'cors'
import { calculateTaskSummary } from './summary.js'
import { HttpError, parseSummaryBody } from './parse.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173'

app.use(
  cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  }),
)
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.post('/api/summary/:kind', (request, response) => {
  if (request.params.kind !== 'tasks') {
    throw new HttpError(404, 'NOT_FOUND', 'Вид сводки не найден')
  }

  const items = parseSummaryBody(request.body)
  const today = new Date().toISOString().slice(0, 10)
  const data = calculateTaskSummary(items, today)
  response.status(200).json({ data })
})

app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  })
})

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof HttpError) {
      return response.status(error.status).json({
        error: { code: error.code, message: error.message },
      })
    }

    if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
      return response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Некорректный JSON',
        },
      })
    }

    console.error(error)
    return response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    })
  },
)

app.listen(port, () => {
  console.log(`API: http://localhost:${port}`)
})
