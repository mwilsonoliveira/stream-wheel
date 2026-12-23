/* Manual responsive display units. No ad request without a verified account and both slots. */
;(()=>{
 const client=document.querySelector('meta[name="google-adsense-account"]')?.content
 const slots={left:'',right:''}
 const preview=new URLSearchParams(location.search).get('preview')==='ads'
 if(!preview && (!/^ca-pub-\d{16}$/.test(client) ||
    !Object.values(slots).every(id=>/^\d+$/.test(id)) ||
    !location.protocol.startsWith('https')))return

 const desktop=matchMedia('(min-width: 1440px)')
 function mount(){
  if(!desktop.matches || document.body.classList.contains('focus'))return
  desktop.removeEventListener('change',mount)
  observer.disconnect()
  for(const [side,id] of Object.entries(slots)){
   const rail=document.createElement('div')
   rail.className='ad-rail ad-'+side
   const unit=document.createElement(preview?'div':'ins')
   unit.className=preview?'ad-unit ad-preview':'ad-unit adsbygoogle'
   if(preview){
    unit.textContent=document.documentElement.lang==='en'?'Ad preview':'Prévia de anúncio'
   }else{
    unit.dataset.adClient=client
    unit.dataset.adSlot=id
   }
   rail.append(unit)
   document.body.append(rail)
  }
  if(preview)return
  const script=document.createElement('script')
  script.async=true
  script.crossOrigin='anonymous'
  script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client
  document.head.append(script)
  for(const side of Object.keys(slots)){
   (window.adsbygoogle=window.adsbygoogle||[]).push({})
  }
 }
 const observer=new MutationObserver(mount)
 observer.observe(document.body,{attributes:true,attributeFilter:['class']})
 desktop.addEventListener('change',mount)
 mount()
})()
