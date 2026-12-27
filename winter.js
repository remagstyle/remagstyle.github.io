(() => {
 const query=new URLSearchParams(location.search)
 const $=key=>document.querySelector(key)
 const cover=$('.cover')
 function decor(config){
   const layer=document.createElement('div')
   layer.className='w-decor'
   layer.setAttribute('aria-hidden','true')
   if(config.decor!==false)layer.innerHTML=`<svg class="w-silk" viewBox="0 0 600 140" preserveAspectRatio="none"><defs><linearGradient id="satin" x2="0" y2="1"><stop stop-color="#c86760"/><stop offset=".07" stop-color="#971f3e"/><stop offset=".35" stop-color="#390713"/><stop offset=".65" stop-color="#a02e49"/><stop offset="1" stop-color="#340718"/></linearGradient></defs><path fill="url(#satin)" d="M0 30 Q180 152 380 60 T650 30V180H0Z"/><path fill="url(#satin)" d="M0 70 Q180 142 380 80 T650 50V180H0Z"/></svg>
   <div class="w-ball"></div><div class="w-ball small"></div>
   <div class="w-gift"><div class="w-box"><i>REMAGSTYLE</i><i></i><i></i></div></div>`
   cover.append(layer)
   const ball=layer.querySelector('.w-ball')
   const flakes=document.createElement('div')
   flakes.className='w-flakes'
   layer.append(flakes)
   if(config.lite){
     config.signal.addEventListener('abort',()=>layer.remove(),{once:true})
     return
   }
   const small=innerWidth<768||navigator.deviceMemory<=4
   const count=Math.round((small?10:26)*(config.snow??2)/2)
   for(let i=0;i<count;i++){
     const flake=document.createElement('i')
     flake.style.cssText='--x:'+Math.random()*99+'%;--r:'+(1+Math.random()*2)+'px;--t:'+(9+Math.random()*12)+'s;--delay:-'+Math.random()*19+'s'
     flakes.append(flake)
   }
   const hem=layer.querySelector("path")
   let metal,frame=0,near=false,x=0,angle=0,last=0,dead=false
   const signal=config.signal
   const active=()=>near&&!document.hidden&&!document.body.classList.contains('paused')&&!signal.aborted
   function tick(t){
     if(!active())return
     if(t-last>1000/(small?20:30)){
       angle+=(x-angle)*.12
       const wave=Math.sin(t*.0012)
       layer.style.setProperty('--sway',angle*5+wave*1.4+'deg')
       layer.style.setProperty('--turn',-26+angle*18+wave*4+'deg')
       layer.style.setProperty('--float',wave*5+'px')
       if(hem&&!small)hem.setAttribute('d','M0 30 Q180 '+(152+wave*24)+' 380 60 T650 30V180H0Z')
       metal?.paint(angle*.45+wave*.06)
       last=t
     }
     frame=requestAnimationFrame(tick)
   }
   function sync(){
     cancelAnimationFrame(frame)
     layer.classList.toggle('idle',!active())
     if(active()&&ball)frame=requestAnimationFrame(tick)
   }
   const observer=new IntersectionObserver(([e])=>{
     near=e.isIntersecting
     sync()
     if(!near||!ball||dead||!active()||small||!window.WebGLRenderingContext)return
     dead=true
     const script=document.createElement('script')
     script.src='winter-metal.js'
     script.onload=()=>{
       if(signal.aborted)return
       const canvas=document.createElement('canvas')
       canvas.width=canvas.height=Math.min(224,Math.ceil(ball.clientWidth*devicePixelRatio))
       try{metal=window.winterMetal(canvas);if(metal){ball.append(canvas);metal.paint(0)}}catch{}
     }
     document.head.append(script)
   })
   observer.observe(cover)
   cover.addEventListener('pointermove',e=>{x=e.clientX/innerWidth*2-1},{signal,passive:true})
   cover.addEventListener('pointerleave',()=>{x=0},{signal})
   document.addEventListener('visibilitychange',sync,{signal})
   document.addEventListener('winterpause',sync,{signal})
   signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame);metal?.dispose();layer.remove()},{once:true})
 }

 function depth(signal){
   let raf=0
   const panels=[...document.querySelectorAll('.story,.studio')]
   const photo=$('#portrait')
   const canMove=()=>!document.hidden&&!document.body.classList.contains('paused')
   function draw(){
     raf=0
     if(!canMove())return
     if(cover){
       const y=Math.min(1,Math.max(0,-cover.getBoundingClientRect().top/cover.offsetHeight))
       cover.style.setProperty('--depth',y*Math.min(17,$('#look').clientHeight*.03)+'px')
       cover.style.setProperty('--lift',-y*13+'px')
     }
     for(const el of panels){
       const r=el.getBoundingClientRect()
       if(r.bottom>0&&r.top<innerHeight)el.style.setProperty('--shift',Math.min(1,Math.max(-1,(innerHeight/2-r.top-r.height/2)/innerHeight))*Math.min(16,el.clientWidth*.012)+'px')
     }
   }
   function update(){if(!raf&&canMove())raf=requestAnimationFrame(draw)}
   const io=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting){if(canMove())e.target.classList.add('w-arrive');io.unobserve(e.target)}
   }))
   document.querySelectorAll('.story>div,.studio>div,.edit-heading,.w-card,main>h1,.catalogue-tools').forEach(el=>io.observe(el))
   window.addEventListener('scroll',update,{passive:true,signal})
   document.addEventListener('winterpause',update,{signal})
   if(cover){
     cover.addEventListener('pointermove',e=>{if(canMove()&&e.pointerType==='mouse')cover.style.setProperty('--pan',(e.clientX/innerWidth-.5)*10+'px')},{signal})
     photo.addEventListener('load',()=>{if(canMove())photo.classList.add('w-unveil')},{signal})
     photo.addEventListener('animationend',()=>photo.classList.remove('w-unveil'),{signal})
   }
   signal.addEventListener('abort',()=>{io.disconnect();cancelAnimationFrame(raf)},{once:true})
 }

 function collection(config){
   const choices=window.winterLooks
   const items=(config.pieces||choices.map(x=>x.name)).map(n=>choices.find(x=>x.name===n)).filter(Boolean)
   const edit=document.createElement('section')
   edit.className='winter-edit'
   edit.setAttribute('aria-labelledby','winter-title')
   edit.innerHTML=`<div class="w-head"><div><p class="rs-label">Gift inspiration</p><h2 class="rs-title" id="winter-title"></h2></div>
   <div class="w-arrows"><button aria-label="Previous designs">←</button><button aria-label="Next designs">→</button></div></div>
   <div class="w-track"></div><div class="w-actions"><a class="rs-btn" href="appointment.html">Book a consultation</a><a class="rs-link" href="guest-order.html">Start an order</a></div>`
   edit.querySelector('h2').textContent=config.title||'The Christmas edit'
   const track=edit.querySelector('.w-track')
   for(const item of items){
     const card=document.createElement('a')
     card.className='w-card'
     card.href='gallery.html?look='+item.key
     const img=new Image()
     img.alt=item.alt
     img.loading='lazy'
     img.decoding='async'
     img.width=800;img.height=1000
     img.sizes='(max-width:680px) 90vw, (max-width:900px) 45vw, 29vw'
     img.srcset=item.widths.map(w=>'image/web/'+item.name+'-'+w+'.webp '+w+'w').join(',')
     img.src='image/web/'+item.name+'-800.webp'
     const frame=document.createElement('figure')
     frame.append(img)
     const label=document.createElement('span')
     label.textContent=item.title
     card.append(frame,label)
     track.append(card)
   }
   const buttons=edit.querySelectorAll('button')
   buttons.forEach((b,i)=>b.onclick=()=>track.scrollBy({left:(i?1:-1)*(track.firstChild.offsetWidth+24),behavior:document.body.classList.contains('paused')?'instant':'smooth'}))
   const refresh=()=>{
     buttons[0].disabled=track.scrollLeft<=1
     buttons[1].disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2
     edit.querySelector('.w-arrows').hidden=track.scrollWidth<=track.clientWidth+1
   }
   track.addEventListener('scroll',refresh,{signal:config.signal,passive:true})
   const ro=new ResizeObserver(refresh)
   ro.observe(track)
   config.signal.addEventListener('abort',()=>{ro.disconnect();edit.remove()},{once:true})
   cover.after(edit)
   refresh()
 }

 function interactions(config){
   const signal=config.signal
   if(cover){
     const button=document.createElement('button')
     button.className='w-motion'
     button.type='button'
     button.textContent='Pause effects'
     button.onclick=()=>{
       const paused=document.body.classList.toggle('paused')
       button.textContent=paused?'Resume effects':'Pause effects'
       document.dispatchEvent(new Event('winterpause'))
     }
     $('#look').append(button)
     signal.addEventListener('abort',()=>button.remove(),{once:true})
   }
   if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return
   for(const el of document.querySelectorAll('.w-card,.rs-btn')){
     const card=el.matches('.w-card')
     const target=card?el.querySelector('figure'):el
     const reset=()=>target.style.removeProperty('transform')
     el.addEventListener('pointermove',e=>{
       if(document.body.classList.contains('paused'))return reset()
       const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
       target.style.transform=card?'rotateY('+x*7+'deg) rotateX('+(-y*6)+'deg)':'translate('+x*7+'px,'+y*5+'px)'
     },{signal,passive:true})
     el.addEventListener('pointerleave',reset,{signal})
     signal.addEventListener('abort',reset,{once:true})
   }
 }

 const local=['127.0.0.1','localhost'].includes(location.hostname)
 const preview=query.get('christmas')==='preview'
 let stop,activeKey='',current={},boundary,poll,sequence=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function mount(config){
   const controller=new AbortController()
   config.signal=controller.signal
   document.body.classList.add('winter')
   const note=document.createElement('div')
   note.className='w-note'
   note.setAttribute('role','region')
   note.setAttribute('aria-label','Seasonal announcement')
   note.textContent=config.banner||'Christmas at REMAGSTYLE'
   document.body.prepend(note)
   const original=[]
   if(cover){
     const edit=$('.edit')
     edit.removeAttribute('id')
     collection(config)
     $('.winter-edit').id='gallery-section'
     window.setWinterLook?.(true)
     for(const [selector,value] of [['.cover .rs-label','Accra · Christmas edition'],['#cover-heading','Christmas<br><em>Couture</em>'],['.cover .intro','From Christmas dinners to midnight celebrations, made to measure in our Accra atelier.']]){
       const el=$(selector)
       original.push([el,el.innerHTML])
       el.innerHTML=value
     }
     decor(config)
   }
   if(config.lite)document.body.classList.add('paused')
   else {depth(config.signal);interactions(config)}
   return ()=>{
     controller.abort()
     note.remove()
     document.body.classList.remove('winter','paused')
     for(const [el,html] of original)el.innerHTML=html
     if(cover){$('.edit').id='gallery-section';window.setWinterLook?.(false)}
     document.querySelectorAll('.w-arrive,.w-unveil').forEach(el=>el.classList.remove('w-arrive','w-unveil'))
   }
 }
 function apply(){
   clearTimeout(boundary)
   const now=Date.now()
   const start=current.start?Date.parse(current.start+'Z'):0
   const end=current.end?Date.parse(current.end+'Z'):Infinity
   const enabled=preview||current.enabled===true&&now>=start&&now<end
   if(!preview&&current.enabled){
     const next=now<start?start:end
     if(next>now&&Number.isFinite(next))boundary=setTimeout(apply,Math.min(next-now+10,2147483647))
   }
   const pieces=window.winterLooks?.filter(x=>Array.isArray(current.pieces)&&current.pieces.includes(x.name)).map(x=>x.name)
   const config={lite:reduced.matches||!!navigator.connection?.saveData||navigator.hardwareConcurrency<=2||/2g/.test(navigator.connection?.effectiveType||''),decor:current.decor!==false,snow:[0,1,2,3].includes(current.snow)?current.snow:2,
     banner:typeof current.banner==='string'?current.banner.slice(0,100):'',
     title:typeof current.title==='string'?current.title.slice(0,48):'',
     pieces:pieces?.length?pieces:undefined}
   const key=enabled?JSON.stringify(config):''
   if(activeKey===key)return
   stop?.()
   stop=null
   activeKey=key
   if(enabled)stop=mount(config)
 }
 async function load(){
   const ticket=++sequence
   try{
     if(preview){
       try{current=JSON.parse(decodeURIComponent(location.hash.slice(1)))||{}}catch{current={}}
     }else if(local)current=JSON.parse(localStorage.getItem('remag-winter'))||{}
     else{
       const response=await fetch('https://firestore.googleapis.com/v1/projects/remagstyle-43b41/databases/(default)/documents/seasonal/christmas',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
       if(!response.ok&&response.status!==404)return
       const fields=response.ok?(await response.json()).fields||{}:{}
       if(ticket!==sequence)return
       current=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.arrayValue?v.arrayValue.values?.map(x=>x.stringValue):v.integerValue!==undefined?Number(v.integerValue):v.stringValue??v.booleanValue]))
     }
     apply()
   }catch{ /* Keep the regular storefront available if settings cannot load. */ }
 }
 function resume(){
   clearInterval(poll)
   if(!document.hidden){
     apply()
     load()
     if(!local&&!preview)poll=setInterval(load,300000)
   }
 }
 reduced.addEventListener('change',apply)
 document.addEventListener('visibilitychange',resume)
 window.addEventListener('pageshow',e=>{if(e.persisted)resume()})
 if(local)window.addEventListener('storage',e=>{if(e.key==='remag-winter')load()})
 resume()
})()
