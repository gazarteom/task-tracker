import { supabase } from '../lib/supabase'
import type { Task, TaskDraft, TaskStatus } from '../types/task'
import type { TaskFilters } from '../types/taskFilters'
import { emptyTaskFilters } from '../types/taskFilters'

type TaskRow = {
  id: string
  owner_id: string
  tag_id: string
  title: string
  description: string
  status: TaskStatus
  due_date: string
  priority: Task['priority']
  created_at: string
  tags: { id: string; name: string } | null
}

const taskColumns = `
  id, owner_id, tag_id, title, description,
  status, due_date, priority, created_at,
  tags(id, name)
`

function fromRow(row: TaskRow): Task {
  if (!row.tags) {
    throw new Error('У задачи нет связанного тега.')
  }
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    dueDate: row.due_date,
    priority: row.priority,
    tag: row.tag_id,
    tagName: row.tags.name,
  }
}

function toWrite(draft: TaskDraft) {
  return {
    tag_id: draft.tag,
    title: draft.title.trim(),
    description: draft.description.trim(),
    status: draft.status,
    due_date: draft.dueDate,
    priority: draft.priority,
  }
}

export async function getTasks(
  filters: TaskFilters = emptyTaskFilters,
): Promise<Task[]> {
  let request = supabase
    .from('tasks')
    .select(taskColumns)
    .order('created_at', { ascending: false })

  const query = filters.query.trim().slice(0, 100)
  if (query) request = request.ilike('title', `%${query}%`)
  if (filters.status !== 'all') request = request.eq('status', filters.status)
  if (filters.tagId !== 'all') request = request.eq('tag_id', filters.tagId)

  const { data, error } = await request.overrideTypes<TaskRow[], { merge: false }>()
  if (error) throw new Error(`Не удалось загрузить задачи: ${error.message}`)
  return data.map(fromRow)
}

export async function createTask(draft: TaskDraft): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(toWrite(draft))
    .select(taskColumns)
    .single()
    .overrideTypes<TaskRow, { merge: false }>()

  if (error) throw new Error(`Не удалось создать задачу: ${error.message}`)
  return fromRow(data)
}

export async function updateTask(id: string, draft: TaskDraft): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update(toWrite(draft))
    .eq('id', id)
  if (error) throw new Error(`Не удалось изменить задачу: ${error.message}`)
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw new Error(`Не удалось удалить задачу: ${error.message}`)
}
