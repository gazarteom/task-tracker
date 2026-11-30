import type { Task } from '../types/task'

export type TaskSummary = {
  active: number
  completed: number
  overdue: number
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export async function getTaskSummary(items: Task[]): Promise<TaskSummary> {
  if (!apiBaseUrl) {
    throw new Error('Не задан адрес API')
  }

  const response = await fetch(`${apiBaseUrl}/api/summary/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map(({ status, dueDate }) => ({ status, dueDate })),
    }),
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(
      payload?.error?.message ?? `Ошибка API: ${response.status}`,
    )
  }

  return payload.data as TaskSummary
}
