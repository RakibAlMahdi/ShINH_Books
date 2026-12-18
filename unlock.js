;(()=>{
 const initial=location.hash.slice(1)
 const incoming=initial.startsWith('unlock=')
 if(incoming)history.replaceState(null,'',location.pathname)
 let busy=false
 const start=document.createElement('button')
 start.textContent='Unlock library…'
 $('start').insertBefore(start,$('shutdown'))
 start.onclick=ask
 const offline=$('save')
 offline.onclick=()=>{if(catalog.some(b=>b.local))go('Offline');else ask()}
 function ask(){
  $('start').hidden=true
  if(busy)return
  popup('Unlock library','<h2>Private library</h2><p>Paste your private link to save the books on this device. Keep the link private.</p><form id="unlockForm"><input type="password" id="secretLink" autocomplete="off" aria-label="Private link" placeholder="Private link" style="padding:8px;width:100%;font-size:16px"><div class="actions"><button class="primary" type="submit">Unlock and save</button></div></form>')
  $('unlockForm').onsubmit=e=>{
   e.preventDefault()
   const value=$('secretLink').value.trim().split('#unlock=').pop()
   $('secretLink').value=''
   unlock(value)
  }
 }
 async function unlock(value){
  if(busy)return
  busy=true
  popup('Private library','<h2>Saving your books</h2><p id="progress" role="status">Preparing offline storage…</p><progress style="width:100%" id="meter" max="30" value="0"></progress><p>Keep this window open until saving finishes.</p>')
  const dialog=$('box'),close=dialog.querySelector('.x')
  const prevent=e=>e.preventDefault()
  dialog.addEventListener('cancel',prevent);close.disabled=true
  let problem='The link is incomplete. Copy the entire private link and try again.'
  try{
   if(!/^[A-Za-z0-9_-]{43}$/.test(value))throw Error()
   const bytes=Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
   const key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
   bytes.fill(0)
   problem='Offline storage is unavailable. Check free space and open the link in a regular Safari or Chrome window.'
   await libraryReady
   const ids=new Set()
   for(let i=0;i<5;i++){
    const file='volume-'+i+'.bin'
    $('progress').textContent=ids.size+' of 30 books saved · Downloading part '+(i+1)+' of 5'
    problem='Download interrupted. Reopen your private link while online to finish saving.'
    const response=await fetch(file,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
    if(!response.ok)throw Error()
    const sealed=new Uint8Array(await response.arrayBuffer())
    problem='This link could not unlock the library. Check that you copied the entire link.'
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:sealed.subarray(0,12),additionalData:new TextEncoder().encode(file)},key,sealed.subarray(12))
    const files=fflate.unzipSync(new Uint8Array(plain))
    const rows=JSON.parse(fflate.strFromU8(files['library.json']))
    problem='Could not save books on this device. Check available storage and try again.'
    await importLibrary(files)
    rows.forEach(b=>ids.add(b.id))
    $('meter').value=ids.size
   }
   if(ids.size!==30||!Array.from(ids).every(id=>catalog.some(b=>b.id===id&&b.local)))throw Error()
   go('Offline')
   $('progress').textContent='Checking offline access…'
   let ready=false
   try{
    await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,20000))])
    ready=!!(await caches.match(new URL('./',location.href).href))
   }catch{}
   popup('Private library','<h2>30 books saved on this device</h2><p>'+(ready?'Your books are ready for offline reading.':'Open the site again while online to finish caching the reader before travelling.')+'</p><p>For a separate Home Screen installation, choose Start → Unlock library and paste the private link once.</p><div class="actions"><button class="primary" id="beginReading">Open library</button></div>')
   $('beginReading').onclick=()=>dialog.close()
  }catch{
   popup('Private library','<p>'+problem+'</p><div class="actions"><button id="retry">Try again</button></div>')
   $('retry').onclick=ask
  }finally{
   busy=false;close.disabled=false
   dialog.removeEventListener('cancel',prevent)
  }
 }
 if(incoming)unlock(initial.slice(7))
})()
