import { useState } from 'react'
import type { Task } from '../types/task'
import { getTaskSummary, type TaskSummary } from '../services/summary'

type SummaryPageProps = {
  tasks: Task[]
}

type SummaryState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TaskSummary }
  | { status: 'error'; message: string }

export function SummaryPage({ tasks }: SummaryPageProps) {
  const [state, setState] = useState<SummaryState>({ status: 'idle' })

  async function handleCalculate() {
    setState({ status: 'loading' })
    try {
      const data = await getTaskSummary(tasks)
      setState({ status: 'success', data })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Не удалось рассчитать сводку'
      setState({
        status: 'error',
        message: message.includes('fetch')
          ? 'API недоступен. Проверьте, что backend запущен.'
          : message,
      })
    }
  }

  return (
    <section>
      <h1>Сводка</h1>
      <p>Расчёт выполняется на сервере по уже открытому списку задач.</p>
      <button
        type="button"
        onClick={() => void handleCalculate()}
        disabled={state.status === 'loading'}
      >
        {state.status === 'loading' ? 'Считаем…' : 'Рассчитать'}
      </button>

      {state.status === 'idle' && <p>Нажмите кнопку, чтобы получить сводку.</p>}

      {state.status === 'error' && (
        <p role="alert">{state.message}</p>
      )}

      {state.status === 'success' && (
        <div>
          <p>Активные: {state.data.active}</p>
          <p>Завершённые: {state.data.completed}</p>
          <p>Просроченные: {state.data.overdue}</p>
        </div>
      )}
    </section>
  )
}
