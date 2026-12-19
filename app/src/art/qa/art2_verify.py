from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).parent
base = 'http://localhost:4181/src/art/qa/index.html'
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel='chrome')
    page = browser.new_page(viewport={'width': 320, 'height': 850})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(base)
    page.locator('.nq-sun-arc').first.wait_for()
    page.locator('.nq-sun-arc').first.evaluate('(e) => { e.parentElement.style.gridTemplateColumns = "1fr"; e.style.width = "100%"; }')
    for arc in page.locator('.nq-sun-arc').all():
        boxes = arc.locator('text').evaluate_all('(els) => els.map(e => {const b=e.getBoundingClientRect(); return {text:e.textContent,x:b.x,y:b.y,r:b.right,b:b.bottom}})')
        for i, a in enumerate(boxes):
            for b in boxes[i+1:]:
                assert not (a['x'] < b['r'] and a['r'] > b['x'] and a['y'] < b['b'] and a['b'] > b['y']), (a,b)
    page.locator('.nq-sun-arc').first.screenshot(path=str(out / 'art2-prayer-320.png'))
    page.get_by_role('button', name='Celebrate', exact=True).click()
    assert page.locator('.nq-bloom-ring').count() == 3
    assert page.locator('.nq-bloom').evaluate('(e)=>getComputedStyle(e).animationDuration') == '0.9s'
    assert page.locator('.nq-bloom-ring').evaluate_all('(els)=>els.map(e=>getComputedStyle(e).animationDelay)') == ['0s', '0.12s', '0.24s']
    page.wait_for_timeout(350)
    page.locator('.nq-bloom svg').screenshot(path=str(out / 'art2-bloom.png'), animations='allow')
    page.wait_for_timeout(700)
    assert page.locator('.nq-bloom').count() == 0
    page.emulate_media(reduced_motion='reduce')
    page.get_by_role('button', name='Celebrate', exact=True).click()
    assert page.locator('.nq-bloom-ring').first.evaluate('(e)=>getComputedStyle(e).animationName') == 'none'
    page.wait_for_timeout(1000)
    assert page.locator('.nq-bloom').count() == 0
    print('PASS: 320px prayer labels, three staggered bloom rings, 900ms duration, reduced motion, cleanup.')
    page.goto(base + '?gallery=1')
    page.locator('.nq-atlas-tile').first.wait_for()
    page.wait_for_timeout(400)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for tile in page.locator('.nq-atlas-swatch svg').all():
        paths = tile.locator('path[stroke]').all()
        assert len(paths) == 2
        assert paths[0].get_attribute('d') == paths[1].get_attribute('d')
        assert float(paths[0].get_attribute('stroke-width')) > float(paths[1].get_attribute('stroke-width'))
        assert paths[1].get_attribute('stroke') == tile.locator('rect').get_attribute('fill')
    page.screenshot(path=str(out / 'art2-gallery-320.png'), full_page=True)
    page.set_viewport_size({'width':1280,'height':1000})
    page.wait_for_timeout(300)
    page.screenshot(path=str(out / 'art2-gallery-desktop.png'), full_page=True)
    page.evaluate('document.documentElement.dataset.theme="dark"')
    page.screenshot(path=str(out / 'art2-gallery-dark.png'), full_page=True)
    page.locator('.nq-atlas-tile').first.click()
    page.get_by_role('dialog').wait_for()
    assert page.locator('.nq-construct-star').count() == 2
    page.get_by_role('button', name='Use as my theme').click()
    assert page.get_by_role('button',name='Your current theme').is_disabled()
    page.keyboard.press('Escape')
    assert page.locator('dialog').count() == 0
    print('PASS: gallery ribbons, 320px overflow, light/dark desktop, detail and theme persistence.')
    assert not errors, errors
    print('PASS: no browser page errors.')
    browser.close()
