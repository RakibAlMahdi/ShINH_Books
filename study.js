let textMode=false,sectionIndex=0
const studyPrefs=JSON.parse(localStorage.inhPreferences||'{"size":19,"family":"Georgia","spacing":"1.85","name":""}')
function prefs(){localStorage.inhPreferences=JSON.stringify(studyPrefs)}
function resetStudy(){
 textMode=false
 $('flow').hidden=$('fonts').hidden=true
 one('canvas').hidden=false
 $('mode').textContent='Aa Text'
 $('paper').classList.remove('reading')
 $('page').disabled=false
 $('chapters').disabled=$('notes').disabled=$('mode').disabled=true
}
function setupStudy(){
 const valid=!!book.sections?.length
 $('mode').hidden=$('chapters').hidden=!valid
 $('mode').disabled=$('chapters').disabled=!valid
 $('notes').disabled=false
 $('chapters').innerHTML='<option value="">Contents</option>'
 if(!valid)return
 book.sections.forEach((s,i)=>$('chapters').add(new Option(s.name+'  ·  '+s.page,i)))
 $('family').value=studyPrefs.family
 $('spacing').value=studyPrefs.spacing
}
function syncContents(){
 sectionIndex=book.sections?.findLastIndex(s=>s.page<=num)??-1
 $('chapters').value=sectionIndex<0?'':String(sectionIndex)
}
$('chapters').onchange=()=>{
 if($('chapters').value===''){num=2;if(textMode)return toggleText()}
 else{sectionIndex=+$('chapters').value;num=book.sections[sectionIndex].page}
 paint()
}
function formatText(){
 const el=$('flow')
 el.style.fontFamily=studyPrefs.family+', serif'
 el.style.fontSize=studyPrefs.size+'px'
 el.style.lineHeight=studyPrefs.spacing
 prefs()
}
function fontStep(delta){studyPrefs.size=Math.min(36,Math.max(14,studyPrefs.size+delta));formatText()}
for(const k of ['family','spacing'])$(k).onchange=()=>{studyPrefs[k]=$(k).value;formatText()}
function stepText(delta){sectionIndex=Math.min(book.sections.length-1,Math.max(0,sectionIndex+delta));num=book.sections[sectionIndex].page;drawText()}
function drawText(){
 const s=book.sections[sectionIndex],el=$('flow')
 $('prev').disabled=sectionIndex===0;$('next').disabled=sectionIndex===book.sections.length-1
 $('page').value=num;$('chapters').value=String(sectionIndex)
 state.pages[book.id]=num;persist()
 el.replaceChildren()
 const h=document.createElement('h2');h.textContent=s.name;el.append(h)
 let text=s.text.trim()
 if(text.startsWith(s.name))text=text.slice(s.name.length).trim()
 for(const block of text.split(/\n\s*\n/)){
 const p=document.createElement('p');p.dir='auto';p.textContent=block;el.append(p)
 }
 formatText();$('paper').scrollTop=0
}
function toggleText(){
 if(!book.sections?.length)return
 textMode=!textMode
 $('page').disabled=textMode
 $('mode').textContent=textMode?'PDF':'Aa Text'
 $('paper').classList.toggle('reading',textMode)
 $('flow').hidden=$('fonts').hidden=!textMode
 one('canvas').hidden=textMode
 if(textMode){serial++;job?.cancel();if(sectionIndex<0)sectionIndex=0;num=book.sections[sectionIndex].page}
 paint()
}
$('mode').onclick=toggleText
function notesKey(){return 'inh-notes-v1/'+encodeURIComponent(studyPrefs.name.trim())}
function getNotes(){return JSON.parse(localStorage.getItem(notesKey())||'[]')}
function openNotes(){
 const place=textMode?book.sections[sectionIndex].page:num
 const title=book.sections?.[sectionIndex]?.name||book.title
 popup('Notes · '+(studyPrefs.name||'Local profile'),'<div class="notebook"><label>Local profile <input id="profile" maxlength="45" placeholder="Your name"></label><button id="switchUser">Use profile</button><p id="noteAt"></p><textarea id="draft" placeholder="Write a note or a question to check…" rows="5"></textarea><div class="actions"><button class="primary" id="keep">Save note</button><button id="exportNotes">Export notes</button><button id="restoreNotes">Import notes</button></div><input hidden type="file" id="backup" accept=".json"><p id="message" role="status"></p><div id="savedNotes"></div></div>')
 $('profile').value=studyPrefs.name
 $('noteAt').textContent=title+' · PDF p. '+place
 $('switchUser').onclick=()=>{studyPrefs.name=$('profile').value.trim();prefs();openNotes()}
 function refreshNotes(){
  $('savedNotes').replaceChildren()
  for(const note of getNotes().filter(n=>n.book===book.id)){
   const row=document.createElement('button');row.textContent='p. '+note.page+'  ·  '+note.text
   row.onclick=()=>{$('box').close();num=note.page;if(textMode)toggleText();else paint()}
   $('savedNotes').append(row)
  }
 }
 $('keep').onclick=()=>{
 const text=$('draft').value.trim();if(!text)return
 studyPrefs.name=$('profile').value.trim();prefs()
 const list=getNotes();list.unshift({book:book.id,title:book.title,page:place,text,date:new Date().toISOString()})
 try{localStorage.setItem(notesKey(),JSON.stringify(list))}catch{$('message').textContent='Storage full. Export notes before continuing.';return}
 $('boxTitle').textContent='Notes · '+(studyPrefs.name||'Local profile')
 $('message').textContent='Saved on this device.';$('draft').value='';refreshNotes()
 }
 $('exportNotes').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(getNotes(),null,2)],{type:'application/json'}))
 a.download='Library notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('restoreNotes').onclick=()=>$('backup').click()
 $('backup').onchange=async()=>{
 try{
 const rows=JSON.parse(await $('backup').files[0].text()),list=getNotes()
 if(!Array.isArray(rows))throw Error()
 for(const n of rows){
 if(!Number.isInteger(n.page)||n.page<1||typeof n.text!=='string'||!['number','string'].includes(typeof n.book))throw Error()
 if(!list.some(m=>m.text===n.text&&m.book===n.book&&m.page===n.page))list.push(n)
 }
 localStorage.setItem(notesKey(),JSON.stringify(list));refreshNotes();$('message').textContent='Notes restored.'
 }catch{$('message').textContent='Could not restore that backup.'}
 }
 refreshNotes()
}
$('notes').onclick=openNotes
