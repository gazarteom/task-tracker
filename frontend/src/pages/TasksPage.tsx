import { Link } from 'react-router'
import { TaskCard } from '../components/TaskCard'
import { TaskFiltersForm } from '../components/TaskFiltersForm'
import type { Task } from '../types/task'
import type { TaskFilters } from '../types/taskFilters'

type TasksLoad =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success' }

type TasksPageProps = {
  tasks: Task[]
  load: TasksLoad
  filters: TaskFilters
  onApply: (filters: TaskFilters) => void
  onRetry: () => void
}

export function TasksPage({
  tasks,
  load,
  filters,
  onApply,
  onRetry,
}: TasksPageProps) {
  const hasFilters =
    filters.query !== '' || filters.status !== 'all' || filters.tagId !== 'all'
  const pending = load.status === 'loading'

  return (
    <section>
      <h1>Мои задачи</h1>
      <Link to="/tasks/new">Добавить задачу</Link>
      <TaskFiltersForm value={filters} pending={pending} onApply={onApply} />
      {load.status === 'loading' && <p role="status">Загружаем задачи…</p>}
      {load.status === 'error' && (
        <div>
          <p role="alert">{load.message}</p>
          <button type="button" onClick={onRetry}>
            Повторить
          </button>
        </div>
      )}
      {load.status === 'success' && tasks.length === 0 && !hasFilters && (
        <p>
          Задач пока нет. <Link to="/tasks/new">Создайте первую</Link>.
        </p>
      )}
      {load.status === 'success' && tasks.length === 0 && hasFilters && (
        <div>
          <p>Совпадений нет.</p>
          <button type="button" onClick={() => onApply({ query: '', status: 'all', tagId: 'all' })}>
            Сбросить фильтры
          </button>
        </div>
      )}
      {load.status === 'success' && tasks.length > 0 && (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </section>
  )
}
