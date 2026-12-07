// 🔥 เตาหลอม + ⛏️ อีเต้อ + 💠 แลกเศษในเบราว์เซอร์ (ผู้ออกแบบ 8 ธ.ค.): ร้าน · วางเตา · หลอม · เก็บ · อัปอีเต้อ · ถือในเหมือง · แลกเศษ
// NODE_PATH=$(npm root -g) node tools/test/smelt.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfsm', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const clickAt = async fn => { const [x, y] = await ev(fn); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  /* ร้าน: Lv 6 เห็นเตาหลอม */
  await ev(() => { const S = __kf.S; S.lv = 6; Object.assign(S.inv, { stone: 40, brick: 12, coin: 5000 }); __kf.nav('build') }); await W(400);
  await ev(() => { const c = document.querySelector('[data-cat="farm"]'); c && c.click() }); await W(300);
  if (!(await ev(() => !!document.querySelector('[data-b="furnace"]')))) errs.push('ร้าน Lv 6 ต้องมีเตาหลอม'); await shot('s1-shop');
  await ev(() => __kf.nav('farm')); await W(300);
  /* วางเตา (ตรรกะ) → แตะ = ไอคอน → เปิดหน้าเตา */
  const id = await ev(() => { const F = __kf.logic, S = __kf.S; for (let x = -6; x < 7; x++) for (let z = -6; z < 7; z++) { const r = F.place(S, 'furnace', x, z); if (r) { __kf.sync(); return r.o.id } } return -1 });
  if (id < 0) errs.push('วางเตาไม่ได้'); await W(600); await shot('s2-farm');
  await ev(id => __kf.onObjTap(__kf.S.objs.find(o => o.id === id)), id); await W(300);
  await ev(() => { const b = document.querySelector('.omenu [data-ob], .omenu .ob, .omenu div'); b && b.click() }); await W(400);
  if (!/เตาหลอม/.test(await modal())) { await ev(id => __kf.wbPop(id), id); await W(300) }
  if (!/หลอมแร่/.test(await modal()) || !/แท่งทองแดง/.test(await modal())) errs.push('หน้าเตาต้องมีแท็บหลอมแร่ + สูตรแท่งทองแดง'); await shot('s3-furnace');
  /* หลอม 2 แท่ง → เร่งเวลา → เก็บ */
  await ev(() => Object.assign(__kf.S.inv, { copper: 9, coal: 5 })); await ev(id => __kf.wbPop(id), id); await W(200);
  for (let k = 0; k < 2; k++) { await ev(() => document.querySelector('#modal [data-wr="bar_cu"]').click()); await W(200) }
  if ((await ev(id => __kf.S.objs.find(o => o.id === id).q.length, id)) !== 2) errs.push('กดหลอม 2 ครั้ง = คิว 2'); await shot('s4-queue');
  await ev(id => { const o = __kf.S.objs.find(o => o.id === id); o.q.forEach(j => j.end = Date.now() - 1000); __kf.wbPop(id) }, id); await W(1300);
  if (!(await vis('.tmr.done'))) { await ev(() => document.getElementById('modal').classList.remove('on')); await W(1200) }
  await ev(id => __kf.wbPop(id), id); await W(200); await ev(() => document.querySelector('#modal [data-wget]').click()); await W(300);
  if ((await ev(() => __kf.S.inv.bar_cu)) !== 2) errs.push('เก็บแล้วต้องได้แท่งทองแดง 2');
  /* อัปอีเต้อ */
  await ev(() => { __kf.S.inv.bar_cu = 5; document.querySelector('#modal [data-wt="pick"]').click() }); await W(300); await shot('s5-pick');
  if (!/อีเต้อหิน/.test(await modal()) || !/อีเต้อทองแดง/.test(await modal())) errs.push('แท็บอีเต้อต้องบอกขั้นปัจจุบัน + ถัดไป');
  if (!(await ev(() => [...document.querySelectorAll('#modal img')].length >= 6))) errs.push('ต้องเห็นภาพอีเต้อ');
  await ev(() => document.querySelector('#modal [data-pup]').click()); await W(300);
  if ((await ev(() => __kf.S.mine.pick)) !== 1 || !/ตอนนี้: อีเต้อทองแดง/.test(await modal())) errs.push('อัปแล้วต้องเป็นอีเต้อทองแดง'); await shot('s6-picked');
  await ev(() => document.getElementById('modal').classList.remove('on'));
  /* ในเหมือง: ถืออีเต้อ · ขุดเร็วขึ้น */
  await ev(() => document.querySelector('#nav [data-tab="mine"]').click()); await W(400); await ev(() => { const b = document.querySelector('#modal [data-ef="1"]'); b && b.click() }); await W(1500);
  const i0 = await ev(() => { const M = __kf.mineLogic, S = __kf.S, L = M.floor(S); let best = -1, bd = 1e9; for (let i = 0; i < L.cells.length; i++) if (M.rock(S, i) && i !== L.lad) { const [x, z] = M.xy(i), d = Math.abs(x - 4) + Math.abs(z - 10); if (d < bd) { bd = d; best = i } } return best });
  await ev(i => __kf.mv.tapRock(i), i0); for (let i = 0; i < 40 && !(await ev(() => __kf.mv.digging)); i++) await W(50); await shot('s7-mine-pick');
  for (let i = 0; i < 30 && await ev(i => !!__kf.mineLogic.rock(__kf.S, i), i0); i++) await W(150); if (await ev(i => !!__kf.mineLogic.rock(__kf.S, i), i0)) errs.push('ต้องขุดได้');
  await ev(() => { const b = document.querySelector('#mineHud [data-mh="home"]'); b && b.click() }); await W(600);
  /* 💠 แลกเศษ */
  await ev(() => { __kf.S.inv.spirit = 2; document.getElementById('modal').classList.remove('on') });
  const sp = await ev(() => __kf.S.pets[0].sp), sh0 = await ev(sp => __kf.S.shard[sp] || 0, sp);
  await ev(sp => __kf.shardPop(sp, () => document.getElementById('modal').classList.remove('on')), sp); await W(300); await shot('s8-spirit');
  if (!/แลกผลึกวิญญาณ/.test(await modal())) errs.push('หน้าเศษต้องมีแถวแลก 💠');
  await ev(() => document.querySelector('#modal [data-spx]').click()); await W(300);
  if ((await ev(sp => __kf.S.shard[sp] || 0, sp)) <= sh0 || (await ev(() => __kf.S.inv.spirit)) >= 2) errs.push('แลก 💠 แล้วต้องได้เศษ');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
