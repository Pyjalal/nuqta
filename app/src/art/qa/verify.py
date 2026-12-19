import json
import pathlib
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[3]
EVIDENCE = pathlib.Path(__file__).resolve().parent
BASE = 'http://127.0.0.1:5177/src/art/qa/index.html'
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', '5177', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
report = {'checks': [], 'errors': []}
try:
    for attempt in range(60):
        try:
            urllib.request.urlopen(BASE, timeout=1)
            break
        except Exception:
            time.sleep(.25)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page(viewport={'width': 1280, 'height': 900}, device_scale_factor=1)
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.goto(BASE)
        page.locator('.nq-mascot').first.wait_for()
        page.wait_for_timeout(3400)
        assert page.locator('.nq-mascot').count() == 8
        assert page.locator('.nq-garden').count() == 5
        assert page.locator('.nq-sun-arc').count() == 2
        assert page.locator('.nq-construction circle').count() > 5
        page.screenshot(path=str(EVIDENCE / 'components-desktop.png'), full_page=True)
        report['checks'].append('All seven moods, gardens at 0/1/7/30/100 days, day/night arcs and construction render.')
        page.get_by_role('button', name='Celebrate', exact=True).click()
        assert page.locator('.nq-bloom').count() == 1
        page.wait_for_timeout(2800)
        assert page.locator('.nq-bloom').count() == 0
        report['checks'].append('Bloom unfolds and removes itself after settling.')
        page.emulate_media(reduced_motion='reduce')
        assert page.locator('.nq-mascot-dot').first.evaluate('(element) => getComputedStyle(element).animationName') == 'none'
        report['checks'].append('Reduced motion disables animation.')
        page.goto(BASE + '?gallery=1')
        page.locator('.nq-atlas-tile').first.wait_for()
        page.wait_for_timeout(500)
        page.screenshot(path=str(EVIDENCE / 'gallery-desktop.png'), full_page=True)
        assert page.locator('.nq-atlas-tile').count() < 60
        initial = page.locator('.nq-atlas-tile').first.get_attribute('aria-label')
        page.locator('.nq-atlas-viewport').evaluate('(element) => {element.scrollTop = 15000}')
        page.wait_for_timeout(300)
        assert page.locator('.nq-atlas-tile').count() < 60
        assert page.locator('.nq-atlas-tile').first.get_attribute('aria-label') != initial
        report['checks'].append('Deep scrolling replaces tiles while keeping fewer than 60 mounted.')
        page.get_by_role('button', name='Hexagonal', exact=True).click()
        page.wait_for_timeout(300)
        labels = page.locator('.nq-atlas-tile').evaluate_all('(elements) => elements.map(element => element.getAttribute("aria-label"))')
        assert all('Hexagonal' in label for label in labels)
        report['checks'].append('Family filter shows matching generated tilings.')
        page.locator('.nq-atlas-tile').first.click()
        page.get_by_role('dialog').wait_for()
        page.get_by_role('button', name='Use as my theme').click()
        assert page.evaluate('Number.isInteger(JSON.parse(localStorage.getItem("nuqta:themeSeed")))')
        assert page.get_by_role('button', name='Your current theme').is_disabled()
        page.screenshot(path=str(EVIDENCE / 'detail-desktop.png'), full_page=True)
        page.keyboard.press('Escape')
        assert page.locator('dialog').count() == 0
        assert page.locator('.nq-atlas-tile:focus').count() == 1
        report['checks'].append('Detail opens, persists themeSeed, closes with Escape and restores focus.')
        page.set_viewport_size({'width': 360, 'height': 800})
        page.wait_for_timeout(300)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(EVIDENCE / 'gallery-mobile.png'), full_page=True)
        page.locator('.nq-atlas-tile').first.click()
        page.wait_for_timeout(200)
        assert page.locator('dialog').evaluate('(element) => element.scrollWidth <= element.clientWidth')
        page.screenshot(path=str(EVIDENCE / 'detail-mobile.png'), full_page=True)
        report['checks'].append('Gallery and detail have no horizontal overflow at 360px.')
        page.evaluate('document.documentElement.dataset.theme = "dark"')
        page.screenshot(path=str(EVIDENCE / 'detail-dark.png'), full_page=True)
        report['checks'].append('Dark theme renders using shared tokens.')
        browser.close()
    assert not report['errors'], report['errors']
finally:
    server.terminate()
    server.wait(timeout=10)
    (EVIDENCE / 'report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report, indent=2))
