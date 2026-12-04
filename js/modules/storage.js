// Обёртка над localStorage: ошибки доступа (приватный режим, квота) не ломают интерфейс.
export const store = {
  get(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* хранилище недоступно: работаем только с данными в памяти */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* нечего удалять */
    }
  },
};
