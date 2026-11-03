import type { Task } from './task'

export type TaskFilters = {
  query: string
  status: 'all' | Task['status']
  tagId: 'all' | string
}

export const emptyTaskFilters: TaskFilters = {
  query: '',
  status: 'all',
  tagId: 'all',
}
