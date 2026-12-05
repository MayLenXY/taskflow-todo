import type { Task } from './tasks'

const weekday = new Intl.DateTimeFormat('ru', { weekday: 'short' })
const dayLabel = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', weekday: 'long' })

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function Activity({ tasks }: { tasks: Task[] }) {
  const today = new Date()
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index)
    return { date, key: dayKey(date), count: 0 }
  })
  const byDay = new Map(days.map((day) => [day.key, day]))

  for (const task of tasks) {
    if (task.completedAt === null) continue
    const day = byDay.get(dayKey(new Date(task.completedAt)))
    if (day) day.count += 1
  }

  const total = days.reduce((sum, day) => sum + day.count, 0)
  const max = Math.max(1, ...days.map((day) => day.count))

  return (
    <section className="activity panel" aria-labelledby="activity-title">
      <h2 id="activity-title">Последние 7 дней</h2>
      <p className="activity-total"><strong>{total}</strong> выполнено</p>
      <ol className="chart" aria-label="Количество выполненных задач по дням">
        {days.map((day, index) => (
          <li key={day.key} className={index === 6 ? 'chart-day is-today' : 'chart-day'}>
            <span className="sr-only">{dayLabel.format(day.date)}: {day.count}</span>
            <span className="chart-count" aria-hidden="true">{day.count}</span>
            <div className="chart-track" aria-hidden="true">
              <span className="chart-bar" style={{ height: `${day.count / max * 100}%` }} />
            </div>
            <span className="chart-label" aria-hidden="true">{weekday.format(day.date)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
