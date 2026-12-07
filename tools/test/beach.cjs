// 🏖️ ชายหาดในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.): เข้า · แตะเรือ = ไอคอน · ซ่อมท่าน้ำ · ยืนริมน้ำ = 🎣 · ตกปลา → ป๊อปอัป · ซ่อมกระท่อม · ซื้อเหยื่อ · อัปเบ็ด · กลับฟาร์ม
// NODE_PATH=$(npm root -g) node tools/test/beach.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfbe', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  /* เข้าหาดจากเมนู */
  await ev(() => document.querySelector('#nav [data-tab="beach"]').click()); await W(900); await shot('b1-enter');
  if (!(await ev(() => __kf.bch && __kf.bch.cine))) errs.push('เข้าครั้งแรกต้องมีคัตซีนชี้ท่าน้ำ');
  await W(3600); await shot('b2-beach');
  if (!(await vis('#beachHud'))) errs.push('ต้องเห็นแถบชายหาด');
  /* แตะเรือจริงบนจอ → เดินไป → ไอคอนผจญภัย */
  await ev(() => __kf.bch.tp(3, -2.6)); await W(800);
  const bp = await ev(() => { const [x, y] = __kf.bch.targetScreen('boat'), o = document.getElementById('ov').getBoundingClientRect(); return [x + o.left, y + o.top + 30] });
  await p.mouse.click(bp[0], bp[1]); await W(300); if (!(await ev(() => __kf.bch.busy))) errs.push('แตะเรือต้องเดินไปหาเรือ');
  for (let i = 0; i < 40 && !(await ev(() => !!document.querySelector('.omenu'))); i++) await W(250);
  const om = await ev(() => [...document.querySelectorAll('.omenu .gatebtn')].map(e => e.innerText.replace(/\s+/g, ' ')).join('|')); await shot('b3-boat-menu');
  if (!/ผจญภัย/.test(om) || !/แผนที่โลก/.test(om)) errs.push('เมนูเรือต้องมี ผจญภัย + แผนที่โลก: ' + om);
  await ev(() => document.querySelector('.omenu') && document.querySelector('.omenu').remove());
  /* ยังไม่ซ่อม = ตกปลาไม่ได้ */
  await ev(() => __kf.bch.tp(1.2, -3.6)); await W(400); if (await vis('.bFish')) errs.push('ยังไม่ซ่อมท่าน้ำ ต้องไม่มีปุ่ม 🎣');
  /* ซ่อมท่าน้ำ */
  await ev(() => { const S = __kf.S; Object.assign(S.inv, { wood: 100, fiber: 60, plank: 10, coin: 5000, rope: 10 }); __kf.beachTarget('pier') }); await W(300);
  await ev(() => document.querySelector('.omenu .gatebtn').click()); await W(300); await shot('b4-fix-pop');
  if (!/ซ่อมท่าน้ำ/.test(await modal())) errs.push('ต้องเปิดป๊อปอัปซ่อมท่าน้ำ');
  await ev(() => document.querySelector('#modal [data-bfix]').click()); await W(1500); await shot('b5-fixing'); await W(4000);
  if (!(await ev(() => __kf.beachLogic.isFixed(__kf.S, 'pier')))) errs.push('ซ่อมท่าน้ำไม่สำเร็จ');
  /* ยืนริมน้ำ = 🎣 · แตะ → รอ → ได้ปลา */
  await ev(() => __kf.bch.tp(1.2, -3.6)); await W(500); await shot('b6-fish-btn');
  if (!(await vis('.bFish'))) errs.push('ยืนริมน้ำต้องมีปุ่ม 🎣');
  await ev(() => document.querySelector('.bFish').click()); await W(2500); await shot('b7-fishing');
  if (!(await ev(() => __kf.bch.fishing))) errs.push('แตะ 🎣 ต้องเริ่มตกปลา');
  for (let i = 0; i < 60 && !(await ev(() => document.getElementById('modal').classList.contains('on'))); i++) await W(250);
  await shot('b8-catch'); if (!/ได้ปลา|ของแปลก/.test(await modal())) errs.push('ตกปลาเสร็จต้องเด้งป๊อปอัปปลา');
  if ((await ev(() => __kf.S.stat.fish)) !== 1) errs.push('ต้องนับปลา 1 ตัว');
  if (!(await ev(() => __kf.S.bag.sl.some(q => q && q.k.startsWith('f_'))))) errs.push('ปลาต้องเข้า 🎒 เป้'); await shot('b8b-qbar-fish');
  /* 🎒 เป้เต็ม = ตกไม่ได้ (v0.45) */
  { const keep = await ev(() => JSON.stringify(__kf.S.bag.sl)); await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
    await ev(() => { const b = __kf.S.bag; for (let i = 0; i < b.n; i++) b.sl[i] = { k: 'wood', n: 999 } }); const f0 = await ev(() => __kf.S.stat.fish);
    await ev(() => __kf.beachFish()); await W(400); if (await ev(() => __kf.bch.fishing)) errs.push('เป้เต็มต้องตกไม่ได้'); await shot('b8c-bag-full');
    if (!/เป้/.test(await modal())) errs.push('เป้เต็มต้องเปิดหน้าเป้'); await ev(k => { __kf.S.bag.sl = JSON.parse(k) }, keep); if ((await ev(() => __kf.S.stat.fish)) !== f0) errs.push('เป้เต็มไม่ควรได้ปลา') }
  await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  /* ปลายท่า */
  await ev(() => __kf.bch.tp(3, -9.3)); await W(500); if ((await ev(() => __kf.bch.spot())) !== 'pier') errs.push('ปลายท่าต้องเป็นจุดตก pier'); await shot('b9-pier-end');
  /* ซ่อมกระท่อม → ร้านเหยื่อ + อัปเบ็ด */
  await ev(() => __kf.bfixPop('hut')); await W(200); await ev(() => document.querySelector('#modal [data-bfix]').click()); await W(5500);
  if (!(await ev(() => __kf.beachLogic.isFixed(__kf.S, 'hut')))) errs.push('ซ่อมกระท่อมไม่สำเร็จ'); await ev(() => __kf.bch.tp(-2.6, 3.4)); await W(700); await shot('b10-hut');
  await ev(() => __kf.beachTarget('hut')); await W(200); const hm = await ev(() => document.querySelector('.omenu').innerText); if (!/เหยื่อ/.test(hm) || !/อัปเบ็ด/.test(hm)) errs.push('กระท่อมที่ซ่อมแล้วต้องมี เหยื่อ + อัปเบ็ด');
  await ev(() => document.querySelector('.omenu .gatebtn').click()); await W(200); await ev(() => document.querySelector('#modal [data-bb="worm:1"]').click()); await W(200); await shot('b11-bait');
  if ((await ev(() => __kf.S.beach.bait.worm)) !== 5) errs.push('ซื้อเหยื่อ 1 แพ็กต้องได้ 5');
  await ev(() => { document.querySelector('#modal [data-x]').click(); __kf.rodPop() }); await W(200); await ev(() => document.querySelector('#modal [data-rup]').click()); await W(200); await shot('b12-rod');
  if ((await ev(() => __kf.S.beach.rod)) !== 1) errs.push('อัปเบ็ดไม่สำเร็จ');
  await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  /* 🦗 เหยื่ออื่น (ล็อกตามเบ็ด) · 📖 สมุดปลา */
  await ev(() => __kf.baitPop()); await W(200); if (await ev(() => !!document.querySelector('#modal [data-bb="glow:1"]'))) errs.push('เหยื่อเรืองแสงต้องล็อก (เบ็ดขั้น 3)');
  await ev(() => document.querySelector('#modal [data-bb="cricket:1"]').click()); await W(200); await ev(() => document.querySelector('#modal [data-bsel="cricket"]').click()); await W(200); await shot('b12b-baits');
  if ((await ev(() => __kf.beachLogic.baitOn(__kf.S))) !== 'cricket') errs.push('เลือกจิ้งหรีดไม่สำเร็จ');
  await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  await ev(() => document.querySelector('#beachHud [data-bh="book"]').click()); await W(300); await shot('b12c-book');
  if (!/สมุดปลา/.test(await modal()) || !/จับได้ \d+\//.test(await modal())) errs.push('สมุดปลาต้องนับจำนวนชนิด'); await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  /* คลังมีหมวดปลา */
  await ev(() => __kf.bagLogic.dump(__kf.S)); /* v0.45 ปลาอยู่ในเป้ → เทเข้าห้องเย็นก่อน */ await ev(() => __kf.bagPop() /* v0.46 ปุ่ม 🎒 บนหาด = เป้ · หมวดปลาอยู่ใน 📦 คลัง */); await W(300); if (!/ปลา/เนื้อสัตว์/.test(await modal())) errs.push('คลังต้องมีหมวดปลา'); await shot('b13-bag'); await ev(() => document.querySelector('#modal [data-x]').click());
  /* 🍢 ทำอาหารจากปลาที่ยุ้ง (ขั้น 2) */
  await ev(() => { __kf.S.inv.f_minnow_q1 = 3; __kf.granaryPop('cook') }); await W(300);
  if (!/ปลาย่าง/.test(await modal())) errs.push('ยุ้งต้องมีเมนูปลาย่าง');
  await ev(() => { const row = document.querySelector('#modal [data-cr="grill"]'); row.querySelector('[data-cm="1"]').click(); row.querySelector('[data-cgo]').click() }); await W(300); await shot('b13b-cook');
  if ((await ev(() => __kf.S.food.grill)) !== 2 || (await ev(() => __kf.S.stat.fcook)) !== 1) errs.push('ทำปลาย่างไม่สำเร็จ');
  await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  /* กลับฟาร์ม */
  await ev(() => document.querySelector('#beachHud [data-bh="home"]').click()); await W(500);
  if ((await ev(() => __kf.S && document.getElementById('nav').style.display)) !== '' || await vis('#beachHud')) errs.push('กลับฟาร์มแล้วต้องเห็นเมนูฟาร์ม'); await shot('b14-back');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
