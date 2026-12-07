// KEALEE FARM · 🔥 ตรรกะเตาหลอม (ไม่มีภาพ): หลอมแร่ = คิวเวลาจริงใน src/craft/logic.js (cat 'bar' · สถานี 'furnace')
// ที่นี่: 💠 ผลึกวิญญาณ → เศษน้องที่มีแล้ว (v0.49: อีเต้อเลิกใช้ · PICKS เหลือไว้คืนของเซฟเก่าใน src/job/logic.js)
import { SMELT, BARS, PICKS, PICK_FX, SPIRIT } from '../data/smelt.js';
import { SPECIES } from '../data/pets.js';
import { canPay, pay } from '../farm/logic.js';
import * as PL from '../pets/logic.js';
export { SMELT, BARS, PICKS, PICK_FX, SPIRIT };

export const isOpen = s => (s.lv || 1) >= SMELT.lv;

/* 💠 แลกเศษ: เฉพาะน้องที่มีแล้ว · คืนจำนวนเศษที่ได้ (0 = ไม่ได้) */
export const spiritOf = sp => SPECIES[sp] ? SPIRIT[SPECIES[sp].rar] : null;
export const canSpirit = (s, sp) => { const r = spiritOf(sp); return !!r && PL.has(s, sp) && ((s.inv || {}).spirit || 0) >= r.cost };
export function spiritTrade(s, sp) { if (!canSpirit(s, sp)) return 0; const r = spiritOf(sp); s.inv.spirit -= r.cost; s.shard[sp] = (s.shard[sp] || 0) + r.n; s.stat = s.stat || {}; s.stat.spirit = (s.stat.spirit || 0) + r.cost; return r.n }
