const $=s=>document.querySelector(s), wheel=$("canvas"), ctx=wheel.getContext("2d"), result=$("#result")
if(english){
 document.title='StreamWheel • Spin the wheel'
 const labels={
  '#config':'⚙ Settings','#tools':'Wheels ▾','#spin':'Spin the wheel','#restore':'Restore original list',
  '#clear':'Clear','#settings h2':'Wheel colors','#result small':'✦ RESULT ✦','#remove':'Remove option',
  '#ok':'Close','#filters button':'Search','#more':'Load more','#question':'How should we use your selection?',
  '#append':'Add to list','#replace':'Replace list','#cancel':'Cancel'
 }
 for(const [selector,text] of Object.entries(labels))$(selector).textContent=text
 $('aside footer').firstChild.textContent='Check to include in spin'
 $('#new').placeholder='Add option...'
 for(const [selector,label] of Object.entries({'#sound':'Sound','#mode':'Live mode','#theme':'Dark mode','#hub':'Spin','#new':'New option','#entry button':'Add','#dismiss':'Close','#done':'Close'})){
  $(selector).setAttribute('aria-label',label)
 }
 $('#sound').title='Mute sound'
 $('#mode').title='Enter live mode'
 const tags=['All tags','Shooters','Horror','Survival Horror','FPS','Action','Adventure','RPG','JRPG','Strategy','Open world','Survival','Point & Click','Indie','Puzzle','Free to play']
 Array.from($('#tag').options).forEach((option,i)=>option.textContent=tags[i])
}
const colors=['#4927ab','#ffcc45','#10478c','#ff9471','#006258','#fbd86e','#9a155c','#74e6da']
const palettes=[colors,['#111111','white'],['#007546','white'],['#1254be','white']]
function segment(n){
 const p=palettes[state.palette]??colors
 if(state.palette===0 && n>0 && n===items.length-1 && n%2===0)return ['#ce2844','white']
 return [p[n%p.length],n%2?'#151526':'white']
}
let items=[], angle=0, busy=false, winner, sound=true, audio
const tau=2*Math.PI
const badges=new Map()
function badgeFor(url){
 if(!url)return
 if(!badges.has(url)){
  const img=new Image()
  badges.set(url,img)
  img.onload=draw
  img.src=url
 }
 const img=badges.get(url)
 return img.complete && img.naturalWidth ? img : null
}
function draw(){
 const entries=active()
 ctx.resetTransform();ctx.clearRect(0,0,1400,1400);ctx.translate(700,700)
 const step=tau/items.length
 ctx.fillStyle='#302a45';ctx.beginPath();ctx.arc(0,0,697,0,tau);ctx.fill()
 items.forEach((name,n)=>{
  ctx.save();ctx.rotate(step*n)
  const [fill,ink]=segment(n);ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,670,-step/2,step/2);ctx.fill()
  ctx.strokeStyle='#ffffff44';ctx.lineWidth=2;ctx.stroke()
  ctx.fillStyle=ink;ctx.textAlign='right';ctx.textBaseline='middle'
  ctx.font='bold '+Math.min(52,1750/items.length)+'px system-ui'
  const badge=badgeFor(entries[n].logo)
  let end=616
  if(badge){
   const size=Math.min(86,2750/items.length)
   const x=end-size/2
   ctx.save()
   ctx.fillStyle='#fff'
   ctx.beginPath();ctx.arc(x,0,size/2,0,tau);ctx.fill()
   const scale=size*.8/Math.max(badge.naturalWidth,badge.naturalHeight)
   const w=badge.naturalWidth*scale,h=badge.naturalHeight*scale
   ctx.drawImage(badge,x-w/2,-h/2,w,h)
   ctx.restore()
   end-=size+12
  }
  let t=name.slice(0,75)
  while(t.length && ctx.measureText(t).width>end-191)t=t.slice(0,-1)
  ctx.fillText(t+(t===name?'':'…'),end,0)
  ctx.beginPath();ctx.arc(650*Math.cos(step/2),650*Math.sin(step/2),8,0,tau);ctx.fill()
  ctx.restore()
 })
}
const make=name=>({name,on:true})
let state={current:'Minha roleta',lists:{},dark:false,palette:0}
try{
 if(localStorage.streamWheelV2)state=JSON.parse(localStorage.streamWheelV2)
 else if(localStorage.streamWheel!=null)state.lists[state.current]=localStorage.streamWheel.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(make)
}catch{}

// Switch once on upgrade, then remember the user's last wheel.
if(!state.animalsDefault || !Object.hasOwn(presets,state.current))state.current=defaultWheel
state.animalsDefault=true
function restoreEmpty(key){
 if(key!=='Minha roleta' && state.lists[key]?.length===0)delete state.lists[key]
}
Object.keys(presets).forEach(restoreEmpty)
if(!state.zodiacExpanded){
 const saved=state.lists[zodiac]
 if(saved){
  const existing=new Set(saved.map(row=>row.name.trim().toLowerCase()))
  saved.push(...bronzeAndSaori.filter(name=>!existing.has(name.toLowerCase())).map(make))
 }
 state.zodiacExpanded=true
}
function original(key){
 return presets[key].map((name,index)=>({...make(name),index}))
}
const requested=new URLSearchParams(location.search).get('wheel')
if(shortcuts.includes(requested)){
 state.current=menuKeys[shortcuts.indexOf(requested)]
 history.replaceState(null,'',location.pathname)
}else if(Object.hasOwn(extraWheels,requested)){
 state.current=extraWheels[requested][1]
 state.lists[state.current]=original(state.current)
 history.replaceState(null,'',location.pathname)
}
if(!state.indexed){
 for(const [key,list] of Object.entries(state.lists)){
  if(!Object.hasOwn(presets,key))continue
  for(const row of list){
   const index=presets[key].indexOf(row.name)
   if(index>=0 && !row.logo)row.index=index
  }
 }
 state.indexed=true
}
const rows=()=>state.lists[state.current]??=original(state.current)
const display=row=>english && row.index!=null ? translated[state.current][row.index]??row.name : row.name
const active=()=>rows().filter(r=>r.on)
function save(){try{localStorage.streamWheelV2=JSON.stringify(state)}catch{}}
function update(){
 items=active().map(display)
 $('#count').textContent=items.length+' / '+rows().length
 $('#spin').disabled=$('#hub').disabled=items.length<2
 $('#hint').textContent=items.length<2?tr('Marque pelo menos duas opções','Select at least two options'):tr('Pressione espaço para girar','Press Space to spin')
 angle=0;wheel.style.transform='';draw();save()
}
const box=$('#rows'),fresh=$('#new')
function render(){
 $('#title').textContent=wheelTitles[state.current]
 $('#restore').hidden=state.current==='Minha roleta'||rows().length>0
 box.replaceChildren()
 for(const [i,row] of rows().entries()){
  const line=document.createElement('div'),check=document.createElement('input'),name=document.createElement('input'),del=document.createElement('button')
  line.className='row'
  check.type='checkbox';check.checked=row.on;check.setAttribute('aria-label',tr('Incluir opção ','Include option ')+(i+1))
  check.onchange=()=>{row.on=check.checked;update()}
  name.type='text';name.value=display(row);name.setAttribute('aria-label',tr('Editar opção ','Edit option ')+(i+1))
  name.onchange=()=>{const value=name.value.trim()
   if(value && value!==display(row)){row.name=value;delete row.index}
   name.value=display(row);update()}
  name.onkeydown=e=>{if(e.key==='Escape')name.value=row.name;if(['Escape','Enter'].includes(e.key))name.blur()}
  del.textContent='×';del.title=tr('Excluir opção ','Delete option ')+(i+1)
  del.onclick=()=>{rows().splice(i,1);render()}
  line.append(check,name,del);box.append(line)
 }
 update()
}
function insert(names,logos){
 rows().push(...names.map(name=>logos?.get(name)?{...make(name),logo:logos.get(name)}:make(name)));fresh.value='';render();box.scrollTop=box.scrollHeight;fresh.focus()
}
$('#entry').onsubmit=e=>{e.preventDefault();if(fresh.value.trim())insert([fresh.value.trim()])}
const bulk=$('#bulk'), bulkText=$('#bulkText')
const splitNames=text=>text.split(/\r\n?|\n/).map(line=>line.trim()).filter(Boolean)
if(english){
 $('#pasteList').textContent=$('#bulkTitle').textContent='Paste list'
 $('#bulkClose').setAttribute('aria-label','Close')
 $('#bulkLabel').textContent='Paste one name per line. Blank lines are ignored.'
 $('#bulkAdd').textContent='Add to list'
 $('#bulkReplace').textContent='Replace list'
}
function previewList(){
 const count=splitNames(bulkText.value).length
 $('#bulkCount').textContent=count+(count===1?tr(' opção',' option'):tr(' opções',' options'))
 $('#bulkAdd').disabled=$('#bulkReplace').disabled=!count
}
$('#pasteList').onclick=()=>{
 bulkText.value=''
 previewList()
 bulk.showModal()
 bulkText.focus()
}
bulkText.oninput=previewList
$('#bulkClose').onclick=()=>bulk.close()
function pasteNames(replace){
 const names=splitNames(bulkText.value)
 if(!names.length)return
 if(replace)state.lists[state.current]=[]
 bulk.close()
 insert(names)
}
$('#bulkAdd').onclick=()=>pasteNames(false)
$('#bulkReplace').onclick=()=>pasteNames(true)
fresh.onpaste=e=>{
 const text=e.clipboardData.getData('text')
 if(!/[\r\n]/.test(text))return
 e.preventDefault()
 const names=splitNames(text)
 if(names.length)insert(names)
}
$('#restore').onclick=()=>{restoreEmpty(state.current);render()}
const clearDialog=$('#clearDialog')
if(english){
 $('#clearTitle').textContent='Clear this list?'
 $('#cancelClear').textContent='Cancel'
 $('#confirmClear').textContent='Clear list'
}
$('#clear').onclick=()=>{
 const title=wheelTitles[state.current]
 $('#clearMessage').textContent=tr('Todos os itens de “'+title+'” serão removidos.','All items in “'+title+'” will be removed.')
 clearDialog.showModal()
}
$('#cancelClear').onclick=()=>clearDialog.close()
$('#confirmClear').onclick=()=>{
 clearDialog.close()
 state.lists[state.current]=[]
 render()
 fresh.focus()
}
const menus=$('#menus'),tools=$('#tools')
function toggle(open){menus.hidden=!open;tools.setAttribute('aria-expanded',String(open))}
tools.onclick=()=>toggle(menus.hidden)
document.addEventListener('click',e=>{if(e.target!==tools)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
menuKeys.forEach((key,i)=>{
 const btn=document.createElement('button')
 btn.textContent=shortcutIcons[i]+'  '+wheelTitles[key]
 btn.onclick=()=>{if(busy)return;restoreEmpty(key);state.current=key;fresh.value='';render();box.scrollTop=0}
 menus.append(btn)
})
const theme=$('#theme'),settings=$('#settings')
function paint(){
 document.documentElement.toggleAttribute('data-dark',state.dark)
 document.body.classList.toggle('dark',state.dark)
 theme.textContent=state.dark?'☀':'☾'
 theme.setAttribute('aria-pressed',String(state.dark))
 theme.title=state.dark?tr('Usar tema claro','Use light theme'):tr('Usar tema escuro','Use dark theme')
 settings.querySelectorAll('.choice').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.palette)))
 save()
}
theme.onclick=()=>{state.dark=!state.dark;paint()}
$('#config').onclick=()=>settings.showModal()
$('#done').onclick=()=>settings.close()
;[tr('Colorida','Multicolor'),tr('Preto e branco','Black and white'),tr('Verde e branco','Green and white'),tr('Azul e branco','Blue and white')].forEach((label,i)=>{
 const btn=document.createElement('button'),sample=document.createElement('span')
 const p=palettes[i]
 sample.className='sample'
 sample.style.background='conic-gradient('+p.map((c,j)=>c+' '+j*360/p.length+'deg '+(j+1)*360/p.length+'deg').join(',')+')'
 btn.className='choice';btn.append(sample,label);settings.append(btn)
 btn.onclick=()=>{state.palette=i;paint();draw();settings.close()}
})
paint();render()
function setToggle(button,active,action){
 button.setAttribute('aria-pressed',String(active))
 button.title=action
}
$('#mode').onclick=e=>{
 const live=document.body.classList.toggle('focus')
 setToggle(e.currentTarget,live,live?tr('Sair do modo live','Exit live mode'):tr('Entrar no modo live','Enter live mode'))
}
$('#sound').onclick=e=>{
 sound=!sound
 setToggle(e.currentTarget,sound,sound?tr('Desligar som','Mute sound'):tr('Ligar som','Enable sound'))
}
function tone(freq,len,delay=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay
 o.type='triangle';o.frequency.value=freq;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.18,start);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 o.start(start);o.stop(start+len)
}
function lock(value){
 busy=value
 for(const el of document.querySelectorAll('main button,main input,#tools,#config,#language'))el.disabled=value
}
function spin(){
 if(busy||items.length<2||result.open||settings.open||catalog.open||bulk.open||clearDialog.open)return
 try{audio??=new AudioContext();audio.resume()}catch{}
 lock(true)
 const start=performance.now(), initial=angle, duration=5700+Math.random()*1800
 const distance=tau*(7+Math.random()),step=tau/items.length
 const index=()=>Math.floor(angle/step+.5)
 function frame(now){
  const old=index(), t=Math.min(1,Math.max(0,(now-start)/duration))
  angle=initial+distance*(1-(1-t)**2.6)
  wheel.style.transform='rotate('+angle+'rad)'
  if(old!==index()){
   tone(1350,.045)
   $('i').animate([{transform:'rotate(-23deg)'},{transform:'rotate(0)'}],100)
  }
  if(t<1)return requestAnimationFrame(frame)
  winner=(items.length-index()%items.length)%items.length
  angle%=tau;lock(false)
  $('h1').textContent=items[winner];result.showModal();$('#ok').focus()
  ;[523,659,784,1047].forEach((f,i)=>tone(f,.48,i*.11))
  celebrate()
 }
 requestAnimationFrame(frame)
}
$('#hub').onclick=$('#spin').onclick=spin
document.onkeydown=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)spin()}}
$('#ok').onclick=()=>result.close()
$("#remove").onclick=()=>{rows().splice(rows().indexOf(active()[winner]),1);render();result.close()}

function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return

 result.animate([
  {transform:'scale(.92)'},
  {transform:'scale(1.055)',offset:.32},
  {transform:'scale(1)'}
 ],{duration:320,easing:'ease-out'})
 const radius=Math.min(innerWidth,innerHeight)*.34
 for(let j=0;j<105;j++){
  const p=document.createElement('em')
  p.style.background=colors[j%colors.length]
  result.append(p)
  const direction=j*2.4, spread=radius*(.16+Math.random()*.84)
  const dx=Math.cos(direction)*spread, dy=Math.sin(direction)*spread
  const spin=(Math.random()-.5)*1100
  const frames=Array.from({length:25},(_,i)=>{
   const t=i/24
   const burst=1-(1-t)**6
   const x=dx*burst+12*t*Math.sin(10*t+j)
   const y=(dy*.65-radius*.26)*burst+innerHeight*.96*t*t
   const z=165*burst-85*t
   return {
    transform:'perspective(700px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateZ('+(j*73+spin*t)+'deg) rotateX('+(j*31+480*t)+'deg)',
    opacity:Math.min(1,t*12,(1-t)*4)
   }
  })
  p.animate(frames,{duration:1250+Math.random()*450,delay:Math.random()*90,fill:'both'}).onfinish=()=>p.remove()
 }
}
result.addEventListener('close',()=>result.querySelectorAll('em').forEach(p=>p.remove()))
const catalog=$('#catalog'), games=$('#games'), feedback=$('#feedback')
const include=$('#include'), more=$('#more'), selected=new Set(), shown=new Set()
const steamButton=document.createElement('button')
steamButton.textContent=tr('🎮  Games da Steam','🎮  Steam games')
const browse=document.createElement('button')
browse.className='browse'
browse.textContent=tr('Ver mais','See more')
browse.onclick=()=>{if(!busy)location.href=new URL('wheels',document.baseURI).href}
menus.append(steamButton,browse)
const tag=$('#tag'), query=$('#query')
const steamTags=Array.from(tag.options)
const selectAll=document.createElement('button')
selectAll.textContent=tr('Selecionar todos','Select all')
more.after(selectAll)
selectAll.onclick=()=>{
 for(const check of games.querySelectorAll('input:enabled:not(:checked)'))check.click()
}
const clubLogos=new Map()
let teamMode=false
let pending, offset, filters
function countSelected(){
 include.disabled=!selected.size
 include.textContent=tr('Adicionar (','Add (')+selected.size+')'
}
function catalogRow(name,existing){
 const label=document.createElement('label'), check=document.createElement('input')
 check.type='checkbox'
 check.disabled=false
 check.checked=selected.has(name)
 check.onchange=()=>{
  if(check.checked)selected.add(name)
  else selected.delete(name)
  countSelected()
 }
 label.append(check)
 if(teamMode && clubLogos.has(name)){
  const logo=new Image(26,26)
  logo.alt='';logo.onerror=()=>logo.remove();logo.src=clubLogos.get(name)
  label.append(logo)
 }
 label.append(name+(existing?tr(' · Já na lista',' · Already listed'):''))
 games.append(label)
}
async function searchCatalog(reset=true){
 pending?.abort()
 const controller=pending=new AbortController()
 if(reset){
  filters={term:$('#query').value.trim(),tag:$('#tag').value}
  offset=0
  shown.clear()
  games.replaceChildren()
  games.scrollTop=0
 }
 selectAll.disabled=true
 more.disabled=true
 feedback.textContent=teamMode?tr('Buscando times…','Loading teams…'):tr('Buscando jogos na Steam…','Searching Steam…')
 try{
  if(location.protocol==='file:')throw Error()
  const params=new URLSearchParams({...filters,start:offset})
  const response=await fetch((teamMode?'api/teams?':'api/steam?')+params,{signal:controller.signal})
  if(!response.ok)throw Error()
  const {names,next,logos={}}=await response.json()
  if(controller.signal.aborted)return
  if(teamMode){
   for(const [name,url] of Object.entries(logos))clubLogos.set(name,url)
   // Older lists stored only the team name.
   let changed=false
   for(const row of rows()){
    if(!row.logo && clubLogos.has(row.name)){
     row.logo=clubLogos.get(row.name)
     changed=true
    }
   }
   if(changed){draw();save()}
  }
  const existing=new Set(rows().map(row=>display(row).trim().toLowerCase()))
  for(const name of names){
   if(shown.has(name))continue
   shown.add(name)
   catalogRow(name,existing.has(name.toLowerCase()))
  }
  selectAll.disabled=!games.querySelector('input:enabled')
  offset=next
  more.disabled=next===null
  const subject=teamMode?tr('os times','teams'):tr('os jogos','games')
  feedback.textContent=shown.size
   ? tr('Selecione '+subject+' que deseja adicionar à roleta.','Select '+subject+' to add to the wheel.')
   : teamMode?tr('Nenhum time encontrado. Confira o nome ou a série.','No teams found. Check the name or division.'):tr('Nenhum jogo encontrado. Tente outro nome ou tag.','No games found. Try another name or tag.')
 }catch{
  if(controller.signal.aborted)return
  feedback.textContent=location.protocol==='file:'?tr('Execute node server.mjs e abra http://localhost:3000','Run node server.mjs and open http://localhost:3000'):teamMode?tr('Não foi possível consultar a ESPN. Tente buscar novamente.','Could not reach ESPN. Try again.'):tr('Não foi possível consultar a Steam. Tente buscar novamente.','Could not reach Steam. Try again.')
  more.disabled=!offset
 }
}
steamButton.onclick=()=>openCatalog('steam')
function openCatalog(id){
 if(busy)return
 const [,pt,en,leagues]=catalogs[id]
 teamMode=!!leagues
 const divisions=Object.entries(leagues||{}).map(([code,name])=>new Option(name,code))
 $('#catalogTitle').textContent=tr(pt,en)
 query.placeholder=teamMode?tr('Nome ou sigla do time','Team name or abbreviation'):tr('Nome do jogo','Game name')
 query.setAttribute('aria-label',query.placeholder)
 tag.replaceChildren(...(teamMode?divisions:steamTags))
 tag.setAttribute('aria-label',teamMode?tr('Liga','League'):tr('Tipo de jogo','Game type'))
 more.hidden=teamMode
 selectAll.hidden=!teamMode
 clubLogos.clear()
 selected.clear()
 countSelected()
 $('#filters').reset()
 catalog.showModal()
 searchCatalog()
}
$('#filters').onsubmit=e=>{e.preventDefault();searchCatalog()}
$('#tag').onchange=()=>searchCatalog()
more.onclick=()=>searchCatalog(false)
$('#dismiss').onclick=()=>catalog.close()
catalog.onclose=()=>pending?.abort()
const decision=$('#decision')
function applySelection(replace){
 const existing=new Set(rows().map(row=>display(row).trim().toLowerCase()))
 const names=[...selected].filter(name=>replace||!existing.has(name.trim().toLowerCase()))
 if(replace)state.lists[state.current]=[]
 decision.close()
 catalog.close()
 insert(names,teamMode?clubLogos:null)
}
include.onclick=()=>{
 if(!selected.size)return
 if(!rows().length)return applySelection(false)
 $('#summary').textContent=tr('Lista atual: ','Current list: ')+wheelTitles[state.current]+' ('+rows().length+'). '+
  tr('Substituir remove os itens atuais e mantém apenas a seleção.','Replacing removes all current items and keeps only your selection.')
 decision.showModal()
}
$('#append').onclick=()=>applySelection(false)
$('#replace').onclick=()=>applySelection(true)
$('#cancel').onclick=()=>decision.close()

if(Object.hasOwn(catalogs,requested)){
 history.replaceState(null,'',location.pathname)
 openCatalog(requested)
}
