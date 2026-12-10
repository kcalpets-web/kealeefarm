// ⚔️ v0.75 เลือกน้องก่อนสู้: ป๊อปอัปก่อนสู้บนเกาะ · ป้ายชนะทาง/แพ้ทาง · เลือก/เอาออก · น้องทำงานถูกเรียกออก · ✕ ถอย · ที่เลือก = ทีม
// NODE_PATH=$(npm root -g) node tools/test/pick.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfpick', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoHint = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), ok = (c, m) => { if (!c) errs.push(m) };
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { __kf.S.noAuto = 1 }); await p.waitForTimeout(600);
  await ev(() => { const S = __kf.S; S.lv = 10; for (const k of [1, 2, 4, 5, 7, 9]) __kf.petLogic.gain(S, k); for (const p of S.pets) p.lv = 12; S.team = [S.pets[0].id]; S.boat = 1 });
  await p.waitForSelector('[data-tab="adv"]', { state: 'attached', timeout: 8000 }).catch(async () => { await shot('00-noadv') }); await ev(() => document.querySelector('[data-tab="adv"]').click()); await p.waitForTimeout(2500);
  ok(await ev(() => !!__kf.isl), 'เข้าเกาะไม่ได้');
  await ev(() => { __kf.S.team = __kf.S.pets.slice(0, 3).map(p => p.id) });
  await ev(() => __kf.islFight(1)); await p.waitForTimeout(900);
  ok(await ev(() => !!__kf.bat && __kf.bat.pick && document.querySelectorAll('#batHud [data-lead]').length === 3), 'ไม่มีการ์ดเลือกตัวลงสนาม 3 ใบ');
  ok(await ev(() => /ชนะทาง/.test(document.querySelector('.bph').innerText) && /แพ้ทาง/.test(document.querySelector('.bph').innerText)), 'ไม่มีคำแนะนำธาตุ');
  ok(await ev(() => !document.querySelector('#batHud [data-sk]')), 'ยังไม่เลือกแต่มีปุ่มสกิล');
  const t0 = await ev(() => __kf.bat.t); await p.waitForTimeout(1500); ok(await ev(t => __kf.bat.t === t, t0), 'ยังไม่เลือกแต่เวลาเดิน');
  await shot('01-lead');
  await ev(() => document.querySelector('#batHud [data-lead="2"]').click()); await p.waitForTimeout(1800);
  ok(await ev(() => !__kf.bat.pick && __kf.bat.ai === 2 && __kf.bat.t > 0 && !!document.querySelector('#batHud [data-sk]')), 'แตะแล้วตัวที่เลือกไม่ลงสนาม/ไม่เริ่มสู้');
  await shot('02-fight');
  /* 🎬 ภาพตัดฉากสกิล: เวลาหยุด · จบแล้วหาย */
  await ev(() => { for (const f of __kf.bat.units) if (f.side === 'f') f.max = f.hp = 99999; __kf.bat.units[__kf.bat.ai].g = 10 }); await p.waitForTimeout(150);
  await ev(() => document.querySelector('#batHud [data-sk="0"]').click()); await p.waitForTimeout(350);
  ok(await ev(() => !!document.querySelector('.bcut.a .bct b')), 'กดสกิลแล้วไม่มีภาพตัดฉาก'); const tc = await ev(() => __kf.bat.t); await p.waitForTimeout(300); ok(await ev(t => __kf.bat.t === t, tc), 'ตัดฉากแล้วเวลายังเดิน'); await shot('02b-cut');
  await p.waitForTimeout(900); ok(await ev(() => !document.querySelector('.bcut')), 'ภาพตัดฉากไม่หาย');
  /* หนีระหว่างเลือก */
  await ev(() => { __kf.bat.over = 'flee' }); await p.waitForTimeout(1500); await ev(() => { const x = document.querySelector('#modal.on [data-x]'); x && x.click() }); await p.waitForTimeout(400);
  await ev(() => __kf.islFight(1)); await p.waitForTimeout(800); await ev(() => document.querySelector('[data-bt="pause"]').click()); await p.waitForTimeout(300);
  await ev(() => document.querySelector('#modal [data-fl]').click()); await p.waitForTimeout(1500);
  ok(await ev(() => !__kf.bat && __kf.mode !== 'battle'), 'หนีตอนเลือกตัวแล้วค้าง');
  /* 🍲 จับภูต: แถบล่าง · ป้อนอาหาร = % เพิ่ม */
  await ev(() => { const S = __kf.S; S.stat = S.stat || {}; S.stat.caught = 1; S.inv.card1 = 5; S.inv.carrot = 5; S.inv.grape = 3; __kf.catchAsk(40) }); await p.waitForTimeout(400);
  ok(await ev(() => document.getElementById('modal').classList.contains('csheet') && !!document.querySelector('[data-cfd]')), 'หน้าจับไม่เป็นแถบล่าง/ไม่มีปุ่มป้อน');
  const o0 = await ev(() => +document.querySelector('[data-cg]').innerText.match(/(\d+)%/)[1]);
  await shot('03-catch');
  await ev(() => document.querySelector('[data-cfd]').click()); await p.waitForTimeout(300); ok(await ev(() => document.querySelectorAll('[data-fdc]').length >= 2), 'ไม่มีรายการอาหาร'); await shot('04-feed');
  await ev(() => document.querySelector('[data-fdc="grape"]').click()); await p.waitForTimeout(300);
  const o1 = await ev(() => +document.querySelector('[data-cg]').innerText.match(/(\d+)%/)[1]);
  ok(o1 > o0 && await ev(() => __kf.S.inv.grape === 2), `ป้อนแล้ว % ไม่เพิ่ม (${o0} → ${o1})`);
  await ev(() => document.querySelector('[data-cfd]').click()); await p.waitForTimeout(200); await ev(() => document.querySelector('[data-fdc="carrot"]').click()); await p.waitForTimeout(300);
  const o2 = await ev(() => +document.querySelector('[data-cg]').innerText.match(/(\d+)%/)[1]); ok(o2 > o1 && o2 - o1 < o1 - o0, `ผักดีควรเพิ่มมากกว่า (${o0} ${o1} ${o2})`);
  await shot('05-fed');
  await ev(() => document.querySelector('[data-cx]').click()); await p.waitForTimeout(300);
  /* แนวนอน */
  await p.setViewportSize({ width: 844, height: 390 }); await ev(() => __kf.islFight(1)); await p.waitForTimeout(900); await shot('06-land');
  await b.close();
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); process.exit(errs.length ? 1 : 0);
})();
