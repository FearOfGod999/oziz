const paths={
 book:'M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-6-2-10 1v15',
 settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-3-3 3 3-3 3',
 list:'M3 6l1 1 3-3M3 13l1 1 3-3M3 20l1 1 3-3M11 6h10M11 13h10M11 20h10',
 cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v8',
 target:'M21 11a9 9 0 1 1-8-8M17 12a5 5 0 1 1-5-5M12 12l6-6V4l3-3v3h2l-3 3h-3',
 arrow:'M3 12h18m-7-7 7 7-7 7'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const main=document.querySelector('main'),N=bank.length
historyBtn.insertAdjacentHTML('afterbegin',icon('book'))
setTimeout(()=>document.querySelector('#welcome')?.remove(),2200)
let state={count:30,questions:true,answers:true,log:[],run:null}
const storageKey='oziz-module1-v2'
try{
 const current=localStorage.getItem(storageKey)
 if(current) Object.assign(state,JSON.parse(current))
 else {
  const previous=localStorage.getItem('oziz-v1-474')
  const oldSize=previous?474:242
  Object.assign(state,JSON.parse(previous??localStorage.getItem('oziz-v1-242')))
  if(state.count===oldSize||state.count>N)state.count=N
  // Keep the original question and option indices for answers already in progress.
  for(const item of state.run?.items??[]){
   if(previousVariants[item.id])item.oldId=item.id
   item.id=previousIds[item.id]
  }
 }
}catch{}
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
const questionFor=item=>previousVariants[item.oldId]??bank[item.id]
save()
let run=state.run,review=false
const btn=(label,fn,cls='')=>`<button class="${cls}" onclick="${fn}">${label}</button>`
function popup(html,cls=''){
 modal.className=cls
 modal.innerHTML=html
 modal.showModal()
}
function records(){
 popup('<h2>История попыток</h2>'+ (state.log.map(([time,c,n])=>`<p class="row">${time} · ${c} из ${n}<b>${Math.floor(c*100/n)} / 100</b></p>`).join('')||'<p>Здесь появятся результаты завершённых тестов.</p>')+btn('Закрыть','modal.close()','primary'))
}
function home(){
 if(run&&!run.done)return popup('<h2>Вернуться к настройкам?</h2><p>Текущая попытка будет сброшена.</p>'+btn('Продолжить тест','modal.close()','primary')+btn('К настройкам','modal.close();setup()'))
 setup()
}
function setup(custom=false){
 review=false;state.run=run=null;save()
 main.innerHTML=`<h1>Общественное здоровье<br>и здравоохранение</h1>
 <section class="setup paper"><div class="left"><h2>${icon('settings')}Настройки теста</h2>
 <div class="row amount">${icon('layers')}Количество <br>вопросов<div class="seg">${[10,30,N,0].map((n,i)=>btn([10,30,'Все','Своё'][i],n?'state.count='+n+';setup()':'setup(true)',(custom?0:state.count)===n?'active':'')).join('')}</div></div>
 ${custom?'<label class="row">От 1 до '+N+'<input type="number" id="qty" min="1" max="'+N+'" required value="'+state.count+'" oninput="if(this.validity.valid){state.count=+this.value;save()}"></label>':''}
 ${['questions','answers'].map((k,i)=>`<label class="row">${icon(i?'list':'shuffle')}Перемешать ${i?'варианты ответов':'вопросы'}<input type="checkbox" role="switch" ${state[k]?'checked':''} onchange="state.${k}=this.checked;save()"></label>`).join('')}
 </div><div class="summary"><div class="module">${icon('cap')}<div><h2>Модуль 1</h2>Всего вопросов в банке — ${N}</div></div>
 <div class="row">${icon('target')}Порог прохождения <b>70 / 100</b></div>
 ${btn('Начать тест '+icon('arrow'),'start()','primary')}</div></section>`
 if(custom){qty.focus();qty.select()}
 scrollTo(0,0)
}
function shuffle(a,enabled){
 if(enabled)for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(ids){
 if(document.querySelector('#qty')&&!qty.reportValidity())return
 review=false
 if(ids)ids=[...new Set(ids)]
 ids=shuffle(ids||bank.map((_,i)=>i),state.questions).slice(0,ids?.length||state.count)
 state.run=run={pos:0,items:ids.map(id=>({id,order:shuffle(bank[id][1].map((_,i)=>i),state.answers)}))}
 show(0)
}
const correct=t=>t.pick===questionFor(t)[2],wrong=()=>run.items.filter(t=>!correct(t))
function choose(j){
 const t=run.items[run.pos]
 if(t.lock)return
 t.pick=j;save()
 document.querySelectorAll('.option').forEach(el=>el.classList.toggle('picked',+el.dataset.j===j))
 document.querySelector('#check').disabled=false
}
function advance(){
 const {pos,items}=run,t=items[pos]
 if(!t.lock){
 if(t.pick==null)return
 t.lock=true
 if(items.every(x=>x.lock))return finish()
 return show(pos,true)
 }
 if(review&&pos===items.length-1)return result()
 let next=pos+1
 if(!review){while(next<items.length&&items[next].lock)next++
 if(next===items.length)next=items.findIndex(x=>!x.lock)}
 show(next)
}
function show(i,stay=false){
 run.pos=i;save()
 const {items}=run,t=items[i],[q,o,k]=questionFor(t),n=items.length,answered=items.filter(x=>x.lock).length
 const old=stay?document.querySelector('.grid')?.scrollTop:0
 main.innerHTML=`<section class="quiz"><article class="paper ${stay?'still':''}"><div class="top">Модуль 1 · Вопрос ${i+1} из ${n}${btn(review?'К результату':'Настройки',review?'result()':'home()')}</div>
 <h3>${q}</h3>
 ${t.order.map(j=>`<button data-j="${j}" class="option ${t.lock?(j===k?'good':j===t.pick?'bad':''):j===t.pick?'picked':''}" onclick="choose(${j})" ${t.lock?'disabled':''}><span>${'ABCDEFGHIJK'[j]}</span>${o[j]}${t.lock&&j===k?' ✓':t.lock&&j===t.pick?' ✕':''}</button>`).join('')}
 ${t.lock?'<p role="status">'+(correct(t)?'Верно!':'Ошибка. Правильный ответ — '+ 'ABCDEFGHIJK'[k])+ '</p>':''}
 ${t.lock&&t.oldId==null&&keyNotes[t.id]?'<p class="note">'+keyNotes[t.id]+'</p>':''}
 <div class="actions"><button onclick="show(${i-1})" ${i?'':'disabled'}>Назад</button>
 <button class="primary" id="check" onclick="advance()" ${t.pick==null?'disabled':''}>${t.lock?review&&i===n-1?'К результату':'Дальше':'Проверить'} ${icon('arrow')}</button></div></article>
 <aside class="paper still"><h2>${icon('layers')}Вопросы</h2><p>Проверено ${answered} из ${n}</p><progress value="${answered}" max="${n}"></progress>
 <div class="grid">${items.map((x,j)=>btn(j+1,'show('+j+')',(x.lock?correct(x)?'good':'bad':'')+(j===i?' current':''))).join('')}</div></aside></section>`
 const g=document.querySelector('.grid'),c=g.querySelector('.current')
 g.scrollTop=old||0
 if(c.offsetTop<g.scrollTop||c.offsetTop+c.offsetHeight>g.scrollTop+g.clientHeight)g.scrollTop=c.offsetTop-5
 if(!stay)scrollTo(0,0)
}
function finish(){
 run.done=true
 const n=run.items.length,c=n-wrong().length
 run.score=Math.floor(c*100/n)
 state.log.unshift([new Date().toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}),c,n]);state.log.length=Math.min(50,state.log.length)
 save();result()
 if(run.score<70)popup('<h2>Вы опозорили кафедру</h2>'+btn('К результатам','modal.close()'),'scare')
}
function result(){
 review=false
 const n=run.items.length,e=wrong().length
 main.innerHTML=`<section class="paper results"><h2>${run.score>=70?'Тест пройден':'Тест не пройден'}</h2><strong>${run.score} / 100</strong><p>Верно ${n-e} из ${n} · Порог 70</p>
 ${e?btn('Повторить ошибки ('+new Set(wrong().map(t=>t.id)).size+')','start(wrong().map(t=>t.id))','primary'):''}
 ${btn('Посмотреть ответы','review=true;show(0)')}${btn('Пройти заново','start(run.items.map(t=>t.id))')}${btn('Вернуться к настройкам','setup()')}</section>`
 scrollTo(0,0)
}
if(run)run.done?result():show(run.pos)
else setup(![10,30,N].includes(state.count))

