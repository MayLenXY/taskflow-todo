import { useLayoutEffect, useRef } from 'react'
import type { InterfaceCopy } from './i18n'
import type { Task } from './tasks/model'

type Props = {
  task: Task
  copy: InterfaceCopy['note']
  draft: string | undefined
  onDraftChange: (value: string) => void
  onSave: (value: string) => void
  onCancel: () => void
}

export function TaskDetails({ task, copy, draft, onDraftChange, onSave, onCancel }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const isEditing = draft !== undefined
  const wasEditing = useRef(isEditing)

  useLayoutEffect(() => {
    if (isEditing) editorRef.current?.focus()
    else if (wasEditing.current) editButtonRef.current?.focus()
    else headingRef.current?.focus()
    wasEditing.current = isEditing
  }, [isEditing])

  return (
    <section className="task-details panel" id="task-details" aria-labelledby="task-details-title">
      <h2 id="task-details-title" ref={headingRef} tabIndex={-1}>{task.title}</h2>
      {isEditing ? (
        <form className="note-editor" onSubmit={(event) => {
          event.preventDefault()
          onSave(draft)
        }}>
          <label htmlFor="task-note">{copy.label}</label>
          <textarea
            ref={editorRef}
            id="task-note"
            rows={5}
            placeholder={copy.placeholder}
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
          />
          <div className="detail-actions">
            <button type="submit" className="primary">{copy.save}</button>
            <button type="button" className="secondary-action" onClick={onCancel}>{copy.cancel}</button>
          </div>
        </form>
      ) : (
        <>
          {task.note && <p className="task-note">{task.note}</p>}
          <button
            ref={editButtonRef}
            type="button"
            className="secondary-action"
            onClick={() => onDraftChange(task.note ?? '')}
          >
            {task.note ? copy.edit : copy.add}
          </button>
        </>
      )}
    </section>
  )
}
