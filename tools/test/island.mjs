// ทดสอบตรรกะเกาะผจญภัย: node tools/test/island.mjs
import * as IL from '../../src/island/logic.js';
import * as SL from '../../src/stage/logic.js';
import { ISLANDS, ITEMS, FRAG_NEED, HEAL_SEC } from '../../src/data/islands.js';
import { STAGES } from '../../src/data/stages.js';
import * as F from '../../src/farm/logic.js';
import { BUILD, ITEMS as FITEMS } from '../../src/data/farm.js';
const errs = [], ok = (c, m) => c || errs.push(m);
const K = 'k1', I = ISLANDS[K], g = IL.grid(K);
// ข้อมูล: จุดด่าน 10 · ของรางวัล/อุปสรรคอ้างของที่มีจริง · จุดด่าน หีบ อุปสรรค อยู่บนทาง
ok(Object.keys(I.nodes).length === STAGES[K].length, 'จุดด่านครบ 10');
for (const o of I.obs) { ok((o.need || []).every(it => ITEMS[it]), o.id + ' ของไม่มีจริง'); ok(g.obsCells[o.id].length > 0, o.id + ' ไม่อยู่บนทาง') }
for (const it of Object.values(I.rew)) ok(ITEMS[it], 'ของรางวัล ' + it);
for (const p of [...Object.values(I.nodes), ...I.chests.map(c => c.at), I.start]) ok(g.walk[g.at(...p)], 'ไม่อยู่บนทาง ' + p);
// เล่นตามโซ่: แต่ละขั้นไปได้แค่ด่านถัดไป (ด่านหลังจากนั้นยังไปไม่ถึง)
let s = { stat: {}, inv: {}, team: [1], pets: [{ id: 1, sp: 1 }] };
const can = n => IL.reachable(s, K, I.nodes[n]);
const win = n => { SL.record(s, K, n, 1); return IL.grant(s, K, n) };
ok(can(1) && !can(2) && !can(5) && !can(6) && !can(8), 'เริ่ม: ไปได้แค่ด่าน 1');
for (let n = 1; n <= 10; n++) {
  ok(can(n), `ไปด่าน ${n} ได้`);
  for (let m = n + 1; m <= 10; m++) ok(!can(m), `ยังไม่ควรไปด่าน ${m} ได้ (อยู่ด่าน ${n})`);
  const r = win(n); ok(r && (n === 10 || r.item === I.rew[n]), `ผ่านด่าน ${n} ได้ของ`);
  if (n < 10) { const o = I.obs.find(o => o.to === n + 1); ok(IL.check(s, K, o.id).ok, `ใช้ ${o.need} ที่ ${o.id} ได้`); IL.use(s, K, o.id) }
}
ok(!IL.grant(s, K, 3), 'ได้ของด่านเดียวครั้งเดียว');
ok(IL.ensure(s, K).frag === FRAG_NEED && IL.islandOpen(s, 'k2') && IL.islandOpen(s, K), 'เศษแผนที่ครบ → เปิดเกาะ 2');
ok(!IL.items(s).key && !IL.items(s).plank && IL.items(s).rope === 1 && IL.items(s).torch === 1, 'ของใช้แล้วหมด · เครื่องมือยังอยู่');
ok(IL.isOpen(s, K, 'slide') && IL.isOpen(s, K, 'log'), 'ทางลัดเปิดเมื่อผ่านด่าน 8 / 6');
// ทางแยกไม่บังคับ: หินใหญ่ต้องมีน้องธาตุดิน
ok(!IL.reachable(s, K, I.chests[0].at), 'หีบหลังหินยังไปไม่ได้');
ok(IL.check(s, K, 'boulder', ['fire']).el === 'earth' && !IL.use(s, K, 'boulder', ['fire']).ok, 'ไม่มีธาตุดิน = ใช้ไม่ได้');
ok(IL.use(s, K, 'boulder', ['earth']).ok && IL.reachable(s, K, I.chests[0].at), 'น้องธาตุดิน → ไปหีบได้');
ok(IL.openChest(s, K, 'c1').gem > 0 && !IL.openChest(s, K, 'c1'), 'หีบเปิดครั้งเดียว');
// ไม่มีของ → บอกของที่ขาด
let s2 = { stat: {}, inv: {} }; ok(IL.check(s2, K, 'bridge').miss.join() === 'plank,rope', 'บอกของที่ขาด'); ok(IL.check(s2, K, 'slide').shortcut === 8, 'ทางลัดบอกด่านที่เปิด');
// หาทาง
const r = IL.route(s2, K, I.start, I.nodes[1]); ok(r && r.length > 5 && Math.hypot(r.at(-1)[0] - I.nodes[1][0], r.at(-1)[1] - I.nodes[1][1]) < 1, 'หาทางไปด่าน 1');
ok(!IL.route(s2, K, I.start, I.nodes[2]), 'ไปด่าน 2 ยังไม่ได้');
// หมอก
ok(!IL.seen(s2, K, ...I.start) && IL.reveal(s2, K, ...I.start) > 10 && IL.seen(s2, K, ...I.start) && IL.reveal(s2, K, ...I.start) === 0, 'หมอกเปิด/จำ');
ok(!IL.seen(s2, K, ...I.nodes[10]) && IL.explored(s2, K) > 0 && IL.explored(s2, K) < .2, 'ส่วนอื่นยังมืด');
// ย้ายเซฟเก่า: ผ่าน 1–4 แล้ว → มีของ 1–4 (กุญแจใช้ไปแล้ว) · อุปสรรคถึงด่าน 4 เปิด · เถาวัลย์ยังปิด · หมอกเปิดถึงที่เดินได้
let s3 = { stat: {}, inv: {}, stg: { best: { 'k1-1': 3, 'k1-2': 2, 'k1-3': 1, 'k1-4': 1 }, v: 2 } };
const k3 = IL.ensure(s3, K); ok(k3.got.length === 4 && k3.frag === 1, 'เซฟเก่า: ได้ของ/เศษแผนที่');
ok(IL.items(s3).rope && IL.items(s3).hammer && IL.items(s3).torch && !IL.items(s3).key, 'เซฟเก่า: ของ');
ok(['cliff', 'door', 'rubble'].every(id => IL.isOpen(s3, K, id)) && !IL.isOpen(s3, K, 'vine'), 'เซฟเก่า: อุปสรรค');
ok(IL.reachable(s3, K, I.nodes[4]) && !IL.reachable(s3, K, I.nodes[5]) && IL.seen(s3, K, ...I.nodes[4]) && !IL.seen(s3, K, ...I.nodes[9]), 'เซฟเก่า: เดิน/หมอก');
ok(IL.check(s3, K, 'vine').ok, 'เซฟเก่า: ใช้คบไฟต่อได้');
let s4 = { stat: {}, inv: {}, stg: { best: Object.fromEntries([...Array(10)].map((_, i) => ['k1-' + (i + 1), 1])), v: 2 } };
ok(IL.ensure(s4, K).frag === FRAG_NEED && IL.reachable(s4, K, I.nodes[10]) && IL.islandOpen(s4, 'k2'), 'เซฟเก่าผ่านเกาะ 1 แล้ว → เกาะ 2 เปิด');
// เลือดค้าง · ฟื้นในฟาร์ม · ทีมล้มหมด
const s5 = { stat: {}, inv: {} }; ok(IL.hp(s5, 1) === 1, 'เลือดเริ่มเต็ม');
IL.setHp(s5, 1, .3); IL.setHp(s5, 2, 0); ok(IL.hp(s5, 1) === .3 && IL.teamDown(s5, [2]) && !IL.teamDown(s5, [1, 2]), 'เลือดค้าง/ล้มหมด');
IL.healTick(s5, HEAL_SEC / 2); ok(Math.abs(IL.hp(s5, 1) - .8) < 1e-3 && Math.abs(IL.hp(s5, 2) - .5) < 1e-3, 'ฟื้นในฟาร์ม');
IL.healTick(s5, HEAL_SEC); ok(IL.hp(s5, 1) === 1 && !Object.keys(s5.hpf).length, 'ฟื้นเต็ม');
IL.savePos(s5, K, [1.234, 2]); ok(IL.entry(s5, K)[0] === 1.23, 'จำตำแหน่ง'); IL.lose(s5, K); ok(IL.entry(s5, K) === I.start, 'แพ้ = เริ่มท่าเรือ');
// 👾 มอนสเตอร์เดินในทาง: อยู่บนทางเดิน · ห่างจุดด่าน · เลเวลตามด่าน
const MS = IL.mobSpots(K), gm = IL.grid(K); ok(MS.length >= 6 && MS.every(m => gm.walk[gm.at(m.x, m.z)]), 'มอนสเตอร์อยู่นอกทาง');
ok(MS.every(m => Object.values(I.nodes).every(q => Math.hypot(q[0] - m.x, q[1] - m.z) > 2)) && MS.every(m => m.lv >= 1 && m.lv <= 10 && m.k), 'มอนสเตอร์ใกล้จุดด่าน/ข้อมูลผิด');
// 🍲 ป้อนอาหารฟื้นเลือด
const s6 = { stat: {}, inv: {}, food: { kibble: 1, stew: 1 } }; ok(!IL.eat(s6, 1, 'kibble'), 'เลือดเต็มไม่ต้องกิน'); IL.setHp(s6, 1, 0);
ok(Math.abs(IL.eat(s6, 1, 'kibble').hp - .25) < 1e-6 && s6.food.kibble === 0 && !IL.eat(s6, 1, 'kibble'), 'ขนมเม็ด +25% · หมดแล้วกินไม่ได้'); ok(IL.eat(s6, 1, 'stew').hp === 1 && !IL.eat(s6, 1, 'nope'), 'สตูว์ฟื้นเต็ม');
// ⛺ แคมป์ 3★ + รับเศษสัปดาห์นี้แล้ว = หาย · สัปดาห์หน้ากลับมา
{ const sc = { stat: {}, inv: {}, stg: { best: { 'k1-1': 3, 'k1-2': 2 }, v: 2 } }, t0 = new Date(2026, 11, 9).getTime(); ok(!IL.campGone(sc, K, 1, t0), '3★ ยังไม่รับรางวัลสัปดาห์นี้ = ยังอยู่');
  SL.claimShard(sc, K, 1, t0); ok(!IL.campGone(sc, K, 1, t0), '3★ รับเศษ 1 ครั้ง ยังอยู่ (สัปดาห์ละ 3)'); SL.claimShard(sc, K, 1, t0); SL.claimShard(sc, K, 1, t0); ok(!SL.claimShard(sc, K, 1, t0), 'ครั้งที่ 4 ไม่ได้เศษ'); SL.claimShard(sc, K, 2, t0); ok(IL.campGone(sc, K, 1, t0) && !IL.campGone(sc, K, 2, t0), '3★ รับแล้ว = หาย · 2★ ยังอยู่');
  ok(!IL.campGone(sc, K, 1, t0 + 7 * 864e5), 'สัปดาห์หน้ากลับมา') }
// 🏘️ ซ่อมหมู่บ้าน: ต้องผ่านด่านก่อน · ซ่อมแล้วปลดล็อกของแต่ง · ครบ = all
for (const [K, first, deco] of [['k1', 'house', 'pumpkinHouse'], ['k2', 'lotusA', 'lotusHut'], ['k3', 'hutA', 'stumpHut'], ['k4', 'forgeA', 'forgeHut']]) { const sv = { stat: {}, inv: {}, lv: 30, stg: { best: {}, v: 2 } }, V = ISLANDS[K].village, gg = IL.grid(K); ok(V && V.spots.length >= 4, 'มีหมู่บ้าน');
  ok(IL.canFix(sv, K, first).need === 1 && !IL.repair(sv, K, first), 'ยังไม่ผ่านด่าน = ซ่อมไม่ได้'); ok(F.lockOf(sv, BUILD[deco]).fix, 'ของแต่งล็อกก่อนซ่อม');
  for (let n = 1; n <= 10; n++) sv.stg.best[K + '-' + n] = 1; const last = V.spots.map(q => IL.repair(sv, K, q.id)).pop();
  ok(last && last.all && IL.fixCount(sv, K)[0] === V.spots.length && IL.canFix(sv, K, first).done, 'ซ่อมครบ'); ok(V.spots.every(q => BUILD[q.deco] && !F.lockOf(sv, BUILD[q.deco])), 'ซ่อมแล้วปลดล็อกของแต่ง');
  ok(V.spots.every(q => Object.keys(q.cost).every(k => FITEMS[k])), 'ค่าซ่อมใช้ของที่มีจริง');
  const dSeg = ([x, z]) => Math.min(...gg.segs.map(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) }));
  for (const q of V.spots) ok(dSeg(q.at) > 1.5 * (q.s || 1) + .9, K + ' จุดซ่อม ' + q.id + ' ทับทางเดิน'); ok(new Set(V.spots.map(q => q.deco)).size === V.spots.length, K + ' ของแต่งซ้ำ') }
// 🪷 เกาะ 2: ข้อมูลครบ · เล่นตามโซ่ (ของจากด่านก่อนหน้าเปิดทางด่านถัดไป) · เซฟเก่า (ผ่านด่าน k2 แบบเดิม) ย้ายมาได้
{ const K2 = 'k2', J = ISLANDS[K2], g2 = IL.grid(K2); ok(Object.keys(J.nodes).length === 10, 'เกาะ 2 จุดด่านครบ');
  for (const o of J.obs) { ok((o.need || []).every(it => ITEMS[it]), 'k2 ' + o.id + ' ของไม่มีจริง'); ok(g2.obsCells[o.id].length > 0, 'k2 ' + o.id + ' ไม่อยู่บนทาง') }
  for (const p of [...Object.values(J.nodes), ...J.chests.map(c => c.at), J.start, ...J.mobs.map(m => [m[0], m[1]])]) ok(g2.walk[g2.at(...p)], 'k2 ไม่อยู่บนทาง ' + p);
  const t = { stat: {}, inv: {}, isl: { items: { rope: 1 } } }, cn = n => IL.reachable(t, K2, J.nodes[n]);
  for (let n = 1; n <= 10; n++) { ok(cn(n), 'k2 ไปด่าน ' + n + ' ได้'); for (let m = n + 1; m <= 10; m++) ok(!cn(m), `k2 ยังไม่ควรไปด่าน ${m} (อยู่ ${n})`); SL.record(t, K2, n, 1); IL.grant(t, K2, n); if (n < 10) ok(IL.use(t, K2, J.obs.find(o => o.to === n + 1).id).ok, 'k2 เปิดทางไปด่าน ' + (n + 1)) }
  ok(IL.isOpen(t, K2, 'raftTie') && IL.ensure(t, K2).frag === FRAG_NEED, 'k2 ทางลัดเปิด · เศษแผนที่ครบ');
  const old = { stat: {}, inv: {}, isl: { items: { rope: 1 } }, stg: { best: { 'k2-1': 2, 'k2-2': 3, 'k2-3': 1, 'k2-4': 1 }, v: 2 } }; IL.ensure(old, K2);
  ok(IL.reachable(old, K2, J.nodes[4]) && !IL.reachable(old, K2, J.nodes[5]) && IL.items(old).bell === 1 && IL.check(old, K2, 'mist').ok, 'k2 เซฟเก่าย้ายมาได้ (ถึงด่าน 4 · มีกระดิ่งเปิดหมอกไปด่าน 5)') }
// 🌳 เกาะ 3: ข้อมูลครบ · เล่นตามโซ่ (ของจากด่านก่อนหน้าเปิดทางด่านถัดไป) · เซฟเก่า (ผ่านด่าน k2 แบบเดิม) ย้ายมาได้
{ const K3 = 'k3', J = ISLANDS[K3], g3 = IL.grid(K3); ok(Object.keys(J.nodes).length === 10, 'เกาะ 2 จุดด่านครบ');
  for (const o of J.obs) { ok((o.need || []).every(it => ITEMS[it]), 'k3 ' + o.id + ' ของไม่มีจริง'); ok(g3.obsCells[o.id].length > 0, 'k3 ' + o.id + ' ไม่อยู่บนทาง') }
  for (const p of [...Object.values(J.nodes), ...J.chests.map(c => c.at), J.start, ...J.mobs.map(m => [m[0], m[1]])]) ok(g3.walk[g3.at(...p)], 'k3 ไม่อยู่บนทาง ' + p);
  const t = { stat: {}, inv: {}, isl: { items: { rope: 1 } } }, cn = n => IL.reachable(t, K3, J.nodes[n]);
  for (let n = 1; n <= 10; n++) { ok(cn(n), 'k3 ไปด่าน ' + n + ' ได้'); for (let m = n + 1; m <= 10; m++) ok(!cn(m), `k3 ยังไม่ควรไปด่าน ${m} (อยู่ ${n})`); SL.record(t, K3, n, 1); IL.grant(t, K3, n); if (n < 10) ok(IL.use(t, K3, J.obs.find(o => o.to === n + 1).id).ok, 'k3 เปิดทางไปด่าน ' + (n + 1)) }
  ok(IL.isOpen(t, K3, 'vineGate') && IL.ensure(t, K3).frag === FRAG_NEED, 'k3 ทางลัดเปิด · เศษแผนที่ครบ');
  const old = { stat: {}, inv: {}, isl: { items: { rope: 1 } }, stg: { best: { 'k3-1': 2, 'k3-2': 3, 'k3-3': 1, 'k3-4': 1 }, v: 2 } }; IL.ensure(old, K3);
  ok(IL.reachable(old, K3, J.nodes[4]) && !IL.reachable(old, K3, J.nodes[5]) && IL.items(old).honey === 1 && IL.check(old, K3, 'bear').ok, 'k3 เซฟเก่าย้ายมาได้ (ถึงด่าน 4 · มีน้ำผึ้งปลุกหมี)') }
{ const K4 = 'k4', J = ISLANDS[K4], g4 = IL.grid(K4); ok(Object.keys(J.nodes).length === 10, 'เกาะ 4 จุดด่านครบ');
  for (const o of J.obs) { ok((o.need || []).every(it => ITEMS[it]), 'k4 ' + o.id + ' ของไม่มีจริง'); ok(g4.obsCells[o.id].length > 0, 'k4 ' + o.id + ' ไม่อยู่บนทาง') }
  for (const p of [...Object.values(J.nodes), ...J.chests.map(c => c.at), J.start, ...J.mobs.map(m => [m[0], m[1]])]) ok(g4.walk[g4.at(...p)], 'k4 ไม่อยู่บนทาง ' + p);
  const t = { stat: {}, inv: {}, isl: { items: { rope: 1 } } }, cn = n => IL.reachable(t, K4, J.nodes[n]);
  for (let n = 1; n <= 10; n++) { ok(cn(n), 'k4 ไปด่าน ' + n + ' ได้'); for (let m = n + 1; m <= 10; m++) ok(!cn(m), `k4 ยังไม่ควรไปด่าน ${m} (อยู่ ${n})`); SL.record(t, K4, n, 1); IL.grant(t, K4, n); if (n < 10) ok(IL.use(t, K4, J.obs.find(o => o.to === n + 1).id).ok, 'k4 เปิดทางไปด่าน ' + (n + 1)) }
  ok(IL.isOpen(t, K4, 'sdoor') && IL.ensure(t, K4).frag === FRAG_NEED, 'k4 ทางลัดเปิด · เศษแผนที่ครบ'); }
  ok(IL.islandOpen({ stat: {}, inv: {}, isl: { k3: { fog: '', used: [], chest: [], frag: 4, pos: null, got: [] } }, stg: { best: {}, v: 2 } }, 'k4'), 'เศษแผนที่เกาะ 3 ครบ → เปิดเกาะ 4');
  ok(IL.islandOpen({ stat: {}, inv: {}, isl: { k2: { fog: '', used: [], chest: [], frag: 4, pos: null, got: [] } }, stg: { best: {}, v: 2 } }, 'k3'), 'เศษแผนที่เกาะ 2 ครบ → เปิดเกาะ 3');
ok(JSON.stringify(s3).length < 4000, 'เซฟไม่ใหญ่เกิน');
/* 🎒 แถบด่วนบนเกาะ (v0.45): อาหารในเป้ → ฟื้นน้องที่เลือดน้อยสุด */
{ const t = { stat: {}, inv: {}, bag: { n: 20, sl: [{ k: 'kibble', n: 2 }, { k: 'wood', n: 1 }] } }; IL.setHp(t, 'a', .9); IL.setHp(t, 'b', .2);
  const r = IL.healBag(t, ['a', 'b', 'c'], 0); ok(r && r.id === 'b' && Math.abs(IL.hp(t, 'b') - .45) < 1e-6 && t.bag.sl[0].n === 1, 'อาหารในเป้ฟื้นตัวที่เลือดน้อยสุด');
  ok(IL.healBag(t, ['a'], 1).why === 'no', 'ของที่ไม่ใช่อาหารฟื้นเลือดไม่ได้'); ok(IL.healBag(t, ['c'], 0).why === 'full' && t.bag.sl[0].n === 1, 'เลือดเต็มทุกตัว = ไม่เสียอาหาร') }
console.log(errs.length ? '❌ ' + errs.join('\n❌ ') : '✅ เกาะผจญภัย ผ่าน'); if (errs.length) process.exit(1);

// ⛩️ ฉากจบเกาะ 2: ยังไม่ชนะบอส = ไม่ due · ชนะแล้ว = due ครั้งเดียว · เกาะ 1 ไม่มีฉากจบ
{ const sv = { stat: {}, inv: {}, lv: 30, stg: { best: {}, v: 2 } }; let bad = '';
  if (IL.finDue(sv, 'k2') || IL.finish(sv, 'k2')) bad = 'ยังไม่ชนะบอสแต่ฉากจบขึ้น'; sv.stg.best['k2-10'] = 1;
  if (!IL.finDue(sv, 'k2') || !IL.finish(sv, 'k2') || IL.finDue(sv, 'k2') || !IL.finDone(sv, 'k2')) bad = 'ฉากจบเกาะ 2 ผิด'; sv.stg.best['k1-10'] = 1; if (IL.finDue(sv, 'k1')) bad = 'เกาะ 1 ไม่ควรมีฉากจบ'; if (IL.finDue(sv, 'k3')) bad = 'เกาะ 3 ยังไม่ชนะบอสแต่ฉากจบขึ้น'; sv.stg.best['k3-10'] = 1; if (!IL.finish(sv, 'k3') || !IL.finDone(sv, 'k3')) bad = 'ฉากจบเกาะ 3 ผิด'; if (IL.finDue(sv, 'k4')) bad = 'เกาะ 4 ยังไม่ชนะบอสแต่ฉากจบขึ้น'; sv.stg.best['k4-10'] = 1; if (!IL.finDue(sv, 'k4') || !IL.finish(sv, 'k4') || !IL.finDone(sv, 'k4')) bad = 'ฉากจบเกาะ 4 ผิด';
  if (bad) { console.log('❌ ' + bad); process.exit(1) } else console.log('✅ ฉากจบเกาะ 2 + 3 + 4 ผ่าน') }
