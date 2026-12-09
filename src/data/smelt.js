// KEALEE FARM · 🔥 เตาหลอม + ⛏️ อีเต้อ + 💠 แลกเศษน้อง (ผู้ออกแบบ 8 ธ.ค. · ขั้น 3 ของเหมือง)
// เตาหลอม = สิ่งก่อสร้างในฟาร์ม (BUILD.furnace · Lv 6) · หลอมแร่ → แท่ง (ต่อคิวเวลาจริง แบบ 🏭) · อัปอีเต้อที่เตา (ทันที)
// ภาพ src/art/smelt.js (tools/art/smelt.html) · ควอตซ์ อเมทิสต์ ทับทิม ผลึกมังกร = ขั้น 4 (เครื่องประดับ/ของแต่ง)
import { ITEMS, MAT_VAL } from './farm.js';
import { RECIPES, STATION } from './craft.js';
import './mine.js'; /* ลงทะเบียนแร่ใน ITEMS ก่อน */

export const SMELT = { lv: 5 }; /* v0.70 ผู้ออกแบบ 10 ธ.ค.: Lv 5 */
/* 🧱 แท่งแร่: m = สีโลหะ (METAL ใน src/art/smelt.js) · in = แร่ 3 + ถ่านหิน · sec ต่อแท่ง · val = ราคาขาย (เกิน 🏭) */
export const BARS = {
  bar_cu: { m: 'copper', name: 'แท่งทองแดง', ic: '🟧', in: { copper: 3, coal: 1 }, sec: 60, val: 30 },
  bar_fe: { m: 'iron', name: 'แท่งเหล็ก', ic: '🔩', in: { iron: 3, coal: 1 }, sec: 120, val: 45 },
  bar_ag: { m: 'silver', name: 'แท่งเงิน', ic: '🔘', in: { silver: 3, coal: 1 }, sec: 240, val: 85 },
  bar_au: { m: 'gold', name: 'แท่งทอง', ic: '🏅', in: { gold: 3, coal: 2 }, sec: 360, val: 170 },
  bar_mi: { m: 'mithril', name: 'แท่งมิธริล', ic: '🧊', in: { mithril: 3, coal: 2 }, sec: 600, val: 330 },
};
STATION.bar = 'furnace';
for (const [k, b] of Object.entries(BARS)) { ITEMS[k] = { name: b.name, ic: b.ic, bar: 1 }; MAT_VAL[k] = b.val; RECIPES[k] = { cat: 'bar', in: b.in, out: { [k]: 1 }, sec: b.sec } }

/* ⛏️ อีเต้อ 6 ขั้น (s.mine.pick = 0–5 · อัปที่เตาหลอม ทันที): sec = ตัวคูณเวลาขุด
   hardEn / oreEn = ⚡ ที่ใช้กับหินแข็ง / หินแร่ (ปกติ 2) · dbl = โอกาสแร่ 2 ก้อนเพิ่ม · gem = ตัวคูณโอกาส 💎 · ผลของขั้นก่อนติดมาด้วย */
export const PICKS = [
  { m: 'stone', name: 'อีเต้อหิน', sec: 1, hardEn: 2, oreEn: 2, dbl: 0, gem: 1 },
  { m: 'copper', name: 'อีเต้อทองแดง', bar: 'bar_cu', n: 5, coin: 500, sec: .85, hardEn: 2, oreEn: 2, dbl: 0, gem: 1 },
  { m: 'iron', name: 'อีเต้อเหล็ก', bar: 'bar_fe', n: 8, coin: 1500, sec: .7, hardEn: 1, oreEn: 2, dbl: 0, gem: 1 },
  { m: 'silver', name: 'อีเต้อเงิน', bar: 'bar_ag', n: 10, coin: 4000, sec: .6, hardEn: 1, oreEn: 2, dbl: .15, gem: 1 },
  { m: 'gold', name: 'อีเต้อทอง', bar: 'bar_au', n: 12, coin: 10000, sec: .5, hardEn: 1, oreEn: 1, dbl: .15, gem: 1 },
  { m: 'mithril', name: 'อีเต้อมิธริล', bar: 'bar_mi', n: 15, coin: 25000, sec: .4, hardEn: 1, oreEn: 1, dbl: .15, gem: 1.5 },
];
/* ข้อความผลพิเศษของแต่ละขั้น (โชว์ในหน้าอัป) */
export const PICK_FX = ['', '', 'หินแข็งใช้ ⚡1', 'แร่ 2 ก้อนบ่อยขึ้น', 'หินแร่ใช้ ⚡1', 'โอกาส 💎 ×1.5'];

/* 💠 ผลึกวิญญาณ → เศษน้องที่มีแล้ว: ใช้ 💠 cost → ได้เศษ n (ตามระดับ B/R/E/L) */
export const SPIRIT = { B: { cost: 1, n: 5 }, R: { cost: 1, n: 2 }, E: { cost: 1, n: 1 }, L: { cost: 2, n: 1 } };
