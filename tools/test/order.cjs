// 📋 ออเดอร์รายวันในเบราว์เซอร์ (ผู้ออกแบบ 7 ธ.ค.)
// NODE_PATH=$(npm root -g) node tools/test/order.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfo', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText);
  await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); /* ปิดคนงานอัตโนมัติ (ทดสอบแบบสั่งเอง) */ await p.waitForTimeout(600);
  await ev(() => { const S = __kf.S; S.lv = 6; __kf.orderLogic.ensure(S); S.ord.list = [{ who: '👴 ผู้ใหญ่บ้านต้นกล้า', lines: [{ k: 'carrot', n: 5 }], done: 0 }, { who: '🧒 หนูน้อยเมล็ดถั่ว', lines: [{ k: 'carrot', n: 2 }, { k: 'wood', n: 4 }], done: 0 }, { who: '👵 ป้าแปลงผัก', lines: [{ k: 'kibble', n: 3 }], done: 0 }];
    S.inv.carrot = 7; S.inv.wood = 10; S.food.kibble = 0; __kf.save(); __kf.hud && __kf.hud() });
  await ev(() => document.querySelector('[data-tab="farm"]').click()); await p.waitForTimeout(400);
  if ((await ev(() => (document.querySelector('#nav [data-tab="ord"] .nb') || {}).textContent)) !== '2') errs.push('ปุ่ม 📋 ต้องมีเลข 2 (ส่งได้ 2 ใบ)');
  await ev(() => document.querySelector('#nav [data-tab="ord"]').click()); await p.waitForTimeout(300); await shot('o1-orders');
  if (await ev(() => !document.querySelector('#modal [data-ogo="2"]').classList.contains('off'))) errs.push('ใบที่ของไม่ครบต้องกดส่งไม่ได้');
  const c0 = await ev(() => __kf.S.inv.coin); await ev(() => document.querySelector('#modal [data-ogo="0"]').click()); await p.waitForTimeout(200);
  await ev(() => document.querySelector('#modal [data-ogo="1"]').click()); await p.waitForTimeout(300); await shot('o2-sent');
  if (!(await ev(c0 => __kf.S.inv.coin > c0 && __kf.S.inv.carrot === 0 && __kf.S.inv.wood === 6 && __kf.S.ord.list[0].done && __kf.S.ord.list[1].done, c0))) errs.push('ส่งของไม่สำเร็จ / หักของผิด');
  await ev(() => { __kf.S.food.kibble = 3 }); await ev(() => __kf.orderPop()); await p.waitForTimeout(200); const g0 = await ev(() => __kf.S.inv.gem);
  await ev(() => document.querySelector('#modal [data-ogo="2"]').click()); await p.waitForTimeout(300); await shot('o3-all');
  if ((await ev(() => __kf.S.inv.gem)) !== g0 + 10) errs.push('ส่งครบ 3 ใบต้องได้ 💎10');
  if (!/ส่งครบ 3 ใบแล้ว/.test(await modal())) errs.push('ต้องแสดงว่าได้โบนัสแล้ว');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
