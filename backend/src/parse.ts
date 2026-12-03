import type { TaskStatus } from './summary.js'
import { HttpError } from './http-error.js'

export type CreateTaskInput = {
  tagId: string
  title: string
  description: string
  status: TaskStatus
  dueDate: string
  priority: 'low' | 'medium' | 'high'
}

export type DateRange = {
  from: string
  to: string
  today: string
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getTodayInTimeZone(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Chisinau',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function parseCreateTask(value: unknown): CreateTaskInput {
  if (!isRecord(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }

  if ('owner_id' in value || 'ownerId' in value) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Поле владельца не принимается. Владелец определяется по проверенной сессии',
      { owner_id: 'Поле нельзя передавать из браузера' },
    )
  }

  const allowedFields = new Set([
    'tagId',
    'title',
    'description',
    'status',
    'dueDate',
    'priority',
  ])
  const unknownField = Object.keys(value).find((key) => !allowedFields.has(key))
  if (unknownField) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      `Неизвестное поле: ${unknownField}`,
    )
  }

  const tagId = typeof value.tagId === 'string' ? value.tagId.trim() : ''
  const title = typeof value.title === 'string' ? value.title.trim() : ''
  const description =
    typeof value.description === 'string' ? value.description.trim() : null
  const status = value.status
  const dueDate = typeof value.dueDate === 'string' ? value.dueDate : ''
  const priority = value.priority

  const fields: Record<string, string> = {}
  if (!tagId || tagId.length > 80) {
    fields.tagId = 'Выберите существующий тег'
  }
  if (title.length < 3 || title.length > 100) {
    fields.title = 'Название должно содержать от 3 до 100 символов'
  }
  if (description === null || description.length > 5000) {
    fields.description = 'Описание обязательно и не должно превышать 5000 символов'
  }
  if (
    status !== 'todo' &&
    status !== 'in_progress' &&
    status !== 'done'
  ) {
    fields.status = 'Недопустимый статус задачи'
  }
  if (!isCalendarDate(dueDate)) {
    fields.dueDate = 'Укажите корректную календарную дату в формате YYYY-MM-DD'
  }
  if (priority !== 'low' && priority !== 'medium' && priority !== 'high') {
    fields.priority = 'Недопустимый приоритет'
  }
  if (status === 'done' && description !== null && description.length === 0) {
    fields.description = 'Для завершённой задачи укажите описание результата'
  }

  if (Object.keys(fields).length > 0) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Проверьте заполнение полей задачи',
      fields,
    )
  }

  return {
    tagId,
    title,
    description: description as string,
    status: status as TaskStatus,
    dueDate,
    priority: priority as CreateTaskInput['priority'],
  }
}

export function parseDateRange(value: unknown): DateRange {
  if (!isRecord(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Укажите период сводки')
  }

  const from = typeof value.from === 'string' ? value.from : ''
  const to = typeof value.to === 'string' ? value.to : ''
  if (!isCalendarDate(from) || !isCalendarDate(to)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Параметры from и to должны быть датами YYYY-MM-DD',
    )
  }
  if (from > to) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Начало периода не может быть позже его окончания',
    )
  }

  const days = (Date.parse(`${to}T00:00:00.000Z`) -
    Date.parse(`${from}T00:00:00.000Z`)) / 86_400_000 + 1
  if (days > 366) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Период сводки не должен превышать 366 дней',
    )
  }

  return { from, to, today: getTodayInTimeZone() }
}
