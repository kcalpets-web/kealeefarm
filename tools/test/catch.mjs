// ทดสอบ 🪤 จับภูตป่า + เอาคอกออก (v0.50): node tools/test/catch.mjs
import * as F from '../../src/farm/logic.js';
import * as CT from '../../src/catch/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as PL from '../../src/pets/logic.js';
import * as IL from '../../src/island/logic.js';
import { SPECIES } from '../../src/data/pets.js';
import { ITEMS, BUILD } from '../../src/data/farm.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const s = F.newFarm('จับ', {}, rnd); s.pets = []; s.team = []; PL.starter(s, 0);
ok(!s.objs.some(o => o.k === 'pen') && BUILD.pen.hide && PL.room(s) === Infinity, 'ไม่มีคอก · น้องไม่จำกัด');
ok(CT.migrate(s) === 3 && s.inv.cage1 === 3 && !CT.migrate(s), 'กรงไม้ฟรี 3 อัน (ครั้งเดียว)');
ok(ITEMS.cage1 && F.binOf('cage1') === 'shed' && CR.RECIPES.cage1.cat === 'mat' && !CR.recipeLock(s, 'cage1') && CR.recipeLock(s, 'cage2').lv === 6, 'กรง = ของใน 🏭 · กรงไม้ทำได้ Lv 1 · กรงเหล็ก Lv 6');
const B = SPECIES.findIndex(q => q.rar === 'B' && q.el === 'water'), L = SPECIES.findIndex(q => q.rar === 'L');
ok(CT.odds(s, L, 'cage1') === 1, 'จับครั้งแรก = สำเร็จแน่');
const u = [{ side: 'f', wild: B }, { side: 'f', wild: L, guardian: true }, { side: 'f', k: 'shroom' }, { side: 'a', wild: 3 }];
ok(JSON.stringify(CT.targets(u)) === JSON.stringify([B]), 'จับได้เฉพาะภูตป่าที่ไม่ใช่ตัวคุม/บอส · มอนสเตอร์อื่นไม่ได้');
const r = CT.tryCatch(s, B, 'cage1', () => .99); ok(r.ok && r.pet && s.inv.cage1 === 2 && !s.team.includes(r.pet.id) && s.team.length === 1, 'ครั้งแรกสำเร็จ · กรงหาย 1 · น้องใหม่ไม่เข้าทีมเอง');
ok(Math.abs(CT.odds(s, L, 'cage1') - .05) < 1e-9 && Math.abs(CT.odds(s, L, 'cage3') - .11) < 1e-9 && CT.odds(s, B, 'cage3') === .95, 'โอกาส: ตำนาน 5% · กรงทอง ×2.2 · สูงสุด 95%');
const m = CT.tryCatch(s, L, 'cage1', () => .5); ok(m && !m.ok && s.inv.cage1 === 1 && !PL.has(s, L), 'พลาด = กรงหาย ไม่ได้น้อง');
const d = CT.tryCatch(s, B, 'cage1', () => 0); ok(d.ok && !d.pet && d.shard > 0 && s.inv.cage1 === 0, 'จับตัวซ้ำ = เศษ');
ok(CT.tryCatch(s, B, 'cage1') === null, 'ไม่มีกรง = จับไม่ได้');
ok(['k1', 'k2', 'k3', 'k4'].every(k => IL.mobSpots(k).filter(q => q.wild != null).length >= 3 && IL.mobSpots(k).every(q => q.wild == null || ['B', 'R'].includes(SPECIES[q.wild].rar))), 'ภูตป่าเดินบนเกาะ เกาะละ 3+ ตัว (ทั่วไป/หายาก)');
/* เซฟเก่า: คอกหายพร้อมคืนของ */
{ const o = F.newFarm('เก่า', {}, rnd); delete o.penx; o.objs.push({ id: 900, k: 'pen', x: 8, z: 8, r: 0, lv: 1, food: { kibble: 4 } }, { id: 901, k: 'pen', x: -8, z: 8, r: 0 }); o.food = {}; const w0 = o.inv.wood || 0, c0 = o.inv.coin;
  ok(F.migPen(o) === 2 && !o.objs.some(q => q.k === 'pen') && o.food.kibble === 4 && o.inv.wood === w0 + 25 + 60 && o.inv.coin === c0 + 100 + 800 && !F.migPen(o), 'เซฟเก่า: คอกหาย · อาหารคืน · คืนค่าคอกที่ 2 + ค่าขยาย'); }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
