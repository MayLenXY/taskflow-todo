import type { Task } from './model'

export const STORAGE_KEY = 'taskflow:tasks:v1'

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false
  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    (task.completedAt === null ||
      (typeof task.completedAt === 'number' && Number.isFinite(new Date(task.completedAt).getTime())))
  )
}

export function parseStoredTasks(saved: string | null): Task[] {
  if (saved === null) return []

  try {
    const state = JSON.parse(saved) as { tasks?: unknown[] } | null
    if (Array.isArray(state?.tasks)) {
      return state.tasks.filter(isTask).map((task) => ({
        ...task,
        note: typeof task.note === 'string' ? task.note : undefined,
      }))
    }
  } catch {
    // An unreadable payload is treated as an empty list.
  }

  return []
}

export function readTasks(): Task[] {
  try {
    return parseStoredTasks(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks }))
    return true
  } catch {
    return false
  }
}
