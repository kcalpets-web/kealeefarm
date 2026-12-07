// ⛏️ เหมือง v0.49 = ส่งน้องขุด (ผู้ออกแบบ 7 ธ.ค.) · ตรรกะงานอยู่ใน tools/test/job.mjs · node tools/test/mine.mjs
import * as M from '../../src/mine/logic.js';
import { MINE, ORES, oresOf, ORE_Q, ORE_VAL, oreQMul } from '../../src/data/mine.js';
import { ITEMS, MAT_VAL } from '../../src/data/farm.js';
import { JOB, MINE_JOB } from '../../src/data/jobs.js';
import * as F from '../../src/farm/logic.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
ok(!M.isOpen({ lv: 5 }) && M.isOpen({ lv: 6 }) && MINE.lv === 6, 'เหมืองเปิด Lv 6');
ok(Object.keys(ORES).every(k => ITEMS[k] && ITEMS[k].ore && MAT_VAL[k] === ORE_VAL[k] && F.binOf(k) === 'shed'), 'แร่ = ของใน 🏭');
ok(ORE_Q.every(k => ITEMS[k + '_q4'] && ITEMS[k + '_q4'].ob === k), 'แร่มีเกรด');
ok([0, 1, 2, 3, 4].every(b => oresOf(b).length >= 2) && JOB.mine.lvs.length === 5, 'ระดับเหมือง 5 ขั้น = ช่วงแร่ 5 ช่วง');
{ let q = 0; for (let i = 0; i < 20000; i++) q += M.rollOreQ(Math.random, oreQMul(4, 0)) > 0; let q0 = 0; for (let i = 0; i < 20000; i++) q0 += M.rollOreQ(Math.random, oreQMul(0, 0)) > 0; ok(q > q0 * 1.5, `ลึก = เกรดดีบ่อยขึ้น (${q0} → ${q})`) }
ok(MINE_JOB.gem(4) > MINE_JOB.gem(0) && MINE_JOB.spirit(0) === 0 && MINE_JOB.spirit(1) > 0, '💎 โอกาสตามระดับ · 💠 ตั้งแต่ขั้น 2');
const s = { mine: { deep: 30, best: 32, cur: { f: 3 } } }; ok(M.ensure(s).best === 32, 'เซฟเก่าเก็บ s.mine ไว้');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
