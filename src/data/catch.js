// KEALEE FARM · 🃏 จับภูตป่าด้วยการ์ด (ผู้ออกแบบ 7 ธ.ค. · docs/NEXT.md ข้อ 9 · เปลี่ยนจากกรงเป็นการ์ด): ชนะภูตป่า (น้อง 60 ชนิดที่เป็นศัตรู) → ใช้การ์ดเปล่าจับ · มอนสเตอร์อื่นจับไม่ได้
// การ์ด 3 ขั้น ทำที่ 🃏 โต๊ะทำการ์ด (cat 'card' · v0.52 · ขั้นโต๊ะปลดการ์ด) · โอกาส = ตามระดับน้อง × การ์ด (สูงสุด 95%) · พลาด = การ์ดหาย · จับครั้งแรกสำเร็จแน่ · เริ่มเกม/เซฟเก่าได้การ์ดธรรมดาฟรี 3 ใบ
// 📖 สมุดการ์ด 60 ช่อง (main.js albumPop): มีน้อง = มีการ์ด · ยังไม่มี = เงาดำ · สะสมครบ ALBUM_GOAL ใบ = 💎
import { ITEMS, MAT_VAL } from './farm.js';
import { RECIPES } from './craft.js';
export const CARDS = {
  card1: { name: 'การ์ดธรรมดา', ic: '🃏', mul: 1, lv: 1, slv: 0, in: { fiber: 4, plank: 1 }, sec: 120, val: 40 },
  card2: { name: 'การ์ดเงิน', ic: '🎴', mul: 1.5, lv: 6, slv: 1, in: { bar_ag: 1, fiber: 4 }, sec: 300, val: 120 },
  card3: { name: 'การ์ดทอง', ic: '🎫', mul: 2.2, lv: 8, slv: 2, in: { bar_au: 1, fiber: 6 }, sec: 600, val: 300 },
};
export const CAGES = CARDS; /* ชื่อเดิม (ร่างแรกเป็นกรง) */
export const OLD_CAGE = { cage1: 'card1', cage2: 'card2', cage3: 'card3' };
export const CATCH_P = { B: .6, R: .35, E: .15, L: .05 }; /* ทั่วไป หายาก มหากาพย์ ตำนาน (การ์ดธรรมดา) */
/* v0.60 (ผู้ออกแบบ 8 ธ.ค.): โอกาสจับ = ตาราง ระดับน้อง × เกรดการ์ด [ธรรมดา เงิน ทอง] · ครั้งแรก (สอนเล่น) = 100% */
export const CATCH_T = { B: [.6, .8, .95], R: [.35, .55, .75], E: [.15, .3, .5], L: [.05, .12, .25] };
/* 🎯 v0.60 แถบจังหวะตอนจับ (ผู้ออกแบบ 8 ธ.ค.): เข็มวิ่งไปมา แตะหยุด · โซนทอง +20% · โซนเขียว +10% · การ์ดดี = โซนกว้างขึ้น [กว้างทอง กว้างเขียวรวม] (สัดส่วนของแถบ) · sec = วิ่งสุดแถบ 1 ครั้ง · auto = หยุดเองถ้าไม่แตะ */
export const CATCH_BAR = { gold: .2, green: .1, sec: .9, auto: 6, w: { card1: [.08, .26], card2: [.12, .34], card3: [.16, .44] } };
export const CATCH_MAX = .95, FREE_CARDS = 3, FREE_CAGES = FREE_CARDS;
/* 📖 สะสมครบ n ใบ → 💎 */
export const ALBUM_GOAL = [[10, 10], [20, 20], [30, 30], [40, 50], [50, 80], [60, 150]];
for (const [k, c] of Object.entries(CARDS)) { ITEMS[k] = { name: c.name, ic: c.ic, card: 1 }; MAT_VAL[k] = c.val; RECIPES[k] = { cat: 'card', in: c.in, out: { [k]: 1 }, sec: c.sec, slv: c.slv } } /* v0.52 ทำที่ 🃏 โต๊ะทำการ์ด · slv = ขั้นโต๊ะที่ต้องมี */
