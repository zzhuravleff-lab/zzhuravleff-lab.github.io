// Вспомогательные функции: выбор элементов, экранирование, форматирование дат.
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

// Даты хранятся как «ГГГГ-ММ-ДД»; разбор и вывод в UTC исключают сдвиг на сутки.
export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// Сравнение для сортировки «сначала новые».
export const byDate = (a, b) => b.date.localeCompare(a.date);
