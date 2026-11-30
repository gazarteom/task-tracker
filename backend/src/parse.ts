import type { SummaryTask } from './summary.js'

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

function isCalendarDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isSummaryTask(value: unknown): value is SummaryTask {
  if (!value || typeof value !== 'object') return false
  const item = value as { status?: unknown; dueDate?: unknown }
  if (
    item.status !== 'todo' &&
    item.status !== 'in_progress' &&
    item.status !== 'done'
  ) {
    return false
  }
  if (item.dueDate !== null && typeof item.dueDate !== 'string') {
    return false
  }
  if (typeof item.dueDate === 'string' && !isCalendarDate(item.dueDate)) {
    return false
  }
  return true
}

export function parseSummaryBody(value: unknown): SummaryTask[] {
  if (!value || typeof value !== 'object') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }

  const items = (value as { items?: unknown }).items
  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'items должен быть массивом до 500 элементов',
    )
  }

  if (!items.every(isSummaryTask)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Проверьте поля элементов',
    )
  }

  return items
}
