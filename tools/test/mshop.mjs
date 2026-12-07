// ทดสอบ 🪵 ร้านวัตถุดิบ (ผู้ออกแบบ 7 ธ.ค.): node tools/test/mshop.mjs
import * as MS from '../../src/mshop/logic.js';
import * as F from '../../src/farm/logic.js';
import { MAT_VAL } from '../../src/data/farm.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('ร้าน', {}, rnd); for (const k of MS.MSHOP.keys) delete s.inv[k];
ok(MS.MSHOP.keys.every(k => MAT_VAL[k]) && MS.price('wood') === 9 && MS.price('plank') === 36, 'ราคา = ราคาขาย × 3 (ไม้ 9 · ไม้แผ่น 36)');
ok(MS.list(s).join() === 'wood,stone,fiber', 'เริ่มเกม = ไม้ หิน หญ้า');
s.inv.clay = 1; ok(MS.mark(s) === 1 && MS.list(s).includes('clay'), 'ได้ดินเหนียวแล้ว = ขายดินเหนียว'); s.inv.clay = 0; MS.mark(s); ok(MS.list(s).includes('clay'), 'ใช้หมดแล้วยังขายอยู่');
ok(MS.buy(s, 'plank', 1).why === 'lock', 'ยังไม่เคยได้ไม้แผ่น = ซื้อไม่ได้');
s.inv.coin = 50; ok(MS.buy(s, 'wood', 10).why === 'coin', 'เหรียญไม่พอ');
s.inv.coin = 500; const w = s.inv.wood || 0; ok(MS.buy(s, 'wood', 10).ok && s.inv.wood === w + 10 && s.inv.coin === 410, 'ซื้อไม้ 10 = 90🪙');
ok(MS.maxBuy(s, 'wood') === Math.min(999, Math.floor(410 / 9), F.space(s, 'shed')) && MS.maxBuy(s, 'plank') === 0, 'สูงสุด = เหรียญ/ที่ว่าง · ยังไม่ขาย = 0'); s.inv.coin = 1e6; ok(MS.maxBuy(s, 'fiber') === Math.min(999, F.space(s, 'shed')) && MS.buy(s, 'fiber', 1000).why === 'lock', 'ซื้อครั้งละไม่เกิน 999'); s.inv.coin = 410;
s.inv.stone = 999 * (F.capacity(s, 'shed') - F.storedIn(s, 'shed') + Math.ceil((s.inv.stone || 0) / 999)); s.inv.wood = Math.ceil((s.inv.wood || 0) / 999) * 999; ok(F.space(s, 'shed', 'wood') === 0 && MS.buy(s, 'wood', 1).why === 'full' && s.inv.coin === 410, 'คลังเต็ม = ซื้อไม่ได้ ไม่เสียเหรียญ');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
