const relLabels={
 signatures:['Типы в сигнатурах','Signature types'],
 base:['Базовый тип','Base type'],derived:['Наследники','Derived types'],declaringType:['Внешний тип','Declaring type'],nested:['Вложенные типы','Nested types'],
 implements:['Интерфейсы','Interfaces'],implementors:['Реализующие типы','Implementing types'],overrides:['Переопределения','Overrides'],overridden:['Переопределено в','Overridden by'],
 uses:['Использует','Uses'],usedBy:['Используется в','Used by'],dispatch:['Методы интерфейсов','Interface methods'],implementations:['Реализации методов','Method implementations'],
 generics:['Параметры типов','Generic parameters'],events:['События','Events'],properties:['Свойства','Properties'],attributes:['Атрибуты','Attributes'],generated:['Сгенерированный код','Generated code'],produces:['Исходные методы','Source methods'],
 references:['Ссылки на сборки','Assembly references'],users:['Зависимые сборки','Referenced by'],assemblyAttrs:['Атрибуты сборки и прочие','Assembly and other attributes'],changes:['Изменения','Changes']
}
function relList(groups){
 const names=Object.keys(groups).filter(k=>groups[k]?.length)
 const host=$('section')
 host.insertAdjacentHTML('beforeend',`<div class="toolbar reltools">${input('relQuery',t('Поиск в разделе…','Search this section…'))}<label class="select">${icon('filter')}<select id="relGroup" aria-label="${t('Категория','Category')}"><option value="">${t('Все категории','All categories')}</option>${names.map(k=>`<option value="${k}">${t(...relLabels[k])} · ${fmt(groups[k].length)}</option>`).join('')}</select>${icon('down',15)}</label></div><div id="rows" class="relations"></div>`)
 const render=(p=0)=>{
   const q=$('#relQuery').value.toLowerCase().trim(), chosen=$('#relGroup').value
   let count=0,html=''
   for(const k of names){
     if(chosen&&k!==chosen)continue
     const title=t(...relLabels[k])
     const rows=q&&!title.toLowerCase().includes(q)?groups[k].filter(row=>row.replace(/<[^>]*>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').toLowerCase().includes(q)):groups[k]
     const part=rows.slice(Math.max(0,p*100-count),Math.max(0,p*100+100-count))
     count+=rows.length
     if(part.length)html+=`<h2>${title}<span>${fmt(rows.length)}</span></h2>`+part.map(r=>'<div class="relrow">'+r+'</div>').join('')
   }
   $('#rows').innerHTML=html||state(q?t('Совпадений нет','No matches'):t('Нет записей','No entries'))
   pager(count,p,n=>{render(n);$('.reltools').scrollIntoView({block:'start'})})
 }
 $('#relQuery').oninput=$('#relGroup').onchange=()=>render()
 render()
}
const relNote=s=>'<small>'+esc(s)+'</small>'
const relArrow=()=>icon('right',15)
function typeRef(i,name){
 if(i==null)return esc(name||'—')
 const [n,ns,a,kind]=types[i]
 return `<a href="#${i}/6" title="${esc(full(i))}">${icon(kind,15)}<span>${esc(name||n)}${aliasTag(i,4,0)}</span></a>${relNote([ns,assemblies[a],'#'+i].filter(Boolean).join(' · '))}`
}
function memberRef(r){
 if(!r)return '—'
 const [i,k,j,name]=r
 return `<a href="#${i}/${k}${k===4?'':'/'+j}" title="${esc(full(i))}"><span>${i===id?'':esc(types[i][0])+'.'}${esc(name)}${aliasTag(i,k,j)}</span></a>`
}
function attrRow([r,name,args,ctor,complete,token]){
 const text='['+name+(args.length?'('+args.join(', ')+')':'')+']'
 return (r?memberRef(r):relNote('0x'+token.toString(16)))+relArrow()+(ctor?`<a class="attr" href="#${ctor.slice(0,3).join('/')}">${esc(text)}</a>`:esc(text))+(complete?'':relNote(t('частично','partial')))
}
async function relations(req){
 const pack=await data('rel-'+Math.floor(id/48))
 if(req!==loadId)return
 $('section').replaceChildren()
 const x=pack[id%48],g={}
 if(x.placeholder)$('section').innerHTML='<p class="layoutWarn">'+t('В il2cpp.h для этой структуры указана заглушка. Точный размер зависит от параметров типа.','This structure has a placeholder in il2cpp.h. Its size depends on type arguments.')+'</p>'
 if(tab===6){
   for(const key of ['base','derived','declaringType','nested','implements','implementors','overrides','overridden','dispatch','implementations','uses','usedBy']){
     const rows=x[key]
     if(rows==null)continue
     g[key]=[].concat(rows).map(v=>{
       if(key==='implements')return typeRef(...v)
       if(key==='overrides'||key==='overridden')return memberRef(v[0])+relArrow()+memberRef(v[1])+relNote('Slot '+v[2])
       if(key==='dispatch'||key==='implementations')return (key==='dispatch'?relNote(v[0]):typeRef(v[0]))+memberRef(v[1])+relArrow()+memberRef(v[2])
       return typeRef(v)
     })
   }
 }else{
   g.generics=x.generics?.map(([r,n,rules,flags])=>(r?memberRef(r):esc(types[id][0]))+(rules.length?relNote('where'):'')+'<b>'+esc((['','out ','in '][flags&3]||'')+n+(rules.length?' : '+rules.join(', '):''))+'</b>'+relNote('flags '+flags))
   for(const k of ['generated','produces'])g[k]=x[k]?.map(([r,kind,proof,list])=>memberRef(r)+relNote(kind)+(list.length?relArrow()+list.map(memberRef).join(''):'')+relNote(({name:t('по имени · предположение','name match · tentative'),attribute:t('по атрибуту','attribute match'),unknown:t('источник неизвестен','unknown source')})[proof]))
   for(const k of ['events','properties'])g[k]=x[k]?.map(([r,ops])=>memberRef(r)+ops.map(([op,m])=>relNote(op)+memberRef(m)).join(''))
   g.attributes=x.attributes?.map(attrRow)
   g.signatures=x.signatures?.map(([r,params,slot])=>memberRef(r)+(slot==null?'':relNote('Slot '+slot))+relArrow()+params.map(([name,i])=>i==null?relNote(name):typeRef(i,name)).join(''))
 }
 relList(g)
}
const statNames={
 assemblies:['Сборки','Assemblies'],types:['Типы','Types'],methods:['Методы','Methods'],fields:['Поля','Fields'],properties:['Свойства','Properties'],events:['События','Events'],
 assemblyReferences:['Ссылки на сборки','Assembly references'],nested:['Вложенные типы','Nested types'],methodsWithRva:['Методы с RVA','Methods with RVA'],fieldsWithOffset:['Поля со смещением','Fields with offset'],genericParameters:['Параметры типов','Generic parameters'],constraintReferences:['Ограничения','Constraints'],headerPlaceholders:['Заглушки структур','Struct placeholders'],interfaceMethods:['Методы интерфейсов','Interface methods'],missingImplementations:['Не найдены реализации','Missing implementations'],unresolvedInterfaces:['Не определены интерфейсы','Unresolved interfaces'],overrides:relLabels.overrides,attributes:relLabels.attributes,partialAttributes:['Неполные атрибуты','Partial attributes'],skippedAttributeRanges:['Пропущенные группы','Skipped attribute ranges'],linkedStateMachines:['Связанные машины состояний','Linked state machines'],generated:relLabels.generated,shortLowercaseTypes:['Короткие имена типов','Short type names'],shortLowercaseMethods:['Короткие имена методов','Short method names']
}
async function overview(req,ai){
 const [[s,list],attrs,changes]=await Promise.all([data('overview'),data('asm-'+ai),data('changes')])
 if(req!==loadId)return
 const fileLink=n=>'<a href="#files/'+files.findIndex(([f])=>f===n)+'">'+icon('file',15)+n+'</a>'
 const stats=(start,end)=>Object.entries(statNames).slice(start,end).map(([k,l])=>`<div><dt>${t(...l)}</dt><dd>${fmt(s[k])}</dd></div>`).join('')
 const group=groups[ai],first=group.values().next().value[0]
 $('section').innerHTML=`<div class="dumpbar"><strong>GB27Dumper v3.0</strong>${fileLink('metadata.json')}${fileLink('statistics.json')}${fileLink('diff.json')}${fileLink('snapshot.tsv')}</div>
 <dl class="stats">${stats(0,6)}</dl><details class="morestats"><summary>${t('Полная статистика','Full statistics')}</summary><dl class="stats">${stats(6)}</dl><p>${t('Короткие имена из 1–4 строчных латинских букв могут указывать на обфускацию.','Names of 1–4 lowercase Latin letters may indicate obfuscation.')}</p></details>
 <p class="baseline">${s.hasBaseline?t('Изменений с прошлого снимка','Changes since the last snapshot')+' · '+fmt(s.changes):t('Первый снимок v3.0. Сравнение появится после следующего дампа.','First v3.0 snapshot. Comparison starts with the next dump.')}</p>
 <div class="asmbar">${icon('assembly')}<select id="reportAssembly" aria-label="${t('Сборка отчёта','Report assembly')}">${assemblies.map((a,i)=>`<option value="${i}">${esc(a)}</option>`).join('')}</select><a href="#${first}/6">${t('К типам','Browse types')}${relArrow()}</a></div>`
 $('#reportAssembly').value=ai
 $('#reportAssembly').onchange=e=>location.hash=id+'/8/'+e.target.value
 const asm=i=>`<a href="#${id}/8/${i}">${icon('assembly',16)}${esc(assemblies[i])}</a>`
 relList({changes:changes.map(c=>relNote(({added:t('Добавлено','Added'),modified:t('Изменено','Modified'),removed:t('Удалено','Removed')})[c.change])+esc(c.key)+' '+esc(JSON.stringify(c.before))+relArrow()+esc(JSON.stringify(c.after))),references:list[ai].references.map(asm),users:list[ai].users.map(asm),assemblyAttrs:attrs.map(attrRow)})
}
