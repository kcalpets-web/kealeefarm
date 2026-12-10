// 🐾 งานน้องในเบราว์เซอร์ (v0.49): 🪵 โรงผลิตไม้ ร้าน/วาง/ส่งน้อง/เก็บ/อัป/เรียกกลับ · ⛏️ เหมือง ล็อก Lv 6 + ส่งน้อง
// NODE_PATH=$(npm root -g) node tools/test/job.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfjob', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const tapAt = async (fn, a) => { const [x, y] = await ev(fn, a); await p.mouse.click(x, y) };

  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(800);
  const close = () => ev(() => document.getElementById('modal').classList.remove('on'));
  /* น้องเพิ่ม 3 ตัว (ไม่อยู่ในทีม) */
  const pids = await ev(() => { const S = __kf.S; Object.assign(S.inv, { wood: 999, stone: 999, coin: 99999, coal: 99 }); const out = [];
    for (const sp of [0, 1, 2]) { const p = { id: ++S.seq, sp, lv: 5, exp: 0, b: 0, st: 0 }; S.pets.push(p); out.push(p.id) } return out });
  /* 🪵 ร้าน: โรงผลิตไม้ (สร้างได้ 1 หลังที่ Lv 1) */
  await ev(() => __kf.nav('build')); await W(400); await ev(() => { const c = document.querySelector('[data-cat="deco"]'); c && c.click() }); await W(300);
  if (await ev(() => !!document.querySelector('[data-b="mill"]'))) errs.push('v0.70 ร้านต้องไม่มีโรงผลิตไม้'); await shot('j1-shop'); await close(); await ev(() => __kf.nav('farm')); await W(300);
  const id = await ev(() => { const F = __kf.logic, S = __kf.S, o = S.objs.find(o => o.k === 'mill'), r = F.clearWild(S, o.id); __kf.sync(); return r.o ? o.id : -1 /* v0.70 ถาง */ });
  if (id < 0) errs.push('วางโรงผลิตไม้ไม่ได้');
  if (await ev(() => { const F = __kf.logic, S = __kf.S, at = F.nearFree(S, 'mill', 2, 3, 0); return !!F.place(S, 'mill', at[0], at[1], 0) })) errs.push('v0.70 สร้างโรงไม้เพิ่มไม่ได้');
  /* แตะโรงผลิตไม้ → ไอคอน → หน้างาน */
  await ev(id => __kf.onObjTap(__kf.S.objs.find(o => o.id === id)), id); await W(300);
  await ev(() => { const b = document.querySelector('.omenu [data-ob="0"]'); b && b.click() }); await W(400);
  if (!/โรงผลิตไม้/.test(await modal())) { await ev(id => __kf.wbPop(id), id); await W(300) }
  if (!/เริ่มตัดไม้/.test(await modal()) || await ev(() => !!document.querySelector('#modal [data-pn]'))) errs.push('v0.55 โรงไม้ = ปุ่มเริ่ม ไม่มีแถบจำนวน'); await shot('j2-mill');
  /* เปลี่ยนน้อง → เลือก */
  await ev(() => document.querySelector('#modal [data-pswap]').click()); await W(300); await shot('j3-pick');
  if (await ev(t => !!document.querySelector(`#modal [data-jp="${t}"]`), await ev(() => __kf.S.team[0]))) errs.push('น้องในทีมต้องไม่อยู่ในรายการ');
  await ev(i => document.querySelector(`#modal [data-jp="${i}"]`).click(), pids[0]); await W(300);
  if (!(await ev(i => __kf.S.jobs['mill:' + i] && __kf.S.jobs['mill:' + i].pets.length === 1, id))) errs.push('ส่งน้องแล้วต้องทำงาน 1 ตัว');
  /* ♾️ เริ่ม = ทำไปเรื่อยๆ ค้างได้ 100 → เร่งเวลา → เก็บ → ทำต่อ */
  await ev(id => __kf.wbPop(id), id); await W(300);
  if ((await ev(id => { window.__kfGo('w_wood', 30); const o = __kf.S.objs.find(q => q.id === id); return o.q[0] && o.q[0].n }, id)) !== 100) errs.push('เริ่มตัดไม้ = ค้างได้ 100'); await shot('j4-run');
  const w0 = await ev(() => __kf.S.inv.wood); await ev(id => __kf.craftLogic.collect(__kf.S, id, Date.now() + 5 * 3600e3), id);
  if ((await ev(() => __kf.S.inv.wood)) !== w0 + 100 || !(await ev(id => __kf.S.objs.find(q => q.id === id).q.length === 1, id))) errs.push('ครบเวลา = เก็บไม้ 100 · ยังทำต่อ');
  /* อัปขั้น 2 */
  await ev(id => __kf.wbPop(id), id); await W(300);
  if (!(await ev(() => !!document.querySelector('#modal .phead [data-pup]') && !!document.querySelector('#modal .phead [data-sfeed]')))) errs.push('หน้าโรงไม้ต้องหน้าตาแบบที่ผลิต (ขั้น · วงน้อง · ให้อาหาร)');
  await ev(() => { __kf.S.inv.coin = 9999; __kf.S.inv.wood = 999; __kf.S.inv.stone = 999; document.querySelector('#modal [data-pup]').click() }); await W(300); await ev(() => document.querySelector('#modal [data-ju]').click()); await W(300);
  if ((await ev(id => [__kf.jobLogic.slots(__kf.S, 'mill:' + id), __kf.jobLogic.lvOf(__kf.S, 'mill:' + id), __kf.jobLogic.L(__kf.S, 'mill:' + id).sp].join(), id)) !== '1,1,1.25') errs.push('อัปขั้น 2 = น้อง 1 ตัว · เร็ว ×1.25'); await shot('j5-up');
  /* เรียกน้องกลับ */
  await ev(([id, i]) => __kf.jobLogic.unassign(__kf.S, 'mill:' + id, i), [id, pids[0]]);
  if (await ev(i => __kf.petLogic.away(__kf.S, i), pids[0])) errs.push('เรียกกลับแล้วน้องต้องว่าง'); await close();
  /* ⛏️ เหมือง: Lv ต่ำ = ล็อก · Lv 6 = หน้างาน */
  await ev(() => { __kf.S.lv = 1; __kf.onLand('mine') }); await W(300); if (/เหมือง/.test(await modal()) && await ev(() => document.getElementById('modal').classList.contains('on'))) errs.push('Lv 1 เหมืองต้องล็อก');
  await ev(() => { __kf.S.lv = 6; __kf.sync(); __kf.onLand('mine'); document.querySelector('.omenu .gatebtn').click() }); await W(400); if (!/เหมือง/.test(await modal()) || !(await ev(() => !!document.querySelector('#modal [data-pswap]')))) errs.push('Lv 6 เปิดหน้าเหมือง');
  await ev(i => { document.querySelector('#modal [data-pswap]').click(); document.querySelector(`#modal [data-jp="${i}"]`).click() }, pids[1]); await W(300);
  /* v0.53 เหมือง = ที่ผลิต: สั่ง → เสร็จ → เก็บ */
  await ev(() => __kf.wbPop('mine')); await W(300); if ((await ev(() => { window.__kfGo('m_dig', 30); return __kf.S.land.mine.q[0] && __kf.S.land.mine.q[0].n })) !== 100) errs.push('เริ่มขุด = ค้างได้ 100'); await shot('j6-mine');
  { const n0 = await ev(() => Object.values(__kf.S.inv).reduce((a, b) => a + b, 0)); await ev(() => { const j = __kf.S.land.mine.q[0]; j.end = Date.now() - 1; j.st = j.end - 1e3; __kf.wbPop('mine') }); await W(300); await ev(() => document.querySelector('#modal [data-pget]').click()); await W(300);
    if (!((await ev(() => Object.values(__kf.S.inv).reduce((a, b) => a + b, 0))) >= n0 + 100) || (await ev(() => __kf.S.land.mine.q.length !== 1))) errs.push('เก็บของจากเหมือง · ยังขุดต่อ') }
  /* 🍲 พลังงานน้อง: เร่งจนหมด → 😫 หยุดทำงาน → ให้อาหาร → ทำต่อ */
  await ev(i => { const p = __kf.S.pets.find(q => q.id === i); p.en = 0; __kf.S.food = { kibble: 200 }; for (const k of Object.keys(__kf.S.inv)) if (/^(carrot|wheat|cabbage|pumpkin|morning|tomato|corn|melon|sunflower|eggplant|blueberry|grape)/.test(k)) delete __kf.S.inv[k]; __kf.wbPop('mine') }, pids[1]); await W(300);
  if (!/เหนื่อย/.test(await modal())) errs.push('น้องพลังงาน 0 ต้องขึ้นเหนื่อย');
  if (await ev(() => __kf.jobLogic.speed(__kf.S, 'mine')) > 0) errs.push('น้องเหนื่อยต้องหยุดผลิต'); await shot('j7-tired');
  await ev(() => document.querySelector('#modal [data-sfeed]').click()); await W(300);
  if (!/ให้อาหารน้อง/.test(await modal())) errs.push('ปุ่มให้อาหารต้องเปิดหน้าให้อาหาร');
  await ev(() => document.querySelector('#modal [data-cm="max"]').click()); await W(200); await shot('j8-feed');
  const f0 = await ev(() => Object.values(__kf.S.food).reduce((a, b) => a + b, 0));
  await ev(() => document.querySelector('#modal [data-go]').click()); await W(300);
  const en1 = await ev(i => __kf.S.pets.find(q => q.id === i).en, pids[1]), f1 = await ev(() => Object.values(__kf.S.food).reduce((a, b) => a + b, 0));
  if (!(en1 > 0) || Math.min(100, (f0 - f1) * 2) !== Math.round(en1)) errs.push(`ขนมเม็ด ⚡2: พลังงานต้องขึ้น 2 ต่อชิ้น (en ${en1} ใช้ ${f0 - f1})`);
  if (!(await ev(() => __kf.jobLogic.speed(__kf.S, 'mine')) > 0)) errs.push('ให้อาหารแล้วต้องผลิตต่อ'); await shot('j9-fed');
  await ev(() => document.querySelector('#modal [data-wfb]').click()); await W(300); if (!/เหมือง/.test(await modal())) errs.push('กลับจากให้อาหาร → หน้าเหมือง');
  /* 🏭 ที่ผลิต: ปุ่ม จัดน้อง + ให้อาหาร คู่กัน */
  await ev(() => { const o = __kf.S.objs.find(o => o.k === 'shed'); delete o.wild; /* v0.70 ถาง */ __kf.staffAll(); __kf.wbPop(o.id) }); await W(300); await shot('j10-shed');
  if (!(await ev(() => !!document.querySelector('#modal .phead [data-pswap]') && !!document.querySelector('#modal .phead [data-sfeed]')))) errs.push('โรงงานต้องมีวงน้อง ⟳ + ให้อาหาร');
  await ev(() => document.querySelector('#modal [data-sfeed]').click()); await W(300); if (!/ให้อาหารน้อง/.test(await modal())) errs.push('โรงงาน → หน้าให้อาหาร');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
