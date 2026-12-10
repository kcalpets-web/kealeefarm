// KEALEE FARM · ตรรกะสัตว์เลี้ยง (ไม่มีภาพ): ไข่ · ฟัก · ทีม · ให้อาหาร
import { EGGS, OLD_EGG, FOODS, TEAM, SPECIES, RAR, BORDER, STARS, UP_SHARD, DUP_SHARD, petExpNeed, capOf, isMaxUp } from '../data/pets.js';
import { BUILD, CROPS, ITEMS, penCap } from '../data/farm.js';
import { lockOf, pay, gainXp } from '../farm/logic.js';
// เลี้ยงน้อง = XP ผู้เล่น (ผู้ออกแบบ 4 ธ.ค.): ป้อนเอง 1 ชิ้น +FEED_XP · น้องในคอกกินเอง 1 ชิ้น +PEN_XP (pen/logic)
export const FEED_XP = 2, PEN_XP = 1;

export function ensure(s) { s.pets = s.pets || []; s.team = s.team || []; s.eggs = s.eggs || {}; s.food = s.food || {}; s.shard = s.shard || {}; s.inv = s.inv || {}; if (!s.solv) { s.solv = 1; let t = 0; for (const p of s.pets) { t += Math.floor(p.exp || 0); p.exp = 0 } if (t) s.inv.sol = (s.inv.sol || 0) + t } return s } /* ✨ v0.73.6 Spirit = ของกลาง s.inv.sol (EXP ค้างในน้องเซฟเก่า → รวมเข้ากองกลาง) */
// น้อง 1 ตัว = { id, sp, lv, exp, b: ขอบ 0..4, st: ดาว 0..3 } · ชนิดละ 1 ตัว
// 🐾 น้องทุกตัวอยู่ในคอก (ผู้ออกแบบ 6 ธ.ค.): ที่ว่าง = ความจุรวม − น้องทั้งหมด · เต็ม = น้องใหม่กลายเป็นเศษ
/* v0.50 เอาคอกออก (ผู้ออกแบบ 7 ธ.ค.): น้องเดินอิสระในฟาร์ม · ไม่จำกัดจำนวน (ชนิดละตัว ซ้ำ = เศษ) */
export const room = () => Infinity;
function addPet(s, sp, team = true) { ensure(s); const p = { id: ++s.seq, sp, lv: 1, exp: 0, b: 0, st: 0 }; s.pets.push(p); if (team && s.team.length < TEAM) s.team.push(p.id); return p }
export const has = (s, sp) => ensure(s).pets.some(p => p.sp === sp);
export const spOpen = () => true; /* ผู้ออกแบบ 4 ธ.ค.: น้องทุกตัวเปิดตั้งแต่เริ่ม */
// ได้ชนิด sp (จากไข่): ยังไม่มี = ได้น้อง · มีแล้ว = เศษ DUP_SHARD · คืน { pet } | { sp, shard }
export function gain(s, sp, team = true) { if (!has(s, sp)) return { pet: addPet(s, sp, team) }; const full = !has(s, sp); s.shard[sp] = (s.shard[sp] || 0) + DUP_SHARD; return { sp, shard: DUP_SHARD, full } } /* full = คอกเต็ม เลยเป็นเศษ */
// สัตว์ตัวแรก (ฟักทันที ไม่เสียเงิน)
export function starter(s, sp) { ensure(s); if (s.pets.length) return null; return addPet(s, sp) }
// สุ่มชนิดจากไข่: เลือกระดับตามโอกาส (ข้ามระดับที่ยังไม่มีชนิดเปิด) แล้วสุ่มชนิดในระดับนั้นเท่าๆ กัน
const RK = { B: 0, R: 1, E: 2, L: 3 };
const pool = (s, r) => SPECIES.map((q, i) => i).filter(i => SPECIES[i].rar === r && spOpen(s, i));
// min = ระดับต่ำสุดที่ยอมให้ออก (การันตี 10 ครั้ง / pity) · ไม่มีชนิดเปิดในระดับนั้น = ใช้ระดับที่มี
export function roll(s, eggId, rnd = Math.random, min) {
  const e = EGGS[eggId] || EGGS[OLD_EGG[eggId]] || EGGS.egg, ok = ([r, w]) => w > 0 && pool(s, r).length;
  let rs = Object.entries(e.odds).filter(ok); if (min) { const hi = rs.filter(([r]) => RK[r] >= RK[min]); if (hi.length) rs = hi; else { const top = Object.keys(RK).filter(r => pool(s, r).length && RK[r] >= RK[min]); if (top.length) rs = top.map(r => [r, 1]) } }
  const tot = rs.reduce((a, [, w]) => a + w, 0); let u = rnd() * tot, r = rs[0][0];
  for (const [k, w] of rs) { if ((u -= w) < 0) { r = k; break } } const ps = pool(s, r); return ps[Math.min(ps.length - 1, Math.floor(rnd() * ps.length))];
}
// แลกน้องด้วยเศษ (ยังไม่มีชนิดนี้ · ชนิดต้องเปิดแล้ว)
export const tradeCost = sp => RAR[SPECIES[sp].rar].trade;
export function trade(s, sp) { ensure(s); if (has(s, sp) || room(s) <= 0 || !spOpen(s, sp) || (s.shard[sp] || 0) < tradeCost(sp)) return null; s.shard[sp] -= tradeCost(sp); return addPet(s, sp) }
// 💎 ซื้อเศษด้วยเพชร (ผู้ออกแบบ 6 ธ.ค.): B 1 · R 5 · E 10 · L 15 ต่อชิ้น
export const shardGem = sp => RAR[SPECIES[sp].rar].gem;
export const maxShardBuy = (s, sp) => Math.min(999, Math.floor(((s.inv && s.inv.gem) || 0) / shardGem(sp)));
export function buyShard(s, sp, n) { ensure(s); n = n | 0; if (n <= 0 || !SPECIES[sp] || n > maxShardBuy(s, sp)) return 0; s.inv.gem -= n * shardGem(sp); s.shard[sp] = (s.shard[sp] || 0) + n; return n }
// อัปดาว/ขอบ: 40 เศษ · ดาว 1-3 · ครั้งที่ 4 = เลื่อนขอบ (ดาวกลับเป็น 0) · ทอง ★3 = สูงสุด · คืน 'star' | 'border' | null
export function upgrade(s, petId) { ensure(s); const p = s.pets.find(q => q.id === petId); if (!p || isMaxUp(p) || (s.shard[p.sp] || 0) < UP_SHARD) return null;
  s.shard[p.sp] -= UP_SHARD; if ((p.st || 0) < STARS) { p.st = (p.st || 0) + 1; return 'star' } p.b = (p.b || 0) + 1; p.st = 0; return 'border' }
// EXP: Lv 30 = เก็บได้แค่เต็มหลอดเดียว (เดิมตันตามขอบ · เลิกแล้ว 6 ธ.ค.)
function levelUp(p) { let up = 0; const cap = capOf(p); while (p.lv < cap && p.exp >= petExpNeed(p.lv)) { p.exp -= petExpNeed(p.lv); p.lv++; up++ } if (p.lv >= cap) p.exp = Math.min(p.exp, petExpNeed(p.lv)); return up }
/* ✨ v0.73.6 Spirit of Luthonia (ผู้ออกแบบ 9 ธ.ค.) = ของกลาง s.inv.sol · ได้จากต่อสู้/สำรวจ/กวาด · ผู้เล่นเลือกเองว่าจะอัปน้องตัวไหน · ใช้ petExpNeed(lv) ชิ้นต่อเลเวล */
export const solOf = s => Math.floor((s.inv || {}).sol || 0);
export const canLv = (s, p) => !!p && p.lv < capOf(p) && solOf(s) >= petExpNeed(p.lv);
export function lvUp(s, petId) { const p = ensure(s).pets.find(q => q.id === petId); if (!canLv(s, p)) return 0; s.inv.sol -= petExpNeed(p.lv); p.lv++; s.stat = s.stat || {}; s.stat.lvup = (s.stat.lvup || 0) + 1; return p.lv }
/* รางวัลการต่อสู้: ฐาน (EXP เดิมต่อตัว) × TEAM เข้ากองกลาง · คืน { per: ที่ได้ทั้งหมด } */
export function giveSpirit(s, base) { const n = Math.floor(base * TEAM); ensure(s).inv.sol = solOf(s) + n; return { per: n } }
export const isFull = p => p.lv >= capOf(p);
// เซฟเก่า (ก่อน v0.10): ชนิดละ 1 ตัว (เก็บตัวเลเวลสูงสุด · ตัวซ้ำ → เศษ 40) · ขอบพอดีเลเวลเดิม (ไม่ลดเลเวล) · ไข่เก่า → ไข่สุ่ม
export function migrate(s) {
  if (!s || s.pv === 2) return s; ensure(s); const keep = new Map();
  for (const p of s.pets) { const k = keep.get(p.sp); if (!k || p.lv > k.lv || (p.lv === k.lv && p.exp > k.exp)) { if (k) s.shard[p.sp] = (s.shard[p.sp] || 0) + DUP_SHARD; keep.set(p.sp, p) } else s.shard[p.sp] = (s.shard[p.sp] || 0) + DUP_SHARD }
  const byOld = new Map(s.pets.map(p => [p.id, keep.get(p.sp).id])); s.pets = [...keep.values()];
  for (const p of s.pets) { delete p.rar; p.st = 0; p.b = BORDER.findIndex(q => q.cap >= p.lv); if (p.b < 0) p.b = BORDER.length - 1 }
  s.team = [...new Set(s.team.map(id => byOld.get(id)).filter(Boolean))]; if (!s.team.length && s.pets.length) s.team = [s.pets[0].id];
  const eg = {}; for (const [k, n] of Object.entries(s.eggs)) { const nk = EGGS[k] ? k : OLD_EGG[k] || 'egg'; eg[nk] = (eg[nk] || 0) + n } s.eggs = eg;
  for (const o of s.objs || []) if (o.egg && !EGGS[o.egg]) o.egg = OLD_EGG[o.egg] || 'egg';
  s.pv = 2; return s;
}
export function buyFood(s, k, n = 1) { const f = FOODS[k]; if (!f || lockOf(s, f) || !pay(s, { coin: f.coin * n })) return false; ensure(s).food[k] = (s.food[k] || 0) + n; return true }
// ไข่ = กาชา (ผู้ออกแบบ 4 ธ.ค.): ซื้อแล้วเปิดเลย ไม่ต้องฟัก · มีไข่ในกระเป๋า (จากเซฟเก่า/รางวัล) ใช้ก่อน ไม่เสียเหรียญ · คืน gain() หรือ null (ล็อก/เหรียญไม่พอ)
// สุ่ม 1 ตัว + นับ pity (ไข่ที่มี pity · นับเฉพาะตอน L เปิดแล้ว)
export const pityLeft = (s, id) => { const e = EGGS[id]; return e && e.pity && pool(s, 'L').length ? e.pity - ((s.pity || {})[id] || 0) : 0 };
function pull(s, id, rnd, min) {
  const e = EGGS[id]; s.pity = s.pity || {}; const pl = pityLeft(s, id), sp = roll(s, id, rnd, pl === 1 ? 'L' : min);
  if (pl) s.pity[id] = SPECIES[sp].rar === 'L' ? 0 : (s.pity[id] || 0) + 1; s.stat = s.stat || {}; s.stat.hatch = (s.stat.hatch || 0) + 1; return sp;
}
export function openEgg(s, id, rnd = Math.random) {
  const e = EGGS[id]; ensure(s); if (!e || lockOf(s, e)) return null;
  if (s.eggs[id] > 0) s.eggs[id]--; else if (!pay(s, e.coin ? { coin: e.coin } : { gem: e.gem })) return null;
  s.stat = s.stat || {}; s.stat.egg = (s.stat.egg || 0) + 1; return gain(s, pull(s, id, rnd));
}
// สุ่ม 10 ครั้ง (ราคา ten) · การันตีระดับ min10 ขึ้นไปอย่างน้อย 1 (ครั้งสุดท้าย) · ตัวซ้ำในชุดเดียวกัน = เศษ · คืน [{ pet } | { sp, shard }]
export function openEgg10(s, id, rnd = Math.random) {
  const e = EGGS[id]; ensure(s); if (!e || !e.ten || lockOf(s, e) || !pay(s, { gem: e.ten })) return null; const out = []; s.stat = s.stat || {}; s.stat.egg = (s.stat.egg || 0) + 10;
  for (let i = 0; i < 10; i++) { const hit = out.some(r => RK[SPECIES[r.pet ? r.pet.sp : r.sp].rar] >= RK[e.min10]); out.push(gain(s, pull(s, id, rnd, i === 9 && !hit ? e.min10 : undefined))) }
  return out;
}
export const away = (s, id) => Object.values(s.expe || {}).some(e => e.pets.includes(id)) || Object.values(s.jobs || {}).some(j => j.pets.includes(id)); /* 🐾 ทำงานอยู่ (src/job/logic.js) */ /* 🧭 ออกสำรวจอยู่ (src/expe/logic.js) */
export function setTeam(s, petId, on) {
  ensure(s); const i = s.team.indexOf(petId);
  if (on && i < 0) { if (away(s, petId)) return false; if (s.team.length >= TEAM) return false; s.team.push(petId); return true } /* น้องในทีมก็อยู่ในคอก (ผู้ออกแบบ 6 ธ.ค.) */
  if (!on && i >= 0) { if (s.team.length <= 1) return false; s.team.splice(i, 1); return true } // ทีมต้องมีอย่างน้อย 1 ตัว
  return false;
}
// EXP จากการต่อสู้/อาหาร · คืนจำนวนเลเวลที่ขึ้น
export function gainExp(s, petId, n) { if (!(n > 0)) return 0; ensure(s).inv.sol = solOf(s) + Math.floor(n); return n } /* ✨ v0.73.6 เข้ากองกลาง (petId ไม่ใช้แล้ว) */
// ป้อน: อาหาร (s.food) หรือผักดิบจากคลัง (s.inv · EXP น้อยกว่า)
export function feed(s, petId, k) {
  ensure(s); const p = s.pets.find(q => q.id === petId), f = FOODS[k], bag = s.food; /* ⭐ ผู้ออกแบบ 8 ธ.ค.: EXP จากอาหารปรุงแล้ว (+ ต่อสู้) เท่านั้น · ผักดิบ = พลังงานทำงาน */ if (!p || !f || !(bag[k] > 0) || isFull(p) || away(s, petId)) return null;
  bag[k]--; const up = 0; /* ✨ v0.73 อาหารไม่ให้ EXP แล้ว */ s.stat.feed = (s.stat.feed || 0) + 1; return { up, lv: p.lv, pup: gainXp(s, FEED_XP) };
}
export { BUILD };
/* 🐾 v0.77.0 น้องผู้ช่วย (ผู้ออกแบบ 10 ธ.ค.: น้องว่างไม่พอทำงาน · ทีมทำงานไม่ได้): ถึง Lv 4/5/6 ได้น้องใหม่ฟรี (ไม่ซ้ำ · ธาตุเหมาะกับที่ทำงานช่วงนั้น · ระดับต่ำสุดก่อน)
   ไม่เข้าทีม · s.helpg = เลเวลที่ให้แล้ว · เซฟเก่าที่เลเวลถึงแล้วได้ด้วย · คืนรายการน้องที่ได้ */
export const HELPER = { 4: 'earth', 5: 'water', 6: 'fire' };
const RANK = { B: 0, R: 1, E: 2, L: 3 };
export function giveHelpers(s) { ensure(s); const g = s.helpg || (s.helpg = []), out = [];
  for (const [lv, el] of Object.entries(HELPER)) { if ((s.lv || 1) < +lv || g.includes(+lv)) continue;
    const pool = SPECIES.map((q, sp) => ({ q, sp })).filter(x => x.q.rar !== 'L' && !has(s, x.sp)), pick = (pool.filter(x => x.q.el === el).sort((a, b) => RANK[a.q.rar] - RANK[b.q.rar])[0]) || pool.sort((a, b) => RANK[a.q.rar] - RANK[b.q.rar])[0];
    g.push(+lv); if (!pick) continue; const r = gain(s, pick.sp, false); if (r.pet) out.push(r.pet) }
  return out }
