import { categoryIntros, matchesArticle, sortArticles, pageCount } from './library.js';

export function renderCatalogView({ state, kind, value, escape:e, main, breadcrumb, card, art, isAdmin, regions }) {
  const params = new URLSearchParams(location.search);
  let items = state.allItems;
  let title, description;
  const query = params.get('q')?.trim() || '';
  if (kind === 'category') {
    const category = state.categories.find(c=>c.slug===value);
    if (!category) return false;
    title=category.name; description=categoryIntros[value] || category.description;
    items=items.filter(a=>a.category.slug===value);
  } else if (kind === 'region') {
    if (!regions[value]) return false;
    title=regions[value].name; description=regions[value].description || 'Все записи, связанные с этим местом.';
    items=items.filter(a=>a.region===value);
  } else if (kind === 'bookmarks') {
    title='Закладки'; description='Отложенные страницы. Хранятся в этом браузере и остаются после закрытия вики.';
    items=items.filter(a=>state.saved.has(a.slug));
  } else if (kind === 'history') {
    title='Прочитанное'; description='Страницы, которые вы уже открывали. Ваш небольшой след в этом мире.';
    items=items.filter(a=>state.read.has(a.slug));
  } else if (kind === 'all') {
    title='Указатель вики'; description='Все страницы в одном месте. Русские названия, английские имена и варианты перевода участвуют в поиске.';
  } else {
    title='Поиск по вики'; description=query ? `Результаты для «${query}»` : 'Ищите по имени, предмету, месту или фразе из статьи.';
    const found=new Map((state.searchItems || []).map(a=>[a.id,a]));
    items=items.filter(a=>found.has(a.id) || matchesArticle(a,query));
  }
  const all=items;
  const filter=params.get('filter') || '';
  const region=params.get('region') || '';
  const tag=params.get('tag') || '';
  const local=params.get('within') || '';
  const order=params.get('sort') || (kind==='search'?'relevance':'name');
  const view=params.get('view') || 'list';
  items=items.filter(a=>(!filter || a.category.slug===filter)&&(!region || a.region===region)&&(!tag || a.tags?.includes(tag))&&(!local || matchesArticle(a,local)));
  items=sortArticles(items,order,query);
  const hidden=state.spoilers?0:items.filter(a=>a.spoiler).length;
  const perPage=view==='list'?40:24;
  const pages=Math.max(1,Math.ceil(items.length/perPage));
  const page=Math.min(pages,Math.max(1,parseInt(params.get('page')) || 1));
  const pageItems=items.slice((page-1)*perPage,page*perPage);
  const tags=[...new Set(all.flatMap(a=>a.tags || []))].sort((a,b)=>a.localeCompare(b,'ru'));
  document.title=`${title} — OneShot`;
  main.innerHTML=`${breadcrumb(title)}<div class="page-title"><div><div class="eyebrow">${kind==='region'?'ПУТЕВОДИТЕЛЬ':'ЭНЦИКЛОПЕДИЯ'}</div><h1>${e(title)}</h1><p>${e(description)}</p></div>${isAdmin()?'<div class="title-actions"><button class="button" data-action="new-article">Написать статью</button></div>':''}</div>
  ${kind!=='category'?`<div class="filters"><button class="chip${!filter?' active':''}" data-filter="">Все разделы</button>${state.categories.filter(c=>all.some(a=>a.category.slug===c.slug)).map(c=>`<button class="chip${filter===c.slug?' active':''}" data-filter="${c.slug}">${e(c.name)} <small>${all.filter(a=>a.category.slug===c.slug).length}</small></button>`).join('')}</div>`:''}
  <div class="catalog-controls"><form id="within-form" class="catalog-local-search"><label><span class="sr-only">Поиск в этом разделе</span><input name="within" value="${e(local)}" placeholder="Найти в этом разделе…" maxlength="100"></label><button type="submit" class="button">Найти</button></form>
  ${kind!=='region'?`<label class="control-label">Регион<select data-query="region" aria-label="Фильтр по региону"><option value="">Все регионы</option>${Object.entries(regions).map(([k,r])=>`<option value="${k}"${region===k?' selected':''}>${r.name}</option>`).join('')}</select></label>`:''}
  <label class="control-label">Порядок<select data-query="sort" aria-label="Порядок страниц"><option value="name"${order==='name'?' selected':''}>По алфавиту</option><option value="recent"${order==='recent'?' selected':''}>По обновлению</option>${kind==='search'?`<option value="relevance"${order==='relevance'?' selected':''}>По совпадению</option>`:''}</select></label><div class="view-toggle" aria-label="Вид каталога"><button data-view="list" class="${view==='list'?'active':''}" aria-pressed="${view==='list'}">Список</button><button data-view="grid" class="${view==='grid'?'active':''}" aria-pressed="${view==='grid'}">Карточки</button></div></div>
  ${tags.length>1?`<div class="tag-filters"><button class="tag${!tag?' active':''}" data-tag="">Все темы</button>${tags.map(t=>`<button class="tag${tag===t?' active':''}" data-tag="${e(t)}">${e(t)}</button>`).join('')}</div>`:''}
  <div class="catalog-toolbar"><span>${pageCount(items.length)}${hidden?` · открыто ${items.length-hidden}, со спойлерами ${hidden}`:''}</span><span>${state.spoilers?'Подробности раскрыты':'Режим без спойлеров'}</span></div>
  ${hidden?`<div class="spoiler-notice"><div><b>Скрытые сюжетные записи: ${hidden}.</b><p>Они показаны ниже с пометкой. Содержимое откроется, когда вы разрешите спойлеры.</p></div><button class="button" data-action="enable-spoilers">Показать спойлеры</button></div>`:''}
  ${items.length?`<div class="${view==='list'?'encyclopedia-list':'article-grid'}">${pageItems.map(a=>view==='grid'?card(a):`<a class="encyclopedia-row${a.spoiler&&!state.spoilers?' is-locked':''}" href="/article/${a.slug}"><div class="entry-portrait">${a.spoiler&&!state.spoilers?'<span class="lock-symbol" aria-hidden="true">◇</span>':art(a)}</div><div class="entry-body"><div class="entry-meta">${e(a.category.name)} · ${e(regions[a.region]?.name || 'Мир')}${state.read.has(a.slug)?' · прочитано':''}</div><h2>${e(a.title)}${a.spoiler?'<span class="spoiler-badge">СЮЖЕТ</span>':''}</h2><p>${a.spoiler&&!state.spoilers?'Подробности скрыты. Можно открыть страницу с предупреждением.':e(a.excerpt)}</p><small>${e(a.subtitle)}</small></div>${state.saved.has(a.slug)?'<span class="saved-mark" title="В закладках">✦</span>':''}</a>`).join('')}</div>${pages>1?`<div class="pagination">${page>1?`<button class="button" data-page="${page-1}">Назад</button>`:''}<span>Страница ${page} из ${pages}</span>${page<pages?`<button class="button" data-page="${page+1}">Дальше</button>`:''}</div>`:''}`:`<div class="empty-state"><img src="/assets/niko.png" alt=""><h2>${kind==='bookmarks'?'Закладок пока нет':kind==='history'?'Первый шаг ещё впереди':'По этим условиям ничего не найдено'}</h2><p>${kind==='bookmarks'?'Сохраните страницу кнопкой «В закладки» в статье.':'Попробуйте убрать фильтры или поискать другое название.'}</p><a class="button" href="/all">Полный указатель</a></div>`}`;
  return true;
}
