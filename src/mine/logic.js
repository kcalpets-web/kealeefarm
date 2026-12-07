// KEALEE FARM · ⛏️ ตรรกะเหมือง (ไม่มีภาพ) · v0.49 (ผู้ออกแบบ 7 ธ.ค.): เลิกลงเหมืองเอง = ส่งน้องขุดแร่ (src/job/logic.js site 'mine')
// s.mine = { deep, best } เก็บไว้จากเซฟเก่า (ย้ายเป็นระดับเหมืองใน JB.migrate) · ที่นี่เหลือ: เปิดเหมือง · สุ่มเกรดแร่
import { MINE } from '../data/mine.js';
import { QUAL } from '../data/farm.js';

export function ensure(s) { if (!s.mine) s.mine = { deep: 0, best: 0 }; return s.mine }
export const isOpen = s => (s.lv || 1) >= MINE.lv;
/* ⭐ เกรดแร่: ปกติ 🥉 🥈 🥇 💜 · mul = ลึก = บ่อยขึ้น (oreQMul ใน src/data/mine.js) */
export const rollOreQ = (rnd, mul) => { let u = rnd(); for (let q = QUAL.length - 1; q > 0; q--) { const p = QUAL[q].p * mul; if (u < p) return q; u -= p } return 0 };
