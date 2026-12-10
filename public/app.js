import { marked } from '/vendor/marked.js';
import DOMPurify from '/vendor/purify.js';
import { categoryIcons, categoryIntros, matchesArticle, sortArticles, visibleArticles, categoryCounts, relatedArticles, splitSpoilers } from './library.js';
import { renderCatalogView } from './catalog-view.js';
import { renderHomeView } from './home-view.js';
import { renderArticleView, articleMarkdown } from './article-view.js';
import { mapView, recipesView } from './tools-view.js';
import { renderFactoryHelper, candidatesFor, suggestGuess, validAttempt } from './factory-helper.js';
import { itemIcon } from './item-icons.js';

const $ = (selector, root = document) => root.querySelector(selector);
const main = $('#main');
const modal = $('#modal');
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const readLocal = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const writeLocal = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { } };
const storedSaved = readLocal('oneshot.saved', []);
const storedRead = readLocal('oneshot.read', []);
const state = { categories: [], allItems: [], items: [], cache: new Map(), revealed: new Set(), user: null, spoilers: readLocal('oneshot.spoilers', false) === true, saved: new Set(Array.isArray(storedSaved) ? storedSaved.filter(x => typeof x === 'string') : []), read: new Set(Array.isArray(storedRead) ? storedRead.filter(x => typeof x === 'string') : []), article: null, comments: [], request: 0, online: true };
const regions = {
  barrens: { name: 'Пустошь', en: 'THE BARRENS', color: 'Синий фосфор', image: 'scene-0.jpg', description: 'Там, где начинается путь.' },
  glen: { name: 'Долина', en: 'THE GLEN', color: 'Зелёный фосфор', image: 'scene-1.jpg', description: 'Жизнь среди затопленных руин.' },
  refuge: { name: 'Убежище', en: 'THE REFUGE', color: 'Красный фосфор', image: 'scene-3.jpg', description: 'Последние огни большого города.' },
  world: { name: 'Весь мир' }, tower: { name: 'Башня' },
};
const iconPaths = {
  home: '<path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9"/>',
  book: '<path d="M3 4h6c2 0 3 1 3 2 0-1 1-2 3-2h6v15h-6c-2 0-3 1-3 2 0-1-1-2-3-2H3zM12 6v15"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3m2-16a3 3 0 0 1 0 6m1 4a5 5 0 0 1 3 5"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  item: '<path d="m12 3 9 5-9 5-9-5zM3 8v10l9 4 9-4V8m-9 5v9"/>',
  star: '<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  save: '<path d="M6 3h12v19l-6-4-6 4z"/>',
  random: '<path d="M3 6h3c4 0 8 12 12 12h3M3 18h3c4 0 8-12 12-12h3"/>',
  edit: '<path d="m15 4 5 5-11 11-6 1 1-6zM12 7l5 5"/>',
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${iconPaths[name] || iconPaths.book}</svg>`;
const date = value => new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Qyzylorda' });
const shortDate = value => new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'Asia/Qyzylorda' });
const isAdmin = () => state.user?.role === 'admin';
const sourceTitle = url => url.includes('Transcript') ? 'Диалоги OneShot — транскрипт' : url.includes('steampowered') ? 'OneShot — официальная страница в Steam' : url.includes('wikipedia.org') ? 'OneShot — обзор игры в Википедии' : 'OneShot Wiki — исходная статья';
const entries = n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'запись' : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'записи' : 'записей'}`;

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, { ...options, headers: { ...(options.body && { 'Content-Type': 'application/json' }), ...options.headers }, credentials: 'same-origin', signal: AbortSignal.timeout(15000) });
    state.online = true;
  } catch {
    state.online = false;
    throw new Error('Сервер вики недоступен. Запустите «Открыть вики.cmd» в папке project и повторите действие.');
  }
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Не удалось выполнить запрос.');
    error.status = response.status;
    if (data.details) error.message += '\n' + data.details.map(d => `${d.field}: ${d.message}`).join('\n');
    throw error;
  }
  return data;
}
function toast(text) {
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('#toast').classList.remove('show'), 3500);
}
function openModal(html, className = '') {
  modal.className = className;
  $('#modal-content').innerHTML = html;
  if (!modal.open) modal.showModal();
}
const modalHeader = (title, subtitle = '') => `<div class="modal-header"><div><h2>${escape(title)}</h2>${subtitle ? `<p>${escape(subtitle)}</p>` : ''}</div><button class="icon-button" data-action="close-modal" aria-label="Закрыть">×</button></div>`;
function navigate(path) {
  history.pushState({}, '', path);
  $('#sidebar').classList.remove('open');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  renderRoute();
  window.scrollTo(0, 0);
}
function breadcrumb(current, parent) {
  return `<div class="breadcrumb"><a href="/">Главная</a><span class="divider">/</span>${parent ? `<a href="${parent.href}">${escape(parent.name)}</a><span class="divider">/</span>` : ''}<span>${escape(current)}</span></div>`;
}
function renderNavigation() {
  const current = state.article ? `/category/${state.article.category.slug}` : location.pathname;
  for (const link of document.querySelectorAll('.world-tabs a')) {
    if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const nav = (href, label, name, count = '') => `<a class="nav-link${current === href ? ' active' : ''}"${current === href ? ' aria-current="page"' : ''} href="${href}">${icon(name)}<span>${escape(label)}</span>${count !== '' ? `<span class="nav-count">${count}</span>` : ''}</a>`;
  $('#navigation').innerHTML = nav('/', 'Главная', 'home') + nav('/all', 'Указатель вики', 'book', state.allItems.length) + '<div class="nav-group">Энциклопедия</div>' + state.categories.map(c => nav(`/category/${c.slug}`, c.name, categoryIcons[c.slug], categoryCounts(state.allItems, c.slug).total)).join('') + '<div class="nav-group">Твоя дорога</div>' + nav('/bookmarks', 'Закладки', 'save', state.saved.size) + nav('/history', 'Прочитанное', 'book', state.read.size) + `<button class="nav-link" data-action="random">${icon('random')}Случайная статья</button>` + (isAdmin() ? '<div class="nav-group">Мастерская</div>' + nav('/editor', 'Редактор вики', 'edit') : '');
  $('#account').innerHTML = state.user ? `<button class="login-button account-name" data-action="account">${escape(state.user.name)}</button>` : '<button class="login-button" data-action="login">Войти</button>';
  $('#spoiler-toggle').setAttribute('aria-checked', String(state.spoilers));
}
function art(a, className = '') {
  if (!a.image) return `<span class="fallback-art ${className}">${a.category?.slug === 'items' ? itemIcon(a.slug) : icon(categoryIcons[a.category?.slug] || 'book')}</span>`;
  return `<img src="${escape(a.image)}" alt="${escape(a.title)}" class="${a.image.includes('scene-') ? 'scene' : 'portrait'} ${className}" loading="lazy">`;
}
function card(a) {
  const locked = a.spoiler && !state.spoilers;
  return `<a class="article-card${locked ? ' is-locked' : ''}" href="/article/${a.slug}"><div class="card-art">${locked ? '<span class="lock-symbol" aria-hidden="true">◇</span>' : art(a)}</div><div class="card-content"><div class="card-meta">${escape(a.category.name)}${a.spoiler ? ' · <span class="spoiler-badge">СПОЙЛЕРЫ</span>' : ''}</div><h2>${escape(a.title)}</h2><p>${locked ? 'Сюжетные подробности скрыты. Откройте страницу, чтобы увидеть предупреждение.' : escape(a.excerpt)}</p></div><div class="card-bottom"><span>${escape(regions[a.region]?.name || 'Мир')}</span><span>${state.read.has(a.slug) ? 'Прочитано' : entries(a._count.comments)}</span></div></a>`;
}
function renderHome() {
  renderHomeView({ state, main, breadcrumb, escape, art, regions, icon });
}
function renderCatalog(kind, value) {
  if (!renderCatalogView({ state, kind, value, escape, main, breadcrumb, card, art, isAdmin, regions })) renderNotFound();
}
function markdown(text, slug = '') {
  return articleMarkdown(text, { slug, spoilers: state.spoilers, revealed: state.revealed, parse: content => marked.parse(content, { breaks: false }), sanitize: html => DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ['img', 'style', 'form', 'input', 'button', 'iframe'], FORBID_ATTR: ['style'] }), escape });
}
function renderArticle(a) {
  state.article = a;
  main.dataset.region = a.region;
  state.cache.set(a.slug, a);
  const opened = renderArticleView({ a, state, main, escape, breadcrumb, art, regions, isAdmin, date, markdown });
  if (opened) {
    state.read.add(a.slug);
    writeLocal('oneshot.read', [...state.read]);
    loadComments(a.id);
  }
  renderNavigation();
}
async function loadComments(articleId) {
  try {
    const comments = await api(`/articles/${articleId}/comments`);
    if (state.article?.id !== articleId || !$('#comments')) return;
    state.comments = comments;
    const discussionLink = $('.article-tabs a[href="#discussion"]');
    if (discussionLink) discussionLink.textContent = `Обсуждение (${comments.length})`;
    const indexed = state.items.find(a => a.id === articleId);
    if (indexed) indexed._count.comments = comments.length;
    renderComments();
  } catch (error) { if ($('#comments')) $('#comments').innerHTML = `<p class="error-message">${escape(error.message)}</p>`; }
}
function renderComments() {
  const target = $('#comments');
  if (!target) return;
  target.innerHTML = (state.comments.length ? state.comments.map(c => `<div class="comment"><div class="comment-header"><b>${escape(c.author.name)}</b>${c.author.role === 'admin' ? '<small>хранитель вики</small>' : ''}<time datetime="${c.createdAt}">${date(c.createdAt)}</time></div><p>${escape(c.body)}</p>${state.user && (state.user.id === c.authorId || isAdmin()) ? `<div class="comment-tools"><button class="text-button" data-edit-comment="${c.id}">Изменить</button><button class="text-button" data-delete-comment="${c.id}">Удалить</button></div>` : ''}</div>`).join('') : '<p class="discussion-intro">Здесь ещё нет записей. Можно оставить первую — например, полезное замечание к статье.</p>') + (state.user ? `<form id="comment-form" class="comment-form"><label class="field">Ваша запись<textarea name="body" maxlength="2000" required placeholder="Дополнение, вопрос или маленькая находка…"></textarea></label><p class="error-message" data-form-error></p><button class="button" type="submit">Оставить запись</button><p class="modal-note">Пожалуйста, обсуждайте сюжет в статьях с соответствующей пометкой.</p></form>` : '<div class="inline-message"><button class="text-button" data-action="login">Войдите</button>, чтобы добавить запись к статье.</div>');
}
function authModal(tab = 'login') {
  openModal(`${modalHeader('Вход в вики', 'Войдите, чтобы участвовать в обсуждениях.')}<div class="auth-tabs"><button class="${tab === 'login' ? 'active' : ''}" data-auth-tab="login">Вход</button><button class="${tab === 'register' ? 'active' : ''}" data-auth-tab="register">Регистрация</button></div><form id="auth-form" data-kind="${tab}">${tab === 'register' ? '<label class="field">Как вас называть<input name="name" autocomplete="nickname" minlength="2" maxlength="50" required></label>' : ''}<label class="field">Email<input type="email" name="email" autocomplete="email" maxlength="254" required></label><label class="field">Пароль<input type="password" name="password" autocomplete="${tab === 'login' ? 'current-password' : 'new-password'}" minlength="${tab === 'register' ? 10 : 1}" maxlength="72" required>${tab === 'register' ? '<small>От 10 до 72 символов.</small>' : ''}</label><p class="error-message" data-form-error></p><button class="button primary auth-submit" type="submit">${tab === 'login' ? 'Войти' : 'Создать аккаунт'}</button></form><p class="modal-note">Закладки хранятся в вашем браузере и доступны без аккаунта.</p>`);
}
function accountModal() {
  openModal(`${modalHeader(state.user.name, state.user.email)}<p class="modal-note">${isAdmin() ? 'Хранитель вики. Вы можете создавать и редактировать статьи.' : 'Читатель вики. Вы можете оставлять и редактировать свои записи.'}</p><div class="inline-actions account-actions">${isAdmin() ? '<a class="button" href="/editor" data-action="close-modal">Открыть редактор</a>' : ''}<button class="button ghost" data-action="logout">Выйти</button></div>`);
}
function field(name, label, value = '', extra = '') { return `<label class="field">${label}<input name="${name}" value="${escape(value)}" ${extra}></label>`; }
function editorModal(a = null) {
  if (!isAdmin()) return authModal();
  const isNew = !a;
  a ||= { title: '', subtitle: '', slug: '', excerpt: '', content: '', categoryId: state.categories[0].id, region: 'world', sourceUrl: 'https://hunternet93.github.io/OneShot-Dialog-Transcript/dialog.html', image: null, spoiler: false };
  openModal(`${modalHeader(isNew ? 'Новая страница' : 'Редактирование статьи', 'Коротко, понятно и с источником.')}<form id="editor-form" data-id="${isNew ? '' : a.id}"><div class="editor-grid">${field('title', 'Название', a.title, 'required minlength="2" maxlength="100"')}${field('subtitle', 'Подзаголовок', a.subtitle, 'required maxlength="100"')}${field('slug', 'Адрес страницы', a.slug, 'required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="80"')}<label class="field">Раздел<select name="categoryId">${state.categories.map(c => `<option value="${c.id}"${c.id === a.categoryId ? ' selected' : ''}>${escape(c.name)}</option>`).join('')}</select></label><label class="field">Регион<select name="region">${Object.entries(regions).map(([key, r]) => `<option value="${key}"${key === a.region ? ' selected' : ''}>${r.name}</option>`).join('')}</select></label>${field('image', 'Изображение из /assets/', a.image || '', 'placeholder="/assets/niko.png"')}<label class="field full">Короткое описание<textarea name="excerpt" required minlength="10" maxlength="500" rows="2">${escape(a.excerpt)}</textarea></label><label class="field full">Статья в Markdown<textarea name="content" required minlength="20" maxlength="50000" rows="12">${escape(a.content)}</textarea><small>## Заголовок, **выделение**, [текст](/article/slug), списки через дефис. HTML очищается.</small></label><div class="full">${field('sourceUrl', 'Источник (HTTPS)', a.sourceUrl, 'type="url" required maxlength="1000"')}</div></div><label class="check-field"><input name="spoiler" type="checkbox"${a.spoiler ? ' checked' : ''}>В статье есть сюжетные спойлеры</label><p class="error-message" data-form-error></p><div class="editor-actions"><button type="button" class="button ghost" data-action="close-modal">Отмена</button><button type="submit" class="button primary">Сохранить страницу</button></div></form>`, 'editor-dialog');
}
function renderEditor() {
  document.title = 'Редактор вики — OneShot';
  if (!isAdmin()) {
    main.innerHTML = `${breadcrumb('Редактор')}<div class="empty-state"><h2>Редактор вики</h2><p>Редактировать статьи может администратор вики.</p><button class="button" data-action="login">Войти в аккаунт</button></div>`;
    return;
  }
  main.innerHTML = `${breadcrumb('Редактор')}<div class="page-title"><div><h1>Редактор вики</h1><p>Статьи справочника. Изменения сразу видны читателям.</p></div><div class="title-actions"><button class="button primary" data-action="new-article">Новая страница</button></div></div>${!state.spoilers ? '<p class="search-hint">Чтобы управлять страницами Solstice, включите спойлеры.</p>' : ''}<table class="editor-table"><thead><tr><th>Статья</th><th>Раздел</th><th>Действия</th></tr></thead><tbody>${state.items.map(a => `<tr><td><a href="/article/${a.slug}">${escape(a.title)}</a>${a.spoiler ? ' <span class="spoiler-badge">спойлеры</span>' : ''}</td><td>${escape(a.category.name)}</td><td><button class="text-button" data-edit-article="${a.id}">Править</button><button class="text-button" data-delete-article="${a.id}">Удалить</button></td></tr>`).join('')}</tbody></table>`;
}
function renderAbout() {
  document.title = 'О справочнике — OneShot';
  main.innerHTML = `${breadcrumb('О вики и источники')}<div class="page-title"><div><h1>О вики</h1><p>Источники, игровые материалы и устройство справочника.</p></div></div><article class="about-prose"><p>OneShot Wiki — русская энциклопедия игры: персонажи, места, предметы и подсказки. Мы стараемся не рассказывать больше, чем нужно для следующего шага. Статьи о Solstice скрыты, пока вы сами не включите спойлеры.</p><h2>Что есть в справочнике</h2><p>129 страниц: персонажи, предметы и их состояния, регионы, основной маршрут, финалы и последовательное прохождение Solstice. Отдельно собраны загадки, достижения, секреты, музыка и различия изданий. Ищите также по английским именам — например, memory disk или Lamplighter.</p><p>Сведения сверены по 123 адресам источников. Под статьями указаны использованные страницы. Для World Machine Edition есть обзор коллекций и условий их получения; отдельного атласа каждой координаты пока нет.</p><h2>На что опираемся</h2><ul><li><a href="https://hunternet93.github.io/OneShot-Dialog-Transcript/dialog.html" target="_blank" rel="noopener">Транскрипт диалогов OneShot</a> — для сверки сюжетных событий и разговоров.</li><li><a href="https://store.steampowered.com/app/420530/OneShot/" target="_blank" rel="noopener">Официальная страница OneShot в Steam</a> — описание изданий, иллюстрация и скриншоты.</li><li><a href="https://oneshot.wiki.gg/" target="_blank" rel="noopener">OneShot Wiki</a> — сведения о персонажах и регионах. Прямая ссылка на источник есть под каждой статьёй.</li></ul><h2>Оформление</h2><p>На структуру повлияли японские игровые справочники: <a href="https://gamewith.jp/zelda-totk/" target="_blank" rel="noopener">GameWith</a> <a href="https://game8.jp/heavenburnsred" target="_blank" rel="noopener">Game8</a> и <a href="https://kamigame.jp/arknights/index.html" target="_blank" rel="noopener">Kamigame</a>. Оттуда — общая обложка, короткие вкладки и плотные справочные списки. Двойные рамки и пиксельные заголовки напоминают диалоговые окна OneShot. Цвета и оформление связаны с миром OneShot. У предметов — собственные навигационные пиктограммы; портреты персонажей и игровые иллюстрации взяты из материалов игры.</p><h2>Кому принадлежит мир</h2><p>OneShot и игровые изображения принадлежат Future Cat LLC и соответствующим правообладателям. Это неофициальный учебный проект. Тексты здесь — краткие пересказы; оригинальные диалоги не воспроизводятся целиком.</p><h2>Нашли ошибку?</h2><p>Оставьте запись в обсуждении нужной статьи. Администратор сможет проверить источник и исправить текст. Имена и названия могут различаться между переводами, поэтому рядом часто приводится английский вариант.</p></article>`;
}
function renderNotFound(message = 'Этой страницы здесь нет') {
  document.title = 'Страница не найдена — OneShot';
  main.innerHTML = `${breadcrumb('Потерянная страница')}<div class="empty-state"><img src="/assets/niko.png" alt=""><h2>${escape(message)}</h2><p>Кажется, мы немного сбились с пути.</p><a href="/" class="button">Вернуться на главную</a></div>`;
}
function renderMap() { mapView({ state, main, breadcrumb, escape }); }
function renderFactory() {
  if (!state.factory) { const stored = readLocal('oneshot.factory', []); state.factory = { guess: [0, 0, 0, 0, 0], attempts: Array.isArray(stored) ? stored.filter(validAttempt).slice(0, 10) : [], error: '' }; }
  renderFactoryHelper({ state, main, breadcrumb, escape });
}
async function renderRecipes() {
  if (!state.recipes) state.recipes = (await api('/recipes')).items;
  if (location.pathname === '/recipes') recipesView({ state, recipes: state.recipes, main, breadcrumb, escape, regions });
}
async function refreshIndex() {
  state.allItems = await allArticles('', true);
  state.items = visibleArticles(state.allItems, state.spoilers);
  state.cache.clear();
}
async function allArticles(q = '', spoilers = state.spoilers) {
  const items = [];
  let page = 1, pages = 1;
  do {
    const data = await api(`/articles?limit=100&spoilers=${spoilers}&page=${page}${q ? '&q=' + encodeURIComponent(q) : ''}`);
    items.push(...data.items);
    pages = data.pages;
    page++;
  } while (page <= pages);
  return items;
}
async function renderRoute() {
  const request = ++state.request;
  state.article = null;
  delete main.dataset.region;
  renderNavigation();
  const path = decodeURI(location.pathname);
  try {
    if (path.startsWith('/article/')) {
      main.innerHTML = '<div class="loading">Открываем запись…</div>';
      const slug = path.slice(9);
      const a = state.cache.get(slug) || await api(`/articles/by-slug/${encodeURIComponent(slug)}`);
      if (request !== state.request) return;
      renderArticle(a);
    } else if (path === '/search') {
      const q = new URLSearchParams(location.search).get('q') || '';
      main.innerHTML = '<div class="loading">Ищем среди записей…</div>';
      const results = await allArticles(q);
      if (request !== state.request) return;
      state.searchItems = results;
      renderCatalog('search');
    } else if (path === '/') renderHome();
    else if (path.startsWith('/category/')) renderCatalog('category', path.slice(10));
    else if (path.startsWith('/region/')) renderCatalog('region', path.slice(8));
    else if (path === '/bookmarks') renderCatalog('bookmarks');
    else if (path === '/all') renderCatalog('all');
    else if (path === '/history') renderCatalog('history');
    else if (path === '/map') renderMap();
    else if (path === '/recipes') await renderRecipes();
    else if (path === '/factory-helper') renderFactory();
    else if (path === '/editor') renderEditor();
    else if (path === '/about') renderAbout();
    else renderNotFound();
  } catch (error) {
    if (request !== state.request) return;
    renderNotFound(error.status === 404 ? 'Запись не найдена' : error.message);
  }
}
async function setSpoilers(enabled) {
  state.spoilers = enabled;
  writeLocal('oneshot.spoilers', enabled);
  state.revealed.clear();
  state.items = visibleArticles(state.allItems, enabled);
  renderNavigation();
  await renderRoute();
  toast(enabled ? 'Спойлеры открыты.' : 'Спойлеры скрыты. Закрытые страницы отмечены в указателе.');
}
function updateQuery(key, value) {
  const params = new URLSearchParams(location.search);
  if (value) params.set(key, value); else params.delete(key);
  if (key !== 'page') params.delete('page');
  navigate(`${location.pathname}${params.size ? '?' + params : ''}`);
}
function confirmDelete(title, text, action, id) {
  openModal(`${modalHeader(title)}<p class="discussion-intro">${escape(text)}</p><p class="error-message" data-form-error></p><div class="editor-actions"><button class="button ghost" data-action="close-modal">Оставить</button><button class="button danger" data-action="${action}" data-id="${id}">Удалить</button></div>`);
}

document.addEventListener('click', async event => {
  const target = event.target.closest('a,button');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'close-modal') modal.close();
  if (target.tagName === 'A') {
    const href = target.getAttribute('href');
    if (href?.startsWith('/') && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(href); }
    return;
  }
  try {
    if (action === 'login') authModal();
    if (action === 'account') accountModal();
    if (action === 'logout') {
      await api('/auth/logout', { method: 'POST' }); state.user = null; modal.close(); renderRoute(); toast('До встречи. Свет оставим включённым.');
    }
    if (target.dataset.authTab) authModal(target.dataset.authTab);
    if (action === 'random') {
      if (state.items.length) navigate(`/article/${state.items[Math.floor(Math.random() * state.items.length)].slug}`);
    }
    if (action === 'bookmark' && state.article) {
      const slug = state.article.slug;
      if (state.saved.has(slug)) state.saved.delete(slug); else state.saved.add(slug);
      writeLocal('oneshot.saved', [...state.saved]);
      target.classList.toggle('saved', state.saved.has(slug));
      target.setAttribute('aria-pressed', String(state.saved.has(slug)));
      target.textContent = state.saved.has(slug) ? 'В закладках' : 'В закладки';
      renderNavigation(); toast(state.saved.has(slug) ? 'Сохранили страницу в закладки.' : 'Убрали страницу из закладок.');
    }
    if (action === 'enable-spoilers') await setSpoilers(true);
    if (action === 'toggle-spoilers') await setSpoilers(!state.spoilers);
    if (action === 'reveal-recipes') { state.recipesRevealed = true; await renderRecipes(); }
    if (target.hasAttribute('data-lamp')) { const i = Number(target.dataset.lamp); state.factory.guess[i] = (state.factory.guess[i] + 1) % 4; renderFactory(); }
    if (action === 'suggest-factory') { state.factory.guess = [...suggestGuess(candidatesFor(state.factory.attempts))]; renderFactory(); }
    if (action === 'reset-factory') { state.factory = { guess: [0, 0, 0, 0, 0], attempts: [], error: '' }; writeLocal('oneshot.factory', []); renderFactory(); }
    if (action === 'undo-factory') { state.factory.attempts.pop(); state.factory.error = ''; writeLocal('oneshot.factory', state.factory.attempts); renderFactory(); }
    if (action === 'copy-link') {
      await navigator.clipboard.writeText(location.href);
      toast('Ссылка на страницу скопирована.');
    }
    if (target.hasAttribute('data-reveal-part') && state.article) {
      const scroll = window.scrollY;
      state.revealed.add(`${state.article.slug}:${target.dataset.revealPart}`);
      renderArticle(state.article);
      window.scrollTo(0, scroll);
    }
    if (action === 'new-article') editorModal();
    if (action === 'edit-article') editorModal(state.article);
    if (target.dataset.editArticle) editorModal(await api(`/articles/${target.dataset.editArticle}`));
    if (target.dataset.deleteArticle) confirmDelete('Удалить страницу?', 'Статья и её обсуждение будут удалены из справочника. Это действие нельзя отменить в интерфейсе.', 'confirm-delete-article', target.dataset.deleteArticle);
    if (action === 'confirm-delete-article') {
      target.disabled = true; await api(`/articles/${target.dataset.id}`, { method: 'DELETE' }); modal.close(); await refreshIndex(); await renderRoute(); toast('Страница удалена.');
    }
    if (target.dataset.editComment) {
      const c = state.comments.find(c => c.id === Number(target.dataset.editComment));
      openModal(`${modalHeader('Изменить запись')}<form id="edit-comment-form" data-id="${c.id}"><label class="field">Текст<textarea name="body" maxlength="2000" required>${escape(c.body)}</textarea></label><p class="error-message" data-form-error></p><button class="button primary" type="submit">Сохранить</button></form>`);
    }
    if (target.dataset.deleteComment) confirmDelete('Удалить запись?', 'Комментарий исчезнет из обсуждения.', 'confirm-delete-comment', target.dataset.deleteComment);
    if (action === 'confirm-delete-comment') {
      target.disabled = true; await api(`/comments/${target.dataset.id}`, { method: 'DELETE' }); modal.close(); await loadComments(state.article.id); toast('Запись удалена.');
    }
    if (action === 'show-image' && state.article?.image) openModal(`${modalHeader(state.article.title)}<img class="lightbox-image" src="${escape(state.article.image)}" alt="${escape(state.article.title)}">`, 'image-dialog');
    if (target.hasAttribute('data-filter')) updateQuery('filter', target.dataset.filter);
    if (target.hasAttribute('data-tag')) updateQuery('tag', target.dataset.tag);
    if (target.dataset.view) updateQuery('view', target.dataset.view);
    if (target.dataset.page) updateQuery('page', target.dataset.page);
  } catch (error) {
    const errorBox = modal.open ? $('[data-form-error]', modal) : null;
    if (errorBox) errorBox.textContent = error.message; else toast(error.message);
    target.disabled = false;
  }
});
document.addEventListener('submit', async event => {
  const form = event.target;
  if (!['auth-form', 'search-form', 'within-form', 'factory-form', 'editor-form', 'comment-form', 'edit-comment-form'].includes(form.id)) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (form.id === 'search-form') { navigate(`/search?q=${encodeURIComponent(data.q.trim())}`); return; }
  if (form.id === 'within-form') { updateQuery('within', data.within.trim()); return; }
  if (form.id === 'factory-form') {
    const attempt = { guess: [...state.factory.guess], score: Number(data.score) };
    const attempts = [...state.factory.attempts, attempt];
    if (!candidatesFor(attempts).length) state.factory.error = 'Этот ответ противоречит предыдущим. Проверьте цвета, число совпадений или начните новую загадку.';
    else { state.factory.attempts = attempts; state.factory.error = ''; writeLocal('oneshot.factory', attempts); }
    renderFactory(); return;
  }
  const submit = $('[type="submit"]', form);
  const errorBox = $('[data-form-error]', form);
  submit.disabled = true; errorBox.textContent = '';
  try {
    if (form.id === 'auth-form') {
      const result = await api(`/auth/${form.dataset.kind}`, { method: 'POST', body: JSON.stringify(data) });
      state.user = result.user; modal.close(); await renderRoute(); toast(`Рады видеть вас, ${result.user.name}.`);
    }
    if (form.id === 'editor-form') {
      const id = form.dataset.id;
      const result = await api(`/articles${id ? '/' + id : ''}`, { method: id ? 'PATCH' : 'POST', body: JSON.stringify({ ...data, categoryId: Number(data.categoryId), spoiler: data.spoiler === 'on', image: data.image || null }) });
      modal.close(); await refreshIndex(); navigate(`/article/${result.slug}`); toast('Страница сохранена.');
    }
    if (form.id === 'comment-form') {
      await api(`/articles/${state.article.id}/comments`, { method: 'POST', body: JSON.stringify(data) });
      await loadComments(state.article.id); toast('Ваша запись добавлена.');
    }
    if (form.id === 'edit-comment-form') {
      await api(`/comments/${form.dataset.id}`, { method: 'PATCH', body: JSON.stringify(data) });
      modal.close(); await loadComments(state.article.id); toast('Изменения сохранены.');
    }
  } catch (error) { errorBox.textContent = error.message; }
  finally { submit.disabled = false; }
});
$('#spoiler-toggle').addEventListener('click', () => setSpoilers(!state.spoilers).catch(error => toast(error.message)));
$('#menu-toggle').addEventListener('click', () => {
  const open = $('#sidebar').classList.toggle('open');
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  if (open) {
    const toolbarTop = $('.topbar').getBoundingClientRect().top;
    if (toolbarTop > 0) window.scrollTo({ top: window.scrollY + toolbarTop, behavior: 'instant' });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !modal.open) { event.preventDefault(); $('#search').focus(); }
  if (event.key === 'Escape') { $('#sidebar').classList.remove('open'); $('#menu-toggle').setAttribute('aria-expanded', 'false'); }
});
modal.addEventListener('click', event => { if (event.target === modal) { const rect = modal.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close(); } });
window.addEventListener('popstate', renderRoute);
document.addEventListener('change', event => { if (event.target.dataset.query) updateQuery(event.target.dataset.query, event.target.value); });
try {
  const [categories, user] = await Promise.all([api('/categories'), api('/auth/me').catch(error => { if (error.status !== 401) console.warn(error.message); return null; })]);
  state.categories = categories; state.user = user;
  await refreshIndex(); await renderRoute();
} catch (error) {
  main.innerHTML = `<div class="empty-state"><h2>Свет пока не зажёгся</h2><p>${escape(error.message)}</p><button class="button" data-action="retry">Попробовать снова</button></div>`;
  $('[data-action="retry"]')?.addEventListener('click', () => location.reload());
}



