// ทดสอบ 💎 เหมืองขั้น 4 (ผู้ออกแบบ 7 ธ.ค.): node tools/test/gem.mjs
import { staff } from './_pet.mjs';
import * as G from '../../src/gem/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as F from '../../src/farm/logic.js';
import * as BL from '../../src/battle/logic.js';
import { ITEMS, BUILD, MAT_VAL } from '../../src/data/farm.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('พลอย', {}, rnd);
ok(BUILD.gembench && BUILD.gembench.lv === G.GEM.lv && BUILD.gembench.w === 2, 'โต๊ะช่างอัญมณี 2×2 · เปิด Lv 7');
ok(['gemLamp', 'gemFount', 'rubyCat', 'dragonGate'].every(k => BUILD[k] && BUILD[k].cat === 'deco'), 'ของแต่ง 4 ชิ้น');
ok(G.GEMS.every(g => [0, 1, 2, 3, 4].every(q => ITEMS[G.cutKey(g, q)] && MAT_VAL[G.cutKey(g, q)] && F.binOf(G.cutKey(g, q)) === 'shed')), 'พลอยเจียระไน 4 × 5 เกรด เข้า 🏭');
ok(CR.recipesOf('gembench').length === 80 && !CR.recipesOf('shed').some(r => CR.RECIPES[r].cat === 'gem'), 'สูตรอยู่ที่โต๊ะช่างอัญมณีเท่านั้น (เจียระไน 20 + เครื่องประดับ 60)');
const o = { id: 999, k: 'gembench', x: 0, z: 0, r: 0 }; s.objs.push(o); staff(s, o); s.lv = 6; s.inv.ruby = 4; s.inv.ruby_q2 = 3;
ok(CR.isStation(o) && !CR.enqueue(s, 999, 'cg_ruby_q2', 0), 'Lv 6 ยังทำไม่ได้'); s.lv = 7;
ok(CR.enqueue(s, 999, 'cg_ruby_q2', 0) && s.inv.ruby === 4 && s.inv.ruby_q2 === 1, 'เจียระไนเกรดเงิน: ใช้ทับทิมเกรดเงิน 2 (ไม่แตะเกรดปกติ)');
ok(!CR.enqueue(s, 999, 'cg_ruby_q2', 0), 'เกรดเดียวกันไม่พอ = ทำไม่ได้ (ไม่ดึงเกรดอื่น)');
ok(CR.enqueue(s, 999, 'cg_ruby', 0) && CR.cancelLast(s, 999, 0) && s.inv.ruby === 4, 'ยกเลิก = คืนพลอยดิบ');
let g = CR.collect(s, 999, 1e9); ok(g.cg_ruby_q2 === 1, 'ได้ทับทิมเจียระไนเกรดเงิน');
s.inv.bar_ag = 2; ok(CR.enqueue(s, 999, 'j_ring_ruby_q2', 0) && !s.inv.bar_ag && !s.inv.cg_ruby_q2, 'แหวน = เจียระไน 1 + แท่งเงิน 2'); g = CR.collect(s, 999, 1e9); ok(g.j_ring_ruby_q2 === 1, 'ได้แหวนทับทิมเกรดเงิน');
/* ใส่เครื่องประดับ */
const p = { id: 77, sp: 0, lv: 5, exp: 0 }; (s.pets = s.pets || []).push(p); const a0 = BL.petUnit(p, 0).atk;
ok(!G.equip(s, 77, 'neck', 'j_ring_ruby_q2'), 'ใส่ผิดช่องไม่ได้');
ok(G.equip(s, 77, 'ring', 'j_ring_ruby_q2') && !s.inv.j_ring_ruby_q2 && p.eq.ring === 'j_ring_ruby_q2', 'ใส่แหวน (ออกจากคลัง)');
ok(Math.abs(BL.petUnit(p, 0).atk / a0 - 1.096) < 1e-6, 'ทับทิมเกรดเงิน ช่องแหวน = ⚔️ +9.6%');
s.inv.j_neck_quartz = 1; ok(!G.equip(s, 77, 'neck', 'j_neck_quartz'), 'สร้อยเปิด Lv 10'); p.lv = 10; ok(G.equip(s, 77, 'neck', 'j_neck_quartz'), 'Lv 10 ใส่สร้อยได้');
ok(Math.abs(G.petBonus(p).hp - .09) < 1e-9, 'ควอตซ์ช่องสร้อย = ❤️ +9%');
s.inv.j_ring_amethyst = 1; G.equip(s, 77, 'ring', 'j_ring_amethyst'); ok(s.inv.j_ring_ruby_q2 === 1 && p.eq.ring === 'j_ring_amethyst', 'ใส่ทับ = ชิ้นเดิมคืนคลัง');
ok(G.unequip(s, 77, 'ring') && s.inv.j_ring_amethyst === 1 && !p.eq.ring, 'ถอด = คืนคลัง');
ok(Math.abs(G.jewelBonus('j_brace_dragon_q4').spd - .03 * 2 * 2.2) < 1e-9, 'ผลึกมังกร กำไล เกรดม่วง = ทุกค่า +13.2%');
p.lv = 5; ok(G.petBonus(p).hp === 0, 'ช่องยังไม่เปิดตามเลเวล = ไม่นับ');
ok(G.jewelsFor(s, 'ring')[0] === 'j_ring_ruby_q2', 'รายการแหวนในคลัง เกรดสูงก่อน');
/* ของแต่ง: พลอยเจียระไนเกรดไหนก็ได้ หักเกรดต่ำก่อน */
const c = BUILD.gemLamp.cost; s.inv.coin = 99999; s.inv.bar_fe = 10; s.inv.cg_quartz = 1; s.inv.cg_quartz_q3 = 5;
ok(F.canPay(s, c) && F.pay(s, c) && s.inv.cg_quartz === 0 && s.inv.cg_quartz_q3 === 3, 'โคมควอตซ์: ใช้ควอตซ์เจียระไนทุกเกรด หักเกรดปกติก่อน');
s.inv.cg_quartz_q3 = 2; ok(!F.canPay(s, c), 'รวมทุกเกรดไม่ถึง 3 = สร้างไม่ได้');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
