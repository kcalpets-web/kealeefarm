// ทดสอบ 🧭 ส่งน้องสำรวจ + ⚡ กวาดแคมป์ (ผู้ออกแบบ 7 ธ.ค.): node tools/test/expe.mjs
import * as X from '../../src/expe/logic.js';
import * as P from '../../src/pets/logic.js';
import * as F from '../../src/farm/logic.js';
import * as SL from '../../src/stage/logic.js';
import { EXPE } from '../../src/data/islands.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('❌', m) } else console.log('✓', m) };
const s = F.newFarm('สำรวจ', {}, Math.random); P.starter(s, 0); for (let sp = 1; sp < 6; sp++) P.gain(s, sp);
const team = s.team[0], ids = s.pets.filter(p => !s.team.includes(p.id)).map(p => p.id).slice(0, 3), H = 3600e3, t0 = 1e12;
ok(!X.isOpen(s, 'k1') && !X.send(s, 'k1', ids, t0), 'ยังไม่ชนะบอสเกาะ = ส่งไม่ได้');
SL.record(s, 'k1', 10, 1); ok(X.isOpen(s, 'k1'), 'ชนะบอสเกาะ 1 = เปิดสำรวจ');
ok(!X.send(s, 'k1', [team], t0), 'น้องในทีมสู้ส่งไม่ได้'); ok(!X.send(s, 'k1', [...ids, team].slice(0, 4), t0), 'เกิน 3 ตัวไม่ได้');
ok(X.send(s, 'k1', ids, t0) && P.away(s, ids[0]), 'ส่ง 3 ตัวได้ · น้องออกสำรวจ');
ok(!P.setTeam(s, ids[0], true), 'น้องที่ออกสำรวจเข้าทีมไม่ได้'); s.inv.carrot = 3; ok(!P.feed(s, ids[0], 'carrot'), 'น้องที่ออกสำรวจป้อนไม่ได้');
ok(!X.send(s, 'k1', [ids[0]], t0), 'เกาะละ 1 ทีม');
{ const pv = X.preview(s, 'k1', ids, 14 * 60e3); ok(pv.none, 'ต่ำกว่า 15 นาที = ไม่ได้อะไร') }
{ const pv = X.preview(s, 'k1', ids, 2 * H); ok(pv.items.wood >= 12 && pv.items.coin === 80 && pv.exp === 400 * ids.length && pv.gemRolls === 2, '2 ชม. = ไม้ 12+ · 🪙80 · ✨ 400 ต่อตัว (รวมเข้ากองกลาง) · ลุ้นเพชร 2 ครั้ง') }
ok(X.elapsed(X.cur(s, 'k1'), t0 + 20 * H) === 8 * H && X.full(X.cur(s, 'k1'), t0 + 9 * H), 'สะสมสูงสุด 8 ชม.');
{ const w0 = s.inv.wood || 0, e0 = s.pets.find(p => p.id === ids[0]); const lv0 = e0.lv, so0 = s.inv.sol || 0, r = X.recall(s, 'k1', t0 + 20 * H, () => 0);
  ok(r && r.gem === 8 && s.inv.wood > w0 && (s.inv.sol > so0 && e0.lv === lv0) && !P.away(s, ids[0]) && !X.cur(s, 'k1'), 'รับของ 8 ชม.: ของ + เพชร + ✨ เข้ากองกลาง (ไม่ขึ้นเลเวลเอง) · น้องกลับมา') }
{ X.send(s, 'k1', ids, t0); const c0 = s.inv.coin, r = X.recall(s, 'k1', t0 + 10 * 60e3); ok(r.none && s.inv.coin === c0 && !P.away(s, ids[0]), 'เรียกกลับก่อน 15 นาที = ไม่ได้ของ · น้องกลับ') }
{ ok(X.preview(s, 'k1', ids.slice(0, 1), H).items.wood === Math.floor(EXPE.k1.mats.wood / 3 * (1 + X.bonus(s, 'k1', ids.slice(0, 1)))), 'ส่ง 1 ตัว = ของ 1/3') }
// ⚡ กวาด
{ const t = new Date(2026, 11, 7, 10).getTime(); ok(!SL.canSweep(s, 'k1', 3, t), 'ยังไม่ 3 ดาว = กวาดไม่ได้'); SL.record(s, 'k1', 3, 3);
  const c0 = s.inv.coin, sh0 = (s.shard || {})[SL.shardSp('k1', 3)] || 0, r = X.sweep(s, 'k1', 3, t);
  ok(r && s.inv.coin > c0 && r.shard && s.shard[SL.shardSp('k1', 3)] === sh0 + 4 && r.left === 2, 'กวาด: เหรียญ + เศษน้อง · เหลือ 2');
  X.sweep(s, 'k1', 3, t); X.sweep(s, 'k1', 3, t); ok(!X.sweep(s, 'k1', 3, t), 'แคมป์ละ 3 ครั้ง/สัปดาห์'); ok(X.sweep(s, 'k1', 3, t + 7 * 864e5), 'สัปดาห์ใหม่กวาดได้อีก') }
console.log(fail ? `❌ ${fail} ข้อ` : '✅ ผ่าน'); process.exit(fail ? 1 : 0);
