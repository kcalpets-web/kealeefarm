// 🪵 ร้านวัตถุดิบในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.): แท็บวัตถุดิบ · ซื้อ ×1/×10 · เหรียญไม่พอ · ของใหม่โผล่ในร้าน
// NODE_PATH=$(npm root -g) node tools/test/mshop.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfms', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const clickAt = async fn => { const [x, y] = await ev(fn); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  await ev(() => { const S = __kf.S; S.inv.coin = 1000; S.inv.wood = 0; __kf.nav('build') }); await W(400);
  await ev(() => document.querySelector('[data-cat="mat"]').click()); await W(300); await shot('m1-mat');
  const txt = () => ev(() => document.getElementById('buildBar').innerText);
  if (!/ไม้/.test(await txt()) || !/🪙9|9/.test(await txt())) errs.push('แท็บวัตถุดิบต้องมีไม้ราคา 9');
  if (await ev(() => !!document.querySelector('[data-mb="plank"]'))) errs.push('ยังไม่เคยได้ไม้แผ่น ไม่ต้องขาย');
  await ev(() => document.querySelector('[data-mb="wood"]').click()); await W(300);
  if (!(await ev(() => !!document.querySelector('#modal [data-qn]')))) errs.push('แตะการ์ด = หน้าเลือกจำนวน − n ＋');
  await ev(() => document.querySelector('#modal [data-qa="10"]').click()); await W(100); await ev(() => document.querySelector('#modal [data-qm="-1"]').click()); await W(100);
  if ((await ev(() => document.querySelector('#modal [data-qn]').value)) !== '10') errs.push('1 +10 −1 = 10');
  await p.fill('#modal [data-qn]', '5000'); await W(100); if ((await ev(() => document.querySelector('#modal [data-qn]').value)) !== '111') errs.push('พิมพ์เกิน = ตัดเหลือสูงสุด (1000🪙/9 = 111)');
  await p.fill('#modal [data-qn]', '10'); await W(100); await shot('m1b-qty');
  await ev(() => document.querySelector('#modal [data-qgo]').click()); await W(300);
  if ((await ev(() => [__kf.S.inv.wood, __kf.S.inv.coin].join())) !== '10,910') errs.push('ซื้อไม้ 10 = 90🪙');
  await ev(() => { __kf.S.inv.plank = 1; __kf.S.inv.coin = 20; document.querySelector('[data-cat="mat"]').click() }); await W(300);
  if (!(await ev(() => !!document.querySelector('[data-mb="plank"]')))) errs.push('ได้ไม้แผ่นแล้ว = ขายไม้แผ่น');
  await ev(() => document.querySelector('[data-mb="plank"]').click()); await W(300); await ev(() => document.querySelector('#modal [data-qgo]').click()); await W(300);
  if ((await ev(() => __kf.S.inv.plank)) !== 1) errs.push('เหรียญไม่พอต้องซื้อไม่ได้'); await shot('m2-poor');
  await ev(() => { const S = __kf.S; S.inv.coin = 5000; S.mseen = ['clay', 'reed', 'hardwood', 'mushroom', 'lavastone', 'ember', 'plank', 'brick', 'rope']; document.querySelector('[data-cat="mat"]').click() }); await W(300);
  if ((await ev(() => document.querySelectorAll('[data-mb]').length)) !== 12) errs.push('เคยได้ครบ = ขาย 12 ชนิด'); await shot('m3-all');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
