export type TaskStatus = 'todo' | 'in_progress' | 'done'

export type SummaryTask = {
  status: TaskStatus
  dueDate: string | null
}

export type TaskSummary = {
  active: number
  completed: number
  overdue: number
}

export function calculateTaskSummary(
  items: SummaryTask[],
  today: string,
): TaskSummary {
  return {
    active: items.filter((item) => item.status !== 'done').length,
    completed: items.filter((item) => item.status === 'done').length,
    overdue: items.filter(
      (item) =>
        item.status !== 'done' &&
        item.dueDate !== null &&
        item.dueDate < today,
    ).length,
  }
}
