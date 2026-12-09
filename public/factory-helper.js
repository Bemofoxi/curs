export const colors=[{name:'Жёлтый',key:'yellow'},{name:'Синий',key:'blue'},{name:'Зелёный',key:'green'},{name:'Красный',key:'red'}];
export const allPatterns=Array.from({length:1024},(_,n)=>Array.from({length:5},(_,i)=>Math.floor(n/4**(4-i))%4));
export const matches=(a,b)=>a.reduce((n,color,i)=>n+(color===b[i]?1:0),0);
export function candidatesFor(attempts){return allPatterns.filter(pattern=>attempts.every(a=>matches(pattern,a.guess)===a.score));}
export function suggestGuess(candidates){
  if(candidates.length<=1)return candidates[0] || [0,0,0,0,0];
  let best=candidates[0],worstBest=Infinity;
  const choices=candidates.length>128?Array.from({length:128},(_,i)=>candidates[Math.floor(i*candidates.length/128)]):candidates;
  for(const guess of choices){
    const groups=[0,0,0,0,0,0];
    for(const target of candidates)groups[matches(target,guess)]++;
    const worst=Math.max(...groups);
    if(worst<worstBest){best=guess;worstBest=worst;}
  }
  return best;
}
export function validAttempt(a){return a&&Array.isArray(a.guess)&&a.guess.length===5&&a.guess.every(x=>Number.isInteger(x)&&x>=0&&x<4)&&Number.isInteger(a.score)&&a.score>=0&&a.score<=5;}
export function renderFactoryHelper({state,main,breadcrumb,escape:e}){
  state.factory ||= {guess:[0,0,0,0,0],attempts:[],error:''};
  const f=state.factory,candidates=candidatesFor(f.attempts);
  const swatches=(guess,interactive=false)=>guess.map((c,i)=>interactive?`<button type="button" class="lamp ${colors[c].key}" data-lamp="${i}" aria-label="Лампа ${i+1}: ${colors[c].name}. Изменить цвет"><span>${i+1}</span><b>${colors[c].name}</b></button>`:`<span class="lamp-mini ${colors[c].key}">${colors[c].name}</span>`).join('');
  document.title='Помощник пяти ламп — OneShot';
  main.innerHTML=`${breadcrumb('Помощник пяти ламп',{href:'/article/factory-puzzle',name:'Загадка фабрики'})}<div class="page-title"><div><div class="eyebrow">ЗАПИСНАЯ КНИЖКА</div><h1>Пять ламп</h1><p>Укажите выставленные в игре цвета и число совпадений из ответа робота. Помощник оставит только подходящие комбинации.</p></div></div><div class="factory-tool"><div class="factory-input"><h2>Текущая попытка</h2><p>Нажмите на лампу, чтобы сменить цвет. Порядок — слева направо, как в игре.</p><div class="lamp-row">${swatches(f.guess,true)}</div><form id="factory-form"><label class="field">Сколько позиций совпало?<select name="score" required>${[0,1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join('')}</select></label><button class="button primary" type="submit">Записать ответ</button></form>${f.error?`<p class="error-message">${e(f.error)}</p>`:''}</div><aside class="factory-results"><small>ОСТАЛОСЬ ВАРИАНТОВ</small><strong>${candidates.length}</strong><p>${candidates.length===1?'У всех записанных ответов одно решение. Проверьте его в игре.':'Каждый ответ уменьшает список возможных решений.'}</p><button class="button" data-action="suggest-factory">${candidates.length===1?'Поставить решение':'Предложить попытку'}</button><button class="text-button" data-action="reset-factory">Началась новая загадка</button></aside></div><section class="factory-history"><div class="section-heading"><h2>Записи этой загадки</h2>${f.attempts.length?'<button data-action="undo-factory">Убрать последнюю</button>':''}</div>${f.attempts.length?`<div class="table-scroll"><table><thead><tr><th>Попытка</th><th>Цвета</th><th>Совпало</th></tr></thead><tbody>${f.attempts.map((a,i)=>`<tr><td>${i+1}</td><td>${swatches(a.guess)}</td><td>${a.score} / 5</td></tr>`).join('')}</tbody></table></div>`:'<p class="search-hint">Записей пока нет. Чужой код здесь не нужен — мы будем работать с вашим ответом.</p>'}</section><div class="source-note">После десяти неудачных попыток игра задаёт новую комбинацию. Нажмите «Началась новая загадка», чтобы не смешивать наблюдения. Помощник не подключается к игре и не считывает сохранения; предложения вычисляются из введённых вами результатов. Он не обещает решение в фиксированное число попыток. <a href="/article/factory-puzzle">Описание головоломки и источники</a>.</div>`;
}
