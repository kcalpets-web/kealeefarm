// KEALEE FARM · ⛏️ เหมืองแร่ (ผู้ออกแบบ 8 ธ.ค.): ขุดหินทีละก้อน (แบบเก็บหินในฟาร์ม · หินแข็ง/หินแร่ใช้เวลานานกว่า) · หาบันไดใต้หินลงชั้นถัดไป
// ลึกยิ่งเจอแร่ดี · 🛗 ลิฟต์ทุก 5 ชั้น = จุดเซฟ (ลงตรงชั้นนั้นได้เลย) · สูงสุด 100 ชั้น · ขุดใช้ ⚡ · มีโอกาสได้ 🪙/💎/💠 · มอนสเตอร์ไม่เยอะ
// ภาพ src/art/mine.js (BANDS ORES ห้อง หิน มอนสเตอร์) · ตัวเลขทั้งหมดอยู่ที่นี่
import { ITEMS, MAT_VAL, QUAL, qKey } from './farm.js';
import { ORES, BANDS, bandOf, ROOM } from '../art/mine.js';
export { ORES, BANDS, bandOf, ROOM };

export const MINE = {
  lv: 2 /* 💰 v0.76.4 ผู้ออกแบบ 10 ธ.ค.: เหมืองเปิดเร็ว (เดิม 5) = ทางหาเงิน+แร่ช่วงต้นเกม */, floors: 100, elev: 5,
  /* ห้อง: 2 แถวล่างว่าง (ทางเข้า) · ช่องที่เหลือเป็นหิน fill% */
  fill: .74, entry: [4, ROOM.d - 1], elevAt: [6, ROOM.d - 1],
};
/* ⛏️ หิน 3 แบบ: sec = เวลาขุด (+ ตามความลึก) · en = ⚡ ที่ใช้ · give = ของ · xp ชาวสวน */
export const ROCK = {
  stone: { name: 'หิน', sec: .7, en: 1, give: { stone: 1 }, xp: 1, coal: .08 }, /* coal = โอกาสได้ถ่านหิน ⚫ 1 (ผู้ออกแบบ 8 ธ.ค.: ใช้หลอม) */
  hard: { name: 'หินแข็ง', sec: 1.8, en: 2, give: { stone: 3 }, xp: 2, coal: .15 },
  ore: { name: 'หินแร่', sec: 1.3, en: 2, give: {}, xp: 3 },
};
export const DEEP_SEC = .006; /* ทุกชั้นขุดนานขึ้น 0.6% (ชั้น 100 = ×1.6) */
/* โอกาสต่อก้อน (ตามชั้น f): หินแข็ง · หินแร่ */
export const hardP = f => .1 + bandOf(f) * .04;
export const oreP = f => .14 + bandOf(f) * .02;
/* แร่ที่เจอ: แร่ของช่วงนี้ 75% · ช่วงก่อนหน้า 25% · ได้ 1–2 ก้อน */
export const oresOf = band => Object.keys(ORES).filter(k => ORES[k].band === band);
/* ดรอปเพิ่มเมื่อขุดก้อนใดก็ได้ */
export const DROP = {
  coin: { p: .1, n: f => 4 + Math.round(f * 1.5) },
  gem: { p: f => Math.min(.012, .004 + f * .00008), n: () => 1 },
  spirit: { p: f => f >= 5 ? .004 + f * .00003 : 0, n: () => 1 }, /* 💠 ผลึกวิญญาณ (ขั้น 3: แลกเศษน้อง) */
};
/* 👾 มอนสเตอร์: เริ่มชั้น 3 · ชั้นละ 0–2 · เลเวลตามชั้น · ขั้นศัตรูตามช่วง (tier) */
export const MOB = {
  from: 3, p1: .35, p2: .1, lv: f => Math.min(30, 2 + Math.round(f * .3)), tier: f => bandOf(f),
  pool: [['caveBat', 'mole'], ['mole', 'caveBat', 'cgolem'], ['cgolem', 'caveBat'], ['cgolem', 'mole'], ['cgolem', 'caveBat']],
};
/* ⭐ ราคาแร่ (ขายอัตโนมัติเมื่อ 🏭 เต็ม) · ลงทะเบียนเป็นของในคลัง (→ 🏭 โรงงานและคลัง) */
export const ORE_VAL = { coal: 4, copper: 6, iron: 10, quartz: 14, silver: 20, amethyst: 28, gold: 40, ruby: 55, mithril: 80, dragon: 110, spirit: 150 };
for (const [k, o] of Object.entries(ORES)) { ITEMS[k] = { name: o.name, ic: o.ic, ore: 1 }; MAT_VAL[k] = ORE_VAL[k] }
/* ⭐ เกรดแร่ (ผู้ออกแบบ 8 ธ.ค.): แบบผลผลิต ปกติ 🥉 🥈 🥇 💜 · copper_q1 … · ob = แร่ฐาน · หลอมใช้ได้ทุกเกรด (หักเกรดต่ำก่อน) · เกรดสูงขายแพง (+40%/ขั้น) · ใช้ทำเครื่องประดับขั้น 4
   ผลึกวิญญาณ 💠 ไม่มีเกรด · โอกาส = QUAL[q].p × oreQMul (ลึก + อีเต้อดี = บ่อยขึ้น) */
export const ORE_Q = Object.keys(ORES).filter(k => k !== 'spirit');
for (const k of ORE_Q) for (let q = 1; q < QUAL.length; q++) { const key = qKey(k, q); ITEMS[key] = { name: ORES[k].name, ic: ORES[k].ic, ore: 1, ob: k, q }; MAT_VAL[key] = Math.round(ORE_VAL[k] * (1 + .4 * q)) }
export const oreQMul = (band, pick) => 1 + band * .25 + pick * .12;
export const oreKeys = k => [k, ...QUAL.map((_, q) => q && qKey(k, q)).filter(q => q && ITEMS[q])];
