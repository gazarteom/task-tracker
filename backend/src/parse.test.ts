import test from 'node:test'
import assert from 'node:assert/strict'
import { HttpError } from './http-error.js'
import { parseCreateTask, parseDateRange } from './parse.js'

const validTask = {
  tagId: 'study',
  title: 'Подготовить лабораторную',
  description: 'Проверить работу приложения',
  status: 'todo',
  dueDate: '2026-12-10',
  priority: 'medium',
}

test('parseCreateTask normalizes editable fields', () => {
  const result = parseCreateTask({ ...validTask, title: '  Лабораторная  ' })
  assert.equal(result.title, 'Лабораторная')
  assert.equal(result.tagId, 'study')
})

test('parseCreateTask rejects owner_id from browser', () => {
  assert.throws(
    () => parseCreateTask({ ...validTask, owner_id: 'another-user' }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400 &&
      error.fields?.owner_id !== undefined,
  )
})

test('parseCreateTask rejects invalid date and unsupported status', () => {
  assert.throws(
    () => parseCreateTask({ ...validTask, dueDate: '2026-02-30', status: 'unknown' }),
    (error: unknown) =>
      error instanceof HttpError &&
      error.status === 400 &&
      Boolean(error.fields?.dueDate) &&
      Boolean(error.fields?.status),
  )
})

test('parseDateRange includes valid period boundaries', () => {
  const range = parseDateRange({ from: '2026-12-01', to: '2026-12-31' })
  assert.equal(range.from, '2026-12-01')
  assert.equal(range.to, '2026-12-31')
  assert.match(range.today, /^\d{4}-\d{2}-\d{2}$/)
})

test('parseDateRange rejects reversed or overlong periods', () => {
  assert.throws(
    () => parseDateRange({ from: '2026-12-31', to: '2026-12-01' }),
    (error: unknown) => error instanceof HttpError && error.status === 400,
  )
  assert.throws(
    () => parseDateRange({ from: '2025-01-01', to: '2026-12-31' }),
    (error: unknown) => error instanceof HttpError && error.status === 400,
  )
})
