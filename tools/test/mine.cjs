// ⛏️ เหมืองในเบราว์เซอร์ (ผู้ออกแบบ 8 ธ.ค.): ล็อก Lv 6 · ลิฟต์ · แตะหิน = เดินไปขุด · ⚡ หมด · บันได = ลงชั้น · ลิฟต์ชั้น 5 · มอนสเตอร์ = สู้ · กลับฟาร์ม
// NODE_PATH=$(npm root -g) node tools/test/mine.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfmi', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const clickAt = async fn => { const [x, y] = await ev(fn); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  /* ล็อกก่อน Lv 6 */
  await ev(() => __kf.nav('farm')); if (!(await ev(() => document.querySelector('#nav [data-tab="mine"]').classList.contains('lk')))) errs.push('Lv 1 ปุ่มเหมืองต้องล็อก');
  await ev(() => document.querySelector('#nav [data-tab="mine"]').click()); await W(300); if (await ev(() => document.getElementById('mineHud').classList.contains('on'))) errs.push('Lv 1 ต้องเข้าเหมืองไม่ได้');
  /* Lv 6 → ลิฟต์ → ชั้น 1 */
  await ev(() => { __kf.S.lv = 6; __kf.nav('farm') }); await ev(() => document.querySelector('#nav [data-tab="mine"]').click()); await W(300); await shot('m1-elev');
  if (!/ลิฟต์เหมือง/.test(await modal())) errs.push('เข้าเหมืองครั้งแรกต้องเปิดลิฟต์');
  await ev(() => document.querySelector('#modal [data-ef="1"]').click()); await W(1500); await shot('m2-floor1');
  if (!(await vis('#mineHud .mFl')) || !/ชั้น 1/.test(await ev(() => document.querySelector('#mineHud .mFl').innerText))) errs.push('ต้องเห็นแถบเหมือง ชั้น 1');
  /* แตะหินใกล้ทางเข้า → เดินไปขุด */
  const i0 = await ev(() => { const M = __kf.mineLogic, S = __kf.S, L = M.floor(S); let best = -1, bd = 1e9; for (let i = 0; i < L.cells.length; i++) if (M.rock(S, i) && i !== L.lad) { const [x, z] = M.xy(i), d = Math.abs(x - 4) + Math.abs(z - 10); if (d < bd) { bd = d; best = i } } return best });
  await clickAt(new Function(`const [x, y] = __kf.mv.cellScreen(${i0}), o = document.getElementById('ov').getBoundingClientRect(); return [x + o.left, y + o.top - 8]`)); await W(300);
  for (let i = 0; i < 20 && !(await ev(() => __kf.mv.digging)); i++) await W(200); await shot('m3-dig');
  if (!(await ev(() => __kf.mv.digging))) errs.push('แตะหินต้องเดินไปขุด');
  for (let i = 0; i < 30 && await ev(i => !!__kf.mineLogic.rock(__kf.S, i), i0); i++) await W(200);
  if ((await ev(() => (__kf.S.stat || {}).dig)) !== 1 || (await ev(() => __kf.energy.val(__kf.S))) > 99) errs.push('ขุดเสร็จต้องนับ 1 ก้อน และใช้ ⚡');
  /* ⚡ หมด */
  await ev(() => { __kf.S.en = { v: 0, t: Date.now() } }); const i1 = await ev(() => { const M = __kf.mineLogic, S = __kf.S; for (let i = 0; i < 99; i++) if (M.rock(S, i)) { const [x, z] = M.xy(i); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => M.walk(S, x + a, z + b))) return i } return -1 });
  await ev(i => __kf.mv.tapRock(i), i1); for (let i = 0; i < 25 && !(await ev(() => document.getElementById('modal').classList.contains('on'))); i++) await W(200);
  if (!/พลังงาน/.test(await modal()) || await ev(() => __kf.mv.digging)) errs.push('⚡ หมด ต้องไม่ขุดและเด้งป๊อปอัปพลังงาน'); await shot('m4-noen');
  await ev(() => { document.getElementById('modal').classList.remove('on'); __kf.S.en = { v: 100, t: Date.now() } });
  /* เปิดบันได (ขุดทุกก้อนด้วยตรรกะ) → แตะบันได → ชั้น 2 */
  await ev(() => { const M = __kf.mineLogic, S = __kf.S, L = M.floor(S); for (let i = 0; i < L.cells.length; i++) if (M.rock(S, i) && i !== -1) S.mine.cur.dug.push(i); __kf.mv.rebuild() }); await W(600); await shot('m5-ladder');
  if (!/เจอบันได/.test(await ev(() => document.querySelector('#mineHud .mLad').innerText))) errs.push('เปิดบันไดแล้วแถบต้องบอก');
  const lad = await ev(() => __kf.mineLogic.floor(__kf.S).lad);
  await clickAt(new Function(`const [x, y] = __kf.mv.cellScreen(${lad}), o = document.getElementById('ov').getBoundingClientRect(); return [x + o.left, y + o.top]`));
  for (let i = 0; i < 40 && (await ev(() => __kf.mineLogic.cur(__kf.S).f)) === 1; i++) await W(200); await W(500); await shot('m6-floor2');
  if ((await ev(() => __kf.mineLogic.cur(__kf.S).f)) !== 2) errs.push('แตะบันไดต้องลงชั้น 2 ' + JSON.stringify(await ev(l => ({ lad: __kf.mineLogic.xy(l), here: __kf.mv.here, busy: __kf.mv.busy, scr: __kf.mv.cellScreen(l), open: __kf.mineLogic.ladderOpen(__kf.S), modal: document.getElementById('modal').classList.contains('on') }), lad)));
  /* ลิฟต์ชั้น 5 */
  await ev(() => { __kf.S.mine.deep = 5; __kf.S.mine.best = 5 }); await ev(() => document.querySelector('#mineHud [data-mh="elev"]').click()); await W(300);
  if (!(await ev(() => !!document.querySelector('#modal [data-ef="5"]')))) errs.push('ลิฟต์ต้องมีชั้น 5');
  await ev(() => document.querySelector('#modal [data-ef="5"]').click()); await W(1200); await shot('m7-floor5');
  if ((await ev(() => __kf.mineLogic.cur(__kf.S).f)) !== 5) errs.push('ลิฟต์ต้องพาไปชั้น 5');
  /* มอนสเตอร์ → สู้ → ชนะ (ออโต้) → กลับเหมือง */
  await ev(() => { const M = __kf.mineLogic, S = __kf.S; for (let sd = 1; sd < 400; sd++) if (M.layout(5, sd).mobs.length) { S.mine.cur = { f: 5, seed: sd, dug: [], dead: [] }; break } __kf.mv.rebuild() }); await W(2600);
  await ev(() => { const M = __kf.mineLogic, m = M.mobs(__kf.S)[0], [x, z] = M.xy(m.at); __kf.S.mine.cur.dug.push(...[[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]].filter(([a, b]) => a >= 0 && a < 9 && b >= 0 && b < 11).map(([a, b]) => b * 9 + a)); __kf.S.pets.forEach(q => q.lv = 15); __kf.mv.rebuild(); __kf.mv.pause(0); __kf.mv.tp(x, z) });
  for (let i = 0; i < 30 && !(await ev(() => !!__kf.bat)); i++) await W(200);
  if (!(await ev(() => !!__kf.bat && __kf.bctx.mine))) errs.push('ชนมอนสเตอร์ต้องเข้าสู้'); else { await W(800); await shot('m8-battle');
    await ev(() => { if (!__kf.bauto) document.querySelector('[data-bt="auto"]').click() }); for (let i = 0; i < 200 && await ev(() => !!__kf.bat); i++) await W(400); await W(600);
    if (!(await ev(() => document.getElementById('mineHud').classList.contains('on') && __kf.mineLogic.mobs(__kf.S).length < __kf.mineLogic.floor(__kf.S).mobs.length))) errs.push('ชนะแล้วต้องกลับเหมือง · มอนสเตอร์หายไป'); await shot('m9-after') }
  /* กลับฟาร์ม */
  await ev(() => { document.getElementById('modal').classList.remove('on'); const b = document.querySelector('#mineHud [data-mh="home"]'); if (b && document.getElementById('mineHud').classList.contains('on')) b.click() }); await W(500);
  if (await vis('#mineHud .mFl') || (await ev(() => document.getElementById('nav').style.display)) !== '') errs.push('กลับฟาร์มแล้วต้องเห็นเมนูฟาร์ม');
  if (await ev(() => !!__kf.mineLogic.cur(__kf.S))) errs.push('ออกจากเหมืองแล้วชั้นต้องหาย (เริ่มใหม่ที่ลิฟต์)');
  if (!(await ev(() => __kf.bagLogic.used(__kf.S) > 0)) || (await vis('#qbar .qSl'))) errs.push('v0.46 กลับฟาร์ม: ของยังอยู่ในเป้ · แถบเป้ซ่อนในฟาร์ม'); await shot('m10-farm-bag');
  await ev(() => __kf.bagPop()); await W(300); await shot('m11-bag');
  if (!(await ev(() => !!document.querySelector('#modal .bmini [data-bfill]')))) errs.push('v0.46 หน้าคลังต้องมีเป้คู่กัน + ปุ่มเติม');
  await ev(() => document.querySelector('#modal .bmini [data-bm="0"]').click()); await W(300);
  const st0 = await ev(() => __kf.S.inv.stone || 0); await ev(() => document.querySelector('#modal [data-bdump]').click()); await W(300);
  if (!((await ev(() => __kf.S.inv.stone || 0)) > st0)) errs.push('เทเข้าคลังแล้วหินต้องเข้าคลัง');
  await ev(() => document.getElementById('modal').classList.remove('on'));
  await ev(() => document.querySelector('#nav [data-tab="mine"]').click()); await W(500); if (!/ลิฟต์เหมือง/.test(await modal())) errs.push('เข้าใหม่ต้องเลือกชั้นที่ลิฟต์');
  await ev(() => document.querySelector('#modal [data-ef="5"]').click()); await W(1200); if (!(await ev(() => document.getElementById('mineHud').classList.contains('on') && __kf.mineLogic.cur(__kf.S).f === 5 && __kf.mineLogic.cur(__kf.S).dug.length === 0))) errs.push('ลงลิฟต์ชั้น 5 ได้เลย หินสุ่มใหม่'); await shot('m12-back5');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
