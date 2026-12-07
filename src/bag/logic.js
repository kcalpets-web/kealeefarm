// KEALEE FARM · 🎒 เป้ ↔ คลัง (ไม่มีภาพ): toStore / dump (เป้ → 🏚️ ยุ้ง/🏭 คลัง ตามชนิด · ไม่เกินที่ว่าง) · fromStore (คลัง → เป้) · upgrade (🪙)
import { BAG, ensure, count, used, total, room, fitsAny, add, addAll, take, swap, drop } from './core.js';
import { binOf, space, counted, pay } from '../farm/logic.js';
export { BAG, ensure, count, used, total, room, fitsAny, add, addAll, take, swap, drop };
/* ช่อง i → คลัง (n ชิ้น · ไม่ระบุ = ทั้งกอง) · คืนจำนวนที่ย้ายได้ */
export function toStore(s, i, n) { const q = ensure(s).sl[i]; if (!q) return 0; const want = Math.min(n == null ? q.n : n, q.n), t = counted(q.k) ? Math.min(want, space(s, binOf(q.k))) : want; if (t <= 0) return 0; const k = q.k; take(s, i, t); s.inv[k] = (s.inv[k] || 0) + t; return t }
/* เทเข้าคลังทั้งหมด · คืน { moved, left } */
export function dump(s) { const b = ensure(s); let moved = 0; for (let i = 0; i < b.n; i++) moved += toStore(s, i); return { moved, left: total(s) } }
/* คลัง → เป้ */
export function fromStore(s, k, n) { const t = Math.min(n, s.inv[k] || 0, room(s, k)); if (t <= 0) return 0; s.inv[k] -= t; add(s, k, t); return t }
export const nextUp = s => BAG.up.find(u => u.n > ensure(s).n) || null;
export function upgrade(s) { const u = nextUp(s); if (!u || !pay(s, { coin: u.coin })) return null; ensure(s).n = u.n; ensure(s); return u }
