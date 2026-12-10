// KEALEE FARM · 🎒 เป้ ↔ คลัง (ไม่มีภาพ): toStore / dump (เป้ → 🏚️ ยุ้ง/🏭 คลัง ตามชนิด · ไม่เกินที่ว่าง) · fromStore (คลัง → เป้) · upgrade (🪙)
import { BAG, ensure, count, used, total, room, fitsAny, add, addAll, take, swap, drop } from './core.js';
import { binOf, space, counted, pay, stash, valOf, isCrop, isVeg } from '../farm/logic.js';
import { ITEMS } from '../data/farm.js';
import { FOODS } from '../data/pets.js';
export { BAG, ensure, count, used, total, room, fitsAny, add, addAll, take, swap, drop };
/* ช่อง i → คลัง (n ชิ้น · ไม่ระบุ = ทั้งกอง) · คืนจำนวนที่ย้ายได้ */
export const isFood = k => !!FOODS[k];
/* 🗂️ หมวดในเป้ (ผู้ออกแบบ 7 ธ.ค.): ช่องรวมกันเหมือนเดิม · ปุ่มหมวดด้านบน = โชว์เฉพาะหมวดนั้น */
export const CATS = [['all', '🎒', 'ทั้งหมด'], ['food', '🍲', 'อาหาร'], ['crop', '🥕', 'ผัก'], ['fish', '🐟', 'ปลา'], ['mat', '🪵', 'วัตถุดิบ'], ['ore', '⛏️', 'แร่/พลอย']];
export const catOf = k => { const it = ITEMS[k] || {}; return FOODS[k] ? 'food' : it.fish || it.meat ? 'fish' : isCrop(k) ? 'crop' : it.ore || it.bar || it.cut || it.jewel || k === 'spirit' ? 'ore' : 'mat' };
export const catN = (s, c) => ensure(s).sl.filter(q => q && (c === 'all' || catOf(q.k) === c)).length;
/* 🍲 อาหารเก็บใน s.food (ไม่จำกัดที่) · ของอื่นเข้าคลังตามชนิด */
export function toStore(s, i, n) { const q = ensure(s).sl[i]; if (!q) return 0; if (isFood(q.k)) { const t = take(s, i, n), k0 = q.k; s.food = s.food || {}; s.food[k0] = (s.food[k0] || 0) + t; return t } const want = Math.min(n == null ? q.n : n, q.n), t = counted(q.k) ? Math.min(want, space(s, binOf(q.k), q.k)) : want; if (t <= 0) return 0; const k = q.k; take(s, i, t); s.inv[k] = (s.inv[k] || 0) + t; return t }
/* 🪙 ขายจากเป้ได้ทุกที่ (ผู้ออกแบบ 7 ธ.ค.): ของนับได้ที่มีราคา · คืน { n, coin } */
export const sellable = k => counted(k) && !isVeg(k) && valOf(k) > 0; /* 🥕 ผักขายไม่ได้ */
export function sell(s, i, n) { const q = ensure(s).sl[i]; if (!q || !sellable(q.k)) return null; const k = q.k, t = take(s, i, Math.min(n == null ? q.n : n, q.n)); if (t <= 0) return null; const coin = t * valOf(k); s.inv.coin = (s.inv.coin || 0) + coin; return { k, n: t, coin } }
/* เทเข้าคลังทั้งหมด · คืน { moved, left } */
export function dump(s) { const b = ensure(s); let moved = 0; for (let i = 0; i < b.n; i++) moved += toStore(s, i); return { moved, left: total(s) } }
/* ⇩ เทของที่คลังมีอยู่แล้ว (ชนิด+เกรดเดียวกัน) เข้าคลังทันที (ผู้ออกแบบ 8 ธ.ค. · v0.46) · ของใหม่ที่คลังยังไม่มีค้างในเป้ · คืน { moved, left, kinds } */
export const inStore = (s, k) => isFood(k) ? ((s.food || {})[k] || 0) > 0 : (s.inv[k] || 0) > 0;
export function stack(s) { const b = ensure(s); let moved = 0; const kinds = new Set(); for (let i = 0; i < b.n; i++) { const q = b.sl[i]; if (q && inStore(s, q.k)) { const k = q.k, m = toStore(s, i); if (m) { moved += m; kinds.add(k) } } } return { moved, left: total(s), kinds: kinds.size } }
/* ⇧ เติมเป้จากคลัง (ผู้ออกแบบ 8 ธ.ค.): ของในคลังที่ชนิด+เกรดเดียวกับกองในเป้ → เติมเข้ากองนั้น (ไม่เปิดช่องใหม่) · คืน { moved, kinds } */
export function fill(s) { const b = ensure(s); let moved = 0; const kinds = new Set();
  for (const k of new Set(b.sl.filter(Boolean).map(q => q.k))) { const src = isFood(k) ? (s.food = s.food || {}) : s.inv, cap = b.sl.reduce((a, q) => a + (q && q.k === k ? BAG.max - q.n : 0), 0), n = Math.min(src[k] || 0, cap); if (n <= 0) continue;
    src[k] -= n; let left = n; for (const q of b.sl) if (q && q.k === k && left > 0) { const d = Math.min(left, BAG.max - q.n); q.n += d; left -= d } moved += n; kinds.add(k) }
  return { moved, kinds: kinds.size } }
/* คลัง → เป้ */
export function fromStore(s, k, n) { const src = isFood(k) ? (s.food = s.food || {}) : s.inv, t = Math.min(n, src[k] || 0, room(s, k)); if (t <= 0) return 0; src[k] -= t; add(s, k, t); return t }
/* ✋ ใช้ของจากช่อง i (แถบด่วน): อาหาร = กินเติม ⚡ · คืน { k, en } | { why } */
export const usable = () => false; /* v0.49 ไม่มีพลังงานแล้ว (กินเติม ⚡ ไม่ได้) */
export const use = () => null;
export const nextUp = s => BAG.up.find(u => u.n > ensure(s).n) || null;
export function upgrade(s) { const u = nextUp(s); if (!u || !pay(s, { coin: u.coin })) return null; ensure(s).n = u.n; ensure(s); return u }

/* 🏝️ ของจากเกาะ/หีบ/มอนสเตอร์: เงิน 🪙💎 เข้ากระเป๋าตังค์ · วัตถุดิบเข้า 🎒 เป้ · เป้เต็ม = เข้าคลัง (เต็มอีก = ขาย) · คืน { bag, over, sold } */
export const NO_BAG = new Set(['soil']); /* 🏜️ v0.76.7 ดินจากเกาะเข้าคลังเลย (ไม่ได้ใช้บนเกาะ · โรงถมดินใช้ของในคลัง) */
export function loot(s, items = {}) { const bag = {}, rest = {}, direct = {}; for (const [k, v] of Object.entries(items)) { if (!v) continue; if (!counted(k)) { s.inv[k] = (s.inv[k] || 0) + v; continue } if (NO_BAG.has(k)) { direct[k] = v; continue } const a = add(s, k, v); if (a) bag[k] = a; if (a < v) rest[k] = v - a }
  const st = Object.keys(rest).length ? stash(s, rest) : { sold: 0 }, sd = Object.keys(direct).length ? stash(s, direct) : { sold: 0 }; return { bag, over: rest, sold: (st.sold || 0) + (sd.sold || 0), store: direct } }
/* เซฟเก่า: ดินในเป้ → คลัง */
export function noBagMig(s) { const b = ensure(s); let n = 0; b.sl.forEach((q, i) => { if (q && NO_BAG.has(q.k)) n += toStore(s, i) }); return n }
