// Патчноуты: раскрывающиеся списки изменений с фильтром по игре.
import { $, esc, fmtDate, byDate } from '../modules/utils.js';
import { state, findGame } from '../modules/state.js';
import { gameOptions } from '../modules/cards.js';

export function init() {
  const select = $('#game');
  select.innerHTML = gameOptions(state.games);
  function draw() {
    const rows = state.updates.filter((u) => !select.value || u.game === select.value).sort(byDate);
    $('#list').innerHTML = rows.map((u, i) => `
      <details class="c-release"${i === 0 ? ' open' : ''}>
        <summary class="c-release__summary">
          <span class="c-release__ver">v${esc(u.ver)}</span><strong>${esc(findGame(u.game).name)}</strong>
          <span class="c-meta"><span class="c-tag">${esc(u.type)}</span>${fmtDate(u.date)}</span>
        </summary>
        <ul>${u.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </details>`).join('') || '<p class="c-empty">Для этой игры обновлений пока нет.</p>';
  }
  select.addEventListener('change', draw);
  draw();
}
