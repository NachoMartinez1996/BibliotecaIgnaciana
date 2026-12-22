import test from 'node:test';
import assert from 'node:assert/strict';
import {validDiscovered,eligibleRepository,discover,DEFAULT_ICON} from '../discovery.js';
import {CATALOG} from '../catalog.js';
import {normalize} from '../state.js';

const page=(manifestHref='manifest.json')=>`<link rel="manifest" href="${manifestHref}">`;
// Stub del lector HTML: las pruebas de Chromium ejercitan el DOMParser real.
const parseManifestHref=html=>html===page()?'manifest.json':null;
const response=(body,url,status=200)=>({ok:status>=200&&status<300,status,url,text:async()=>typeof body==='string'?body:JSON.stringify(body),json:async()=>body,blob:async()=>new Blob(['icon'],{type:'image/png'})});
const repo={name:'NuevaPWA',description:'Descripción de GitHub que no debe utilizarse',has_pages:true,private:false,created_at:'2024-04-05T12:00:00Z'};
const manifest={short_name:'Nueva PWA',description:'Descripción oficial del manifest.',display:'standalone',start_url:'./',icons:[{src:'icon.png'}]};

test('solo repositorios públicos elegibles, sin launcher ni Ludoteca',()=>{
 const known=new Set(['lumina']);
 for(const name of ['LudotecaLogica','BibliotecaIgnaciana','Lumina'])assert.equal(eligibleRepository({name,has_pages:true},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:false},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:true,private:true},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:true},known),true);
});

test('la descripción visible de cada PWA descubierta viene exclusivamente del manifest',async()=>{
 const calls=[];
 const fake=async url=>{
  const u=String(url);calls.push(u);
  if(u.includes('/users/NachoMartinez1996/repos?'))return response([repo],u);
  if(u.endsWith('/NuevaPWA/'))return response(page(),u);
  if(u.endsWith('/manifest.json'))return response(manifest,u);
  if(u.endsWith('/icon.png'))return response(null,u,404);
  throw Error('Unexpected request '+u);
 };
 const result=await discover(CATALOG,fake,parseManifestHref);
 assert.equal(result.apps.length,1);
 assert.equal(result.apps[0].description,manifest.description);
 assert.equal(result.apps[0].category,'Otras aplicaciones');
 assert.notEqual(result.apps[0].description,repo.description);
 assert.equal(result.apps[0].createdAt,Date.parse(repo.created_at));
});

test('una PWA sin description sigue disponible sin inventar una descripción',async()=>{
 const fake=async url=>{
  const u=String(url);
  if(u.includes('/users/NachoMartinez1996/repos?'))return response([{...repo,name:'SinDescripcion'}],u);
  if(u.endsWith('/SinDescripcion/'))return response(page(),u);
  if(u.endsWith('/manifest.json'))return response({...manifest,description:''},u);
  throw Error('Unexpected request '+u);
 };
 const result=await discover(CATALOG,fake,parseManifestHref);
 assert.equal(result.apps.length,1);
 assert.equal(result.apps[0].description,'');
 assert.equal(result.incomplete,false);
});

test('validDiscovered no reemplaza una descripción ausente con texto genérico',()=>{
 const apps=validDiscovered([{id:'Nueva',name:'Nueva',description:'',url:'https://evil.example',icon:'javascript:alert(1)'}],CATALOG);
 assert.equal(apps.length,1);
 assert.equal(apps[0].description,'');
 assert.equal(apps[0].url,'https://nachomartinez1996.github.io/Nueva/');
 assert.equal(apps[0].icon,DEFAULT_ICON);
});

test('se conserva la fecha de creación para el orden cronológico',async()=>{
 const fake=async url=>{
  const u=String(url);
  if(u.includes('/users/NachoMartinez1996/repos?'))return response([repo],u);
  if(u.endsWith('/NuevaPWA/'))return response(page(),u);
  if(u.endsWith('/manifest.json'))return response(manifest,u);
  if(u.endsWith('/icon.png'))return response(null,u,404);
  throw Error('Unexpected request '+u);
 };
 const result=await discover(CATALOG,fake,parseManifestHref);
 assert.equal(result.apps[0].createdAt,Date.parse(repo.created_at));
});

test('fallo de GitHub no devuelve un catálogo vacío como éxito',async()=>{
 await assert.rejects(()=>discover(CATALOG,async()=>response(null,'https://api.github.com',403)),/GitHub/);
});


test('catálogo base conserva fechas y descripciones sin inventarlas',()=>{
 assert.ok(CATALOG.every(a=>Number.isFinite(a.createdAt)&&typeof a.description==='string'&&a.description.trim().length>0));
 assert.equal(CATALOG.find(a=>a.id==='viaveritatis').description,"Juego catequético de preguntas sobre la fe católica, con partidas locales y multijugador online y cuadernillo interactivo.");
 assert.ok(CATALOG.find(a=>a.id==='Lumina').description.length>0);
});
