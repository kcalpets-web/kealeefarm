// KEALEE FARM · 🪤 จับภูตป่า (ผู้ออกแบบ 7 ธ.ค. · docs/NEXT.md ข้อ 9): ชนะภูตป่า (น้อง 60 ชนิดที่เป็นศัตรู) → จับด้วยกรง · มอนสเตอร์อื่นจับไม่ได้
// กรง 3 ขั้น ทำที่ 🏭 (cat 'mat') · โอกาส = ตามระดับน้อง × กรง (สูงสุด 95%) · พลาด = กรงหาย · จับครั้งแรกสำเร็จแน่ · เริ่มเกม/เซฟเก่าได้กรงไม้ฟรี
import { ITEMS, MAT_VAL } from './farm.js';
import { RECIPES } from './craft.js';
export const CAGES = {
  cage1: { name: 'กรงไม้', ic: '🪤', mul: 1, lv: 1, in: { plank: 2, rope: 1 }, sec: 120, val: 40 },
  cage2: { name: 'กรงเหล็ก', ic: '🥅', mul: 1.5, lv: 6, in: { bar_fe: 2, rope: 2 }, sec: 300, val: 120 },
  cage3: { name: 'กรงทอง', ic: '🏆', mul: 2.2, lv: 8, in: { bar_au: 2, plank: 3 }, sec: 600, val: 300 },
};
export const CATCH_P = { B: .7, R: .4, E: .15, L: .05 }; /* ทั่วไป หายาก มหากาพย์ ตำนาน */
export const CATCH_MAX = .95, FREE_CAGES = 3;
for (const [k, c] of Object.entries(CAGES)) { ITEMS[k] = { name: c.name, ic: c.ic, cage: 1 }; MAT_VAL[k] = c.val; RECIPES[k] = { cat: 'mat', in: c.in, out: { [k]: 1 }, sec: c.sec, lv: c.lv } }
