// Главная: главная новость, три последних патча, свежие новости, форма подписки.
import { $, esc, fmtDate, byDate } from '../modules/utils.js';
import { state, findGame, addInbox } from '../modules/state.js';
import { newsCard, coverAttrs } from '../modules/cards.js';
import { validate, emailOk } from '../modules/validate.js';

export function init() {
  const news = [...state.news].sort(byDate);
  if (news.length) renderHero(news[0]);
  $('#latest').innerHTML = news.slice(1, 7).map(newsCard).join('');

  const form = $('#sub-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = $('#sub-status');
    status.textContent = '';
    const rules = [['email', emailOk, 'Введите email в формате name@example.com']];
    if (validate(form, rules)) {
      addInbox({ t: 'sub', email: form.elements.email.value.trim() });
      status.textContent = 'Спасибо, вы подписаны на сводки патчей.';
      form.reset();
    }
  });
}

function renderHero(top) {
  const g = findGame(top.game);
  const patches = [...state.updates].sort(byDate).slice(0, 3).map((u) => `
    <div class="c-patch-list__item">
      <span class="c-patch-list__ver">v${esc(u.ver)}</span>
      <span>${esc(findGame(u.game).name)}</span>
      <span class="c-meta">${esc(u.type)}, ${fmtDate(u.date)}</span>
    </div>`).join('');
  $('#hero').innerHTML = `
    <div ${coverAttrs(g, 'c-hero__lead')}>
      <div class="c-hero__panel">
        <p class="c-meta c-hero__meta"><span class="c-tag">${esc(top.cat)}</span>${esc(g.name)}, ${fmtDate(top.date)}</p>
        <h1 class="c-hero__title">${esc(top.title)}</h1>
        <p class="c-hero__text">${esc(top.summary)}</p>
        <a class="c-btn" href="article.html?id=${encodeURIComponent(top.id)}">Читать новость</a>
      </div>
    </div>
    <aside class="c-patch-list">
      <h2 class="c-patch-list__heading">Последние патчи</h2>${patches}
      <a href="updates.html">Все обновления</a>
    </aside>`;
}
