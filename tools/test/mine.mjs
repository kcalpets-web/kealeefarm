// ทดสอบ ⛏️ เหมืองแร่ (ผู้ออกแบบ 8 ธ.ค.): node tools/test/mine.mjs
import * as M from '../../src/mine/logic.js';
import * as F from '../../src/farm/logic.js';
import * as E from '../../src/energy/logic.js';
import { MINE, ROCK, ROOM, ORES, bandOf, oreKeys } from '../../src/data/mine.js';
import * as BC from '../../src/bag/core.js';
const inBag = (s, ks) => ks.reduce((a, k) => a + BC.count(s, k), 0);
import { ITEMS } from '../../src/data/farm.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const s = F.newFarm('เหมือง', {}, rnd); s.inv.coin = 0;
ok(!M.isOpen(s), `Lv 1 ยังเข้าเหมืองไม่ได้ (เปิด Lv ${MINE.lv})`); s.lv = MINE.lv; ok(M.isOpen(s), 'ถึงเลเวลแล้วเปิด');
ok(Object.keys(ORES).every(k => ITEMS[k] && F.binOf(k) === 'shed'), 'แร่ทุกชนิดเป็นของในคลัง → 🏭');
/* ชั้นสุ่มจาก seed เหมือนเดิมทุกครั้ง · มีบันได 1 · ทางเข้าว่าง */
const A = M.layout(1, 42), B2 = M.layout(1, 42), C = M.layout(1, 43);
ok(JSON.stringify(A) === JSON.stringify(B2) && JSON.stringify(A.cells) !== JSON.stringify(C.cells), 'seed เดียวกัน = ห้องเดียวกัน · seed ต่าง = ห้องต่าง');
ok(A.lad >= 0 && A.cells[A.lad] && A.cells[A.lad].k !== 'ore', 'บันไดซ่อนใต้หินธรรมดา/แข็ง');
ok(!A.cells[M.idx(...MINE.entry)] && A.elev, 'ทางเข้าว่าง · ชั้น 1 มีลิฟต์');
ok(!M.layout(3, 5).elev && M.layout(5, 5).elev && M.layout(100, 5).lad < 0, 'ลิฟต์ทุก 5 ชั้น · ชั้น 100 ไม่มีบันได');
let oreBand = true; for (let f = 1; f <= 100; f += 7) { const L = M.layout(f, 9); for (const q of L.cells) if (q && q.k === 'ore' && ORES[q.ore].band > bandOf(f)) oreBand = false } ok(oreBand, 'แร่ไม่เกินช่วงความลึก');
let mobN = 0; for (let f = 1; f <= 100; f++) { const L = M.layout(f, 3); if (f < 3) ok(!L.mobs.length, 'ชั้น ' + f + ' ไม่มีมอนสเตอร์'); mobN += L.mobs.length; for (const m of L.mobs) if (L.cells[m.at]) oreBand = false } ok(mobN > 10 && mobN < 80 && oreBand, `มอนสเตอร์ไม่เยอะ (100 ชั้น = ${mobN} ตัว) · อยู่บนช่องว่าง`);
/* ขุด */
const c = M.enter(s, 1, 42); ok(c && c.f === 1 && s.mine.best === 1 && !M.enter(s, 5), 'เข้าเหมืองชั้น 1 · ยังลงชั้น 5 ด้วยลิฟต์ไม่ได้');
const L = M.floor(s), stoneI = L.cells.findIndex((q, i) => q && q.k === 'stone' && i !== L.lad), oreI = L.cells.findIndex(q => q && q.k === 'ore');
ok(M.secOf(s, oreI) > M.secOf(s, stoneI), 'หินแร่ขุดนานกว่าหินธรรมดา');
s.en = { v: 50, t: Date.now() }; const st0 = s.inv.stone || 0; const r1 = M.dig(s, stoneI, rnd);
ok(r1 && (s.inv.stone || 0) === st0 && BC.count(s, 'stone') === 1 && E.val(s) === 49 && !M.rock(s, stoneI) && !M.dig(s, stoneI), 'ขุดหิน: +🪨1 เข้า 🎒 เป้ (ไม่เข้าคลังตรง) · ใช้ ⚡1 · หินหาย · ขุดซ้ำไม่ได้');
if (oreI >= 0) { const k = L.cells[oreI].ore, n0 = inBag(s, oreKeys(k)), r2 = M.dig(s, oreI, rnd); ok(r2 && inBag(s, oreKeys(k)) > n0 && E.val(s) === 47, 'ขุดหินแร่: ได้ ' + ORES[k].name + ' · ใช้ ⚡2') }
s.en = { v: 0, t: Date.now() }; const any = L.cells.findIndex((q, i) => q && M.rock(s, i)); ok(!M.dig(s, any) && M.canDig(s, any).why === 'en', '⚡ หมด = ขุดไม่ได้');
s.en = { v: 100, t: Date.now() }; const sl0 = s.bag.sl; s.bag.sl = sl0.map(() => ({ k: 'wood', n: 999 })); ok(M.canDig(s, any).why === 'bag' && !M.dig(s, any), '🎒 เป้เต็ม = ขุดไม่ได้'); s.bag.sl = sl0;
ok(!M.down(s) && !M.ladderOpen(s), 'ยังไม่เจอบันได = ลงไม่ได้');
const rl = M.dig(s, L.lad, rnd); ok(rl && rl.lad && M.ladderOpen(s), 'ขุดเจอบันได');
/* ลงไปถึงชั้น 5 → ปลดลิฟต์ */
let unlock = null; for (let i = 0; i < 4; i++) { s.en = { v: 100, t: Date.now() }; if (i) M.dig(s, M.floor(s).lad, rnd); const d = M.down(s, 7 + i); if (d && d.unlock) unlock = d.f }
ok(M.cur(s).f === 5 && unlock === 5 && s.mine.deep === 5 && s.mine.best === 5, 'ลงถึงชั้น 5 = ปลดลิฟต์ชั้น 5');
ok(JSON.stringify(M.stops(s)) === '[1,5]' && M.goFloor(s, 5, 99).f === 5 && !M.goFloor(s, 10), 'ลิฟต์ไปชั้น 1/5 ได้ · ชั้น 10 ยังไม่ได้');
/* ดรอป: ขุดเยอะๆ ได้ 🪙 บ้าง 💎 นานๆ ครั้ง */
let coin = 0, gem = 0, spirit = 0, digs = 0, coal = 0; const oq = [0, 0, 0, 0, 0]; for (let f = 1; f <= 60; f++) { s.mine.cur = { f, seed: f, dug: [], dead: [] }; for (let i = 0; i < ROOM.w * ROOM.d; i++) if (M.rock(s, i)) { s.en = { v: 100, t: Date.now() }; s.bag = null; const r = M.dig(s, i, rnd); digs++; if (r.got.coal) coal++; if (r.q) oq[r.q]++; coin += r.luck.coin ? 1 : 0; gem += r.luck.gem || 0; spirit += r.luck.spirit || 0 } }
ok(coin / digs > .06 && coin / digs < .14 && gem > 0 && gem / digs < .015 && spirit > 0, `ดรอป ${digs} ก้อน: 🪙 ${coin} · 💎 ${gem} · 💠 ${spirit}`);
ok(coal / digs > .04 && coal / digs < .14, `หินมีถ่านหิน ⚫ ${coal} ก้อน`); ok(oq[1] > oq[2] && oq[2] > 0 && oq[3] > 0, `แร่มีเกรด 🥉${oq[1]} 🥈${oq[2]} 🥇${oq[3]} 💜${oq[4]}`);
/* มอนสเตอร์ */
const fm = Array.from({ length: 100 }, (_, i) => i + 1).find(f => M.layout(f, 1).mobs.length); s.mine.cur = { f: fm, seed: 1, dug: [], dead: [] }; const mb = M.mobs(s)[0];
M.kill(s, mb.id); ok(!M.mobs(s).some(m => m.id === mb.id) && Object.keys(M.mobDrop(s)).length === 1, 'ชนะมอนสเตอร์ = หายไป · ได้แร่');
M.leave(s); ok(!M.cur(s) && s.mine.deep >= 5, 'ออกจากเหมือง · ลิฟต์ยังจำ');
console.log(fail ? `❌ ไม่ผ่าน ${fail}` : '✅ ผ่านทั้งหมด'); process.exit(fail ? 1 : 0);
