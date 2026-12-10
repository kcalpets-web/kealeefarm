// 🌿 v0.77 ถางฟรี + อนิเมชันถาง (กล้องไปหา → เถาวัลย์สั่น ใบไม้ปลิว → อาคารเด้งขึ้น · แตะข้าม)
// NODE_PATH=$(npm root -g) node tools/test/clear.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfclr', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoHint = 1; window.__kfNoPick = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const W = ms => p.waitForTimeout(ms), shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), ok = (c, m) => { console.log(c ? '✓' : '❌', m); if (!c) errs.push(m) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await W(500);
  await ev(() => { const S = __kf.S; S.lv = 3; S.wk = 0; S.noAuto = 1; __kf.logic.ensureSites(S); __kf.sync() }); await W(500);
  const c0 = await ev(() => __kf.S.inv.coin);
  /* ป๊อปถาง: ขึ้นถางฟรี ไม่มีค่าถาง */
  await ev(() => __kf.onObjTap(__kf.S.objs.find(o => o.k === 'mill' && o.wild))); await W(500); await ev(() => document.querySelector('.omenu [data-ob="0"]')?.click()); await W(500); await shot('0-pop');
  ok(await ev(() => /ถางฟรี/.test(document.getElementById('modal').innerText) && !/ค่าถาง/.test(document.getElementById('modal').innerText)), 'ป๊อปขึ้น ✨ ถางฟรี');
  await ev(() => document.querySelector('#modal [data-wclear]').click());
  await W(300); await shot('1-focus'); ok(await ev(() => !!document.getElementById('clrCv') && document.body.classList.contains('clrOn')), 'ฉากถางเริ่ม · ซ่อนเมนู');
  await W(900); await shot('2-shake'); await W(1000); await shot('3-pop'); await W(500); await shot('4-done');
  ok(await ev(() => !/ฟรี/.test('') && __kf.S.objs.some(o => o.k === 'mill' && !o.wild)), 'ถางแล้ว = ใช้งานได้');
  await W(2500); ok(await ev(() => !document.getElementById('clrCv') && !document.body.classList.contains('clrOn')), 'จบฉาก → เมนูกลับมา');
  ok(await ev(c0 => __kf.S.inv.coin === c0, c0), 'ไม่เสีย 🪙 (ฟรี)');
  /* แตะข้าม */
  await ev(() => { __kf.S.lv = 5; __kf.logic.ensureSites(__kf.S); __kf.sync() }); await W(300);
  await ev(() => __kf.wildClear(__kf.S.objs.find(o => o.k === 'shed' && o.wild))); await W(400); await p.mouse.click(195, 420); await W(600);
  ok(await ev(() => !document.getElementById('clrCv') && __kf.S.objs.some(o => o.k === 'shed' && !o.wild)), 'แตะข้าม → จบเร็ว · ถางแล้ว');
  await shot('5-skip');
  /* ยังไม่ถึงเลเวล = ถางไม่ได้ */
  const lk = await ev(() => { const o = __kf.S.objs.find(o => o.wild && __kf.logic.wildNeed(__kf.S, o)); if (!o) return null; __kf.wildClear(o); return o.id });
  if (lk) { await W(300); ok(await ev(id => !document.getElementById('clrCv') && __kf.S.objs.find(o => o.id === id).wild, lk), 'ยังไม่ถึงเลเวล = ถางไม่ได้') }
  await b.close(); if (errs.length) { console.log(errs.join('\n')); console.log('❌ ไม่ผ่าน'); process.exit(1) } console.log('✅ ผ่าน');
})().catch(e => { console.log('❌', e.message); process.exit(1) });
