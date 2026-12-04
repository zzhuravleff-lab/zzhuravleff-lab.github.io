// Компоненты интерфейса в виде функций, возвращающих HTML-строки (все данные экранируются).
import { esc, fmtDate } from './utils.js';
import { findGame } from './state.js';

export const PATTERNS = [['stripes', 'Полосы'], ['dots', 'Точки'], ['zigzag', 'Зигзаг'], ['grid', 'Сетка'], ['check', 'Шахматка'], ['rings', 'Круги']];
const KNOWN = PATTERNS.map(([id]) => id);
const COLOR_RE = /^#[0-9a-f]{6}$/i;

// Атрибуты обложки: модификатор узора (из белого списка) и цвета через CSS-переменные.
export const coverAttrs = (game, base) => {
  const pat = KNOWN.includes(game.pat) ? game.pat : 'stripes';
  const color = COLOR_RE.test(game.color) ? game.color : '#444444';
  return `class="c-cover c-cover--${pat} ${base}" style="--cover-a:${color};--cover-b:color-mix(in srgb,${color} 70%,#fff)"`;
};

export function newsCard(n) {
  const g = findGame(n.game);
  const url = `article.html?id=${encodeURIComponent(n.id)}`;
  return `<article class="c-news-card">
  <a ${coverAttrs(g, 'c-news-card__cover')} href="${url}" aria-label="${esc(n.title)}"><span class="c-cover__label">${esc(g.name)}</span></a>
  <div class="c-news-card__body">
    <p class="c-meta c-news-card__meta"><span class="c-tag">${esc(n.cat)}</span>${fmtDate(n.date)}</p>
    <h3 class="c-news-card__title"><a class="c-news-card__link" href="${url}">${esc(n.title)}</a></h3>
    <p class="c-news-card__text">${esc(n.summary)}</p>
  </div></article>`;
}

export const gameOptions = (games) =>
  '<option value="">Все игры</option>' + games.map((g) => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('');
