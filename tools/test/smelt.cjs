// 🔥 เตาหลอม + 💠 แลกเศษในเบราว์เซอร์ (ผู้ออกแบบ 8 ธ.ค.): ร้าน · วางเตา · หลอม · เก็บ · แลกเศษ
// NODE_PATH=$(npm root -g) node tools/test/smelt.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfsm', T = { '.html': 'text/html', '.js': 'text/javascript' };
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
  /* ร้าน: Lv 6 เห็นเตาหลอม */
  await ev(() => { const S = __kf.S; S.lv = 6; Object.assign(S.inv, { stone: 40, brick: 12, coin: 5000 }); __kf.nav('build') }); await W(400);
  await ev(() => { const c = document.querySelector('[data-cat="deco"]'); c && c.click() }); await W(300);
  if (await ev(() => !!document.querySelector('[data-b="furnace"]'))) errs.push('v0.70 ร้านไม่ขายเตาหลอม'); await shot('s1-shop');
  await ev(() => __kf.nav('farm')); await W(300);
  /* วางเตา (ตรรกะ) → แตะ = ไอคอน → เปิดหน้าเตา */
  const id = await ev(() => { const F = __kf.logic, S = __kf.S; const o = S.objs.find(o => o.k === 'furnace'); delete o.wild; __kf.sync(); return o.id /* v0.70 ถาง */ });
  if (id < 0) errs.push('วางเตาไม่ได้'); await W(600); await shot('s2-farm');
  await ev(id => __kf.onObjTap(__kf.S.objs.find(o => o.id === id)), id); await W(300);
  await ev(() => { const b = document.querySelector('.omenu [data-ob], .omenu .ob, .omenu div'); b && b.click() }); await W(400);
  if (!/เตาหลอม/.test(await modal())) { await ev(id => (__kf.staffAll(), __kf.wbPop(id)), id); await W(300) }
  if (!/เตาหลอม/.test(await modal()) || !/แท่งทองแดง/.test(await modal())) errs.push('หน้าเตาต้องมีสูตรแท่งทองแดง'); await shot('s3-furnace');
  /* หลอม 2 แท่ง → เร่งเวลา → เก็บ */
  await ev(() => Object.assign(__kf.S.inv, { copper: 9, coal: 5 })); await ev(id => (__kf.staffAll(), __kf.wbPop(id)), id); await W(200);
  await ev(() => __kfGo('bar_cu', 2)); await W(200)
  if ((await ev(id => { const q = __kf.S.objs.find(o => o.id === id).q; return q.length === 1 && q[0].n === 2 }, id)) !== true) errs.push('หลอม ×2 = งานเดียว 2 แท่ง'); await shot('s4-queue');
  await ev(id => { const o = __kf.S.objs.find(o => o.id === id); o.q.forEach(j => j.end = Date.now() - 1000); (__kf.staffAll(), __kf.wbPop(id)) }, id); await W(1300);
  if (!(await vis('.pbub'))) { await ev(() => document.getElementById('modal').classList.remove('on')); await W(1200) }
  await ev(id => (__kf.staffAll(), __kf.wbPop(id)), id); await W(200); await ev(() => document.querySelector('#modal [data-pget]').click()); await W(300);
  if ((await ev(() => __kf.S.inv.bar_cu)) !== 2) errs.push('เก็บแล้วต้องได้แท่งทองแดง 2');
  /* v0.49 ไม่มีแท็บอีเต้อ (เหมือง = ส่งน้องทำงาน) */
  if (await ev(() => !!document.querySelector('#modal [data-wt="pick"]'))) errs.push('ต้องไม่มีแท็บอีเต้อแล้ว');
  /* 💠 แลกเศษ */
  await ev(() => { __kf.S.inv.spirit = 2; document.getElementById('modal').classList.remove('on') });
  const sp = await ev(() => __kf.S.pets[0].sp), sh0 = await ev(sp => __kf.S.shard[sp] || 0, sp);
  await ev(sp => __kf.shardPop(sp, () => document.getElementById('modal').classList.remove('on')), sp); await W(300); await shot('s8-spirit');
  if (!/แลกผลึกวิญญาณ/.test(await modal())) errs.push('หน้าเศษต้องมีแถวแลก 💠');
  await ev(() => document.querySelector('#modal [data-spx]').click()); await W(300);
  if ((await ev(sp => __kf.S.shard[sp] || 0, sp)) <= sh0 || (await ev(() => __kf.S.inv.spirit)) >= 2) errs.push('แลก 💠 แล้วต้องได้เศษ');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
