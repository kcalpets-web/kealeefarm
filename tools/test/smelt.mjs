// ทดสอบ 🔥 เตาหลอม + 💠 แลกเศษ (ผู้ออกแบบ 8 ธ.ค.): node tools/test/smelt.mjs
import { staff } from './_pet.mjs';
import * as SM from '../../src/smelt/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as F from '../../src/farm/logic.js';
import * as PL from '../../src/pets/logic.js';
import { ITEMS, BUILD, MAT_VAL } from '../../src/data/farm.js';
import { SPECIES } from '../../src/data/pets.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('เตา', {}, rnd);
ok(BUILD.furnace && BUILD.furnace.lv === SM.SMELT.lv && BUILD.furnace.w === 2, 'เตาหลอม = สิ่งก่อสร้าง 2×2 · เปิด Lv 6');
ok(Object.keys(SM.BARS).every(k => ITEMS[k] && MAT_VAL[k] && F.binOf(k) === 'shed' && CR.RECIPES[k].cat === 'bar'), 'แท่งแร่ = ของใน 🏭 · มีราคา · สูตร cat bar');
ok(CR.recipesOf('furnace').length === 5 && !CR.recipesOf('shed').some(r => CR.RECIPES[r].cat === 'bar'), 'สูตรแท่งแร่อยู่ที่เตาเท่านั้น (5 สูตร)');
/* วางเตา + หลอม */
s.lv = 5; s.inv.copper = 7; s.inv.coal = 3; const o = { id: 999, k: 'furnace', x: 0, z: 0, r: 0 }; s.objs.push(o); staff(s, o);
ok(CR.isStation(o) && !CR.enqueue(s, 999, 'bar_cu', 0), 'Lv 5 ยังหลอมไม่ได้'); s.lv = 6;
ok(!CR.enqueue(s, 999, 'plank', 0), 'สูตรโรงงานทำที่เตาไม่ได้');
ok(CR.enqueue(s, 999, 'bar_cu', 0) && CR.enqueue(s, 999, 'bar_cu', 0) && s.inv.copper === 1 && s.inv.coal === 1, 'หลอม 2 แท่ง หักแร่ 6 ถ่าน 2');
ok(!CR.enqueue(s, 999, 'bar_cu', 0), 'แร่ไม่พอ = หลอมไม่ได้');
ok(CR.ready(o, 59e3) === 0 && CR.ready(o, 120e3) === 2, 'แท่งละ 60 วิ ต่อคิว');
const g = CR.collect(s, 999, 120e3); ok(g.bar_cu === 2 && s.inv.bar_cu === 2, 'เก็บแท่งทองแดง 2 เข้าคลัง');
/* แร่มีเกรด: หลอมใช้ทุกเกรด หักเกรดต่ำก่อน · ยกเลิก = คืนเกรดเดิม */
s.inv.copper = 1; s.inv.copper_q2 = 5; s.inv.coal = 2; CR.enqueue(s, 999, 'bar_cu', 0); ok(s.inv.copper === 0 && s.inv.copper_q2 === 3, 'หลอมใช้แร่ทุกเกรด หักเกรดปกติก่อน');
CR.enqueue(s, 999, 'bar_cu', 0); ok(CR.cancelLast(s, 999, 0) && s.inv.copper_q2 === 3, 'ยกเลิกชิ้นท้าย = คืนแร่เกรดเดิม'); o.q = []; s.inv.copper_q2 = 0; s.inv.coal = 0;
/* v0.49 อีเต้อเลิกใช้ */
ok(!SM.pickUp && !SM.nextPick && SM.PICKS.length === 6, 'ไม่มีอัปอีเต้อแล้ว (PICKS เหลือไว้คืนของเซฟเก่า)');
/* 💠 แลกเศษ */
PL.ensure(s); PL.starter(s, Object.keys(SPECIES)[0]); const own = s.pets[0].sp, rar = SPECIES[own].rar, not = Object.keys(SPECIES).find(k => !PL.has(s, k) && SPECIES[k].rar === 'L');
s.inv.spirit = 0; ok(!SM.spiritTrade(s, own), 'ไม่มี 💠 = แลกไม่ได้'); s.inv.spirit = 3;
const sh0 = s.shard[own] || 0, got = SM.spiritTrade(s, own); ok(got === SM.SPIRIT[rar].n && s.shard[own] === sh0 + got && s.inv.spirit === 3 - SM.SPIRIT[rar].cost, `น้องที่มี (${rar}) แลกได้เศษ ×${got}`);
ok(!SM.spiritTrade(s, not), 'น้องที่ยังไม่มี แลกไม่ได้');
ok(SM.SPIRIT.B.n === 5 && SM.SPIRIT.R.n === 2 && SM.SPIRIT.E.n === 1 && SM.SPIRIT.L.cost === 2, 'อัตรา B×5 R×2 E×1 L = 💠2');
/* เก็บเตาทั้งที่มีคิว = คืนของ */
s.inv.iron = 3; s.inv.coal = 1; CR.enqueue(s, 999, 'bar_fe'); CR.unload(s, o); ok(s.inv.iron === 3 && !o.q.length, 'รื้อเตา: ของที่ยังไม่เสร็จคืนวัตถุดิบ');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
