const $ = s=>document.querySelector(s)
const main=$('main'), side=$('aside'), modal=$('dialog')
const paths={
  pencil:'m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
  people:'M15 20v-1a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v1M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5v1',
  flag:'M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0',
  trophy:'M6 4h12v5c0 10-12 10-12 0zM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 17v4M8 21h8',
  menu:'M3 6h18M3 12h18M3 18h18',
  panel:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M9 4v16',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  files:'M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
  class:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
  struct:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  enum:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
  interface:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 12v9',
  down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
  assembly:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  star:'m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z',
  link:'m10 13 4-4M7.5 10 5 12.5a4.6 4.6 0 0 0 6.5 6.5l2.5-2.5M10 7.5 12.5 5a4.6 4.6 0 0 1 6.5 6.5L16.5 14',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 15Q3 15 3 13V5q0-2 2-2h8q2 0 2 2',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  db:'M3 6a9 4 0 1 1 18 0 9 4 0 1 1-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  x:'M6 6l12 12M6 18 18 6',
  filter:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  file:'M14 3H5v18h14V8zM14 3v6h5M9 13h6m-6 4h6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  sort:'M8 20V4L4 8m12-4v16l4-4'
}
const icon = (k,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read = k=>{try{return localStorage.getItem('gb27.'+k)}catch{return null}}
const save = (k,v)=>{try{localStorage.setItem('gb27.'+k,v)}catch{}}
let en=read('lang')==='en', light=read('theme')==='light'
const t=(ru,eng)=>en?eng:ru
const fmt=n=>n.toLocaleString(en?'en-US':'ru-RU')
const label=k=>t(['Поля','Свойства','Методы','События','Типы'],['Fields','Properties','Methods','Events','Types'])[k]
const full=i=>[types[i][1],types[i][0]].filter(Boolean).join('.')
const btn=(id,k,title,text='')=>`<button id="${id}" title="${title}" aria-label="${title}">${icon(k,18)}${text}</button>`
const input=(id,title)=>`<label class="input">${icon('search')}<input type="search" autocomplete="off" spellcheck="false" id="${id}" placeholder="${title}" aria-label="${title}"></label>`
const state=s=>`<div class="state">${s}</div>`
const err=()=>state(t('Данные недоступны. Обнови страницу.','Data unavailable. Reload the page.'))
const stars=new Set(JSON.parse(read('stars')||'[]'))
let types,assemblies,files,groups=[],id,tab,items,code,struct,assembly,openGroups=new Set(),favorites=false,loadId=0
let notice, worker, seq=0, sort=0, page=0, target=-1, fileMode=false, focusType=true
const fileUrl=name=>'data/'+name+'.bin'
async function unpack(name){
  const res=await fetch(fileUrl(name))
  if(!res.ok) throw Error(res.status)
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip')))
}
async function data(name){return (await unpack(name)).json()}
function toast(s){
  $('#toast').textContent=s
  $('#toast').className='show'
  clearTimeout(notice)
  notice=setTimeout(()=>$('#toast').className='',1800)
}
async function copy(s){
  try{await navigator.clipboard.writeText(s);toast(t('Скопировано','Copied'))}
  catch{toast(t('Нет доступа к буферу обмена','Clipboard unavailable'))}
}
function toggleSide(force=false){
  if(matchMedia('(max-width: 800px)').matches) document.body.classList.toggle('drawer',!force&&!document.body.classList.contains('drawer'))
  else if(!force) document.body.classList.toggle('compact')
  if(document.body.classList.contains('drawer'))centerTree()
}
function header(){
  document.documentElement.lang=en?'en':'ru'
  document.documentElement.dataset.theme=light?'light':'dark'
  $('#top').innerHTML=btn('menu','panel',t('Панель навигации','Navigation panel'))+
  `<a class="brand" href="#3302"><img width="38" height="38" src="mark.svg?skull" alt=""><b>GB27</b> Explorer</a>
  <button id="find">${icon('search',19)}<span>${t('Поиск по типам, методам, VA…','Search types, methods, VA…')}</span><kbd>Ctrl K</kbd></button>
  <div class="tools">${namesHeader()}${btn('files','files',t('Файлы дампа','Dump files'),'<span>'+t('Файлы','Files')+'</span>')}
  <div class="lang"><button id="ru" aria-pressed="${!en}">RU</button><button id="en" aria-pressed="${en}">EN</button></div>
  ${btn('theme',light?'moon':'sun',t('Сменить тему','Switch theme'))}</div>`
  if($('#names'))$('#names').onclick=()=>openNames()
  $('#menu').onclick=()=>toggleSide()
  $('#shade').onclick=()=>toggleSide(true)
  $('#theme').onclick=()=>{light=!light;save('theme',light?'light':'dark');header()}
  for(const key of ['ru','en']) $('#'+key).onclick=()=>{if(en!==(key==='en')){en=key==='en';save('lang',key);header();route()}}
  $('#files').onclick=()=>{location.hash=fileMode?String(id??3302):'files'}
  $('#files').classList.toggle('active',fileMode)
  $('#find').onclick=search
}
function catalog(){
  side.innerHTML=`<div class="sidehead"><div class="sideTitle">${t('Обозреватель','Explorer')}${btn('favorites','star',t('Избранное','Favorites'))}</div>
  <label class="select assembly">${icon('assembly',18)}<select id="assembly" aria-label="${t('Сборка','Assembly')}">${assemblies.map((a,i)=>`<option value="${i}">${esc(a)}</option>`).join('')}</select>${icon('down')}</label>
  ${input('filter',t('Фильтр типов','Filter types'))}</div>
  <nav></nav><footer>${icon('db',15)} <a href="#${id}/8">GB27Dumper v3.0</a> <span>${fmt(types.length)} ${t('типов','types')}</span></footer>`
  $('#assembly').value=assembly
  $('#assembly').onchange=e=>{assembly=+e.target.value;openGroups=new Set([groups[assembly].keys().next().value]);favorites=false;$('#filter').value='';tree()}
  $('#favorites').onclick=()=>{favorites=!favorites;$('#filter').value='';tree()}
  $('#filter').oninput=()=>tree()
  tree(focusType)
}
function typeLink(i){
  const [name,ns,a,kind]=types[i]
  return `<a class="leaf ${kind} ${i===id?'selected':''}" title="${esc(full(i)+' · '+assemblies[a]+' · #'+i)}" href="#${i}">${icon(kind,16)}<span>${esc(name)}${aliasTag(i,4,0)}</span></a>`
}
matchMedia('(max-width: 800px)').addEventListener('change',()=>requestAnimationFrame(centerTree))
function centerTree(){
  const nav=$('nav'),current=$('.selected')
  if(current&&nav)nav.scrollTop+=current.getBoundingClientRect().top-nav.getBoundingClientRect().top-nav.clientHeight*.41
}
function tree(center=false){
  const nav=$('nav'),q=$('#filter').value.toLowerCase().trim()
  $('#favorites').classList.toggle('saved',favorites)
  $('#assembly').parentElement.style.display=favorites?'none':''
  const entries=favorites?[[t('Избранное','Favorites'),[...stars].filter(i=>types[i])]]:[...groups[assembly]]
  let html=''
  entries.forEach(([ns,ids],n)=>{
    const shown=q?ids.filter(i=>(full(i)+' '+aliasValue(i,4,0)).toLowerCase().includes(q)):ids
    if(!shown.length)return
    const expanded=q||favorites||openGroups.has(ns)
    html+=`<div class="namespace"><button class="group" data-n="${n}" aria-expanded="${!!expanded}" ${q||favorites?'disabled':''}>${icon(expanded?'down':'right',14)}${icon('files',17)}<span>${esc(ns||t('Глобальные','Global'))}</span><small>${shown.length}</small></button>`
    if(expanded)html+='<div class="branch">'+shown.map(typeLink).join('')+'</div>'
    html+='</div>'
  })
  const pos=nav.scrollTop
  nav.innerHTML=html||state(favorites&&!q?t('Сохраняй типы звёздочкой рядом с именем.','Star a type to save it here.'):t('Типы не найдены','No types found'))
  nav.onclick=e=>{
    const group=e.target.closest('.group')
    if(group){const ns=entries[+group.dataset.n][0];if(openGroups.has(ns))openGroups.delete(ns);else openGroups.add(ns);tree()}
    if(e.target.closest('a'))toggleSide(true)
  }
  nav.scrollTop=pos
  if(center)centerTree()
}
function parse(raw,tokens){
  const lists=[[],[],[],[]]
  let k=-1,addr=[]
  for(const line of raw.split('\n')){
    if(!line.startsWith('\t'))continue
    const s=line.trim()
    if(s.startsWith('// RVA:')){addr=s.match(/0x[\da-f]+/ig)||[];continue}
    if(s.startsWith('// ')){k=['Fields','Properties','Methods','Events'].indexOf(s.slice(3));continue}
    if(k<0||s.startsWith('[')||!s)continue
    const list=lists[k],j=list.length
    const split=s.lastIndexOf(' // ')
    const sig=(split<0?s:s.slice(0,split)).replace(/( \{ \}|;)$/,'')
    const note=split<0?'':s.slice(split+4)
    let cols
    if(k===2)cols=[addr[0],addr[2],addr.at(-1),addr[1]]
    if(k===0)cols=[note,tokens[j]]
    if(k===1)cols=['get','set'].map(key=>note.match(new RegExp(key+'=(\\S+)'))?.[1]||'—')
    if(k===3)cols=[note.replace('token ','')]
    list.push({sig,cols,j,text:[sig,...cols].join(' ')})
  }
  return lists
}
function paint(s){
  const chunks=s.split(/(\/\/.*|"(?:[^"\\]|\\.)*"|\b(?:public|private|internal|static|abstract|sealed|virtual|override|protected|class|readonly|event|struct|interface|enum|const|extern|ref|out|new|get|set)\b|\b0x[\da-fA-F]+\b|\b[a-zA-Z_]\w*\b)/g)
  let after=false
  return chunks.map((v,i)=>{
    if(i%2===0){if(/[,(]/.test(v)) after=false;return esc(v)}
    let color=''
    if(v.startsWith('//'))color='muted'
    else if(/^(public|private|internal|static|abstract|sealed|virtual|override|protected|class|readonly|event|struct|interface|enum|const|extern|ref|out|new|get|set)$/.test(v))color='keyword'
    else if(v.startsWith('0x')||v.startsWith('"'))color='number'
    else if(chunks[i+1]?.startsWith('('))color='symbol'
    else if(!after){color='typename';after=true}
    return color?'<span class="'+color+'">'+esc(v)+'</span>':esc(v)
  }).join('')
}
async function route(){
  const req=++loadId
  clearTimeout(notice)
  $('#toast').className=''
  const [a,b,c]=location.hash.slice(1).split('/')
  modal.close()
  $('#community').close()
  toggleSide(true)
  main.classList.remove('scrolled')
  fileMode=a==='files'
  $('#files').classList.toggle('active',fileMode)
  main.scrollTop=0
  if(fileMode)favorites=false
  try{
    if(fileMode){await fileView(+b||0,req,c);return}
    const next=a&&types[+a]?+a:types[3302]?3302:0
    const type=types[next]
    const prev=$('nav')?.scrollTop,q=$('#filter')?.value
    focusType=!q||!full(next).toLowerCase().includes(q.toLowerCase())
    if(!favorites||!stars.has(next)){favorites=false;if(assembly!==type[2])openGroups.clear();assembly=type[2];openGroups.add(type[1])}
    id=next
    catalog()
    if(!focusType){$('#filter').value=q;tree();$('nav').scrollTop=prev}
    const blocks=await data(type[8])
    if(req!==loadId)return
    let tokens
    ;[code,struct,tokens]=blocks[type[9]]
    items=parse(code,tokens)
    tab=[0,1,2,3,4,5,6,7,8].includes(+b)&&(+b!==5||struct)?+b:[2,0,1,3].find(k=>items[k].length)??4
    target=items[tab]?.[+c]?+c:-1
    page=target>=0?Math.floor(target/100):0
    sort=0
    const [name,ns,ai,kind,base,size,token,nest]=type
    document.title=name+' · GB27 Explorer'
    const declaration=code.match(/^(?:\w+ )*(class|struct|interface|enum) .+/m)[0]
    main.innerHTML=`<div class="crumb trail">${icon('assembly',16)}<a href="#${id}/8/${ai}">${esc(assemblies[ai])}</a>${icon('right',14)}<span>${esc(ns||t('Глобальные','Global'))}</span>${nest?icon('right',14)+'<span>'+esc(nest)+'</span>':''}${icon('right',14)}<strong>${esc(name)}</strong></div>
      <div class="headline"><h1>${esc(name)}${aliasTag(id,4,0)}</h1><span class="badge ${kind}">${icon(kind,15)}${kind}</span>
      <div class="actions">${nameAction(id,4,0)}${btn('star','star',t('В избранное','Favorite'))}${btn('share','link',t('Копировать ссылку','Copy link'))}</div></div>
      <div class="declaration"><code>${paint(declaration)}</code></div>
      <div class="meta"><span>TypeDefIndex <b>${id}</b></span><span>Token <b>${esc(token)}</b></span><span>Size <b>${esc(size)}</b></span></div>
      <div class="tabs">${[2,6,0,1,3,7,4,5,8].filter(k=>k===3?items[3].length:k!==5||struct).map(k=>`<a class="${k===tab?'active':''}" href="#${id}/${k}">${k===6?icon('link',15)+t('Связи','Relations'):k===7?t('Метаданные','Metadata'):k===8?t('Дамп','Dump'):k<4?label(k)+'<small>'+fmt(items[k].length)+'</small>':icon(k===4?'code':'struct',16)+(k===4?'dump.cs':'il2cpp.h')}</a>`).join('')}</div>
      <section></section>`
    $('#share').onclick=()=>copy(location.href)
    $('#star').classList.toggle('saved',stars.has(id))
    $('#star').onclick=()=>{
      if(stars.has(id))stars.delete(id);else stars.add(id)
      save('stars',JSON.stringify([...stars]))
      $('#star').classList.toggle('saved',stars.has(id))
      if(favorites)tree()
    }
    $('.tabs .active').scrollIntoView({block:'nearest',inline:'nearest'})
    if(tab>=6){
      $('section').innerHTML=state(t('Загрузка…','Loading…'))
      if(tab===8)await overview(req,assemblies[+c]?+c:ai)
      else await relations(req)
      return
    }
    if(tab>=4)return sourceView(tab===4?code:struct)
    $('section').innerHTML=`<div class="toolbar">${input('member',t('Поиск в '+['полях','свойствах','методах','событиях'][tab]+'…','Search '+label(tab).toLowerCase()+'…'))}
      <label class="select">${icon('filter')}<select id="access" aria-label="${t('Модификатор','Modifier')}"><option value="">${t('Все модификаторы','All modifiers')}</option>${['public','private','internal','protected','static','virtual','override','abstract','readonly','const'].filter(w=>items[tab].some(x=>x.sig.split(' ').includes(w))).map(w=>'<option>'+w+'</option>').join('')}</select>${icon('down',15)}</label></div><div id="rows"></div>`
    $('#member').oninput=$('#access').onchange=()=>{page=0;target=-1;table()}
    table()
    if(target>=0)$('.hit')?.scrollIntoView({block:'center'})
  }catch(e){if(req===loadId){main.innerHTML=err();console.error(e)}}
}
function pager(total,current,go){
  if(total<=100)return
  const count=Math.ceil(total/100)
  $('#rows').insertAdjacentHTML('beforeend',`<div class="pager">${btn('prev','left',t('Назад','Previous'))}<input aria-label="${t('Страница','Page')}" type="number" min="1" max="${count}" value="${current+1}"> / ${fmt(count)}${btn('next','right',t('Вперёд','Next'))}</div>`)
  $('#prev').disabled=!current
  $('#next').disabled=current+1>=count
  $('#prev').onclick=()=>go(current-1)
  $('#next').onclick=()=>go(current+1)
  $('.pager input').onchange=e=>go(Math.max(0,Math.min(count-1,Math.floor(+e.target.value)-1)))
}
function table(){
  const q=$('#member').value.trim().toLowerCase(), mod=$('#access').value
  const list=items[tab].filter(x=>(x.text+' '+aliasValue(id,tab,x.j)).toLowerCase().includes(q)&&(!mod||x.sig.split(' ').includes(mod)))
  const labels=[[t('Поле','Field'),'Offset','Token'],[t('Свойство','Property'),'Get RVA','Set RVA'],[t('Метод','Method'),'RVA','VA','Token'],[t('Событие','Event'),'Token']][tab]
  const out=$('#rows')
  if(!list.length){out.innerHTML=state(q||mod?t('Совпадений нет','No matches'):t('Раздел пуст','No entries'));return}
  const col=Math.abs(sort)-2
  if(sort)list.sort((a,b)=>Math.sign(sort)*(col<0?a.sig.localeCompare(b.sig):(parseInt(a.cols[col],16)||0)-(parseInt(b.cols[col],16)||0)))
  const entries=list.slice(page*100,page*100+100)
  out.innerHTML=`<div class="grid"><table><thead><tr>${labels.map((l,i)=>`<th><button data-sort="${i+1}">${l}${Math.abs(sort)===i+1?'<span class="sortIcon '+(sort>0?'asc':'')+'">'+icon('down',14)+'</span>':i===0?icon('sort',14):''}</button></th>`).join('')}<th></th></tr></thead><tbody>${entries.map((x,n)=>`<tr data-row="${n}" class="${x.j===target?'hit':''}"><td><button class="sig" title="${esc(x.sig)}"><code>${markedSig(x.sig,id,tab,x.j)}</code></button></td>${x.cols.slice(0,labels.length-1).map((v,i)=>`<td><button class="address" data-key="${labels[i+1]}" title="${t('Копировать','Copy')} ${labels[i+1]}">${esc(v)}</button></td>`).join('')}<td><div class="rowtools">${nameAction(id,tab,x.j)}<button class="rowcopy" title="${t('Копировать строку','Copy row')}" aria-label="${t('Копировать строку','Copy row')}">${icon('copy',15)}</button></div></td></tr>`).join('')}</tbody></table></div>`
  out.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.sort){const k=+button.dataset.sort;sort=sort===k?-k:k;page=0;table();return}
    const row=button.closest('tr')
    if(!row)return
    const x=entries[row.dataset.row]
    if(button.matches('.address'))copy(button.textContent)
    if(button.matches('.rowcopy'))copy(x.text)
    if(button.matches('.sig')){
      const extra=row.nextElementSibling
      if(extra?.matches('.detail'))return extra.remove()
      row.insertAdjacentHTML('afterend',`<tr class="detail"><td colspan="${labels.length+1}"><div><code>${markedSig(x.sig,id,tab,x.j)}</code>${tab===2?'Offset '+esc(x.cols[3]):''}<button>${icon('link')} ${t('Копировать ссылку','Copy link')}</button></div></td></tr>`)
      row.nextElementSibling.querySelector('button').onclick=()=>copy(location.href.split('#')[0]+'#'+id+'/'+tab+'/'+x.j)
    }
  }
  pager(list.length,page,n=>{page=n;table();$('.toolbar').scrollIntoView()})
}
function sourceView(raw){
  const lines=raw.split('\n').map((l,i)=>[i+1,l])
  $('section').innerHTML=`<div class="toolbar">${input('inCode',t('Поиск по коду','Find in code'))}${btn('copyCode','copy',t('Копировать код','Copy code'),t('Копировать','Copy'))}</div><div id="rows"></div>`
  $('#copyCode').onclick=()=>copy(raw)
  function show(n){
    const q=$('#inCode').value.toLowerCase()
    const matched=q?lines.filter(x=>x[1].toLowerCase().includes(q)):lines
    renderLines(matched.slice(n*100,n*100+100),true)
    pager(matched.length,n,i=>{show(i);$('.toolbar').scrollIntoView()})
  }
  $('#inCode').oninput=()=>show(0)
  show(0)
}
function renderLines(lines,highlight=false){
  $('#rows').innerHTML=lines.length?'<div class="source">'+lines.map(([i,l])=>`<div><span>${i}</span><code>${highlight?paint(l):esc(l)}</code></div>`).join('')+'</div>':state(t('Совпадений нет','No matches'))
}
function search(){
  if(!worker)worker=new Worker('search.js')
  modal.innerHTML=`<div class="query">${input('query',t('Имя, сигнатура, VA, RVA, токен…','Name, signature, VA, RVA, token…'))}${btn('close','x',t('Закрыть','Close'))}</div>
  <div class="choices">${[-1,4,2,0,1,3].map(k=>`<button data-k="${k}">${k===-1?t('Всё','All'):label(k)}</button>`).join('')}</div>
  <div id="results"></div>`
  modal.showModal()
  $('#query').focus()
  $('#close').onclick=()=>modal.close()
  let section=-1,limit=60,timeout
  function run(){
    const q=$('#query').value.toLowerCase().trim(),serial=++seq
    clearTimeout(timeout)
    document.querySelectorAll('.choices button').forEach(b=>b.classList.toggle('active',+b.dataset.k===section))
    if(!q){
      $('#results').innerHTML=state(t('Поиск по всем сборкам','Search across all assemblies'))
      return
    }
    $('#results').innerHTML=state(t('Поиск…','Searching…'))
    timeout=setTimeout(()=>worker.postMessage({q,section,limit,serial,aliases:community.names}),120)
  }
  $('.choices').onclick=e=>{if(e.target.dataset.k){section=+e.target.dataset.k;limit=60;run()}}
  $('#query').oninput=()=>{limit=60;run()}
  worker.onmessage=({data:{serial,error,results,count}})=>{
    if(serial!==seq||!modal.open)return
    const box=$('#results')
    if(error){box.innerHTML=err();return}
    if(!count){box.innerHTML=state(t('Ничего не найдено','No results'));return}
    box.innerHTML='<small>'+t('Найдено','Results')+' · '+fmt(count)+'</small>'+results.map(([i,k,j,title])=>k===5?`<a href="#files/${i}/${j}"><span class="badge">${icon('file')}</span><span><code>${esc(title)}</code><small>${esc(files[i][0])} · ${fmt(j)}</small></span>${icon('right')}</a>`:`<a href="#${i}${k===4?'':'/'+k+'/'+j}"><span class="badge ${types[i][3]}">${icon(k===4?types[i][3]:k===2?'code':'enum')}</span><span><code>${esc(title)}${aliasTag(i,k,j)}</code><small>${esc(assemblies[types[i][2]]+' / '+full(i))}</small></span>${icon('right')}</a>`).join('')+(count>limit?'<button id="more">'+t('Показать ещё','Show more')+'</button>':'')
    box.scrollTop=limit===60?0:(limit-60)*64
    if($('#more'))$('#more').onclick=()=>{limit+=60;run()}
    box.onclick=e=>{if(e.target.closest('a'))modal.close()}
  }
  modal.onkeydown=e=>{
    const links=[...document.querySelectorAll('#results a')]
    const n=links.indexOf(document.activeElement)
    if(e.key==='Enter'&&e.target.id==='query')links[0]?.click()
    if(links.length&&['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault()
      ;(links[Math.min(links.length-1,n+(e.key==='ArrowDown'?1:-1))]||$('#query')).focus()
    }
  }
  run()
}
modal.onclick=e=>{if(e.target===modal&&e.clientX!==undefined){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
document.addEventListener('keydown',e=>{
  if($('#community').open)return
  if(e.key==='Escape')toggleSide(true)
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&!e.target.matches('input,select')){
    e.preventDefault()
    if(!modal.open&&types)search()
  }
})
async function fileView(index,req,line){
  if(!files[index])index=0
  const [name,bytes,chunks]=files[index]
  const count=chunks.reduce((a,b)=>a+b,0)
  const size=b=>b>1e6?(b/1e6).toFixed(1)+' MB':Math.ceil(b/1000)+' KB'
  const chunk=i=>unpack('file-'+name+'-'+i)
  document.title=name+' · GB27 Explorer'
  side.innerHTML=`<div class="sidehead"><div class="sideTitle">${t('Файлы дампа','Dump files')}</div></div><nav class="filelist">${files.map(([s,b],i)=>`<a href="#files/${i}" class="leaf ${i===index?'selected':''}">${icon('file')}<span>${esc(s)}</span><small>${size(b)}</small></a>`).join('')}</nav><footer><a href="#${id??3302}">${icon('left')} ${t('К типам','Back to types')}</a></footer>`
  main.innerHTML=`<div class="crumb"><a href="#${id??3302}">${icon('left')} ${t('К типам','Back to types')}</a></div>
  <div class="headline"><h1>${esc(name)}</h1>${btn('download','download',t('Скачать','Download'))}</div><div class="meta">${size(bytes)} · ${fmt(count)} ${t('строк','lines')}</div>
  <div class="toolbar">${input('inFile',t('Поиск по всему файлу','Search entire file'))}<span id="matches"></span></div><div id="rows"></div>`
  const download=$('#download')
  download.onclick=async()=>{
    download.disabled=true
    try{
      const buffers=[]
      for(let i=0;i<chunks.length;i++)buffers.push(await (await chunk(i)).blob())
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob(buffers))
      link.download=name
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    }catch{toast(t('Ошибка загрузки','Download failed'))}
    finally{download.disabled=false}
  }
  let ticket=0,timer,hits=null
  const stale=n=>n!==ticket||req!==loadId
  async function fetchLines(i){
    const lines=(await (await chunk(i)).text()).split(/\r?\n/)
    lines.length=chunks[i]
    return lines
  }
  async function show(p){
    const n=++ticket
    try{
      const total=hits?hits.length:count,rows=[]
      const ids=hits?hits.slice(p*100,p*100+100):Array.from({length:Math.min(100,count-p*100)},(_,j)=>p*100+j)
      let start=0,ix=0
      for(let i=0;i<chunks.length&&ix<ids.length;i++){
        const end=start+chunks[i]
        if(ids[ix]<end){
          const lines=await fetchLines(i)
          if(stale(n))return
          while(ids[ix]<end){const j=ids[ix++];rows.push([j+1,lines[j-start]])}
        }
        start=end
      }
      renderLines(rows)
      pager(total,p,j=>{show(j);main.scrollTop=0})
    }catch{if(!stale(n))$('#rows').innerHTML=err()}
  }
  $('#inFile').oninput=e=>{
    const q=e.target.value.toLowerCase(),n=++ticket
    clearTimeout(timer)
    hits=null
    $('#matches').textContent=''
    if(!q)return show(0)
    $('#rows').innerHTML=state(t('Поиск…','Searching…'))
    timer=setTimeout(async()=>{
      try{
        const matches=[]
        let offset=0
        for(let i=0;i<chunks.length;i++){
          const lines=await fetchLines(i)
          if(stale(n))return
          lines.forEach((s,j)=>{if(s.toLowerCase().includes(q))matches.push(offset+j)})
          offset+=lines.length
          $('#matches').textContent=Math.round(100*offset/count)+'%'
        }
        hits=matches
        $('#matches').textContent=t('Найдено ','Matches ')+fmt(hits.length)
        show(0)
      }catch{if(!stale(n))$('#rows').innerHTML=err()}
    },240)
  }
  const jump=Number(line)
  if(Number.isInteger(jump)&&jump>0&&jump<=count){
    await show(Math.floor((jump-1)/100))
    if(stale(1))return
    const row=$('.source')?.children[(jump-1)%100]
    row?.classList.add('hit')
    row?.scrollIntoView({block:'center'})
  }else show(0)
}
main.onscroll=()=>main.classList.toggle('scrolled',main.scrollTop>70)
async function start(){
  try{
    const [catalog,manifest]=await Promise.all([data('catalog'),data('files')])
    ;[assemblies,types]=catalog
    files=manifest
    groups=assemblies.map(()=>new Map())
    types.forEach(([,ns,a],i)=>{
      if(!groups[a].has(ns))groups[a].set(ns,[])
      groups[a].get(ns).push(i)
    })
    const compare=new Intl.Collator('en',{numeric:true}).compare
    for(const group of groups)for(const ids of group.values())ids.sort((a,b)=>compare(types[a][0],types[b][0]))
    groups=groups.map(g=>new Map([...g].sort(([a],[b])=>a.localeCompare(b))))
    await startNames()
    header()
    window.addEventListener('hashchange',route)
    await route()
    window.dispatchEvent(new Event('namesReady'))
  }catch(e){main.innerHTML=err();console.error(e)}
}
start()

