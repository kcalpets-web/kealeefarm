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
ok(BUILD.gembench && BUILD.gembench.lv === G.GEM.lv && BUILD.gembench.w === 2, 'โต๊ะช่างอัญมณี 2×2 · เปิด Lv 5 (v0.70)');
ok(['gemLamp', 'gemFount', 'rubyCat', 'dragonGate'].every(k => BUILD[k] && BUILD[k].cat === 'deco'), 'ของแต่ง 4 ชิ้น');
ok(G.GEMS.every(g => ITEMS[G.cutKey(g, 0)] && MAT_VAL[G.cutKey(g, 0)] && F.binOf(G.cutKey(g, 0)) === 'shed' && !ITEMS[G.cutKey(g, 1)]), 'พลอยเจียระไน 4 ชนิด เข้า 🏭 · ไม่มีเกรด');
ok(CR.recipesOf('gembench').length === 4 && CR.recipesOf('jewelbench').length === 12 && !CR.recipesOf('shed').some(r => CR.RECIPES[r].cat === 'gem'), 'v0.68 แยกโต๊ะ: เจียระไน 4 · เครื่องประดับ 12');
ok(BUILD.jewelbench && BUILD.jewelbench.lv === 5 && BUILD.jewelbench.cost.coin === 2500 && BUILD.jewelbench.max === 1 && BUILD.jewelbench.site && BUILD.gembench.site, '💍 โต๊ะช่างเครื่องประดับ 🪙2500 Lv 5 · ที่ทำงาน');
const o = { id: 999, k: 'gembench', x: 0, z: 0, r: 0 }; s.objs.push(o); staff(s, o); s.lv = 4; s.inv.ruby = 3;
ok(CR.isStation(o) && !CR.enqueue(s, 999, 'cg_ruby', 0), 'Lv 4 ยังทำไม่ได้'); s.lv = 5;
ok(CR.enqueue(s, 999, 'cg_ruby', 0) && s.inv.ruby === 1, 'เจียระไน: ใช้ทับทิม 2');
ok(!CR.enqueue(s, 999, 'cg_ruby', 0), 'ทำทีละงาน');
let g = CR.collect(s, 999, 1e9); ok(g.cg_ruby === 1, 'ได้ทับทิมเจียระไน');
s.inv.bar_ag = 2; ok(!CR.enqueue(s, 999, 'j_ring_ruby', 0), 'โต๊ะเจียระไนทำแหวนไม่ได้แล้ว'); const oj = { id: 998, k: 'jewelbench', x: 3, z: 0, r: 0 }; s.objs.push(oj); staff(s, oj);
ok(!CR.enqueue(s, 998, 'j_ring_ruby', 0) && G.JEWEL_LV('ring', 'ruby') === 7 && G.JEWEL_LV('ring', 'quartz') === 5 && G.JEWEL_LV('neck', 'quartz') === 9 && G.JEWEL_LV('brace', 'dragon') === 16, 'v0.68.1 เครื่องประดับปลดทีละชิ้นตามเลเวล (แหวนทับทิม Lv 9)'); s.lv = 9;
ok(CR.enqueue(s, 998, 'j_ring_ruby', 0) && !s.inv.bar_ag && !s.inv.cg_ruby, 'แหวน = เจียระไน 1 + แท่งเงิน 2'); g = CR.collect(s, 998, 1e9); ok(g.j_ring_ruby === 1, 'ได้แหวนทับทิม');
/* ใส่เครื่องประดับ */
const p = { id: 77, sp: 0, lv: 5, exp: 0 }; (s.pets = s.pets || []).push(p); const a0 = BL.petUnit(p, 0).atk;
ok(!G.equip(s, 77, 'neck', 'j_ring_ruby'), 'ใส่ผิดช่องไม่ได้');
ok(G.equip(s, 77, 'ring', 'j_ring_ruby') && !s.inv.j_ring_ruby && p.eq.ring === 'j_ring_ruby', 'ใส่แหวน (ออกจากคลัง)');
ok(Math.abs(BL.petUnit(p, 0).atk / a0 - 1.06) < 1e-6, 'ทับทิม ช่องแหวน = ⚔️ +6%');
s.inv.j_neck_quartz = 1; ok(!G.equip(s, 77, 'neck', 'j_neck_quartz'), 'สร้อยเปิด Lv 10'); p.lv = 10; ok(G.equip(s, 77, 'neck', 'j_neck_quartz'), 'Lv 10 ใส่สร้อยได้');
ok(Math.abs(G.petBonus(p).hp - .09) < 1e-9, 'ควอตซ์ช่องสร้อย = ❤️ +9%');
s.inv.j_ring_amethyst = 1; G.equip(s, 77, 'ring', 'j_ring_amethyst'); ok(s.inv.j_ring_ruby === 1 && p.eq.ring === 'j_ring_amethyst', 'ใส่ทับ = ชิ้นเดิมคืนคลัง');
ok(G.unequip(s, 77, 'ring') && s.inv.j_ring_amethyst === 1 && !p.eq.ring, 'ถอด = คืนคลัง');
ok(Math.abs(G.jewelBonus('j_brace_dragon').spd - .03 * 2) < 1e-9, 'ผลึกมังกร กำไล = ทุกค่า +6%');
/* v0.68 ย้ายเซฟ: มีโต๊ะเจียระไน → ได้โต๊ะเครื่องประดับฟรีในคลังร้าน · คิวแหวนค้าง = คืนของ · ครั้งเดียว */
{ const m = { inv: { coin: 0 }, objs: [{ id: 5, k: 'gembench', x: 0, z: 0, r: 0, q: [{ r: 'cg_ruby', end: 9 }, { r: 'j_ring_ruby', end: 9, paid: { cg_ruby: 1, bar_ag: 2 } }] }] };
  ok(G.migJewel(m, CR.RECIPES) && m.store.jewelbench === 1 && m.objs[0].q.length === 1 && m.inv.cg_ruby === 1 && m.inv.bar_ag === 2 && !G.migJewel(m, CR.RECIPES), 'v0.68 ย้ายเซฟ: โต๊ะเครื่องประดับฟรี + คืนของคิวแหวน');
  const n = { inv: {}, objs: [] }; ok(!G.migJewel(n, CR.RECIPES) && !n.store, 'ไม่มีโต๊ะเดิม = ไม่ได้ฟรี') }
p.lv = 5; ok(G.petBonus(p).hp === 0, 'ช่องยังไม่เปิดตามเลเวล = ไม่นับ');
ok(G.jewelsFor(s, 'ring').includes('j_ring_ruby'), 'รายการแหวนในคลัง');
/* ของแต่ง: ใช้พลอยเจียระไน */
const c = BUILD.gemLamp.cost; s.inv.coin = 99999; s.inv.bar_fe = 10; s.inv.cg_quartz = 5;
ok(F.canPay(s, c) && F.pay(s, c) && s.inv.cg_quartz === 2, 'โคมควอตซ์: ใช้ควอตซ์เจียระไน 3');
ok(!F.canPay(s, c), 'ไม่ถึง 3 = สร้างไม่ได้');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
