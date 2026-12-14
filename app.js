import {confirmAction} from './components/dialogs.js';
import {setupInstall} from './components/install.js';import {setupShare} from './components/share.js';import {setupUpdate} from './components/update.js';import {setupContact} from './components/contact.js';
import {CATALOG} from './catalog.js';import {KEY,defaults,normalize,parseBackup,move} from './state.js';
const $=id=>document.getElementById(id), ids=CATALOG.map(a=>a.id),lookup=new Map(CATALOG.map(a=>[a.id,a]));
let state=defaults(ids),tab='home',editing=false,dragId=null;
try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw),ids)}catch{$('feedback').textContent='No se pudieron leer las preferencias locales.'}
function save(next,msg){try{localStorage.setItem(KEY,JSON.stringify(next));state=next;render();$('feedback').textContent=msg;return true}catch{$('feedback').textContent='No se pudieron guardar los cambios.';return false}}
function connection(){$('connection').textContent=navigator.onLine?'Con conexión':'Sin conexión · catálogo local'}
window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();
setupInstall();setupShare();setupContact();void setupUpdate({beforeApply:async()=>true});
for(const name of [...new Set(CATALOG.map(a=>a.category))].sort()){const o=document.createElement('option');o.value=name;o.textContent=name;$('category').append(o)}
const fold=s=>s.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const button=(text,label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.onclick=action;return b};
function toggle(key,id){const present=state[key].includes(id);save({...state,[key]:present?state[key].filter(x=>x!==id):[...state[key],id]},key==='hidden'?(present?'Aplicación recuperada.':'Aplicación oculta. Sigue en el catálogo.'):(present?'Favorita eliminada.':'Favorita guardada.'))}
function render(){const q=fold($('search').value.trim()),cat=$('category').value;
const visible=state.order.filter(id=>{const a=lookup.get(id);return (tab==='catalog'||!state.hidden.includes(id))&&(tab!=='favorites'||state.favorites.includes(id))&&(!cat||a.category===cat)&&(!q||fold(a.name+' '+a.category+' '+a.description).includes(q))});
for(const [name,id] of [['home','home-tab'],['catalog','catalog-tab'],['favorites','favorites-tab']])$(id).setAttribute('aria-pressed',String(tab===name));
$('edit').setAttribute('aria-pressed',String(editing));$('edit').textContent=editing?'Listo':'Personalizar';$('edit-help').hidden=!editing;$('view').value=state.view;$('apps').classList.toggle('list',state.view==='list');
$('count').textContent=visible.length+' de '+CATALOG.length+' aplicaciones · '+state.hidden.length+' ocultas';$('empty').hidden=visible.length!==0;
$('apps').replaceChildren();const canReorder=editing&&!q&&!cat&&tab!=='favorites';
visible.forEach((id,i)=>{const a=lookup.get(id),hidden=state.hidden.includes(id),fav=state.favorites.includes(id);const card=document.createElement('article');card.className='app-card';card.dataset.id=id;if(hidden)card.classList.add('is-hidden');
const link=document.createElement('a');link.className='app-link';link.href=a.url;link.target='_blank';link.rel='noopener';link.setAttribute('aria-label','Abrir '+a.name);
const img=document.createElement('img');img.src=a.icon;img.alt='';img.width=64;img.height=64;const words=document.createElement('div'),title=document.createElement('strong');title.textContent=a.name;const desc=document.createElement('span');desc.className='description';desc.textContent=a.description;words.append(title,desc);link.append(img,words);card.append(link);
if(hidden){const mark=document.createElement('small');mark.textContent='Oculta';card.append(mark)}
const controls=document.createElement('div');controls.className='card-actions';const star=button(fav?'★':'☆',(fav?'Quitar de favoritas ':'Añadir a favoritas ')+a.name,()=>toggle('favorites',id));star.setAttribute('aria-pressed',String(fav));controls.append(star);
if(editing){controls.append(button(hidden?'Mostrar':'Ocultar',(hidden?'Mostrar ':'Ocultar ')+a.name,()=>toggle('hidden',id)));if(canReorder){for(const [offset,symbol,label] of [[-1,'↑','Subir'],[1,'↓','Bajar']]){const neighbor=visible[i+offset];const b=button(symbol,label+' '+a.name,()=>{if(neighbor){save({...state,order:move(state.order,id,neighbor)},'Orden guardado.');document.querySelector('[data-id="'+id+'"] .card-actions button')?.focus()}});b.disabled=!neighbor;controls.append(b)}card.draggable=true;card.addEventListener('dragstart',e=>{dragId=id;e.dataTransfer?.setData('text/plain',id)});card.addEventListener('dragend',()=>{dragId=null});card.addEventListener('dragover',e=>{if(dragId)e.preventDefault()});card.addEventListener('drop',e=>{e.preventDefault();if(dragId)save({...state,order:move(state.order,dragId,id)},'Orden guardado.');dragId=null})}}
card.append(controls);$('apps').append(card)})}
for(const [name,id] of [['home','home-tab'],['catalog','catalog-tab'],['favorites','favorites-tab']])$(id).onclick=()=>{tab=name;render()};
$('edit').onclick=()=>{editing=!editing;render()};$('search').oninput=render;$('category').onchange=render;$('view').onchange=()=>{if(!save({...state,view:$('view').value},'Vista guardada.'))$('view').value=state.view};
$('export').onclick=()=>{const payload={format:'biblioteca-ignaciana',version:1,preferences:state};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='biblioteca-ignaciana-preferencias.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('feedback').textContent='Descarga solicitada al navegador.'};
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async()=>{const file=$('import-file').files[0];$('import-file').value='';if(!file)return;try{if(file.size>100000)throw Error('El archivo es demasiado grande.');const next=parseBackup(JSON.parse(await file.text()),ids);if(await confirmAction('¿Reemplazar las preferencias actuales? Exportá una copia antes si querés conservarlas.'))save(next,'Preferencias restauradas.');else $('feedback').textContent='Importación cancelada.'}catch(e){$('feedback').textContent='No se importó el archivo: '+e.message}};
$('reset').onclick=async()=>{if(await confirmAction('¿Restablecer el orden, la vista, las favoritas y las aplicaciones ocultas?'))save(defaults(ids),'Preferencias restablecidas.')};
render();
