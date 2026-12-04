// Каталог новостей: поиск, фильтры по игре и категории, сортировка, избранное, «Показать ещё».
import { $, $$, esc, byDate } from '../modules/utils.js';
import { state, findGame } from '../modules/state.js';
import { store } from '../modules/storage.js';
import { newsCard, gameOptions } from '../modules/cards.js';

const PAGE_SIZE = 6;

export function init() {
  const categories = ['Все', ...new Set(state.news.map((n) => n.cat))];
  let category = 'Все';
  let shown = PAGE_SIZE;

  $('#cats').innerHTML = categories
    .map((c) => `<button class="c-chips__chip" type="button" aria-pressed="${c === 'Все'}">${esc(c)}</button>`)
    .join('');
  $('#game').innerHTML = gameOptions(state.games);
  const preset = new URLSearchParams(location.search).get('game');
  if (preset && findGame(preset).id) $('#game').value = preset;

  function draw() {
    const q = $('#q').value.trim().toLowerCase();
    const gameId = $('#game').value;
    const favs = store.get('favs', []);
    const onlyFav = $('#only-fav').checked;
    const result = state.news.filter((n) =>
      (category === 'Все' || n.cat === category) &&
      (!gameId || n.game === gameId) &&
      (!onlyFav || favs.includes(n.id)) &&
      (!q || `${n.title} ${n.summary} ${n.body.join(' ')}`.toLowerCase().includes(q)));
    result.sort((a, b) => ($('#sort').value === 'new' ? byDate(a, b) : byDate(b, a)));
    $('#count').textContent = `Найдено: ${result.length}`;
    $('#list').innerHTML = result.slice(0, shown).map(newsCard).join('') ||
      '<p class="c-empty">Ничего не найдено. Сбросьте фильтры или измените запрос.</p>';
    $('#more').hidden = result.length <= shown;
  }
  const redraw = () => { shown = PAGE_SIZE; draw(); };

  $('#q').addEventListener('input', redraw);
  ['game', 'sort', 'only-fav'].forEach((id) => $('#' + id).addEventListener('change', redraw));
  $('#cats').addEventListener('click', (e) => {
    const chip = e.target.closest('.c-chips__chip');
    if (!chip) return;
    category = chip.textContent;
    $$('.c-chips__chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    redraw();
  });
  $('#more').addEventListener('click', () => { shown += PAGE_SIZE; draw(); });
  draw();
}
