export type Task = {
  id: string
  title: string
  completedAt: number | null
}

export type TaskState = {
  tasks: Task[]
  focusedId: string | null
}

export const MAX_TITLE_LENGTH = 160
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

export function readTasks(): TaskState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const state = JSON.parse(saved) as Partial<TaskState> | null
      if (Array.isArray(state?.tasks)) {
        const tasks = state.tasks.filter(isTask)
        const focusedTask = tasks.find((task) => task.id === state.focusedId && task.completedAt === null)
        return { tasks, focusedId: focusedTask?.id ?? null }
      }
    }
  } catch {
    // The list can still be used with blocked or unreadable local storage.
  }

  return { tasks: [], focusedId: null }
}

export function newTaskId(): string {
  const numbers = crypto.getRandomValues(new Uint32Array(4))
  return Array.from(numbers, (number) => number.toString(16).padStart(8, '0')).join('')
}

export function saveTasks(state: TaskState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
