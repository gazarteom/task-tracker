import { useState } from 'react'
import { getTaskSummary, type TaskSummary } from '../services/summary'
import { ApiError } from '../lib/api'
import { Link } from 'react-router'

type SummaryPageProps = {
  accessToken: string
}

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TaskSummary; from: string; to: string }
  | { status: 'error'; message: string; needsLogin?: boolean }

function localDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function currentMonthRange() {
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth(), 1)
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  return { from: localDate(from), to: localDate(to) }
}

export function SummaryPage({ accessToken }: SummaryPageProps) {
  const initialRange = currentMonthRange()
  const [from, setFrom] = useState(initialRange.from)
  const [to, setTo] = useState(initialRange.to)
  const [state, setState] = useState<SummaryState>({ status: 'idle' })

  async function handleCalculate() {
    if (!from || !to || from > to) {
      setState({
        status: 'error',
        message: 'Укажите корректный период: начало не позже окончания.',
      })
      return
    }

    setState({ status: 'loading' })
    try {
      const data = await getTaskSummary(accessToken, from, to)
      setState({ status: 'success', data, from, to })
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Не удалось рассчитать сводку'
      setState({
        status: 'error',
        message: error instanceof ApiError && error.status === 401
          ? message
          : message.includes('fetch')
            ? 'API недоступен. Проверьте, что backend запущен.'
            : message,
        needsLogin: error instanceof ApiError && error.status === 401,
      })
    }
  }

  return (
    <section>
      <h1>Сводка</h1>
      <p>Показатели рассчитываются Node API по разрешённым строкам Supabase. Браузер передаёт только период и токен текущей сессии.</p>

      <div className="summary-filters">
        <label htmlFor="summary-from">С даты</label>
        <input
          id="summary-from"
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <label htmlFor="summary-to">По дату включительно</label>
        <input
          id="summary-to"
          type="date"
          value={to}
          onChange={(event) => setTo(event.target.value)}
        />
      </div>

      <button
        type="button"
        onClick={() => void handleCalculate()}
        disabled={state.status === 'loading'}
      >
        {state.status === 'loading' ? 'Считаем…' : 'Рассчитать'}
      </button>

      {state.status === 'idle' && <p>Выберите период и нажмите «Рассчитать».</p>}
      {state.status === 'error' && (
        <div role="alert">
          <p>{state.message}</p>
          {state.needsLogin && <Link to="/auth">Перейти ко входу</Link>}
        </div>
      )}

      {state.status === 'success' && (
        <div aria-live="polite">
          <p>Период: с {state.from} по {state.to}</p>
          <p>Активные: {state.data.active}</p>
          <p>Завершённые: {state.data.completed}</p>
          <p>Просроченные: {state.data.overdue}</p>
        </div>
      )}
    </section>
  )
}
