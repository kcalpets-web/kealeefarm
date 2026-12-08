// 🔨 โต๊ะช่าง (ผู้ออกแบบ 4 ธ.ค.): คราฟวัตถุดิบขั้นสูง + ทำอาหารน้อง · ใช้เวลาจริงทีละชิ้น ต่อคิวได้ WB_Q ชิ้น (ปิดเกมก็ทำ)
// in = ของที่ใช้ (วัตถุดิบ/ผักใน inv) · out = ได้ (food: อาหารน้องเข้า s.food · อื่นๆ เข้า s.inv) · sec = เวลาต่อชิ้น
// อาหาร: ทำเองถูกกว่าซื้อ (ขนมเม็ด ×3 ≈ 90🪙 ใช้ผักขายได้ ~48🪙)
export const WB_Q = 1; /* ผู้ออกแบบ 8 ธ.ค.: ทำทีละงาน ไม่มีคิว (เดิม 5) */
// สถานี (ผู้ออกแบบ 6 ธ.ค.): อาหาร = 'cook' (🏚️ ยุ้ง / 🍳 ครัวในบ้าน · เสร็จทันที เลือกจำนวน · sec ไม่ใช้แล้ว) · วัตถุดิบ = 🔨 โต๊ะช่าง (ต่อคิว)
export const STATION = { food: 'granary', mat: 'shed', grow: 'field', wood: 'mill', card: 'cardbench', dig: 'mine', cast: 'fish' }; /* v0.53 ⛏️ เหมือง · 🎣 ท่าน้ำ = ที่ผลิตบนหาด (ของสุ่ม rnd) */ /* v0.52 🪵 โรงไม้ · 🃏 โต๊ะทำการ์ด */ /* v0.50 อาหาร = คิวที่ 🏚️ ยุ้ง (ต้องมีน้อง) · 🍳 ครัวในบ้านทำทันที (cook) */ export const MAT_LV = 4; /* แปรรูปปลดล็อก Lv 4 (เท่าโต๊ะช่างเดิม) */
export const RECIPES = {
  plank: { cat: 'mat', in: { wood: 3 }, out: { plank: 1 }, sec: 120 },
  brick: { cat: 'mat', in: { stone: 3 }, out: { brick: 1 }, sec: 180 },
  rope: { cat: 'mat', in: { fiber: 3 }, out: { rope: 1 }, sec: 120 },
  /* v0.51.2 (ผู้ออกแบบ 8 ธ.ค.): ของแปรรูปสูตรเดียว · ตัด brick2 (ดินเหนียว) rope2 (กก) plank2 (ไม้เนื้อแข็ง) · คิวเซฟเก่า = คืนวัตถุดิบ (main.js mig) */
  kibble: { cat: 'food', in: { wheat: 1, carrot: 1 }, out: { kibble: 3 }, sec: 180 },
  fruit: { cat: 'food', in: { carrot: 2, cabbage: 1 }, out: { fruit: 2 }, sec: 300 },
  cake: { cat: 'food', in: { pumpkin: 1, wheat: 2 }, out: { cake: 2 }, sec: 600 },
  salad: { cat: 'food', in: { morning: 1, carrot: 2 }, out: { salad: 2 }, sec: 480 },
  soup: { cat: 'food', in: { tomato: 1, corn: 1 }, out: { soup: 2 }, sec: 900 },
  stew: { cat: 'food', in: { mushroom: 2, eggplant: 1 }, out: { stew: 2 }, sec: 1200 },
  pie: { cat: 'food', in: { blueberry: 1, wheat: 2 }, out: { pie: 2 }, sec: 1500 },
  /* 🐟 อาหารจากปลา (ปลาทุกเกรดใช้ได้ · หักเกรดต่ำก่อน) */
  grill: { cat: 'food', in: { f_minnow: 2 }, out: { grill: 2 }, sec: 60 },
  tempura: { cat: 'food', in: { f_shrimp: 2, wheat: 1 }, out: { tempura: 2 }, sec: 60 },
  crabdump: { cat: 'food', in: { f_crab: 2, cabbage: 1 }, out: { crabdump: 2 }, sec: 60 },
  sushi: { cat: 'food', in: { f_clown: 1, wheat: 2 }, out: { sushi: 3 }, sec: 60 },
  tomyum: { cat: 'food', in: { f_squid: 1, tomato: 1 }, out: { tomyum: 2 }, sec: 60 },
  curry: { cat: 'food', in: { f_puffer: 1, corn: 1 }, out: { curry: 2 }, sec: 60 },
  bento: { cat: 'food', in: { f_octo: 1, f_shrimp: 2 }, out: { bento: 3 }, sec: 60 },
  sharkstew: { cat: 'food', in: { f_shark: 1, melon: 1 }, out: { sharkstew: 3 }, sec: 60 },
};

/* 🌱 v0.50 ปลูกผักที่แปลง (ผู้ออกแบบ 8 ธ.ค.): g_<ผัก> = เมล็ด 🪙 × 9 ต้น → ผัก 9 (เกรดสุ่มตอนเก็บ) · ไม่มีเลือกจำนวน */
import { CROPS, BUILD } from './farm.js';
for (const [k, c] of Object.entries(CROPS)) RECIPES['g_' + k] = { cat: 'grow', in: {} /* ผู้ออกแบบ 8 ธ.ค.: ปลูกฟรี (ผักปลดด้วยขั้นแปลง) */, out: { [k]: 1 }, sec: c.sec / (BUILD.field.n || 9), crop: k }; /* ผลิตทีละต้น (ความเร็วเท่าเดิม: 9 ต้น/รอบ) */
/* 🌱 ผู้ออกแบบ 8 ธ.ค.: แปลงไม่ใช้เงิน → จำกัดเพดาน: ผลิตต่อเนื่องจนค้างในแปลงครบ 100 · ไม่เก็บ = หยุด (แม้น้องยังมีแรง) */
export const FIELD_CAP = 100;
/* 🍲 พลังงานอาหารปรุง (ผู้ออกแบบ 8 ธ.ค. · ผัก = พลังงานน้อง): (พลังงานผักที่ใส่ × 1.5) ÷ จำนวนที่ได้ ปัดขึ้น · อาหารไม่มีผัก (ปลา) = EXP ÷ 40 */
import { FOODS } from './pets.js';
for (const [k, f] of Object.entries(FOODS)) { const R = Object.values(RECIPES).find(r => r.cat === 'food' && r.out[k]); const e = R ? Object.entries(R.in).reduce((a, [i, v]) => a + ((CROPS[i] || {}).en || 0) * v, 0) : 0; f.en = e ? Math.max(1, Math.ceil(e * 1.5 / R.out[k])) : Math.min(20, Math.max(1, Math.round(f.exp / 40))) }

/* 🪵 v0.52 โรงผลิตไม้ = ที่ผลิต: ไม้ 1 ชิ้น/2 นาที (หารความเร็วน้อง) · ไม่ใช้วัตถุดิบ */
RECIPES.w_wood = { cat: 'wood', in: {}, out: { wood: 1 }, sec: 120 };
RECIPES.m_dig = { cat: 'dig', in: {}, out: {}, sec: 180, rnd: 'mine', ic: '⛏️', nm: 'ขุดแร่', note: 'ได้หิน/ถ่าน/แร่สุ่ม (ขั้นสูง = แร่ลึกขึ้น) · ลุ้น 💎 💠' };
RECIPES.f_cast = { cat: 'cast', in: {}, out: {}, sec: 240, rnd: 'fish', ic: '🎣', nm: 'ตกปลา', note: 'ได้ปลาสุ่ม (ขั้นสูง = ปลาหายากขึ้น) · ชนิดใหม่ได้ 💎' };
