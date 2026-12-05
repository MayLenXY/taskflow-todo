import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MAX_TITLE_LENGTH, readTasks, saveTasks } from './tasks'

export function App() {
  const [state, setState] = useState(readTasks)
  const [title, setTitle] = useState('')
  const [view, setView] = useState<'active' | 'archive'>('active')
  const [storageError, setStorageError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setStorageError(!saveTasks(state))
  }, [state])

  const active = state.tasks.filter((task) => task.completedAt === null)
  const archived = state.tasks
    .filter((task) => task.completedAt !== null)
    .sort((a, b) => b.completedAt! - a.completedAt!)
  const visible = view === 'active' ? active : archived

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const task = { id: crypto.randomUUID(), title: trimmed, completedAt: null }
    setState((current) => ({ tasks: [...current.tasks, task] }))
    setTitle('')
    inputRef.current?.focus()
  }

  function changeCompletion(id: string, completed: boolean) {
    const completedAt = completed ? Date.now() : null
    setState((current) => ({
      tasks: current.tasks.map((task) => task.id === id ? { ...task, completedAt } : task),
    }))
  }

  function deleteTask(id: string) {
    setState((current) => ({ tasks: current.tasks.filter((task) => task.id !== id) }))
  }

  return (
    <main>
      <header><h1>Taskflow</h1></header>
      {storageError && <p role="status">Браузер не сохранил изменения. Задачи доступны до перезагрузки.</p>}

      <nav aria-label="Список задач">
        <button type="button" aria-pressed={view === 'active'} onClick={() => setView('active')}>Задачи</button>
        <button type="button" aria-pressed={view === 'archive'} onClick={() => setView('archive')}>Архив</button>
      </nav>

      {view === 'active' && (
        <form onSubmit={addTask}>
          <label htmlFor="task-title">Новая задача</label>
          <input
            ref={inputRef}
            id="task-title"
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
          />
          <button type="submit" disabled={!title.trim()}>Добавить</button>
        </form>
      )}

      {visible.length === 0 && <p>{view === 'active' ? 'Пока нет задач.' : 'Пока нет выполненных задач.'}</p>}
      <ul>
        {visible.map((task) => (
          <li key={task.id}>
            <button type="button" onClick={() => changeCompletion(task.id, view === 'active')}>
              {view === 'active' ? 'Готово' : 'Вернуть'}
            </button>
            <span>{task.title}</span>
            <button type="button" onClick={() => deleteTask(task.id)}>Удалить</button>
          </li>
        ))}
      </ul>
    </main>
  )
}
