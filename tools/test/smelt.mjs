// ทดสอบ 🔥 เตาหลอม + ⛏️ อีเต้อ + 💠 แลกเศษ (ผู้ออกแบบ 8 ธ.ค.): node tools/test/smelt.mjs
import * as SM from '../../src/smelt/logic.js';
import * as CR from '../../src/craft/logic.js';
import * as M from '../../src/mine/logic.js';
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
s.lv = 5; s.inv.copper = 7; s.inv.coal = 3; const o = { id: 999, k: 'furnace', x: 0, z: 0, r: 0 }; s.objs.push(o);
ok(CR.isStation(o) && !CR.enqueue(s, 999, 'bar_cu', 0), 'Lv 5 ยังหลอมไม่ได้'); s.lv = 6;
ok(!CR.enqueue(s, 999, 'plank', 0), 'สูตรโรงงานทำที่เตาไม่ได้');
ok(CR.enqueue(s, 999, 'bar_cu', 0) && CR.enqueue(s, 999, 'bar_cu', 0) && s.inv.copper === 1 && s.inv.coal === 1, 'หลอม 2 แท่ง หักแร่ 6 ถ่าน 2');
ok(!CR.enqueue(s, 999, 'bar_cu', 0), 'แร่ไม่พอ = หลอมไม่ได้');
ok(CR.ready(o, 59e3) === 0 && CR.ready(o, 120e3) === 2, 'แท่งละ 60 วิ ต่อคิว');
const g = CR.collect(s, 999, 120e3); ok(g.bar_cu === 2 && s.inv.bar_cu === 2, 'เก็บแท่งทองแดง 2 เข้าคลัง');
/* แร่มีเกรด: หลอมใช้ทุกเกรด หักเกรดต่ำก่อน · ยกเลิก = คืนเกรดเดิม */
s.inv.copper = 1; s.inv.copper_q2 = 5; s.inv.coal = 2; CR.enqueue(s, 999, 'bar_cu', 0); ok(s.inv.copper === 0 && s.inv.copper_q2 === 3, 'หลอมใช้แร่ทุกเกรด หักเกรดปกติก่อน');
CR.enqueue(s, 999, 'bar_cu', 0); ok(CR.cancelLast(s, 999, 0) && s.inv.copper_q2 === 3, 'ยกเลิกชิ้นท้าย = คืนแร่เกรดเดิม'); o.q = []; s.inv.copper_q2 = 0; s.inv.coal = 0;
/* อีเต้อ */
ok(SM.pickLv(s) === 0 && SM.nextPick(s).m === 'copper', 'เริ่มอีเต้อหิน · ถัดไปทองแดง');
ok(!SM.pickUp(s), 'แท่ง/เหรียญไม่พอ = อัปไม่ได้'); s.inv.bar_cu = 5; s.inv.coin = 500;
ok(SM.pickUp(s) && SM.pickLv(s) === 1 && !s.inv.bar_cu && !s.inv.coin, 'อัปทองแดง: หักแท่ง 5 + 🪙500');
/* ผลในเหมือง */
s.en = { v: 100, t: Date.now() }; M.enter(s, 1, 42); const L = M.floor(s), hi = L.cells.findIndex(q => q && q.k === 'hard') >= 0 ? L.cells.findIndex(q => q && q.k === 'hard') : -1;
let i0 = L.cells.findIndex(q => q); const sec1 = M.secOf(s, i0); s.mine.pick = 0; const sec0 = M.secOf(s, i0); ok(Math.abs(sec1 / sec0 - .85) < 1e-9, 'ทองแดง ขุดเร็วขึ้น 15%');
s.mine.pick = 2; if (hi >= 0) ok(M.enOf(s, hi) === 1, 'เหล็ก: หินแข็งใช้ ⚡1'); else console.log('(ชั้นนี้ไม่มีหินแข็ง)');
s.mine.pick = 5; const oi = L.cells.findIndex(q => q && q.k === 'ore'); if (oi >= 0) ok(M.enOf(s, oi) === 1 && Math.abs(M.secOf(s, oi) / (s.mine.pick = 0, M.secOf(s, oi)) - .4) < 1e-9, 'มิธริล: หินแร่ ⚡1 · เร็วขึ้น 60%');
ok(!SM.nextPick({ ...s, mine: { ...s.mine, pick: 5 } }), 'ขั้น 5 = สูงสุด');
/* แร่คู่ + 💎 ×1.5 (สุ่มเยอะ) */
const tally = p => { let two = 0, ore = 0, gem = 0; for (let n = 0; n < 400; n++) { const t = F.newFarm('t', {}, rnd); t.lv = 6; t.en = { v: 9999, t: Date.now() }; t.mine = { pick: p }; M.enter(t, 1, n); const LL = M.floor(t); for (let i = 0; i < LL.cells.length; i++) { if (!M.rock(t, i)) continue; const r = M.dig(t, i, rnd); if (!r) continue; if (r.k === 'ore') { ore++; if (Object.values(r.got).some(v => v === 2)) two++ } if (r.luck.gem) gem++ } } return { two: two / ore, gem } };
const a = tally(0), b = tally(5); console.log('  แร่คู่', a.two.toFixed(2), '→', b.two.toFixed(2), '· 💎', a.gem, '→', b.gem);
ok(b.two > a.two + .08, 'อีเต้อเงินขึ้นไป แร่ 2 ก้อนบ่อยขึ้น'); ok(b.gem > a.gem * 1.2, 'มิธริล 💎 บ่อยขึ้น');
/* 💠 แลกเศษ */
PL.ensure(s); PL.starter(s, Object.keys(SPECIES)[0]); const own = s.pets[0].sp, rar = SPECIES[own].rar, not = Object.keys(SPECIES).find(k => !PL.has(s, k) && SPECIES[k].rar === 'L');
s.inv.spirit = 0; ok(!SM.spiritTrade(s, own), 'ไม่มี 💠 = แลกไม่ได้'); s.inv.spirit = 3;
const sh0 = s.shard[own] || 0, got = SM.spiritTrade(s, own); ok(got === SM.SPIRIT[rar].n && s.shard[own] === sh0 + got && s.inv.spirit === 3 - SM.SPIRIT[rar].cost, `น้องที่มี (${rar}) แลกได้เศษ ×${got}`);
ok(!SM.spiritTrade(s, not), 'น้องที่ยังไม่มี แลกไม่ได้');
ok(SM.SPIRIT.B.n === 5 && SM.SPIRIT.R.n === 2 && SM.SPIRIT.E.n === 1 && SM.SPIRIT.L.cost === 2, 'อัตรา B×5 R×2 E×1 L = 💠2');
/* เก็บเตาทั้งที่มีคิว = คืนของ */
s.inv.iron = 3; s.inv.coal = 1; CR.enqueue(s, 999, 'bar_fe'); CR.unload(s, o); ok(s.inv.iron === 3 && !o.q.length, 'รื้อเตา: ของที่ยังไม่เสร็จคืนวัตถุดิบ');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
