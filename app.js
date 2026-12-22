const $=s=>document.querySelector(s), edit=$('textarea'), wheel=$('canvas'), ctx=wheel.getContext('2d'), result=$('#result'), picker=$('#picker'), select=$('select'), search=$('input')
const colors=['#7846e6','#de417e','#ee713c','#138f91','#316edc','#a440cb','#ea5057','#237fb4']
const packs={
'Dias da semana':'Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo',
'Tipos de veículos':'Carro|Moto|Ônibus|Bicicleta|Caminhão|Van|Trem|Avião|Barco|Helicóptero|Trator|Patinete',
'Games de SNES • seleção':'Super Mario World|Chrono Trigger|Super Metroid|Donkey Kong Country|Mega Man X|Super Mario Kart|F-Zero|EarthBound|The Legend of Zelda: A Link to the Past|Super Castlevania IV|Contra III|Secret of Mana|Final Fantasy IV|Final Fantasy VI|Final Fantasy V|Donkey Kong Country 2|Donkey Kong Country 3|Mega Man X2|Mega Man X3|Super Mario RPG|Kirby Super Star|Kirby’s Dream Land 3|Street Fighter II|Mortal Kombat II|Super Punch-Out!!|Yoshi’s Island|Star Fox|Super Bomberman|Super Ghouls ’n Ghosts|ActRaiser|Breath of Fire|Breath of Fire II|Lufia II|Terranigma|Illusion of Gaia|Top Gear|Goof Troop|Aladdin|The Lion King|Super Mario All-Stars|Pilotwings|Super Turrican|TMNT IV: Turtles in Time|Demon’s Crest|Rock n’ Roll Racing|Harvest Moon|Sunset Riders|Super R-Type|Zombies Ate My Neighbors',
'Shooters da Steam • seleção offline':'Counter-Strike 2|Team Fortress 2|DOOM Eternal|Left 4 Dead 2|Half-Life|Half-Life 2|Black Mesa|Apex Legends|Destiny 2|Borderlands 2|Deep Rock Galactic|Titanfall 2|ULTRAKILL|Quake|Warframe|PUBG: Battlegrounds|The Finals|Overwatch 2|Halo Infinite|PAYDAY 2|BioShock Infinite|Far Cry 3|Helldivers 2|Insurgency: Sandstorm'
}
let items=[], angle=0, busy=false, winner, sound=true, audio
const tau=2*Math.PI
function draw(){
 ctx.resetTransform();ctx.clearRect(0,0,1400,1400);ctx.translate(700,700)
 const step=tau/items.length
 ctx.fillStyle='#302a45';ctx.beginPath();ctx.arc(0,0,697,0,tau);ctx.fill()
 items.forEach((name,n)=>{
  ctx.save();ctx.rotate(step*n)
  ctx.fillStyle=colors[n%8];ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,670,-step/2,step/2);ctx.fill()
  ctx.strokeStyle='#ffffff44';ctx.lineWidth=2;ctx.stroke()
  ctx.fillStyle='white';ctx.textAlign='right';ctx.textBaseline='middle'
  ctx.font='bold '+Math.min(52,1750/items.length)+'px system-ui'
  let t=name.slice(0,75)
  while(t.length && ctx.measureText(t).width>425)t=t.slice(0,-1)
  ctx.fillText(t+(t===name?'':'…'),616,0)
  ctx.beginPath();ctx.arc(650*Math.cos(step/2),650*Math.sin(step/2),8,0,tau);ctx.fill()
  ctx.restore()
 })
}
function update(){
 items=edit.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 try{localStorage.streamWheel=edit.value}catch{}
 $('#count').textContent=items.length
 $('#spin').disabled=$('#hub').disabled=items.length<2
 $('#hint').textContent=items.length<2?'Adicione pelo menos duas opções':'Pressione espaço para girar'
 angle=0;wheel.style.transform='';draw()
}
edit.value=packs['Games de SNES • seleção'].split('|').slice(0,8).join('\n')
try{edit.value=localStorage.streamWheel??edit.value}catch{}
edit.oninput=update;update()
$('#clear').onclick=()=>{edit.value='';update();edit.focus()}
$('#mode').onclick=e=>e.target.textContent=document.body.classList.toggle('focus')?'Editar':'Modo live'
$('#sound').onclick=e=>e.target.textContent=(sound=!sound)?'Som ligado':'Som desligado'
function tone(freq,len,delay=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay
 o.type='triangle';o.frequency.value=freq;o.connect(g);g.connect(audio.destination)
 g.gain.setValueAtTime(.18,start);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 o.start(start);o.stop(start+len)
}
function lock(value){
 busy=value
 for(const el of document.querySelectorAll('main button,textarea'))el.disabled=value
}
function spin(){
 if(busy||items.length<2||result.open||picker.open)return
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
  for(let j=0;j<100;j++){
   const p=document.createElement('em');result.append(p)
   p.style.left=Math.random()*100+'vw';p.style.background=colors[j%8]
   p.animate([{transform:'translateY(0)'},{transform:'translate(8vw,110vh) rotate(650deg)'}],{duration:1300+Math.random()*1500,delay:Math.random()*500}).onfinish=()=>p.remove()
  }
 }
 requestAnimationFrame(frame)
}
$('#hub').onclick=$('#spin').onclick=spin
document.onkeydown=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)spin()}}
$('#ok').onclick=()=>result.close()
$('#remove').onclick=()=>{items.splice(winner,1);edit.value=items.join('\n');update();result.close()}
const chosen=new Set(), collection=()=>packs[select.value].split('|')
for(const key of Object.keys(packs))select.add(new Option(key,key))
function refresh(){
 $('#add').textContent='Adicionar ('+chosen.size+')';$('#add').disabled=!chosen.size
}
function list(){
 const box=$('#list');box.replaceChildren()
 for(const name of collection()){
  if(!name.toLowerCase().includes(search.value.trim().toLowerCase()))continue
  const label=document.createElement('label'),check=document.createElement('input')
  check.type='checkbox';check.checked=chosen.has(name)
  check.onchange=()=>{check.checked?chosen.add(name):chosen.delete(name);refresh()}
  label.append(check,name);box.append(label)
 }
 if(!box.children.length)box.textContent='Nenhum resultado'
 refresh()
}
select.onchange=()=>{chosen.clear();search.value='';list()}
search.oninput=list
$('#packs').onclick=()=>{select.onchange();picker.showModal()}
$('#close').onclick=()=>picker.close()
function append(names){
 edit.value=items.concat([...names].filter(x=>!items.includes(x))).join('\n')
 update();picker.close();edit.scrollTop=edit.scrollHeight
}
$('#all').onclick=()=>append(collection())
$('#add').onclick=()=>append(chosen)
