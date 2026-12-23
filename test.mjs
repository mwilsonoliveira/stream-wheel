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
 assert.deepEqual(files,['WheelPixel.ttf','app.js','index.html','pixel.css','wheels.html','wheels.js'])
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const get=path=>fetch('http://127.0.0.1:'+server.address().port+path)
 for(const path of ['/','/index.html?wheel=brazil',...files.map(f=>'/'+f)]){
  const response=await get(path)
  assert.equal(response.status,200,path)
  assert.ok((await response.arrayBuffer()).byteLength)
 }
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
