// 🌸 โหมด cozy ทดลอง (ลิงก์ /cozy/ · ผู้ออกแบบ 11 ธ.ค.): เซฟแยก · จุดเก็บของบนเกาะ · ซ่อมด้วยของในเกาะ → ได้ของแต่งเข้าคลัง · ร้านไม่มีของแต่งจากเกาะ · มอนสเตอร์ 5 ตัวไม่ไล่ · สู้ไม่จับเวลา
// NODE_PATH=$(npm root -g) node tools/test/cozy.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kfcozy', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1; window.__kfNoHelp = 1; window.__kfNoHint = 1 });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  const shot = async n => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log('📸', n) }, ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').innerText), ok = (c, m) => { if (!c) errs.push(m) };
  await p.goto('http://kf.local/kealeefarm/cozy/'); await p.waitForTimeout(1500);
  ok((await p.title()).includes('Cozy'), 'ชื่อหน้าไม่ใช่ Cozy');
  await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700); await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk'); await ev(() => { if (__kf.S) __kf.S.noAuto = 1 }); await p.waitForTimeout(600);
  await ev(() => { const S = __kf.S; S.lv = 10; for (const q of S.pets) q.lv = 30; __kf.petLogic.gain(S, 3); for (const q of S.pets) q.lv = 30; S.team = S.pets.slice(0, 3).map(q => q.id); __kf.save(S) });
  await shot('00-farm');
  ok(await ev(() => !!localStorage.getItem('kealeefarm_save_v1_cozy') && !localStorage.getItem('kealeefarm_save_v1')), 'เซฟ cozy ไม่แยก');
  await ev(() => document.querySelector('[data-tab="adv"]').click()); await p.waitForTimeout(2500); await p.click('.bCine b').catch(() => {}); await p.waitForTimeout(1500);
  ok(await ev(() => !!__kf.isl && __kf.isl.kid === 'k1'), 'ไม่เข้าเกาะ');
  ok(await ev(() => __kf.iv.mobs().length === 5), 'มอนสเตอร์ต้องเหลือ 5 ตัว: ' + await ev(() => __kf.iv.mobs().length));
  const G = await ev(() => __kf.islLogic.gatherSpots('k1')); ok(G.length === 12, 'จุดเก็บต้องมี 12 จุด');
  await shot('01-enter');
  // 🧺 เก็บของ: เปิดหมอกรอบจุดแรก แล้วเดินไปเก็บ
  const g = G[0]; await ev(([x, z]) => { __kf.islLogic.reveal(__kf.S, 'k1', x, z, 4); __kf.iv.fogSync(); __kf.iv.tp(x + .8, z + .8); __kf.iv.grace(9) }, [g.x, g.z]); await p.waitForTimeout(400); await shot('02-gather-near');
  const n0 = await ev(k => __kf.S.inv[k] || 0, g.mat);
  await ev(g => __kf.iv.goTo({ t: 'gat', id: g.id, p: [g.x, g.z], y: .4 }), g); await p.waitForFunction(k => (__kf.S.inv[k] || 0) > 0, g.mat, { timeout: 8000 }).catch(() => {});
  const n1 = await ev(k => __kf.S.inv[k] || 0, g.mat); ok(n1 - n0 >= 2 && n1 - n0 <= 3, `เก็บแล้วต้องได้ 2–3 ชิ้น (${n1 - n0})`); await p.waitForTimeout(300); await shot('03-gathered');
  ok(await ev(() => __kf.isl.gat.size === 1), 'ไม่จำว่าเก็บแล้ว');
  ok(await ev(() => __kf.logic.counted('im_straw') === false), 'ของเก็บบนเกาะต้องไม่กินช่อง');
  // 🔨 ซ่อมด้วยของในเกาะ → ได้ของแต่งเข้าคลัง
  await ev(() => { const S = __kf.S; __kf.stageLogic.record(S, 'k1', 1, 3); S.inv.im_straw = 20; S.inv.im_clover = 20; S.inv.im_bloom = 20; S.inv.coin = 0; S.inv.wood = 0; S.inv.fiber = 0 });
  await ev(() => { __kf.islLogic.reveal(__kf.S, 'k1', -6.4, 5.6, 5); __kf.iv.fogSync(); const r = __kf.islLogic.near(__kf.S, 'k1', [-6.4, 5.6], __kf.iv.pos); __kf.iv.tp(r.x, r.z) }); await p.waitForTimeout(300);
  await ev(() => __kf.islArrive({ t: 'fix', id: 'house' })); await p.waitForFunction(() => document.getElementById('modal').classList.contains('on'), null, { timeout: 8000 }).catch(() => {});
  ok((await modal()).includes('หาได้บนเกาะ'), 'หน้าซ่อมต้องบอกของในเกาะ: ' + (await modal()).slice(0, 80)); await shot('04-fix');
  await p.click('[data-fix]'); await p.waitForTimeout(1200); await p.waitForFunction(() => !__kf.iv.cine, null, { timeout: 12000 }).catch(() => errs.push('คัตซีนซ่อมไม่จบ'));
  await p.waitForTimeout(600); await shot('05-fixed'); ok((await modal()).includes('ชิ้นเดียว'), 'ซ่อมเสร็จไม่บอกว่าได้ของ');
  ok(await ev(() => (__kf.S.store || {}).pumpkinHouse === 1 && __kf.S.inv.im_straw < 20), 'ซ่อมแล้วต้องได้ของแต่งเข้าคลัง + หักของ');
  ok(await ev(() => __kf.S.inv.coin === 0), 'ซ่อมต้องไม่ใช้เงิน'); await p.click('#modal [data-x]').catch(() => {});
  // ⚔️ เดินชนมอนสเตอร์ = สู้ · ไม่จับเวลา
  const m0 = (await ev(() => __kf.iv.mobs()))[0]; await ev(([x, z]) => { __kf.islLogic.reveal(__kf.S, 'k1', x, z, 3); __kf.iv.fogSync(); __kf.iv.grace(0); __kf.iv.tp(x + 2.2, z) }, [m0.x, m0.z]); await p.waitForTimeout(1500);
  ok(await ev(() => !__kf.bat), 'มอนสเตอร์ต้องไม่วิ่งไล่');
  await p.waitForFunction(() => { if (__kf.bat) return true; const m = __kf.iv.mobs()[0]; __kf.iv.tp(m.x, m.z); return false }, null, { timeout: 6000, polling: 200 }).catch(() => errs.push('เดินชนมอนสเตอร์แล้วไม่สู้'));
  if (await ev(() => !!__kf.bat)) { ok(await ev(() => __kf.bat.lim === 0), 'cozy ต้องไม่จับเวลา'); await p.waitForTimeout(2500); await shot('06-battle') }
  await b.close();
  if (errs.length) { console.log('❌', errs.join('\n')); process.exit(1) } console.log('✅ ผ่าน');
})();
