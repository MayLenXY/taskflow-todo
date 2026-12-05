import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getWeeklyActivity } from '../../src/weeklyActivity.ts'

test('weekly activity counts the latest seven calendar days across a year boundary', () => {
  const now = new Date(2026, 0, 3, 10)
  const completionDates = [
    new Date(2025, 11, 27, 23, 59),
    new Date(2025, 11, 28, 0),
    new Date(2026, 0, 2, 23, 59),
    new Date(2026, 0, 3, 0),
    new Date(2026, 0, 3, 8),
    new Date(2026, 0, 4, 0),
    null,
  ]
  const tasks = completionDates.map((date, index) => ({
    id: String(index),
    title: 'Task',
    completedAt: date?.getTime() ?? null,
  }))

  const result = getWeeklyActivity(tasks, now)

  assert.deepEqual(result.days.map((day) => day.date.getDate()), [28, 29, 30, 31, 1, 2, 3])
  assert.deepEqual(result.days.map((day) => day.count), [1, 0, 0, 0, 0, 1, 2])
  assert.equal(result.total, 4)
  assert.equal(result.max, 2)
})

test('empty activity still has seven days and a nonzero chart scale', () => {
  const result = getWeeklyActivity([], new Date(2026, 0, 3))

  assert.equal(result.total, 0)
  assert.equal(result.max, 1)
  assert.deepEqual(result.days.map((day) => day.count), [0, 0, 0, 0, 0, 0, 0])
})
