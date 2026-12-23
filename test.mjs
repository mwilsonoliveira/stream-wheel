import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {server} from './server.mjs'
import {handleApi} from './api.mjs'
import worker from './worker.mjs'

const req=path=>new Request('https://wheel.example'+path)
test('only frontend files are public and served locally',async t=>{
 const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'))
 assert.equal(config.main,'worker.mjs')
 assert.equal(config.ratelimits[0].name,'API_LIMIT')
 const files=readdirSync(config.assets.directory).sort()
 assert.deepEqual(files,['WheelPixel.ttf','ads.js','app.js','index.html','pixel.css','share.png','wheels.html','wheels.js'])
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const get=path=>fetch('http://127.0.0.1:'+server.address().port+path)
 for(const path of ['/','/index.html?wheel=brazil',...files.map(f=>'/'+f)]){
  const response=await get(path)
  assert.equal(response.status,200,path)
  assert.ok((await response.arrayBuffer()).byteLength)
 }
 const html=await (await get('/')).text()
 const head=html.split('<script>')[0]
 const meta=key=>head.match(new RegExp('<meta property="og:'+key+'" content="([^"]+)"'))?.[1]
 assert.equal(meta('url'),'https://www.mrstream.com.br/stream-wheel')
 assert.ok(meta('title') && meta('description'))
 const image=new URL(meta('image'))
 assert.equal(image.protocol,'https:')
 const res=await get(image.pathname)
 assert.equal(res.headers.get('content-type'),'image/png')
 const png=Buffer.from(await res.arrayBuffer())
 assert.equal(png.readUInt32BE(16),Number(meta('image:width')))
 assert.equal(png.readUInt32BE(20),Number(meta('image:height')))
 assert.equal((await get('/worker.mjs')).status,404)
 assert.equal((await get('/api/teams?tag=unknown')).status,400)
})

test('Cloudflare entry point enforces the API limit',async t=>{
 globalThis.caches={default:{}}
 t.after(()=>delete globalThis.caches)
 const env={API_LIMIT:{limit:async()=>({success:false})}}
 assert.equal((await worker.fetch(req('/api/steam'),env)).status,429)
 assert.equal((await worker.fetch(req('/unknown'),env)).status,404)
})

test('Steam cache normalizes query parameters and keeps pagination',async()=>{
 const stored=new Map()
 const cache={match:async key=>stored.get(key),put:async(key,value)=>stored.set(key,value)}
 let calls=0
 const upstream=async url=>{
  calls++
  assert.equal(url.searchParams.get('tags'),'1667')
  return Response.json({results_html:'<span class="title">A &amp; B</span>',total_count:31})
 }
 for(const path of ['/api/steam?tag=1667','/api/steam?start=0&tag=1667&x=1']){
  const result=await handleApi(req(path),{cache,upstream})
  assert.deepEqual(await result.json(),{names:['A & B'],next:30})
 }
 assert.equal(calls,1)
})

test('ESPN preserves badges and filters names without accents',async()=>{
 const logo='https://example.org/club.png'
 const upstream=async()=>Response.json({sports:[{leagues:[{teams:[
  {team:{displayName:'Grêmio',logos:[{href:logo}]}},{team:{displayName:'Outro'}}
 ]}]}]})
 const result=await handleApi(req('/api/teams?tag=1&term=gremio'),{upstream})
 assert.deepEqual(await result.json(),{names:['Grêmio'],logos:{'Grêmio':logo},next:null})
})
import {runInNewContext} from 'node:vm'

test('responsive preview never contacts Google or mounts in live mode',()=>{
 const source=readFileSync('public/ads.js','utf8')
 function simulate(search,configured=false){
  const rails=[],scripts=[],window={}
  let resize,focus=true
  const desktop={matches:false,addEventListener:(_,fn)=>{resize=fn},removeEventListener:()=>{resize=null}}
  const document={
   querySelector:()=>({content:'ca-pub-3681057417851859'}),
   documentElement:{lang:'pt-BR'},
   createElement:()=>({dataset:{},append(label,child){this.label=label;this.child=child}}),
   body:{classList:{contains:()=>focus},append:el=>rails.push(el)},
   head:{append:el=>scripts.push(el)}
  }
  const code=configured?source.replace("const enabled=false","const enabled=true"):source
  runInNewContext(code,{document,window,location:{search,protocol:'https:',hostname:'www.mrstream.com.br'},URLSearchParams,
   matchMedia:()=>desktop,MutationObserver:class{constructor(fn){this.fn=fn}observe(){}disconnect(){}}
  })
  assert.equal(rails.length,0)
  desktop.matches=true
  resize?.()
  assert.equal(rails.length,0)
  focus=false
  resize?.()
  return {rails,scripts,window}
 }
 const disabled=simulate('')
 assert.equal(disabled.rails.length,0)
 assert.equal(disabled.scripts.length,0)
 const demo=simulate('?preview=ads',true)
 assert.equal(demo.rails.length,1)
 assert.equal(demo.scripts.length,0)
 const enabled=simulate('',true)
 assert.deepEqual(enabled.rails.map(r=>r.child.dataset.adSlot),['7924204856'])
 assert.equal(enabled.scripts.length,1)
 assert.equal(enabled.window.adsbygoogle.length,1)
})
