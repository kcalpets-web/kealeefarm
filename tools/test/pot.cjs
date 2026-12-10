// 🍲 หม้อยักษ์ในเบราว์เซอร์ (v0.54): เลือกวัตถุดิบ · ต้ม 1 ชม. · น้องทำงานที่หิวเดินมากิน · ครบเวลา = หยุด
// NODE_PATH=$(npm root -g) node tools/test/pot.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfpot', T = { '.html': 'text/html', '.js': 'text/javascript' };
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
  const pid = await ev(() => { const S = __kf.S; Object.assign(S.inv, { carrot: 300, wheat: 20 }); __kf.staffAll(); __kf.sync(); const w = __kf.potLogic.workers(S); return w.length ? w[0][1].id : -1 });
  if (pid < 0) errs.push('ต้องมีน้องทำงานอยู่'); if (!(await ev(() => __kf.S.objs.some(o => o.k === 'granary')))) errs.push('ฟาร์มต้องมีหม้อยักษ์');
  await ev(() => __kf.granaryPop()); await W(300); await shot('pot1-idle');
  if (!/หม้อยักษ์/.test(await modal()) || !(await vis('#modal [data-padd]'))) errs.push('แตะหม้อ = หน้า 🍲 หม้อยักษ์ มีปุ่ม ＋');
  await ev(() => document.querySelector('#modal [data-padd]').click()); await W(200);
  if (!(await vis('#modal [data-pk="carrot"]'))) errs.push('＋ ต้องมีแครอทให้เลือก');
  await ev(() => document.querySelector('#modal [data-pk="carrot"]').click()); await W(200); await shot('pot2-pick');
  await ev(() => document.querySelector('#modal [data-pgo]').click()); await W(300); await shot('pot3-run');
  if (!(await ev(() => __kf.potLogic.active(__kf.S))) || !/กำลังต้ม/.test(await modal())) errs.push('กดทำอาหาร = เริ่มต้ม 1 ชม.');
  await close();
  /* น้องหิว → เดินมากิน */
  const c0 = await ev(i => { const S = __kf.S, p = S.pets.find(q => q.id === i); p.en = 5; const o = S.objs.find(o => o.k === 'granary'); __kf.view.lookAt(o.x + 1, o.z + 1, .8); return S.inv.carrot }, pid);
  await ev(() => __kf.potRun()); await W(1500); await shot('pot4-walk'); await W(2000); await shot('pot5-eat');
  const r = await ev(i => [__kf.S.pets.find(q => q.id === i).en, __kf.S.inv.carrot, __kf.S.stat.potfeed], pid);
  if (!(r[0] > 90) || !(r[1] < c0) || !(r[2] >= 1)) errs.push('น้องหิวต้องได้กินจนอิ่ม · หักแครอท ' + JSON.stringify([r, c0]));
  /* ครบเวลา = หยุด */
  await ev(() => { __kf.S.pot.end = Date.now() - 1; __kf.potRun() }); await W(300);
  if (await ev(() => !!__kf.S.pot) || !(await ev(() => !!__kf.S.potLast))) errs.push('ครบ 1 ชม. ต้องหยุดต้ม');
  await ev(() => __kf.granaryPop()); await W(300); if (!(await vis('#modal [data-padd]'))) errs.push('ต้มเสร็จแล้วกลับเป็นหน้าเลือก'); await close();
  /* v0.63 ⬆ อัปหม้อ: ขั้น 2 = ต้ม 2 ชม. · ของไม่พอ = ไม่อัป */
  { await ev(() => { const S = __kf.S; S.potLv = 0; S.inv.plank = 0; __kf.granaryPop() }); await W(300); await ev(() => document.querySelector('#modal [data-pup]').click()); await W(300); /* v0.71.1 ⬆ ซ้ายบน → หน้าอัป */
    await ev(() => document.querySelector('#modal [data-potup]').click()); await W(200); if (await ev(() => __kf.S.potLv || 0)) errs.push('ของไม่พอต้องอัปไม่ได้');
    await ev(() => { const S = __kf.S; Object.assign(S.inv, { plank: 20, brick: 10, coin: (S.inv.coin || 0) + 1000 }); __kf.granaryPop() }); await W(300); await ev(() => document.querySelector('#modal [data-pup]').click()); await W(300); await shot('pot7-up');
    await ev(() => document.querySelector('#modal [data-potup]').click()); await W(300); await shot('pot8-lv2');
    const r = await ev(() => { const S = __kf.S, P = __kf.potLogic; delete S.pot; S.inv.carrot = (S.inv.carrot || 0) + 5; P.start(S, 'carrot'); const h = (S.pot.end - S.pot.st) / 3600e3; delete S.pot; return [S.potLv, S.inv.plank, h, /ขั้น 2/.test(document.getElementById('modal').innerText)].join() });
    if (r !== '1,0,2,true') errs.push('อัปหม้อขั้น 2 = 2 ชม. ' + r); await close() }
  /* v0.59 ไอคอนเหนือหัวน้องว่างงาน: 💤 ไม่มีงาน · 📦 เต็ม · 😫 หมดแรง · แตะ = หน้างาน */
  { const r = await ev(() => { const S = __kf.S, fs = Object.keys(S.jobs).find(k => k.startsWith('field:')), o = S.objs.find(q => q.id === +fs.split(':')[1]); o.q = []; const a = __kf.petWhy(fs)[1];
      __kf.craftLogic.enqueue(S, o.id, 'g_carrot'); const b = __kf.petWhy(fs); o.q[0].end = Date.now() - 1; const c = __kf.petWhy(fs)[1]; S.pets.find(p => p.id === S.jobs[fs].pets[0]).en = 0; delete o.q[0].end; o.q[0].left = 1e5; const d = __kf.petWhy(fs)[1]; return [a, b, c, d, fs].join() });
    if (!r.startsWith('💤,,📦,😫')) errs.push('petWhy ' + r); await W(2500); await shot('pot6-why');
    if (!(await ev(() => document.querySelectorAll('.pwhy').length >= 1))) errs.push('ต้องมีไอคอนเหนือหัวน้องว่างงาน');
    await ev(() => document.querySelector('.pwhy').click()); await W(300); if (!(await ev(() => document.getElementById('modal').classList.contains('on')))) errs.push('แตะไอคอน = เปิดหน้างาน'); await close() }
  /* v0.56 เซฟเก่ามีเกรด → รวมเป็นชนิดเดียว */
  { const r = await ev(() => { const s = { inv: { carrot: 2, carrot_q1: 3, carrot_q4: 1, copper_q2: 5, cg_ruby_q3: 1 }, bag: { sl: [{ k: 'f_crab_q2', n: 4 }] }, pets: [{ id: 1, eq: { ring: 'j_ring_ruby_q2' } }], ord: { list: [{ lines: [{ k: 'carrot', n: 2, q: 1 }] }] }, objs: [] }; __kf.v56Mig(s);
      return [s.inv.carrot, s.inv.copper, s.inv.cg_ruby, Object.keys(s.inv).some(k => /_q\d$/.test(k)), s.bag.sl[0].k, s.pets[0].eq.ring, s.ord.list[0].lines[0].q === undefined].join() });
    if (r !== '6,5,1,false,f_crab,j_ring_ruby,true') errs.push('ย้ายเซฟเกรด → ชนิดเดียว ' + r) }
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
