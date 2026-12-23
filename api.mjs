function steamFilters(params){
 const tag=params.get('tag')
 return {
  tag:/^\d{1,9}$/.test(tag)?tag:'',
  term:params.get('term')?.trim().slice(0,100)||'',
  start:Math.max(0,Math.min(100000,parseInt(params.get('start'),10)||0))
 }
}

export async function searchSteam(params,request=fetch){
 const url=new URL('https://store.steampowered.com/search/results/')
 const {tag,term,start}=steamFilters(params)
 const count=30
 url.search=new URLSearchParams({infinite:'1',category1:'998',count,start,cc:'BR',l:'brazilian'})
 if(term)url.searchParams.set('term',term)
 if(tag)url.searchParams.set('tags',tag)
 const response=await request(url,{signal:AbortSignal.timeout(10000)})
 if(!response.ok)throw Error('Steam HTTP '+response.status)
 const {results_html,total_count}=await response.json()
 if(typeof results_html!=='string')throw Error('Invalid Steam response')
 const titles=[...results_html.matchAll(/<span\s+class=["']title["'][^>]*>([\s\S]*?)<\/span>/gi)]
 const names=titles.map(match=>match[1].replace(/<[^>]*>/g,'').trim()
  .replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(n[0]==='x'?parseInt(n.slice(1),16):Number(n)))
  .replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'))
  .filter(Boolean)
 if(!names.length && start===0 && Number(total_count)>0)throw Error('Missing Steam titles')
 const next=names.length && start+count<Number(total_count) && start+count<=100000 ? start+count : null
 return {names:[...new Set(names)],next}
}


const leagues=new Map()
const leaguePaths=new Map([
 ['1','soccer/bra.1'],['2','soccer/bra.2'],
 ...['eng.1','esp.1','ita.1','ger.1','fra.1','por.1','ned.1'].map(code=>[code,'soccer/'+code]),
 ['mlb','baseball/mlb'],['nba','basketball/nba'],['nfl','football/nfl']
])
const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()

export async function searchTeams(params,request=fetch){
 const division=params.get('tag')||'1'
 if(!leaguePaths.has(division))throw Error('Unknown league')
 const term=normalize(params.get('term')||'')
 let entry=leagues.get(division)
 if(!entry||entry.until<Date.now()){
  const url='https://site.api.espn.com/apis/site/v2/sports/'+leaguePaths.get(division)+'/teams?limit=100&lang=pt&region=br'
  const response=await request(url,{signal:AbortSignal.timeout(10000)})
  if(!response.ok)throw Error('ESPN HTTP '+response.status)
  const data=await response.json()
  const clubs=data.sports?.[0]?.leagues?.[0]?.teams
   ?.map(({team})=>({name:team.displayName?.trim()||team.name,code:team.abbreviation||'',
    logo:team.logos?.find(item=>item.href?.startsWith('https://'))?.href||''}))
   .filter(club=>club.name)
  if(!clubs?.length)throw Error('ESPN: missing clubs')
  entry={clubs,until:Date.now()+3600000}
  leagues.set(division,entry)
 }
 const matches=entry.clubs.filter(c=>normalize(c.name).includes(term)||normalize(c.code)===term)
 const names=matches.map(c=>c.name).sort((a,b)=>a.localeCompare(b,'pt-BR'))
 const logos=Object.fromEntries(matches.filter(c=>c.logo).map(c=>[c.name,c.logo]))
 return {names:[...new Set(names)],logos,next:null}
}

function errorResponse(status,error){
 return Response.json({error},{status,headers:{'Cache-Control':'no-store'}})
}

export async function handleApi(request,{cache,limiter,upstream=fetch}={}){
 const url=new URL(request.url)
 const steam=url.pathname==='/api/steam'
 if(!steam && url.pathname!=='/api/teams')return errorResponse(404,'Not found')
 if(request.method!=='GET')return errorResponse(405,'GET only')
 const params=url.searchParams
 if(!steam && !leaguePaths.has(params.get('tag')||'1'))return errorResponse(400,'Unknown league')
 try{
  if(limiter){
   const key=request.headers.get('CF-Connecting-IP')||'unknown'
   const {success}=await limiter.limit({key})
   if(!success)return errorResponse(429,'Too many requests')
  }
  // Cache only normalized Steam searches. ESPN already caches each complete league.
  if(steam && cache){
   url.search=new URLSearchParams(steamFilters(params))
   const hit=await cache.match(url.href).catch(()=>null)
   if(hit)return hit
  }
  const page=await (steam?searchSteam:searchTeams)(params,upstream)
  const response=Response.json(page,{headers:{
   'Cache-Control':steam && cache?'public, max-age=300':'no-store'
  }})
  if(steam && cache)await cache.put(url.href,response.clone()).catch(()=>{})
  return response
 }catch(error){
  console.error(error.message)
  return errorResponse(502,'Upstream unavailable')
 }
}
