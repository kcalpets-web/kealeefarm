// ทดสอบ 🏖️ ชายหาด + 🎣 ตกปลา (ผู้ออกแบบ 7 ธ.ค.): node tools/test/beach.mjs
import * as B from '../../src/beach/logic.js';
import * as F from '../../src/farm/logic.js';
import { FISH, RODS, BFIX } from '../../src/data/beach.js';
import { ITEMS } from '../../src/data/farm.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('หาด', {}, rnd); s.inv.coin = 99999;
ok(!B.canFish(s) && !B.catchFish(s), 'ยังไม่ซ่อมท่าน้ำ = ตกปลาไม่ได้');
ok(!B.canFix(s, 'hut').ok && B.canFix(s, 'hut').why.includes('ท่าน้ำ'), 'กระท่อมต้องซ่อมท่าน้ำก่อน');
ok(!B.repair(s, 'pier') && B.canFix(s, 'pier').poor, 'ของไม่พอ = ซ่อมไม่ได้');
Object.assign(s.inv, { wood: 200, fiber: 100, plank: 20, rope: 20 }); const w0 = s.inv.wood;
ok(B.repair(s, 'pier') && B.canFish(s) && s.inv.wood === w0 - BFIX.pier.cost.wood && !B.repair(s, 'pier'), 'ซ่อมท่าน้ำ → ได้เบ็ด · ซ่อมซ้ำไม่ได้');
ok(!B.rodUp(s) && !B.buyBait(s, 'worm'), 'ยังไม่ซ่อมกระท่อม = อัปเบ็ด/ซื้อเหยื่อไม่ได้');
const r = B.catchFish(s, 'shore', rnd); ok(r && FISH[r.k] && s.inv[r.key] === 1 && s.stat.fish === 1 && ITEMS[r.key], 'ตกได้ปลา → เข้าคลัง ' + r.f.name);
ok(F.binOf(r.key) === 'granary' && F.valOf(r.key) >= r.f.sell, 'ปลาเก็บในยุ้ง · ราคาขายตามเกรด');
{ const t = F.newFarm('ข', {}, rnd); B.ensure(t).fix.push('pier'); const n = {}; for (let i = 0; i < 3000; i++) { const x = B.rollFish(t, 'shore', rnd); const k = FISH[x.k].junk ? 'J' : FISH[x.k].rar; n[k] = (n[k] || 0) + 1 }
  ok(!n.E && !n.L && n.R > 60 && n.B > 2000 && n.J > 200, 'เบ็ดไม้ไผ่: B ส่วนใหญ่ · R นิดหน่อย · ไม่มี E/L ' + JSON.stringify(n));
  B.ensure(t).rod = 4; const m = {}; for (let i = 0; i < 4000; i++) { const x = B.rollFish(t, 'pier', rnd); const k = FISH[x.k].junk ? 'J' : FISH[x.k].rar; m[k] = (m[k] || 0) + 1 }
  ok(m.E > 300 && m.L > 20 && m.R > n.R, 'เบ็ดเกล็ดมังกร + ปลายท่า: มี E และ L ' + JSON.stringify(m)) }
ok(B.repair(s, 'hut'), 'ซ่อมกระท่อม'); const c0 = s.inv.coin;
ok(B.buyBait(s, 'worm') && s.beach.bait.worm === 5 && s.inv.coin === c0 - 30, 'ซื้อไส้เดือน 5 ตัว 30🪙');
ok(B.castSec(s) < RODS[0].sec, 'ใช้เหยื่อ = รอสั้นลง'); B.catchFish(s, 'pier', rnd); ok(s.beach.bait.worm === 4, 'ตกปลา 1 ครั้งใช้เหยื่อ 1');
s.beach.use = 0; B.catchFish(s, 'pier', rnd); ok(s.beach.bait.worm === 4 && B.castSec(s) === RODS[0].sec, 'ปิดใช้เหยื่อ = ไม่เสียเหยื่อ');
ok(B.rodUp(s) && s.beach.rod === 1 && B.rod(s).name === RODS[1].name, 'อัปเบ็ดขั้น 2 (ไม้ + เชือก + 🪙)'); ok(!B.rodUp(s), 'ขั้น 3 ต้องใช้วัตถุดิบเกาะ 2');
{ const sold = F.sellAll(s); ok(sold.n >= 3 && !Object.keys(s.inv).some(k => ITEMS[k] && ITEMS[k].fish && s.inv[k] > 0), 'ขายปลาที่กล่องขายของได้') }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
