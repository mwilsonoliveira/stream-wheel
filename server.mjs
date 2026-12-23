import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

export async function searchSteam(params,request=fetch){
 const url=new URL('https://store.steampowered.com/search/results/')
 const tag=params.get('tag'), term=params.get('term')?.trim().slice(0,100)
 const start=Math.max(0,Math.min(100000,parseInt(params.get('start'),10)||0))
 const count=30
 url.search=new URLSearchParams({infinite:'1',category1:'998',count,start,cc:'BR',l:'brazilian'})
 if(term)url.searchParams.set('term',term)
 if(/^\d{1,9}$/.test(tag))url.searchParams.set('tags',tag)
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

export const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost')
  if(url.pathname==='/api/steam'||url.pathname==='/api/teams'){
   const search=url.pathname==='/api/teams'?searchTeams:searchSteam
   const page=await search(url.searchParams)
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
   return res.end(JSON.stringify(page))
  }
  const files=new Map([
   ['/','text/html'],['/index.html','text/html'],['/app.js','text/javascript'],
   ['/wheels.html','text/html'],['/wheels.js','text/javascript'],['/pixel.css','text/css'],['/WheelPixel.ttf','font/ttf']
  ])
  const type=files.get(url.pathname)
  if(!type)return res.writeHead(404).end()
  const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
  const data=await readFile(new URL(file,import.meta.url))
  res.writeHead(200,{'Content-Type':type==='font/ttf'?type:type+'; charset=utf-8'})
  res.end(data)
 }catch(error){
  console.error(error.message)
  res.writeHead(502).end()
 }
})
if(import.meta.main)server.listen(3000,'127.0.0.1',()=>console.log('http://localhost:3000'))
