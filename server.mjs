import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

import {handleApi} from './api.mjs'
export {searchTeams,searchSteam} from './api.mjs'

export const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost')
  if(url.pathname.startsWith('/api/')){
   const response=await handleApi(new Request(url,{method:req.method}))
   res.writeHead(response.status,Object.fromEntries(response.headers))
   return res.end(await response.text())
  }
  const files=new Map([
   ['/','text/html'],['/index.html','text/html'],['/app.js','text/javascript'],['/ads.js','text/javascript'],
   ['/wheels.html','text/html'],['/wheels.js','text/javascript'],['/share.png','image/png'],['/pixel.css','text/css'],['/WheelPixel.ttf','font/ttf']
  ])
  if(url.pathname==='/wheels')url.pathname='/wheels.html'
  const type=files.get(url.pathname)
  if(!type)return res.writeHead(404).end()
  const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
  const data=await readFile(new URL('public/'+file,import.meta.url))
  res.writeHead(200,{'Content-Type':type.startsWith('text/')?type+'; charset=utf-8':type})
  res.end(data)
 }catch(error){
  console.error(error.message)
  res.writeHead(502).end()
 }
})
if(import.meta.main){
 const port=Number(process.env.PORT||3000)
 server.listen(port,'127.0.0.1',()=>console.log('http://localhost:'+port))
}
