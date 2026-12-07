// KEALEE FARM · 🎒 แกนเป้ (ไม่มีภาพ · ไม่พึ่ง farm/logic เพื่อให้ stash ใช้ได้): s.bag = { n: จำนวนช่อง, sl: [{ k, n } | null], hide: ซ่อนแถบด่วนในฟาร์ม }
import { BAG } from '../data/bag.js';
export { BAG };
export function ensure(s) { if (!s.bag) s.bag = { n: BAG.start, sl: [] }; const b = s.bag; b.n = Math.max(b.n || 0, BAG.start); b.sl = b.sl || []; while (b.sl.length < b.n) b.sl.push(null); return b }
export const count = (s, k) => ensure(s).sl.reduce((a, q) => a + (q && q.k === k ? q.n : 0), 0);
export const used = s => ensure(s).sl.filter(Boolean).length;
export const total = s => ensure(s).sl.reduce((a, q) => a + (q ? q.n : 0), 0);
/* ใส่ k ได้อีกกี่ชิ้น (กองเดิม + ช่องว่าง) */
export const room = (s, k) => ensure(s).sl.reduce((a, q) => a + (!q ? BAG.max : q.k === k ? BAG.max - q.n : 0), 0);
/* มีที่ให้ของชนิดใดชนิดหนึ่งในรายการไหม (ช่องว่าง หรือกองที่ยังไม่เต็ม) */
export const fitsAny = (s, keys) => ensure(s).sl.some(q => !q || (keys.includes(q.k) && q.n < BAG.max));
/* ใส่เป้: กองเดิมก่อน แล้วช่องว่าง · คืนจำนวนที่ใส่ได้ */
export function add(s, k, n) { const b = ensure(s); let left = n;
  for (const q of b.sl) if (left && q && q.k === k) { const t = Math.min(left, BAG.max - q.n); q.n += t; left -= t }
  for (let i = 0; i < b.sl.length && left; i++) if (!b.sl[i]) { const t = Math.min(left, BAG.max); b.sl[i] = { k, n: t }; left -= t }
  return n - left }
/* ใส่หลายอย่าง · คืนส่วนที่ไม่พอที่ */
export function addAll(s, items) { const over = {}; for (const [k, v] of Object.entries(items)) { if (!v) continue; const a = add(s, k, v); if (a < v) over[k] = v - a } return over }
/* หยิบออกจากช่อง i (n = ทั้งกอง) · คืนจำนวนที่หยิบ */
export function take(s, i, n) { const b = ensure(s), q = b.sl[i]; if (!q) return 0; n = Math.max(0, Math.min(n == null ? q.n : n, q.n)); q.n -= n; if (!q.n) b.sl[i] = null; return n }
/* 🗑️ ทิ้งทั้งกอง */
export function drop(s, i) { const b = ensure(s), q = b.sl[i]; if (!q) return null; b.sl[i] = null; return q }
export function swap(s, i, j) { const b = ensure(s); if (i === j || i < 0 || j < 0 || i >= b.n || j >= b.n) return false; const a = b.sl[i], c = b.sl[j];
  if (a && c && a.k === c.k) { const t = Math.min(a.n, BAG.max - c.n); c.n += t; a.n -= t; if (!a.n) b.sl[i] = null; return true } /* ชนิดเดียวกัน = รวมกอง */
  b.sl[i] = c; b.sl[j] = a; return true }
