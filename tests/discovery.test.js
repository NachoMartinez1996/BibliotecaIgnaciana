import test from 'node:test';
import assert from 'node:assert/strict';
import {validDiscovered,eligibleRepository,discover,DEFAULT_ICON} from '../discovery.js';
import {CATALOG} from '../catalog.js';
import {normalize} from '../state.js';
test('solo repositorios públicos elegibles, sin launcher ni Ludoteca',()=>{
 const known=new Set(['lumina']);
 for(const name of ['LudotecaLogica','BibliotecaIgnaciana','Lumina'])assert.equal(eligibleRepository({name,has_pages:true},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:false},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:true,private:true},known),false);
 assert.equal(eligibleRepository({name:'Nueva',has_pages:true},known),true);
});
test('catálogo local validado y preferencias intactas',()=>{
 const apps=validDiscovered([{id:'Nueva',name:'Nueva',url:'https://evil.example',icon:'javascript:alert(1)'},{id:'nueva',name:'Duplicada'},{id:'LudotecaLogica',name:'Excluida'}],CATALOG);
 assert.equal(apps.length,1);assert.equal(apps[0].url,'https://nachomartinez1996.github.io/Nueva/');assert.equal(apps[0].icon,DEFAULT_ICON);
 const ids=CATALOG.map(a=>a.id),p=normalize({order:[ids[1],ids[0]],favorites:[ids[1]],hidden:['collatz'],view:'list'},[...ids,apps[0].id]);
 assert.equal(p.order[0],ids[1]);assert.equal(p.order.at(-1),'Nueva');assert.deepEqual(p.hidden,['collatz']);assert.deepEqual(p.favorites,[ids[1]]);
});
test('fecha de creación de GitHub se conserva para el orden cronológico',async()=>{\n const repo={name:'Nueva',description:'',has_pages:true,private:false,created_at:'2024-04-05T12:00:00Z'};\n const manifest={short_name:'Nueva',display:'standalone',start_url:'./',icons:[{src:'icon.png'}]};\n const html='<link rel="manifest" href="manifest.json">';\n const fake=async url=>{if(String(url).includes('/repos?'))return {ok:true,json:async()=>[repo]};if(String(url).endsWith('/Nueva/'))return {ok:true,status:200,url:'https://nachomartinez1996.github.io/Nueva/',text:async()=>html};if(String(url).endsWith('manifest.json'))return {ok:true,status:200,url:String(url),json:async()=>manifest};if(String(url).endsWith('icon.png'))return {ok:false};return {ok:false,status:404}};\n const result=await discover(CATALOG,fake);assert.equal(result.apps[0].createdAt,Date.parse(repo.created_at));\n});\ntest('fallo de GitHub no devuelve un catálogo vacío como éxito',async()=>{
 await assert.rejects(()=>discover(CATALOG,async()=>({ok:false,status:403})),/GitHub/);
});
