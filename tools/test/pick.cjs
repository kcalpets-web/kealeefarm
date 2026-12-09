// ⚔️ v0.75 เลือกน้องก่อนสู้: ป๊อปอัปก่อนสู้บนเกาะ · ป้ายชนะทาง/แพ้ทาง · เลือก/เอาออก · น้องทำงานถูกเรียกออก · ✕ ถอย · ที่เลือก = ทีม
// NODE_PATH=$(npm root -g) node tools/test/pick.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfpick', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoHint = 1 });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), ok = (c, m) => { if (!c) errs.push(m) };
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { __kf.S.noAuto = 1 }); await p.waitForTimeout(600);
  await ev(() => { const S = __kf.S; S.lv = 10; for (const k of [1, 2, 4, 5, 7, 9]) __kf.petLogic.gain(S, k); for (const p of S.pets) p.lv = 12; S.team = [S.pets[0].id]; S.boat = 1 });
  await p.waitForSelector('[data-tab="adv"]', { state: 'attached', timeout: 8000 }).catch(async () => { await shot('00-noadv') }); await ev(() => document.querySelector('[data-tab="adv"]').click()); await p.waitForTimeout(2500);
  ok(await ev(() => !!__kf.isl), 'เข้าเกาะไม่ได้');
  /* ส่งน้องตัวที่ 2 ไปทำงาน (ไม่มีที่ทำงาน = ข้าม) */
  const wid = await ev(() => { const S = __kf.S, site = Object.keys(S.jobs || {})[0]; if (!site) return null; const q = S.pets[1]; S.jobs[site].pets = [q.id]; return q.id });
  await ev(() => __kf.islFight(1)); await p.waitForTimeout(500);
  ok(await ev(() => document.querySelector('#modal.on [data-bpgo]') && !__kf.bat), 'ไม่มีหน้าเลือกน้องก่อนสู้');
  ok(await ev(() => /ชนะทาง/.test(document.querySelector('.bphint').innerText) && /แพ้ทาง/.test(document.querySelector('.bphint').innerText)), 'ไม่มีคำแนะนำธาตุ');
  ok(await ev(() => document.querySelectorAll('[data-bp]').length === __kf.S.pets.length), 'จำนวนการ์ดไม่ตรง');
  ok(await ev(() => document.querySelectorAll('[data-bp].on').length === 1), 'ทีมเดิมไม่ถูกเลือกไว้');
  await shot('01-pick');
  /* ✕ = ถอย ไม่สู้ */
  await p.click('#modal [data-x]'); await p.waitForTimeout(400);
  ok(await ev(() => !__kf.bat && !document.getElementById('modal').classList.contains('on') && document.getElementById('islHud').classList.contains('on')), '✕ แล้วไม่กลับเกาะ');
  await ev(() => __kf.islFight(1)); await p.waitForTimeout(500);
  const ids = await ev(() => [...document.querySelectorAll('[data-bp]')].map(e => +e.dataset.bp));
  const pick = [ids.find(i => i !== ids[0] && i !== undefined)]; if (wid != null && !pick.includes(wid)) pick.push(wid); for (const i of ids) if (pick.length < 3 && !pick.includes(i)) pick.push(i);
  /* เอาตัวเดิมออก แล้วเลือก 3 ตัวใหม่ · ตัวที่ 4 = เต็ม */
  const cur = await ev(() => [...__kf.S.team]); for (const i of cur) if (!pick.includes(i)) await ev(i => document.querySelector(`[data-bp="${i}"]`).click(), i);
  for (const i of pick) if (!cur.includes(i)) await ev(i => document.querySelector(`[data-bp="${i}"]`).click(), i);
  ok(await ev(() => document.querySelectorAll('[data-bp].on').length === 3), 'เลือก 3 ตัวไม่ได้');
  const extra = ids.find(i => !pick.includes(i)); if (extra != null) { await ev(i => document.querySelector(`[data-bp="${i}"]`).click(), extra); ok(await ev(() => document.querySelectorAll('[data-bp].on').length === 3), 'เลือกเกิน 3 ตัวได้') }
  await shot('02-pick3');
  await p.click('[data-bpgo]'); await p.waitForTimeout(800);
  ok(await ev(() => !!__kf.bat), 'กดสู้แล้วไม่เข้าสู้');
  ok(await ev(p => JSON.stringify([...__kf.S.team].sort()) === JSON.stringify([...p].sort()), pick), 'ทีมไม่ถูกบันทึก');
  if (wid != null) ok(await ev(w => !Object.values(__kf.S.jobs).some(j => j.pets.includes(w)), wid), 'น้องทำงานไม่ถูกเรียกออก');
  await shot('03-fight');
  /* แนวนอน */
  await ev(() => { __kf.bat && (__kf.bat.over = 'flee') }); await p.waitForTimeout(1500);
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300); await ev(() => { if (document.getElementById('modal').classList.contains('on')) document.querySelector('#modal [data-x]') && document.querySelector('#modal [data-x]').click() });
  await p.waitForTimeout(300); await ev(() => __kf.islFight(1)); await p.waitForTimeout(500); ok(await ev(() => !!document.querySelector('#modal.on [data-bpgo]')), 'แนวนอนไม่มีหน้าเลือก'); await shot('04-land');
  await b.close();
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); process.exit(errs.length ? 1 : 0);
})();
