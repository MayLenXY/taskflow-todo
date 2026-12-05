import { useEffect, useState } from 'react'
import { createTask, type Task } from './model'
import { readTasks, saveTasks, STORAGE_KEY } from './storage'

type RemovedTask = { task: Task; index: number }

export function useTasks() {
  const [tasks, setTasks] = useState(readTasks)
  const [storageError, setStorageError] = useState(false)
  const [removed, setRemoved] = useState<RemovedTask | null>(null)

  useEffect(() => {
    function syncTasks(event: StorageEvent) {
      if (!storageError && (event.key === STORAGE_KEY || event.key === null)) {
        setTasks(readTasks())
      }
    }

    window.addEventListener('storage', syncTasks)
    return () => window.removeEventListener('storage', syncTasks)
  }, [storageError])

  function updateTasks(change: (tasks: Task[]) => Task[]) {
    const current = storageError ? tasks : readTasks()
    const next = change(current)
    setStorageError(!saveTasks(next))
    setTasks(next)
  }

  function add(title: string) {
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), (number) =>
      number.toString(16).padStart(8, '0')).join('')
    const task = createTask(id, title)
    if (task) updateTasks((current) => [...current, task])
    return task
  }

  function setCompleted(id: string, completed: boolean) {
    const completedAt = completed ? Date.now() : null
    updateTasks((current) => current.map((task) => task.id === id ? { ...task, completedAt } : task))
  }

  function saveNote(id: string, draft: string) {
    const note = draft.trim() || undefined
    updateTasks((current) => current.map((task) => task.id === id ? { ...task, note } : task))
  }

  function remove(id: string) {
    updateTasks((current) => {
      const index = current.findIndex((task) => task.id === id)
      if (index === -1) return current

      setRemoved({ task: current[index], index })
      return current.filter((task) => task.id !== id)
    })
  }

  function undoRemove() {
    if (!removed) return null
    updateTasks((current) => {
      const next = [...current]
      next.splice(removed.index, 0, removed.task)
      return next
    })
    setRemoved(null)
    return removed.task
  }

  const active = tasks.filter((task) => task.completedAt === null)
  const archived = tasks
    .filter((task): task is Task & { completedAt: number } => task.completedAt !== null)
    .sort((a, b) => b.completedAt - a.completedAt)

  return { active, archived, storageError, removed, add, setCompleted, saveNote, remove, undoRemove }
}
