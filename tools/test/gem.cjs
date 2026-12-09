// 💎 โต๊ะช่างอัญมณี + เครื่องประดับน้องในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.): ร้าน · วางโต๊ะ · เจียระไน (เลือกเกรด) · ทำแหวน · ใส่ให้น้อง · ของแต่ง
// NODE_PATH=$(npm root -g) node tools/test/gem.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfgem', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const clickAt = async fn => { const [x, y] = await ev(fn); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  /* ร้าน: Lv 7 เห็นโต๊ะช่าง + ของแต่ง */
  await ev(() => { const S = __kf.S; S.lv = 10; Object.assign(S.inv, { plank: 10, bar_ag: 10, coin: 20000, cg_quartz: 3, bar_fe: 4 }); __kf.nav('build') }); await W(400);
  await ev(() => { const c = document.querySelector('[data-cat="farm"]'); c && c.click() }); await W(300);
  if (!(await ev(() => !!document.querySelector('[data-b="gembench"]')))) errs.push('ร้าน Lv 7 ต้องมีโต๊ะช่างอัญมณี'); await shot('g1-shop');
  await ev(() => { const c = document.querySelector('[data-cat="deco"]'); c && c.click() }); await W(300);
  if (!(await ev(() => ['gemLamp', 'gemFount', 'rubyCat', 'dragonGate'].every(k => document.querySelector(`[data-b="${k}"]`))))) errs.push('ร้านต้องมีของแต่งพลอย 4 ชิ้น'); await shot('g1b-deco');
  await ev(() => __kf.nav('farm')); await W(300);
  const id = await ev(() => { const F = __kf.logic, S = __kf.S; let id = -1; for (let x = -6; x < 7 && id < 0; x++) for (let z = -6; z < 7; z++) { const r = F.place(S, 'gembench', x, z); if (r) { id = r.o.id; break } }
    for (const k of ['gemLamp']) for (let x = -6; x < 7; x++) { let r = null; for (let z = -6; z < 7; z++) { r = F.place(S, k, x, z); if (r) break } if (r) break } __kf.sync(); return id });
  if (id < 0) errs.push('วางโต๊ะไม่ได้'); if (!(await ev(() => __kf.S.objs.some(o => o.k === 'gemLamp')))) errs.push('วางโคมควอตซ์ไม่ได้'); await W(600); await shot('g2-farm');
  await ev(id => __kf.onObjTap(__kf.S.objs.find(o => o.id === id)), id); await W(300);
  await ev(() => { const b = document.querySelector('.omenu [data-ob], .omenu .ob, .omenu div'); b && b.click() }); await W(400);
  if (!/โต๊ะเจียระไน/.test(await modal())) { await ev(id => (__kf.staffAll(), __kf.gemPop(id)), id); await W(300) }
  if (!/เจียระไน/.test(await modal()) || !/ทับทิมเจียระไน/.test(await modal())) errs.push('หน้าโต๊ะต้องมีเจียระไน + ทับทิม'); await shot('g3-bench');
  /* เจียระไนทับทิม (v0.56 ไม่มีเกรด) */
  await ev(() => Object.assign(__kf.S.inv, { ruby: 4 })); await ev(id => (__kf.staffAll(), __kf.gemPop(id)), id); await W(200);
  await ev(() => __kfGo('cg_ruby')); await W(200);
  if ((await ev(() => __kf.S.inv.ruby)) !== 2) errs.push('เจียระไนต้องใช้ทับทิม 2'); await shot('g4-cut');
  await ev(id => { const o = __kf.S.objs.find(o => o.id === id); o.q.forEach(j => j.end = Date.now() - 1000); (__kf.staffAll(), __kf.gemPop(id)) }, id); await W(300);
  await ev(() => document.querySelector('#modal [data-pget]').click()); await W(300);
  if ((await ev(() => __kf.S.inv.cg_ruby)) !== 1) errs.push('เก็บแล้วต้องได้ทับทิมเจียระไน');
  /* แท็บเครื่องประดับ → แหวน */
  if (await ev(() => !!document.querySelector('#modal [data-gt]'))) errs.push('v0.68 โต๊ะเจียระไนต้องไม่มีแท็บเครื่องประดับ');
  const jid = await ev(() => { const F = __kf.logic, S = __kf.S; let id = -1; for (let x = -6; x < 7 && id < 0; x++) for (let z = -6; z < 7; z++) { const r = F.place(S, 'jewelbench', x, z); if (r) { id = r.o.id; break } } __kf.sync(); return id });
  if (jid < 0) errs.push('วางโต๊ะช่างเครื่องประดับไม่ได้'); await ev(id => (__kf.staffAll(), __kf.gemPop(id)), jid); await W(300);
  if (!/โต๊ะช่างเครื่องประดับ/.test(await modal())) errs.push('ต้องเปิดหน้าโต๊ะช่างเครื่องประดับ');
  if (await ev(() => !!document.querySelector('#modal [data-gs]')) || await ev(() => document.querySelectorAll('#modal .pcd.lock').length) !== 8 || !/Lv 11/.test(await ev(() => document.querySelector('#modal [data-plock="j_neck_quartz"]').textContent)) || await ev(() => !!document.querySelector('#modal [data-pr="j_neck_quartz"]'))) errs.push('v0.68.1 ไม่มีแท็บช่อง · Lv 10 เห็นแหวน 4 · การ์ด 🔒 8 ใบ (สร้อยควอตซ์ Lv 11)');
  if (!/แหวนทับทิม/.test(await modal()) || !/\+6%/.test(await modal())) errs.push("แท็บเครื่องประดับต้องบอกแหวนทับทิม +6%");
  await ev(() => __kfGo('j_ring_ruby')); await W(200); await shot('g5-jewel');
  await ev(id => { const o = __kf.S.objs.find(o => o.id === id); o.q.forEach(j => j.end = Date.now() - 1000); (__kf.staffAll(), __kf.gemPop(id)) }, jid); await W(300);
  await ev(() => document.querySelector('#modal [data-pget]').click()); await W(300);
  if ((await ev(() => __kf.S.inv.j_ring_ruby)) !== 1) errs.push('ต้องได้แหวนทับทิม');
  /* ใส่ให้น้อง */
  const pid = await ev(() => { const p = __kf.S.pets[0]; p.lv = Math.max(p.lv, 3); return p.id }); const a0 = await ev(() => __kf.petLogic && 0);
  await ev(pid => __kf.petInfo(pid), pid); await W(300);
  if (!(await ev(() => document.querySelectorAll('#modal .jslot').length === 3))) errs.push('หน้าน้องต้องมีช่องเครื่องประดับ 3 ช่อง'); await shot('g6-pet');
  await ev(() => document.querySelector('#modal [data-js="ring"]').click()); await W(300);
  if (!/แหวนทับทิม/.test(await modal())) errs.push('แตะช่องแหวน = รายการแหวนในคลัง'); await shot('g7-pick');
  await ev(() => document.querySelector('#modal [data-jeq]').click()); await W(300);
  if ((await ev(pid => (__kf.S.pets.find(p => p.id === pid).eq || {}).ring, pid)) !== 'j_ring_ruby') errs.push('ใส่แหวนแล้วต้องอยู่ที่น้อง');
  if (!(await ev(() => !!document.querySelector('#modal .jslot img')))) errs.push('ช่องแหวนต้องโชว์ภาพแหวน'); await shot('g8-worn');
  await ev(() => document.querySelector('#modal [data-js="neck"]').click()); await W(300);
  if (/สร้อย ·/.test(await modal())) errs.push('สร้อยยังล็อก (Lv 10) ต้องไม่เปิดหน้าเลือก');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
