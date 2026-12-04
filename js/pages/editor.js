// Демонстрационный редактор данных (CRUD): новости, патчноуты, игры, заявки. Данные — в localStorage.
import { $, esc, fmtDate, byDate } from '../modules/utils.js';
import { state, findGame } from '../modules/state.js';
import { store } from '../modules/storage.js';
import { PATTERNS } from '../modules/cards.js';
import { validate } from '../modules/validate.js';

const dateOk = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x);
const field = (n, l, t, o, min, list) => ({ n, l, t, o, min, list });
const gameList = () => state.games.map((g) => [g.id, g.name]);
const pairs = (arr) => arr.map((c) => [c, c]);

// Описание вкладок: колонки таблицы и поля формы задаются данными, а не отдельным кодом.
const TABS = {
  news: {
    name: 'Новости', one: 'новость', key: 'news', arr: () => state.news, sortable: true,
    head: ['Заголовок', 'Игра', 'Категория', 'Дата'], widths: '2fr 1fr 1fr 1fr',
    cols: (x) => [x.title, findGame(x.game).name, x.cat, fmtDate(x.date)],
    newId: (a) => Math.max(0, ...a.map((n) => n.id)) + 1,
    fields: [
      field('title', 'Заголовок', 'text', 0, 5), field('game', 'Игра', 'select', gameList),
      field('cat', 'Категория', 'select', () => pairs(['Релизы', 'Обновления', 'Индустрия', 'Киберспорт'])),
      field('date', 'Дата', 'date'), field('summary', 'Краткое описание', 'textarea', 0, 10),
      field('body', 'Текст (абзацы с новой строки)', 'textarea', 0, 20, 1),
    ],
  },
  upd: {
    name: 'Патчноуты', one: 'патчноут', key: 'upd', arr: () => state.updates, sortable: true,
    head: ['Версия', 'Игра', 'Тип', 'Дата'], widths: '1fr 1.5fr 1fr 1fr',
    cols: (x) => [`v${x.ver}`, findGame(x.game).name, x.type, fmtDate(x.date)],
    fields: [
      field('game', 'Игра', 'select', gameList), field('ver', 'Версия', 'text'),
      field('type', 'Тип', 'select', () => pairs(['Патч', 'Хотфикс', 'Крупное', 'Сезон'])),
      field('date', 'Дата', 'date'), field('changes', 'Изменения (по одному в строке)', 'textarea', 0, 3, 1),
    ],
  },
  games: {
    name: 'Игры', one: 'игру', key: 'games', arr: () => state.games,
    head: ['Название', 'Жанр', 'Узор', 'Новостей'], widths: '2fr 1.5fr 1fr 1fr',
    cols: (x) => [x.name, x.genre, (PATTERNS.find((p) => p[0] === x.pat) || ['', '—'])[1], state.news.filter((n) => n.game === x.id).length],
    newId: () => `g${Date.now().toString(36)}`,
    fields: [
      field('name', 'Название', 'text', 0, 2), field('genre', 'Жанр', 'text', 0, 2),
      field('pat', 'Узор обложки', 'select', () => PATTERNS), field('color', 'Цвет обложки', 'color'),
      field('desc', 'Описание', 'textarea', 0, 10),
    ],
  },
  inbox: {
    name: 'Заявки', key: 'inbox', readOnly: true, arr: () => state.inbox,
    head: ['Тип', 'Email', 'Сообщение', 'Дата'], widths: '1fr 1.5fr 2fr 1.3fr',
    cols: (x) => [x.t === 'sub' ? 'Подписка' : 'Сообщение', x.email, (x.name ? `${x.name}: ` : '') + (x.text || '—'), x.when],
  },
};

export function init() {
  let tab = 'news';
  let current = null; // индекс редактируемой записи или null при добавлении
  const dialog = $('#dlg');
  const form = $('#edit-form');
  const save = () => store.set(TABS[tab].key, TABS[tab].arr());

  function draw() {
    const t = TABS[tab];
    const q = $('#q').value.trim().toLowerCase();
    $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) =>
      `<button class="c-tabs__btn" type="button" data-tab="${k}" aria-pressed="${k === tab}">${v.name}<span class="c-tabs__count">${v.arr().length}</span></button>`).join('');
    $('#add').hidden = Boolean(t.readOnly);
    const rows = t.arr().map((x, i) => [x, i]).filter(([x]) => !q || t.cols(x).join(' ').toLowerCase().includes(q));
    if (t.sortable) rows.sort((a, b) => byDate(a[0], b[0]));
    const row = (cells, actions, head) =>
      `<div class="c-table__row${head ? ' c-table__row--head' : ''}" style="--cols:${t.widths} auto">${cells.map((v, i) =>
        `<span class="c-table__cell${i ? ' c-table__cell--secondary' : ''}">${esc(v)}</span>`).join('')}<span class="c-table__actions">${actions}</span></div>`;
    const buttons = (i) => (t.readOnly ? '' : `<button class="c-btn c-btn--ghost c-btn--small" type="button" data-action="edit" data-index="${i}">Изменить</button>`) +
      `<button class="c-btn c-btn--ghost c-btn--small" type="button" data-action="del" data-index="${i}">Удалить</button>`;
    $('#tbl').innerHTML = row(t.head, '', true) +
      (rows.map(([x, i]) => row(t.cols(x), buttons(i))).join('') || '<p class="c-empty">Ничего не найдено.</p>');
  }

  function openDialog(index) {
    const t = TABS[tab];
    current = index;
    const d = index == null ? { date: new Date().toISOString().slice(0, 10), color: '#2A5BD7', pat: 'stripes' } : t.arr()[index];
    const control = (x) => {
      const value = x.list ? (d[x.n] || []).join('\n') : (d[x.n] ?? '');
      if (x.t === 'select') {
        return `<select class="c-input" name="${x.n}">${x.o().map((o) => `<option value="${esc(o[0])}"${o[0] === d[x.n] ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
      }
      if (x.t === 'textarea') return `<textarea class="c-input" name="${x.n}" rows="${x.list ? 6 : 3}">${esc(value)}</textarea>`;
      return `<input class="c-input" name="${x.n}" type="${x.t}" value="${esc(value)}">`;
    };
    form.innerHTML = `<h2>${index == null ? 'Добавить' : 'Изменить'}: ${t.one}</h2>` +
      t.fields.map((x) => `<label class="c-form__field">${x.l}${control(x)}<span class="c-form__error" data-error-for="${x.n}"></span></label>`).join('') +
      '<p><button class="c-btn" type="submit">Сохранить</button> <button class="c-btn c-btn--ghost" type="button" id="cancel">Отмена</button></p>';
    $('#cancel').addEventListener('click', () => dialog.close());
    dialog.showModal();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = TABS[tab];
    const rules = t.fields.map((x) => [x.n,
      x.t === 'date' ? dateOk : (v) => v.length >= (x.min || 1),
      x.t === 'date' ? 'Укажите дату' : x.min > 1 ? `${x.l}: минимум ${x.min} симв.` : 'Заполните поле']);
    if (!validate(form, rules)) return;
    const arr = t.arr();
    const rec = current == null ? {} : { ...arr[current] };
    t.fields.forEach((x) => {
      const v = form.elements[x.n].value.trim();
      rec[x.n] = x.list ? v.split(/\n+/).map((s) => s.trim()).filter(Boolean) : v;
    });
    if (current == null && t.newId) rec.id = t.newId(arr);
    if (current == null) arr.push(rec); else arr[current] = rec;
    save(); dialog.close(); draw();
  });

  $('#tbl').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const t = TABS[tab];
    const arr = t.arr();
    const index = Number(btn.dataset.index);
    if (btn.dataset.action === 'edit') return openDialog(index);
    if (tab === 'games' && (state.news.some((n) => n.game === arr[index].id) || state.updates.some((u) => u.game === arr[index].id))) {
      return alert('У этой игры есть новости или патчноуты. Сначала удалите их или переназначьте на другую игру.');
    }
    if (confirm('Удалить запись? Действие нельзя отменить.')) { arr.splice(index, 1); save(); draw(); }
  });
  $('#tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.c-tabs__btn');
    if (!btn) return;
    tab = btn.dataset.tab; $('#q').value = ''; draw();
  });
  $('#q').addEventListener('input', draw);
  $('#add').addEventListener('click', () => openDialog(null));
  $('#reset').addEventListener('click', () => {
    if (confirm('Вернуть исходные новости, патчноуты и игры? Ваши изменения будут удалены.')) {
      ['news', 'upd', 'games'].forEach((k) => store.remove(k));
      location.reload();
    }
  });
  draw();
}
