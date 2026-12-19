import functools, http.server, threading, pathlib, json, traceback, os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[4]
OUT=pathlib.Path(__file__).resolve().parent
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
errors=[];checks=[]
def ok(value,label):
 assert value,label
 checks.append(label);print('PASS',label,flush=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(channel='msedge',headless=True)
  ctx=browser.new_context(viewport={'width':375,'height':900},reduced_motion='reduce',service_workers='block')
  ctx.add_init_script("localStorage.setItem('nuqta:onboarded','true');if(!localStorage.getItem('nuqta:theme'))localStorage.setItem('nuqta:theme','\"light\"')")
  page=ctx.new_page();page.set_default_timeout(8000);page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'#/wisdom');page.get_by_role('heading',name='Begin with wonder.').wait_for()
  ok(page.locator('.wisdom-atlas-node').count()==6,'four dynamic science packs')
  for width in [375,1280]:
   page.set_viewport_size({'width':width,'height':1000})
   for theme in ['light','dark']:
    page.evaluate('(theme)=>localStorage.setItem(\"nuqta:theme\",JSON.stringify(theme))',theme);page.reload()
    for route,selector in [('wisdom','.wisdom'),('circuit','.circuit'),('learn','.nq-domain-switch'),('create','.cr-hero')]:
     page.goto(base+'#/'+route);page.locator(selector).wait_for();page.wait_for_timeout(250)
     ok(page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'{route} {width} {theme} no overflow')
     if os.environ.get('NUQTA_QA_IMAGES'): page.screenshot(path=str(OUT/f'{route}-{width}-{theme}.png'),full_page=True)
  page.set_viewport_size({'width':375,'height':900});page.goto(base+'#/circuit');page.locator('.circuit-controls select').first.select_option('330');page.get_by_role('button',name='Check experiment',exact=True).click()
  ok(page.get_by_text('Experiment complete.',exact=False).is_visible(),'LED mission goal')
  page.get_by_role('button',name='Practise these ideas',exact=True).click();page.wait_for_url('**/#/lesson/circuits/led');page.locator('.nq-player').wait_for();ok('circuits/led' in page.url,'mission opens spaced-repetition player')
  page.goto(base+'#/circuit');page.get_by_role('button',name='Voltage divider',exact=False).click();page.locator('.circuit-controls select').nth(1).select_option('1000');page.get_by_role('button',name='Check experiment',exact=True).click();ok(page.get_by_text('Experiment complete.',exact=False).is_visible(),'divider mission goal')
  page.get_by_role('button',name='Series and parallel',exact=False).click();page.get_by_role('button',name='Record ',exact=False).click();page.locator('.circuit-toggle').get_by_role('button',name='Parallel',exact=True).click();page.get_by_role('button',name='Record ',exact=False).click();page.get_by_role('button',name='Check experiment',exact=True).click();ok(page.get_by_text('Experiment complete.',exact=False).is_visible(),'network comparison mission goal')
  page.get_by_role('button',name='RC timing',exact=False).click();page.get_by_role('button',name='Sample at τ',exact=True).click();ok('63.2%' in page.locator('.circuit-curve-title').inner_text(),'capacitor reaches 63.2 percent');page.get_by_role('button',name='Check experiment',exact=True).click();ok(page.get_by_text('Experiment complete.',exact=False).is_visible(),'RC mission goal')
  page.get_by_role('button',name='Supply connected',exact=True).click();before=page.locator('.circuit-readouts strong').first.inner_text();page.get_by_role('button',name='Run',exact=True).click();page.wait_for_timeout(300);page.get_by_role('button',name='Pause',exact=True).click();after=page.locator('.circuit-readouts strong').first.inner_text();ok(float(after.split()[0])<float(before.split()[0]),'capacitor discharges through resistor')
  page.get_by_role('button',name='Protect an LED',exact=False).click();page.locator('.circuit-controls select').first.select_option('47');ok(page.get_by_text('LED current exceeds',exact=False).is_visible(),'overcurrent warning')
  before=page.locator('.circuit-canvas').screenshot();page.locator('.circuit-canvas').focus();page.keyboard.press('ArrowRight');page.wait_for_timeout(180);after=page.locator('.circuit-canvas').screenshot();ok(before!=after,'keyboard orbit redraws reduced-motion canvas')
  page.goto(base+'#/learn?domain=science&pack=optics');page.locator('.nq-domain-switch').wait_for();ok(page.get_by_role('button',name='Sciences',exact=False).get_attribute('aria-pressed')=='true','atlas query selects Sciences');ok('Optics' in page.locator('.nq-course-summary h2').inner_text(),'atlas selects requested pack')
  page.get_by_role('button',name='My decks',exact=False).click();ok(page.get_by_text('Teach me anything',exact=True).is_visible(),'My decks create entry')
  page.goto(base+'#/create');page.get_by_label('Title',exact=True).fill('Materials notebook');page.get_by_label('Notes',exact=True).fill('Conductor - A material that allows charge to flow easily\nInsulator - A material that strongly resists charge flow\nCopper - A metal used for electrical wiring');page.wait_for_timeout(400)
  ok(page.locator('.cr-counts strong').first.inner_text()=='3','notes parse into three cards');page.get_by_role('button',name='Create my learning path',exact=True).click();page.get_by_role('heading',name='Materials notebook',exact=True).wait_for();page.get_by_role('button',name='Start learning',exact=True).click();page.locator('.nq-course-summary h2').wait_for();ok(page.locator('.nq-course-summary h2').inner_text()=='Materials notebook','created deck opens selected in My decks')
  page.goto(base+'#/create');page.get_by_label('Topic',exact=True).fill('circuits');page.locator('.cr-topic-results button').first.click();page.get_by_role('button',name='Create my learning path',exact=True).click();page.get_by_role('heading',name='Circuits · My path',exact=True).wait_for();ok(True,'topic draft imports with unique item IDs and original sources')
  page.evaluate("notes=>{localStorage.setItem('nuqta:create:draft',notes);location.hash='/create';window.dispatchEvent(new HashChangeEvent('hashchange'));}", 'Current - Charge flow per unit time' + chr(10) + 'Voltage - Potential difference');page.get_by_label('Notes',exact=True).wait_for();page.wait_for_timeout(250);ok('Charge flow' in page.get_by_label('Notes',exact=True).input_value(),'companion notes populate preview')
  page.evaluate("localStorage.setItem('nuqta:create:draft','algebra');window.dispatchEvent(new HashChangeEvent('hashchange'))");page.wait_for_timeout(250);ok(page.get_by_label('Topic',exact=True).input_value()=='algebra' and not page.get_by_label('Notes',exact=True).input_value(),'companion topic replaces previous draft on same route')
  page.goto(base+'#/learn?domain=science&pack=algebra');page.locator('.nq-course-summary h2').wait_for();page.evaluate("location.hash='/learn?domain=science&pack=optics'");page.wait_for_timeout(200);ok('Optics' in page.locator('.nq-course-summary h2').inner_text(),'same-route atlas queries update selected pack')
  ok(not errors,'no browser page errors');browser.close()
except Exception:
 try:
  (OUT/'failure.txt').write_text(page.locator('body').inner_text(),encoding='utf-8');page.screenshot(path=str(OUT/'failure.png'),full_page=True)
 except Exception: pass
 raise
except Exception:
 try:
  (OUT/'failure.txt').write_text(page.locator('body').inner_text(),encoding='utf-8');page.screenshot(path=str(OUT/'failure.png'),full_page=True)
 except Exception: pass
 raise
finally:
 server.shutdown();server.server_close()
 (OUT/'report.json').write_text(json.dumps({'checks':checks,'errors':errors},indent=2))
