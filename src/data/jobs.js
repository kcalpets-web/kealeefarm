import { CROPS } from './farm.js';
// KEALEE FARM · 🐾 งานน้อง (ผู้ออกแบบ 7 ธ.ค. · docs/NEXT.md ข้อ 4–6): ส่งน้องไปทำงาน → ผลิตของตามเวลาจริง → ผู้เล่นแตะเก็บ
// ทุกงานใช้ระบบเดียวกัน: ขั้น (lv) = จำนวนน้อง + เพดานเก็บ · เต็ม = หยุดผลิต · ความเร็ว = ธาตุเหมาะ × (1 + 2%/Lv น้อง)
// mill = 🪵 โรงผลิตไม้ (สิ่งก่อสร้างในฟาร์ม · สร้างได้ตามเลเวล) · mine = ⛏️ เหมือง (ระดับ = ช่วงแร่) · fish = 🎣 ท่าน้ำ (ระดับ = เบ็ดเดิม)
/* ที่ผลิต = น้อง 1 ตัว (ผู้ออกแบบ 8 ธ.ค. แบบร่าง) · อัปขั้น = เร็วขึ้น sp */
/* ผู้ออกแบบ 8 ธ.ค.: อัปขั้น = ความจุต่อรอบ (ชิ้นที่ได้ต่อการสั่ง 1 ครั้ง) 10 → 20 → 30 · ไม่เร็วขึ้นแล้ว (กันของเฟ้อ) */
function ST_LVS() { return [{ pets: 1, sp: 1, cap: 20 }, { pets: 1, sp: 1, cap: 40, up: { wood: 40, stone: 20, coin: 500 } }, { pets: 1, sp: 1, cap: 60, up: { plank: 20, brick: 20, coin: 2000 } }] } /* v0.52 ผู้ออกแบบ 8 ธ.ค.: ความจุต่อรอบ 20/40/60 */
/* 🌱 ผู้ออกแบบ 8 ธ.ค.: อัปแปลง = ปลดผักถัดไป (ไม่เร็วขึ้น · ไม่ล็อกเลเวลผู้เล่น) · ขั้น i = ปลูกผักลำดับที่ 1..i+1 · ค่าอัป = เมล็ดผักใหม่ × 10 🪙 */
function FIELD_LVS() { return Object.entries(CROPS).map(([k, c], i) => i ? { pets: 1, sp: 1, crop: k, up: { coin: c.seed * 10 } } : { pets: 1, sp: 1, crop: k }) }
export const JOB = {
  /* 🪵 v0.52 โรงผลิตไม้ = ที่ผลิต (เลือกจำนวน → ทำ · ความจุต่อรอบ · สูตร w_wood ใน src/data/craft.js) */
  mill: { name: 'โรงผลิตไม้', ic: '🪵', verb: 'ตัดไม้', sec: 120, st: 1, suit: { leaf: 1.5, earth: 1.2 },
    lvs: [{ pets: 1, sp: 1, cap: 20 }, { pets: 1, sp: 1, cap: 40, up: { wood: 60, stone: 30, coin: 600 } }, { pets: 1, sp: 1, cap: 60, up: { wood: 150, stone: 80, coin: 2500 } }] },
  /* 🃏 v0.52 โต๊ะทำการ์ด (ผู้ออกแบบ 8 ธ.ค.): อัปขั้น = ทำการ์ดขั้นสูงขึ้น (RECIPES card* .slv) */
  cardbench: { name: 'โต๊ะทำการ์ด', ic: '🃏', verb: 'ทำการ์ด', st: 1, suit: { water: 1.5, leaf: 1.2 },
    lvs: [{ pets: 1, sp: 1, cap: 20 }, { pets: 1, sp: 1, cap: 40, card: 'card2', up: { plank: 20, brick: 20, coin: 2000 } }, { pets: 1, sp: 1, cap: 60, card: 'card3', up: { bar_ag: 4, bar_au: 2, coin: 6000 } }] },
  /* v0.53 (ผู้ออกแบบ 8 ธ.ค.): เหมือง/ท่าน้ำ = ที่ผลิต (เลือกจำนวน → ทำ → ได้ของสุ่ม) · ความจุต่อรอบ 20/30/40/50/60 */
  mine: { name: 'เหมืองแร่', ic: '⛏️', verb: 'ขุดแร่', sec: 180, st: 1, suit: { earth: 1.5, fire: 1.2 },
    lvs: [{ pets: 1, sp: 1, cap: 20 }, { pets: 1, sp: 1, cap: 30, up: { stone: 120, coal: 20, coin: 1000 } }, { pets: 1, sp: 1, cap: 40, up: { bar_cu: 8, bar_fe: 6, coin: 3000 } },
      { pets: 1, sp: 1, cap: 50, up: { bar_fe: 12, bar_ag: 8, coin: 8000 } }, { pets: 1, sp: 1, cap: 60, up: { bar_ag: 12, bar_au: 8, coin: 20000 } }] },
  fish: { name: 'ท่าน้ำ', ic: '🎣', verb: 'ตกปลา', sec: 240, st: 1, suit: { water: 1.5, wind: 1.2 },
    lvs: [{ pets: 1, sp: 1, cap: 20 }, { pets: 1, sp: 1, cap: 30 }, { pets: 1, sp: 1, cap: 40 }, { pets: 1, sp: 1, cap: 50 }, { pets: 1, sp: 1, cap: 60 }] }, /* ค่าอัป = RODS[lv].up (src/data/beach.js) */
  /* 🏭 ที่ผลิต (ผู้ออกแบบ 7 ธ.ค. · NEXT ข้อ 8): st = ใช้น้องเร่งคิวผลิต (ไม่มีเพดาน · ไม่มีน้อง = ต่อคิวไม่ได้) · ความเร็ว = รวมความเหมาะทุกตัว */
  shed: { name: 'โรงงานและคลัง', ic: '🏭', verb: 'แปรรูป', st: 1, suit: { earth: 1.5, fire: 1.2 }, lvs: ST_LVS() },
  granary: { name: 'โรงครัว', ic: '🏚️', verb: 'ทำอาหาร', st: 1, suit: { fire: 1.5, leaf: 1.2 }, lvs: ST_LVS() },
  furnace: { name: 'เตาหลอม', ic: '🔥', verb: 'หลอมแร่', st: 1, suit: { fire: 1.5, earth: 1.2 }, lvs: ST_LVS() },
  field: { name: 'แปลงผัก', ic: '🌱', verb: 'ปลูกผัก', st: 1, suit: { leaf: 1.5, water: 1.2 }, lvs: FIELD_LVS() }, /* ผู้ออกแบบ 8 ธ.ค.: แปลง = ที่ผลิต ต้องมีน้อง */
  gembench: { name: 'โต๊ะช่างอัญมณี', ic: '💎', verb: 'เจียระไน', st: 1, suit: { earth: 1.5, water: 1.2 }, lvs: ST_LVS() },
};
export const PET_LV_BONUS = .02;
/* 🍲 พลังงานน้องทำงาน (ผู้ออกแบบ 8 ธ.ค.): ถังต่อตัว max 100 (อาหารทุกชนิด 1 ชิ้น = 1) · ทำงาน 1 ชิ้นต่อ ms (10 นาที) · 0 = เหนื่อย หยุดทำงาน · เริ่มเต็ม */
export const PET_EN = { max: 100, ms: 600000 };
/* ⛏️ เหมือง: ต่อชิ้น หิน 40% (ถ่านหิน 10%) · แร่ 60% (ช่วงของระดับ 70% · ช่วงต่ำกว่า 30%) · 💎/💠 โอกาสแยก (ไม่กินเพดาน) */
export const MINE_JOB = { stone: .4, coal: .1, cur: .7, gem: lv => .006 + lv * .002, spirit: lv => lv ? .003 + lv * .0015 : 0 };
/* 🔢 สร้างโรงผลิตไม้ได้ตามเลเวลผู้เล่น */
export const MILL_MAX = [[1, 1], [10, 2], [20, 3]];
