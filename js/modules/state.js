// Единое состояние данных: начальные массивы из data.js, поверх них — изменения из localStorage.
import { GAMES_DEF, NEWS_DEF, UPDATES_DEF } from '../data.js';
import { store } from './storage.js';

const load = (key, defaults) => {
  const saved = store.get(key, null);
  return Array.isArray(saved) ? saved : structuredClone(defaults);
};

export const state = {
  news: load('news', NEWS_DEF),
  updates: load('upd', UPDATES_DEF),
  games: load('games', GAMES_DEF),
  inbox: load('inbox', []),
};

const UNKNOWN_GAME = { id: '', name: 'Неизвестная игра', genre: '—', pat: 'stripes', color: '#444444', desc: '' };
export const findGame = (id) => state.games.find((g) => g.id === id) ?? UNKNOWN_GAME;

export const addInbox = (record) => {
  state.inbox = load('inbox', []);
  state.inbox.push({ ...record, when: new Date().toLocaleString('ru-RU') });
  store.set('inbox', state.inbox);
};
