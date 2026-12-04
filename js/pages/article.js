// Страница новости (id берётся из адресной строки): текст, избранное, комментарии, «Читайте также».
import { $, esc, fmtDate, byDate } from '../modules/utils.js';
import { state, findGame } from '../modules/state.js';
import { store } from '../modules/storage.js';
import { newsCard, coverAttrs } from '../modules/cards.js';
import { validate } from '../modules/validate.js';

export function init() {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const news = state.news.find((x) => x.id === id);
  const box = $('#article');
  if (!news) {
    box.innerHTML = '<h1>Новость не найдена</h1><p>Проверьте ссылку или откройте <a href="news.html">каталог новостей</a>.</p>';
    return;
  }
  const g = findGame(news.game);
  document.title = `${news.title} — PatchNotes`;
  box.innerHTML = `
    <div ${coverAttrs(g, 'c-article__cover')}><span class="c-cover__label">${esc(g.name)}</span></div>
    <p class="c-meta"><span class="c-tag">${esc(news.cat)}</span><a href="news.html?game=${encodeURIComponent(g.id)}">${esc(g.name)}</a>, ${fmtDate(news.date)}</p>
    <h1>${esc(news.title)}</h1>
    ${news.body.map((p) => `<p class="c-article__text">${esc(p)}</p>`).join('')}
    <p><button class="c-btn c-btn--ghost" id="fav-btn" type="button"></button></p>`;

  initFavorite(id);
  $('#related').innerHTML = state.news
    .filter((x) => x.id !== id && (x.game === news.game || x.cat === news.cat))
    .sort(byDate).slice(0, 3).map(newsCard).join('');
  initComments(id);
}

function initFavorite(id) {
  const btn = $('#fav-btn');
  const paint = () => {
    const on = store.get('favs', []).includes(id);
    btn.classList.toggle('c-btn--active', on);
    btn.textContent = on ? 'В избранном' : 'Добавить в избранное';
    btn.setAttribute('aria-pressed', String(on));
  };
  btn.addEventListener('click', () => {
    const favs = store.get('favs', []);
    store.set('favs', favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]);
    paint();
  });
  paint();
}

function initComments(id) {
  const key = `c${id}`;
  const list = $('#comments');
  const show = () => {
    const items = store.get(key, []);
    list.innerHTML = items.map((x) => `
      <div class="c-comment"><strong>${esc(x.name)}</strong> <span class="c-meta">${esc(x.when)}</span>
      <p class="c-comment__text">${esc(x.text)}</p></div>`).join('') ||
      '<p class="u-muted">Комментариев пока нет. Напишите первым.</p>';
  };
  show();
  const form = $('#cm-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const rules = [
      ['name', (v) => v.length >= 2, 'Введите имя (минимум 2 символа)'],
      ['text', (v) => v.length >= 3, 'Напишите комментарий (минимум 3 символа)'],
    ];
    if (!validate(form, rules)) return;
    const { name, text } = form.elements;
    store.set(key, [...store.get(key, []), { name: name.value.trim(), text: text.value.trim(), when: new Date().toLocaleDateString('ru-RU') }]);
    form.reset();
    show();
  });
}
