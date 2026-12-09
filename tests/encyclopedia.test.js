import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { articles,categories,itemRecipes } from '../prisma/content.js';
import { matchesArticle,visibleArticles,categoryCounts,splitSpoilers } from '../public/library.js';
import { articleMarkdown } from '../public/article-view.js';
import { allPatterns,candidatesFor,matches,suggestGuess,validAttempt } from '../public/factory-helper.js';
import { contentHash,legacyHash,canRefreshSeed } from '../prisma/seed-sync.js';

test('вики покрывает персонажей, весь инвентарь и все сюжетные главы',()=>{
  assert.ok(articles.length>=120);
  assert.ok(articles.filter(a=>a.category==='characters').length>=30);
  assert.ok(articles.filter(a=>a.category==='items').length>=40);
  const slugs=new Set(articles.map(a=>a.slug));
  for(const slug of ['niko','prophetbot','silver','rowbot','alula','calamus','maize','magpie','lamplighter','kip','george','prototype','cedric','rue','story-overview','endings','return-the-sun','return-home','solstice','solstice-start','solstice-barrens','solstice-memory-puzzle','solstice-glen','solstice-refuge','solstice-portals','solstice-finale','world-machine','factory-puzzle','ram-puzzle','memory-disk','solstice-battery','achievements','wme-collectibles'])assert.ok(slugs.has(slug),slug);
});

test('все страницы имеют источники, уникальные адреса, картинки и рабочие внутренние ссылки',()=>{
  const slugs=new Set(articles.map(a=>a.slug));
  assert.equal(slugs.size,articles.length);
  const categorySlugs=new Set(categories.map(c=>c.slug));
  for(const a of articles){
    assert.match(a.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(categorySlugs.has(a.category),a.slug);
    assert.ok(a.sources.length>0,a.slug);
    for(const s of a.sources){assert.match(s.url,/^https:\/\//);assert.ok(s.title.length>0);}
    if(a.image)assert.ok(existsSync('public'+a.image),a.image);
    for(const m of a.content.matchAll(/\]\(\/article\/([a-z0-9-]+)/g))assert.ok(slugs.has(m[1]),a.slug+' -> '+m[1]);
    const starts=(a.content.match(/^:::spoiler/gm)||[]).length;
    const ends=(a.content.match(/^:::\s*$/gm)||[]).length;
    assert.equal(starts,ends,a.slug);
    assert.equal(splitSpoilers(a.content).filter(p=>p.type==='spoiler').length,starts,a.slug);
  }
});

test('скрытые страницы учитываются в каталоге и возвращаются после переключения',()=>{
  const example=[{slug:'public',spoiler:false,category:{slug:'story'}},{slug:'hidden',spoiler:true,category:{slug:'story'}}];
  assert.deepEqual(categoryCounts(example,'story'),{total:2,hidden:1});
  assert.equal(visibleArticles(example,false).length,1);
  assert.equal(visibleArticles(example,true).length,2);
  assert.equal(visibleArticles(example,false).length,1);
});

test('спойлерный фрагмент действительно отсутствует в HTML до открытия',()=>{
  const text='Открытый текст\n\n:::spoiler Решение\nСЕКРЕТНЫЙ_ОТВЕТ\n:::\n\nПродолжение';
  const options={parse:x=>x,sanitize:x=>x,escape:x=>x,slug:'test',spoilers:false,revealed:new Set()};
  const closed=articleMarkdown(text,options);
  assert.ok(!closed.includes('СЕКРЕТНЫЙ_ОТВЕТ'));
  assert.ok(closed.includes('Открытый текст'));
  assert.ok(articleMarkdown(text,{...options,spoilers:true}).includes('СЕКРЕТНЫЙ_ОТВЕТ'));
  assert.ok(articleMarkdown(text,{...options,revealed:new Set(['test:1'])}).includes('СЕКРЕТНЫЙ_ОТВЕТ'));
});

test('поиск понимает английские имена, варианты перевода и ё',()=>{
  const a={title:'Клёвый предмет',subtitle:'',aliases:['battery','пустая батарея'],tags:[],excerpt:''};
  assert.ok(matchesArticle(a,'BATTERY'));
  assert.ok(matchesArticle(a,'клеВЫЙ'));
  assert.ok(matchesArticle(a,'пустая батарея'));
  assert.ok(!matchesArticle(a,'другой предмет'));
});

test('все 21 сочетание ведут к существующему предмету',()=>{
  const slugs=new Set(articles.filter(a=>a.category==='items').map(a=>a.slug));
  assert.equal(itemRecipes.length,21);
  for(const r of itemRecipes){assert.ok(slugs.has(r.slug),r.slug);assert.equal(r.inputs.length,2);assert.ok(r.result);}
});

test('помощник ламп сохраняет только согласующиеся комбинации',()=>{
  assert.equal(allPatterns.length,1024);
  assert.equal(candidatesFor([]).length,1024);
  const target=[0,1,2,3,0],guess=[0,0,0,0,0];
  const candidates=candidatesFor([{guess,score:matches(target,guess)}]);
  assert.ok(candidates.some(a=>a.join()==target.join()));
  assert.ok(candidates.every(a=>matches(a,guess)===2));
  assert.equal(candidatesFor([{guess,score:0},{guess,score:1}]).length,0);
  assert.deepEqual(candidatesFor([{guess:target,score:5}]),[target]);
  assert.ok(validAttempt({guess:suggestGuess(candidates),score:0}));
});

test('обновление наполнения сохраняет пользовательскую правку',()=>{
  const original=articles[0];
  const pristine={...original,seedHash:contentHash(original)};
  assert.ok(canRefreshSeed(pristine));
  assert.ok(!canRefreshSeed({...pristine,content:original.content+'\nПользовательская правка'}));
  assert.ok(canRefreshSeed({...original,seedHash:null},{[original.slug]:legacyHash(original)}));
  assert.ok(!canRefreshSeed({...original,title:'Другое название',seedHash:null},{[original.slug]:legacyHash(original)}));
});
