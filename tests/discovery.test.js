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
test('fallo de GitHub no devuelve un catálogo vacío como éxito',async()=>{
 await assert.rejects(()=>discover(CATALOG,async()=>({ok:false,status:403})),/GitHub/);
});
