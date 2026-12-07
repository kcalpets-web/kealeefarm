// 🏝️ เกาะผจญภัยในเบราว์เซอร์ (ผู้ออกแบบ 6 ธ.ค.): ปุ่มผจญภัย → เกาะ · เดิน · หมอก · จุดด่าน → สู้ · เลือดค้าง · ได้ของ → ใช้เปิดอุปสรรค · หีบ · แผนที่ · กลับฟาร์ม
// NODE_PATH=$(npm root -g) node tools/test/island.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfisl', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText);
  await p.addInitScript(() => { window.__kfNoHint = 1 }); /* ปิดคัตซีนชี้จุด (ทดสอบแยกด้านล่าง) */
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); /* ปิดคนงานอัตโนมัติ (ทดสอบแบบสั่งเอง) */ await p.waitForTimeout(600);
  // ผู้ออกแบบ 6 ธ.ค.: น้องทุกตัวอยู่ในคอก (คอกแรกฟรี) · ประตูเปิด = น้องออกมาเดินเล่น · แตะน้อง = ป้อนอาหาร · ขยายคอก · โต๊ะครัว
  const ok = (c, m) => { if (!c) errs.push(m) };
  await ev(() => { const S = __kf.S; S.lv = 10; for (const p of S.pets) p.lv = 30; __kf.petLogic.gain(S, 3); for (const p of S.pets) p.lv = 30; S.team = S.pets.slice(0, 3).map(p => p.id) });
  // ปุ่มผจญภัย → เข้าเกาะเลย (เกาะ 1 ยังไม่จบ)
  /* ⛵ ผจญภัยครั้งแรก = คัตซีนเรือ (ข้ามได้) → ชุดนักผจญภัย → เข้าเกาะ */
  await ev(() => document.querySelector('[data-tab="adv"]').click()); await p.waitForTimeout(2500);
  ok(await ev(() => !!__kf.bs && __kf.bs.on && !__kf.isl && !!document.querySelector('.bCine p.on')), 'ผจญภัยครั้งแรกไม่มีคัตซีนเรือ'); await shot('00-boat');
  await p.click('.bCine b'); await p.waitForTimeout(1500);
  ok(await ev(() => __kf.S.boat === 1 && !document.querySelector('.bCine')), 'ข้ามคัตซีนเรือแล้วไม่บันทึก');
  ok(await ev(() => !!__kf.isl && __kf.isl.kid === 'k1'), 'ปุ่มผจญภัยไม่เข้าเกาะ'); await shot('01-enter');
  ok(await ev(() => !document.querySelector('.iTeam')), 'แถบน้องใต้แผนที่ต้องไม่มี'); ok(await ev(() => [...document.querySelectorAll('.iBtns [data-ih]')].map(e => e.dataset.ih).join() === 'bag,world,home,tog'), 'ปุ่มหน้าผจญภัยต้องมีแค่ กระเป๋า โลก ฟาร์ม + ลิ้นชัก');
  await p.click('[data-ih="tog"]'); await p.waitForTimeout(200); ok(await ev(() => document.querySelector('.iBtns').classList.contains('hide') && !document.querySelector('[data-ih="bag"]').offsetParent), 'กดลิ้นชักแล้วไม่ย่อ'); await shot('01-menu-shut');
  await p.click('[data-ih="tog"]'); await p.waitForTimeout(200); ok(await ev(() => !!document.querySelector('[data-ih="bag"]').offsetParent), 'กดลิ้นชักแล้วไม่ขยาย');
  ok(await ev(() => __kf.islLogic.seen(__kf.S, 'k1', ...__kf.iv.pos) && !__kf.islLogic.seen(__kf.S, 'k1', 11.5, 12)), 'หมอกเริ่มต้นผิด');
  // แตะจุดด่าน 1 → เดินไป → ป๊อปอัปด่าน
  const tapAt = async (x, z, y = .5) => { const [a, b] = await ev(([x, y, z]) => { const r = document.getElementById('ov').getBoundingClientRect(), q = __kf.iv.scr(x, y, z); return [q[0] + r.left, q[1] + r.top] }, [x, y, z]); await p.mouse.click(a, b) };
  const I = await ev(async () => (await import('/kealeefarm/src/data/islands.js')).ISLANDS.k1);
  // เดินไปที่หมาย · ถ้าชนมอนสเตอร์ระหว่างทาง → สู้ออโต้จนจบ แล้วเดินต่อ
  const autoOn = () => ev(() => { const a = document.querySelector('[data-bt="auto"]'); if (a && !a.classList.contains('on')) a.click() });
  const go = async (q, ms = 25000) => { for (let k = 0; k < 4; k++) { await ev(q => __kf.iv.goTo(q), q);
    await p.waitForFunction(() => document.getElementById('modal').classList.contains('on') || !!__kf.bat, null, { timeout: ms }).catch(() => {});
    if (!(await ev(() => !!__kf.bat))) return; if (await ev(() => __kf.bctx.kind === 'lead')) return; mobFights++; await p.waitForTimeout(800); await autoOn(); await p.waitForFunction(() => !__kf.bat, null, { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(400) } };
  let mobFights = 0;
  // 👾 มอนสเตอร์เดินในทาง: มีในฉาก · เดินเข้าหา = สู้ · ชนะ = หาย + ได้เหรียญ
  const mobs0 = await ev(() => __kf.iv.mobs()); ok(mobs0.length >= 5, 'ไม่มีมอนสเตอร์บนเกาะ');
  const m0 = mobs0.find(m => m.id === 'm0'); await ev(() => { for (const id of __kf.S.team) __kf.islLogic.setHp(__kf.S, id, 1) }); const coin0 = await ev(() => __kf.S.inv.coin);
  await ev(([x, z]) => { __kf.iv.tp(x, z + 2.2); __kf.islLogic.reveal(__kf.S, 'k1', x, z); __kf.iv.fogSync(); __kf.iv.grace(0) }, [m0.x, m0.z]); await p.waitForTimeout(250); await shot('01b-mob');
  await p.waitForFunction(() => !!__kf.bat, null, { timeout: 8000 }).catch(() => {}); ok(await ev(() => !!__kf.bat && __kf.bctx.kind === 'mob' && __kf.bctx.island), 'มอนสเตอร์ไม่วิ่งเข้าหา/ไม่เข้าสู้');
  await p.waitForTimeout(800); await autoOn(); await p.waitForFunction(() => !__kf.bat, null, { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(400);
  ok(await ev(() => !__kf.iv.mobs().some(m => m.id === 'm0') && __kf.isl.dead.has('m0')), 'ชนะแล้วมอนสเตอร์ไม่หาย'); ok((await ev(() => __kf.S.inv.coin)) > coin0, 'ชนะมอนสเตอร์ไม่ได้เหรียญ'); await shot('01c-mobwin');
  ok(await ev(() => !!document.querySelector('#qbar') && getComputedStyle(document.querySelector('#qbar')).display !== 'none'), 'บนเกาะต้องมีแถบด่วน');
  /* 🎒 แถบด่วนบนเกาะ (v0.45): แตะอาหาร = ฟื้นเลือดน้องที่เลือดน้อยสุด */
  { const slot = await ev(() => { const S = __kf.S, b = S.bag, i = b.sl.findIndex(q => !q); b.sl[i] = { k: 'kibble', n: 2 }; __kf.islLogic.setHp(S, S.team[1], .3); __kf.qbar(); return i });
    if (slot < 10) { await ev(i => document.querySelectorAll('#qbar .qs')[i].click(), slot); await p.waitForTimeout(250); await shot('01d-qbar-heal');
      ok(/ให้ใคร/.test(await modal()) && (await ev(() => document.querySelectorAll('#modal [data-hp]').length)) === (await ev(() => __kf.S.team.length)), 'แตะอาหารต้องเปิดหน้าเลือกน้อง');
      ok(await ev(() => document.querySelector(`#modal [data-hp="${__kf.S.team[0]}"]`).classList.contains('off')), 'น้องเลือดเต็มต้องแตะไม่ได้');
      await ev(() => document.querySelector(`#modal [data-hp="${__kf.S.team[1]}"]`).click()); await p.waitForTimeout(250); await shot('01e-heal-picked');
      ok(/ให้ใคร/.test(await modal()), 'ป้อนแล้ว (ยังมีอาหาร) ต้องอยู่หน้าเดิม'); await ev(() => document.querySelector('#modal [data-x]').click());
      ok(Math.abs((await ev(() => __kf.islLogic.hp(__kf.S, __kf.S.team[1]))) - .55) < .01 && (await ev(i => __kf.S.bag.sl[i].n, slot)) === 1, 'แตะอาหารบนแถบด่วนต้องฟื้นเลือดน้อง') }
    await ev(i => { __kf.S.bag.sl[i] = null; __kf.islLogic.setHp(__kf.S, __kf.S.team[1], 1) }, slot) }
  // ⛺ เดินเข้ารัศมีแคมป์ด่าน 1 = เข้าสู้เอง (ผู้ออกแบบ 7 ธ.ค.)
  await go({ t: 'node', n: 1, p: [-9.5, 3], y: .5 }, 15000);
  ok(await ev(() => !!__kf.bat && __kf.bctx.kind === 'lead' && __kf.bctx.n === 1), 'เดินเข้าแคมป์ 1 ไม่เข้าสู้'); await shot('02-camp1');
  ok(await ev(() => __kf.islLogic.seen(__kf.S, 'k1', -9.5, 5)), 'เดินแล้วหมอกไม่เปิด');
  // สู้ (ออโต้) → ชนะ → ได้เชือก · เลือดค้าง
  await p.waitForTimeout(800); await autoOn();
  await p.waitForFunction(() => document.getElementById('modal').innerText.includes('ผ่านด่าน'), null, { timeout: 90000 }).catch(() => {});
  const m1 = await modal(); ok(m1.includes('ผ่านด่าน') && m1.includes('เชือก'), 'ชนะด่าน 1 ไม่ได้เชือก: ' + m1.slice(0, 80)); await shot('03-win1');
  await p.click('#modal [data-x]'); await p.waitForTimeout(500);
  ok(await ev(() => __kf.islLogic.items(__kf.S).rope === 1 && __kf.S.stg.best['k1-1'] > 0), 'ไม่ได้บันทึกของ/ดาว');
  /* ⛺ 3★ + ใช้โควตาเศษครบ 3 ครั้ง/สัปดาห์ = แคมป์หาย · ยังเหลือโควตา/ไม่ครบ 3★ = ยังอยู่ (สู้ซ้ำ/กวาดได้) */
  const st1 = await ev(() => __kf.S.stg.best['k1-1']); await ev(() => __kf.iv.refresh());
  ok(await ev(() => __kf.iv.targets().some(q => q.t === 'node' && q.n === 1)) === true, `แคมป์ 1 (${st1}★ · เศษ 1/3) ต้องยังอยู่`);
  await ev(() => { __kf.S.stg.best['k1-1'] = 3; __kf.S.stg.wk['k1-1'] = { w: __kf.stageLogic.weekKey(), n: 3 }; __kf.iv.refresh() }); ok(!(await ev(() => __kf.iv.targets().some(q => q.t === 'node' && q.n === 1))), 'แคมป์ 3★ ไม่หาย'); await shot('03c-gone');
  await ev(n => { __kf.S.stg.best['k1-1'] = n; __kf.iv.refresh() }, st1);
  ok(await ev(() => document.getElementById('islHud').classList.contains('on') && document.querySelector('.iCnt').innerText === '1'), 'HUD ไม่นับของ');
  ok(await ev(() => !__kf.iv.mobs || true) && !(await ev(() => !!__kf.bat)), 'ชนะแล้วแคมป์ยังเรียกสู้ซ้ำ');
  await p.click('[data-ih="bag"]'); await p.waitForTimeout(200); ok((await modal()).includes('เป้') && (await modal()).includes('ของผจญภัย') && (await modal()).includes('เชือก'), 'v0.46 🎒 บนเกาะ = เป้อันเดียว (มีของผจญภัย เชือก)'); await shot('03b-bag'); await p.click('#modal [data-x]'); await p.waitForTimeout(200);
  // แตะหน้าผา → ใช้เชือก → เปิดทาง → ไปด่าน 2 ได้
  await go(await ev(() => __kf.iv.targets().find(q => q.id === 'cliff') || { t: 'obs', id: 'cliff', p: [-11, -2.2] }), 15000);
  ok((await modal()).includes('หน้าผา'), 'แตะหน้าผาไม่ขึ้นป๊อปอัป'); await shot('04-cliff');
  await p.click('[data-use]').catch(() => errs.push('ไม่มีปุ่มใช้')); await p.waitForTimeout(500); ok(await ev(() => __kf.iv.animating && !!document.querySelector('.iUse')), 'ใช้ของแล้วไม่มีท่า'); await shot('04b-use');
  await p.waitForFunction(() => !__kf.iv.animating, null, { timeout: 5000 }).catch(() => errs.push('ท่าใช้ของไม่จบ')); await p.waitForTimeout(900);
  ok(await ev(() => __kf.iv.cine && !!document.querySelector('.iCine p.on')), 'เปิดทางแล้วไม่มีคัตซีน'); await shot('04c-cine');
  await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 8000 }).catch(() => errs.push('คัตซีนไม่จบ')); await p.waitForTimeout(200);
  ok(await ev(() => __kf.islLogic.isOpen(__kf.S, 'k1', 'cliff') && __kf.islLogic.reachable(__kf.S, 'k1', [-5, -12.5])), 'ใช้เชือกแล้วยังไปด่าน 2 ไม่ได้');
  // เดินไปด่าน 2 (ทางไกล) แล้วแพ้เพราะเลือดหมด (ตั้งเลือดใกล้หมด) → กลับฟาร์ม
  await go({ t: 'node', n: 2, p: [-5, -12.5], y: .5 });
  ok(await ev(() => !!__kf.bat && __kf.bctx.n === 2), 'เดินเข้าแคมป์ 2 ไม่เข้าสู้'); await shot('05-camp2');
  // หนี → ถอยออกนอกรัศมีแคมป์ · ไม่ถูกดึงเข้าสู้ซ้ำทันที
  await ev(() => { const a = document.querySelector('[data-bt="auto"]'); if (a && a.classList.contains('on')) a.click() }); /* ปิดออโต้ก่อน (ไม่งั้นชนะก่อนหนี) */
  await p.waitForTimeout(1500); await ev(() => { const s = document.querySelector('[data-sw]'); if (s) s.click() }); await p.waitForTimeout(1500);
  await ev(() => { const a = document.querySelector('[data-bt="auto"]'); if (a && a.classList.contains('on')) a.click() }); await p.waitForTimeout(1200); await p.waitForFunction(() => { const f = document.querySelector('[data-bt="flee"]'); return f && !f.classList.contains('dim') }, null, { timeout: 10000 }).catch(() => {}); await p.click('[data-bt="flee"]').catch(() => errs.push('ไม่มีปุ่มหนี'));
  await p.waitForFunction(() => !__kf.bat, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500);
  ok(await ev(() => !__kf.bat && !!__kf.isl && Math.hypot(__kf.iv.pos[0] + 5, __kf.iv.pos[1] + 12.5) > 2), 'หนีแล้วไม่ถอยออกจากแคมป์ / ถูกดึงสู้ซ้ำ');
  // แผนที่ใหญ่
  await ev(() => document.querySelector('.iMini').click()); await p.waitForTimeout(300); ok((await modal()).includes('สำรวจแล้ว'), 'แผนที่ไม่เปิด'); await shot('06-map'); await p.click('#modal [data-x]');
  // เลือดค้าง: ตั้งให้เหลือน้อยแล้วสู้ → ทีมแพ้ → กลับฟาร์ม
  await ev(() => { for (const id of __kf.S.team) __kf.islLogic.setHp(__kf.S, id, .01); for (const p of __kf.S.pets) p.lv = 1 });
  await ev(() => __kf.islNodePop(2)); await p.waitForTimeout(300); await p.click('[data-go]'); await p.waitForTimeout(800); await ev(() => { const a = document.querySelector('[data-bt="auto"]'); if (a && !a.classList.contains('on')) a.click() });
  await p.waitForFunction(() => document.getElementById('modal').innerText.includes('หมดแรง') && !document.getElementById('modal').innerText.includes('💎'), null, { timeout: 90000 }).catch(() => {});
  ok((await modal()).includes('กลับมาพักที่ฟาร์ม'), 'แพ้หมดทีมไม่กลับฟาร์ม: ' + (await modal()).slice(0, 60)); await shot('07-lose');
  await p.click('#modal [data-x]'); await p.waitForTimeout(400);
  ok(await ev(() => !__kf.isl && __kf.islLogic.entry(__kf.S, 'k1')[1] === 14.5), 'แพ้แล้วไม่ได้กลับท่าเรือ');
  // ฟื้นเลือดในฟาร์ม
  const h0 = await ev(() => __kf.islLogic.hp(__kf.S, __kf.S.team[0])); await p.waitForTimeout(2500); const h1 = await ev(() => __kf.islLogic.hp(__kf.S, __kf.S.team[0]));
  ok(h1 > h0, 'เลือดไม่ฟื้นในฟาร์ม');
  // 🍲 ทีมหมดแรง → ปุ่มผจญภัย = ป๊อปอัปป้อนอาหาร → ฟื้น → ไปผจญภัย
  await ev(() => { for (const id of __kf.S.team) __kf.islLogic.setHp(__kf.S, id, 0); __kf.S.food = __kf.S.food || {}; __kf.S.food.stew = 5; __kf.S.food.kibble = 2;
    for (const id of __kf.S.team) __kf.islLogic.setHp(__kf.S, id, 0); document.querySelector('[data-tab="adv"]').click() }); /* ฟาร์มฟื้นเลือดทุกเฟรม → ตั้ง 0 แล้วกดทันที */ await p.waitForTimeout(500);
  ok(!(await ev(() => !!__kf.isl)) && (await modal()).includes('ป้อนอาหาร'), 'ทีมหมดแรงแล้วไม่ขึ้นป้อนอาหาร'); await shot('07b-feed');
  await p.click('[data-ff="kibble"]'); await p.waitForTimeout(200); ok(Math.abs((await ev(() => Math.max(...__kf.S.team.map(id => __kf.islLogic.hp(__kf.S, id))))) - .25) < .01 && (await ev(() => __kf.S.food.kibble)) === 1, 'ป้อนขนมเม็ดไม่ฟื้น 25%');
  await p.click('[data-fgo]').catch(() => errs.push('ไม่มีปุ่มไปผจญภัยหลังฟื้น')); await p.waitForTimeout(1200); ok(await ev(() => !!__kf.isl), 'ฟื้นแล้วกดไปผจญภัยไม่เข้าเกาะ');
  // บนเกาะ: 🎒 กระเป๋า → แท็บน้อง → ป้อนสตูว์ให้ครบทุกตัว · น้องเลือดน้อย = จุดแดงที่กระเป๋า
  ok(await ev(() => document.querySelector('[data-ih="bag"]').classList.contains('hurt')), 'น้องเลือดน้อยไม่มีจุดแดงที่กระเป๋า'); await shot('07bb-hurt');
  /* v0.46 บนเกาะ: อาหารจากเป้เท่านั้น → ใส่สตูว์ในเป้ → แตะแถบด่วน → เลือกน้อง */
  { const sl = await ev(() => { const b = __kf.S.bag, j = b.sl.findIndex(q => !q); b.sl[j] = { k: 'stew', n: 5 }; __kf.qbar(); return j });
    for (const id of await ev(() => __kf.S.team)) { await ev(j => document.querySelectorAll('#qbar .qs')[j].click(), sl); await p.waitForTimeout(200); await ev(id => { const a = document.querySelector(`#modal [data-hp="${id}"]`); if (a && !a.classList.contains('off')) a.click() }, id); await p.waitForTimeout(200); await p.click('#modal [data-x]').catch(() => {}); await p.waitForTimeout(150) } }
  ok(await ev(() => __kf.S.team.every(id => __kf.islLogic.hp(__kf.S, id) >= 1)), 'ป้อนสตูว์บนเกาะไม่ฟื้นเต็ม'); ok(await ev(() => !document.querySelector('[data-ih="bag"]').classList.contains('hurt')), 'เลือดเต็มแล้วจุดแดงไม่หาย'); await shot('07c-full');
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500);
  // เข้าใหม่ = เริ่มท่าเรือ · ของยังอยู่ · หมอกจำไว้
  await ev(() => document.querySelector('[data-tab="adv"]').click()); await p.waitForTimeout(1500);
  ok(await ev(() => __kf.isl && Math.abs(__kf.iv.pos[1] - 14.5) < .6 && __kf.islLogic.seen(__kf.S, 'k1', -5, -12.5) && __kf.iv.mobs().some(m => m.id === 'm0')), 'เข้าเกาะใหม่ผิด (มอนสเตอร์ต้องเกิดใหม่)'); await shot('08-again');
  // 🏘️ ซ่อมหมู่บ้าน: แตะจุดซ่อม → ผู้ใหญ่บ้าน + ค่าซ่อม → ซ่อม → ปลดล็อกของแต่งในร้าน
  await ev(() => { const S = __kf.S; S.inv.wood = 99; S.inv.fiber = 99; S.inv.coin = 9999; for (const m of __kf.iv.mobs()) __kf.iv.removeMob(m.id); for (let x = -10; x < -2; x++) for (let z = 3; z < 15; z++) __kf.islLogic.reveal(S, 'k1', x, z, 1.5); __kf.iv.fogSync(); __kf.iv.tp(-9.5, 6); __kf.iv.campLock(99) });
  /* 👉 เดินผ่านจุดซ่อมครั้งแรก = คัตซีนชี้ลูกศร (ครั้งเดียว) */
  await ev(() => { window.__kfNoHint = 0; __kf.islHint(-9.5, 6) }); await p.waitForTimeout(900); ok(await ev(() => __kf.iv.cine && !!document.querySelector('.iArrow') && __kf.S.isl.k1.hint.includes('fhouse')), 'ไม่มีคัตซีนชี้จุดซ่อม'); await shot('08b-hint');
  await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 8000 }).catch(() => errs.push('คัตซีนชี้จุดไม่จบ')); await ev(() => __kf.islHint(-9.5, 6)); ok(await ev(() => !__kf.iv.cine), 'ชี้จุดซ้ำ'); ok(await ev(() => !!document.querySelector('.iFix.go')), 'ป้ายจุดพร้อมซ่อมไม่เด้ง'); await ev(() => { window.__kfNoHint = 1 });
  await ev(() => __kf.iv.goTo({ t: 'fix', id: 'house', p: [-6.4, 5.6], y: 1 })); await p.waitForTimeout(3000);
  ok((await modal()).includes('ค่าซ่อม'), 'แตะจุดซ่อมไม่ขึ้นป๊อปอัป'); await shot('09-fix');
  await p.click('[data-fix]'); await p.waitForTimeout(1500); ok(await ev(() => __kf.iv.cine), 'ซ่อมแล้วไม่มีคัตซีน'); await shot('09a-cine'); await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 12000 }).catch(() => errs.push('คัตซีนซ่อมไม่จบ')); await p.waitForTimeout(400); ok(await ev(() => __kf.islLogic.isFixed(__kf.S, 'k1', 'house') && __kf.S.inv.wood === 79), 'ซ่อมไม่สำเร็จ/ไม่หักของ');
  ok((await modal()).includes('บ้านฟักทอง'), 'ไม่บอกของที่ปลดล็อก'); await shot('09b-fixed'); await p.click('#modal [data-x]').catch(() => {});
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500); ok(await ev(() => !__kf.isl), 'ปุ่มกลับฟาร์มไม่ทำงาน');
  // 🪷 เกาะ 2 นครบัวลอยน้ำ: เศษแผนที่เกาะ 1 ครบ → เข้าได้ · ทะเลสาบ · ใช้แพข้ามทางน้ำขาด → คัตซีน
  await ev(() => { const S = __kf.S; S.isl.k1.frag = 4 }); ok(await ev(() => __kf.islLogic.islandOpen(__kf.S, 'k2')), 'เศษครบแล้วเกาะ 2 ไม่เปิด');
  await ev(() => __kf.islEnter('k2')); await p.waitForTimeout(1500); ok(await ev(() => __kf.isl && __kf.isl.kid === 'k2'), 'เข้าเกาะ 2 ไม่ได้'); await shot('10-k2');
  await ev(() => { const S = __kf.S; __kf.islLogic.items(S).raft = 1; for (const m of __kf.iv.mobs()) __kf.iv.removeMob(m.id); for (let x = -12; x < 0; x++) for (let z = 6; z < 18; z++) __kf.islLogic.reveal(S, 'k2', x, z, 1.5); __kf.iv.fogSync(); __kf.iv.tp(-5, 12.5); __kf.iv.campLock(99) });
  await go(await ev(() => __kf.iv.targets().find(q => q.id === 'gap')), 15000); await p.waitForTimeout(300);
  ok((await modal()).includes('แพ'), 'อุปสรรคเกาะ 2 ไม่ขึ้นป๊อปอัป'); await shot('10a-gap');
  await p.click('[data-use]').catch(() => errs.push('เกาะ 2 ไม่มีปุ่มใช้')); await p.waitForFunction(() => !__kf.iv.animating, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(900);
  ok(await ev(() => __kf.iv.cine), 'เกาะ 2 เปิดทางไม่มีคัตซีน'); await shot('10b-cine'); await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 8000 }).catch(() => errs.push('คัตซีนเกาะ 2 ไม่จบ'));
  ok(await ev(() => __kf.S.isl.k2.used.includes('gap')), 'เกาะ 2 ใช้แพแล้วไม่บันทึก'); await p.click('#modal [data-x]').catch(() => {});
  // 🔨 ซ่อมบ้านบัวท่าน้ำ (เกาะ 2) → คัตซีน → ปลดล็อกบ้านบัวชมพู
  await ev(() => { const S = __kf.S; S.inv.reed = 99; S.inv.clay = 99; S.inv.coin = 9999; S.stg.best['k2-1'] = 1; for (let x = -9; x < 1; x++) for (let z = 12; z < 21; z++) __kf.islLogic.reveal(S, 'k2', x, z, 1.5); __kf.iv.fogSync(); __kf.iv.tp(-2, 16.5); __kf.iv.campLock(99) });
  await ev(() => __kf.iv.goTo({ t: 'fix', id: 'lotusA', p: [-4.6, 17.2], y: 1 })); await p.waitForTimeout(3000);
  ok((await modal()).includes('บ้านบัวท่าน้ำ') && (await modal()).includes('ผู้เฝ้าศาลบัว'), 'เกาะ 2 แตะจุดซ่อมไม่ขึ้นป๊อปอัป'); await shot('11-k2fix');
  await p.click('[data-fix]'); await p.waitForTimeout(2600); ok(await ev(() => __kf.iv.cine), 'เกาะ 2 ซ่อมแล้วไม่มีคัตซีน'); await shot('11a-k2cine'); await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 12000 }).catch(() => errs.push('คัตซีนซ่อมเกาะ 2 ไม่จบ')); await p.waitForTimeout(400);
  ok(await ev(() => __kf.islLogic.isFixed(__kf.S, 'k2', 'lotusA')) && (await modal()).includes('บ้านบัวชมพู'), 'เกาะ 2 ซ่อมแล้วไม่ปลดล็อก'); await shot('11b-k2fixed'); await p.click('#modal [data-x]').catch(() => {});
  // ⛩️ ชนะบอส 10 (เซฟเก่า) → เข้าเกาะ 2 = คัตซีนลูกแก้วกลับศาล → ศาลเป็นแบบซ่อมแล้ว
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500);
  await ev(() => { __kf.S.stg.best['k2-10'] = 1; __kf.islEnter('k2') }); await p.waitForTimeout(2400); ok(await ev(() => __kf.iv.cine), 'ชนะบอส 10 แล้วไม่มีฉากจบ'); await shot('12-fin0');
  await p.waitForTimeout(2600); await shot('12-fin1'); await p.waitForTimeout(2400); await shot('12-fin2'); await p.waitForTimeout(2300); await shot('12-fin3');
  await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 15000 }).catch(() => errs.push('ฉากจบไม่จบ')); ok(await ev(() => __kf.islLogic.finDone(__kf.S, 'k2')), 'ฉากจบไม่บันทึก');
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500); await ev(() => __kf.islEnter('k2')); await p.waitForTimeout(1500); ok(!(await ev(() => __kf.iv.cine)), 'ฉากจบเล่นซ้ำ');
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500);
  // 🌳 เกาะ 3 นครต้นไม้ยักษ์: เศษแผนที่เกาะ 2 ครบ → เข้าได้ · ใช้ขวานตัดรากไม้ → คัตซีน
  await ev(() => document.querySelector('[data-ih="home"]').click()); await p.waitForTimeout(500);
  await ev(() => { __kf.S.isl.k2.frag = 4 }); ok(await ev(() => __kf.islLogic.islandOpen(__kf.S, 'k3')), 'เศษเกาะ 2 ครบแล้วเกาะ 3 ไม่เปิด');
  await ev(() => __kf.islEnter('k3')); await p.waitForTimeout(1500); ok(await ev(() => __kf.isl && __kf.isl.kid === 'k3'), 'เข้าเกาะ 3 ไม่ได้'); await shot('13-k3');
  await ev(() => { const S = __kf.S; __kf.islLogic.items(S).axe = 1; for (const m of __kf.iv.mobs()) __kf.iv.removeMob(m.id); for (let x = -14; x < 0; x++) for (let z = 8; z < 20; z++) __kf.islLogic.reveal(S, 'k3', x, z, 1.5); __kf.iv.fogSync(); __kf.iv.tp(-6, 15.5); __kf.iv.campLock(99) });
  await go(await ev(() => __kf.iv.targets().find(q => q.id === 'roots')), 15000); await p.waitForTimeout(300);
  ok((await modal()).includes('ขวาน'), 'อุปสรรคเกาะ 3 ไม่ขึ้นป๊อปอัป'); await shot('13a-roots');
  await p.click('[data-use]').catch(() => errs.push('เกาะ 3 ไม่มีปุ่มใช้')); await p.waitForFunction(() => !__kf.iv.animating, null, { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(900);
  ok(await ev(() => __kf.iv.cine), 'เกาะ 3 เปิดทางไม่มีคัตซีน'); await shot('13b-cine'); await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 8000 }).catch(() => errs.push('คัตซีนเกาะ 3 ไม่จบ'));
  ok(await ev(() => __kf.S.isl.k3.used.includes('roots')), 'เกาะ 3 ใช้ขวานแล้วไม่บันทึก'); await p.click('#modal [data-x]').catch(() => {});
  await ev(() => document.querySelector('[data-ih="world"]').click()); await p.waitForTimeout(2500); await shot('13c-world'); await p.click('#modal [data-x]').catch(() => {});
  console.log('👾 สู้มอนสเตอร์ระหว่างทาง', mobFights, 'ครั้ง'); console.log(errs.length ? '❌ ' + errs.join('\n❌ ') : '✅ เกาะผจญภัย ผ่าน'); await b.close(); if (errs.length) process.exit(1);
})();
