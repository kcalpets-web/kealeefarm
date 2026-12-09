// 🧭 ส่งน้องสำรวจ (ไม่มีภาพ) · ผู้ออกแบบ 7 ธ.ค. · ตัวเลขใน src/data/islands.js (EXPE)
// s.expe = { [kid]: { pets: [id…], t0 } } · รางวัลคิดตอนเรียกกลับ (ตามเวลาจริง ไม่เกิน 8 ชม.)
import { EXPE, EXPE_MIN, EXPE_MAX, EXPE_PETS, EXPE_GEM, EXPE_BONUS } from '../data/islands.js';
import { REC_LV, STAGES, KINGDOMS } from '../data/stages.js';
import { SOIL } from '../data/soil.js';
const kiOf = kid => Math.max(0, KINGDOMS.findIndex(k => k.id === kid));
import { FOES, expFor } from '../data/battle.js';
import * as SL from '../stage/logic.js';
import * as PL from '../pets/logic.js';
import { petPower } from '../battle/logic.js';
import { stash, give } from '../farm/logic.js';

const ex = s => (s.expe = s.expe || {});
export const has = kid => !!EXPE[kid];
export const isOpen = (s, kid) => has(kid) && SL.best(s, kid, 10) > 0; /* ชนะบอสเกาะแล้ว */
export const cur = (s, kid) => ex(s)[kid] || null;
export const away = PL.away;
export const elapsed = (e, now = Date.now()) => e ? Math.max(0, Math.min(EXPE_MAX, now - e.t0)) : 0;
export const full = (e, now = Date.now()) => !!e && now - e.t0 >= EXPE_MAX;
// แรงกว่าที่แนะนำ (น้อง B ที่เลเวลบอสเกาะ) → โบนัสของ 0 … +50%
export function bonus(s, kid, ids) {
  const ps = ids.map(id => s.pets.find(p => p.id === id)).filter(Boolean); if (!ps.length) return 0;
  const avg = ps.reduce((a, p) => a + petPower(p), 0) / ps.length, rec = petPower({ sp: 0, rar: 'B', lv: REC_LV[kid][REC_LV[kid].length - 1] });
  return Math.max(0, Math.min(EXPE_BONUS, avg / rec - 1));
}
// ของที่ได้ถ้าเรียกกลับตอนนี้ (ไม่รวมเพชร · สุ่มตอนรับ)
export function preview(s, kid, ids, ms) {
  const E = EXPE[kid], h = ms / 3600e3, k = ids.length / EXPE_PETS, b = 1 + bonus(s, kid, ids);
  if (ms < EXPE_MIN) return { h, none: 1, items: {}, exp: 0, gemRolls: 0 };
  const items = {}; for (const [m, v] of Object.entries(E.mats)) { const n = Math.floor(v * h * k * b); if (n) items[m] = n }
  const coin = Math.floor(E.coin * h * k); if (coin) items.coin = coin;
  { const sl = Math.floor(SOIL.expeH(kiOf(kid)) * h * k); if (sl) items.soil = (items.soil || 0) + sl } /* 🏜️ v0.71 ดิน */
  return { h, items, exp: PL.shareOf(E.exp * h, ids.length), gemRolls: Math.floor(h) }; /* ✨ v0.73 ต่อตัว (หารตามจำนวนน้อง) */
}
export function can(s, kid, ids) {
  if (!isOpen(s, kid)) return 'ชนะบอสเกาะนี้ก่อน'; if (cur(s, kid)) return 'เกาะนี้มีทีมสำรวจอยู่แล้ว';
  if (!ids.length || ids.length > EXPE_PETS || new Set(ids).size !== ids.length) return `เลือกน้อง 1–${EXPE_PETS} ตัว`;
  for (const id of ids) { if (!s.pets.some(p => p.id === id)) return 'ไม่พบน้อง'; if (s.team.includes(id)) return 'น้องในทีมสู้ส่งไม่ได้'; if (away(s, id)) return 'น้องตัวนี้ไม่ว่าง (สำรวจ/ทำงาน)' }
  return '';
}
export function send(s, kid, ids, now = Date.now()) { if (can(s, kid, ids)) return false; ex(s)[kid] = { pets: [...ids], t0: now }; return true }
// เรียกกลับ/รับของ → { none } (ต่ำกว่า 15 นาที) | { items, sold, exp, ups, gem }
export function recall(s, kid, now = Date.now(), rnd = Math.random) {
  const e = cur(s, kid); if (!e) return null; const ids = e.pets.filter(id => s.pets.some(p => p.id === id)), pv = preview(s, kid, ids, elapsed(e, now)); delete ex(s)[kid];
  if (pv.none) return { none: 1, ids };
  let gem = 0; for (let i = 0; i < pv.gemRolls; i++) if (rnd() < EXPE_GEM[0]) gem += EXPE_GEM[1] + Math.floor(rnd() * (EXPE_GEM[2] - EXPE_GEM[1] + 1));
  const st = stash(s, pv.items); if (gem) give(s, { gem }); const ups = ids.filter(id => { const p = s.pets.find(q => q.id === id), was = PL.canLv(p); PL.gainExp(s, id, pv.exp); return !was && PL.canLv(p) }).map(id => [id, 1]); /* ✨ พร้อมอัปเลเวล */
  s.stat.expe = (s.stat.expe || 0) + 1; return { items: pv.items, sold: st.sold, exp: pv.exp, ups, gem, ids, h: pv.h };
}

// ⚡ กวาดแคมป์ 3 ดาว (ผู้ออกแบบ 7 ธ.ค.): ได้ทันทีเหมือนชนะ (เหรียญ + ของดรอป + วัตถุดิบด่าน + EXP ทีม + เศษน้อง) · นับโควตาเดียวกับเศษ แคมป์ละ 3 ครั้ง/สัปดาห์
export function sweepGive(kid, n) {
  const st = STAGES[kid][n - 1], items = { coin: 0 }; let exp = 0;
  for (const u of SL.foes(kid, n)) { const F = FOES[u.k] || {}; items.coin += ((u.wild != null ? 5 : F.coin) + u.lv * 2) * (u.guardian ? 3 : 1); exp += expFor(u.lv); for (const [m, v] of Object.entries(F.drop || {})) items[m] = (items[m] || 0) + v }
  if (st.mat) items[st.mat[0]] = (items[st.mat[0]] || 0) + st.mat[1];
  items.soil = (items.soil || 0) + SOIL.stage(kiOf(kid)); /* 🏜️ v0.71 */
  return { items, exp };
}
export function sweep(s, kid, n, t = Date.now()) {
  if (!SL.canSweep(s, kid, n, t)) return null; const g = sweepGive(kid, n), sh = SL.claimShard(s, kid, n, t), st = stash(s, g.items);
  const sp = PL.giveSpirit(s, s.team, g.exp), ups = sp.ready.map(id => [id, 1]); s.stat.sweep = (s.stat.sweep || 0) + 1;
  return { ...g, exp: sp.per, sold: st.sold, shard: sh, ups, left: SL.shardLeft(s, kid, n, t) };
}
