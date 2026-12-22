const OWNER='NachoMartinez1996';
export const ORIGIN='https://nachomartinez1996.github.io';
export const DEFAULT_ICON='apps/default.svg';
const excluded=new Set(['bibliotecaignaciana','ludotecalogica']);
const key=id=>id.toLowerCase();
const safeId=id=>typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(id)&&!excluded.has(key(id))&&key(id)!==key(OWNER)+'.github.io';
const base=id=>new URL(encodeURIComponent(id)+'/',ORIGIN+'/');
const inProject=(url,root)=>url.origin===root.origin&&url.pathname.startsWith(root.pathname);
const iconData=/^data:image\/(?:png|jpeg|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/;
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
export const FALLBACK_DESCRIPTION='Descripción no disponible en el manifest de esta aplicación.';

const createdTime=repo=>{const value=Date.parse(repo?.created_at||'');return Number.isFinite(value)?value:null};
export function validDiscovered(raw,original=[]){
 const seen=new Set(original.map(a=>key(a.id))), out=[];
 if(!Array.isArray(raw))return out;
 for(const a of raw.slice(0,500)){
  if(!a||!safeId(a.id)||seen.has(key(a.id)))continue;
  const name=clean(a.name,100);if(!name)continue;
  seen.add(key(a.id));
  out.push({id:a.id,name,category:'Otras aplicaciones',description:clean(a.description,500),url:base(a.id).href,icon:typeof a.icon==='string'&&a.icon.length<=180000&&iconData.test(a.icon)?a.icon:DEFAULT_ICON,createdAt:Number.isFinite(a.createdAt)?a.createdAt:null});
 }
 return out;
}
export function eligibleRepository(repo,known){
 return repo?.has_pages===true&&repo.private!==true&&safeId(repo.name)&&!known.has(key(repo.name));
}
async function request(url,fetcher){
 const ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),8000);
 try{return await fetcher(url,{cache:'no-store',signal:ctl.signal})}finally{clearTimeout(timer)}
}
async function loadIcon(manifest,manifestURL,root,fetcher){
 const icons=Array.isArray(manifest.icons)?manifest.icons:[];
 const candidates=icons.filter(i=>i&&typeof i.src==='string'&&(!i.purpose||String(i.purpose).split(/\s+/).includes('any')));
 candidates.sort((a,b)=>Number(!String(a.sizes).includes('192x192'))-Number(!String(b.sizes).includes('192x192')));
 for(const i of candidates.slice(0,3)){
  try{
   const url=new URL(i.src,manifestURL);if(!inProject(url,root))continue;
   const res=await request(url.href,fetcher);if(!res.ok||!inProject(new URL(res.url||url.href),root))continue;
   const blob=await res.blob();if(blob.size>125000||!/^image\/(?:png|jpeg|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon)$/.test(blob.type))continue;
   const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)});
   if(typeof data==='string'&&iconData.test(data)&&data.length<=180000)return data;
  }catch{}
 }
 return DEFAULT_ICON;
}
const manifestHref=html=>new DOMParser().parseFromString(html,'text/html').querySelector('link[rel~="manifest" i]')?.getAttribute('href');
async function inspect(repo,fetcher,parseManifestHref){
 const root=base(repo.name),res=await request(root.href,fetcher);
 if(res.status===404)return null;
 if(!res.ok)throw Error('No se pudo consultar '+repo.name);
 const pageURL=new URL(res.url||root.href);if(!inProject(pageURL,root))return null;
 const href=parseManifestHref(await res.text());if(!href)return null;
 const manifestURL=new URL(href,pageURL);if(!inProject(manifestURL,root))return null;
 const mr=await request(manifestURL.href,fetcher);if(mr.status===404)return null;if(!mr.ok)throw Error('Manifest no disponible');
 const finalURL=new URL(mr.url||manifestURL.href);if(!inProject(finalURL,root))return null;
 const m=await mr.json();if(!m||!['standalone','fullscreen','minimal-ui','window-controls-overlay'].includes(m.display)||!clean(m.short_name||m.name,100))return null;
 const start=new URL(m.start_url||'./',finalURL);if(!inProject(start,root))return null;
 if(!Array.isArray(m.icons)||!m.icons.some(i=>i&&typeof i.src==='string'))return null;
 const description=clean(m.description,500);
 return {id:repo.name,name:clean(m.short_name||m.name,100),description,category:'Otras aplicaciones',url:base(repo.name).href,icon:await loadIcon(m,finalURL,root,fetcher),createdAt:createdTime(repo)};
}
export async function discover(known,fetcher=fetch,parseManifestHref=manifestHref){
 const ids=new Set(known.map(a=>key(a.id))), candidates=[];
 for(let page=1;;page++){
  const res=await request('https://api.github.com/users/'+OWNER+'/repos?type=owner&per_page=100&page='+page,fetcher);
  if(!res.ok)throw Error('GitHub no respondió ('+res.status+')');
  const repos=await res.json();if(!Array.isArray(repos))throw Error('Respuesta de GitHub inválida');
  for(const repo of repos)if(eligibleRepository(repo,ids)){candidates.push(repo);ids.add(key(repo.name))}
  if(repos.length<100)break;
 }
 const found=[];let incomplete=false;
 for(let i=0;i<candidates.length;i+=4){
  const batch=await Promise.allSettled(candidates.slice(i,i+4).map(repo=>inspect(repo,fetcher,parseManifestHref)));
  for(const result of batch){if(result.status==='rejected')incomplete=true;else if(result.value)found.push(result.value)}
 }
 return {apps:validDiscovered(found,known),incomplete};
}

