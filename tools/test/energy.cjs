// ⚡ พลังงานในเบราว์เซอร์ (ผู้ออกแบบ 8 ธ.ค.): หลอด ⚡ บนจอ · กินอาหาร · 🪑 นั่งม้านั่งในฟาร์ม · 🛏️ นอนเตียงในบ้าน · ตกปลาใช้ ⚡
// NODE_PATH=$(npm root -g) node tools/test/energy.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfen', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), W = s => p.waitForTimeout(s);
  const vis = sel => ev(s => { const e = document.querySelector(s); return !!(e && e.offsetParent && getComputedStyle(e).display !== 'none') }, sel);
  const tapAt = async (fn, a) => { const [x, y] = await ev(fn, a); await p.mouse.click(x, y) };
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await W(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await W(800);
  /* หลอด ⚡ บนจอฟาร์ม */
  const en0 = await ev(() => document.querySelector('#hud .enV').textContent); if (en0 !== '100') errs.push('เริ่มเกม ⚡ ต้องเต็ม 100: ' + en0);
  /* กินอาหาร */
  await ev(() => { const S = __kf.S; S.en = { v: 20, t: Date.now() }; S.food.cake = 2 }); await W(600);
  await ev(() => document.querySelector('#hud [data-a="en"]').click()); await W(300); await shot('e1-pop');
  if (!/พลังงาน 20\/100/.test(await modal())) errs.push('ป๊อปอัป ⚡ ต้องโชว์ 20/100');
  await ev(() => document.querySelector('#modal [data-eat="cake"] .btn').click()); await W(300);
  const ate = await ev(() => [__kf.energy.val(__kf.S), __kf.S.food.cake]); if (!(ate[0] > 20) || ate[1] !== 1) errs.push('กินเค้กต้องได้ ⚡ และเค้กลด: ' + ate);
  await ev(() => document.querySelector('#modal [data-x]').click()); await W(200);
  /* 🪑 ม้านั่งในฟาร์ม: แตะ → ไอคอนนั่งพัก → เดินไป → นั่ง → ฟื้นเร็วขึ้น */
  const bench = await ev(() => { const S = __kf.S, L = __kf.logic; S.lv = Math.max(S.lv, 4); S.inv.wood += 20; const f = __kf.view.farmerTile(); let at = null;
    for (let d = 2; d < 9 && !at; d++) for (let x = -d; x <= d && !at; x++) for (const z of [-d, d]) if (!at && L.canPlace(S, 'bench', f[0] + x, f[1] + z, 0)) at = [f[0] + x, f[1] + z];
    const o = L.place(S, 'bench', at[0], at[1], 0).o; __kf.view.sync(); return o.id });
  await W(500);
  await tapAt(id => { const o = __kf.S.objs.find(q => q.id === id), [cx, cz] = __kf.view.nodePos(o), [x, y] = __kf.view.toScreen(cx, .3, cz), r = document.getElementById('ov').getBoundingClientRect(); return [x + r.left, y + r.top] }, bench); await W(400);
  const om = await ev(() => [...document.querySelectorAll('.omenu .gatebtn')].map(e => e.innerText).join('|')); if (!/นั่งพัก/.test(om)) errs.push('แตะม้านั่งต้องมีไอคอนนั่งพัก: ' + om);
  await ev(() => document.querySelector('.omenu .gatebtn').click());
  for (let i = 0; i < 40 && !(await ev(() => __kf.view.rest)); i++) await W(250);
  const r1 = await ev(() => __kf.view.rest); if (!r1 || r1.pose !== 'sit' || r1.mul !== 2) errs.push('ต้องนั่งม้านั่ง (×2): ' + JSON.stringify(r1));
  if (await ev(() => __kf.view.idle())) errs.push('นั่งอยู่ คนงานต้องไม่ถือว่าว่าง');
  await ev(() => { __kf.S.en = { v: 30, t: Date.now() } }); await W(3000); await shot('e2-bench');
  const v1 = await ev(() => __kf.energy.cur(__kf.S)); if (!(v1 > 30 + 3 * 1.5 / 72)) errs.push('นั่งพักต้องฟื้นเร็วกว่าปกติ: ' + v1);
  if (!(await vis('.zz'))) errs.push('นั่งพักต้องมีป้าย ⚡ เหนือหัว');
  /* แตะพื้น = ลุก */
  await p.mouse.click(195, 300); await W(400); if (await ev(() => __kf.view.rest)) errs.push('แตะพื้นแล้วต้องลุก'); if (await vis('.zz')) errs.push('ลุกแล้วป้ายต้องหาย');
  /* 🛏️ เตียงในบ้าน: แตะ → เดินไป → นอน */
  await ev(() => { const S = __kf.S, H = __kf.homeLogic; S.lv = Math.max(S.lv, 3); S.inv.coin += 2000; H.buy(S, 'bed') }); await ev(() => __kf.enterHome()); await W(800);
  const bed = await ev(() => { const S = __kf.S, H = __kf.homeLogic; for (let x = 1; x < 6; x++) for (let z = 1; z < 5; z++) { const o = H.place(S, 'bed', x, z, 0); if (o) { __kf.home.sync(); return o.id || [x, z] } } return null });
  if (!bed) errs.push('วางเตียงไม่ได้'); await W(400);
  await tapAt(() => { const H = __kf.homeLogic, o = H.ensure(__kf.S).objs.find(q => q.k === 'bed'), [x, y] = __kf.home.toScreen(o.x + .5, .5, o.z + 1), r = document.getElementById('ov').getBoundingClientRect(); return [x + r.left, y + r.top] });
  for (let i = 0; i < 40 && !(await ev(() => __kf.home.rest)); i++) await W(250);
  const r2 = await ev(() => __kf.home.rest); if (!r2 || r2.pose !== 'lie' || r2.mul !== 6) errs.push('ต้องนอนเตียง (×6): ' + JSON.stringify(r2));
  await W(800); await shot('e3-bed');
  if (!(await ev(() => document.querySelector('#homeHud .enV').textContent))) errs.push('ในบ้านต้องเห็น ⚡');
  await ev(() => document.querySelector('#homeHud [data-hv="exit"]').click()); await W(600); if (await ev(() => __kf.home.rest)) errs.push('ออกจากบ้านต้องลุก');
  /* 🎣 ตกปลาใช้ ⚡2 · ไม่พอ = เด้งป๊อปอัป */
  await ev(() => { const S = __kf.S, b = __kf.beachLogic.ensure(S); b.fix = ['pier', 'hut']; b.seen = 1; S.boat = S.boat || 1 }); await ev(() => __kf.beachEnter()); await W(1500);
  await ev(() => __kf.bch.tp(1.2, -3.6)); await W(500);
  await ev(() => { __kf.S.en = { v: 1, t: Date.now() }; __kf.beachFish() }); await W(300);
  if (!/พลังงาน/.test(await modal()) || await ev(() => __kf.bch.fishing)) errs.push('⚡ ไม่พอ ต้องไม่ตกปลาและเด้งป๊อปอัป'); await shot('e4-beach-low');
  await ev(() => { document.getElementById('modal').classList.remove('on'); __kf.S.en = { v: 50, t: Date.now() }; __kf.beachFish() }); await W(300);
  const v2 = await ev(() => __kf.energy.val(__kf.S)); if (v2 !== 48 || !(await ev(() => __kf.bch.fishing))) errs.push('ตกปลาต้องใช้ ⚡2: ' + v2);
  if ((await ev(() => document.querySelector('#beachHud .enV').textContent)) === '') errs.push('ชายหาดต้องเห็น ⚡'); await W(600); await shot('e5-beach');
  console.log(errs.length ? '❌ ' + errs.join('\n') : '✅ ผ่าน'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
