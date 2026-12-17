const SUPABASE_URL='https://ihqnirjtzcotrdcaqsrt.supabase.co'
const SUPABASE_KEY='sb_publishable_JARMvQmgUz67ElztPG0IBA_St6EWRrA'
const DUMP_BUILD='da5fdb6d2c5c7377d9900c758e86a682ad85cd04f548f828cb44454b3d484604'
let community={names:[],ranking:[],entries:[],moderator:false,handle:null}
let client,aliasIndex=new Map(),connectionError=false,authError=false
const room=document.querySelector('#community')
const aliasId=(i,k,j)=>[i,k,j].join('/')
const aliasAt=(i,k,j)=>aliasIndex.get(aliasId(i,k,j))
const aliasValue=(i,k,j)=>aliasAt(i,k,j)?.[3]||''
function aliasTag(i,k,j){
  const name=aliasValue(i,k,j)
  return name?' <span class="alias">('+esc(name)+')</span>':''
}
function splitSymbol(sig,k){
  if(k===4)return [sig.length,sig]
  const before=sig.split(k===2?'(':k===1?' {':' = ')[0].trimEnd()
  return [before.length,before.split(' ').pop()]
}
function markedSig(sig,i,k,j){
  const tag=aliasTag(i,k,j)
  if(!tag)return paint(sig)
  const [cut]=splitSymbol(sig,k)
  return paint(sig.slice(0,cut))+tag+paint(sig.slice(cut))
}
const pendingCount=()=>community.entries.filter(x=>x.status==='pending').length
function namesHeader(){
  if(!client&&!connectionError)return ''
  const count=community.moderator?pendingCount():0
  const label=t('Сообщество','Community')
  return `<button id="names" title="${label}" aria-label="${label}">${icon('people',19)}<span>${label}</span>${count?'<small>'+count+'</small>':''}</button>`
}
function nameAction(i,k,j){
  if(!client||connectionError)return ''
  const dispute=aliasAt(i,k,j)
  const title=dispute?t('Оспорить','Dispute'):t('Предложить имя','Suggest a name')
  return `<button type="button" class="nameAction ${dispute?'challenge':''}" data-key="${aliasId(i,k,j)}" aria-label="${title}" title="${title}">${icon(dispute?'flag':'pencil',k===4?17:15)}${dispute?'<span>'+title+'</span>':''}</button>`
}
async function rpc(name,args={}){
  const {data,error}=await client.rpc('gb_'+name,args)
  if(error)throw error
  return data
}
async function refreshNames(){
  const data=await rpc('state',{v:DUMP_BUILD})
  const changed=JSON.stringify(community.names)!==JSON.stringify(data.names)
  community=data
  aliasIndex=new Map(data.names.map(row=>[aliasId(...row),row]))
  connectionError=false
  return changed
}
function updateCounter(){
  const old=$('#names')
  if(old){
    old.outerHTML=namesHeader()
    $('#names').onclick=()=>openNames()
  }
}
function updateExplorer(){
  updateCounter()
  if(fileMode||!items||!$('h1'))return
  $('h1').innerHTML=esc(types[id][0])+aliasTag(id,4,0)
  const edit=$('.actions .nameAction')
  if(edit)edit.outerHTML=nameAction(id,4,0)
  else $('.actions').insertAdjacentHTML('afterbegin',nameAction(id,4,0))
  tree()
  if(tab<4&&$('#member')){
    page=0
    if(target>=0&&!$('#member').value&&!$('#access').value&&!sort)page=Math.floor(target/100)
    table()
  }
}
async function startNames(){
  if(!window.supabase)return
  const params=new URLSearchParams(location.search)
  const returning=params.has('code')||params.has('error')
  if(params.has('error'))authError=true
  try{
    client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storageKey:'gb27-auth',flowType:'pkce'}})
    await client.auth.getSession()
    if(returning)history.replaceState(null,'',location.pathname+location.hash)
    await refreshNames()
  }catch{connectionError=true}
  if(returning||authError)window.addEventListener('namesReady',()=>openNames(),{once:true})
  document.addEventListener('click',e=>{
    const action=e.target.closest('.nameAction')
    if(action)propose(...action.dataset.key.split('/').map(Number))
  })
  window.addEventListener('focus',async()=>{
    if(!client||room.open||!types)return
    try{
      const changed=await refreshNames()
      if(changed)updateExplorer()
      else updateCounter()
    }catch{}
  })
}
function problem(e){
  const messages={
    LOGIN:t('Войди через GitHub, чтобы отправить предложение.','Sign in with GitHub to submit a suggestion.'),
    INVALID_NAME:t('Используй латиницу, цифры и _. Начни с буквы или _.','Use letters, digits and _. Start with a letter or _.'),
    DUPLICATE:t('Такое имя уже есть или заявка ждёт проверки.','This name exists or a suggestion is pending.'),
    STALE:t('Имя уже изменилось. Обнови список.','The name changed. Refresh the list.'),
    NOTE:t('Объясни замену в 3–240 символах.','Explain the change in 3–240 characters.'),
    RATE:t('Слишком много заявок. Попробуй через 10 минут.','Too many requests. Try again in 10 minutes.'),
    BLOCKED:t('Отправка предложений заблокирована.','Submissions are blocked.'),
    FORBIDDEN:t('Решение доступно только модератору.','Only the moderator can review names.')
  }
  return messages[e.message]||t('Не удалось выполнить запрос. Попробуй ещё раз.','Request failed. Please try again.')
}
function frame(title,html){
  room.innerHTML=`<div class="roomTitle"><h2>${title}</h2>${btn('exitRoom','x',t('Закрыть','Close'))}</div>${html}`
  $('#exitRoom').onclick=()=>room.close()
  if(!room.open)room.showModal()
  room.scrollTop=0
}
function userLabel(handle){return handle?'@'+esc(handle):t('Гость','Guest')}
function avatarImg(url,cls='avatar'){
  if(!url||!url.startsWith('https://avatars.githubusercontent.com/'))return ''
  const sep=url.includes('?')?'&':'?'
  return `<img class="${cls}" src="${esc(url+sep+'s=96')}" alt="" loading="lazy" referrerpolicy="no-referrer">`
}
function profile(){
  return `<div class="profile">${avatarImg(community.avatar,'avatar sm')||icon('people')}<span>${userLabel(community.handle)}</span>${community.moderator?'<small>'+t('Модератор','Moderator')+'</small>':''}
    <button type="button" id="account">${community.handle?t('Выйти','Sign out'):t('Войти через GitHub','Sign in with GitHub')}</button></div><div id="authHelp" hidden></div>`
}
function accountEvents(){
  $('#account').onclick=async()=>{
    const help=$('#authHelp')
    if(community.handle){
      await client.auth.signOut({scope:'local'})
      await refreshNames()
      updateExplorer()
      return openNames('rating')
    }
    const {error}=await client.auth.signInWithOAuth({provider:'github',options:{redirectTo:location.origin+location.pathname}})
    if(error){help.hidden=false;help.textContent=problem(error)}
  }
}
async function propose(i,k,j){
  const load=loadId
  try{
    const changed=await refreshNames()
    if(load!==loadId||room.open)return
    if(changed)updateExplorer()
  }catch(e){toast(problem(e));return}
  const old=aliasAt(i,k,j)
  const sig=k===4?types[i][0]:items[k][j].sig
  const original=splitSymbol(sig,k)[1]
  const pending=community.entries.find(e=>e.mine&&e.status==='pending'&&e.idx===i&&e.kind===k&&e.pos===j)
  const title=old?t('Оспорить имя','Dispute name'):t('Предложить имя','Suggest a name')
  frame(title,`<form id="suggest">
    <div class="context"><small>${esc(assemblies[types[i][2]])} / ${esc(full(i))}</small><code>${k===4?esc(sig)+aliasTag(i,k,j):markedSig(sig,i,k,j)}</code>${old?'<small>'+t('Автор ','Contributor ')+userLabel(old[5])+'</small>':''}</div>
    ${!community.handle?`${profile()}<p class="explain">${t('Чтобы предлагать или оспаривать имена, войди через GitHub.','Sign in with GitHub to suggest or dispute names.')}</p>`:pending?`<p>${t('На проверке','Pending')} · <strong>${esc(pending.alias)}</strong></p>`:`
    <label>${old?t('Твой вариант','Alternative name'):t('Новое имя','New name')}<input id="proposed" autocomplete="off" spellcheck="false" maxlength="64" required pattern="[A-Za-z_][A-Za-z0-9_]{0,63}" placeholder="${t('Имя без пробелов','Name without spaces')}" autofocus></label>
    <div id="preview"></div>
    <label>${old?t('Почему это имя точнее?','Why is this more accurate?'):t('Краткое объяснение','Brief explanation')}${old?'':' <small>'+t('необязательно','optional')+'</small>'}
    <textarea id="reason" rows="3" maxlength="240" ${old?'required minlength="3"':''}></textarea></label>
    <small id="meter">0 / 240</small>
    ${profile()}
    <p class="formError" role="alert"></p>
    <div class="formActions"><button type="button" id="cancelName">${t('Отмена','Cancel')}</button><button class="primary" type="submit">${t('На проверку','Submit for review')}</button></div>`}</form>`)
  if(!community.handle){accountEvents();return}
  if(pending)return
  accountEvents()
  $('#cancelName').onclick=()=>room.close()
  $('#reason').oninput=e=>$('#meter').textContent=e.target.value.length+' / 240'
  $('#proposed').oninput=e=>$('#preview').innerHTML=e.target.value?'<code>'+esc(original)+' <span class="alias">('+esc(e.target.value)+')</span></code>':''
  $('#proposed').focus()
  $('#suggest').onsubmit=async e=>{
    e.preventDefault()
    const form=e.target
    const a=$('#proposed').value.trim(),n=$('#reason').value.trim()
    const error=form.querySelector('.formError'),submit=form.querySelector('.primary')
    if(a===original||a===old?.[3]){error.textContent=t('Укажи другой вариант.','Choose a different name.');return}
    if(old&&n.length<3){error.textContent=problem({message:'NOTE'});return}
    submit.disabled=true
    try{
      await rpc('suggest',{v:DUMP_BUILD,i,k,j,a,n,prior:old?.[4]??null})
      await refreshNames()
      room.close()
      updateExplorer()
      toast(t('Отправлено на проверку','Submitted for review'))
    }catch(e){error.textContent=problem(e)}
    finally{submit.disabled=false}
  }
}
let roomSeq=0
async function openNames(first){
  const turn=++roomSeq
  if(!client){
    frame(t('Сообщество','Community'),state(t('Сервер недоступен. Перезагрузи страницу.','Server unavailable. Reload the page.')))
    return
  }
  try{
    if(await refreshNames())updateExplorer()
    else updateCounter()
  }catch(e){frame(t('Сообщество','Community'),state(problem(e)));return}
  if(turn!==roomSeq)return
  const mod=community.moderator
  const panels=[['rating',t('Рейтинг','Ranking')]]
  if(community.handle)panels.push(['mine',t('Мои заявки','My submissions')])
  if(mod)panels.push(['pending',t('На проверке','Review')+' · '+pendingCount()],['history',t('История','History')])
  const active=panels.some(([key])=>key===first)?first:mod&&pendingCount()?'pending':'rating'
  frame(t('Сообщество','Community'),`${profile()}
    <div class="roomTabs">${panels.map(([key,title])=>`<button data-panel="${key}" aria-pressed="${key===active}">${title}</button>`).join('')}</div>
    <div id="roomBody"></div>`)
  if(authError){$('#authHelp').hidden=false;$('#authHelp').textContent=t('Не удалось войти через GitHub. Попробуй ещё раз.','GitHub sign-in failed. Please try again.');authError=false}
  accountEvents()
  $('.roomTabs').onclick=e=>{if(e.target.dataset.panel)openNames(e.target.dataset.panel)}
  const body=$('#roomBody')
  if(active==='rating'){
    const rows=community.ranking
    let place=0
    body.innerHTML=`<div class="scoreTitle">${icon('trophy',21)}<strong>${t('Участники','Members')} · ${fmt(rows.length)}</strong><span>${t('Принято','Accepted')}</span></div>`+rows.map(({name,points,avatar,moderator},index)=>{
      if(points>0&&(!index||rows[index-1].points!==points))place=index+1
      const rank=points>0?place:'·'
      return `<div class="score"><small class="${points>0&&place===1?'top':''}">${rank}</small>${avatarImg(avatar,'avatar lg')}<div class="memberInfo"><strong>${userLabel(name)}</strong>${moderator?'<em>'+t('Модератор','Moderator')+'</em>':''}</div><b>${fmt(points)}</b></div>`
    }).join('')+(!rows.length?state(t('Пока никого нет.','No members yet.')):'')+
      `<p class="explain">${t('За каждое действующее имя — один балл. При замене балл переходит новому автору. Для отправки имён нужен вход через GitHub.','Each active name earns one point. Replacing it transfers the point to the new author. Sign in with GitHub to suggest names.')}</p>`
    return
  }
  const entries=community.entries.filter(x=>active==='mine'?x.mine:active==='pending'?x.status==='pending':x.status!=='pending')
  if(!entries.length){
    body.innerHTML=state(active==='mine'?t('Нажми на карандаш рядом с типом или сигнатурой, чтобы предложить имя.','Click the pencil beside a type or signature to suggest a name.'):t('Здесь пока нет заявок.','Nothing here yet.'))
    return
  }
  const status=t({pending:'На проверке',active:'Принято',replaced:'Заменено',declined:'Отклонено',revoked:'Отменено',obsolete:'Устарело'},{pending:'Pending',active:'Accepted',replaced:'Replaced',declined:'Declined',revoked:'Reverted',obsolete:'Outdated'})
  const cache=new Map()
  let offset=0
  async function more(){
    $('#loadNames')?.remove()
    for(const entry of entries.slice(offset,offset+20)){
      const {idx:i,kind:k,pos:j}=entry
      const type=types[i]
      if(!type)continue
      let sig=type[0]
      if(k!==4){
        if(!cache.has(i)){
          const [raw,,tokens]=(await data(type[8]))[type[9]]
          cache.set(i,parse(raw,tokens))
        }
        sig=cache.get(i)[k][j].sig
      }
      if(turn!==roomSeq)return
      const reviewing=mod&&active==='pending',history=mod&&active==='history'
      const card=document.createElement('article')
      const url='#'+i+(k===4?'':'/'+k+'/'+j)
      card.innerHTML=`<div class="entryHead">${avatarImg(entry.avatar,'avatar xs')}<b>${userLabel(entry.handle)}</b><small>${new Date(entry.created).toLocaleString(en?'en-GB':'ru-RU',{dateStyle:'short',timeStyle:'short'})}</small><span>${entry.previous?t('Оспаривание','Dispute'):status[entry.status]}</span></div>
        <a href="${url}">${esc(full(i))} ${icon('right',14)}</a><code>${k===4?esc(sig):paint(sig)}</code>
        <div class="change">${entry.prior?'<s>'+esc(entry.prior)+'</s>'+icon('right',14):''}${reviewing?`<input class="edited" aria-label="${t('Исправить имя','Edit name')}" maxlength="64" value="${esc(entry.alias)}">`:'<strong>'+esc(entry.alias)+'</strong>'}${entry.previous?'<small>'+status[entry.status]+'</small>':''}</div>
        ${entry.note?'<p>'+esc(entry.note)+'</p>':''}
        <div class="formActions">
        ${(reviewing||history)&&!entry.mine?`<button class="block" data-do="${entry.blocked?'unblock':'block'}">${entry.blocked?t('Разблокировать','Unblock'):t('Заблокировать','Block')}</button>`:''}
        ${reviewing?`<button data-do="decline">${t('Отклонить','Decline')}</button><button class="primary" data-do="accept">${t('Принять','Accept')}</button>`:''}
        ${history&&entry.status==='active'?`<button data-do="revoke">${t('Отменить принятие','Revert approval')}</button>`:''}</div>
        <p class="formError" role="alert"></p>`
      card.querySelector('a').onclick=()=>room.close()
      card.onclick=async e=>{
        const action=e.target.dataset.do
        if(!action)return
        if(action==='block'&&!confirm(t('Заблокировать автора и отклонить все его ожидающие заявки?','Block this author and decline all their pending submissions?')))return
        if(action==='revoke'&&!confirm(t('Вернуть предыдущее имя?','Restore the previous name?')))return
        const edited=card.querySelector('.edited')?.value.trim()||''
        if(action==='accept'&&edited===splitSymbol(sig,k)[1]){card.querySelector('.formError').textContent=t('Имя совпадает с исходным.','Same as original.');return}
        e.target.disabled=true
        try{
          await rpc('review',{pid:entry.id,decision:action,edited})
          await openNames(active)
        }catch(error){card.querySelector('.formError').textContent=problem(error);e.target.disabled=false}
      }
      body.append(card)
    }
    offset+=20
    if(offset<entries.length&&turn===roomSeq){
      body.insertAdjacentHTML('beforeend','<button id="loadNames">'+t('Показать ещё','Load more')+'</button>')
      $('#loadNames').onclick=more
    }
  }
  await more()
}
room.onclick=e=>{if(e.target===room){
  const r=room.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)room.close()
}}
