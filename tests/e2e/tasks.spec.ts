import { expect, test, type Page } from '@playwright/test'

async function addTask(page: Page, title: string) {
  const field = page.getByRole('textbox', { name: 'Новая задача' })
  await field.fill(title)
  await field.press('Enter')
}

test('create, complete, restore and delete tasks with persistence', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-07-14T12:00:00Z'))
  await page.goto('/')
  const field = page.getByRole('textbox', { name: 'Новая задача' })
  const add = page.getByRole('button', { name: 'Добавить', exact: true })
  await expect(add).toBeDisabled()
  await field.fill('   ')
  await field.press('Enter')
  await expect(add).toBeDisabled()
  await expect(page.getByText('Список пуст.', { exact: false })).toBeVisible()

  await addTask(page, '  Тренировка  ')
  await field.fill('Прогулка')
  await expect(add).toBeEnabled()
  await add.click()
  await expect(add).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Тренировка', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Прогулка', exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Завершить: Тренировка' }).click()
  await expect(page.getByRole('button', { name: 'Тренировка', exact: true })).toHaveCount(0)
  await page.getByRole('link', { name: 'Архив' }).click()
  await expect(page.locator('.chart-day.is-today .chart-count')).toHaveText('1')
  await page.reload()
  await expect(page.getByRole('link', { name: 'Архив' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('button', { name: 'Вернуть: Тренировка' }).click()
  await expect(page.locator('.chart-day.is-today .chart-count')).toHaveText('0')
  await page.getByRole('link', { name: 'Задачи' }).click()

  const workout = page.getByRole('button', { name: 'Тренировка', exact: true })
  const remove = page.getByRole('button', { name: 'Удалить: Тренировка' })
  await expect(workout).toBeVisible()
  await remove.click()
  await expect(workout).toHaveCount(0)
  await page.getByRole('button', { name: 'Отменить' }).click()
  await expect(workout).toBeVisible()
  await remove.click()
  await page.reload()
  await expect(workout).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Прогулка', exact: true })).toBeVisible()
})

test('save and cancel notes, keeping saved notes in the archive', async ({ page }) => {
  await page.goto('/')
  await addTask(page, 'Тренировка')
  await addTask(page, 'Прогулка')
  const workout = page.getByRole('button', { name: 'Тренировка', exact: true })
  const details = page.locator('#task-details')
  const editor = page.getByRole('textbox', { name: 'Заметка' })
  const exercises = 'Приседания — 3 × 10\nОтжимания — 3 × 8'

  await workout.click()
  await expect(details.getByRole('heading')).toBeFocused()
  await expect(details.getByRole('button')).toHaveCount(1)
  await details.getByRole('button', { name: 'Добавить заметку' }).click()
  await expect(editor).toBeFocused()
  await editor.fill(exercises)
  await page.getByRole('button', { name: 'Прогулка', exact: true }).click()
  await workout.click()
  await expect(editor).toHaveValue(exercises)
  await details.getByRole('button', { name: 'Сохранить' }).click()
  await expect(details.getByRole('button', { name: 'Редактировать' })).toBeFocused()

  await details.getByRole('button', { name: 'Редактировать' }).click()
  await editor.fill('Отменённый текст')
  await details.getByRole('button', { name: 'Отмена' }).click()
  await expect(details.locator('.task-note')).toHaveJSProperty('textContent', exercises)
  await page.reload()
  await workout.click()
  await expect(details.locator('.task-note')).toHaveJSProperty('textContent', exercises)
  await page.getByRole('button', { name: 'Завершить: Тренировка' }).click()
  await page.getByRole('link', { name: 'Архив' }).click()
  await page.reload()
  await workout.click()
  await expect(details.locator('.task-note')).toHaveJSProperty('textContent', exercises)

  await details.getByRole('button', { name: 'Редактировать' }).click()
  await editor.clear()
  await details.getByRole('button', { name: 'Сохранить' }).click()
  await expect(details.getByRole('button', { name: 'Добавить заметку' })).toBeVisible()
})

test('updates from two tabs preserve both tasks and saved notes', async ({ page, context }) => {
  const second = await context.newPage()
  await page.goto('/')
  await second.goto('/')
  await addTask(page, 'Первая задача')
  await addTask(second, 'Вторая задача')
  await page.getByRole('button', { name: 'Первая задача', exact: true }).click()
  await page.getByRole('button', { name: 'Добавить заметку' }).click()
  await page.getByRole('textbox', { name: 'Заметка' }).fill('Одна заметка')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await second.getByRole('button', { name: 'Первая задача', exact: true }).click()
  await expect(second.locator('.task-note')).toHaveText('Одна заметка')
  await second.reload()
  await expect(second.getByRole('button', { name: 'Первая задача', exact: true })).toBeVisible()
  await expect(second.getByRole('button', { name: 'Вторая задача', exact: true })).toBeVisible()
})

test('the list remains usable and warns when storage rejects writes', async ({ page }) => {
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (this: Storage, key, value) {
      if (key === 'taskflow:tasks:v1') throw new DOMException('Storage is full', 'QuotaExceededError')
      setItem.call(this, key, value)
    }
  })

  await page.goto('/')
  await addTask(page, 'Первая задача')
  await addTask(page, 'Вторая задача')
  await expect(page.getByText('Браузер не сохранил изменения.', { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Первая задача', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Вторая задача', exact: true })).toBeVisible()
})
