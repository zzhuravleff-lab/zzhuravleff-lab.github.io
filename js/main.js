// Точка входа: общий каркас + динамическая загрузка модуля текущей страницы.
import { initLayout } from './modules/layout.js';

const pages = {
  home: () => import('./pages/home.js'),
  news: () => import('./pages/news.js'),
  article: () => import('./pages/article.js'),
  updates: () => import('./pages/updates.js'),
  games: () => import('./pages/games.js'),
  about: () => import('./pages/about.js'),
  edit: () => import('./pages/editor.js'),
};

initLayout();
pages[document.body.dataset.page]?.().then((module) => module.init());
