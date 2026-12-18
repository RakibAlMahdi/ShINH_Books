if(!Promise.withResolvers)Promise.withResolvers=function(){let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject}}
const $=id=>document.getElementById(id), one=q=>document.querySelector(q)
const icon=i=>'<i><svg aria-hidden="true"><use href="#'+i+'"/></svg></i>'
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
const escapeText=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const state=JSON.parse(localStorage.shelf||'{"fav":[],"recent":[],"pages":{}}')
const persist=()=>localStorage.shelf=JSON.stringify(state)
const sounds=Object.fromEntries(['startup','shutdown','min','restore','click'].map(k=>[k,new Audio('audio/'+k+(k==='startup'?'.mp3':'.wav'))]))
function play(k){if(state.mute)return;const a=sounds[k];a.currentTime=0;a.play().catch(()=>{})}
let started=false
document.addEventListener('click',e=>{
 if(!started){started=true;if(!e.target.closest('#sound,#shutdown'))play('startup')}
 else if(e.target.closest('button,a')&&!e.target.closest('#min,#sound,#boot,#shutdown,#taskLib'))play('click')
 if(!e.target.closest('#start,#orb'))$('start').hidden=true
 if(!e.target.closest('aside,#menu'))one('aside').classList.remove('visible')
},true)
function sound(){ $('sound').classList.toggle('mute',!!state.mute);$('sound').title=state.mute?'Enable sounds':'Mute sounds'}
sound()
$('sound').onclick=()=>{state.mute=!state.mute;persist();sound();if(state.mute)Object.values(sounds).forEach(a=>a.pause());else play('startup')}
function clock(){let d=new Date();one('time').textContent=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'\n'+d.toLocaleDateString()}
clock();setInterval(clock,10000)
const groups=[['Library',['All books','books'],['Owned','open'],['Favorites','star'],['Recently opened','clock'],['Offline','down']],['Subjects',...['History','Economics','Qur’an studies','Eschatology','Faith','Travel'].map(t=>[t,'folder'])],['Sources',['My uploads','folder'],['INH Editions','globe']]]
const navbtn=([n,i])=>'<button data-go="'+n+'">'+icon(i)+n+'</button>'
one('aside').innerHTML=groups.map(([g,...items])=>'<h3>'+g+'</h3>'+items.map(navbtn).join('')).join('')
$('desktop').innerHTML=[['My Library','books'],['Favorites','star'],['INH Editions','globe']].map(navbtn).join('')
$('start').innerHTML=groups[0].slice(1).map(navbtn).join('')+'<button id="shutdown">⏻　 Shut down</button>'
let saved=new Set(),historyStack=['All books'],pos=0,view='All books'
function restore(){if($('win').hidden){$('win').hidden=false;play('restore')}}
function go(n,record=true){
 if(n==='My Library')n='All books'
 if(record&&view!==n){historyStack.splice(++pos);historyStack.push(n)}
 view=n;$('query').value='';$('start').hidden=true;one('aside').classList.remove('visible')
 restore();render()
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
$('back').onclick=()=>go(historyStack[--pos],false)
$('forward').onclick=()=>go(historyStack[++pos],false)
$('menu').onclick=()=>one('aside').classList.toggle('visible')
$('refresh').onclick=()=>{go(view);checkSaved()}
$('min').onclick=$('closeWin').onclick=()=>{$('win').hidden=true;play('min')}
$('max').onclick=()=>$('win').classList.toggle('full')
$('taskLib').onclick=$('show').onclick=()=>$('win').hidden?restore():$('min').onclick()
$('taskFav').onclick=()=>go('Favorites')
$('taskRead').onclick=()=>go('Recently opened')
$('orb').onclick=()=>$('start').hidden=!$('start').hidden
$('shutdown').onclick=()=>{$('start').hidden=true;$('power').hidden=false;play('shutdown')}
$('boot').onclick=()=>{$('power').hidden=false;play('startup');$('power').hidden=true;$('win').hidden=false}
if(location.protocol==='file:'){ $('add').hidden=true;$('save').hidden=true;$('offline').textContent='Local files' }
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f’‘'\-]/g,'').toLowerCase()
function filter(b){
 switch(view){
 case 'All books':return true
 case 'Owned':return b.owned
 case 'Recently opened':return state.recent.includes(b.id)
 case 'Favorites':return state.fav.includes(b.id)
 case 'Offline':return saved.has(b.id)||b.local
 case 'INH Editions':return b.inh
 default:return b.source===view||b.category===view
 }}
const cover=b=>'<span class="cover">'+(b.cover?'<img src="'+b.cover+'" alt="">':'')+'</span>'
function render(){
 const term=normalize($('query').value.trim())
 const items=catalog.filter(b=>filter(b)&&normalize([b.title,b.category,b.note,b.source,b.id===28?'Wahabi Saudi Wahhabi Hejaz':''].join(' ')).includes(term))
 const sort=$('sort').selectedIndex
 if(sort)items.sort((a,b)=>sort===3?(b.pages||0)-(a.pages||0):a.title.localeCompare(b.title)*(sort===1?1:-1))
 else if(view==='Recently opened')items.sort((a,b)=>state.recent.indexOf(a.id)-state.recent.indexOf(b.id))
 $('back').disabled=!pos;$('forward').disabled=pos>=historyStack.length-1
 document.querySelectorAll('aside button').forEach(b=>b.classList.toggle('active',b.dataset.go===view))
 $('where').textContent=view;one('h1').textContent=term?'Search results':view
 $('count').textContent=items.length+' '+(items.length===1?'book':'books')
 $('summary').textContent=items.filter(b=>b.file).length+' PDFs  ·  '+items.filter(b=>!b.file).length+' online only'
 $('offline').textContent=catalog.filter(b=>b.local||saved.has(b.id)).length+' saved offline'
 $('shelf').classList.toggle('rows',!!state.list)
 for(const id of ['list','grid'])$(id).classList.toggle('active',!!state.list===(id==='list'))
 $('shelf').innerHTML=items.map(b=>'<button class="tile" title="'+escapeText(b.title)+'" data-id="'+b.id+'">'+cover(b)+'<span class="name">'+escapeText(b.title)+'</span><span class="meta">'+(state.fav.includes(b.id)?'★  ':'')+(b.pages?b.pages+' pages  ·  '+(b.local||saved.has(b.id)?'Offline':'PDF'):'INH Editions ↗')+'</span></button>').join('')||'<p style="grid-column:1/-1">'+(term?'No matching titles.':view==='Offline'?'Open your private link or choose Unlock library in the Start menu.':view==='Owned'?'Use Unlock library in the Start menu to enter your private link.':view==='Favorites'?'Open a title and choose Add to favorites.':'No books here yet.')+'</p>'
 one('article').scrollTop=0
}
$('shelf').onclick=e=>{let el=e.target.closest('[data-id]');if(el)details(catalog.find(b=>b.id==el.dataset.id))}
$('query').oninput=$('sort').onchange=render
for(const id of ['grid','list'])$(id).onclick=()=>{state.list=id==='list';persist();render()}
render()
function popup(title,html){
 $('boxTitle').textContent=title;$('content').innerHTML=html
 if(!$('box').open)$('box').showModal()
}
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function recent(b){state.recent=[b.id,...state.recent.filter(i=>i!==b.id)];persist()}
function details(b){
 let fav=state.fav.includes(b.id)
 popup('Book details',cover(b)+'<h2>'+escapeText(b.title)+'</h2><p>'+(b.local?'Local PDF':'Imran N. Hosein'+(b.owned?' · Owned on INH Editions':''))+'</p><p>'+(b.file?b.pages+' pages · '+(b.size/1048576).toFixed(2)+' MB<br>PDF from '+(b.url?'<a target="_blank" rel="noopener" href="'+b.url+'">'+b.source+'</a>':b.source):'Online reader only. No PDF attached.')+'</p><p>'+escapeText(b.note||'')+'</p><div class="actions">'+
 (b.inh?'<a id="inh" target="_blank" rel="noopener" href="'+b.inh+'" class="'+([1,28,8].includes(b.id)||!b.file?'primary':'')+'">Read on INH ↗</a>':'')+
 (b.file?'<button id="read" class="primary">'+(state.pages[b.id]>1?'Resume p. '+state.pages[b.id]:'Read PDF')+'</button><a download="'+escapeText(b.title)+'.pdf" href="'+b.file+'">Download PDF</a>':'')+
 '<button id="fav">'+(fav?'Remove favorite':'☆ Add to favorites')+'</button>'+(b.local&&b.owned&&location.protocol!=='file:'?'<button id="attach">Add INH PDF</button>':'')+'</div>')
 if(b.edition){
 const actions=one('.actions');actions.prepend($('read'));$('inh')?.classList.remove('primary')
 if($('attach'))$('attach').remove()
 }
 if(!b.local){let btn=document.createElement('button');btn.textContent='Attach PDF';btn.onclick=()=>choose(b);one('.actions').append(btn)}
 if(b.inh)$('inh').onclick=()=>recent(b)
 if(b.file)$('read').onclick=()=>{if(location.protocol==='file:'){window.open(b.file,'_blank');return}readBook(b)}
 if($('attach'))$('attach').onclick=()=>choose(b)
 $('fav').onclick=()=>{state.fav=fav?state.fav.filter(i=>i!==b.id):[...state.fav,b.id];persist();render();details(b)}
}
$('help').onclick=()=>popup('Library help','<h2>Taking your books with you</h2><p>In Safari, use Share → Add to Home Screen. Open the installed app online, select Add books to import your ZIP and check Offline before traveling. Browser storage can be cleared. For a permanent copy, choose Download PDF and save it in Files.</p><p>Owned follows the purchases in your imported library ZIP. For INH reading copies, use Contents, Aa Text and Notes. Notes are stored by local profile. Export them before changing devices. Covers from INH Editions identify titles. PDF editions may differ. Use Add INH PDF to attach a publisher file from your device. Imports and reading positions stay on this device.</p><p>The first tap plays startup. Use the speaker to mute sounds and Start → Shut down to hear shutdown.</p><a href="https://inheditions.com/library" target="_blank" rel="noopener">INH library ↗</a>')
let pdfjs,doc,book,num,zoom,job,serial=0
async function pdf(data){
 pdfjs??=await import('./pdf.mjs')
 pdfjs.GlobalWorkerOptions.workerSrc='./pdf.worker.mjs'
 return pdfjs.getDocument({data,isEvalSupported:false,useSystemFonts:true}).promise
}
async function readBook(b){
 try{
 $('box').close();book=b;recent(b);resetStudy();zoom=1;num=state.pages[b.id]||1
 $('readTitle').textContent='Opening…';$('reader').showModal()
 $('download').href=b.file;$('download').download=b.title+'.pdf'
 const data=await (await fetch(b.file)).arrayBuffer()
 if(!$('reader').open||book!==b)return
 const opened=await pdf(data)
 if(book!==b||!$('reader').open){opened.destroy();return}
 doc=opened;setupStudy()
 $('readTitle').textContent=b.title;$('page').max=$('total').textContent=doc.numPages
 await paint()
 }catch(e){$('readTitle').textContent='Could not open this PDF. Try downloading it.';console.error(e)}
}
async function paint(){
 if(!doc)return
 if(textMode)return drawText()
 const token=++serial
 job?.cancel()
 num=Math.max(1,Math.min(doc.numPages,Math.round(num)||1))
 $('prev').disabled=num===1;$('next').disabled=num===doc.numPages
 state.pages[book.id]=$('page').value=num;persist();syncContents()
 let page
 try{page=await doc.getPage(num)}catch(e){if(token!==serial)return;throw e}
 if(token!==serial)return
 let c=one('canvas'),w=Math.min(880,$('paper').clientWidth-2)*zoom
 const vp=page.getViewport({scale:w*Math.min(devicePixelRatio||1.5,2)/page.getViewport({scale:1}).width})
 c.width=vp.width;c.height=vp.height;c.style.width=w+'px'
 $('paper').scrollTo(0,0)
 job=page.render({canvasContext:c.getContext('2d'),viewport:vp})
 try{await job.promise}catch(e){if(e.name!=='RenderingCancelledException')throw e}
}
$('reader').onclose=()=>{serial++;job?.cancel();doc?.destroy().catch(()=>{});doc=job=book=null;one('canvas').width=1}
$('prev').onclick=()=>{if(textMode)return stepText(-1);num--;paint()};$('next').onclick=()=>{if(textMode)return stepText(1);num++;paint()}
$('page').onchange=()=>{num=+$('page').value;paint()}
$('more').onclick=()=>{if(textMode)return fontStep(1);zoom=Math.min(3,zoom+.25);paint()}
$('less').onclick=()=>{if(textMode)return fontStep(-1);zoom=Math.max(.5,zoom-.25);paint()}
$('reader').onkeydown=e=>{if(!e.target.closest('input,select,textarea')&&['ArrowRight','ArrowLeft'].includes(e.key))$(e.key==='ArrowRight'?'next':'prev').click()}
let lastTerm=''
$('find').onclick=async()=>{
 if(!doc)return
 if(textMode)toggleText()
 const q=prompt('Find on the next matching page',lastTerm)
 if(!q)return
 lastTerm=q
 const d=doc
 for(let i=1;i<=d.numPages&&d===doc;i++){
 const n=(num+i-1)%d.numPages+1
 $('readTitle').textContent='Searching page '+n+'…'
 const text=await (await d.getPage(n)).getTextContent()
 if(doc!==d)return
 if(normalize(text.items.map(x=>x.str).join(' ')).includes(normalize(q))){num=n;paint();$('readTitle').textContent=book.title;return}
 }
 if(doc===d){$('readTitle').textContent=book.title;alert('No matching text. Scans may have incomplete text.')}
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)
function checkSaved(){render()}
$('save').onclick=()=>go('Offline')
let target
function choose(b){target=b;$('files').multiple=!b;$('files').accept=b?'.pdf':'.pdf,.zip';$('files').click()}
$('add').onclick=()=>choose(null)
const database=new Promise((resolve,reject)=>{
 const req=indexedDB.open('local-library',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'})
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
})
function showLocal(row){
 const b={...row,file:row.blob?URL.createObjectURL(row.blob):null,local:true}
 if(!row.blob)delete b.file
 b.local=!!row.blob
 let idx=catalog.findIndex(x=>x.id===b.id)
 if(idx>=0){if(catalog[idx].file?.startsWith('blob:'))URL.revokeObjectURL(catalog[idx].file);catalog[idx]=b}else catalog.push(b)
}
const libraryReady=database.then(db=>new Promise((resolve,reject)=>{
 const r=db.transaction('files').objectStore('files').getAll()
 r.onerror=()=>reject(r.error)
 r.onsuccess=()=>{r.result.forEach(showLocal);catalog.sort((a,b)=>(a.order??100)-(b.order??100));render();resolve()}
}))
libraryReady.catch(console.warn)
$('files').onchange=async()=>{
 const chosen=Array.from($('files').files),link=target
 $('files').value=''
 if(!chosen.length)return
 let count=0,failed=0
 popup('Import','Opening files…')
 async function add(name,bytes){
 try{
 const id=link?.id??Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('-')
 if(!link&&catalog.some(b=>b.id===id))return
 const blob=new Blob([bytes],{type:'application/pdf'})
 const d=await pdf(bytes),pg=await d.getPage(1)
 const canvas=document.createElement('canvas'),viewport=pg.getViewport({scale:242/pg.getViewport({scale:1}).width})
 canvas.width=viewport.width;canvas.height=viewport.height
 await pg.render({canvasContext:canvas.getContext('2d'),viewport}).promise
 const row={...link,edition:false,sections:null,id,blob,pages:d.numPages,title:link?.title||name.split('/').pop().replace(/\.pdf$/i,'').replaceAll('_',' '),source:'My uploads',note:link?'Attached locally · '+name:'',url:null,cover:link?.cover||canvas.toDataURL('image/jpeg',.86),size:blob.size}
 await d.destroy()
 const db=await database
 await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(row);tx.oncomplete=resolve;tx.onabort=reject})
 showLocal(row);delete state.pages[id];persist();count++
 }catch(e){failed++;console.warn(e)}
 }
 for(const file of chosen){
 try{
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(/\.zip$/i.test(file.name)&&!link){
 const files=fflate.unzipSync(bytes,{filter:f=>f.name==='library.json'||/\.pdf$/i.test(f.name)&&!f.name.includes('__MACOSX')&&!f.name.split('/').pop().startsWith('._')&&f.originalSize<200000000})
 if(files['library.json']){
  count+=await importLibrary(files)
  continue
 }
 for(const name in files){await add(name,files[name]);delete files[name]}
 }else await add(file.name,bytes)
 }catch(e){failed++}
 }
 go('All books')
 popup('Import',count+' PDFs saved on this device. '+catalog.filter(b=>b.owned).length+' owned titles. '+(failed?failed+' files could not be imported.':''))
}

async function importLibrary(files){
  await libraryReady
  const entries=JSON.parse(fflate.strFromU8(files['library.json']))
  const rows=[]
  for(const [order,item] of entries.entries()){
   if(!Number.isInteger(item.id)||item.id<0||item.id>10000||typeof item.title!=='string')throw Error('Invalid catalog')
   const original=catalog.find(c=>c.id===item.id)
   const data=files[item.file]
   if(item.file&&(!data||data.length!==item.size||fflate.strFromU8(data.slice(0,4))!=='%PDF'))throw Error('Missing or invalid PDF')
   const blob=data?new Blob([data],{type:'application/pdf'}):null
   const row={order:Number.isInteger(item.rank)?item.rank:order,id:item.id,title:item.title,category:String(item.category),owned:item.owned===true,cover:'covers/'+item.id+'.webp',inh:original?.inh,note:String(item.note||''),source:['INH Editions','ImranHosein.org','Internet Archive'].includes(item.source)?item.source:'My uploads',pages:Number(item.pages)||0,size:blob?.size,blob}
   if(typeof item.url==='string'&&/^https:\/\/(imranhosein\.org|archive\.org)\//.test(item.url))row.url=new URL(item.url).href
   if(item.source==='INH Editions'&&Array.isArray(item.sections)&&blob){
    row.edition=true
    row.sections=item.sections.map(s=>({name:String(s.name),text:String(s.text),page:Math.max(1,Math.min(row.pages,Math.floor(s.page)||1))}))
    if(!original?.edition)delete state.pages[item.id]
   }
   if(original?.edition&&!row.edition)continue
   rows.push(row)
  }
  const db=await database
  await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');for(const r of rows)tx.objectStore('files').put(r);tx.oncomplete=resolve;tx.onabort=reject})
  if(!studyPrefs.name&&typeof entries[0]?.profile==='string'&&entries[0].profile.length<=45){
   studyPrefs.name=entries[0].profile.trim();prefs()
  }
  persist();rows.forEach(showLocal);catalog.sort((a,b)=>(a.order??100)-(b.order??100));render()
  return rows.filter(r=>r.blob).length
}
