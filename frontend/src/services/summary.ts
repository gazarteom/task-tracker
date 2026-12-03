import { apiFetch } from '../lib/api'

export type TaskSummary = {
  active: number
  completed: number
  overdue: number
}

export async function getTaskSummary(
  accessToken: string,
  from: string,
  to: string,
): Promise<TaskSummary> {
  const query = new URLSearchParams({ from, to })
  return apiFetch<TaskSummary>(`/api/summary?${query.toString()}`, accessToken)
}
