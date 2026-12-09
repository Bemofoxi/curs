import { characterArticles } from './expanded/characters.js';
import { itemArticles, itemRecipes } from './expanded/items.js';
import { storyArticles } from './expanded/story.js';
import { worldArticles } from './expanded/world.js';

export const categories = [
  {slug:'characters',name:'Персонажи',description:'Герои, проводники и жители на заднем плане.'},
  {slug:'locations',name:'Мир и локации',description:'География мира и ориентиры каждого региона.'},
  {slug:'items',name:'Предметы',description:'Инвентарь, состояния вещей и проверенные сочетания.'},
  {slug:'guides',name:'Прохождение',description:'Последовательный маршрут и отдельные головоломки.'},
  {slug:'story',name:'Сюжет и Solstice',description:'Первое путешествие, финалы и главы Solstice.'},
  {slug:'mechanics',name:'Механики и мир',description:'Правила игры, метаголоволомки и устройство мира.'},
  {slug:'achievements',name:'Достижения',description:'Условия значков и коллекции World Machine Edition.'},
  {slug:'versions',name:'Версии игры',description:'Оригинал, ремейк, WME и The Pancake Episode.'},
  {slug:'secrets',name:'Секреты',description:'Необязательные комнаты и небольшие находки.'},
  {slug:'music',name:'Музыка',description:'Саундтреки, темы и их место в путешествии.'},
];

const raw=[...characterArticles,...itemArticles,...storyArticles,...worldArticles];
const seen=new Set();
export const articles=raw.map(a=>{
  if(seen.has(a.slug))throw new Error('Duplicate article: '+a.slug);
  seen.add(a.slug);
  const sources=a.sources?.length?a.sources:[{url:a.sourceUrl,title:'Источник сведений'}];
  return {...a, sources:[...new Map(sources.map(s=>[s.url,s])).values()], aliases:[...new Set((a.aliases||[]).map(s=>s.trim().toLowerCase()))], tags:[...new Set(a.tags||[])].filter(t=>!['world','barrens','glen','refuge','tower'].includes(t))};
});
export { itemRecipes };
