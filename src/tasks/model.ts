export type Task = {
  id: string
  title: string
  completedAt: number | null
  note?: string
}

export const MAX_TITLE_LENGTH = 160

export function createTask(id: string, title: string): Task | null {
  const trimmed = title.trim()
  return trimmed ? { id, title: trimmed, completedAt: null } : null
}
