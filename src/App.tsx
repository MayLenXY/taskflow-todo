import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Archive, Check, CircleDot, ListTodo, Plus, RotateCcw, Target, Trash2 } from 'lucide-react'
import { Activity } from './Activity'
import { MAX_TITLE_LENGTH, STORAGE_KEY, newTaskId, readTasks, saveTasks, type Task, type TaskState } from './tasks'

const completedDate = new Intl.DateTimeFormat('ru', { dateStyle: 'medium' })

export function App() {
  const [state, setState] = useState(readTasks)
  const [title, setTitle] = useState('')
  const [view, setView] = useState<'active' | 'archive'>('active')
  const [storageError, setStorageError] = useState(false)
  const [removed, setRemoved] = useState<{ task: Task; index: number } | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  const focusHeadingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    function syncTasks(event: StorageEvent) {
      if (!storageError && (event.key === STORAGE_KEY || event.key === null)) {
        setState(readTasks())
      }
    }

    window.addEventListener('storage', syncTasks)
    return () => window.removeEventListener('storage', syncTasks)
  }, [storageError])

  const active = state.tasks.filter((task) => task.completedAt === null)
  const archived = state.tasks
    .filter((task): task is Task & { completedAt: number } => task.completedAt !== null)
    .sort((a, b) => b.completedAt - a.completedAt)
  const focused = active.find((task) => task.id === state.focusedId)

  function updateTasks(change: (current: TaskState) => TaskState) {
    const current = storageError ? state : readTasks()
    const next = change(current)
    setStorageError(!saveTasks(next))
    setState(next)
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    const task = { id: newTaskId(), title: trimmed, completedAt: null }
    updateTasks((current) => ({ ...current, tasks: [...current.tasks, task] }))
    setTitle('')
    setAnnouncement(`Добавлена задача: ${task.title}`)
    inputRef.current?.focus()
  }

  function changeCompletion(task: Task, completed: boolean) {
    const completedAt = completed ? Date.now() : null
    updateTasks((current) => ({
      tasks: current.tasks.map((item) => item.id === task.id ? { ...item, completedAt } : item),
      focusedId: completed && current.focusedId === task.id ? null : current.focusedId,
    }))
    setAnnouncement(completed ? `В архиве: ${task.title}` : `Возвращена задача: ${task.title}`)
    listHeadingRef.current?.focus({ preventScroll: true })
  }

  function chooseFocus(task: Task) {
    updateTasks((current) => ({ ...current, focusedId: task.id }))
    setAnnouncement(`В фокусе: ${task.title}`)
    focusHeadingRef.current?.focus()
  }

  function clearFocus() {
    updateTasks((current) => ({ ...current, focusedId: null }))
    setAnnouncement('Фокус снят')
    focusHeadingRef.current?.focus({ preventScroll: true })
  }

  function deleteTask(task: Task) {
    updateTasks((current) => {
      const index = current.tasks.findIndex((item) => item.id === task.id)
      if (index === -1) return current

      setRemoved({ task: current.tasks[index], index })
      return {
        tasks: current.tasks.filter((item) => item.id !== task.id),
        focusedId: current.focusedId === task.id ? null : current.focusedId,
      }
    })
    setAnnouncement(`Удалена задача: ${task.title}`)
    listHeadingRef.current?.focus({ preventScroll: true })
  }

  function undoDelete() {
    if (!removed) return
    updateTasks((current) => {
      const tasks = [...current.tasks]
      tasks.splice(removed.index, 0, removed.task)
      return { ...current, tasks }
    })
    setRemoved(null)
    setAnnouncement(`Удаление отменено: ${removed.task.title}`)
    listHeadingRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <strong className="brand">
            <span className="brand-mark"><ListTodo size={21} aria-hidden="true" /></span>
            Taskflow
          </strong>
          <nav className="navigation" aria-label="Список задач">
            <button type="button" aria-pressed={view === 'active'} onClick={() => setView('active')}>
              <ListTodo size={17} aria-hidden="true" /> Задачи
            </button>
            <button type="button" aria-pressed={view === 'archive'} onClick={() => setView('archive')}>
              <Archive size={16} aria-hidden="true" /> Архив
            </button>
          </nav>
        </div>
      </header>

      <main className="shell">
        <h1>{view === 'active' ? 'Мои задачи' : 'Архив'}</h1>
        <p className="sr-only" role="status">{announcement}</p>
        {storageError && <p className="notice" role="status">Браузер не сохранил изменения. Задачи доступны до перезагрузки.</p>}

        {view === 'active' ? (
          <div className="active-layout">
            <form className="composer" onSubmit={addTask}>
              <label className="sr-only" htmlFor="task-title">Новая задача</label>
              <input
                ref={inputRef}
                id="task-title"
                placeholder="Что нужно сделать?"
                value={title}
                maxLength={MAX_TITLE_LENGTH}
                onChange={(event) => setTitle(event.target.value)}
              />
              <button className="primary" type="submit" disabled={!title.trim()}>
                <Plus size={19} aria-hidden="true" /> Добавить
              </button>
            </form>

            <section className="focus-panel panel" aria-labelledby="focus-title">
              <h2 id="focus-title" ref={focusHeadingRef} tabIndex={-1}>
                <Target size={19} aria-hidden="true" /> В фокусе
              </h2>
              {focused ? (
                <>
                  <p className="focus-task">{focused.title}</p>
                  <div className="focus-actions">
                    <button className="primary" type="button" onClick={() => changeCompletion(focused, true)}>
                      <Check size={18} aria-hidden="true" /> Готово
                    </button>
                    <button className="clear-focus" type="button" onClick={clearFocus}>Снять фокус</button>
                  </div>
                </>
              ) : (
                <p className="focus-hint">Нажми на название задачи, чтобы держать её под рукой.</p>
              )}
            </section>

            <section className="task-panel panel" aria-labelledby="list-title">
              <div className="panel-heading">
                <h2 id="list-title" ref={listHeadingRef} tabIndex={-1}>Активные</h2>
                <span className="task-count">{active.length}</span>
              </div>
              {active.length === 0 && <p className="empty">Список пуст. Добавь задачу в поле выше.</p>}
              <ul className="task-list">
                {active.map((task) => (
                  <li className="task-row" key={task.id}>
                    <button className="mark-done icon-button" type="button" title="Завершить" aria-label={`Завершить: ${task.title}`} onClick={() => changeCompletion(task, true)}>
                      <span className="check-circle"><Check size={13} strokeWidth={2.6} aria-hidden="true" /></span>
                    </button>
                    <button
                      className="task-title"
                      type="button"
                      title={focused?.id === task.id ? 'В фокусе' : 'Поставить в фокус'}
                      aria-label={`В фокус: ${task.title}`}
                      aria-pressed={focused?.id === task.id}
                      onClick={() => chooseFocus(task)}
                    >
                      {task.title}
                      {focused?.id === task.id && <CircleDot size={15} aria-hidden="true" />}
                    </button>
                    <button className="delete-task icon-button" type="button" title="Удалить" aria-label={`Удалить: ${task.title}`} onClick={() => deleteTask(task)}>
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <div className="archive-layout">
            <section className="task-panel panel" aria-labelledby="archive-title">
              <div className="panel-heading">
                <h2 id="archive-title" ref={listHeadingRef} tabIndex={-1}>Выполненные</h2>
                <span className="task-count">{archived.length}</span>
              </div>
              {archived.length === 0 && <p className="empty">Здесь появятся выполненные задачи.</p>}
              <ul className="task-list">
                {archived.map((task) => (
                  <li className="task-row" key={task.id}>
                    <div className="archive-task">
                      <p>{task.title}</p>
                      <time dateTime={new Date(task.completedAt).toISOString()}>{completedDate.format(task.completedAt)}</time>
                    </div>
                    <button className="restore-task icon-button" type="button" title="Вернуть" aria-label={`Вернуть: ${task.title}`} onClick={() => changeCompletion(task, false)}>
                      <RotateCcw size={17} aria-hidden="true" />
                    </button>
                    <button className="delete-task icon-button" type="button" title="Удалить" aria-label={`Удалить: ${task.title}`} onClick={() => deleteTask(task)}>
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
            <Activity tasks={archived} />
          </div>
        )}

        {removed && (
          <div className="undo">
            <span>Задача удалена</span>
            <button type="button" onClick={undoDelete}>Отменить</button>
          </div>
        )}
      </main>
    </>
  )
}
