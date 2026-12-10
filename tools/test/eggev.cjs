// 🥚 v0.76.6 อีเวนต์แจกไข่: Lv 3 เข้าเกาะ → ราชาตอไม้ → แพ้ → ผู้ใหญ่บ้านให้ไข่ 3 แบบ → ร้านแท็บไข่ (เปิดฟรี) · ครั้งเดียว
// NODE_PATH=$(npm root -g) node tools/test/eggev.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfegg', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoHint = 1; window.__kfNoPick = 1; window.__kfNoCut = 1 });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const W = ms => p.waitForTimeout(ms), shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), ok = (c, m) => { console.log(c ? '✓' : '❌', m); if (!c) errs.push(m) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { __kf.S.noAuto = 1 }); await W(600);
  await ev(() => { const S = __kf.S; S.lv = 2; S.boat = 1; __kf.petLogic.gain(S, 1); S.team = S.pets.map(p => p.id).slice(0, 2) });
  const enter = async () => { await ev(() => document.querySelector('[data-tab="adv"]').click()); await W(3200) };
  await enter(); ok(await ev(() => !!__kf.isl && !__kf.bat), 'Lv 2 เข้าเกาะ = ไม่มีอีเวนต์');
  await ev(() => document.querySelector('#islHud [data-ih="home"]')?.click()); await W(1200);
  await ev(() => { __kf.S.lv = 3 }); const e0 = await ev(() => ({ ...(__kf.S.eggs || {}) }));
  await enter(); ok(await ev(() => !!__kf.bat && __kf.bctx.egEv), 'Lv 3 เข้าเกาะ → ราชาตอไม้โผล่'); await W(1500); await shot('1-boss');
  for (let i = 0; i < 90 && (await ev(() => !!__kf.bat)); i++) await W(1000);
  const m = await ev(() => document.getElementById('modal').classList.contains('on') ? document.getElementById('modal').innerText : ''); await shot('2-chief');
  ok(/เพื่อน/.test(m) && /ไปเปิดไข่/.test(m), 'แพ้ → ผู้ใหญ่บ้านให้ไข่: ' + m.slice(0, 60).replace(/\n/g, ' '));
  const e1 = await ev(() => ({ ...__kf.S.eggs, ev: __kf.S.egEv })); ok(['egg0', 'egg', 'egg2'].every(k => (e1[k] || 0) === (e0[k] || 0) + 1) && e1.ev === 1, 'ได้ไข่ 3 แบบอย่างละใบ ' + JSON.stringify(e1));
  await ev(() => document.querySelector('#modal [data-eg]').click()); await W(1500); await shot('3-eggs');
  ok(await ev(() => !__kf.isl && !!document.querySelector('[data-cat="egg"].on') && /เปิดฟรี/.test(document.getElementById('buildBar').innerText)), 'ไปร้านแท็บไข่ · ขึ้น เปิดฟรี');
  const n0 = await ev(() => __kf.S.pets.length), c0 = await ev(() => __kf.S.inv.coin);
  await ev(() => document.querySelector('[data-e1="egg0"],[data-buy="egg:egg0"]').click()); await W(2500); await shot('4-hatch'); await ev(() => document.getElementById('hOk')?.click()); await W(800);
  ok(await ev(([n0, c0]) => __kf.S.pets.length + Object.values(__kf.S.shard || {}).length > n0 && __kf.S.inv.coin === c0 && !__kf.S.eggs.egg0, [n0, c0]), 'เปิดไข่เริ่มต้นฟรี (ไม่เสีย 🪙)');
  await ev(() => document.querySelector('[data-back]')?.click()); await W(400); await ev(() => { const m = document.getElementById('modal'); m.classList.remove('on') });
  await enter(); ok(await ev(() => !!__kf.isl && !__kf.bat), 'เข้าเกาะอีกครั้ง = ไม่มีอีเวนต์ซ้ำ');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0) })();
