// ทดสอบตรรกะงานน้อง: node tools/test/job.mjs
import * as F from '../../src/farm/logic.js';
import * as JB from '../../src/job/logic.js';
import * as PL from '../../src/pets/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as POT from '../../src/pot/logic.js';
import { JOB } from '../../src/data/jobs.js';
import { SPECIES } from '../../src/data/pets.js';
import { ITEMS } from '../../src/data/farm.js';
import { BAIT } from '../../src/data/beach.js';
import { PICKS } from '../../src/data/smelt.js';
import { bandOf } from '../../src/data/mine.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const s = F.newFarm('งาน', {}, rnd); s.debris.splice(0); s.pets = []; s.team = []; s.seq = 100;
const sp = el => SPECIES.findIndex(q => q.el === el), mk = (el, lv = 1) => { const p = { id: ++s.seq, sp: sp(el), lv, exp: 0, b: 0, st: 0 }; s.pets.push(p); return p };
const t1 = mk('fire'), leaf = mk('leaf'), earth = mk('earth', 11), water = mk('water'); s.team = [t1.id];
// 🪵 โรงผลิตไม้: สร้างได้ตามเลเวล
s.inv.wood = 999; s.inv.stone = 999; s.inv.coin = 99999;
const mw = s.objs.find(o => o.k === 'mill'); ok(mw && mw.wild && JB.lockOf(s, 'mill:' + mw.id) && !F.place(s, 'mill', ...F.nearFree(s, 'mill', 2, 3, 0), 0), 'v0.70 โรงไม้มีในฟาร์มแล้ว สภาพรก · สร้างเพิ่มไม่ได้ · ยังส่งน้องไม่ได้');
const m1 = F.clearWild(s, mw.id); ok(m1.o && !JB.lockOf(s, 'mill:' + mw.id) && F.maxOf(s, 'mill') === 1, 'ถางแล้วใช้ได้ · มีหลังเดียวตลอด'); s.lv = 20;
const site = 'mill:' + m1.o.id, T = 1e12;
ok(JB.can(s, site, t1.id) === 'น้องในทีมสู้ส่งไม่ได้', 'น้องในทีมส่งไม่ได้');
ok(JB.assign(s, site, leaf.id, T) && !JB.assign(s, site, earth.id, T) && JB.slots(s, site) === 1, 'ขั้น 1 = น้อง 1 ตัว');
ok(PL.away(s, leaf.id) && !PL.setTeam(s, leaf.id, true), 'น้องทำงาน = เข้าทีมไม่ได้');
ok(JB.suitTag(site, leaf) === 2 && JB.suitTag(site, earth) === 1 && JB.suitTag(site, water) === 0 && Math.abs(JB.mulOf(site, earth) - 1.2 * 1.2) < 1e-9, 'ธาตุพืช เหมาะมาก ×1.5 · ดิน เหมาะ ×1.2 · เลเวล +2%/Lv');
/* ♾️ v0.55 โรงไม้ = ผลิตต่อเนื่องแบบแปลงผัก: เริ่มครั้งเดียว · ค้างได้ 100 · เต็ม = หยุด · เก็บ = ทำต่อ · อัปขั้น = เร็วขึ้น */
ok(JB.isSt(site) && CR.isLoop(m1.o) && Math.abs(JB.speed(s, site) - 1.5) < 1e-9, 'โรงไม้ = ผลิตต่อเนื่อง · พืช Lv1 เร็ว ×1.5');
{ const o = m1.o, per = 120e3 / 1.5; ok(CR.enqueue(s, o.id, 'w_wood', T, 7) && o.q[0].n === CR.FIELD_CAP, 'เริ่ม = ทำไปเรื่อยๆ ค้างได้ 100');
  ok(CR.doneN(o, T + per * 10 + 1) === 10, 'ได้ไม้ทีละชิ้นตามเวลา (10)'); const w0 = s.inv.wood; CR.collect(s, o.id, T + per * 10 + 1); ok(s.inv.wood === w0 + 10 && o.q.length === 1 && CR.doneN(o, T + per * 10 + 2) === 0, 'เก็บ 10 · ยังทำต่อ');
  ok(CR.doneN(o, T + 400 * 3600e3) === CR.FIELD_CAP, 'ทิ้งไว้นาน = ค้างเต็ม 100 แล้วหยุด'); const w1 = s.inv.wood; CR.collect(s, o.id, T + 400 * 3600e3); ok(s.inv.wood === w1 + 100 && CR.doneN(o, T + 400 * 3600e3 + 1) === 0 && o.q[0].end > T + 400 * 3600e3, 'เก็บ 100 · กลับมาผลิตต่อ');
  const g = CR.cancelRun(s, o.id, T + 400 * 3600e3 + per * 3 + 1); ok(g && g.wood === 3 && !o.q.length, 'หยุดตัดไม้ = เก็บที่ทำแล้ว (3)');
  CR.enqueue(s, o.id, 'w_wood', T + 401 * 3600e3); const e0 = o.q[0].end; ok(JB.upgrade(s, site, T + 401 * 3600e3) && Math.abs(JB.speed(s, site) - 1.5 * 1.25) < 1e-9 && o.q[0].end < e0 && JB.slots(s, site) === 1 && !JB.assign(s, site, earth.id, T + 401 * 3600e3), 'อัปขั้น 2 = เร็วขึ้น ×1.25 · น้อง 1 ตัว');
  o.q = [] }
ok(JB.upgrade(s, site) && JB.L(s, site).sp === 1.5 && !JB.upCost(s, site) && !JB.upgrade(s, site), 'ขั้น 3 สูงสุด เร็ว ×1.5');
{ const t = JSON.parse(JSON.stringify(s)), o = t.objs.find(q => q.k === 'mill'); o.q = [{ r: 'w_wood', n: 20, st: T, end: T + 20 * 80e3, tot: 20 * 120e3, sp: 1.5, paid: {} }]; ok(CR.loopMig(t, o, T) && o.q[0].n === 100 && Math.abs(o.q[0].end - (T + 100 * 80e3)) < 1e6 && !CR.loopMig(t, o, T), 'เซฟเก่า: งาน 20 ชิ้น → ผลิตต่อเนื่อง 100') }
{ const id0 = s.jobs[site].pets[0]; ok(JB.unassign(s, site, id0) && !PL.away(s, id0), 'เรียกน้องกลับ') }
{ s.jobs[site].pets.push(earth.id, 99999); ok(JB.trim(s, site) === 1 && s.jobs[site].pets.length === 1, 'เซฟเก่าน้องเกิน 1 = เรียกกลับ (trim)') }
{ const id0 = s.jobs[site].pets[0]; ok(!F.remove(s, m1.o.id) && !F.store(s, m1.o.id) && PL.away(s, id0), 'v0.70 รื้อ/เก็บโรงไม้ไม่ได้ (น้องยังทำงาน)') }
/* 🃏 v0.52 โต๊ะทำการ์ด: ขั้น 1 การ์ดธรรมดา · ขั้น 2 การ์ดเงิน · ขั้น 3 การ์ดทอง */
{ const c = F.newFarm('การ์ด', {}, rnd); c.lv = 3; Object.assign(c.inv, { wood: 999, stone: 999, plank: 99, brick: 99, fiber: 99, bar_ag: 9, bar_au: 9, bar_cu: 9, coin: 99999 }); c.pets = [{ id: 701, sp: sp('water'), lv: 1, exp: 0, b: 0, st: 0 }]; c.team = [];
  const pl = F.clearWild(c, c.objs.find(q => q.k === 'cardbench').id); ok(pl.o && F.atMax(c, 'cardbench'), 'ถางโต๊ะทำการ์ด (มี 1 ตัว)'); const o = pl.o, st = 'cardbench:' + o.id;
  ok(CR.recipesOf('cardbench').sort().join() === 'card1,card2,card3' && !CR.recipesOf('shed').includes('card1'), 'การ์ดทำที่โต๊ะทำการ์ดเท่านั้น');
  JB.assign(c, st, 701, T); ok(CR.why(c, o.id, 'card1') === null && CR.why(c, o.id, 'card2') === 'lock' && CR.maxN(c, 'card2', o) === 0, 'ขั้น 1 = การ์ดธรรมดา · การ์ดเงินล็อก');
  ok(JB.upgrade(c, st) && CR.why(c, o.id, 'card2') === null && CR.why(c, o.id, 'card3') === 'lock' && JB.L(c, st).card === 'card2', 'ขั้น 2 = ปลดการ์ดเงิน');
  ok(JB.upgrade(c, st) && CR.why(c, o.id, 'card3') === null && JB.cap(c, st) === 60, 'ขั้น 3 = ปลดการ์ดทอง · ความจุ 60') }
// ⛏️ เหมือง: แร่ตามระดับ · 💎/💠
{ const m = F.newFarm('เหมือง', {}, rnd); m.pets = [mk('earth')].map(p => (m.seq = 500, p)); m.team = []; m.inv.coin = 1e6; m.inv.stone = 999; m.inv.coal = 99; m.inv.bar_cu = 99; m.inv.bar_fe = 99; m.inv.bar_ag = 99; m.inv.bar_au = 99;
  const p = m.pets[0]; { const l0 = m.lv; m.lv = 1; ok(JB.can(m, 'mine', p.id) === 'ปลดล็อกที่ชาวสวน Lv 2', 'เหมืองล็อก Lv 2 (v0.76.4)'); m.lv = l0 } m.lv = 6; ok(JB.assign(m, 'mine', p.id, T) && JB.suitTag('mine', p) === 2, 'ส่งน้องดินขุดแร่ (เหมาะมาก)');
  /* ♾️ v0.55 เหมือง = ผลิตต่อเนื่อง (ของสุ่ม) ค้างได้ 100 */
  ok(JB.isSt('mine') && CR.isLoop(JB.landObj(m, 'mine')), 'เหมือง = ผลิตต่อเนื่อง');
  { const j = CR.enqueue(m, 'mine', 'm_dig', T, 50); ok(j && j.n === 100 && j.roll.length === 100, 'เริ่มขุด = ค้างได้ 100 (สุ่มของไว้)'); const g = CR.collect(m, 'mine', T + 40 * 3600e3), g0 = Object.keys(g).filter(k => k !== 'full');
    ok(g0.length && g0.every(k => k === 'gem' || k === 'coin' || k === 'spirit' || k === 'stone' || k === 'coal' || (ITEMS[k] && ITEMS[k].ore && ['copper'].includes(ITEMS[k].ob || k))) && m.stat.job_mine === 100 && j.roll.length === 100, 'ขั้น 1 = หิน ถ่าน ทองแดง (+🪙 v0.76.3): ' + g0.join(',')) }
  for (let i = 0; i < 4; i++) JB.upgrade(m, 'mine'); ok(JB.lvOf(m, 'mine') === 4 && JOB.mine.lvs.map(l => l.sp).join() === '1,1.25,1.5,1.75,2', 'อัปเหมือง 5 ขั้น · เร็วขึ้น');
  let n = 0, deep = 0, gem = 0; for (let h = 1; h < 40; h++) { const t0 = T + h * 1e8; m.inv = { coin: 0 }; JB.landObj(m, 'mine').q = []; m.pets[0].en = 100; CR.enqueue(m, 'mine', 'm_dig', t0); const c = CR.collect(m, 'mine', t0 + 9e7); for (const [k, v] of Object.entries(c)) { n += k === 'gem' ? 0 : v; if (ITEMS[k] && ['mithril', 'dragon'].includes(ITEMS[k].ob || k)) deep += v; if (k === 'gem') gem += v } }
  ok(deep > 0 && gem > 0, `ขั้น 5 เจอแร่ลึก ${deep}/${n} · 💎 ${gem}`) }
// 🎣 ท่าน้ำ: สมุดปลา · ชนิดใหม่ 💎
{ const f = F.newFarm('ปลา', {}, rnd); f.pets = [mk('water')]; f.team = []; const p = f.pets[0]; f.beach = { fix: [] }; ok(JB.can(f, 'fish', p.id) === 'ซ่อมท่าน้ำที่ชายหาดก่อน' && CR.why(f, 'fish', 'f_cast') === 'lock', 'ยังไม่ซ่อมท่าน้ำ = ส่งไม่ได้/ตกไม่ได้'); f.beach = { fix: ['pier'] };
  ok(JB.assign(f, 'fish', p.id, T) && JB.suitTag('fish', p) === 2, 'ส่งน้องน้ำตกปลา'); ok(CR.enqueue(f, 'fish', 'f_cast', T, 99).n === 100, 'ตกปลาต่อเนื่อง ค้างได้ 100'); const c = CR.collect(f, 'fish', T + 99 * 3600e3), fk = Object.keys(c).filter(k => k !== 'gem');
  ok(fk.reduce((a, k) => a + c[k], 0) > 50 && fk.reduce((a, k) => a + c[k], 0) < 100 && Object.keys(f.beach.book).length > 2 && c.gem > 0 && fk.every(k => F.binOf(k) === 'pier'), `อิ่ม 100 ตกได้ ~80 ตัวแล้วหมดแรง · เข้าห้องเย็น · สมุด ${Object.keys(f.beach.book).length} ชนิด · 💎 ${c.gem}`);
  f.inv.coin = 1e5; f.inv.wood = 999; f.inv.rope = 99; ok(!JB.canUp(f, 'fish') && !JB.upgrade(f, 'fish') && JB.upLock(f, 'fish'), 'อัปท่าน้ำต้องซ่อมกระท่อม'); f.beach.fix.push('hut'); ok(JB.upgrade(f, 'fish') && JB.lvOf(f, 'fish') === 1 && JB.L(f, 'fish').sp === 1.25, 'ซ่อมกระท่อมแล้วอัปได้ (ค่าอัป = เบ็ดเดิม) · เร็ว ×1.25') }
// เซฟเก่า
{ const o = F.newFarm('เก่า', {}, rnd); o.inv.coin = 0; o.beach = { fix: ['pier', 'hut'], rod: 3, bait: { worm: 4, glow: 2 }, use: 1 }; o.mine = { deep: 45, best: 45, pick: 2 };
  ok(JB.migrate(o, BAIT, PICKS, bandOf) && JB.lvOf(o, 'fish') === 3 && JB.lvOf(o, 'mine') === 2 && o.inv.coin === 4 * 6 + 2 * 60 + 500 + 1500 && o.inv.bar_cu === 5 && o.inv.bar_fe === 8 && !o.beach.bait && !o.mine.pick && !JB.migrate(o, BAIT, PICKS, bandOf), 'เซฟเก่า: เบ็ด → ท่าน้ำ · ชั้นลึก → เหมือง · เหยื่อ/อีเต้อคืนของ · ครั้งเดียว') }
ok(JOB.mill.sec === 120 && JOB.shed.lvs.map(l => l.cap).join() === '20,40,60', 'ความจุต่อรอบ 20/40/60 (ผู้ออกแบบ 8 ธ.ค.)');
// 🏭 v0.50 ที่ผลิตต้องใช้น้อง: ไม่มีน้อง = ต่อคิวไม่ได้ · ความเร็ว = รวมความเหมาะ · เรียกกลับหมด = หยุดรอ · ส่งใหม่ = ทำต่อ
{ const CR = await import('../../src/craft/logic.js'); const t = F.newFarm('ผลิต', {}, rnd); t.debris.splice(0); t.pets = []; t.team = []; t.seq = 200; t.lv = 4;
  const mk2 = (el, lv = 1) => { const p = { id: ++t.seq, sp: sp(el), lv, exp: 0, b: 0, st: 0 }; t.pets.push(p); return p };
  t.objs.forEach(o => delete o.wild); /* v0.70 ถางแล้ว */
  const sh = F.stores(t, 'shed')[0], gr = F.stores(t, 'granary')[0], site = 'shed:' + sh.id, T0 = 1e12; t.inv.wood = 30;
  ok(CR.why(t, sh.id, 'plank') === 'pet' && !CR.enqueue(t, sh.id, 'plank', T0), 'ไม่มีน้อง = ต่อคิวไม่ได้');
  const e = mk2('earth'), w = mk2('wind'); ok(JB.isSt(site) && JB.assign(t, site, e.id, T0) && JB.speed(t, site) === 1.5, 'น้องดินที่โรงงาน = ×1.5');
  const j = CR.enqueue(t, sh.id, 'plank', T0); ok(j && j.end === T0 + 120e3 / 1.5, 'ไม้แผ่น 120 วิ ÷ 1.5 = 80 วิ');
  JB.unassign(t, site, e.id, T0 + 40e3); ok(!j.end && Math.abs(j.left - 60e3) < 1, 'เรียกกลับหมด = หยุดรอ (เหลืองาน 60 วิ)'); ok(CR.paused(sh) && !CR.ready(sh, T0 + 1e9), 'หยุดรอ = ไม่เสร็จ');
  JB.assign(t, site, w.id, T0 + 100e3); ok(j.end === T0 + 160e3, 'ส่งน้องลม (×1) = ทำต่ออีก 60 วิ');
  t.inv.coin = 9999; t.inv.wood += 40; t.inv.stone = 20; ok(JB.upgrade(t, site, T0 + 130e3) && JB.slots(t, site) === 1 && Math.abs(j.end - (T0 + 130e3 + 30e3)) < 1 && JB.cap(t, site) === 40, 'อัปขั้น 2 = น้อง 1 ตัว · ความจุต่อรอบ 40 (ไม่เร็วขึ้น)');
  ok(JB.can(t, site, e.id) === 'ที่ทำงานเต็ม', 'ที่ผลิตน้อง 1 ตัว (ผู้ออกแบบ 8 ธ.ค.)');
  { const u = JSON.parse(JSON.stringify(t)); u.jobs[site].pets.push(e.id); ok(JB.oneSt(u, T0 + 130e3) === 1 && u.jobs[site].pets.length === 1 && u.jobs[site].pets[0] === e.id, 'เซฟเก่าหลายตัว = เก็บตัวที่เหมาะสุด') }
  ok(CR.collect(t, sh.id, T0 + 200e3).plank === 1, 'เสร็จแล้วเก็บได้');
  /* 🍲 หม้อยักษ์ (v0.54): ไม่มีน้องทำงาน · ต้ม 1 ชม. · น้องทำงานที่หิวมากิน (ดึงจากคลัง) */
  ok(!CR.isStation(gr), 'หม้อไม่ใช่ที่ผลิต'); const hp = t.pets.find(p => Object.values(t.jobs).some(j => (j.pets || []).includes(p.id)));
  ok(hp, 'มีน้องทำงานอยู่'); hp.en = 10; t.inv.carrot = 500; const c0 = t.inv.carrot;
  ok(POT.start(t, 'carrot', T0 + 200e3) && POT.active(t, T0 + 200e3), 'เริ่มต้มแครอท');
  const fed = POT.tick(t, T0 + 260e3); ok(fed.length === 1 && fed[0].id === hp.id && JB.enOf(hp) > 90 && t.inv.carrot < c0, 'น้องหิว (<20) มากินจนอิ่ม · หักแครอทจากคลัง ' + JSON.stringify(fed));
  ok(POT.tick(t, T0 + 320e3).length === 0, 'อิ่มแล้วไม่กินซ้ำ');
  POT.tick(t, T0 + 200e3 + 3600e3 + 1); ok(!t.pot && t.potLast, 'ครบ 1 ชม. = หม้อหยุด');
  ok(!CR.enqueue(t, sh.id, 'kibble', T0), 'อาหารทำที่โรงงานไม่ได้'); }
/* 🍲 พลังงานน้อง (ผู้ออกแบบ 8 ธ.ค.): ถังต่อตัว 100 · 1 ชิ้น/10 นาทีตอนทำงาน · หมด = หยุด · ให้อาหาร = ทำต่อ */
{ const t = F.newFarm('อาหาร', {}, rnd); t.pets = []; t.team = []; t.seq = 0; t.lv = 9; const T0 = 2e12;
  const mk3 = el => { const p = { id: ++t.seq, sp: SPECIES.findIndex(q => q.el === el), lv: 1, exp: 0, b: 0, st: 0 }; t.pets.push(p); return p };
  const a = mk3('wind'); ok(JB.enOf(a) === 100 && JB.room(a) === 0, 'น้องเริ่มถังเต็ม 100');
  a.en = 0; ok(JB.feed(t, a.id, 500, T0) === 100 && a.en === 100, 'ให้อาหารได้สูงสุด 100');
  /* 🏭 ที่ผลิต: หมดแรงกลางคิว = หยุดรอ · ให้อาหาร = ทำต่อ */
  t.objs.forEach(o => delete o.wild);
  const sh = F.stores(t, 'shed')[0], st = 'shed:' + sh.id, b = mk3('wind'); t.inv.wood = 30; JB.assign(t, st, b.id, T0); b.en = 300e3 / JB.PET_EN.ms; /* 5 นาที */
  const q = CR.enqueue(t, sh.id, 'plank', T0, 5); /* 10 นาที */ ok(q && q.end === T0 + 600e3, 'ไม้แผ่น 5 = 10 นาที');
  JB.advance(t, st, T0 + 1200e3); ok(b.en === 0 && !q.end && Math.abs(q.left - 300e3) < 1 && CR.paused(sh), 'อาหารหมดที่ 5 นาที = คิวหยุด (เหลือ 5 นาที)');
  JB.feed(t, b.id, 3, T0 + 1500e3); ok(b.en === 3 && q.end === T0 + 1800e3, 'ให้อาหาร = ทำต่อที่เหลือ 5 นาที');
  JB.advance(t, st, T0 + 9e6); ok(Math.abs(b.en - (3 - 300e3 / JB.PET_EN.ms)) < 1e-6 && JB.PET_EN.ms === 120e3, 'คิวเสร็จแล้ว = หยุดกิน (5 นาที = 2.5 · 1 หน่วยทุก 2 นาที)');
  ok(CR.collect(t, sh.id, T0 + 9e6).plank === 5, 'เก็บไม้แผ่น 5'); }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
