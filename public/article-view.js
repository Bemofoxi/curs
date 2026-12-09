import { relatedArticles, splitSpoilers } from './library.js';

export function articleMarkdown(text,{parse,sanitize,escape:e,spoilers,revealed=new Set(),slug=''}) {
  const clean=content=>sanitize(parse(content));
  return splitSpoilers(text).map((part,index)=>part.type==='text'?clean(part.content):`<section class="spoiler-block" id="spoiler-part-${index}" data-spoiler-part="${index}"><div class="spoiler-block-heading"><span class="spoiler-badge">ПОДРОБНОСТИ</span><h3>${e(part.title)}</h3></div>${spoilers||revealed.has(`${slug}:${index}`)?`<div class="spoiler-content">${clean(part.content)}</div>`:`<p>Эта часть раскрывает решение или события игры.</p><button class="button" data-reveal-part="${index}">Открыть только этот фрагмент</button>`}</section>`).join('');
}

export function renderArticleView({a,state,main,escape:e,breadcrumb,art,regions,isAdmin,date,markdown}) {
  document.title=`${a.title} — OneShot`;
  const saved=state.saved.has(a.slug);
  const header=`${breadcrumb(a.title,{href:`/category/${a.category.slug}`,name:a.category.name})}<div class="page-title"><div><div class="eyebrow">${e(a.category.name)}</div><h1>${e(a.title)}</h1><div class="page-subtitle">${e(a.subtitle)}</div></div><div class="title-actions"><button class="button${saved?' saved':''}" data-action="bookmark" aria-pressed="${saved}">${saved?'В закладках':'В закладки'}</button><button class="button ghost" data-action="copy-link">Ссылка</button>${isAdmin()?'<button class="button ghost" data-action="edit-article">Редактировать</button>':''}</div></div>`;
  if (a.spoiler&&!state.spoilers) {
    main.innerHTML=`${header}<section class="spoiler-gate"><div class="eyebrow">СЮЖЕТНАЯ СТРАНИЦА</div><h2>Тут начинается следующая глава</h2><p>Запись существует и полностью заполнена. Она скрыта, потому что рассказывает о решениях, финалах или Solstice.</p><button class="button primary" data-action="enable-spoilers">Показать спойлеры и прочитать</button><a class="button ghost" href="/category/${a.category.slug}">К списку раздела</a></section>`;
    return false;
  }
  const sources=Array.isArray(a.sources)&&a.sources.length?a.sources:[{url:a.sourceUrl,title:'Источник сведений'}];
  const related=relatedArticles(a,state.allItems,state.spoilers);
  const readingMinutes=Math.max(1,Math.ceil(a.content.split(/\s+/).length/180));
  main.innerHTML=`${header}<div class="article-byline"><span>${readingMinutes} мин чтения</span><span>Обновлено ${date(a.updatedAt)}</span><span>${a.spoiler?'Содержит сюжетные раскрытия':'Открытая часть справочника'}</span></div><nav class="article-tabs" aria-label="Разделы статьи"><a href="#article-body">Статья</a><a href="#sources">Источники (${sources.length})</a><a href="#discussion">Обсуждение (${a._count.comments})</a></nav>
  <div class="article-layout"><div><p class="article-lead">${e(a.excerpt)}</p><article class="article-text" id="article-body">${markdown(a.content,a.slug)}</article>
  ${related.length?`<section class="related-section"><h2>Связанные страницы</h2><div class="related-links">${related.map(r=>`<a href="/article/${r.slug}"><span>${e(r.title)}</span><small>${e(r.category.name)}</small></a>`).join('')}</div></section>`:''}
  <section class="source-note" id="sources"><h2>Источники и сверка</h2><ol>${sources.map(s=>`<li><a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.title)}</a></li>`).join('')}</ol><p>Краткое изложение для этой вики. Игровые названия могут различаться между переводами. Если заметили неточность, оставьте запись ниже.</p></section><section class="discussion" id="discussion"><h2>Обсуждение</h2><div id="comments"><p class="discussion-intro">Загружаем записи…</p></div></section></div>
  <aside class="article-aside"><div class="infobox"><div class="infobox-title">${e(a.title)}</div><div class="infobox-art">${a.image?`<button class="figure-button" data-action="show-image" aria-label="Посмотреть изображение">${art(a)}</button>`:art(a)}</div><dl><dt>Раздел</dt><dd><a href="/category/${a.category.slug}">${e(a.category.name)}</a></dd><dt>Регион</dt><dd><a href="/region/${a.region}">${e(regions[a.region]?.name || 'Весь мир')}</a></dd>${a.aliases?.length?`<dt>Другие названия</dt><dd>${a.aliases.slice(0,8).map(e).join(', ')}</dd>`:''}${a.tags?.length?`<dt>Темы</dt><dd class="article-tags">${a.tags.map(t=>`<a href="/category/${a.category.slug}?tag=${encodeURIComponent(t)}">${e(t)}</a>`).join('')}</dd>`:''}<dt>Автор записи</dt><dd>${e(a.author.name)}</dd></dl></div><nav class="toc" aria-label="Содержание статьи"><h3>На этой странице</h3><div id="toc-links"></div></nav><div class="aside-tip"><p>Спойлеры можно скрыть в любой момент. Открытые вручную фрагменты сбросятся.</p><button class="text-button" data-action="toggle-spoilers">${state.spoilers?'Скрыть спойлеры':'Открыть спойлеры'}</button></div></aside></div>`;
  const headings=[...main.querySelectorAll('.article-text h2')];
  headings.forEach((h,i)=>{h.id=`section-${i}`;});
  main.querySelector('#toc-links').innerHTML=headings.map(h=>`<a href="#${h.id}">${e(h.textContent)}</a>`).join('')+'<a href="#sources">Источники</a><a href="#discussion">Обсуждение</a>';
  return true;
}

