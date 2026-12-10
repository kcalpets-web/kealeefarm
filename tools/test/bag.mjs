// ทดสอบ 🎒 เป้ (ผู้ออกแบบ 8 ธ.ค.): node tools/test/bag.mjs
import * as B from '../../src/bag/logic.js';
import * as F from '../../src/farm/logic.js';
import '../../src/data/mine.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const s = F.newFarm('เป้', {}, () => .5);
ok(B.ensure(s).n === 120 && B.ensure(s).sl.length === 120 && B.used(s) === 0, 'เริ่ม 120 ช่อง ว่าง'); const old = { bag: { n: 10, sl: [] } }; ok(B.ensure(old).n === 120 && old.bag.sl.length === 120, 'เซฟเก่า 10 ช่อง → 120');
ok(B.add(s, 'stone', 1200) === 1200 && s.bag.sl[0].n === 999 && s.bag.sl[1].n === 201, 'ช่องละไม่เกิน 999 · เกินไปช่องถัดไป');
B.add(s, 'stone', 5); ok(s.bag.sl[1].n === 206 && B.used(s) === 2, 'ชนิดเดิมรวมกองก่อน');
B.add(s, 'copper', 3); B.add(s, 'fiber', 2); ok(B.used(s) === 4, 'ชนิดต่างกัน = คนละช่อง');
ok(B.swap(s, 2, 9) && s.bag.sl[9].k === 'copper' && !s.bag.sl[2], 'สลับช่อง (จัดแถบด่วนเอง)');
B.add(s, 'coal', 4); const ci = s.bag.sl.findIndex(q => q && q.k === 'coal'); s.bag.sl[8] = { k: 'coal', n: 2 }; ok(B.swap(s, 8, ci) && s.bag.sl[ci].n === 6 && !s.bag.sl[8], 'ลากชนิดเดียวกันทับ = รวมกอง');
/* เป้ → คลัง */
const st0 = s.inv.stone || 0, room = F.space(s, 'shed', s.bag.sl[0].k); const m = B.toStore(s, 0); ok(m === Math.min(999, room) && s.inv.stone === st0 + m, 'ย้ายช่องเข้าคลัง (ไม่เกินที่ว่าง)');
s.inv.stone = 0; s.inv.wood = 0; s.inv.wood = 999 * (F.capacity(s, 'shed') - F.storedIn(s, 'shed')); const left0 = B.total(s); const d = B.dump(s); ok(d.moved === 0 && d.left === left0, 'คลังเต็ม = ย้ายไม่ได้ ของยังอยู่ในเป้'); s.inv.wood = 0; s.inv.stone = 0; s.bag.sl.forEach(q => q && q.k === 'stone' && (q.n = 10));
const d2 = B.dump(s); ok(d2.moved > 0 && d2.left === 0 && B.used(s) === 0, 'เทเข้าคลังทั้งหมด');
s.inv.carrot = 5; ok(B.fromStore(s, 'carrot', 3) === 3 && s.inv.carrot === 2 && B.count(s, 'carrot') === 3, 'หยิบจากคลังใส่เป้');
B.add(s, 'coal', 7); const di = s.bag.sl.findIndex(q => q && q.k === 'coal'); ok(B.drop(s, di).n === 7 && !s.bag.sl[di] && !B.count(s, 'coal'), '🗑️ ทิ้งทั้งกอง');
/* 🍲 อาหาร: ใส่เป้ · v0.49 ไม่มีพลังงาน = กินไม่ได้ · เข้าคลัง = กลับ s.food */
s.food = { kibble: 6 }; ok(B.fromStore(s, 'kibble', 4) === 4 && s.food.kibble === 2 && !B.usable('kibble'), 'อาหารจากยุ้งใส่เป้ · กินเติม ⚡ ไม่ได้แล้ว');
const fi = s.bag.sl.findIndex(q => q && q.k === 'kibble'); ok(!B.use(s, fi) && B.count(s, 'kibble') === 4, 'แตะใช้ = ไม่กิน (ของไม่หาย)');
ok(B.toStore(s, fi) === 4 && s.food.kibble === 6, 'อาหารเข้าคลัง = กลับยุ้ง');
/* 120 ช่อง = ไม่มีขยายแล้ว */
s.inv.coin = 1e6; ok(!B.nextUp(s) && !B.upgrade(s) && s.inv.coin === 1e6, '120 ช่อง ไม่มีขยาย (ไม่หักเหรียญ)');
/* ⇩ เท (v0.46): ของที่คลังมีอยู่แล้วเข้าคลัง · ของใหม่ค้างในเป้ */
{ const t = F.newFarm('เท', {}); t.inv.stone = 3; t.inv.coal = 0; t.food = { kibble: 1 }; B.addAll(t, { stone: 4, coal: 2, kibble: 2 });
  const r = B.stack(t); ok(r.moved === 6 && t.inv.stone === 7 && t.food.kibble === 3 && B.count(t, 'coal') === 2 && r.kinds === 2, '⇩ เท: หิน + อาหารเข้าคลัง · ถ่านใหม่ค้างในเป้') }
/* ⇧ เติมเป้จากคลัง: เฉพาะชนิดที่มีกองในเป้ · ไม่เปิดช่องใหม่ */
{ const t = F.newFarm('เติม', {}); t.inv.stone = 30; t.inv.coal = 9; t.food = { kibble: 7 }; B.addAll(t, { stone: 1, kibble: 1 }); const u0 = B.used(t);
  const r = B.fill(t); ok(r.moved === 37 && B.count(t, 'stone') === 31 && !t.inv.stone && B.count(t, 'kibble') === 8 && !t.food.kibble && t.inv.coal === 9 && B.used(t) === u0, '⇧ เติมเป้: หิน + อาหารที่มีกองในเป้ดึงจากคลัง · ถ่านไม่ยุ่ง') }
/* 🏝️ ของจากเกาะ (v0.45): 🪙💎 เข้ากระเป๋าตังค์ · วัตถุดิบเข้าเป้ · เป้เต็ม = เข้าคลัง */
{ const t = F.newFarm('เกาะ', {}); const c0 = t.inv.coin || 0, r = B.loot(t, { coin: 50, gem: 2, wood: 3 });
  ok(t.inv.coin === c0 + 50 && t.inv.gem >= 2 && B.count(t, 'wood') === 3 && !t.inv.wood && r.bag.wood === 3, 'ของเกาะ: เงินเข้ากระเป๋า · ไม้เข้าเป้');
  const b = B.ensure(t); for (let i = 0; i < b.n; i++) b.sl[i] = { k: 'stone', n: B.BAG.max }; const w0 = t.inv.wood || 0, r2 = B.loot(t, { wood: 4 });
  ok(r2.over.wood === 4 && (t.inv.wood === w0 + 4 || r2.sold), 'เป้เต็ม = ไม้เข้าคลังแทน') }
/* 🪙 ขายจากเป้ · ❄️ ปลาเข้าห้องเย็น */
{ const t = F.newFarm('ขาย', {}); B.add(t, 'stone', 10); const i = t.bag.sl.findIndex(q => q && q.k === 'stone'), c0 = t.inv.coin, v = F.valOf('stone');
  const r = B.sell(t, i, 4); ok(r && r.n === 4 && t.inv.coin === c0 + 4 * v && t.bag.sl[i].n === 6, 'ขายจากเป้ 4 ชิ้น = เหรียญตามราคาคลัง');
  ok(B.sell(t, i).n === 6 && !t.bag.sl[i], 'ขายทั้งกอง = ช่องว่าง'); t.bag.sl[0] = { k: 'kibble', n: 2 }; ok(!B.sell(t, 0, 1) && !B.sellable('kibble'), 'อาหารน้องขายจากเป้ไม่ได้') }
/* 🗂️ หมวดในเป้ */
ok(B.catOf('kibble') === 'food' && B.catOf('carrot') === 'crop' && B.catOf('wood') === 'mat' && B.catOf('copper') === 'ore', 'หมวด: อาหาร ผัก วัตถุดิบ แร่');
{ const t = F.newFarm('หมวด', {}); B.add(t, 'wood', 3); B.add(t, 'carrot', 2); ok(B.catN(t, 'all') === 2 && B.catN(t, 'crop') === 1 && B.catN(t, 'fish') === 0, 'นับช่องตามหมวด') }
import '../../src/data/soil.js';
{ const t = F.newFarm('ดิน', {}); const s0 = t.inv.soil || 0, r = B.loot(t, { soil: 5, wood: 2 }); ok(t.inv.soil === s0 + 5 && B.count(t, 'soil') === 0 && B.count(t, 'wood') === 2 && !Object.keys(r.over).length, '🏜️ v0.76.7 ดินจากเกาะเข้าคลังเลย · ไม้เข้าเป้');
  B.add(t, 'soil', 7); ok(B.noBagMig(t) === 7 && B.count(t, 'soil') === 0 && t.inv.soil === s0 + 12, 'เซฟเก่า: ดินในเป้ → คลัง') }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
