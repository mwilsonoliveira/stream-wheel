let english=false
try{english=localStorage.wheelLanguage==='en'}catch{}
const tr=(pt,en)=>english?en:pt
document.documentElement.lang=tr('pt-BR','en')
const language=document.querySelector('#language')
language.value=tr('pt','en')
language.setAttribute('aria-label',tr('Idioma','Language'))
document.querySelector('#flag').innerHTML='<svg viewBox="0 0 30 20">'+tr(
  '<rect width="30" height="20" fill="#009c3b"/><path fill="#ffdf00" d="M2 10L15 2l13 8-13 8z"/><circle cx="15" cy="10" r="5" fill="#002776"/><path stroke="white" fill="none" d="M10 9q5-1 9 3"/>','<rect width="30" height="20" fill="#bb2543"/><path stroke="white" stroke-width="1.55" d="M0 2.3h30M0 5.4h30M0 8.5h30M0 11.6h30M0 14.7h30M0 17.8h30"/><path fill="#21396b" d="M0 0h14v11H0z"/><path stroke="white" stroke-dasharray="1 2" d="M2 2h11M2 5h11M2 8h11"/>'
)+'</svg>'
language.onchange=()=>{
 try{localStorage.wheelLanguage=language.value}catch{return}
 location.reload()
}
const regions='AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ')
function countries(locale){
 const names=new Intl.DisplayNames(locale,{type:'region'})
 return regions.map(code=>names.of(code))
}
const extraWheels={
 countries:['🌎','Países do mundo','Countries of the world',countries('pt-BR'),countries('en')],
 fish:['🐟','Peixes de água doce','Freshwater fish',
 'Tucunaré|Pirarucu|Dourado|Pacu|Tambaqui|Pintado|Tilápia|Lambari|Traíra|Piranha|Carpa|Truta-arco-íris|Bagre|Aruanã|Pirarara|Matrinxã'.split('|'),
 'Peacock bass|Arapaima|Golden dorado|Pacu|Tambaqui|Spotted sorubim|Tilapia|Lambari|Wolf fish|Piranha|Carp|Rainbow trout|Catfish|Arowana|Redtail catfish|Matrinxã'.split('|')],
 planes:['✈️','Tipos de aviões','Types of airplanes',
 'Caça|Cargueiro|Jato executivo|Hidroavião|Monomotor|Bimotor|Planador|Avião agrícola|Avião de passageiros|Avião acrobático|Bombardeiro|Avião anfíbio|Ultraleve|Avião de treinamento'.split('|'),
 'Fighter jet|Cargo plane|Business jet|Seaplane|Single-engine plane|Twin-engine plane|Glider|Crop duster|Airliner|Aerobatic airplane|Bomber|Amphibious airplane|Ultralight|Trainer'.split('|')],
 beer:['🍺','Tipos de cervejas','Beer styles',
 'Pilsner|IPA|Stout|Porter|Weissbier|Saison|Witbier|Pale Ale|Bock|Dunkel|Kölsch|Helles|Gose|Belgian Tripel|Brown Ale|Barleywine'.split('|')]
}
const packs={
'Dias da semana':'Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo',
'Tipos de veículos':'Carro|Moto|Ônibus|Bicicleta|Caminhão|Van|Trem|Avião|Barco|Helicóptero|Trator|Patinete',

}
const defaultWheel='Animais brasileiros'
const zodiac='Cavaleiros do Zodíaco'
const bronzeAndSaori=[
 'Seiya de Pégaso','Shiryu de Dragão','Hyoga de Cisne','Shun de Andrômeda','Ikki de Fênix',
 'Jabu de Unicórnio','Ichi de Hidra','Nachi de Lobo','Ban de Leão Menor','Geki de Urso','Saori Kido'
]
const presets={
 [defaultWheel]:['Onça-pintada','Capivara','Arara-azul','Lobo-guará','Tamanduá-bandeira','Tucano-toco','Mico-leão-dourado','Boto-cor-de-rosa','Tatu-bola','Anta','Sucuri','Quati','Jacaré-do-pantanal','Ariranha','Harpia','Preguiça-de-coleira'],
 [zodiac]:['Mu de Áries','Aldebaran de Touro','Saga de Gêmeos','Máscara da Morte de Câncer','Aiolia de Leão','Shaka de Virgem','Dohko de Libra','Milo de Escorpião','Aiolos de Sagitário','Shura de Capricórnio','Camus de Aquário','Afrodite de Peixes',...bronzeAndSaori],
 'Minha roleta':Array.from({length:8},(_,i)=>'Opção '+(i+1)),
}
for(const [key,value] of Object.entries(packs))presets[key.split(' •')[0]]=value.split('|')
const menuKeys=Object.keys(presets)
const titles=['Brazilian animals','Saint Seiya','My wheel','Days of the week','Types of vehicles']
const translations=[
 'Jaguar|Capybara|Hyacinth macaw|Maned wolf|Giant anteater|Toco toucan|Golden lion tamarin|Amazon river dolphin|Brazilian three-banded armadillo|Tapir|Anaconda|Coati|Yacare caiman|Giant otter|Harpy eagle|Maned sloth',
 'Aries Mu|Taurus Aldebaran|Gemini Saga|Cancer Deathmask|Leo Aiolia|Virgo Shaka|Libra Dohko|Scorpio Milo|Sagittarius Aiolos|Capricorn Shura|Aquarius Camus|Pisces Aphrodite|Pegasus Seiya|Dragon Shiryu|Cygnus Hyoga|Andromeda Shun|Phoenix Ikki|Unicorn Jabu|Hydra Ichi|Wolf Nachi|Lionet Ban|Bear Geki|Saori Kido',
 Array.from({length:8},(_,i)=>'Option '+(i+1)).join('|'),
 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday',
 'Car|Motorcycle|Bus|Bicycle|Truck|Van|Train|Airplane|Boat|Helicopter|Tractor|Scooter'
]
const wheelTitles={}, translated={}
menuKeys.forEach((key,i)=>{
 wheelTitles[key]=tr(key,titles[i])
 translated[key]=translations[i].split('|')
})
for(const [,pt,en,list,other] of Object.values(extraWheels)){
 presets[pt]=list
 wheelTitles[pt]=tr(pt,en)
 translated[pt]=other||list
}

const shortcuts=['animals','zodiac','mine','days','vehicles']
const shortcutIcons=['🐾','♈','◉','📅','🚗']
const catalogs={
 brazil:['⚽','Futebol brasileiro','Brazilian soccer',{'1':'Série A','2':'Série B'}],
 europe:['⚽','Futebol europeu','European soccer',{
  'eng.1':'Premier League','esp.1':'La Liga','ita.1':'Serie A','ger.1':'Bundesliga','fra.1':'Ligue 1','por.1':'Liga Portugal','ned.1':'Eredivisie'
 }],
 baseball:['⚾','Times de beisebol','Baseball teams',{mlb:'MLB'}],
 basketball:['🏀','Times de basquete','Basketball teams',{nba:'NBA'}],
 football:['🏈','Futebol americano','American football',{nfl:'NFL'}],
 steam:['🎮','Games da Steam','Steam games',null]
}
const gallery=document.querySelector('#gallery')
if(gallery){
 document.body.classList.toggle('dark',document.documentElement.hasAttribute('data-dark'))
 document.title=tr('Mais roletas','More wheels')+' • StreamWheel'
 document.querySelector('h1').textContent=tr('Mais roletas','More wheels')
 document.querySelector('#back').textContent=tr('Voltar à roleta','Back to wheel')
 function card(id,icon,title,detail,action){
  const node=document.createElement('aside')
  node.innerHTML='<span aria-hidden="true"></span><h2></h2><small></small><a class="use"></a>'
  node.querySelector('span').textContent=icon
  node.querySelector('h2').textContent=title
  node.querySelector('small').textContent=detail
  const link=node.querySelector('a')
  link.href='index.html?wheel='+id
  link.textContent=action
  link.setAttribute('aria-label',action+' · '+title)
  gallery.append(node)
 }
 for(const [id,[icon,pt,en,leagues]] of Object.entries(catalogs)){
  const info=leagues?Object.values(leagues):[]
  const detail=info.length>2?info.length+tr(' ligas',' leagues'):info.join(' · ')
  card(id,icon,tr(pt,en),detail||tr('Busca por tags','Search by tag'),leagues?tr('Escolher times','Pick teams'):tr('Escolher jogos','Pick games'))
 }
 function presetCard(id,icon,key){
  const info=id==='mine'?tr('Personalizável','Customizable'):presets[key].length+tr(' opções',' options')
  card(id,icon,wheelTitles[key],info,tr('Usar roleta','Use wheel'))
 }
 menuKeys.forEach((key,i)=>presetCard(shortcuts[i],shortcutIcons[i],key))
 for(const [id,[icon,key]] of Object.entries(extraWheels))presetCard(id,icon,key)
}
