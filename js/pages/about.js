// Страница «О проекте»: форма обратной связи с проверкой полей.
import { $ } from '../modules/utils.js';
import { addInbox } from '../modules/state.js';
import { validate, emailOk } from '../modules/validate.js';

export function init() {
  const form = $('#contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = $('#contact-status');
    status.textContent = '';
    const rules = [
      ['name', (v) => v.length >= 2, 'Введите имя (минимум 2 символа)'],
      ['email', emailOk, 'Введите email в формате name@example.com'],
      ['text', (v) => v.length >= 10, 'Сообщение должно быть не короче 10 символов'],
    ];
    if (!validate(form, rules)) return;
    const { name, email, text } = form.elements;
    addInbox({ t: 'msg', name: name.value.trim(), email: email.value.trim(), text: text.value.trim() });
    status.textContent = 'Сообщение отправлено. Мы ответим на указанный email.';
    form.reset();
  });
}
