export type Task = {
  id: string
  title: string
  completedAt: number | null
}

export type TaskState = {
  tasks: Task[]
}

export const MAX_TITLE_LENGTH = 160
const STORAGE_KEY = 'taskflow:tasks:v1'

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

export function readTasks(): TaskState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const state = JSON.parse(saved) as Partial<TaskState> | null
      if (Array.isArray(state?.tasks)) {
        return { tasks: state.tasks.filter(isTask) }
      }
    }
  } catch {
    // The list can still be used with blocked or unreadable local storage.
  }

  return { tasks: [] }
}

export function saveTasks(state: TaskState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
