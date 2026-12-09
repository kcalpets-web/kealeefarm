// KEALEE FARM · 🏖️ ชายหาด (ผู้ออกแบบ 7 ธ.ค.): สถานที่ที่ 3 ข้างฟาร์ม · 🎣 ตกปลาแบบง่าย (เดินไปริมน้ำ → ไอคอน 🎣 → รอ → ได้ปลา)
// ซ่อมท่าน้ำ = ได้เบ็ด เริ่มตกปลาได้ · ซ่อมกระท่อม = ร้านเหยื่อ + อัปเบ็ด · เบ็ดอันเดียว อัปขั้นได้ (สีขอบแบบน้อง) · ชาวสวนไม่ตกปลาเอง
import { RAR, BORDER } from './pets.js';
import { ITEMS, QUAL, qKey } from './farm.js';

/* 🐟 ปลา (สมดุล: เบ็ดไม้ไผ่ ~0.7🪙/วินาทีตอนตกต่อเนื่อง ใกล้เคียงแครอท 4 แปลง) · rar = ระดับแบบน้อง (B R E L) · sell = ราคาขายเกรดปกติ · xp = EXP ชาวสวน · junk = ของแปลก (ไม่มีเกรด) */
export const FISH = {
  f_minnow: { name: 'ปลาเล็ก', ic: '🐟', rar: 'B', sell: 6, xp: 1 },
  f_shrimp: { name: 'กุ้ง', ic: '🦐', rar: 'B', sell: 8, xp: 1 },
  f_crab: { name: 'ปู', ic: '🦀', rar: 'B', sell: 10, xp: 2 },
  f_clown: { name: 'ปลาการ์ตูน', ic: '🐠', rar: 'R', sell: 30, xp: 5 },
  f_squid: { name: 'หมึก', ic: '🦑', rar: 'R', sell: 36, xp: 5 },
  f_puffer: { name: 'ปลาปักเป้า', ic: '🐡', rar: 'R', sell: 42, xp: 6 },
  f_octo: { name: 'หมึกยักษ์', ic: '🐙', rar: 'E', sell: 120, xp: 12 },
  f_shark: { name: 'ฉลามน้อย', ic: '🦈', rar: 'E', sell: 140, xp: 14 },
  f_whale: { name: 'วาฬน้อย', ic: '🐳', rar: 'L', sell: 500, xp: 30 },
  f_dragon: { name: 'ปลามังกรทอง', ic: '🐉', rar: 'L', sell: 800, xp: 40 },
  f_boot: { name: 'รองเท้าเก่า', ic: '👢', junk: 1, sell: 2, xp: 1 },
  f_bottle: { name: 'ขวดข้อความ', ic: '🍾', junk: 1, sell: 30, xp: 1 },
};
export const FISH_Q = [1, 1.25, 1.5, 2, 3]; /* ราคาขายตามเกรด (เหมือนผัก: ปกติ 🥉 🥈 🥇 💜) */

/* 🎣 เบ็ด 5 ขั้น (สีขอบแบบน้อง) · sec = เวลารอ · w = น้ำหนักสุ่มตามระดับปลา (B R E L ของแปลก) · qb = ดันเกรดให้ดีขึ้น · up = ค่าอัปเป็นขั้นนี้ */
export const RODS = [
  { name: 'เบ็ดไม้ไผ่', col: BORDER[0].col, sec: 12, w: [80, 6, 0, 0, 14], qb: 0 },
  { name: 'เบ็ดไม้เนื้อแข็ง', col: BORDER[1].col, sec: 10, w: [74, 14, 0, 0, 12], qb: .06, up: { wood: 30, rope: 4, coin: 300 } },
  { name: 'เบ็ดเหล็ก', col: BORDER[2].col, sec: 8.5, w: [62, 24, 4, 0, 10], qb: .12, up: { clay: 12, reed: 12, coin: 1200 } },
  { name: 'เบ็ดทองเหลือง', col: BORDER[3].col, sec: 7, w: [52, 30, 10, .6, 8], qb: .18, up: { hardwood: 14, mushroom: 12, coin: 3000 } },
  { name: 'เบ็ดเกล็ดมังกร', col: BORDER[4].col, sec: 6, w: [44, 32, 16, 2, 6], qb: .24, up: { lavastone: 14, ember: 12, coin: 8000 } },
];
export const RAR_ORDER = ['B', 'R', 'E', 'L'];
/* 🪱 เหยื่อ (เลือกได้ทีละชนิด · ใช้ครั้งละ 1) · sec = คูณเวลารอ · junk = คูณของแปลก · rare = คูณปลา R · epic = คูณปลา E/L · qb = ดันเกรด · rod = ต้องมีเบ็ดขั้นนี้ขึ้นไป */
export const BAIT = {
  worm: { name: 'ไส้เดือน', ic: '🪱', sec: .75, junk: .3, coin: 6, pack: 5, tip: 'รอสั้นลง · ของแปลกน้อยลง' },
  cricket: { name: 'จิ้งหรีด', ic: '🦗', sec: .9, junk: .5, rare: 1.7, coin: 16, pack: 5, rod: 1, tip: 'ปลาหายาก (R) มากขึ้น' },
  glow: { name: 'เหยื่อเรืองแสง', ic: '✨', sec: .85, junk: .2, rare: 1.3, epic: 2.2, qb: .08, coin: 60, pack: 5, rod: 2, tip: 'ปลา Epic/Legendary มากขึ้น · เกรดดีขึ้น' },
};
/* 📖 สมุดปลา: จับได้ครั้งแรก = 💎 ตามระดับ */
export const BOOK_GEM = { B: 1, R: 3, E: 5, L: 10 };
/* 📍 จุดตก: ริมน้ำ (ทรายเปียก) · ปลายท่า (โอกาสปลาหายาก ×1.6) */
export const SPOTS = { shore: { name: 'ริมน้ำ', rare: 1 }, pier: { name: 'ปลายท่า', rare: 1.6 } };
/* 🔨 จุดซ่อมบนหาด */
export const BFIX = {
  pier: { name: 'ท่าน้ำ', ic: '🎣', lv: 4, cost: { wood: 20, fiber: 10, coin: 100 }, /* v0.70 ปลด Lv 4 */ gives: 'ส่งน้องตกปลาที่ท่าน้ำได้ 🎣' },
  hut: { name: 'กระท่อมชาวประมง', ic: '🛖', cost: { wood: 30, fiber: 20, plank: 4, coin: 400 }, need: 'pier', gives: 'อัปท่าน้ำได้ (ปลาดีขึ้น · น้องเพิ่ม)' },
};
export const rarCol = r => (RAR[r] || {}).col || '#8a7a6a';
/* ลงทะเบียนปลาเป็นของในคลัง (fish: 1 → เก็บใน 🏚️ ยุ้ง · ขายที่กล่องขายของได้) · เกรด = f_xxx_q1..4 */
for (const [k, f] of Object.entries(FISH)) { ITEMS[k] = { name: f.name, ic: f.ic, fish: 1, sell: f.sell }; if (!f.junk) for (let q = 1; q < QUAL.length; q++) ITEMS[qKey(k, q)] = { name: f.name, ic: f.ic, fish: 1, fb: k, q, sell: Math.round(f.sell * FISH_Q[q]) } }
