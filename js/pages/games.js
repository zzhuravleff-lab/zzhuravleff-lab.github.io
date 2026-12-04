// Каталог игр: плитки со счётчиками новостей и патчей.
import { $, esc } from '../modules/utils.js';
import { state } from '../modules/state.js';
import { coverAttrs } from '../modules/cards.js';

export function init() {
  $('#list').innerHTML = state.games.map((g) => {
    const newsCount = state.news.filter((n) => n.game === g.id).length;
    const updCount = state.updates.filter((u) => u.game === g.id).length;
    return `<article class="c-game-card">
      <div ${coverAttrs(g, 'c-game-card__cover')}><span class="c-cover__label">${esc(g.genre)}</span></div>
      <h3 class="c-game-card__title">${esc(g.name)}</h3>
      <p class="c-game-card__text">${esc(g.desc)}</p>
      <p class="c-meta c-game-card__meta">Новостей: ${newsCount}, обновлений: ${updCount}</p>
      <a href="news.html?game=${encodeURIComponent(g.id)}">Новости игры</a></article>`;
  }).join('');
}
