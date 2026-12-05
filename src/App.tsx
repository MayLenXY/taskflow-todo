import { useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { Archive, Check, ChevronRight, ListTodo, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Activity } from './Activity'
import { TaskDetails } from './TaskDetails'
import { ThemeToggle } from './ThemeToggle'
import { dateFormats, messages, readLanguage, saveLanguage } from './i18n'
import { MAX_TITLE_LENGTH, type Task } from './tasks/model'
import { useTasks } from './tasks/useTasks'

function getView() {
  return location.hash === '#archive' ? 'archive' : 'active'
}

function subscribeToView(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const compactLayout = matchMedia('(max-width: 740px)')

function subscribeToLayout(listener: () => void) {
  compactLayout.addEventListener('change', listener)
  return () => compactLayout.removeEventListener('change', listener)
}

function getCompactLayout() {
  return compactLayout.matches
}

export function App() {
  const taskList = useTasks()
  const { active, archived, storageError, removed } = taskList
  const [language, setLanguage] = useState(readLanguage)
  const [title, setTitle] = useState('')
  const view = useSyncExternalStore(subscribeToView, getView)
  const inlineDetails = useSyncExternalStore(subscribeToLayout, getCompactLayout)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [announcement, setAnnouncement] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const listHeadingRef = useRef<HTMLHeadingElement>(null)
  const copy = messages[language]
  const nextLanguage = language === 'ru' ? 'en' : 'ru'
  const { completedDate } = dateFormats[language]

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.title = copy.pageTitle
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (description) description.content = copy.description
  }, [language, copy])

  const selected = (view === 'active' ? active : archived).find((task) => task.id === selectedId)
  const selectedDraft = selected ? drafts[selected.id] : undefined

  function toggleLanguage() {
    setLanguage(nextLanguage)
    saveLanguage(nextLanguage)
    setAnnouncement('')
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const task = taskList.add(title)
    if (!task) return
    setTitle('')
    setAnnouncement(`${copy.announcements.added}: ${task.title}`)
    inputRef.current?.focus()
  }

  function changeCompletion(task: Task, completed: boolean) {
    taskList.setCompleted(task.id, completed)
    const message = completed ? copy.announcements.completed : copy.announcements.restored
    setAnnouncement(`${message}: ${task.title}`)
    listHeadingRef.current?.focus({ preventScroll: true })
  }

  function toggleDetails(task: Task) {
    setSelectedId((id) => id === task.id ? null : task.id)
  }

  function clearDraft(id: string) {
    setDrafts((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  function saveNote(task: Task, value: string) {
    taskList.saveNote(task.id, value)
    clearDraft(task.id)
    setAnnouncement(`${copy.announcements.noteSaved}: ${task.title}`)
  }

  function deleteTask(task: Task) {
    taskList.remove(task.id)
    setAnnouncement(`${copy.announcements.deleted}: ${task.title}`)
    listHeadingRef.current?.focus({ preventScroll: true })
  }

  const details = selected && (
    <TaskDetails
      key={selected.id}
      task={selected}
      copy={copy.note}
      draft={selectedDraft}
      onDraftChange={(value) => setDrafts((current) => ({ ...current, [selected.id]: value }))}
      onSave={(value) => saveNote(selected, value)}
      onCancel={() => clearDraft(selected.id)}
    />
  )

  function undoDelete() {
    const task = taskList.undoRemove()
    if (!task) return
    setAnnouncement(`${copy.announcements.deleteUndone}: ${task.title}`)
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
          <div className="header-actions">
            <nav className="navigation" aria-label={copy.navigation}>
              <a href="#tasks" aria-current={view === 'active' ? 'page' : undefined}>
                <ListTodo size={17} aria-hidden="true" /> {copy.tasks}
              </a>
              <a href="#archive" aria-current={view === 'archive' ? 'page' : undefined}>
                <Archive size={16} aria-hidden="true" /> {copy.archive}
              </a>
            </nav>
            <div className="header-preferences">
              <button
                type="button"
                className="language-toggle icon-button"
                aria-label={copy.languageSwitch}
                title={copy.languageSwitch}
                onClick={toggleLanguage}
              >
                {nextLanguage.toUpperCase()}
              </button>
              <ThemeToggle copy={copy.theme} />
            </div>
          </div>
        </div>
      </header>

      <main className="shell">
        <h1>{view === 'active' ? copy.myTasks : copy.archive}</h1>
        <p className="sr-only" role="status">{announcement}</p>
        {storageError && <p className="notice" role="status">{copy.storageError}</p>}

        {view === 'active' ? (
          <div className="active-layout">
            <form className="composer" onSubmit={addTask}>
              <label className="sr-only" htmlFor="task-title">{copy.newTask}</label>
              <input
                ref={inputRef}
                id="task-title"
                placeholder={copy.taskPlaceholder}
                value={title}
                maxLength={MAX_TITLE_LENGTH}
                onChange={(event) => setTitle(event.target.value)}
              />
              <button className="primary" type="submit" disabled={!title.trim()}>
                <Plus size={19} aria-hidden="true" /> {copy.add}
              </button>
            </form>

            <section className="task-panel panel" aria-labelledby="list-title">
              <div className="panel-heading">
                <h2 id="list-title" ref={listHeadingRef} tabIndex={-1}>{copy.active}</h2>
                <span className="task-count">{active.length}</span>
              </div>
              {active.length === 0 && <p className="empty">{copy.emptyTasks}</p>}
              <ul className="task-list">
                {active.map((task) => (
                  <li key={task.id}>
                    <div className="task-row">
                      <button className="mark-done icon-button" type="button" title={copy.completeTask} aria-label={`${copy.completeTask}: ${task.title}`} onClick={() => changeCompletion(task, true)}>
                        <span className="check-circle"><Check size={13} strokeWidth={2.6} aria-hidden="true" /></span>
                      </button>
                      <button
                        className="task-title"
                        type="button"
                        aria-expanded={selected?.id === task.id}
                        aria-controls={selected?.id === task.id ? 'task-details' : undefined}
                        onClick={() => toggleDetails(task)}
                      >
                        {task.title}
                        <ChevronRight size={15} aria-hidden="true" />
                      </button>
                      <button className="delete-task icon-button" type="button" title={copy.deleteTask} aria-label={`${copy.deleteTask}: ${task.title}`} onClick={() => deleteTask(task)}>
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                    {inlineDetails && selected?.id === task.id && details}
                  </li>
                ))}
              </ul>
            </section>
            {!inlineDetails && details}
          </div>
        ) : (
          <div className="archive-layout">
            <section className="task-panel panel" aria-labelledby="archive-title">
              <div className="panel-heading">
                <h2 id="archive-title" ref={listHeadingRef} tabIndex={-1}>{copy.completed}</h2>
                <span className="task-count">{archived.length}</span>
              </div>
              {archived.length === 0 && <p className="empty">{copy.emptyArchive}</p>}
              <ul className="task-list">
                {archived.map((task) => (
                  <li key={task.id}>
                    <div className="task-row">
                      <div className="archive-task">
                        <button
                          className="task-title"
                          type="button"
                          aria-expanded={selected?.id === task.id}
                          aria-controls={selected?.id === task.id ? 'task-details' : undefined}
                          onClick={() => toggleDetails(task)}
                        >
                          {task.title}
                          <ChevronRight size={15} aria-hidden="true" />
                        </button>
                        <time dateTime={new Date(task.completedAt).toISOString()}>{completedDate.format(task.completedAt)}</time>
                      </div>
                      <button className="restore-task icon-button" type="button" title={copy.restoreTask} aria-label={`${copy.restoreTask}: ${task.title}`} onClick={() => changeCompletion(task, false)}>
                        <RotateCcw size={17} aria-hidden="true" />
                      </button>
                      <button className="delete-task icon-button" type="button" title={copy.deleteTask} aria-label={`${copy.deleteTask}: ${task.title}`} onClick={() => deleteTask(task)}>
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                    {inlineDetails && selected?.id === task.id && details}
                  </li>
                ))}
              </ul>
            </section>
            <div className="archive-sidebar">
              {!inlineDetails && details}
              <Activity tasks={archived} language={language} copy={copy.activity} />
            </div>
          </div>
        )}

        {removed && (
          <div className="undo">
            <span>{copy.deleted}</span>
            <button type="button" onClick={undoDelete}>{copy.undo}</button>
          </div>
        )}
      </main>
    </>
  )
}
