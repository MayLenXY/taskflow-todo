import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTask } from '../../src/tasks/model.ts'
import { parseStoredTasks } from '../../src/tasks/storage.ts'

test('creating a task trims its title and rejects whitespace', () => {
  assert.equal(createTask('one', ' \t '), null)
  assert.deepEqual(createTask('two', '  Walk the dog  '), {
    id: 'two',
    title: 'Walk the dog',
    completedAt: null,
  })
})

test('an absent or unreadable payload produces an empty list', () => {
  for (const payload of [null, '', '{broken', 'null', '{"tasks":false}']) {
    assert.deepEqual(parseStoredTasks(payload), [])
  }
})

test('saved tasks without notes still load alongside tasks with notes', () => {
  const parsed = parseStoredTasks(JSON.stringify({
    focusedId: 'old',
    tasks: [
      { id: 'old', title: 'Old task', completedAt: null },
      { id: 'new', title: 'New task', completedAt: 123, note: 'One\nTwo' },
      { id: 'bad-note', title: 'Keep its title', completedAt: null, note: 42 },
      { id: 'bad-date', title: 'Skip it', completedAt: 9e15 },
      { id: 'bad-title', title: ' ', completedAt: null },
    ],
  }))

  assert.deepEqual(parsed.map((task) => [task.id, task.completedAt, task.note]), [
    ['old', null, undefined],
    ['new', 123, 'One\nTwo'],
    ['bad-note', null, undefined],
  ])
})
