// 🧭 ส่งน้องสำรวจ + ⚡ กวาดแคมป์ในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.)
// NODE_PATH=$(npm root -g) node tools/test/expe.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfx', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText);
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); /* ปิดคนงานอัตโนมัติ (ทดสอบแบบสั่งเอง) */ await p.waitForTimeout(600);
  await ev(() => { const S = __kf.S; for (let sp = 1; sp < 7; sp++) __kf.petLogic.gain(S, sp); S.stg = S.stg || {}; __kf.stageLogic.record(S, 'k1', 10, 1); for (const n of [3, 5]) __kf.stageLogic.record(S, 'k1', n, 3); __kf.save() });
  await ev(() => __kf.openWorld()); await p.waitForTimeout(800); await shot('x1-world');
  if (!(await ev(() => !!document.querySelector('[data-wx="k1"]') && !document.querySelector('[data-wx="k2"]')))) errs.push('แผนที่โลกต้องมีปุ่ม 🧭 เฉพาะเกาะที่ชนะบอสแล้ว');
  await ev(() => document.querySelector('[data-wx="k1"]').click()); await p.waitForTimeout(300);
  const n = await ev(() => document.querySelectorAll('#modal [data-xp]').length); if (n < 3) errs.push('ต้องมีน้องนอกทีมให้เลือก ≥ 3 (' + n + ')');
  for (let i = 0; i < 3; i++) await ev(i => document.querySelectorAll('#modal [data-xp]:not(.on)')[0].click(), i);
  await shot('x2-pick'); await ev(() => document.querySelector('#modal [data-xgo]').click()); await p.waitForTimeout(300);
  if (!(await ev(() => __kf.S.expe && __kf.S.expe.k1 && __kf.S.expe.k1.pets.length === 3))) errs.push('ส่งสำรวจไม่สำเร็จ');
  await ev(() => { __kf.S.expe.k1.t0 -= 3 * 3600e3; __kf.openWorld() }); await p.waitForTimeout(500);
  await ev(() => document.querySelector('[data-wx="k1"]').click()); await p.waitForTimeout(300); await shot('x3-status');
  if (!/3 ชม/.test(await modal())) errs.push('หน้าสถานะต้องบอกเวลาสำรวจ');
  const w0 = await ev(() => __kf.S.inv.wood || 0); await ev(() => document.querySelector('#modal [data-rc]').click()); await p.waitForTimeout(300); await shot('x4-reward');
  if (!(await ev(w0 => (__kf.S.inv.wood || 0) > w0 && !__kf.S.expe.k1, w0))) errs.push('รับของสำรวจไม่ได้');
  await ev(() => document.querySelector('#modal [data-x]').click()); await p.waitForTimeout(300);
  await ev(() => document.querySelector('[data-wsw="k1"]').click()); await p.waitForTimeout(300); await shot('x5-sweep');
  const c0 = await ev(() => __kf.S.inv.coin); await ev(() => document.querySelector('#modal [data-swn="3"]').click()); await p.waitForTimeout(300);
  if (!(await ev(c0 => __kf.S.inv.coin > c0 && /2\/3/.test(document.getElementById('modal').innerText), c0))) errs.push('กวาดแคมป์ไม่ได้ / ไม่ลดโควตา');
  if (await ev(() => !document.querySelector('#modal [data-swn="1"]').classList.contains('off'))) errs.push('แคมป์ไม่ถึง 3 ดาวต้องกวาดไม่ได้');
  await shot('x6-swept');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
