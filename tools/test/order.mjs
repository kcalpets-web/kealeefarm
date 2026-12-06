// ทดสอบ 📋 ออเดอร์รายวัน (ผู้ออกแบบ 7 ธ.ค.): node tools/test/order.mjs
import * as O from '../../src/order/logic.js';
import * as F from '../../src/farm/logic.js';
import { CROPS } from '../../src/data/farm.js';
import { ORD_N, ORD_GEM, ORD_MIN } from '../../src/data/orders.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const s = F.newFarm('ออเดอร์', {}, Math.random), t = new Date(2026, 11, 7, 9).getTime();
const O1 = O.ensure(s, t); ok(O1.list.length === ORD_N && O1.list.every(o => o.lines.length >= 1 && o.who), 'วันละ 3 ใบ มีผู้สั่ง');
ok(O.ensure(s, t + 3600e3) === O1, 'วันเดียวกัน = ใบเดิม'); ok(O.ensure(s, t + 864e5).d !== O1.d, 'วันใหม่ = สุ่มใหม่');
for (let lv = 1; lv <= 30; lv += 3) { const q = F.newFarm('x', {}, Math.random); q.lv = lv; for (let i = 0; i < 20; i++) { const o = O.make(q); if (o.lines.some(L => CROPS[L.k] && CROPS[L.k].lv > lv)) { ok(false, `Lv ${lv} ได้ผักที่ยังไม่ปลด`); break } } }
ok(true, 'สุ่มเฉพาะผักที่ปลดแล้ว');
// ส่งของ + รางวัล
const s2 = F.newFarm('ส่ง', {}, Math.random); s2.lv = 5; const O2 = O.ensure(s2, t);
O2.list = [{ who: 'a', lines: [{ k: 'carrot', n: 10 }], done: 0 }, { who: 'b', lines: [{ k: 'carrot', n: 3, q: 1 }], done: 0 }, { who: 'c', lines: [{ k: 'kibble', n: 2 }, { k: 'wood', n: 5 }], done: 0 }];
ok(!O.canDo(s2, O2.list[0]) && !O.deliver(s2, 0, t), 'ของไม่ครบ = ส่งไม่ได้');
s2.inv.carrot = 10; const c0 = s2.inv.coin, r = O.deliver(s2, 0, t); ok(r && s2.inv.carrot === 0 && s2.inv.coin - c0 === Math.max(ORD_MIN(5), 18 * 10) && r.coin === s2.inv.coin - c0, 'ส่งแครอท 10 = 1.5 เท่า (หรือขั้นต่ำ) · ของหาย');
ok(!O.deliver(s2, 0, t), 'ส่งซ้ำไม่ได้');
s2.inv.carrot = 5; s2.inv.carrot_q1 = 1; s2.inv.carrot_q3 = 2; ok(O.canDo(s2, O2.list[1]), 'เกรดสูงกว่านับได้ (🥉 ขึ้นไป)');
O.deliver(s2, 1, t); ok(s2.inv.carrot === 5 && s2.inv.carrot_q1 === 0 && s2.inv.carrot_q3 === 0, 'ใช้เกรดต่ำสุดที่ใช้ได้ก่อน · ไม่แตะผักปกติ');
ok(O.lineVal({ k: 'carrot', n: 3, q: 1 }) === 14 * 3 * 2, 'ใบเกรดดาว = 2 เท่า');
s2.food = { kibble: 2 }; s2.inv.wood = 5; const g0 = s2.inv.gem || 0, r3 = O.deliver(s2, 2, t); ok(r3 && r3.gem === ORD_GEM && s2.inv.gem === g0 + ORD_GEM && s2.food.kibble === 0, 'ส่งครบ 3 ใบ = 💎10 · อาหารหักจาก s.food');
// เปลี่ยนออเดอร์
const s3 = F.newFarm('เปลี่ยน', {}, Math.random); O.ensure(s3, t); ok(O.reroll(s3, 0, t) && !O.reroll(s3, 1, t) && O.rerollLeft(s3, t) === 0, 'เปลี่ยนฟรีวันละ 1 ครั้ง'); ok(O.rerollLeft(s3, t + 864e5) === 1, 'วันใหม่เปลี่ยนได้อีก');
console.log(fail ? `❌ ${fail} ข้อ` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
