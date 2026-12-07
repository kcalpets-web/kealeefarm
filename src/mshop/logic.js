// KEALEE FARM · 🪵 ร้านวัตถุดิบ (ผู้ออกแบบ 7 ธ.ค. · ไม่มีภาพ): ซื้อวัตถุดิบที่ขาด · ราคา = ราคาขาย × 3 · ของเข้า 🏭 คลัง (เต็ม = ซื้อไม่ได้)
// ซื้อ: แตะการ์ด → − จำนวน ＋ (สูงสุด 999 · ไม่เกินเหรียญ/ที่ว่าง) · โชว์เฉพาะของที่เคยได้มาแล้ว (s.mseen · ไม้ หิน หญ้า โชว์ตั้งแต่แรก) · mark() เรียกหลังทุกการกระทำ (main.js after)
import { MAT_VAL, ITEMS } from '../data/farm.js';
import { space } from '../farm/logic.js';
export const MSHOP = { mul: 3, keys: ['wood', 'stone', 'fiber', 'clay', 'reed', 'hardwood', 'mushroom', 'lavastone', 'ember', 'plank', 'brick', 'rope'], base: ['wood', 'stone', 'fiber'], max: 999 };
export const price = k => MAT_VAL[k] * MSHOP.mul;
export function mark(s) { const m = s.mseen = s.mseen || []; let n = 0; for (const k of MSHOP.keys) if ((s.inv[k] || 0) > 0 && !m.includes(k)) { m.push(k); n++ } return n }
export const list = s => MSHOP.keys.filter(k => ITEMS[k] && (MSHOP.base.includes(k) || (s.mseen || []).includes(k)));
/* ซื้อ n ชิ้น · คืน { ok } หรือ { why: 'lock' | 'coin' | 'full' } */
export function canBuy(s, k, n) { if (!list(s).includes(k) || !(n >= 1) || n > MSHOP.max) return { why: 'lock' }; if ((s.inv.coin || 0) < price(k) * n) return { why: 'coin' }; if (space(s, 'shed', k) < n) return { why: 'full' }; return { ok: 1 } }
export function buy(s, k, n) { const c = canBuy(s, k, n); if (!c.ok) return c; s.inv.coin -= price(k) * n; s.inv[k] = (s.inv[k] || 0) + n; s.stat = s.stat || {}; s.stat.mbuy = (s.stat.mbuy || 0) + n; return { ok: 1 } }
/* ซื้อได้มากสุดกี่ชิ้น (เหรียญ · ที่ว่างในคลัง · 999) */
export const maxBuy = (s, k) => list(s).includes(k) ? Math.max(0, Math.min(MSHOP.max, Math.floor((s.inv.coin || 0) / price(k)), space(s, 'shed', k))) : 0;
