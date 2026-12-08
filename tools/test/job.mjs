// ทดสอบตรรกะงานน้อง: node tools/test/job.mjs
import * as F from '../../src/farm/logic.js';
import * as JB from '../../src/job/logic.js';
import * as PL from '../../src/pets/logic.js';
import * as CR from '../../src/craft/logic.js';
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
const m1 = F.place(s, 'mill', ...F.nearFree(s, 'mill', 2, 3, 0), 0); ok(m1 && F.atMax(s, 'mill') && !F.place(s, 'mill', ...F.nearFree(s, 'mill', 2, 3, 0), 0), 'Lv 1 สร้างโรงผลิตไม้ได้ 1 หลัง');
s.lv = 10; ok(!F.atMax(s, 'mill') && F.maxOf(s, 'mill') === 2, 'Lv 10 = 2 หลัง'); s.lv = 20; ok(F.maxOf(s, 'mill') === 3 && F.nextMax({ lv: 5 }, 'mill')[0] === 10, 'Lv 20 = 3 หลัง');
const site = 'mill:' + m1.o.id, T = 1e12;
ok(JB.can(s, site, t1.id) === 'น้องในทีมสู้ส่งไม่ได้', 'น้องในทีมส่งไม่ได้');
ok(JB.assign(s, site, leaf.id, T) && !JB.assign(s, site, earth.id, T) && JB.slots(s, site) === 1, 'ขั้น 1 = น้อง 1 ตัว');
ok(PL.away(s, leaf.id) && !PL.setTeam(s, leaf.id, true), 'น้องทำงาน = เข้าทีมไม่ได้');
ok(JB.suitTag(site, leaf) === 2 && JB.suitTag(site, earth) === 1 && JB.suitTag(site, water) === 0 && Math.abs(JB.mulOf(site, earth) - 1.2 * 1.2) < 1e-9, 'ธาตุพืช เหมาะมาก ×1.5 · ดิน เหมาะ ×1.2 · เลเวล +2%/Lv');
/* 🪵 v0.52 โรงไม้ = ที่ผลิต: เลือกจำนวน → ทำ · ความจุต่อรอบ 20/40/60 */
ok(JB.isSt(site) && JB.cap(s, site) === 20 && Math.abs(JB.speed(s, site) - 1.5) < 1e-9, 'โรงไม้ = ที่ผลิต · ความจุ 20 · พืช Lv1 เร็ว ×1.5');
{ const o = m1.o; ok(CR.maxN(s, 'w_wood', o) === 20 && CR.enqueue(s, o.id, 'w_wood', T, 30) && o.q[0].n === 20, 'สั่ง 30 = ได้ 20 (ความจุต่อรอบ)');
  const w0 = s.inv.wood; CR.collect(s, o.id, T + 3600e3); ok(s.inv.wood === w0 + 20 && !o.q.length, 'ครบเวลา = เก็บไม้ 20') }
ok(JB.upgrade(s, site, T + 3600e3) && JB.slots(s, site) === 1 && JB.cap(s, site) === 40 && !JB.assign(s, site, earth.id, T + 3600e3), 'อัปขั้น 2 = ความจุ 40 · น้อง 1 ตัว');
ok(JB.upgrade(s, site) && JB.cap(s, site) === 60 && !JB.upCost(s, site) && !JB.upgrade(s, site), 'ขั้น 3 สูงสุด 60');
{ const id0 = s.jobs[site].pets[0]; ok(JB.unassign(s, site, id0) && !PL.away(s, id0), 'เรียกน้องกลับ') }
{ s.jobs[site].pets.push(earth.id, 99999); ok(JB.trim(s, site) === 1 && s.jobs[site].pets.length === 1, 'เซฟเก่าน้องเกิน 1 = เรียกกลับ (trim)') }
{ const id0 = s.jobs[site].pets[0]; ok(F.remove(s, m1.o.id) && !s.jobs[site] && !PL.away(s, id0), 'รื้อโรงไม้ = น้องกลับ') }
/* 🃏 v0.52 โต๊ะทำการ์ด: ขั้น 1 การ์ดธรรมดา · ขั้น 2 การ์ดเงิน · ขั้น 3 การ์ดทอง */
{ const c = F.newFarm('การ์ด', {}, rnd); c.lv = 3; Object.assign(c.inv, { wood: 999, stone: 999, plank: 99, brick: 99, fiber: 99, bar_ag: 9, bar_au: 9, coin: 99999 }); c.pets = [{ id: 701, sp: sp('water'), lv: 1, exp: 0, b: 0, st: 0 }]; c.team = [];
  const at = F.nearFree(c, 'cardbench', 2, 3, 0), pl = F.place(c, 'cardbench', at[0], at[1], 0); ok(pl && F.atMax(c, 'cardbench'), 'สร้างโต๊ะทำการ์ดได้ 1 ตัว'); const o = pl.o, st = 'cardbench:' + o.id;
  ok(CR.recipesOf('cardbench').sort().join() === 'card1,card2,card3' && !CR.recipesOf('shed').includes('card1'), 'การ์ดทำที่โต๊ะทำการ์ดเท่านั้น');
  JB.assign(c, st, 701, T); ok(CR.why(c, o.id, 'card1') === null && CR.why(c, o.id, 'card2') === 'lock' && CR.maxN(c, 'card2', o) === 0, 'ขั้น 1 = การ์ดธรรมดา · การ์ดเงินล็อก');
  ok(JB.upgrade(c, st) && CR.why(c, o.id, 'card2') === null && CR.why(c, o.id, 'card3') === 'lock' && JB.L(c, st).card === 'card2', 'ขั้น 2 = ปลดการ์ดเงิน');
  ok(JB.upgrade(c, st) && CR.why(c, o.id, 'card3') === null && JB.cap(c, st) === 60, 'ขั้น 3 = ปลดการ์ดทอง · ความจุ 60') }
// ⛏️ เหมือง: แร่ตามระดับ · 💎/💠
{ const m = F.newFarm('เหมือง', {}, rnd); m.pets = [mk('earth')].map(p => (m.seq = 500, p)); m.team = []; m.inv.coin = 1e6; m.inv.stone = 999; m.inv.coal = 99; m.inv.bar_cu = 99; m.inv.bar_fe = 99; m.inv.bar_ag = 99; m.inv.bar_au = 99;
  const p = m.pets[0]; ok(JB.can(m, 'mine', p.id) === 'ปลดล็อกที่ชาวสวน Lv 6', 'เหมืองล็อก Lv 6'); m.lv = 6; ok(JB.assign(m, 'mine', p.id, T) && JB.suitTag('mine', p) === 2, 'ส่งน้องดินขุดแร่ (เหมาะมาก)');
  m.jobs.mine.lv = 0; JB.tick(m, 'mine', T + 40 * 3600e3, rnd); const g0 = Object.keys(m.jobs.mine.got);
  ok(m.jobs.mine.n === 60 && g0.every(k => k === 'gem' || k === 'spirit' || k === 'stone' || k === 'coal' || (ITEMS[k] && ITEMS[k].ore && ['copper'].includes(ITEMS[k].ob || k))), 'ขั้น 1 = หิน ถ่าน ทองแดง: ' + g0.join(','));
  for (let i = 0; i < 4; i++) JB.upgrade(m, 'mine'); ok(JB.lvOf(m, 'mine') === 4 && JB.cap(m, 'mine') === 400, 'อัปเหมือง 5 ขั้น');
  m.jobs.mine.got = {}; m.jobs.mine.n = 0; m.jobs.mine.t = T; let n = 0, deep = 0, gem = 0; for (let h = 1; h < 300; h++) { JB.tick(m, 'mine', T + h * 3600e3, rnd); const c = JB.collect(m, 'mine', T + h * 3600e3, rnd); for (const [k, v] of Object.entries(c.got)) { n += k === 'gem' ? 0 : v; if (ITEMS[k] && ['mithril', 'dragon'].includes(ITEMS[k].ob || k)) deep += v; if (k === 'gem') gem += v } m.inv = { coin: 0 } }
  ok(deep > 0 && gem > 0, `ขั้น 5 เจอแร่ลึก ${deep}/${n} · 💎 ${gem}`) }
// 🎣 ท่าน้ำ: สมุดปลา · ชนิดใหม่ 💎
{ const f = F.newFarm('ปลา', {}, rnd); f.pets = [mk('water')]; f.team = []; const p = f.pets[0]; f.beach = { fix: [] }; ok(JB.can(f, 'fish', p.id) === 'ซ่อมท่าน้ำที่ชายหาดก่อน', 'ยังไม่ซ่อมท่าน้ำ = ส่งไม่ได้'); f.beach = { fix: ['pier'] };
  ok(JB.assign(f, 'fish', p.id, T) && JB.suitTag('fish', p) === 2, 'ส่งน้องน้ำตกปลา'); JB.tick(f, 'fish', T + 99 * 3600e3, rnd); const c = JB.collect(f, 'fish', T + 99 * 3600e3, rnd);
  ok(c.n === 30 && Object.keys(f.beach.book).length > 2 && c.got.gem > 0 && Object.keys(c.got).filter(k => k !== 'gem').every(k => F.binOf(k) === 'cold'), `ปลา 30 ตัวเข้าห้องเย็น · สมุด ${Object.keys(f.beach.book).length} ชนิด · 💎 ${c.got.gem}`);
  f.inv.coin = 1e5; f.inv.wood = 999; f.inv.rope = 99; ok(!JB.canUp(f, 'fish') && !JB.upgrade(f, 'fish') && JB.upLock(f, 'fish'), 'อัปท่าน้ำต้องซ่อมกระท่อม'); f.beach.fix.push('hut'); ok(JB.upgrade(f, 'fish') && JB.lvOf(f, 'fish') === 1, 'ซ่อมกระท่อมแล้วอัปได้ (ค่าอัป = เบ็ดเดิม)') }
// เซฟเก่า
{ const o = F.newFarm('เก่า', {}, rnd); o.inv.coin = 0; o.beach = { fix: ['pier', 'hut'], rod: 3, bait: { worm: 4, glow: 2 }, use: 1 }; o.mine = { deep: 45, best: 45, pick: 2 };
  ok(JB.migrate(o, BAIT, PICKS, bandOf) && JB.lvOf(o, 'fish') === 3 && JB.lvOf(o, 'mine') === 2 && o.inv.coin === 4 * 6 + 2 * 60 + 500 + 1500 && o.inv.bar_cu === 5 && o.inv.bar_fe === 8 && !o.beach.bait && !o.mine.pick && !JB.migrate(o, BAIT, PICKS, bandOf), 'เซฟเก่า: เบ็ด → ท่าน้ำ · ชั้นลึก → เหมือง · เหยื่อ/อีเต้อคืนของ · ครั้งเดียว') }
ok(JOB.mill.lvs.map(l => l.cap).join() === '20,40,60' && JOB.mill.sec === 120 && JOB.shed.lvs.map(l => l.cap).join() === '20,40,60', 'ความจุต่อรอบ 20/40/60 (ผู้ออกแบบ 8 ธ.ค.)');
// 🏭 v0.50 ที่ผลิตต้องใช้น้อง: ไม่มีน้อง = ต่อคิวไม่ได้ · ความเร็ว = รวมความเหมาะ · เรียกกลับหมด = หยุดรอ · ส่งใหม่ = ทำต่อ
{ const CR = await import('../../src/craft/logic.js'); const t = F.newFarm('ผลิต', {}, rnd); t.debris.splice(0); t.pets = []; t.team = []; t.seq = 200; t.lv = 4;
  const mk2 = (el, lv = 1) => { const p = { id: ++t.seq, sp: sp(el), lv, exp: 0, b: 0, st: 0 }; t.pets.push(p); return p };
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
  /* 🏚️ ยุ้ง: อาหารต่อคิว n ชุด */
  t.inv.carrot = 6; t.inv.wheat = 6; ok(CR.why(t, gr.id, 'kibble', 3) === 'pet', 'ยุ้งไม่มีน้อง = ทำอาหารไม่ได้'); const f = mk2('fire'); JB.assign(t, 'granary:' + gr.id, f.id, T0);
  const k = CR.enqueue(t, gr.id, 'kibble', T0, 3); ok(k && t.inv.carrot === 3 && k.end === T0 + 180e3 * 3 / 1.5 && CR.maxN(t, 'kibble') === 3, 'ขนมเม็ด 3 ชุด · ไฟ ×1.5');
  t.food = {}; const g = CR.collect(t, gr.id, k.end); ok(g.kibble === 9 && t.food.kibble === 9 && t.stat.cook === 3, 'เก็บ = ขนมเม็ด 9 เข้าอาหาร');
  ok(!CR.enqueue(t, sh.id, 'kibble', T0), 'อาหารทำที่โรงงานไม่ได้'); }
/* 🍲 พลังงานน้อง (ผู้ออกแบบ 8 ธ.ค.): ถังต่อตัว 100 · 1 ชิ้น/10 นาทีตอนทำงาน · หมด = หยุด · ให้อาหาร = ทำต่อ */
{ const t = F.newFarm('อาหาร', {}, rnd); t.pets = []; t.team = []; t.seq = 0; t.lv = 9; const T0 = 2e12;
  const mk3 = el => { const p = { id: ++t.seq, sp: SPECIES.findIndex(q => q.el === el), lv: 1, exp: 0, b: 0, st: 0 }; t.pets.push(p); return p };
  const a = mk3('wind'); ok(JB.enOf(a) === 100 && JB.room(a) === 0, 'น้องเริ่มถังเต็ม 100');
  const ms = 'mine'; JB.assign(t, ms, a.id, T0); a.en = 1; /* เหลือ 10 นาที */
  JB.tick(t, ms, T0 + 3600e3, rnd); const ph = JB.perHour(t, ms, [{ ...a, en: 100 }]); ok(a.en === 0 && JB.tired(t, ms).length === 1 && JB.perHour(t, ms) === 0, 'ทำงาน 1 ชม. แต่อาหารพอ 10 นาที = หมดแรง หยุด');
  const n0 = t.jobs.mine.n + t.jobs.mine.acc; ok(Math.abs(n0 - ph / 6) < 1.01, 'ผลิตได้แค่ช่วง 10 นาที (' + n0.toFixed(2) + ' ≈ ' + (ph / 6).toFixed(2) + ')');
  JB.tick(t, ms, T0 + 7200e3, rnd); ok(t.jobs.mine.n + t.jobs.mine.acc === n0 && a.en === 0, 'หมดแรง = ไม่ผลิตต่อ');
  ok(JB.feed(t, a.id, 500, T0 + 7200e3) === 100 && a.en === 100, 'ให้อาหารได้สูงสุด 100');
  JB.tick(t, ms, T0 + 7200e3 + 600e3, rnd); ok(Math.abs(a.en - 99) < 1e-6, 'ทำงาน 10 นาที = กิน 1');
  /* เต็มเพดาน = ไม่กิน */ const j = t.jobs.mine; j.n = JB.cap(t, ms); const e0 = a.en; JB.tick(t, ms, T0 + 9e6, rnd); ok(a.en === e0, 'ที่ทำงานเต็ม = น้องพัก ไม่กินอาหาร');
  /* 🏭 ที่ผลิต: หมดแรงกลางคิว = หยุดรอ · ให้อาหาร = ทำต่อ */
  const sh = F.stores(t, 'shed')[0], st = 'shed:' + sh.id, b = mk3('wind'); t.inv.wood = 30; JB.assign(t, st, b.id, T0); b.en = .5; /* 5 นาที */
  const q = CR.enqueue(t, sh.id, 'plank', T0, 5); /* 10 นาที */ ok(q && q.end === T0 + 600e3, 'ไม้แผ่น 5 = 10 นาที');
  JB.advance(t, st, T0 + 1200e3); ok(b.en === 0 && !q.end && Math.abs(q.left - 300e3) < 1 && CR.paused(sh), 'อาหารหมดที่ 5 นาที = คิวหยุด (เหลือ 5 นาที)');
  JB.feed(t, b.id, 3, T0 + 1500e3); ok(b.en === 3 && q.end === T0 + 1800e3, 'ให้อาหาร = ทำต่ออีก 5 นาที');
  JB.advance(t, st, T0 + 9e6); ok(Math.abs(b.en - 2.5) < 1e-6, 'คิวเสร็จแล้ว = หยุดกิน (กินแค่ 5 นาที = .5)');
  ok(CR.collect(t, sh.id, T0 + 9e6).plank === 5, 'เก็บไม้แผ่น 5'); }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
