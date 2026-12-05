import type { Task } from './tasks/model'

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function getWeeklyActivity(tasks: readonly Task[], today: Date) {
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

  return {
    days,
    total: days.reduce((sum, day) => sum + day.count, 0),
    max: Math.max(1, ...days.map((day) => day.count)),
  }
}
