// 🎒 เป้ในเบราว์เซอร์ (ผู้ออกแบบ 8 ธ.ค.): อาหารจากคลังใส่เป้ · แตะอาหารบนแถบด่วน = กิน ⚡ · แตะของอื่น = เปิดเป้
// NODE_PATH=$(npm root -g) node tools/test/bag.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfbag', T = { '.html': 'text/html', '.js': 'text/javascript' };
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
  await ev(() => { const S = __kf.S; S.food.kibble = 12; S.food.cake = 3; S.en = { v: 40, t: Date.now() }; __kf.bagLogic.addAll(S, { stone: 12, coal: 2 }); __kf.bagPop('granary') }); await W(500);
  const has = await ev(() => !!document.querySelector('#modal [data-fbag="kibble"]')); if (!has) errs.push('ยุ้งต้องแตะอาหารใส่เป้ได้');
  await ev(() => document.querySelector('#modal [data-fbag="kibble"]').click()); await W(300); await p.screenshot({ path: OUT + '/qu1.png' });
  await ev(() => document.querySelector('#modal [data-fb="5"]').click()); await W(300); await ev(() => document.getElementById('modal').classList.remove('on'));
  let i = await ev(() => __kf.S.bag.sl.findIndex(q => q && q.k === 'kibble')); if (i < 0 || i > 9) errs.push('อาหารต้องอยู่ในแถบด่วน ' + i);
  if (await vis('#qbar .qSl')) errs.push('v0.46 ในฟาร์มต้องไม่มีแถบเป้');
  /* 📦 คลังคู่กับเป้ · เท 2 ทาง (ผู้ออกแบบ 8 ธ.ค.) */
  await ev(() => { __kf.S.inv.stone = 5; __kf.S.inv.coal = 0; __kf.bagPop('bag') }); await W(400); await p.screenshot({ path: OUT + '/qu2-pack.png' });
  if (!(await ev(() => !!document.querySelector('#modal .bmini') && document.querySelectorAll('#modal .bmini [data-bm]').length === __kf.bagLogic.used(__kf.S)))) errs.push('หน้าคลังต้องมีเป้คู่กัน');
  /* หน้าคลัง ⇧ = คลัง → เป้ (เติมกองในเป้) */
  const fk = await ev(() => __kf.S.food.kibble); await ev(() => document.querySelector('#modal [data-bfill]').click()); await W(300); await p.screenshot({ path: OUT + '/qu2b-fill.png' });
  if (!(await ev(k => __kf.S.inv.stone === 0 && __kf.bagLogic.count(__kf.S, 'stone') === 17 && __kf.bagLogic.count(__kf.S, 'kibble') === 5 + k && !__kf.S.food.kibble && __kf.bagLogic.count(__kf.S, 'coal') === 2, fk))) errs.push('หน้าคลัง ⇧ เติมเป้: หิน + ขนมเม็ดจากคลังเข้าเป้');
  /* หน้าเป้ ⇩ = เป้ → คลัง (ของที่คลังมีอยู่แล้ว) */
  await ev(() => { __kf.S.inv.stone = 1; __kf.S.food.kibble = 1 });
  await ev(() => document.querySelector('#modal [data-bm="0"]').click()); await W(300); if (!/เททั้งหมด/.test(await modal()) || !(await ev(() => !!document.querySelector('#modal [data-bstack]')))) errs.push('หน้าเป้ต้องมีปุ่ม ⇩ เทเข้าคลัง');
  await ev(() => document.querySelector('#modal [data-bstack]').click()); await W(300); await p.screenshot({ path: OUT + '/qu2c-stack.png' });
  if (!(await ev(() => __kf.S.inv.stone === 18 && __kf.bagLogic.count(__kf.S, 'stone') === 0 && __kf.bagLogic.count(__kf.S, 'kibble') === 0 && __kf.bagLogic.count(__kf.S, 'coal') === 2))) errs.push('หน้าเป้ ⇩ เท: หิน + ขนม (มีในคลัง) เข้าคลัง · ถ่าน (ไม่มีในคลัง) ค้าง');
  await ev(() => document.querySelector('#modal [data-bback]').click()); await W(300); if (!(await ev(() => !!document.querySelector('#modal .bmini')))) errs.push('ปุ่มกลับต้องกลับหน้าคลัง');
  await ev(() => { document.getElementById('modal').classList.remove('on'); __kf.bagLogic.fromStore(__kf.S, 'kibble', 5); __kf.bagLogic.addAll(__kf.S, { stone: 12 }) });
  i = await ev(() => __kf.S.bag.sl.findIndex(q => q && q.k === 'kibble'));
  /* นอกฟาร์ม (ชายหาด) = แถบเป้ · v0.49 ไม่มีพลังงาน: แตะอาหาร = เปิดเป้ (ไม่กิน) */
  await ev(() => { __kf.S.boat = 1; __kf.islEnter('k1') }); await W(2500); /* v0.51 ไม่มีฉากหาดแยกแล้ว → เกาะผจญภัย */
  if (!(await vis('#qbar .qSl'))) errs.push('นอกฟาร์มต้องเห็นแถบเป้');
  await ev(i => document.querySelector(`#qbar [data-qb="${i}"]`).click(), i); await W(300);
  const n1 = await ev(i => __kf.S.bag.sl[i] && __kf.S.bag.sl[i].n, i); if (n1 !== 5 || !/เป้/.test(await modal())) errs.push('แตะอาหารบนแถบ = เปิดเป้ ไม่หัก: ' + n1); await p.screenshot({ path: OUT + '/qu2.png' });
  await ev(() => document.getElementById('modal').classList.remove('on'));
  await ev(() => { const j = __kf.S.bag.sl.findIndex(q => q && q.k === 'stone'); document.querySelector(`#qbar [data-qb="${j}"]`).click() }); await W(300); if (!/เป้/.test(await modal())) errs.push('แตะหิน = เปิดเป้'); await p.screenshot({ path: OUT + '/qu3.png' });
  /* ❄️ ห้องเย็น + 🪙 ขายจากเป้ (ผู้ออกแบบ 7 ธ.ค.) */
  await ev(() => document.getElementById('modal').classList.remove('on'));
  const cid = await ev(() => { const S = __kf.S; S.inv.f_minnow = 4; S.inv.f_crab = 2; return !S.objs.some(q => q.k === 'cold') });
  if (!cid) errs.push('v0.67 ต้องไม่มีห้องเย็นแล้ว'); else { await ev(() => __kf.beachLogic.ensure(__kf.S).fix = ['pier', 'hut']); await ev(() => __kf.wbPop('fish')); await W(400); await p.screenshot({ path: OUT + '/cold1.png' });
    if (!/ท่าน้ำ/.test(await modal()) || !(await ev(() => !!document.querySelector('#modal [data-sell="f_crab"]')))) errs.push('ท่าน้ำต้องมีปลาแตะขาย');
    await ev(() => (__kf.staffAll(), __kf.granaryPop('bag'))); await W(300); if (await ev(() => !!document.querySelector('#modal [data-sell="f_crab"]'))) errs.push('ปลาต้องไม่อยู่ในยุ้ง') }
  const c0 = await ev(() => { const S = __kf.S; __kf.bagLogic.addAll(S, { f_crab: 7 }); return S.inv.coin }); const si = await ev(() => __kf.S.bag.sl.findIndex(q => q && q.k === 'f_crab'));
  await ev(i => __kf.bagFull(i), si); await W(300); await p.screenshot({ path: OUT + '/sell1.png' });
  if (!(await ev(() => !!document.querySelector('#modal [data-bsell]')))) errs.push('เป้ต้องมีปุ่ม 🪙 ขาย');
  await ev(() => document.querySelector('#modal [data-bsell]').click()); await W(300); await ev(() => document.querySelector('#modal [data-qm="-1"]').click()); await W(150); await p.screenshot({ path: OUT + '/sell2.png' });
  await ev(() => document.querySelector('#modal [data-qgo]').click()); await W(300);
  if (!(await ev(c => __kf.bagLogic.count(__kf.S, 'f_crab') === 1 && __kf.S.inv.coin > c, c0))) errs.push('ขายจากเป้ 6 ชิ้นต้องเหลือ 1 + ได้เหรียญ');
  /* 🗂️ หมวดในเป้ (ผู้ออกแบบ 7 ธ.ค.) */
  await ev(() => { const S = __kf.S; __kf.bagLogic.addAll(S, { wood: 5, carrot: 3, copper: 2 }); __kf.bagFull(-1) }); await W(300);
  const nAll = await ev(() => document.querySelectorAll('#modal [data-bs]').length);
  await ev(() => document.querySelector('#modal [data-bc="crop"]').click()); await W(300); await p.screenshot({ path: OUT + '/cat1.png' });
  if (!(await ev(() => [...document.querySelectorAll('#modal [data-bs]')].every(e => /🥕|carrot|img/.test(e.innerHTML)) && document.querySelectorAll('#modal [data-bs]').length === __kf.bagLogic.catN(__kf.S, 'crop')))) errs.push('กดหมวดผักต้องโชว์เฉพาะผัก');
  await ev(() => document.querySelector('#modal [data-bc="all"]').click()); await W(200); if ((await ev(() => document.querySelectorAll('#modal [data-bs]').length)) !== nAll) errs.push('กดทั้งหมดต้องโชว์ครบทุกช่อง');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
