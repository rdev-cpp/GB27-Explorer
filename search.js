const cache = {}
let latest
async function fileRows(name){
  const manifest=await get('files')
  const id=manifest.findIndex(f=>f[0]===name)
  if(id<0)return [-1,[]]
  if(!cache[name])cache[name]=(async()=>{
    const rows=[]
    for(let i=0;i<manifest[id][2].length;i++){
      const res=await fetch('data/file-'+name+'-'+i+'.bin')
      if(!res.ok)throw Error(res.status)
      const text=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).text()
      rows.push(...text.trimEnd().split(/\r?\n/))
    }
    return [id,rows]
  })().catch(e=>{delete cache[name]; throw e})
  return cache[name]
}
async function get(name){
  if (!cache[name]) cache[name] = (async()=>{
    const res = await fetch('data/'+name+'.bin')
    if(!res.ok) throw Error(res.status)
    return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
  })().catch(e=>{delete cache[name]; throw e})
  return cache[name]
}
onmessage = async ({data})=>{
  const {q, section, limit, serial} = data
  latest = serial
  try {
    const [assemblies,types] = await get('catalog')
    const hits = [[],[],[],[]]
    const byAlias = new Set()
    for(const [id,k,j,name] of data.aliases||[]){
      if((section<0||section===k)&&name.toLowerCase().includes(q))byAlias.add(id+'/'+k+'/'+j)
    }
    let count = 0
    function add(score,id,k,j,title){
      count++
      if(hits[score].length<limit) hits[score].push([id,k,j,title])
    }
    const names = types.map(([name,ns])=>(ns?ns+'.'+name:name).toLowerCase())
    if(section<0 || section===4){
      types.forEach(([name,ns,a,kind,base,len,token,nest],id)=>{
        const local = name.toLowerCase()
        if(byAlias.has(id+'/4/0'))add(0,id,4,0,name)
        else if([names[id],local,token.toLowerCase(),String(id)].includes(q)) add(0,id,4,0,name)
        else if(local.includes(q)) add(1,id,4,0,name)
        else if(names[id].includes(q)||nest.toLowerCase().includes(q)||assemblies[a].toLowerCase().includes(q)) add(3,id,4,0,name)
      })
    }
    for(const k of [2,0,1,3]){
      if(section>=0 && section!==k) continue
      const rows = await get(['Fields','Properties','Methods','Events'][k])
      if(latest!==serial) return
      rows.forEach((list,id)=>{
        for(let j=0;j<list.length;j++){
          const text = list[j].toLowerCase()
          if(byAlias.size&&byAlias.has(id+'/'+k+'/'+j)){
            add(0,id,k,j,list[j].split('\t')[0])
            continue
          }
          if(!text.includes(q)) continue
          const sig = list[j].split('\t')[0]
          const key = sig.split(/\(|;| = | \{/)[0].split(' ').pop().toLowerCase()
          const exact = key===q || text.split(/[\s=]+/).some(x=>x.startsWith('0x') && (x===q||x.slice(2)===q))
          add(exact?0:key.includes(q)?1:2,id,k,j,sig)
        }
      })
    }
    if(section<0||section===2){
      for(const name of ['methods_generic_va.txt','exports_map.txt']){
        const [id,rows]=await fileRows(name)
        if(latest!==serial)return
        rows.forEach((s,j)=>{
          if(!s.startsWith('0x')&&!s.includes('RVA=0x'))return
          const text=s.toLowerCase()
          if(!text.includes(q))return
          const exact=text.split(/[\s=]+/).some(x=>x===q||x.startsWith('0x')&&x.slice(2)===q)
          add(exact?0:2,id,5,j+1,s.replace(/\s+/g,' '))
        })
      }
    }
    postMessage({serial,count,results:hits.flat().slice(0,limit)})
  } catch { postMessage({serial,error:true}) }
}
