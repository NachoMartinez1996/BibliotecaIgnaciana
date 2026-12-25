from playwright.sync_api import sync_playwright, expect
import subprocess, time, json, tempfile
from pathlib import Path
server=subprocess.Popen(['python','-m','http.server','8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch()
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  page=ctx.new_page()
  page.goto('http://localhost:8765/')
  page.wait_for_selector('[data-id="Lumina"]')
  # Controles PWA comunes: pie fijo, menú independiente, foco y ajuste móvil/escritorio.
  for width in (390, 1000):
   page.set_viewport_size({'width':width,'height':844})
   dock=page.locator('#pwa-dock')
   expect(dock).to_be_visible()
   assert dock.evaluate('(e)=>getComputedStyle(e).position') == 'fixed'
   assert dock.evaluate('(e)=>Math.abs(e.getBoundingClientRect().bottom-innerHeight)<2')
   assert dock.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
   assert dock.evaluate("(e)=>parseFloat(getComputedStyle(document.body).paddingBottom)>=e.getBoundingClientRect().height")
   expect(dock.locator('#share')).to_be_visible()
   expect(dock.locator('#check-update')).to_be_visible()
   expect(page.locator('#pwa-settings-menu')).not_to_be_visible()
   page.click('#pwa-settings-open')
   expect(page.locator('#pwa-settings-menu')).to_be_visible()
   expect(page.locator('#pwa-settings-menu #appearance')).to_be_visible()
   expect(page.locator('#pwa-settings-menu #pwa-offline-readiness')).to_be_visible()
   page.click('#pwa-settings-close')
   expect(page.locator('#pwa-settings-open')).to_be_focused()
   page.click('#share')
   expect(page.locator('#share-dialog')).to_be_visible()
   page.click('#share-close')
   expect(page.locator('#share-dialog')).not_to_be_visible()
  page.set_viewport_size({'width':390,'height':844})

  assert page.locator('.app-card').count()==12
  page.click('#catalog-tab')
  assert page.locator('.app-card').count()==13
  assert page.locator('[data-id="Lumina"] .description').inner_text().startswith('Biblia católica')
  assert page.locator('[data-id="viaveritatis"] .description').inner_text() == "Juego catequético de preguntas sobre la fe católica, con partidas locales y multijugador online y cuadernillo interactivo."
  assert page.locator('[data-id="sondiosecreto"] strong').inner_text()=="Resonancia"
  assert page.locator('[data-id="sondiosecreto"] .description').inner_text()=="Estudio local de audio, podcasts y Sonido secreto"
  page.select_option('#sort','created')
  assert page.locator('.app-card').first.get_attribute('data-id')=='Lumina'
  page.select_option('#sort','manual')
  # Ejecutar el descubrimiento con el DOMParser real del navegador y red simulada.
  result=page.evaluate('''async () => {
    const {discover}=await import('./discovery.js');
    const repo={name:'PruebaNueva',has_pages:true,private:false,created_at:'2024-04-05T12:00:00Z'};
    const fake=async url=>{
      if(url.includes('/users/'))return new Response(JSON.stringify([repo]));
      if(url.endsWith('/PruebaNueva/'))return new Response('<link rel="manifest" href="manifest.json">');
      if(url.endsWith('/manifest.json'))return new Response(JSON.stringify({name:'Prueba',description:'Descripción del manifest',display:'standalone',icons:[{src:'icon.png'}]}));
      return new Response('',{status:404});
    };
    return await discover([],fake);
  }''')
  assert not result['incomplete']
  assert result['apps'][0]['description']=='Descripción del manifest'
  assert result['apps'][0]['createdAt']==1712318400000
  page.click('#edit')
  page.get_by_role('button',name='Mostrar CollatzLab',exact=True).click()
  page.get_by_role('button',name='Ocultar Lumina',exact=True).click()
  page.get_by_role('button',name='Añadir a favoritas Aracnoteca',exact=True).click()
  page.get_by_role('button',name='Subir Aracnoteca',exact=True).click()
  page.select_option('#view','list')
  page.reload()
  page.wait_for_selector('[data-id="aracnoteca"]')
  assert page.locator('.app-card').first.get_attribute('data-id')=='aracnoteca'
  assert page.locator('[data-id="Lumina"]').count()==0
  assert page.locator('[data-id="collatz"]').count()==1
  assert page.locator('#apps').evaluate("(el)=>el.classList.contains('list')")
  page.click('#favorites-tab')
  assert page.locator('.app-card').count()==1
  page.click('#catalog-tab')
  page.fill('#search','sudoku')
  assert page.locator('.app-card').count()==1
  page.fill('#search','')
  page.click('#pwa-settings-open')
  with page.expect_download() as d: page.click('#export')
  backup=json.loads(Path(d.value.path()).read_text())
  assert backup['preferences']['hidden']==['Lumina']
  page.click('#pwa-settings-close')
  page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=20000)
  expect(page.locator('#pwa-offline-readiness summary')).to_have_text('Recursos básicos listos para usar sin conexión',timeout=20000)
  # Existing manifest refresh: simulate live metadata, serialize the resulting overlay,
  # and confirm that offline rendering preserves unrelated favourites, order and hidden entries.
  updated=page.evaluate('''async () => {
    const {refreshKnown,mergeMetadata}=await import('./discovery.js');
    const {CATALOG}=await import('./catalog.js');
    const original=CATALOG.find(a=>a.id==='sondiosecreto');
    const fake=async url=>{
      if(url.endsWith('/sondiosecreto/'))return new Response('<link rel="manifest" href="novo.webmanifest">');
      if(url.endsWith('/novo.webmanifest'))return new Response(JSON.stringify({name:'Resonancia actualizada',description:'Prueba de una descripción nueva',display:'standalone',icons:[{src:'icon.png'}]}));
      return new Response('',{status:404});
    };
    const result=await refreshKnown([original],fake);
    const key='biblioteca-ignaciana:preferences:v1',stored=JSON.parse(localStorage.getItem(key));
    stored.metadata=mergeMetadata(stored.metadata,result.updates,CATALOG);localStorage.setItem(key,JSON.stringify(stored));
    return result.updates;
  }''')
  assert updated[0]['name']=='Resonancia actualizada'
  ctx.set_offline(True)
  page.reload()
  expect(page.locator('[data-id="sondiosecreto"] strong')).to_have_text('Resonancia actualizada')
  expect(page.locator('[data-id="sondiosecreto"] .description')).to_have_text('Prueba de una descripción nueva')
  assert page.locator('.app-card').first.get_attribute('data-id')=='aracnoteca'
  assert page.locator('[data-id="Lumina"]').count()==0
  expect(page.locator('[data-id="aracnoteca"] .card-actions button').first).to_have_attribute('aria-pressed','true')

  expect(page.locator('[data-id="aracnoteca"]')).to_be_visible()
  expect(page.locator('#pwa-offline-readiness summary')).to_have_text('Recursos básicos listos para usar sin conexión',timeout=20000)
  assert page.locator('[data-id="aracnoteca"] img').evaluate('(el)=>el.complete && el.naturalWidth>0')
  ctx.set_offline(False)
  browser.close()
 print('Pruebas de biblioteca aprobadas')
finally:
 server.terminate()

