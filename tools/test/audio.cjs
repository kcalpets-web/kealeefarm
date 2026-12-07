// 🎵 เสียงในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.): แตะจอ = เปิดเสียง · เพลงตามที่ · ตั้งค่าระดับเสียง · เก็บในเครื่อง (ผู้ออกแบบ 8 ธ.ค.): อาหารจากคลังใส่เป้ · แตะอาหารบนแถบด่วน = กิน ⚡ · แตะของอื่น = เปิดเป้
// NODE_PATH=$(npm root -g) node tools/test/audio.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfau', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const clickAt = async fn => { const [x, y] = await ev(fn); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  const st = () => ev(() => ({ t: __kf.AU.track, v: __kf.AU.vol }));
  await p.mouse.click(195, 400); await W(800); let a = await st(); if (a.t !== 'farm') errs.push('ในฟาร์มต้องเล่นเพลงฟาร์ม ' + a.t);
  await ev(() => { __kf.S.lv = 6; __kf.mineEnter(1) }); await W(300); await ev(() => document.querySelector('#modal [data-ef="1"]').click()); await W(800); a = await st(); console.log('เหมือง', a.t); if (a.t !== 'mine') errs.push('ในเหมืองต้องเล่นเพลงเหมือง ' + a.t);
  await ev(() => __kf.mineLeave && __kf.mineLeave()); await W(800); a = await st(); if (a.t !== 'farm') errs.push('ออกเหมืองต้องกลับเพลงฟาร์ม ' + a.t);
  await ev(() => __kf.nav('set')); await W(400);
  if (!(await ev(() => document.querySelectorAll('#modal [data-vol]').length === 2))) errs.push('ตั้งค่าต้องมีแถบเพลง/เสียง');
  await p.screenshot({ path: OUT + '/au-set.png' });
  await ev(() => { const el = document.querySelector('#modal [data-vol="mus"]'); el.value = 0; el.oninput() }); await W(200);
  if (!(await ev(() => JSON.parse(localStorage.getItem('kealeefarm_vol')).mus === 0 && /ปิด/.test(document.querySelector('#modal [data-vn="mus"]').textContent)))) errs.push('ปิดเพลงต้องเก็บในเครื่อง');
  await p.reload(); await W(1500); if ((await st()).v.mus !== 0) errs.push('รีเฟรชแล้วต้องจำระดับเสียง');
  for (const k of ['tap', 'coin', 'harvest', 'levelup', 'quest', 'hit', 'win', 'lose', 'dig', 'ore', 'splash', 'fish', 'egg', 'eat', 'buy']) await ev(k => __kf.AU.sfx(k), k);
  await W(500);
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
