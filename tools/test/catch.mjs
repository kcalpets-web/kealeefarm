// ทดสอบ 🃏 จับภูตป่า + เอาคอกออก (v0.50): node tools/test/catch.mjs
import * as F from '../../src/farm/logic.js';
import * as CT from '../../src/catch/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as PL from '../../src/pets/logic.js';
import * as IL from '../../src/island/logic.js';
import { SPECIES } from '../../src/data/pets.js';
import { ITEMS, BUILD } from '../../src/data/farm.js';
import { FOES } from '../../src/data/battle.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const s = F.newFarm('จับ', {}, rnd); s.pets = []; s.team = []; PL.starter(s, 0);
ok(!s.objs.some(o => o.k === 'pen') && BUILD.pen.hide && PL.room(s) === Infinity, 'ไม่มีคอก · น้องไม่จำกัด');
ok(CT.migrate(s) === 3 && s.inv.card1 === 3 && !CT.migrate(s), 'การ์ดธรรมดาฟรี 3 อัน (ครั้งเดียว)');
ok(ITEMS.card1 && F.binOf('card1') === 'shed' && CR.RECIPES.card1.cat === 'card' && CR.STATION.card === 'cardbench' && !CR.recipeLock(s, 'card1') && CR.RECIPES.card2.slv === 1 && CR.RECIPES.card3.slv === 2, 'การ์ด = ของใน 🏭 · ทำที่ 🃏 โต๊ะทำการ์ด · ขั้นโต๊ะปลดการ์ดเงิน/ทอง');
const B = SPECIES.findIndex(q => q.rar === 'B' && q.el === 'water'), L = SPECIES.findIndex(q => q.rar === 'L');
ok(CT.odds(s, L, 'card1') === 1, 'จับครั้งแรก = สำเร็จแน่');
const u = [{ side: 'f', wild: B }, { side: 'f', wild: L, guardian: true }, { side: 'f', k: 'shroom' }, { side: 'a', wild: 3 }];
ok(JSON.stringify(CT.targets(u)) === JSON.stringify([B]), 'จับได้เฉพาะภูตป่าที่ไม่ใช่ตัวคุม/บอส · มอนสเตอร์อื่นไม่ได้');
const r = CT.tryCatch(s, B, 'card1', () => .99); ok(r.ok && r.pet && s.inv.card1 === 2 && !s.team.includes(r.pet.id) && s.team.length === 1, 'ครั้งแรกสำเร็จ · การ์ดหาย 1 · น้องใหม่ไม่เข้าทีมเอง');
ok(CT.odds(s, L, 'card1') === .05 && CT.odds(s, L, 'card2') === .12 && CT.odds(s, L, 'card3') === .25 && CT.odds(s, B, 'card1') === .6 && CT.odds(s, B, 'card2') === .8 && CT.odds(s, B, 'card3') === .95, 'โอกาสตามตาราง ระดับน้อง × เกรดการ์ด (ทั่วไป 60/80/95 · ตำนาน 5/12/25)');
const m = CT.tryCatch(s, L, 'card1', () => .5); ok(m && !m.ok && s.inv.card1 === 1 && !PL.has(s, L), 'พลาด = การ์ดหาย ไม่ได้น้อง');
{ const z = CT.zone('card1', .5), z3 = CT.zone('card3', .5); ok(CT.barBonus(z, .5) === .2 && CT.barBonus(z, .5 + z.g / 2 + .01) === .1 && CT.barBonus(z, .5 + z.w / 2 + .01) === 0 && z3.g > z.g && z3.w > z.w, 'แถบจังหวะ: ทอง +20 เขียว +10 · การ์ดดีโซนกว้าง');
  ok(CT.oddsB(s, L, 'card1', .2) === .25 && CT.oddsB(s, B, 'card3', .2) === .95, 'โบนัสบวกโอกาส · เพดาน 95%'); }
const d = CT.tryCatch(s, B, 'card1', () => 0); ok(d.ok && !d.pet && d.shard > 0 && s.inv.card1 === 0, 'จับตัวซ้ำ = เศษ');
ok(CT.tryCatch(s, B, 'card1') === null, 'ไม่มีการ์ด = จับไม่ได้');
ok(['k1', 'k2', 'k3', 'k4'].every(k => IL.mobSpots(k).filter(q => q.wild != null).length >= 3 && IL.mobSpots(k).every(q => q.wild == null || ['B', 'R'].includes(SPECIES[q.wild].rar))), 'ภูตป่าเดินบนเกาะ เกาะละ 3+ ตัว (ทั่วไป/หายาก)');
ok(CT.count(s) === 2 && CT.has(s, B) && !CT.has(s, L), '📖 สมุดการ์ด: นับชนิดที่มี');
{ const a = F.newFarm('สมุด', {}, rnd); a.pets = []; for (let sp = 0; sp < 10; sp++) PL.gain(a, sp); const g0 = a.inv.gem || 0;
  ok(CT.canClaim(a) && CT.claim(a) === 10 && a.inv.gem === g0 + 10 && !CT.canClaim(a) && CT.nextGoal(a)[0] === 20, '📖 ครบ 10 ใบ = 💎10 (รับครั้งเดียว) · ขั้นต่อไป 20');
  a.pets.splice(0, 1); ok(CT.count(a) === 10, '📖 การ์ดไม่หายแม้น้องหาย');
  a.inv.cage2 = 2; delete a.cagev; CT.migrate(a); ok(a.inv.card2 === 2 && !a.inv.cage2 && a.inv.card1 === 3, 'ร่างแรก: กรง → การ์ด · ฟรี 3 ใบ'); }
/* เซฟเก่า: คอกหายพร้อมคืนของ */
{ const o = F.newFarm('เก่า', {}, rnd); delete o.penx; o.objs.push({ id: 900, k: 'pen', x: 8, z: 8, r: 0, lv: 1, food: { kibble: 4 } }, { id: 901, k: 'pen', x: -8, z: 8, r: 0 }); o.food = {}; const w0 = o.inv.wood || 0, c0 = o.inv.coin;
  ok(F.migPen(o) === 2 && !o.objs.some(q => q.k === 'pen') && o.food.kibble === 4 && o.inv.wood === w0 + 60 && o.inv.coin === c0 + F.costOf('pen').coin + 800 && !F.migPen(o), 'เซฟเก่า: คอกหาย · อาหารคืน · คืนค่าคอกที่ 2 + ค่าขยาย'); }
{ /* 💨 v0.60.3 ภูตป่าสุ่มโผล่ตามระดับ · ไม่ออก = มอนสเตอร์ธรรมดา · keep (สอนเล่น) = ครบ */
  const all = IL.mobSpots('k1'), w0 = all.filter(m => m.wild != null).length;
  ok(IL.rollMobs('k1', () => .99).filter(m => m.wild != null).length === 0 && IL.rollMobs('k1', () => .99).every(m => m.k !== 'pet' && FOES[m.k]), 'ไม่ออก = มอนสเตอร์ธรรมดา');
  ok(IL.rollMobs('k1', () => .99, true).filter(m => m.wild != null).length === w0, 'สอนเล่นต้องครบ');
  ok(IL.rollMobs('k1', () => .1).filter(m => m.wild != null).length === w0 && IL.rollMobs('k1').length === all.length, 'สุ่มได้ = อยู่ครบ');
  ok(IL.WILD_P.B === .6 && IL.WILD_P.L === .04, 'WILD_P'); }
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
