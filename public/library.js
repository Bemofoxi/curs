// Shared catalogue rules. The spoiler switch is a local reading preference:
// it never depends on a second network request to reveal already loaded pages.
export const categoryIcons = { characters:'people', locations:'map', items:'item', guides:'book', story:'star', mechanics:'item', achievements:'star', versions:'book', secrets:'star', music:'book' };
export const categoryIntros = {
  characters: 'Знакомые лица и те, мимо кого легко пройти. Основной маршрут, Solstice и жители на заднем плане.',
  items: 'Где найти, с чем соединить и когда использовать. Промежуточные состояния собраны вместе с исходным предметом.',
  locations: 'Регионы, отдельные места и путь между ними. Игровая география и ориентиры для возвращения.',
  story: 'Первое путешествие, выбор у Башни и то, что открывается после него. Все раскрытия отмечены заранее.',
  guides: 'Поэтапный маршрут, отдельные загадки и побочные задачи. Подсказку можно прочитать раньше решения.',
  mechanics: 'Как устроены путешествие, мир и метаголоволомки. Различия правил между изданиями отмечены в статьях.',
  achievements: 'Условия достижений, пропускаемые действия и коллекционные материалы. Учитывайте указанное издание.',
  versions: 'Игра 2014 года, ремейк, World Machine Edition и отдельные выпуски. Здесь важно не смешивать их правила.',
  secrets: 'Необязательные встречи, маленькие находки и скрытые уголки мира.',
  music: 'Саундтрек, музыкальные темы и их место в путешествии.',
};
export const normal = value => String(value || '').toLocaleLowerCase('ru').replace(/ё/g,'е').normalize('NFKC');
export const ruForm=(n,forms)=>n%10===1&&n%100!==11?forms[0]:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?forms[1]:forms[2];
export const pageCount=n=>`${n} ${ruForm(n,['страница','страницы','страниц'])}`;
export const entryCount=n=>`${n} ${ruForm(n,['запись','записи','записей'])}`;
export function matchesArticle(article, query) {
  const tokens = normal(query).trim().split(/\s+/).filter(Boolean);
  const haystack = normal([article.title, article.subtitle, article.excerpt, ...(article.aliases || []), ...(article.tags || [])].join(' '));
  return tokens.every(t => haystack.includes(t));
}
export function searchRank(article, query) {
  const q = normal(query).trim();
  return (normal(article.title) === q ? 100 : 0) + (normal(article.title).startsWith(q) ? 30 : 0) + ((article.aliases || []).some(a => normal(a) === q) ? 90 : 0) + (normal(article.subtitle).includes(q) ? 10 : 0);
}
export function sortArticles(items, order = 'name', query = '') {
  return [...items].sort((a,b) => order === 'recent' ? new Date(b.updatedAt)-new Date(a.updatedAt) : order === 'region' ? a.region.localeCompare(b.region) || a.title.localeCompare(b.title,'ru') : order === 'relevance' ? searchRank(b,query)-searchRank(a,query) || a.title.localeCompare(b.title,'ru') : a.title.localeCompare(b.title,'ru'));
}
export function visibleArticles(items, spoilers) { return spoilers ? items : items.filter(a => !a.spoiler); }
export function categoryCounts(items, slug) {
  const matches = items.filter(a => a.category.slug === slug);
  return { total: matches.length, hidden: matches.filter(a => a.spoiler).length };
}
export function relatedArticles(article, items, spoilers) {
  const links = new Set([...article.content.matchAll(/\]\(\/article\/([a-z0-9-]+)(?:#[^)]+)?\)/g)].map(m => m[1]));
  return items.filter(a => a.slug !== article.slug && (spoilers || !a.spoiler)).map(a => ({...a, score: (links.has(a.slug)?10:0)+(a.region===article.region?2:0)+(a.category.slug===article.category.slug?1:0)+(a.tags || []).filter(t=>(article.tags||[]).includes(t)).length })).filter(a=>a.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
}
export function splitSpoilers(markdown) {
  const parts = [];
  let cursor = 0;
  const pattern = /^:::spoiler(?:\s+([^\n]+))?\r?\n([\s\S]*?)^:::\s*$/gm;
  for (const match of markdown.matchAll(pattern)) {
    if (match.index > cursor) parts.push({type:'text',content:markdown.slice(cursor,match.index)});
    parts.push({type:'spoiler',title:match[1]?.trim() || 'Сюжетные подробности',content:match[2]});
    cursor = match.index + match[0].length;
  }
  if (cursor < markdown.length) parts.push({type:'text',content:markdown.slice(cursor)});
  return parts;
}
