// Поведение общего каркаса: переключатель темы, мобильное меню, кнопка «Наверх».
import { $ } from './utils.js';
import { store } from './storage.js';

export function initLayout() {
  const root = document.documentElement;
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = store.get('theme', prefersDark ? 'dark' : 'light');

  $('#theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('theme', next);
  });

  const nav = $('#nav');
  const burger = $('#nav-toggle');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('c-nav--open');
    burger.setAttribute('aria-expanded', String(open));
  });

  const up = $('#to-top');
  up.addEventListener('click', () => scrollTo({ top: 0 }));
  addEventListener('scroll', () => { up.hidden = scrollY <= 600; }, { passive: true });
}
