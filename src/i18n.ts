export type Language = 'ru' | 'en'

const STORAGE_KEY = 'taskflow:language'

export function readLanguage(): Language {
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'en') return 'en'
  } catch {
    // The interface remains available when storage is blocked.
  }
  return 'ru'
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // The selected language still applies to the current page.
  }
}

export const messages = {
  ru: {
    pageTitle: 'Taskflow — список задач',
    description: 'Taskflow — личный список задач с заметками и архивом.',
    languageSwitch: 'Переключить язык на английский (EN)',
    navigation: 'Список задач',
    tasks: 'Задачи',
    myTasks: 'Мои задачи',
    archive: 'Архив',
    active: 'Активные',
    completed: 'Выполненные',
    newTask: 'Новая задача',
    taskPlaceholder: 'Что нужно сделать?',
    add: 'Добавить',
    completeTask: 'Завершить',
    restoreTask: 'Вернуть',
    deleteTask: 'Удалить',
    emptyTasks: 'Список пуст. Добавь задачу в поле выше.',
    emptyArchive: 'Здесь появятся выполненные задачи.',
    deleted: 'Задача удалена',
    undo: 'Отменить',
    storageError: 'Браузер не сохранил изменения. Задачи доступны до перезагрузки.',
    theme: {
      label: 'Тёмная тема',
      enableLight: 'Включить светлую тему',
      enableDark: 'Включить тёмную тему',
    },
    note: {
      label: 'Заметка',
      placeholder: 'Добавь подробности задачи',
      add: 'Добавить заметку',
      edit: 'Редактировать',
      save: 'Сохранить',
      cancel: 'Отмена',
    },
    activity: {
      title: 'Последние 7 дней',
      completed: 'выполнено',
      chartLabel: 'Количество выполненных задач по дням',
    },
    announcements: {
      added: 'Добавлена задача',
      completed: 'В архиве',
      restored: 'Возвращена задача',
      noteSaved: 'Заметка сохранена',
      deleted: 'Удалена задача',
      deleteUndone: 'Удаление отменено',
    },
  },
  en: {
    pageTitle: 'Taskflow — to-do list',
    description: 'Taskflow is a personal to-do list with task notes and an archive.',
    languageSwitch: 'Switch language to Russian (RU)',
    navigation: 'Task navigation',
    tasks: 'Tasks',
    myTasks: 'My tasks',
    archive: 'Archive',
    active: 'Active',
    completed: 'Completed',
    newTask: 'New task',
    taskPlaceholder: 'What needs to be done?',
    add: 'Add',
    completeTask: 'Complete',
    restoreTask: 'Restore',
    deleteTask: 'Delete',
    emptyTasks: 'Your list is empty. Add a task above.',
    emptyArchive: 'Completed tasks will appear here.',
    deleted: 'Task deleted',
    undo: 'Undo',
    storageError: 'Your browser couldn’t save the changes. Tasks are available until you reload.',
    theme: {
      label: 'Dark mode',
      enableLight: 'Switch to light mode',
      enableDark: 'Switch to dark mode',
    },
    note: {
      label: 'Note',
      placeholder: 'Add details about this task',
      add: 'Add a note',
      edit: 'Edit note',
      save: 'Save',
      cancel: 'Cancel',
    },
    activity: {
      title: 'Last 7 days',
      completed: 'completed',
      chartLabel: 'Number of tasks completed each day',
    },
    announcements: {
      added: 'Task added',
      completed: 'Task completed',
      restored: 'Task restored',
      noteSaved: 'Note saved',
      deleted: 'Task deleted',
      deleteUndone: 'Deletion undone',
    },
  },
}

export type InterfaceCopy = typeof messages[Language]

function createDateFormats(locale: string) {
  return {
    completedDate: new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    dayLabel: new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', weekday: 'long' }),
  }
}

export const dateFormats = {
  ru: createDateFormats('ru-RU'),
  en: createDateFormats('en-US'),
}
