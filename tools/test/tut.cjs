// 🎓 สอนเล่น v0.61: บอทแตะตามลูกศรสอนเล่นจนจบ (เหมือนผู้เล่นใหม่) + ทดสอบข้าม · NODE_PATH=$(npm root -g) node tools/test/tut.cjs <outdir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/kftut', T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const ok = (c, m) => { if (!c) errs.push(m) };
  async function start(p) {
    p.on('pageerror', e => errs.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' '))); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
    await p.goto('http://kf.local/kealeefarm/'); await p.waitForTimeout(1200); await p.click('[data-l="guest"]'); await p.waitForTimeout(400); await p.fill('#nm', 'น้อง'); await p.click('#goB'); await p.waitForTimeout(700);
    await p.click('[data-st="0"]'); await p.click('#stGo'); await p.waitForTimeout(2600); await p.click('#hOk').catch(() => {}); await p.waitForTimeout(500);
  }
  const p = await ctx.newPage(), ev = (f, a) => p.evaluate(f, a); let sn = 0;
  const shot = async n => { const f = `${String(++sn).padStart(2, '0')}-${n}`; await p.screenshot({ path: `${OUT}/${f}.png` }); console.log('📸', f) };
  await start(p); if (errs.length) console.log('errs after start', errs);
  ok(await ev(() => !!__kf.S.tut && __kf.tutId() === 'adv'), 'ฟาร์มใหม่ต้องเริ่มสอนเล่น');
  ok(await ev(() => __kf.S.objs.some(o => o.k === 'field' && o.wild) && __kf.S.objs.some(o => o.k === 'granary' && o.wild)), 'สอนเล่น v0.70: แปลง/หม้อวางรอแบบรก (ถางเอง)');
  ok(await ev(() => document.getElementById('qCard').style.display === 'none'), 'สอนเล่นต้องซ่อนเควส');
  let last = '', last2 = '', same = 0, t0 = Date.now();
  while (Date.now() - t0 < 480000) {
    const s = await ev(() => { const a = document.querySelector('.tutA'), B = document.getElementById('tutB'); return { id: __kf.S.tut ? __kf.tutId() : 'done', txt: B && B.style.display !== 'none' ? B.innerText : '', a: a && a.style.display !== 'none' ? [parseFloat(a.style.left), parseFloat(a.style.top), a.style.transform] : null, cine: !!document.querySelector('.bCine'), hatch: document.getElementById('hatch').classList.contains('on') } });
    if (s.id === 'done') break;
    if (s.id !== last) { console.log('▶', s.id, '·', s.txt.replace(/\s+/g, ' ').slice(0, 70)); last = s.id; same = 0; await p.waitForTimeout(300); await shot(s.id) }
    if (s.id === 'team' && s.txt !== last2) { last2 = s.txt; await p.waitForTimeout(300); await shot('team-' + sn) } /* ภาพทุกขั้นย่อยของจัดทีม */
    if (s.cine) { await p.click('.bCine b').catch(() => {}); await p.waitForTimeout(1500); continue }
    if (s.a && !/rotate\((0|180)deg\)/.test(s.a[2])) { const [x, y] = s.a, cx = 195, cy = 422; await p.mouse.click(cx + (x - cx) * .6, cy + (y - cy) * .6); await p.waitForTimeout(900); continue } /* เป้าอยู่นอกจอ = แตะพื้นไปทางลูกศร */
    if (s.a) { const [x, y, tr] = s.a, up = /180deg/.test(tr), dy = /rotate\(0deg\)/.test(tr) ? 12 + [0, 0, 25, 40][same % 4] : up ? -12 : 0; if (await p.$('.pmenu')) await p.mouse.click(20, 780); /* น้องเดินมาบังเป้า → ปิดเมนูน้องแล้วแตะต่ำลง */ await p.mouse.click(x, y + dy); await p.waitForTimeout(700) } else await p.waitForTimeout(400);
    if (++same > 120) { errs.push('ค้างที่ขั้น ' + s.id); await shot('stuck-' + s.id); break }
  }
  await p.waitForTimeout(1200); await shot('end');
  const S = await ev(() => { const S = __kf.S; return { tut: S.tut, done: S.tutDone, pets: S.pets.map(p => p.sp), objs: S.objs.map(o => o.k), pot: !!S.pot, team: S.team.length, qd: S.qd, wood: S.inv.wood, jobs: Object.keys(S.jobs || {}) } });
  ok(!S.tut && S.done, 'สอนเล่นต้องจบ'); ok(S.pets.includes(7) && S.pets.includes(34) && S.pets.length >= 5, 'ต้องได้ภูต 2 ตัว + น้องจากไข่ 2 ใบ ' + S.pets); ok(S.team === 2, 'จัดทีมแล้วทีมต้องมี 2 ตัว ' + S.team);
  ok(['field', 'cardbench', 'mill', 'granary'].every(k => S.objs.includes(k)), 'ต้องสร้างครบ ' + S.objs); ok(S.pot, 'ต้องต้มหม้อ'); ok(S.qd.includes('cardbench') && S.qd.includes('catch'), 'เควสที่สอนแล้วต้องผ่าน');
  ok(await ev(() => /จบสอนเล่น/.test(document.getElementById('modal').innerText)), 'ต้องมีป๊อปจบสอนเล่น');
  ok(await ev(() => !document.getElementById('tutB')), 'จบแล้วต้องไม่มีกล่องสอน');
  /* ข้ามสอนเล่น */
  const p2 = await ctx.newPage(); await p2.addInitScript(() => localStorage.clear()); await start(p2);
  await p2.click('#tutB .tutS'); await p2.waitForTimeout(300); await p2.click('#modal [data-tsk]'); await p2.waitForTimeout(800); await p2.screenshot({ path: `${OUT}/skip.png` });
  const S2 = await p2.evaluate(() => { const S = __kf.S; return { tut: S.tut, pets: S.pets.map(p => p.sp), objs: S.objs.map(o => o.k), egg: (S.eggs || {}).egg } });
  ok(!S2.tut && S2.pets.includes(7) && S2.pets.includes(34) && S2.egg === 2 && ['field', 'cardbench', 'mill', 'granary'].every(k => S2.objs.includes(k)), 'ข้ามแล้วต้องได้ของครบ ' + JSON.stringify(S2));
  await b.close();
  if (errs.length) { console.log('❌', [...new Set(errs)].join('\n')); process.exit(1) } console.log('✅ ผ่าน');
})();
