/* Manual responsive display unit. Preview never loads Google's script. */
;(()=>{
 const client=document.querySelector('meta[name="google-adsense-account"]')?.content
 const slot='7924204856'
 // Enable only after site approval and privacy/hosting review.
 const enabled=false
 const preview=new URLSearchParams(location.search).get('preview')==='ads'
 if(!preview && (!enabled || location.hostname!=='www.mrstream.com.br' || !/^ca-pub-\d{16}$/.test(client) || !/^\d+$/.test(slot) ||
    location.protocol!=='https:'))return

 const screen=matchMedia('(min-width: 360px)')
 function mount(){
  if(!screen.matches || document.body.classList.contains('focus'))return
  screen.removeEventListener('change',mount)
  observer.disconnect()
  const rail=document.createElement('div')
  rail.className='ad-rail'
  const label=document.createElement('span')
  label.textContent=document.documentElement.lang==='en'?'Advertisements':'Publicidade'
  const unit=document.createElement(preview?'div':'ins')
  unit.className=preview?'ad-unit ad-preview':'ad-unit adsbygoogle'
  if(preview){
   unit.textContent=document.documentElement.lang==='en'?'Ad preview':'Prévia de anúncio'
  }else{
   unit.dataset.adClient=client
   unit.dataset.adSlot=slot
  }
  rail.append(label,unit)
  document.body.append(rail)
  if(preview)return
  const script=document.createElement('script')
  script.async=true
  script.crossOrigin='anonymous'
  script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+client
  document.head.append(script)
  ;(window.adsbygoogle=window.adsbygoogle||[]).push({})
 }
 const observer=new MutationObserver(mount)
 observer.observe(document.body,{attributes:true,attributeFilter:['class']})
 screen.addEventListener('change',mount)
 mount()
})()
