import {confirmAction} from './components/dialogs.js';
import {setupInstall} from './components/install.js';import {setupShare} from './components/share.js';import {setupUpdate} from './components/update.js';import {setupContact} from './components/contact.js';
import {CATALOG as ORIGINAL} from './catalog.js';import {discover,validDiscovered,refreshKnown,validMetadata,applyMetadata,mergeMetadata,ORIGIN,DEFAULT_ICON,FALLBACK_DESCRIPTION} from './discovery.js';import {KEY,defaults,normalize,parseBackup,move} from './state.js';
const $=id=>document.getElementById(id);
let discovered=[],metadata=[],CATALOG=[...ORIGINAL],ids=CATALOG.map(a=>a.id),lookup=new Map(CATALOG.map(a=>[a.id,a]));
let state=defaults(ids),tab='home',editing=false,dragId=null;
function setCatalog(list,updates=metadata){discovered=validDiscovered(list,ORIGINAL);const base=[...ORIGINAL,...discovered];metadata=validMetadata(updates,base);CATALOG=applyMetadata(base,metadata);ids=CATALOG.map(a=>a.id);lookup=new Map(CATALOG.map(a=>[a.id,a]))}
try{const raw=localStorage.getItem(KEY);if(raw){const saved=JSON.parse(raw);setCatalog(saved.discovered,saved.metadata);state=normalize(saved,ids)}}catch{$('feedback').textContent='No se pudieron leer las preferencias locales.'}
function save(next,msg,list=discovered,updates=metadata){
 const base=[...ORIGINAL,...validDiscovered(list,ORIGINAL)];let clean=validMetadata(updates,base);
 try{
  try{localStorage.setItem(KEY,JSON.stringify({...next,discovered:list,metadata:clean}))}
  catch{clean=clean.map(({icon,...entry})=>entry);localStorage.setItem(KEY,JSON.stringify({...next,discovered:list,metadata:clean}))}
  setCatalog(list,clean);state=next;refreshCategories();render();$('feedback').textContent=msg;return true;
 }catch{$('feedback').textContent='No se pudieron guardar los cambios.';return false}
}
function connection(){$('connection').textContent=navigator.onLine?'Con conexión':'Sin conexión · catálogo local'}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
setupInstall();setupShare();setupContact();void setupUpdate({beforeApply:async()=>true});
function refreshCategories(){const select=$('category'),previous=select.value;select.replaceChildren(new Option('Todas',''));for(const name of [...new Set(CATALOG.map(a=>a.category))].sort())select.append(new Option(name,name));select.value=[...select.options].some(o=>o.value===previous)?previous:''}
refreshCategories();
const fold=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const button=(text,label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=action;return b};
function toggle(key,id){const present=state[key].includes(id);save({...state,[key]:present?state[key].filter(x=>x!==id):[...state[key],id]},key==='hidden'?(present?'Aplicación recuperada.':'Aplicación oculta. Sigue en el catálogo.'):(present?'Favorita eliminada.':'Favorita guardada.'))}
function render(){const q=fold($('search').value.trim()),cat=$('category').value;
const order=state.sort==='alphabetical'?[...state.order].sort((a,b)=>fold(lookup.get(a)?.name||'').localeCompare(fold(lookup.get(b)?.name||''),'es',{numeric:true,sensitivity:'base'})):state.sort==='created'?[...state.order].sort((a,b)=>(lookup.get(a)?.createdAt??Number.MAX_SAFE_INTEGER)-(lookup.get(b)?.createdAt??Number.MAX_SAFE_INTEGER)||fold(lookup.get(a)?.name||'').localeCompare(fold(lookup.get(b)?.name||''),'es',{numeric:true,sensitivity:'base'})):state.order;
const visible=order.filter(id=>{const a=lookup.get(id);return (tab==='catalog'||!state.hidden.includes(id))&&(tab!=='favorites'||state.favorites.includes(id))&&(!cat||a.category===cat)&&(!q||fold(a.name+' '+a.category+' '+(a.description||'')).includes(q))});
for(const [name,id] of [['home','home-tab'],['catalog','catalog-tab'],['favorites','favorites-tab']])$(id).setAttribute('aria-pressed',String(tab===name));
$('sort').value=state.sort||'manual';$('edit').setAttribute('aria-pressed',String(editing));$('edit').textContent=editing?'Listo':'Personalizar';$('edit-help').hidden=!editing;$('view').value=state.view;$('apps').classList.toggle('list',state.view==='list');
$('count').textContent=visible.length+' de '+CATALOG.length+' aplicaciones · '+state.hidden.length+' ocultas';$('empty').hidden=visible.length!==0;
$('apps').replaceChildren();const canReorder=editing&&(state.sort||'manual')==='manual'&&!q&&!cat&&tab!=='favorites';
visible.forEach((id,i)=>{const a=lookup.get(id),hidden=state.hidden.includes(id),fav=state.favorites.includes(id);const card=document.createElement('article');card.className='app-card';card.dataset.id=id;if(hidden)card.classList.add('is-hidden');
const link=document.createElement('a');link.className='app-link';link.href=a.url;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label','Abrir '+a.name);
const img=document.createElement('img');img.src=a.icon;img.onerror=()=>{img.onerror=null;img.src=DEFAULT_ICON};img.alt='';img.width=64;img.height=64;const words=document.createElement('div'),title=document.createElement('strong');title.textContent=a.name;const desc=document.createElement('span');desc.className='description';desc.textContent=a.description||FALLBACK_DESCRIPTION;words.append(title,desc);link.append(img,words);card.append(link);
if(hidden){const mark=document.createElement('small');mark.textContent='Oculta';card.append(mark)}
const controls=document.createElement('div');controls.className='card-actions';const star=button(fav?'★':'☆',(fav?'Quitar de favoritas ':'Añadir a favoritas ')+a.name,()=>toggle('favorites',id));star.setAttribute('aria-pressed',String(fav));controls.append(star);
if(editing){controls.append(button(hidden?'Mostrar':'Ocultar',(hidden?'Mostrar ':'Ocultar ')+a.name,()=>toggle('hidden',id)));if(canReorder){for(const [offset,symbol,label] of [[-1,'↑','Subir'],[1,'↓','Bajar']]){const neighbor=visible[i+offset];const b=button(symbol,label+' '+a.name,()=>{if(neighbor){save({...state,order:move(state.order,id,neighbor)},'Orden guardado.');document.querySelector('[data-id="'+id+'"] .card-actions button')?.focus()}});b.disabled=!neighbor;controls.append(b)}card.draggable=true;card.addEventListener('dragstart',e=>{dragId=id;e.dataTransfer?.setData('text/plain',id)});card.addEventListener('dragend',()=>{dragId=null});card.addEventListener('dragover',e=>{if(dragId)e.preventDefault()});card.addEventListener('drop',e=>{e.preventDefault();if(dragId)save({...state,order:move(state.order,dragId,id)},'Orden guardado.');dragId=null})}}
card.append(controls);$('apps').append(card)})}
for(const [name,id] of [['home','home-tab'],['catalog','catalog-tab'],['favorites','favorites-tab']])$(id).onclick=()=>{tab=name;render()};
$('edit').onclick=()=>{editing=!editing;render()};$('sort').onchange=()=>{const value=$('sort').value;if(!save({...state,sort:value},'Criterio de orden guardado.'))$('sort').value=state.sort||'manual'};$('search').oninput=render;$('category').onchange=render;$('view').onchange=()=>{if(!save({...state,view:$('view').value},'Vista guardada.'))$('view').value=state.view};
$('export').onclick=()=>{const payload={format:'biblioteca-ignaciana',version:1,preferences:state,discovered,metadata};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='biblioteca-ignaciana-preferencias.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('feedback').textContent='Descarga solicitada al navegador.'};
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async()=>{const file=$('import-file').files[0];$('import-file').value='';if(!file)return;try{if(file.size>5000000)throw Error('El archivo es demasiado grande.');const payload=JSON.parse(await file.text());const restored=validDiscovered([...discovered,...(Array.isArray(payload?.discovered)?payload.discovered:[])],ORIGINAL);const next=parseBackup(payload,[...ORIGINAL,...restored].map(a=>a.id));if(await confirmAction('¿Reemplazar las preferencias actuales? Exportá una copia antes si querés conservarlas.'))save(next,'Preferencias restauradas.',restored,mergeMetadata(payload?.metadata,metadata,[...ORIGINAL,...restored]));else $('feedback').textContent='Importación cancelada.'}catch(e){$('feedback').textContent='No se importó el archivo: '+e.message}};
$('reset').onclick=async()=>{if(await confirmAction('¿Restablecer el orden, la vista, las favoritas y las aplicaciones ocultas?'))save(defaults(ids),'Preferencias restablecidas.')};
render();

const discoveryStatus=$('discovery-status'),discoveryButton=$('discover-apps');
let checkingCatalog=false,lastCheck=0;
try{lastCheck=Number(localStorage.getItem(KEY+':last-catalog-refresh-v2'))||0}catch{}
async function checkCatalog(force=false){
 if(checkingCatalog||(!force&&Date.now()-lastCheck<15*60*1000))return;
 if(!navigator.onLine){if(force)discoveryStatus.textContent='Sin conexión. Se conserva tu catálogo local.';return}
 if(location.origin!==ORIGIN){if(force)discoveryStatus.textContent='La detección está disponible en la publicación oficial.';return}
 checkingCatalog=true;discoveryButton.disabled=true;discoveryStatus.textContent='Revisando aplicaciones nuevas y manifiestos conocidos…';
 try{
  const [fresh,known]=await Promise.allSettled([discover(CATALOG),refreshKnown(CATALOG)]);
  const result=fresh.status==='fulfilled'?fresh.value:{apps:[],incomplete:true};
  const checked=known.status==='fulfilled'?known.value:{updates:[],incomplete:true};
  const list=validDiscovered([...discovered,...result.apps],ORIGINAL),base=[...ORIGINAL,...list];
  const updates=mergeMetadata(metadata,checked.updates,base);
  if(result.apps.length||checked.updates.length){
   const next=normalize(state,base.map(a=>a.id));
   if(!save(next,'Catálogo actualizado. Tus preferencias se conservaron.',list,updates))throw Error('No se pudo guardar el catálogo');
  }
  const partial=result.incomplete||checked.incomplete;
  lastCheck=Date.now();try{localStorage.setItem(KEY+':last-catalog-refresh-v2',String(lastCheck))}catch{}
  const summary=[result.apps.length?result.apps.length+' nuevas':null,checked.updates.length?checked.updates.length+' fichas actualizadas':null].filter(Boolean).join(' · ');
  discoveryStatus.textContent=(summary||'No se encontraron cambios.')+(partial?' Algunas aplicaciones no respondieron; se conservan sus datos anteriores.':'');
 }catch{discoveryStatus.textContent='No se pudo completar la búsqueda. Se conserva el catálogo local.'}
 finally{checkingCatalog=false;discoveryButton.disabled=false}
}
discoveryButton.onclick=()=>checkCatalog(true);
window.addEventListener('online',()=>checkCatalog());
window.addEventListener('focus',()=>checkCatalog());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkCatalog()});
void checkCatalog();

