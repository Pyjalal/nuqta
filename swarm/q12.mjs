import { mk, BASE, txt } from './qa-lib.mjs';
for (const mode of ['ok', 'fail']) {
  const { browser, ctx, page, errs } = await mk();
  await ctx.route('**/overpass-api.de/**', r => mode === 'ok'
    ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ elements: [{ type: 'node', id: 1, lat: 3.1405, lon: 101.69, tags: { name: 'Masjid Test A', 'addr:street': 'Jalan 1' } }, { type: 'way', id: 2, center: { lat: 3.15, lon: 101.7 }, tags: { name: 'Masjid Test B' } }] }) })
    : r.fulfill({ status: 502, body: 'bad' }));
  await page.goto(BASE + '#/mosques'); await page.waitForTimeout(3500);
  const t = (await txt(page)).split('\n').filter(Boolean);
  const i = t.findIndex(l => /Nearby places|A place to gather/.test(l));
  console.log(mode, '=>', t.slice(i).join(' | ').slice(0, 700));
  console.log(errs); await browser.close();
}
