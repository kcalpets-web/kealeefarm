// 🧑‍🌾 ไล่เล่นแบบผู้เล่นใหม่ตามเควส (ไม่แจกของ · ข้ามเวลาด้วย Date.now เลื่อน) · NODE_PATH=$(npm root -g) node tools/test/newplayer.cjs <outdir> [maxLv]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = process.argv[2] || '/tmp/np', MAXLV = +(process.argv[3] || 6), T = { '.html': 'text/html', '.js': 'text/javascript' };
fs.mkdirSync(OUT, { recursive: true }); const errs = [], log = [], notes = [];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { window.__kfNoTut = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; window.__kfNoEgEv = 1 }); /* ไม่สอนเล่น (ทดสอบระบบอื่น · สอนเล่นทดสอบที่ tut.cjs) */
  await ctx.route('http://kf.local/**', r => { let f = path.join(ROOT, new URL(r.request().url()).pathname.replace(/^\/kealeefarm/, '')); if (f.endsWith('/')) f += 'index.html'; r.fulfill({ body: fs.readFileSync(f), contentType: T[path.extname(f)] || 'application/octet-stream' }) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push('console: ' + m.text()));
  await p.addInitScript(() => { const n0 = Date.now; window.__dt = 0; Date.now = () => n0() + window.__dt; window.__kfNoHint = 1; window.__kfNoPick = 1; window.__kfNoCut = 1; let a = +(new URLSearchParams(location.search).get('seed') || 7); Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } });
  let sn = 0; const W = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a), modal = () => ev(() => document.getElementById('modal').classList.contains('on') ? document.getElementById('modal').innerText : '');
  const shot = async n => { const f = `${String(++sn).padStart(2, '0')}-${n}`; await p.screenshot({ path: `${OUT}/${f}.png` }); console.log('📸', f) };
  const tap = async (x, y) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up() };
  const st = () => ev(() => { const S = __kf.S, q = __kf.logic.quest(S); return { q: q && q.id, t: q && q.t, ok: q && q.ok(S), lv: S.lv, xp: S.xp, coin: S.inv.coin, gem: S.inv.gem, wood: S.inv.wood || 0, stone: S.inv.stone || 0, fiber: S.inv.fiber || 0, plank: S.inv.plank || 0, pets: S.pets.length, cards: (S.inv.card1 || 0) + (S.inv.card2 || 0) + (S.inv.card3 || 0), hrs: +(window.__dt / 36e5).toFixed(1) } });
  const skip = async ms => { await ev(ms => { window.__dt += ms }, ms); await W(1200) };
  const closeAll = async () => { for (let i = 0; i < 5; i++) { const ok = await ev(() => { const m = document.getElementById('modal'); if (!m.classList.contains('on')) return false; const x = m.querySelector('[data-x],[data-back],[data-cx],[data-jb]'); if (x) x.click(); return !!x }); if (!ok) break; await W(300) } };
  const claim = async () => { const s = await st(); if (!s.ok) return false; await closeAll(); if (!(await ev(() => !!document.getElementById('qCard').offsetParent))) return false; await ev(() => document.getElementById('qCard')?.click()); await W(500); await closeAll(); log.push(`✅ ${s.q} · Lv ${s.lv} · 🪙${s.coin} 💎${s.gem} 🪵${s.wood} 🪨${s.stone} 🌿${s.fiber} · ~${s.hrs} ชม.`); console.log(log[log.length - 1]); return true };
  const objScr = (k, y = .3) => ev(([k, y]) => { const o = (__kf.S.objs.find(o => o.k === k && !o.wild) || __kf.S.objs.find(o => o.k === k)); if (!o) return null; const [x, z] = __kf.view.nodePos(o), r = document.getElementById('ov').getBoundingClientRect(), q = __kf.view.toScreen(x, y, z); return [q[0] + r.left, q[1] + r.top] }, [k, y]);
  const tapObj = async k => { await ev(k => { const o = (__kf.S.objs.find(o => o.k === k && !o.wild) || __kf.S.objs.find(o => o.k === k)); __kf.view.teleport(o.x - .5, o.z + 3.5) }, k); await W(900); const s = await objScr(k); if (!s) return false; await tap(...s); await W(600); let ob = await p.$('.omenu [data-ob="0"]'); if (!ob && !(await p.$('#modal.on'))) { notes.push('แตะ ' + k + ' ไม่โดน → เปิดตรง'); await ev(k => __kf.onObjTap(__kf.S.objs.find(o => o.k === k && !o.wild) || __kf.S.objs.find(o => o.k === k)), k); await W(500); ob = await p.$('.omenu [data-ob="0"]') } if (ob) { await ob.click().catch(() => {}); await W(500) } return true };
  const tapDeb = async ks => { const t = await ev(ks => { const S = __kf.S, [px, pz] = __kf.view.farmerPos(), F = __kf.logic, from = [Math.floor(px), Math.floor(pz)];
      const busy = d => S.objs.some(o => o.k === 'field' && d.x >= o.x - 1 && d.x <= o.x + 3 && d.z >= o.z - 1 && d.z <= o.z + 5) /* น้องทำงานยืนหน้าแปลง = แตะโดนน้อง */, d = S.debris.filter(d => ks.includes(d.k) && !busy(d) && F.pathTo(S, from, F.around(S, d))).sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz))[0]; if (!d) return null; __kf.view.teleport(d.x + .5, d.z + 2.5); return d.id }, ks);
    if (!t) return false; await W(700); const s = await ev(id => { for (const e of document.querySelectorAll('.pwhy,.tmrw,.pbub')) e.style.pointerEvents = 'none'; /* ป้ายเวลา/ไอคอนน้องบังหญ้า */ const d = __kf.S.debris.find(d => d.id === id); const r = document.getElementById('ov').getBoundingClientRect(), q = __kf.view.toScreen(d.x + .5, .1, d.z + .5); return [q[0] + r.left, q[1] + r.top] }, t);
    await tap(...s); await W(400); const ob = await p.$('.omenu [data-ob="0"]'); if (ob) await ob.click(); await p.waitForFunction(id => !__kf.S.debris.some(d => d.id === id), t, { timeout: 15000 }).catch(() => notes.push('เคลียร์ไม่สำเร็จ ' + ks)); await W(300); return true };
  const arrow = () => ev(() => { const a = document.querySelector('.qArrow'); return !!(a && a.style.display !== 'none') });

  /* ---------- เริ่มเกม ---------- */
  await p.goto('http://kf.local/kealeefarm/'); await W(1200); await p.click('[data-l="guest"]'); await W(400); await p.fill('#nm', 'ใหม่'); await p.click('#goB'); await W(700);
  await shot('starter'); await p.click('[data-st="0"]'); await p.click('#stGo'); await W(2600); await shot('hatch'); await p.click('#hOk'); await W(800);
  await shot('farm-start'); console.log(JSON.stringify(await st()));
  /* debug: ส่งออกฟังก์ชันให้ขั้นต่อไป */
  global.H = { p, W, ev, modal, shot, tap, st, skip, closeAll, claim, objScr, tapObj, tapDeb, arrow, errs, log, notes };
  try { await require(path.join(__dirname, 'np', 'steps.cjs'))(global.H) } catch (e) { errs.push('สคริปต์หยุด: ' + e.message.split('\n')[0] + ' @ ' + ((e.stack || '').match(/steps\d*\.cjs:\d+/g) || []).join(' ')); await p.screenshot({ path: `${OUT}/zz-stop.png` }) }
  fs.writeFileSync(`${OUT}/log.txt`, [...log, '', '📝 หมายเหตุ', ...notes, '', '❌', ...errs].join('\n'));
  console.log('\n' + log.join('\n') + '\n📝 ' + notes.join('\n📝 ') + (errs.length ? '\n❌ ' + errs.slice(0, 10).join('\n') : ''));
  await b.close();
})();
