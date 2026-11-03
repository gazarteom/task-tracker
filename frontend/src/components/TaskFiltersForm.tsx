import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTags } from '../hooks/useTags'
import type { TaskFilters } from '../types/taskFilters'
import { emptyTaskFilters } from '../types/taskFilters'

type TaskFiltersFormProps = {
  value: TaskFilters
  pending: boolean
  onApply: (filters: TaskFilters) => void
}

export function TaskFiltersForm({
  value,
  pending,
  onApply,
}: TaskFiltersFormProps) {
  const [draft, setDraft] = useState(value)
  const { load } = useTags()
  const tags = load.status === 'success' ? load.data : []

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onApply({ ...draft, query: draft.query.trim() })
  }

  function reset() {
    setDraft(emptyTaskFilters)
    onApply(emptyTaskFilters)
  }

  return (
    <form className="filter-row" onSubmit={submit}>
      <label htmlFor="filter-query">Текст</label>
      <input
        id="filter-query"
        value={draft.query}
        maxLength={100}
        onChange={(event) => setDraft({ ...draft, query: event.target.value })}
      />

      <label htmlFor="filter-status">Статус</label>
      <select
        id="filter-status"
        value={draft.status}
        onChange={(event) => {
          const status = event.target.value
          if (
            status === 'all' ||
            status === 'todo' ||
            status === 'in_progress' ||
            status === 'done'
          ) {
            setDraft({ ...draft, status })
          }
        }}
      >
        <option value="all">Все</option>
        <option value="todo">Запланировано</option>
        <option value="in_progress">В работе</option>
        <option value="done">Готово</option>
      </select>

      <label htmlFor="filter-tag">Тег</label>
      <select
        id="filter-tag"
        value={draft.tagId}
        onChange={(event) => setDraft({ ...draft, tagId: event.target.value })}
      >
        <option value="all">Все</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.id}>
            {tag.name}
          </option>
        ))}
      </select>

      <button type="submit" disabled={pending}>
        {pending ? 'Ищем…' : 'Применить'}
      </button>
      <button type="button" onClick={reset} disabled={pending}>
        Сбросить
      </button>
    </form>
  )
}
