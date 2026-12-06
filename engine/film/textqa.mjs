const { openDemo, closeServer } = await import((process.env.LIB || (process.env.HOME + '/lemo-opuscar')) + '/core/render/page.mjs');
const dir = process.argv[2], q = process.argv[3] || '';
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q });
const res = await page.evaluate(() => window.textqa(15));
const by = {}; for (const r of res) { (by[r.cap] = by[r.cap] || []).push(r.t + ':' + r.bottom); }
console.log('text-overlaps', res.length); for (const [k, ts] of Object.entries(by)) console.log(k, ts.length, ts.slice(0, 12).join(' '));
await browser.close(); closeServer();
