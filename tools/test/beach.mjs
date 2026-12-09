// ทดสอบ 🏖️ ชายหาด + 🎣 ตกปลา (ผู้ออกแบบ 7 ธ.ค.): node tools/test/beach.mjs
import * as B from '../../src/beach/logic.js';
import * as F from '../../src/farm/logic.js';
import { FISH, RODS, BFIX } from '../../src/data/beach.js';
import { ITEMS } from '../../src/data/farm.js';
import * as BG from '../../src/bag/logic.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('หาด', {}, rnd); s.inv.coin = 99999;
ok(!B.canFish(s) && !B.catchFish(s), 'ยังไม่ซ่อมท่าน้ำ = ตกปลาไม่ได้');
ok(!B.canFix(s, 'hut').ok && B.canFix(s, 'hut').why.includes('ท่าน้ำ'), 'กระท่อมต้องซ่อมท่าน้ำก่อน');
ok(!B.repair(s, 'pier') && B.canFix(s, 'pier').lv === 4, 'v0.70 ท่าน้ำปลด Lv 4'); s.lv = 4;
ok(!B.repair(s, 'pier') && B.canFix(s, 'pier').poor, 'ของไม่พอ = ซ่อมไม่ได้');
Object.assign(s.inv, { wood: 200, fiber: 100, plank: 20, rope: 20 }); const w0 = s.inv.wood;
ok(B.repair(s, 'pier') && B.canFish(s) && s.inv.wood === w0 - BFIX.pier.cost.wood && !B.repair(s, 'pier'), 'ซ่อมท่าน้ำ → ได้เบ็ด · ซ่อมซ้ำไม่ได้');
ok(!B.rodUp(s) && !B.buyBait(s, 'worm'), 'ยังไม่ซ่อมกระท่อม = อัปเบ็ด/ซื้อเหยื่อไม่ได้');
const r = B.catchFish(s, 'shore', rnd); ok(r && FISH[r.k] && !s.inv[r.key] && BG.count(s, r.key) === 1 && r.bag && s.stat.fish === 1 && ITEMS[r.key], 'ตกได้ปลา → เข้า 🎒 เป้ ' + r.f.name);
ok(F.binOf(r.key) === 'pier' && F.valOf(r.key) >= r.f.sell, 'ปลาเก็บในห้องเย็น · ราคาขายตามเกรด');
{ const t = F.newFarm('ข', {}, rnd); B.ensure(t).fix.push('pier'); const n = {}; for (let i = 0; i < 3000; i++) { const x = B.rollFish(t, 'shore', rnd); const k = FISH[x.k].junk ? 'J' : FISH[x.k].rar; n[k] = (n[k] || 0) + 1 }
  ok(!n.E && !n.L && n.R > 60 && n.B > 2000 && n.J > 200, 'เบ็ดไม้ไผ่: B ส่วนใหญ่ · R นิดหน่อย · ไม่มี E/L ' + JSON.stringify(n));
  B.ensure(t).rod = 4; const m = {}; for (let i = 0; i < 4000; i++) { const x = B.rollFish(t, 'pier', rnd); const k = FISH[x.k].junk ? 'J' : FISH[x.k].rar; m[k] = (m[k] || 0) + 1 }
  ok(m.E > 300 && m.L > 20 && m.R > n.R, 'เบ็ดเกล็ดมังกร + ปลายท่า: มี E และ L ' + JSON.stringify(m)) }
ok(B.repair(s, 'hut'), 'ซ่อมกระท่อม'); const c0 = s.inv.coin;
ok(B.buyBait(s, 'worm') && s.beach.bait.worm === 5 && s.inv.coin === c0 - 30, 'ซื้อไส้เดือน 5 ตัว 30🪙');
ok(B.castSec(s) < RODS[0].sec, 'ใช้เหยื่อ = รอสั้นลง'); B.catchFish(s, 'pier', rnd); ok(s.beach.bait.worm === 4, 'ตกปลา 1 ครั้งใช้เหยื่อ 1');
s.beach.use = 0; B.catchFish(s, 'pier', rnd); ok(s.beach.bait.worm === 4 && B.castSec(s) === RODS[0].sec, 'ปิดใช้เหยื่อ = ไม่เสียเหยื่อ');
ok(B.rodUp(s) && s.beach.rod === 1 && B.rod(s).name === RODS[1].name, 'อัปเบ็ดขั้น 2 (ไม้ + เชือก + 🪙)'); ok(!B.rodUp(s), 'ขั้น 3 ต้องใช้วัตถุดิบเกาะ 2');
BG.dump(s); { const sold = F.sellAll(s); ok(sold.n >= 3 && !Object.keys(s.inv).some(k => ITEMS[k] && ITEMS[k].fish && s.inv[k] > 0), 'ขายปลาที่กล่องขายของได้') }
// 🎒 เป้เต็ม = ตกไม่ได้ (v0.45)
{ const t = F.newFarm('เป้', {}, rnd); B.ensure(t).fix.push('pier'); ok(B.bagOk(t), 'เป้ว่าง = ตกได้');
  const b = BG.ensure(t); for (let i = 0; i < b.n; i++) b.sl[i] = { k: 'wood', n: BG.BAG.max }; ok(!B.bagOk(t), 'เป้เต็มของอื่น = ตกไม่ได้');
  const x = B.catchFish(t, 'shore', rnd); ok(x && !x.bag && (t.inv[x.key] === 1 || x.sold), 'ถ้าเผลอตกตอนเป้เต็ม = เข้ายุ้ง (กันของหาย)');
  b.sl[0] = { k: x.key, n: 3 }; ok(B.bagOk(t), 'มีกองปลาที่ยังไม่เต็ม = ตกได้') }
// 🪱 เหยื่อหลายชนิด · 📖 สมุดปลา · 📋 ปลาในออเดอร์ (ขั้น 2)
{ const t = F.newFarm('เหยื่อ', {}, rnd); t.inv.coin = 99999; t.beach = { fix: ['pier', 'hut'], rod: 0, bait: {}, use: 1 };
  ok(!B.buyBait(t, 'cricket') && B.baitLock(t, 'cricket') === 1, 'จิ้งหรีดต้องเบ็ดขั้น 2'); t.beach.rod = 2;
  ok(B.buyBait(t, 'cricket') && B.buyBait(t, 'glow') && t.beach.bait.cricket === 5 && t.beach.bait.glow === 5, 'เบ็ดขั้น 3 ซื้อจิ้งหรีด + เรืองแสงได้');
  const o0 = B.odds(t, 'shore'); B.setBait(t, 'cricket'); const o1 = B.odds(t, 'shore'); B.setBait(t, 'glow'); const o2 = B.odds(t, 'shore');
  ok(B.baitOn(t) === 'glow' && o1[1] > o0[1] * 1.3 && o2[2] > o0[2] * 1.8 && o2[4] < o0[4], 'จิ้งหรีด = R มากขึ้น · เรืองแสง = E มากขึ้น ของแปลกน้อยลง');
  B.setBait(t, null); ok(!B.baitOn(t) && B.castSec(t) === B.rod(t).sec, 'เลือกไม่ใช้เหยื่อ'); B.setBait(t, 'glow');
  const g0 = t.inv.gem || 0; let firstGem = 0, again = 0; for (let i = 0; i < 40; i++) { const r = B.catchFish(t, 'pier', rnd); if (r.fresh) firstGem += r.gem; else if (r.gem) again++ }
  ok(t.beach.bait.glow === 0 && (t.inv.gem || 0) - g0 === firstGem && firstGem > 0 && !again, 'จับได้ครั้งแรก = 💎 (ครั้งเดียวต่อชนิด) · เหยื่อหมดแล้วตกต่อได้');
  ok(B.bookN(t) === Object.keys(t.beach.book).filter(k => !FISH[k].junk).length && Object.keys(t.beach.best).every(k => t.beach.best[k] >= 1), 'สมุดปลานับชนิด + เกรดดีสุด');
  const O = await import('../../src/order/logic.js'); t.lv = 10; let fishLine = null; for (let i = 0; i < 60 && !fishLine; i++) fishLine = O.make(t, rnd).lines.find(L => FISH[L.k]);
  ok(fishLine && t.beach.book[fishLine.k] && FISH[fishLine.k].rar !== 'L', 'ออเดอร์ขอปลาที่เคยจับได้ (ไม่ขอ Legendary)');
  const fk = fishLine.k; for (const k of Object.keys(t.inv)) if (k.startsWith(fk)) t.inv[k] = 0; t.inv[fk] = fishLine.n;
  ok(O.haveN(t, fishLine) === fishLine.n, 'มีปลาพอ = ส่งออเดอร์ได้') }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
