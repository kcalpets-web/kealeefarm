// KEALEE FARM · 🔥 ตรรกะเตาหลอม (ไม่มีภาพ): หลอมแร่ = คิวเวลาจริงใน src/craft/logic.js (cat 'bar' · สถานี 'furnace')
// ที่นี่: ⛏️ อัปอีเต้อ (s.mine.pick) · 💠 ผลึกวิญญาณ → เศษน้องที่มีแล้ว
import { SMELT, BARS, PICKS, PICK_FX, SPIRIT } from '../data/smelt.js';
import { SPECIES } from '../data/pets.js';
import { canPay, pay } from '../farm/logic.js';
import * as MN from '../mine/logic.js';
import * as PL from '../pets/logic.js';
export { SMELT, BARS, PICKS, PICK_FX, SPIRIT };

export const isOpen = s => (s.lv || 1) >= SMELT.lv;
export const pickLv = s => MN.pickLv(s);
/* ขั้นถัดไป (null = สูงสุดแล้ว) + ค่าอัป */
export const nextPick = s => PICKS[pickLv(s) + 1] || null;
export const pickCost = p => p ? { [p.bar]: p.n, coin: p.coin } : null;
export const canPickUp = s => { const p = nextPick(s); return !!p && canPay(s, pickCost(p)) };
export function pickUp(s) { const p = nextPick(s); if (!p || !pay(s, pickCost(p))) return null; MN.ensure(s).pick = pickLv(s) + 1; s.stat = s.stat || {}; s.stat.pickUp = (s.stat.pickUp || 0) + 1; return p }

/* 💠 แลกเศษ: เฉพาะน้องที่มีแล้ว · คืนจำนวนเศษที่ได้ (0 = ไม่ได้) */
export const spiritOf = sp => SPECIES[sp] ? SPIRIT[SPECIES[sp].rar] : null;
export const canSpirit = (s, sp) => { const r = spiritOf(sp); return !!r && PL.has(s, sp) && ((s.inv || {}).spirit || 0) >= r.cost };
export function spiritTrade(s, sp) { if (!canSpirit(s, sp)) return 0; const r = spiritOf(sp); s.inv.spirit -= r.cost; s.shard[sp] = (s.shard[sp] || 0) + r.n; s.stat = s.stat || {}; s.stat.spirit = (s.stat.spirit || 0) + r.cost; return r.n }
