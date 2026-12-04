// Проверка полей формы: правила задаются тройками [имя поля, функция-проверка, сообщение].
import { $ } from './utils.js';

export const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

export function validate(form, rules) {
  let valid = true;
  for (const [name, test, message] of rules) {
    const field = form.elements[name];
    const error = $(`[data-error-for="${name}"]`, form);
    const bad = !test(field.value.trim());
    if (error) error.textContent = bad ? message : '';
    field.setAttribute('aria-invalid', String(bad));
    if (bad) valid = false;
  }
  return valid;
}
