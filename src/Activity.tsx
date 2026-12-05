import { dateFormats, type InterfaceCopy, type Language } from './i18n'
import type { Task } from './tasks/model'
import { getWeeklyActivity } from './weeklyActivity'

export function Activity({ tasks, language, copy }: { tasks: Task[]; language: Language; copy: InterfaceCopy['activity'] }) {
  const { weekday, dayLabel } = dateFormats[language]
  const { days, total, max } = getWeeklyActivity(tasks, new Date())

  return (
    <section className="activity panel" aria-labelledby="activity-title">
      <h2 id="activity-title">{copy.title}</h2>
      <p className="activity-total"><strong>{total}</strong> {copy.completed}</p>
      <ol className="chart" aria-label={copy.chartLabel}>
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
