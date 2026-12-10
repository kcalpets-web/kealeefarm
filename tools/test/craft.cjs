// โต๊ะช่างในเบราว์เซอร์ (ผู้ออกแบบ 4 ธ.ค.): คราฟไม้แผ่น · ทำขนมเม็ด · คิว · เก็บ
// NODE_PATH=$(npm root -g) node tools/test/craft.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfcr', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText);
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); /* ปิดคนงานอัตโนมัติ (ทดสอบแบบสั่งเอง) */ await p.waitForTimeout(600);
  // 1) ร้าน → ไข่สุ่ม
  await ev(() => { const S = __kf.S, L = __kf.logic; S.lv = 4; Object.assign(S.inv, { coin: 999, wood: 40, stone: 30, fiber: 9, carrot: 4, wheat: 4 }); S.debris.splice(0);
    window.__wb = S.objs.find(o => o.k === 'shed').id; delete S.objs.find(o => o.k === 'shed').wild; /* v0.70 ถาง */ __kf.view.sync() }); /* 🏭 โรงงานและคลังฟรีตอนเริ่ม (แทนโต๊ะช่าง) */
  const id = await ev(() => window.__wb); await ev(id => (__kf.staffAll(), __kf.wbPop(id)), id); await p.waitForTimeout(300); await shot('c1-wb');
  if (!(await ev(() => !!document.querySelector('#modal .phead [data-pswap]') && !!document.querySelector('#modal .phead [data-sfeed]') && document.querySelectorAll('#modal .pcd').length >= 3 && !!document.querySelector('#modal [data-pn]')))) errs.push('หน้าที่ผลิตแบบร่าง: วงน้อง ⟳ · ให้อาหาร · การ์ด · แถบเลื่อน');
  if (await ev(() => !!document.querySelector('#modal [data-pr="kibble"]'))) errs.push('โรงงานต้องไม่มีอาหาร');
  await ev(() => document.querySelector('#modal [data-pr="plank"]').click()); await p.waitForTimeout(150); await ev(() => document.querySelector('#modal [data-pm="1"]').click()); await p.waitForTimeout(150); await shot('c1b-pick');
  if (!/×2/.test(await ev(() => document.querySelector('#modal [data-pnv]').innerText))) errs.push('กด ＋ = ×2');
  await ev(() => document.querySelector('#modal [data-pgo]').click()); await p.waitForTimeout(300);
  await ev(() => __kfGo('rope')); await p.waitForTimeout(1300); await shot('c2-queue');
  if (!(await ev(id => { const o = __kf.S.objs.find(o => o.id === id); return o.q.length === 1 && o.q[0].n === 2 && __kf.S.inv.wood === 40 - 6 && __kf.S.inv.fiber === 9 }, id))) errs.push('ทำทีละงาน: ไม้แผ่น ×2 · เชือกยังไม่ได้เริ่ม');
  if (!(await ev(() => !!document.querySelector('#modal .prun') && !!document.querySelector('#modal [data-pbusy]')))) errs.push('กำลังทำ = แถบเวลา + ปุ่มรอ');
  /* ⏱ ป้ายนับถอยหลังเหนือโรงงานในฟาร์ม (ผู้ออกแบบ 6 ธ.ค.) */ await ev(() => document.getElementById('modal').classList.remove('on')); await ev(id => { const o = __kf.S.objs.find(o => o.id === id), c = __kf.view.nodePos(o); __kf.view.teleport(c[0], c[1] + 3.5) }, id); await p.waitForTimeout(1200);
  { const t = await ev(() => { const e = document.querySelector('.pbub'); return e ? [e.style.getPropertyValue('--p'), !document.querySelector('.tmr'), !e.querySelector('em')] : null }); if (!t || !t[0] || !t[1] || !t[2]) errs.push('เหนือโรงงานต้องเป็นไอคอนกลม + วงหมุน (ไม่มีเวลา · ยังไม่มีเลข): ' + JSON.stringify(t)); await shot('c2b-timer');
    /* 📦 ผู้ออกแบบ 8 ธ.ค.: ไอคอนกลม + ตัวเลขผลิตได้แล้ว (ทีละชุด) · แตะ = เก็บทั้งฟาร์ม */
    await ev(id => { const o = __kf.S.objs.find(o => o.id === id), j = o.q[0]; j.end = Date.now() + 120e3 / (j.sp || 1) / 2 }, id); await p.waitForTimeout(400);
    { const b = await ev(() => { const e = document.querySelector('.pbub em'); return e ? e.innerText : '' }); if (b !== '1') errs.push('ผลิตเสร็จ 1 ชุด = ไอคอนกลมเลข 1: ' + b) } await shot('c2c-bubble');
    await ev(() => document.querySelector('.pbub').click()); await p.waitForTimeout(300);
    if (!(await ev(id => __kf.S.inv.plank === 1 && __kf.S.objs.find(o => o.id === id).q[0].n === 1, id))) errs.push('แตะไอคอน = เก็บชุดที่เสร็จ (ไม้แผ่น 1 · เหลือ 1 ชุด)');
    await p.click('.pbub'); await p.waitForTimeout(300); if (!/โรงงาน/.test(await modal())) errs.push('แตะป้ายต้องเปิดโรงงาน') }
  await ev(id => { const o = __kf.S.objs.find(o => o.id === id); o.q.forEach(j => j.end -= 3600e3) }, id); await p.waitForTimeout(1200); await shot('c3-done');
  await ev(() => document.querySelector('#modal [data-pget]').click()); await p.waitForTimeout(300); await shot('c4-got');
  if (!(await ev(() => __kf.S.inv.plank === 2))) errs.push('เก็บของไม่ได้ (ไม้แผ่น 2)');
  if (await ev(() => !!document.querySelector('#modal [data-wt]'))) errs.push('โรงงานต้องไม่มีแท็บวัตถุดิบในคลังแล้ว');
  await ev(() => { const S = __kf.S, L = __kf.logic; S.lv = 7; Object.assign(S.inv, { coin: 2000, plank: 30, brick: 20, rope: 20 }); const f = __kf.view.farmerTile();
    for (const k of ['windmill', 'gazebo', 'well']) { let at = null; for (let d = 2; d < 9 && !at; d++) for (let x = -d; x <= d && !at; x++) for (const z of [-d, d]) if (!at && L.canPlace(S, k, f[0] + x, f[1] + z, 0)) at = [f[0] + x, f[1] + z]; L.place(S, k, at[0], at[1], 0, 'mat') }
    __kf.view.sync(); document.getElementById('modal').classList.remove('on') }); await p.waitForTimeout(800); await shot('c5-farm-new');
  await ev(() => __kf.nav('build')); await p.click('[data-cat="deco"]'); await p.waitForTimeout(400); await shot('c6-shop-deco');
  if (!(await ev(() => ['กังหันลม', 'ศาลาพักผ่อน', 'บ่อบาดาล'].every(n => document.getElementById('buildBar').innerText.includes(n))))) errs.push('ร้านตกแต่งไม่มีของใหม่');
  if (await ev(() => /🪵|🧱/.test([...document.querySelectorAll('#buildBar [data-b] small')].map(e => e.innerText).join('')))) errs.push('ร้านตกแต่งต้องเป็นเหรียญล้วน');
  /* 🎒 คลัง → 🔨 สร้าง (ผู้ออกแบบ 6 ธ.ค.): วัตถุดิบล้วน ไม่ใช้เหรียญ → วางในฟาร์ม */
  await ev(() => __kf.nav('farm')); await ev(() => { Object.assign(__kf.S.inv, { coin: 50, plank: 8, brick: 6, rope: 4 }); __kf.bagPop('make') }); await p.waitForTimeout(400); await shot('c7-bag-make');
  if (!/กังหันลม/.test(await modal())) errs.push('🔨 สร้าง ต้องมีกังหันลม');
  await ev(() => document.querySelector('#modal [data-mk="windmill"]').click()); await p.waitForTimeout(500); await shot('c8-make-ghost');
  { const n = await ev(() => __kf.S.objs.filter(o => o.k === 'windmill').length); await ev(() => { const g = __kf.view.ghost; const f = __kf.view.farmerTile(); for (let d = 2; d < 9; d++) for (let x = -d; x <= d; x++) for (const z of [-d, d]) if (__kf.logic.canPlace(__kf.S, 'windmill', f[0] + x, f[1] + z, 0)) { __kf.view.ghostTo(f[0] + x, f[1] + z); return } }); await p.waitForTimeout(200);
    await p.click('#ghostBar [data-g="ok"]'); await p.waitForTimeout(400);
    if (!(await ev(n => __kf.S.objs.filter(o => o.k === 'windmill').length === n + 1 && __kf.S.inv.coin === 50 && __kf.S.inv.plank === 0, n))) errs.push('สร้างจากคลังต้องใช้แค่วัตถุดิบ ไม่หักเหรียญ'); await shot('c9-made') }
  await b.close(); if (errs.length) { console.log('❌'); errs.forEach(e => console.log(' -', e)); process.exit(1) } console.log('✅ ผ่าน');
})();
