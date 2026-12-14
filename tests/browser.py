from playwright.sync_api import sync_playwright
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
  assert page.locator('.app-card').count()==12
  page.click('#catalog-tab')
  assert page.locator('.app-card').count()==13
  page.click('#edit')
  page.get_by_role('button',name='Mostrar CollatzLab',exact=True).click()
  page.get_by_role('button',name='Ocultar Lumina',exact=True).click()
  page.get_by_role('button',name='Añadir a favoritas Aracnoteca',exact=True).click()
  page.get_by_role('button',name='Subir Aracnoteca',exact=True).click()
  page.select_option('#view','list')
  page.reload()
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
  page.locator('details').first.locator('summary').click()
  with page.expect_download() as d: page.click('#export')
  backup=json.loads(Path(d.value.path()).read_text())
  assert backup['preferences']['hidden']==['Lumina']
  page.wait_for_function('navigator.serviceWorker.controller !== null',timeout=20000)
  ctx.set_offline(True)
  page.reload()
  assert page.locator('[data-id="aracnoteca"]').is_visible()
  assert page.locator('[data-id="aracnoteca"] img').evaluate('(el)=>el.complete && el.naturalWidth>0')
  ctx.set_offline(False)
  browser.close()
 print('Pruebas de biblioteca aprobadas')
finally:
 server.terminate()
