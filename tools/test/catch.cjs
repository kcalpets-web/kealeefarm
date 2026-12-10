// 🃏 จับภูตป่าในเบราว์เซอร์ (v0.50): การ์ดฟรี 3 · 📖 สมุดการ์ด · ครั้งแรกสำเร็จแน่ · ได้น้อง (ไม่เข้าทีม) · พลาด = การ์ดหาย · ไม่มีการ์ด = ไม่ขึ้นหน้าจับ
// NODE_PATH=$(npm root -g) node tools/test/catch.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfcat', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const tapAt = async (fn, a) => { const [x, y] = await ev(fn, a); await p.mouse.click(x, y) };

  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(500);
  if ((await ev(() => __kf.S.inv.card1)) !== 3) errs.push('ต้องได้การ์ดธรรมดาฟรี 3');
  if (await ev(() => __kf.S.objs.some(o => o.k === 'pen'))) errs.push('ฟาร์มใหม่ต้องไม่มีคอก');
  const sp = await ev(() => { const S = __kf.S; return __kf.catchLogic && [9, 10, 11, 12, 13, 14].find(i => !__kf.petLogic.has(S, i)) });
  const team0 = await ev(() => JSON.stringify(__kf.S.team));
  await ev(sp => { __kf.catchAsk(sp) }, sp); await W(400); await shot('c1-ask');
  if (!/100%/.test(await modal())) errs.push('ครั้งแรกต้อง 100%');
  await ev(() => document.querySelector('#modal [data-cg="card1"]').click()); await W(500); await shot('c2a-bar');
  if (!(await ev(() => !!document.querySelector('#modal .cbar .g1') && !!document.querySelector('#modal .cbar .g2')))) errs.push('ต้องมีแถบจังหวะ (ทอง/เขียว)');
  const nx = await ev(() => document.getElementById('cNd').style.left); await W(300);
  if (nx === await ev(() => document.getElementById('cNd').style.left)) errs.push('เข็มต้องวิ่ง');
  await ev(() => document.querySelector('#modal .btn[data-stop]').click()); await W(200); await shot('c2b-stop');
  if (!/โอกาส|ทอง|เขียว/.test(await modal())) errs.push('หยุดแล้วต้องบอกผล');
  await W(4800); await shot('c2-caught');
  if (!(await ev(sp => __kf.petLogic.has(__kf.S, sp), sp))) errs.push('จับแล้วต้องได้น้อง');
  if ((await ev(() => JSON.stringify(__kf.S.team))) !== team0) errs.push('น้องที่จับต้องไม่เข้าทีม');
  if ((await ev(() => __kf.S.inv.card1)) !== 2) errs.push('ใช้การ์ดแล้วต้องเหลือ 2');
  if (!(await ev(() => !!document.querySelector('#modal .pcard.big')))) errs.push('จับได้ต้องโชว์การ์ด');
  await ev(() => document.querySelector('#modal [data-alb]').click()); await W(500); await shot('c2b-album');
  if (!(await ev(sp => !!document.querySelector(`#modal .agrid .pcard:not(.off)[data-ac2="${sp}"]`) || /สมุดการ์ด/.test(document.getElementById('modal').innerText), sp))) errs.push('ต้องเปิดสมุดการ์ดได้');
  /* ครั้งต่อไป: บังคับพลาด */
  const sp2 = await ev(s => [20, 21, 22, 23, 24, 25].find(i => !__kf.petLogic.has(__kf.S, i)), 0);
  await ev(sp => { window.__r = Math.random; Math.random = () => .999; __kf.catchAsk(sp) }, sp2); await W(300);
  await ev(() => document.querySelector('#modal [data-cg="card1"]').click()); await W(300);
  await ev(() => document.querySelector('#modal .cbar').click()); await W(4800); await shot('c3-miss');
  if (!/หลุด/.test(await modal())) errs.push('พลาดต้องบอกหลุด');
  if ((await ev(() => __kf.S.inv.card1)) !== 1) errs.push('พลาดต้องเสียการ์ด');
  await ev(() => { Math.random = window.__r; document.querySelector('#modal [data-cx]').click() }); await W(300);
  await ev(() => { __kf.S.inv.card1 = 0; __kf.catchAsk(30) }); await W(300);
  if (await ev(() => /จับ/.test(document.getElementById('modal').innerText) && document.querySelector('#modal [data-cg]'))) errs.push('ไม่มีการ์ดต้องไม่ขึ้นหน้าจับ');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
