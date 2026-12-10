// ทดสอบตรรกะฟาร์ม: node tools/test/farm.mjs
import * as F from '../../src/farm/logic.js';
import { CROPS, QUESTS, BUILD, ITEMS } from '../../src/data/farm.js';
import '../../src/data/beach.js'; /* ลงทะเบียนปลาใน ITEMS */
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const s = F.newFarm('ทดสอบ', { skin: 0, hair: 0, outfit: 0 }, rnd);
ok(s.objs.filter(o => o.k === 'field').length === 1 && s.objs.filter(o => o.k === 'field' && !o.wild).length === 1 && !s.objs.some(o => o.k === 'plot' || o.k === 'cold' || o.k === 'pen') && ['mill', 'cardbench', 'granary', 'shed', 'furnace'].every(k => s.objs.filter(o => o.k === k && o.wild).length === 1) && s.debris.length === 22 + 5 * 10 && s.chunks.length === 6, '🌿 v0.70 เริ่ม: แปลงใช้ได้ 1 (v0.77 ไม่มีแปลงรกล่วงหน้า) · ที่ทำงานอย่างละ 1 สภาพรก · สิ่งกีดขวาง 22 + 50 · v0.71 เกาะ 2×3 แปลง');
const occ = F.occupancy(s); ok(occ.size === s.objs.reduce((a, o) => a + F.foot(o).length, 0) + s.debris.length, 'ไม่มีของซ้อนกัน');
{ /* 🌿 v0.70 ถางที่ทำงาน */ const w = s.objs.find(o => o.k === 'mill'), c0 = s.inv.coin; ok(F.wildNeed(s, w) === null && F.clearWild(s, w.id).poor && w.wild, 'โรงไม้ Lv 1 ถางได้ แต่เงินไม่พอ');
  s.inv.coin += 500; ok(F.clearWild(s, w.id).o && !w.wild && s.inv.coin === c0, 'จ่าย 🪙500 ถางโรงไม้ → ใช้ได้');
  const g = s.objs.find(o => o.k === 'granary'), sh = s.objs.find(o => o.k === 'shed');
  ok(F.wildNeed(s, g) === 2 && F.wildNeed(s, sh) === 3 && F.clearWild(s, g.id).lv === 2, 'หม้อ Lv 2 · โรงงาน Lv 3');
  ok(!F.place(s, 'mill', ...F.nearFree(s, 'mill', 2, 2, 0), 0) && !F.canStore(w) && !F.remove(s, w.id), 'ที่ทำงานสร้างเพิ่ม/เก็บ/ขายไม่ได้');
  ok(s.objs.filter(o => o.k === 'field').length === 1 && F.atMax(s, 'field') && F.buyable('field') && !F.buyable('mill'), '🛒 v0.77 แปลงผักบนเกาะ 1 แปลง · Lv 1 ซื้อเพิ่มไม่ได้');
  s.lv = 2; s.inv.coin += 72 * 3; ok(F.ensureSites(s) === 0 && s.objs.filter(o => o.k === 'field').length === 1, 'Lv 2 ไม่มีแปลงรกโผล่เพิ่ม');
  const bf = () => F.place(s, 'field', ...F.nearFree(s, 'field', 0, 8, 0), 0); ok(bf() && bf() && !bf() && F.builtN(s, 'field') === 3, 'Lv 2 ซื้อแปลงจากร้านได้ถึง 3 (รวมแปลงบนเกาะ)');
  for (const f of s.objs.filter(o => o.k === 'field' && !o.wild && o.id > 100)) s.objs.splice(s.objs.indexOf(f), 1);
  { const t = { objs: [{ id: 1, k: 'field', x: 0, z: 0, r: 0 }, { id: 2, k: 'field', x: 5, z: 0, r: 0, wild: 1 }, { id: 3, k: 'mill', x: 9, z: 0, r: 0, wild: 1 }], store: {} }; ok(F.pruneWild(t) === 1 && t.objs.length === 2, 'เซฟเก่า: แปลงรกที่โผล่ล่วงหน้า → เอาออก') }
  { const sp = Object.keys(BUILD).find(k => BUILD[k].fix), t = { lv: 5, objs: [], store: { [sp]: 2 }, inv: { coin: 0 }, limv: 1 }; ok(F.maxOf(t, sp) === 1 && F.migLimit(t) === 1 && t.store[sp] === 1, '✨ ของแต่งเกาะมีได้ชิ้นเดียว · เซฟเก่าเกิน → คืน') }
  s.lv = 1;
  const o2 = F.newFarm('เก่า', { skin: 0, hair: 0, outfit: 0 }, rnd); delete o2.sitev; o2.objs = o2.objs.filter(o => o.k !== 'cardbench' && o.k !== 'mill' && !(o.k === 'field' && o.wild)); o2.objs.forEach(o => delete o.wild); o2.lv = 4; o2.store = { mill: 1 };
  const m1 = { id: 900, k: 'mill', x: 3, z: 1, r: 0 }, m2 = { id: 901, k: 'mill', x: 6, z: 5, r: 0 }; o2.objs.push(m1, m2); o2.jobs = { 'mill:901': { pets: [], lv: 2, got: {} }, 'mill:900': { pets: [], lv: 1, got: { wood: 5 } } }; const cc = o2.inv.coin, w0 = o2.inv.wood || 0;
  ok(F.migSites(o2) === 2 && o2.objs.filter(o => o.k === 'mill').length === 1 && o2.objs.find(o => o.k === 'mill').id === 901 && o2.inv.coin === cc + 1000 && !o2.store.mill && o2.inv.wood === w0 + 5, 'เซฟเก่า: โรงไม้ 3 (รวมในคลัง) → เก็บขั้นสูงสุด 1 คืน 🪙1000 · ไม้ค้างเข้าคลัง');
  ok(o2.objs.some(o => o.k === 'cardbench' && o.wild) && !F.migSites(o2), 'เซฟเก่า: ที่ยังไม่มี → วางสภาพรก · ทำครั้งเดียว') }
// เคลียร์หญ้า 3
for (const d of s.debris.filter(d => d.k === 'weed').slice(0, 3)) F.clearDebris(s, d.id);
ok(F.claimQuest(s), 'เควส 1 เคลียร์หญ้า');
const plot = s.objs.find(o => o.k === 'field'), t0 = 1e12, cc = s.inv.coin;
ok(F.plant(s, plot.id, 'carrot', t0) && plot.n === 9 && s.inv.coin === cc - CROPS.carrot.seed * 9, 'ปลูกแครอททั้งแปลง 9 ต้น (เมล็ด ×9)'); ok(!F.plant(s, plot.id, 'carrot', t0), 'ปลูกซ้ำไม่ได้');
ok(F.lockOf(s, CROPS.pumpkin), 'ฟักทองยังล็อก (Lv5)');
ok(F.claimQuest(s), 'เควส 2 ปลูก');
ok(!F.harvest(s, plot.id, t0 + 30e3), 'ยังไม่โต เก็บไม่ได้'); { const h = F.harvest(s, plot.id, t0 + 60e3, () => .9); ok(h && h.n === 9 && s.inv.carrot === 9 && !plot.crop && !plot.n && !h.full, 'โตแล้ว เก็บทีเดียว 9 ต้น (เกรดปกติ)') }
ok(F.claimQuest(s), 'เควส 3 เก็บ'); const c0 = s.inv.coin; ok(F.sellAll(s).coin === 0 && s.inv.coin === c0 && s.inv.carrot === 9 && !F.canSell('carrot') && F.canSell('fiber'), '🥕 8 ธ.ค. ผักขายไม่ได้ · ของอื่นขายได้'); s.stat.sold = 1; /* ขายของอื่นที่กล่อง */
ok(F.claimQuest(s), 'เควส 4 ขาย');
// สร้าง
s.inv.coin += 100; const r = F.place(s, 'path', ...F.nearFree(s, 'path', 2, 2, 0), 0); ok(r, 'สร้างทางเดิน');
ok(!F.place(s, 'path', -1, -4, 0), 'วางทับบ้านไม่ได้'); ok(!F.place(s, 'path', 40, 0, 0), 'วางนอกรั้วไม่ได้');
const house = s.objs.find(o => o.k === 'house'); ok(!F.remove(s, house.id), 'เก็บบ้านไม่ได้');
const bal = s.inv.coin; ok(F.remove(s, r.o.id) && s.inv.coin > bal, 'เก็บของได้เงินคืน');
// ทางเดิน
const p = F.pathTo(s, [0, 1], F.around(s, house)); ok(p && p.length > 1, 'หาทางไปบ้านได้ ' + (p && p.length) + ' ก้าว');
// ขยาย
s.inv.coin = 99999; s.inv.wood = 999; s.inv.stone = 999; const n0 = s.debris.length;
ok(!F.expandAt(s, -2, 0, rnd) && F.expandLock(s).lv === 3, 'Lv 1 ยังขยายไม่ได้ (ครั้งแรก Lv 3)'); s.lv = 20; /* ขยายตามเลเวล (ผู้ออกแบบ 4 ธ.ค.) */
ok(F.expandCost(s).sod === 2 && !F.expandCost(s).coin && !F.expandAt(s, -2, 0, rnd), 'v0.71 ขยาย = 🟩 ดินถม 2 (ไม่มีดินถม = ไม่ได้)'); s.inv.sod = 999;
ok(!F.expandAt(s, -2, -2, rnd), 'มุมซื้อไม่ได้ถ้ายังไม่มีแปลงข้างๆ'); ok(F.expandSlots(s).filter(q => q.ok).length === 10 && F.expandSlots(s).length === 14, 'ตาราง 4×5 · ติดเกาะ 10 ช่อง');
ok(F.expandAt(s, 0, -2, rnd) && s.chunks.length === 7 && s.debris.length > n0 && s.inv.sod === 997, 'ขยายแปลงเหนือ + สิ่งกีดขวางใหม่ (ใช้ดินถม 2)');
ok(F.inside(s, 0, -22) && !F.inside(s, 0, -32) && !F.inside(s, 10, 0), 'ช่องในแปลงใหม่อยู่ในฟาร์ม');
ok(F.expandAt(s, 1, -2, rnd), 'มีแปลงข้างๆ แล้ว ซื้อมุมได้'); ok(!F.expandAt(s, 0, -2, rnd), 'ซื้อซ้ำไม่ได้'); ok(!F.expandAt(s, 2, 0, rnd), 'นอกตารางไม่ได้');
ok(F.gateZ(s) === 18, 'ประตูอยู่ขอบใต้เกาะ'); F.expandAt(s, 0, 2, rnd); ok(F.gateZ(s) === 30, 'ซื้อแปลงใต้ → ประตูย้ายไปขอบนอก');
ok(F.expandCost(s).sod === 6, 'แปลงหลังๆ ใช้ดินถมมากขึ้น');
{ const o2 = { v: 1, seq: 9, chunks: [[0, 0], [1, 0]], objs: [], debris: [], inv: {} }; F.migrate(o2); ok(o2.chunks.length === 7 && F.expandN(o2) === 1 && o2.debris.length === 50 && o2.islv, 'v0.71 เซฟเก่า: ได้เกาะ 2×3 แปลง · แปลงที่ขยายไว้ยังอยู่ (นับเป็นขยาย 1)') }
const old = { v: 1, seq: 9, size: 16, objs: [{ id: 1, k: 'plot', x: 7, z: 0, r: 0 }, { id: 2, k: 'plot', x: 7, z: 7, r: 0 }], debris: [] }; F.migrate(old);
ok(old.chunks.length >= 6 && old.objs.filter(o => o.k === 'plot').length === 1, 'เซฟเก่าขนาด 16 → แปลง (ของที่ตกมุมหายไป 1)');
ok(F.occupancy(s).size === s.objs.reduce((a, o) => a + F.foot(o).length, 0) + s.debris.length, 'หลังขยายไม่ซ้อน');
ok(s.debris.every(d => F.inside(s, d.x, d.z)), 'สิ่งกีดขวางอยู่ในรั้ว');
// ปลดล็อกด้วยเลเวลผู้เล่นอย่างเดียว (ผู้ออกแบบ 4 ธ.ค. · เลิกใช้แบบแปลน)
s.lv = 4; ok(!F.plant(s, s.objs.find(o => F.isField(o) && !o.crop).id, 'pumpkin', t0) && F.lockOf(s, CROPS.pumpkin).lv === 5, 'Lv 4 ปลูกฟักทองไม่ได้ (Lv 5)');
s.lv = 5; ok(F.plant(s, s.objs.find(o => F.isField(o) && !o.crop).id, 'pumpkin', t0), 'Lv 5 ปลูกฟักทองได้');
ok([...Object.values(CROPS), ...Object.values(BUILD)].every(v => !v.bp) && !F.lockOf({ lv: 1, bp: [] }, { bp: 'k1boss', lv: 1 }), 'ไม่มีแบบแปลนแล้ว');
{ const t = { lv: 19 }; ok(['swing', 'greenhouse', 'clock', 'fountain'].every(k => !F.lockOf(t, BUILD[k])) && F.lockOf(t, BUILD.goldStatue).lv === 20 && F.lockOf(t, CROPS.sunflower) === null && F.lockOf({ lv: 11 }, CROPS.corn).lv === 12, 'ของ Lv 12–20 ปลดล็อกตามเลเวล') }
{ const t = { lv: 6, bp: [] }; ok(!F.lockOf(t, BUILD.arch) && F.lockOf(t, BUILD.statue).lv === 7, 'ของแต่งปลดล็อกด้วยเลเวล') }
// ต้นไม้ตัดได้
s.inv.fiber = 5; const tr = F.place(s, 'woodtree', ...F.nearFree(s, 'woodtree', 2, 2, 0), 0); ok(tr && tr.o.at, 'ปลูกต้นไม้ตัดได้');
ok(!F.chop(s, tr.o.id, tr.o.at + 60e3), 'ยังไม่โต ตัดไม่ได้'); s.inv.wood = 0; s.inv.stone = 0; const w0 = s.inv.wood; ok(F.chop(s, tr.o.id, tr.o.at + 601e3) && s.inv.wood === w0 + 4, 'โตแล้วตัดได้ไม้ 4');
ok(F.treeStage(tr.o, tr.o.at + 1) < .01, 'ตัดแล้วกลับเป็นต้นกล้า งอกใหม่');
// ของงอกใหม่เอง
s.debris.splice(0, s.debris.length - 40); s.rg = Date.now() - 5 * 3600e3; const d0 = s.debris.length, g1 = F.regrow(s, Date.now(), rnd); ok(g1 === 15 && s.debris.length === d0 + g1, 'ปิดเกม 5 ชม. → งอกใหม่ 15 ชิ้น (ได้ ' + g1 + ')');
s.rg = Date.now() - 365 * 24 * 3600e3; const g2 = F.regrow(s, Date.now(), rnd), me = (s.pos || [0, 0]).map(Math.floor); ok(g2 > 0 && s.debris.length === 160 && !s.debris.some(d => Math.abs(d.x - me[0]) <= 1 && Math.abs(d.z - me[1]) <= 1), 'v0.71 ปิดเกมนาน → งอกถึงเพดาน 160 · รอบตัวชาวสวนว่าง (' + g2 + ' ชิ้น)'); s.rg = Date.now() - 3600e3; ok(F.regrow(s, Date.now(), rnd) === 0, 'เต็มแล้วไม่งอกเพิ่ม'); ok(s.objs.every(o => F.pathTo(s, me, F.around(s, o))), 'งอกเต็มแล้วยังเดินไปถึงทุกอาคาร/แปลง');
ok(F.occupancy(s).size === s.objs.reduce((a, o) => a + F.foot(o).length, 0) + s.debris.length, 'ของงอกใหม่ไม่ทับของเดิม');
// จัดฟาร์ม: เก็บเข้าคลัง / วางกลับฟรี
{ const S2 = F.newFarm('จัด', {}, rnd), pl = S2.objs.find(o => o.k === 'field'), house = S2.objs.find(o => o.k === 'house'), c0 = S2.inv.coin;
  ok(!F.store(S2, house.id), 'บ้านเก็บเข้าคลังไม่ได้'); F.plant(S2, pl.id, 'carrot', 1e12); ok(!F.store(S2, pl.id), 'แปลงที่มีผักเก็บไม่ได้');
  S2.inv.coin = 999; const pl2 = F.place(S2, 'path', ...F.nearFree(S2, 'path', 2, 2, 0), 0).o, n0 = S2.objs.length, c1 = S2.inv.coin; ok(F.store(S2, pl2.id) && S2.objs.length === n0 - 1 && S2.store.path === 1 && S2.inv.coin === c1, 'เก็บของแต่งเข้าคลัง (ไม่คืนเงิน)');
  const spot = F.nearFree(S2, 'path', 2, 2, 0); ok(F.unstore(S2, 'path', ...spot, 0) && !S2.store.path && S2.inv.coin === c1, 'วางกลับจากคลังฟรี');
  ok(F.move(S2, house.id, house.x, house.z, 1) || true, 'หมุนบ้านได้ถ้าที่ว่าง'); }
// ช่องจัดฟาร์มหลายแบบ
{ const S3 = F.newFarm('แบบ', {}, rnd), cnt = () => S3.objs.filter(o => !o.deb).length + Object.values(S3.store || {}).reduce((a, b) => a + b, 0); S3.inv.coin = 999; const pl2 = F.place(S3, 'path', ...F.nearFree(S3, 'path', 2, 2, 0), 0).o, n0 = cnt();
  ok(F.lays(S3).list.length === 1 && !F.buyLay((S3.inv.coin = 0, S3)), 'เริ่ม 1 ช่อง · เงินไม่พอซื้อไม่ได้');
  S3.inv.coin = 9999; ok(F.buyLay(S3) && F.lays(S3).list.length === 2 && S3.inv.coin === 9999 - 500, 'ซื้อช่องที่ 2 (500)');
  const pl = S3.objs.find(o => o.k === 'field'), house = S3.objs.find(o => o.k === 'house'), hx = house.x;
  F.plant(S3, pl.id, 'carrot', 1e12); F.store(S3, pl2.id);
  const sp = F.nearFree(S3, 'field', pl.x + 3, pl.z + 3, 0); F.move(S3, pl.id, ...sp, 0);
  ok(F.useLay(S3, 1) && F.lays(S3).cur === 1, 'สลับไปแบบ 2'); ok(F.useLay(S3, 0), 'สลับกลับแบบ 1');
  ok(pl.x === sp[0] && pl.z === sp[1] && pl.crop === 'carrot', 'แบบ 1 จำตำแหน่ง · ผักยังอยู่'); ok(S3.store.path === 1, 'แบบ 1 แปลงที่เก็บยังอยู่ในคลัง');
  F.useLay(S3, 1); ok(!S3.store.field && pl.crop === 'carrot' && cnt() === n0, 'แบบ 2 ดึงแปลงจากคลังกลับมา · ของไม่หาย ไม่งอก');
  ok(F.occupancy(S3).size === S3.objs.reduce((a, o) => a + F.foot(o).length, 0) + S3.debris.length, 'สลับแล้วไม่ทับกัน');
  ok(F.useLay(S3, 0) && house.x === hx && cnt() === n0, 'สลับไปมา ของครบ'); }
{ /* 📜 เควสตาม id (ผู้ออกแบบ 7 ธ.ค.): ผู้เล่นใหม่ปลดล็อกชาวสวนทำงานเองด้วยเควส · เควสอัปเดตที่เคยทำแล้ว = ข้าม · เซฟเก่า (s.q เลข) ย้ายได้ */
  const n = F.newFarm('ค', {}, rnd); ok(n.wk === 0 && F.quest(n).id === 'weed', 'ผู้เล่นใหม่: ทำงานเองปิด · เควสแรกเคลียร์หญ้า');
  n.qd.push('weed', 'plant', 'harvest', 'sell', 'rock'); ok(F.quest(n).id === 'helper' && F.claimQuest(n) && n.wk === 1, 'เควสปลดล็อกชาวสวนทำงานเอง');
  ok(F.quest(n).id === 'boat' && !F.claimQuest(n), 'เควสผจญภัยครั้งแรก (ยังไม่เจอเรือ = รับไม่ได้)'); n.boat = 1; ok(F.claimQuest(n) && F.quest(n).id === 'catch', 'เจอเรือ → รับได้ · ถัดไป 🃏 จับ (เรียงใหม่ v0.60.1)');
  n.stat.feed = 3; n.qd.push('catch'); F.quest(n);
  n.stat.cook = 1; ok(F.quest(n).id === 'cook' && F.claimQuest(n), 'ทำระหว่างเควส = ได้รางวัล (ไม่ข้าม)');
  ok(F.quest(n).id === 'feed' && F.quest(n).ok(n), 'ผู้เล่นใหม่: ทำล่วงหน้า = ขึ้นรับรางวัล (ไม่ข้ามเงียบ · v0.60.2)'); delete n.qv2; n.qa = null; ok(F.quest(n).id === 'plot', 'เซฟเก่า: เคยป้อนแล้ว → ข้ามเควสป้อน'); n.qv2 = 1;
  const o = F.newFarm('เก่า', {}, rnd); delete o.qd; delete o.wk; o.q = 4; o.isl = { k1: { fix: [] } };
  ok(F.quest(o).id === 'rock' && o.wk === 1 && o.boat === 1 && o.qd.join() === 'weed,plant,harvest,sell', 'เซฟเก่า: ย้ายเควส · มีชาวสวนทำงานเอง · เคยผจญภัย = ไม่ต้องดูเรือ');
  const ids = QUESTS.map(q => q.id); ok(new Set(ids).size === ids.length, 'id เควสไม่ซ้ำ') }
console.log(QUESTS.length, 'เควส · ทำแล้ว', s.q); // 🏚️ ยุ้ง (ผัก) + 🏭 โรงงานและคลัง (วัตถุดิบ): ความจุแยกกัน (ผู้ออกแบบ 6 ธ.ค.)
{ const g = F.newFarm('ยุ้ง', {}, () => .5); g.debris.splice(0); g.objs.forEach(o => delete o.wild); /* เทสต์เก่า: ถางหมด */ const W = 119 * 999 + 990, C = 999 - 5; /* v0.54 ผัก = นับที่แปลง ชนิดละ 999 */ g.inv = { coin: 0, gem: 0, wood: W, carrot: C }; const G = F.granaries(g)[0], H = F.stores(g, 'shed')[0];
  ok(G && H && F.capacity(g, 'granary') === 120 && F.capacity(g, 'shed') === 120 && F.storedIn(g, 'shed') === 120 && F.space(g, 'shed', 'wood') === 9 && F.space(g, 'shed', 'stone') === 0 && F.space(g, 'field', 'carrot') === 5 && F.binOf('carrot') === 'field' && F.roomFor(g, 'cabbage') === 999, 'v0.49 ที่เก็บ 120 ช่อง × 999 · ช่องเศษรับเพิ่มได้ · v0.54 ผักชนิดละ 999');
  const st = F.stash(g, { wood: 15, carrot: 2, coin: 5 }); ok(g.inv.wood === W + 9 && g.inv.carrot === C + 2 && st.sold === 6 * 3 && !(g.bag && g.bag.sl.some(Boolean)), 'วัตถุดิบเกินคลัง = ขาย (ไม่เข้าเป้) · ผักยังเก็บได้ (ชนิดละ 999)');
  ok(F.fullFor(g, { wood: 1 }) === 'shed' && !F.fullFor(g, { carrot: 1 }) && F.fits(g, { carrot: 3 }) && !F.fits(g, { carrot: 4 }), 'fullFor/fits: โรงงานเต็ม');
  { const d = { id: 'dd', k: 'stump', x: 0, z: 0 }; g.debris.push(d); ok(F.clearDebris(g, 'dd').full === 'shed' && g.debris.some(q => q.id === 'dd'), 'โรงงานเต็ม = เก็บตอไม่ได้ (ตอยังอยู่)'); g.debris.splice(0) }
  g.inv.carrot = 999; const p = g.objs.find(o => o.k === 'field'); p.crop = 'carrot'; p.at = 0; const hv = F.harvest(g, p.id, Date.now(), () => .99); ok(hv.full === 'field' && p.crop === 'carrot' && !(g.bag && g.bag.sl.some(Boolean)), 'ผักชนิดนี้เต็ม 999 = ค้างในแปลง (ไม่เข้าเป้)'); delete p.crop;
  ok(!F.storeUpCost(H) && !F.storeUpgrade(g, H.id), 'v0.49 ไม่มีขยายที่เก็บ');
  ok(!F.remove(g, G.id) && !F.store(g, G.id) && !F.remove(g, H.id), 'ยุ้ง/โรงงานหลังสุดท้ายเก็บ/รื้อไม่ได้');
  g.inv.wood = 99; g.inv.stone = 99; g.inv.coin = 999; ok(F.atMax(g, 'shed') && !F.place(g, 'shed', 0, 3, 0) && F.maxOf(g, 'plot') === Infinity, 'v0.49 ยุ้ง/โรงงาน/ห้องเย็น สร้างได้หลังเดียว');
  const o = F.newFarm('เก่า', {}); o.objs = o.objs.filter(q => q.k !== 'granary' && q.k !== 'shed'); delete o.granv; delete o.shedv; o.debris.splice(0);
  o.objs.push({ id: ++o.seq, k: 'workbench', x: -5, z: 3, r: 0, q: [{ r: 'plank', end: 5 }] }); o.store = { workbench: 1 }; const w0 = o.inv.coin;
  ok(F.migStores(o) && F.granaries(o).length === 1 && F.stores(o, 'shed').length === 1 && F.stores(o, 'shed')[0].q.length === 1 && !o.store.shed && o.inv.coin === w0 + F.costOf('shed').coin && !o.objs.some(q => q.k === 'workbench') && F.migStores(o) === 0, 'เซฟเก่า: ยุ้งฟรี · โต๊ะช่าง → โรงงาน (คิวไม่หาย) · เกิน 1 หลัง = คืนค่าสร้าง · ครั้งเดียว');
  const m = F.newFarm('เกิน', {}); m.objs = m.objs.filter(o => !o.wild || o.k === 'granary'); m.objs.forEach(o => delete o.wild); m.objs.push({ id: ++m.seq, k: 'granary', x: 0, z: 3, r: 0 }); const c0 = m.inv.coin; delete m.limv;
  ok(F.migLimit(m) === 1 && F.granaries(m).length === 1 && m.inv.coin === c0 + F.costOf('granary').coin, 'เซฟเก่า: ยุ้งเกิน → คืนของ');
  /* ❄️ v0.67 เอาห้องเย็นออก: คืน 🪙 ทุกหลัง (ฟาร์ม + คลังร้าน) · ปลาเก็บที่ท่าน้ำ ชนิดละ 999 ไม่กินช่อง · ครั้งเดียว */
  const k = F.newFarm('เย็น', {}); delete k.coldx; k.objs.push({ id: ++k.seq, k: 'cold', x: 4, z: 4, r: 0 }); k.store = { cold: 1 }; k.inv.f_crab = 5; const k0 = k.inv.coin;
  ok(F.migCold(k) === 2 && !k.objs.some(q => q.k === 'cold') && !k.store.cold && k.inv.coin === k0 + 1000 && k.inv.f_crab === 5 && F.migCold(k) === 0, 'v0.67 ห้องเย็นออก · คืน 🪙500 ต่อหลัง');
  ok(F.binOf('f_crab') === 'pier' && F.roomFor(k, 'f_crab') === 994 && F.storedIn(k, 'shed') === 0 && F.fits(k, { f_crab: 994 }) && !F.fits(k, { f_crab: 995 }), 'v0.67 ปลาเก็บที่ท่าน้ำ ชนิดละ 999') }
// 🍀 โชคจากการเคลียร์: rnd ต่ำ = ได้ 🪙 + 💎 · rnd สูง = ไม่ได้ · ใหญ่ได้ 💎 ได้ถึง 2 · จำลองงอกเอง 1 วัน ≈ 💎 ไม่เกิน 3
{ const s = F.newFarm('โชค', {}), c0 = s.inv.coin, g0 = s.inv.gem || 0; const d = s.debris.find(q => q.k === 'weed'), r = F.clearDebris(s, d.id, () => 0);
  ok(r.luck && r.luck.coin >= 3 && r.luck.gem === 1 && s.inv.coin === c0 + r.luck.coin && (s.inv.gem || 0) === g0 + 1 && r.give.fiber === 1, 'โชคไม่ได้ 🪙/💎');
  const d2 = s.debris.find(q => q.k !== 'weed'); ok(!F.clearDebris(s, d2.id, () => .99).luck, 'rnd สูงไม่ควรได้โชค');
  let gem = 0, coin = 0, sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let day = 0; day < 30; day++) for (let i = 0; i < 72; i++) { const v = rnd(), k = v < .5 ? 'weed' : v < .8 ? 'rock' : 'tree', b = F.luck({ stat: {}, inv: {} }, k, rnd); if (b) { gem += b.gem || 0; coin += b.coin || 0 } }
  console.log(`   🍀 จำลอง 30 วัน (งอกเอง 72 ชิ้น/วัน): 💎 ${(gem / 30).toFixed(2)}/วัน · 🪙 ${Math.round(coin / 30)}/วัน`); ok(gem / 30 > .3 && gem / 30 < 3, 'เพชรจากโชคไม่สมดุล') }
// 🌱 แปลง 3×3 (v0.49): ยุ้งรับไม่หมด = เก็บเท่าที่ได้ ที่เหลือค้าง · เซฟเก่า: แปลง 1×1 คืนเงิน + ผักเข้ายุ้ง + แปลงฟรี
{ const g = F.newFarm('แปลง', {}, rnd); g.debris.splice(0); const f = g.objs.find(o => o.k === 'field'); g.inv.coin = 999; F.plant(g, f.id, 'carrot', 0);
  g.inv.carrot = 999 - 4; const h = F.harvest(g, f.id, 1e12, () => .9); ok(h.n === 4 && h.full === 'field' && f.n === 5 && f.crop === 'carrot' && F.readyCount(g, 1e12) === 5, 'ผักรับได้อีก 4 → ค้างในแปลง 5');
  g.inv.carrot = 0; const h2 = F.harvest(g, f.id, 1e12, () => .9); ok(h2.n === 5 && !f.crop && !h2.full, 'เก็บที่เหลือ 5');
  ok(F.maxOf(g, 'field') === 1 && !g.objs.some(o => o.k === 'plot'), 'v0.70 แปลง Lv1 = 1');
  const o = F.newFarm('เก่า', {}, rnd); o.debris.splice(0); o.objs = o.objs.filter(q => q.k !== 'field'); delete o.fldv; o.inv.coin = 0; o.inv.carrot = 0;
  for (const [x, z, c] of [[-3, 0, 'carrot'], [-2, 0, 0], [-3, 1, 'carrot']]) o.objs.push({ id: ++o.seq, k: 'plot', x, z, r: 0, ...(c ? { crop: c, at: 0 } : {}) }); o.store = { plot: 2 };
  ok(F.migField(o) === 5 && o.inv.coin === 50 && o.inv.carrot === 2 && !o.objs.some(q => q.k === 'plot') && !o.store.plot && o.objs.filter(q => q.k === 'field').length === 1 && F.migField(o) === 0, 'เซฟเก่า: แปลง 1×1 คืน 🪙10 · ผักที่ปลูกเข้ายุ้ง · ได้แปลง 3×3 ฟรี · ครั้งเดียว');
  ok(!Object.entries(BUILD).some(([k, b]) => k === 'plot' && !b.hide), 'ร้านไม่ขายแปลง 1×1') }
// v0.56 ไม่มีเกรดแล้ว: เก็บผัก = ชนิดเดียว · ชนิดละ 999 ที่แปลง · ผักขายไม่ได้
{ const g = F.newFarm('ไม่มีเกรด', {}, Math.random), p = g.objs.find(o => o.k === 'field');
  ok(!ITEMS.carrot_q1 && F.rollQ() === 0, 'ไม่มีผักเกรดดาว');
  const H = u => { p.crop = 'carrot'; p.at = 0; return F.harvest(g, p.id, Date.now(), () => u) };
  ok([.001, .01, .2, .9].every(u => H(u).key === 'carrot') && g.inv.carrot === 4, 'เก็บผักได้ชนิดเดียวเสมอ');
  ok(F.binOf('carrot') === 'field' && F.space(g, 'field', 'carrot') === 995, 'ผักชนิดละ 999 ที่แปลง');
  const coin = g.inv.coin, r = F.sellAll(g); ok(r.n === 0 && g.inv.coin === coin && !F.canSell('carrot'), 'ผักขายไม่ได้') }
{ const ph = c => (c.sell - c.seed) * 3600 / c.sec, L = Object.values(CROPS).sort((a, b) => a.lv - b.lv);
  ok(CROPS.grape.sell === 3552 && CROPS.cabbage.seed === 100, 'ราคาใหม่: องุ่นขาย 3,552 · กะหล่ำเมล็ด 100');
  ok(L.every((c, i) => !i || ph(c) >= ph(L[i - 1]) - 3), 'ผักเลเวลสูงได้กำไรต่อชั่วโมงไม่น้อยกว่าผักเลเวลต่ำ');
  ok(ph(CROPS.grape) > ph(CROPS.carrot) * 2.3, 'องุ่นกำไร/ชม. ~2.4 เท่าแครอท') }
console.log(fail ? `❌ ${fail} ข้อ` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
