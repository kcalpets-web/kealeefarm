// KEALEE FARM · ข้อมูลฟาร์ม (ตัวเลขทั้งหมดอยู่ที่นี่)
export const VER = '0.76.10';
export const SAVE_KEY = 'kealeefarm_save_v1';
// ฟาร์ม = แปลงละ 12×12 (CH) บนตาราง 3×3 · เริ่มที่แปลงกลาง [0,0] · ขยายได้ทีละแปลง ต้องติดขอบกับแปลงที่มี (ผู้ออกแบบ 3 ธ.ค.)
export const CH = 12, MAX_R = 1; // (เดิม) MAX_R = รัศมีตาราง 3×3
/* 🏝️ v0.71 (ผู้ออกแบบ 10 ธ.ค.): เกาะเริ่ม 2×3 แปลง (24×36 ≈ กว้าง:ยาว 1:1.41 พอดีจอแนวตั้ง) · ขยายได้ในตาราง GRID x −2…1 z −2…2 · ขยายด้วย 🧱 ดินถม (src/data/soil.js EXPAND_SOD) */
export const BASE_CHUNKS = [[-1, -1], [0, -1], [-1, 0], [0, 0], [-1, 1], [0, 1]], GRID = { x: [-2, 1], z: [-2, 2] }, BASE_DEBRIS = 10, REGROW_MAX = 160;
// ราคาแพงขึ้นตามจำนวนแปลงที่มีแล้ว (ไม่ขึ้นกับทิศ) · index = แปลงที่ 2…9
export const EXPAND_COST = [{ coin: 300, wood: 20 }, { coin: 500, wood: 40, stone: 20 }, { coin: 800, wood: 60, stone: 40 }, { coin: 1200, wood: 90, stone: 60 },
  { coin: 1800, wood: 120, stone: 90 }, { coin: 2600, wood: 160, stone: 120 }, { coin: 3600, wood: 220, stone: 160 }, { coin: 5000, wood: 300, stone: 220 }];
// ขยายฟาร์มต้องถึงเลเวลผู้เล่น (ผู้ออกแบบ 4 ธ.ค.: ต้นเกมโฟกัสปลูกผัก/เลี้ยงน้องก่อน) · index = ครั้งที่ 1…8
export const EXPAND_LV = [3, 5, 7, 9, 11, 13, 15, 17];
// ช่องจัดฟาร์ม: ช่องแรกฟรี · ราคาช่องที่ 2, 3, 4
export const LAYOUT_COST = [{ coin: 500 }, { coin: 1500 }, { coin: 4000 }];
export const DEBRIS_PER_CHUNK = 34; // สิ่งกีดขวางในแปลงใหม่ (ต้นเกมมี 22)

// ผัก: sec = เวลาโต (วินาที) · seed = ค่าเมล็ด · sell = ราคาขาย (คำนวณจาก SELL_MARGIN ด้านล่าง) · lv = เลเวลชาวสวนที่ปลดล็อก
// ผักโตนานให้กำไรต่อครั้งมาก (เหมาะปลูกทิ้งไว้ตอนปิดเกม) · กำไรต่อนาทีใกล้เคียงกันทุกชนิด · ดูผลด้วย node tools/econ.mjs
export const CROPS = {
  carrot: { name: 'แครอท', ic: '🥕', sec: 60, seed: 10, xp: 2, lv: 1 },
  wheat: { name: 'ข้าวสาลี', ic: '🌾', sec: 180, seed: 30, xp: 4, lv: 2 },
  cabbage: { name: 'กะหล่ำ', ic: '🥬', sec: 600, seed: 100, xp: 8, lv: 3 },
  pumpkin: { name: 'ฟักทอง', ic: '🎃', sec: 1800, seed: 300, xp: 16, lv: 5 },
  morning: { name: 'ผักบุ้ง', ic: '🥗', sec: 900, seed: 150, xp: 10, lv: 8 }, /* ผักอาณาจักร 2 (ผู้ออกแบบ 4 ธ.ค.) */
  tomato: { name: 'มะเขือเทศ', ic: '🍅', sec: 2700, seed: 450, xp: 20, lv: 10 },
  corn: { name: 'ข้าวโพด', ic: '🌽', sec: 3600, seed: 600, xp: 24, lv: 12 }, /* Lv 12–20 (ผู้ออกแบบ 4 ธ.ค.) */
  melon: { name: 'แตงโม', ic: '🍉', sec: 5400, seed: 900, xp: 30, lv: 14 },
  sunflower: { name: 'ทานตะวัน', ic: '🌻', sec: 7200, seed: 1200, xp: 36, lv: 18 },
  eggplant: { name: 'มะเขือม่วง', ic: '🍆', sec: 9000, seed: 1500, xp: 42, lv: 22 }, /* Lv 21–30 (ผู้ออกแบบ 5 ธ.ค.) */
  blueberry: { name: 'บลูเบอร์รี', ic: '🫐', sec: 10800, seed: 1800, xp: 48, lv: 25 },
  grape: { name: 'องุ่น', ic: '🍇', sec: 14400, seed: 2400, xp: 56, lv: 28 },
};
// ราคาขาย = ราคาเมล็ด × (1.2 + เลเวลผัก/100) (ผู้ออกแบบ 6 ธ.ค.) · ผักใหม่ใส่แค่ seed + lv ก็พอ
export const SELL_MARGIN = 1.2;
/* ผู้ออกแบบ 6 ธ.ค.: กำไร = 20% + เลเวลที่ปลดผัก (%) · ผักเลเวลสูงได้กำไรต่อชั่วโมงมากกว่า (แครอท +21% · องุ่น +48%) · ราคาคงที่ตลอดเกม */
export const marginOf = c => SELL_MARGIN + c.lv / 100;
for (const c of Object.values(CROPS)) c.sell = Math.round(c.seed * marginOf(c));
// (เลิกใช้ 8 ธ.ค.: ผักดิบไม่ให้ EXP แล้ว · c.exp เหลือไว้เทียบ) ผักดิบป้อนน้องได้ (ผู้ออกแบบ 6 ธ.ค.): EXP = ครึ่งหนึ่งของราคาเมล็ด · อาหารที่ปรุงแล้วได้มากกว่าราว 3 เท่า
for (const c of Object.values(CROPS)) c.exp = Math.round(c.seed / 2);
/* 🍲 ผู้ออกแบบ 8 ธ.ค.: ผัก = อาหารน้อง (พลังงานทำงาน) · ผักขั้นสูงให้มากกว่า: แครอท 1 · ข้าวสาลี 2 … องุ่น 12 · เกรดไม่มีผล */
/* ⚡ v0.57 ผู้ออกแบบ 8 ธ.ค.: พลังงานผักโตตามเวลาปลูก = นาที ÷ 2 (ขั้นต่ำ 1) · แครอท 1 · ข้าวสาลี 2 · กะหล่ำ 5 · ฟักทอง 15 · องุ่น 120 → ผักขั้นสูงคุ้มขึ้น */
for (const c of Object.values(CROPS)) c.en = Math.max(1, Math.round(c.sec / 120));
export const ITEMS = {
  coin: { name: 'เหรียญ', ic: '🪙' }, gem: { name: 'เพชร', ic: '💎' }, sol: { name: 'Spirit of Luthonia', ic: '✨' }, wood: { name: 'ไม้', ic: '🪵' }, stone: { name: 'หิน', ic: '🪨' }, fiber: { name: 'หญ้าแห้ง', ic: '🌿' },
  plank: { name: 'ไม้แผ่น', ic: '🪜' }, clay: { name: 'ดินเหนียว', ic: '🏺' }, reed: { name: 'ป่านกก', ic: '🎋' }, hardwood: { name: 'ไม้เนื้อแข็ง', ic: '🌰' }, lavastone: { name: 'หินลาวา', ic: '🌋' }, ember: { name: 'ถ่านไฟ', ic: '🔸' }, mushroom: { name: 'เห็ดป่า', ic: '🍄' }, brick: { name: 'อิฐ', ic: '🧱' }, rope: { name: 'เชือก', ic: '🪢' }, /* ทำที่โต๊ะช่าง */
  ...Object.fromEntries(Object.entries(CROPS).map(([k, c]) => [k, { name: c.name, ic: c.ic, crop: 1 }])),
};
/* ⭐ คุณภาพผัก (ผู้ออกแบบ 6 ธ.ค.): สุ่มตอนเก็บ · ราคาขาย = เมล็ด × (1.2 + 0.2 × ขั้น) · ปกติ 70% · 🥉 20% · 🥈 7% · 🥇 2.5% · 💜 0.5%
   ในคลังแยกเป็นของคนละชิ้น: แครอท (ปกติ) · carrot_q1 … carrot_q4 · ทำอาหาร/ป้อนน้องใช้เฉพาะเกรดปกติ */
/* v0.56 ผู้ออกแบบ 8 ธ.ค.: เอาเกรดออกทั้งหมด (ผัก ปลา แร่ พลอย เครื่องประดับ) · เหลือ 'ปกติ' อย่างเดียว · ของเกรดในเซฟเก่ารวมเป็นชนิดเดียว (main.js v56Mig) */
const QUAL_OLD = [{ name: 'ปกติ', ic: '', col: '' }, { name: 'ดาวทองแดง', ic: '🥉', col: '#c8783a', p: .2 }, { name: 'ดาวเงิน', ic: '🥈', col: '#8a9aac', p: .07 }, { name: 'ดาวทอง', ic: '🥇', col: '#e8a810', p: .025 }, { name: 'ดาวม่วง', ic: '💜', col: '#9a4ae0', p: .005 }];
export const QUAL = QUAL_OLD.slice(0, 1);
export const qKey = (k, q) => q ? `${k}_q${q}` : k;
for (const [k, c] of Object.entries(CROPS)) for (let q = 1; q < QUAL.length; q++) ITEMS[qKey(k, q)] = { name: c.name, ic: c.ic, crop: 1, base: k, q, sell: Math.round(c.seed * (marginOf(c) + .2 * q)) };

// สิ่งก่อสร้าง: w×d ช่อง · walk = เดินทับได้ · cost · lv ปลดล็อก · fixed = ย้ายได้แต่เก็บไม่ได้
// 🐾 คอก (ผู้ออกแบบ 6 ธ.ค.): น้องทุกตัวอยู่ในคอก · ความจุตามขั้น (o.lv) · ขยายได้ 2 ขั้น
export const PEN_CAPS = [10, 15, 20], PEN_UP = [{ wood: 60, stone: 30, coin: 800 }, { plank: 10, brick: 10, coin: 2500 }];
export const penCap = o => PEN_CAPS[o.lv || 0];
// 💰 ราคา (ผู้ออกแบบ 6 ธ.ค.): ของตกแต่ง Lv 1–11 เหรียญ ×2 · Lv 13–30 ×1.5 · ของที่ใช้เล่น (แปลง คอก โต๊ะช่าง ยุ้ง) คงเดิม
// ที่เก็บของ (ผู้ออกแบบ 6 ธ.ค.): 🏚️ ยุ้ง = ผัก · 🏭 โรงงานและคลัง = วัตถุดิบ (ไม้ หิน หญ้าแห้ง ไม้แผ่น อิฐ เชือก …) · ไม่นับ 🪙 💎 อาหารน้อง
// ความจุรวมทุกหลังชนิดเดียวกัน · ขยายหลังละ 2 ขั้น · ได้ฟรีอย่างละ 1 หลังตอนเริ่ม · หลังสุดท้ายเก็บ/รื้อไม่ได้
export const STORES = { granary: { caps: [120], up: [] }, shed: { caps: [120], up: [] }, cold: { caps: [120], up: [] } }; /* v0.49 (ผู้ออกแบบ 7 ธ.ค.): ที่เก็บแบบเป้ 120 ช่อง × 999 ต่อช่อง · ไม่มีขยาย · สร้างได้อย่างละหลังเดียว */
export const SLOT_MAX = 999;
export const storeCap = o => STORES[o.k].caps[0];
// ยุ้งเต็ม: ของจากด่าน/เคลียร์ของ/ตัดต้นไม้ที่เกิน → ขายเป็นเหรียญอัตโนมัติ (ผักใช้ราคาขาย · วัตถุดิบใช้ราคานี้)
export const MAT_VAL = { wood: 3, stone: 3, fiber: 1, plank: 12, brick: 12, rope: 8, clay: 4, reed: 4, hardwood: 8, mushroom: 6, lavastone: 10, ember: 8 };
export const BUILD = {
  plot: { name: 'แปลงผัก (เก่า)', ic: '🟫', w: 1, d: 1, walk: 1, cost: { coin: 10 }, lv: 1, cat: 'farm', hide: 1 }, /* v0.49 เลิกขาย → แปลง 3×3 (เซฟเก่าคืนเงิน) */
  field: { name: 'แปลงผัก 3×3', ic: '🟫', w: 3, d: 3, walk: 1, cost: { coin: 72 }, lv: 1, cat: 'farm', n: 9, site: 1, max: [[1, 1], [2, 3], [10, 4], [20, 5]] }, /* 🌱 ผู้ออกแบบ 7 ธ.ค.: ปลูกทีเดียว 9 ต้น · โตพร้อมกัน · เก็บทีเดียว (สุ่มเกรดทีละต้น) */
  path: { name: 'ทางเดินหิน', ic: '🪨', w: 1, d: 1, walk: 1, cost: { stone: 1 }, lv: 1, cat: 'deco' },
  flowers: { name: 'แปลงดอกไม้', ic: '🌸', w: 1, d: 1, cost: { coin: 30, fiber: 2 }, lv: 1, cat: 'deco' },
  fence: { name: 'รั้วไม้', ic: '🪵', w: 1, d: 1, cost: { wood: 2 }, lv: 1, cat: 'deco' },
  sapling: { name: 'ต้นไม้ประดับ', ic: '🌳', w: 1, d: 1, cost: { wood: 3, fiber: 1 }, lv: 2, cat: 'deco' },
  // ต้นไม้ปลูกเอง: โตตามเวลาจริง → ตัดได้ไม้ → เหลือตอแล้วงอกใหม่เอง (ผู้ออกแบบ 3 ธ.ค.)
  woodtree: { name: 'ต้นไม้ตัดได้', ic: '🌱', w: 1, d: 1, cost: { coin: 25 }, lv: 1, cat: 'farm', hide: 1 /* v0.66.1 ไม่ขายในร้านแล้ว (ไม้ได้จากโรงผลิตไม้) */, grow: 600, give: { wood: 4 }, chop: 2, xp: 2 },
  lamp: { name: 'โคมไฟ', ic: '🏮', w: 1, d: 1, cost: { wood: 2, stone: 2 }, lv: 3, cat: 'deco' },
  bench: { name: 'ม้านั่ง', ic: '🪑', w: 2, d: 1, cost: { wood: 6 }, lv: 4, cat: 'deco' },
  pond: { name: 'บ่อน้ำ', ic: '💧', w: 2, d: 2, cost: { stone: 10, coin: 100 }, lv: 5, cat: 'deco' },
  arch: { name: 'ซุ้มดอกไม้', ic: '🌺', w: 2, d: 1, cost: { wood: 10, fiber: 6, coin: 160 }, lv: 6, cat: 'deco' },
  statue: { name: 'รูปปั้นหิน', ic: '🗿', w: 1, d: 1, cost: { stone: 15 }, lv: 7, cat: 'deco' },
  well: { name: 'บ่อบาดาล', ic: '⛲', w: 1, d: 1, cost: { brick: 6, rope: 2, coin: 200 }, lv: 5, cat: 'deco' }, /* ใช้ของจากโต๊ะช่าง (ผู้ออกแบบ 4 ธ.ค.) */
  gazebo: { name: 'ศาลาพักผ่อน', ic: '⛺', w: 2, d: 2, cost: { plank: 10, rope: 6, coin: 400 }, lv: 6, cat: 'deco' },
  bridge: { name: 'สะพานไม้', ic: '🌉', w: 2, d: 1, cost: { plank: 6, rope: 2, coin: 300 }, lv: 8, cat: 'deco' }, /* ธีมน้ำ อาณาจักร 2 */
  lotus: { name: 'กอบัว', ic: '🪷', w: 1, d: 1, cost: { clay: 4, reed: 2, coin: 160 }, lv: 9, cat: 'deco' },
  boat: { name: 'เรือน้อย', ic: '⛵', w: 2, d: 1, cost: { plank: 10, rope: 6, reed: 6, coin: 800 }, lv: 11, cat: 'deco' },
  swing: { name: 'ชิงช้าไม้', ic: '🎠', w: 2, d: 1, cost: { plank: 8, rope: 4, coin: 750 }, lv: 13, cat: 'deco' }, /* Lv 12–20 (ผู้ออกแบบ 4 ธ.ค.) */
  greenhouse: { name: 'เรือนกระจก', ic: '🌼', w: 2, d: 2, cost: { plank: 12, brick: 10, coin: 1200 }, lv: 15, cat: 'deco' },
  clock: { name: 'หอนาฬิกา', ic: '🕰️', w: 2, d: 2, cost: { brick: 20, plank: 6, coin: 1800 }, lv: 17, cat: 'deco' },
  fountain: { name: 'น้ำพุ', ic: '🏛️', w: 2, d: 2, cost: { stone: 40, brick: 12, clay: 10, coin: 2400 }, lv: 19, cat: 'deco' },
  goldStatue: { name: 'รูปปั้นทอง', ic: '🗽', w: 1, d: 1, cost: { stone: 30, coin: 4500 }, lv: 20, cat: 'deco' },
  treehouse: { name: 'บ้านต้นไม้', ic: '🛖', w: 2, d: 2, cost: { hardwood: 20, plank: 12, rope: 6, coin: 5200 }, lv: 21, cat: 'deco' }, /* Lv 21–30 (ผู้ออกแบบ 5 ธ.ค.) */
  mushLamp: { name: 'โคมเห็ด', ic: '🕯️', w: 1, d: 1, cost: { mushroom: 10, brick: 4, coin: 1800 }, lv: 23, cat: 'deco' },
  logBench: { name: 'ม้านั่งขอนไม้', ic: '🛷', w: 2, d: 1, cost: { hardwood: 12, coin: 2200 }, lv: 24, cat: 'deco' },
  totem: { name: 'เสาโทเท็ม', ic: '🗼', w: 1, d: 1, cost: { hardwood: 16, plank: 8, coin: 3800 }, lv: 27, cat: 'deco' },
  glowTree: { name: 'ต้นไม้เรืองแสง', ic: '🎄', w: 2, d: 2, cost: { hardwood: 30, mushroom: 20, coin: 9000 }, lv: 30, cat: 'deco' },
  /* 🏘️ ของแต่งจากหมู่บ้านบนเกาะ (fix = ซ่อมจุดนั้นแล้วถึงสร้างได้) */
  pumpkinHouse: { name: 'บ้านฟักทอง', ic: '🎃', w: 2, d: 2, cost: { wood: 10, coin: 400 }, fix: 'k1:house', cat: 'deco' },
  sproutLamp: { name: 'ต้นกล้าโคมไฟ', ic: '🌱', w: 2, d: 2, cost: { fiber: 10, coin: 400 }, fix: 'k1:sprout', cat: 'deco' },
  sunMill: { name: 'กังหันทานตะวัน', ic: '🌻', w: 2, d: 2, cost: { wood: 10, stone: 5, coin: 500 }, fix: 'k1:mill', cat: 'deco' },
  canFountain: { name: 'น้ำพุบัวรดน้ำ', ic: '🪣', w: 2, d: 2, cost: { stone: 10, coin: 500 }, fix: 'k1:well', cat: 'deco' },
  veggieGarden: { name: 'แปลงผักต้นกล้า', ic: '🥕', w: 2, d: 2, cost: { fiber: 8, coin: 300 }, fix: 'k1:field', cat: 'deco' },
  lotusHut: { name: 'บ้านบัวชมพู', ic: '🪷', w: 2, d: 2, cost: { reed: 10, coin: 600 }, fix: 'k2:lotusA', cat: 'deco' },
  lotusPond: { name: 'สระบัวเรืองแสง', ic: '🌸', w: 2, d: 2, cost: { clay: 8, coin: 600 }, fix: 'k2:pond', cat: 'deco' },
  lanternBridge: { name: 'สะพานโคมข้ามธาร', ic: '🌉', w: 2, d: 2, cost: { plank: 4, coin: 800 }, fix: 'k2:bridge', cat: 'deco' },
  lampPier: { name: 'ท่าโคมลอย', ic: '🏮', w: 2, d: 2, cost: { plank: 4, reed: 8, coin: 800 }, fix: 'k2:pier', cat: 'deco' },
  skyAltar: { name: 'แท่นน้ำตกลอยฟ้า', ic: '💧', w: 2, d: 2, cost: { brick: 6, clay: 10, coin: 1200 }, fix: 'k2:altar', cat: 'deco' },
  lotusHutV: { name: 'บ้านบัวม่วง', ic: '🪻', w: 2, d: 2, cost: { reed: 12, coin: 900 }, fix: 'k2:lotusB', cat: 'deco' },
  /* 🌳 เกาะ 3 (ผู้ออกแบบ 6 ธ.ค.): ซ่อมจุดในนครต้นไม้ยักษ์ → ปลดล็อก */
  stumpHut: { name: 'บ้านตอไม้ฟ้า', ic: '🏠', w: 2, d: 2, cost: { hardwood: 12, coin: 900 }, fix: 'k3:hutA', cat: 'deco' },
  shroomGarden: { name: 'สวนเห็ดเรืองแสง', ic: '🍄', w: 2, d: 2, cost: { mushroom: 10, coin: 900 }, fix: 'k3:shroom', cat: 'deco' },
  gullyBridge: { name: 'สะพานเชือกข้ามผา', ic: '🪢', w: 2, d: 2, cost: { rope: 4, hardwood: 6, coin: 1000 }, fix: 'k3:bridge', cat: 'deco' },
  fireflyPond: { name: 'บ่อหิ่งห้อย', ic: '✨', w: 2, d: 2, cost: { brick: 6, mushroom: 8, coin: 1100 }, fix: 'k3:pond', cat: 'deco' },
  basketLift: { name: 'ลิฟต์ตะกร้า', ic: '🧺', w: 2, d: 2, cost: { rope: 6, hardwood: 14, coin: 1400 }, fix: 'k3:lift', cat: 'deco' },
  stumpHutP: { name: 'บ้านตอไม้ชมพู', ic: '🌸', w: 2, d: 2, cost: { hardwood: 16, coin: 1300 }, fix: 'k3:hutB', cat: 'deco' },
  forgeHut: { name: 'บ้านช่างตีเหล็ก', ic: '🏯', w: 2, d: 2, cost: { lavastone: 12, coin: 1100 }, fix: 'k4:forgeA', cat: 'deco' }, /* 🌋 เกาะ 4 นครเตาหลอม (ผู้ออกแบบ 7 ธ.ค.) */
  brazierPlaza: { name: 'ลานกระถางไฟ', ic: '⚱️', w: 2, d: 2, cost: { ember: 10, brick: 4, coin: 1200 }, fix: 'k4:plaza', cat: 'deco' },
  lavaArch: { name: 'สะพานหินข้ามลาวา', ic: '🌁', w: 2, d: 2, cost: { lavastone: 10, brick: 6, coin: 1300 }, fix: 'k4:arch', cat: 'deco' },
  crystalGarden: { name: 'สวนคริสตัลไฟ', ic: '🔺', w: 2, d: 2, cost: { ember: 10, lavastone: 8, coin: 1500 }, fix: 'k4:garden', cat: 'deco' },
  obsSpire: { name: 'หอออบซิเดียน', ic: '🗻', w: 2, d: 2, cost: { lavastone: 16, rope: 6, coin: 1800 }, fix: 'k4:spire', cat: 'deco' },
  forgeHutB: { name: 'บ้านช่างหลังคาฟ้า', ic: '🏤', w: 2, d: 2, cost: { lavastone: 16, ember: 8, coin: 1700 }, fix: 'k4:forgeB', cat: 'deco' },
  windmill: { name: 'กังหันลม', ic: '🎡', w: 2, d: 2, cost: { plank: 8, brick: 6, rope: 4, coin: 600 }, lv: 7, cat: 'deco' },
  shed: { name: 'โรงงานและคลัง', ic: '🏭', w: 2, d: 2, cost: { coin: 160 }, lv: 3, cat: 'farm', max: 1, site: 1 }, /* 🏭 เก็บวัตถุดิบ + แปรรูป (ผู้ออกแบบ 6 ธ.ค. · แทนโต๊ะช่าง) */
  granary: { name: 'หม้อยักษ์', /* v0.54 ผู้ออกแบบ 8 ธ.ค.: ไม่ใช้น้อง · ต้ม 1 ชม. ป้อนน้องทำงานที่หิว (src/pot/logic.js) */ /* ผู้ออกแบบ 8 ธ.ค.: เดิมยุ้ง → ทำอาหาร + เก็บอาหาร */ ic: '🍲', w: 2, d: 2, cost: { coin: 160 }, lv: 2, cat: 'farm', max: 1, site: 1 }, /* 🏚️ คลัง + ทำอาหารน้องทันที (ผู้ออกแบบ 6 ธ.ค. · แทนโต๊ะครัว) */
  cold: { name: 'ห้องเย็น', ic: '❄️', w: 2, d: 2, cost: { coin: 500 }, lv: 1, cat: 'farm', max: 1, hide: 1 /* v0.67 เลิกใช้ (F.migCold) */ }, /* ❄️ เก็บปลา/เนื้อสัตว์ · หลังแรกฟรี (ผู้ออกแบบ 7 ธ.ค.) */
  cardbench: { name: 'โต๊ะทำการ์ด', ic: '🃏', w: 2, d: 2, cost: { coin: 800 }, lv: 1, cat: 'farm', max: 1, site: 1 }, /* 🃏 v0.52 ทำการ์ดจับน้อง (ผู้ออกแบบ 8 ธ.ค.) · อัปขั้น = การ์ดเงิน/ทอง · ภาพ src/art/cards.js cardBench */
  mill: { name: 'โรงผลิตไม้', ic: '🪵', w: 2, d: 2, cost: { coin: 500 }, lv: 1, cat: 'farm', max: 1, site: 1 }, /* 🪵 ส่งน้องตัดไม้ (ผู้ออกแบบ 7 ธ.ค. · src/job/logic.js) · สร้างได้ Lv 1 = 1 · Lv 10 = 2 · Lv 20 = 3 */
  furnace: { name: 'เตาหลอม', ic: '🔥', w: 2, d: 2, cost: { coin: 1500 }, lv: 5, cat: 'farm', max: 1, site: 1 }, /* 🔥 หลอมแร่จากเหมือง + อัปอีเต้อ (src/data/smelt.js · ผู้ออกแบบ 8 ธ.ค.) */
  pen: { name: 'คอกสัตว์', ic: '🐾', w: 3, d: 3, cost: { coin: 400 }, lv: 1, cat: 'farm', hide: 1 }, /* v0.50 เลิกใช้ (น้องเดินอิสระ) */ /* คอกแรกฟรีตอนเริ่มเกม */
  house: { name: 'บ้าน', ic: '🏡', w: 3, d: 3, fixed: 1, cat: 'farm' },
  sellbox: { name: 'กล่องขายของ', ic: '📦', w: 1, d: 1, fixed: 1, cat: 'farm' },
};
// สิ่งกีดขวางในพื้นที่ใหม่ · แตะเพื่อเคลียร์
// ของงอกใหม่เองในฟาร์ม: ทุก REGROW_SEC วินาทีงอก 1 ชิ้นในช่องว่าง (รวมตอนปิดเกม) · ค้างได้เรื่อยๆ จนเต็มช่องว่าง (ผู้ออกแบบ 6 ธ.ค.) · เว้นรอบตัวชาวสวน + หน้าประตู · ไม่มีก้อนใหญ่
export const REGROW_SEC = 1200, REGROW_MIX = [['weed', .5], ['rock', .3], ['tree', .2]];
// สัดส่วนสุ่มสิ่งกีดขวาง (แบบเดียวกันทุกแปลง)
export const DEBRIS_MIX = [['weed', .42], ['rock', .17], ['stump', .14], ['tree', .15], ['bigRock', .06], ['bigTree', .06]];
export const DEBRIS = {
  weed: { name: 'หญ้ารก', ic: '🌿', give: { fiber: 1 }, sec: .6, xp: 1 },
  rock: { name: 'ก้อนหิน', ic: '🪨', give: { stone: 2 }, sec: 1.2, xp: 1 },
  stump: { name: 'ตอไม้', ic: '🪵', give: { wood: 3 }, sec: 1.5, xp: 2 },
  tree: { name: 'ต้นไม้', ic: '🌳', give: { wood: 5 }, sec: 2.5, xp: 2 },
  bigRock: { name: 'หินก้อนใหญ่', ic: '🪨', give: { stone: 8 }, sec: 5, xp: 4 }, // ใหญ่ = ใช้เวลานาน ได้ของเยอะ
  bigTree: { name: 'ต้นไม้ใหญ่', ic: '🌲', give: { wood: 12 }, sec: 6, xp: 5 },
};
// 🍀 โชคจากการเคลียร์ฟาร์ม (ผู้ออกแบบ 6 ธ.ค.): หญ้า หิน ตอ ต้นไม้ มีโอกาสเจอ 🪙 / 💎 · coin = [โอกาส, ต่ำสุด, สูงสุด] · gem = โอกาสได้ 💎 1 (ทุกอย่าง 1% · ผู้ออกแบบ 6 ธ.ค.)
// ประมาณการ: งอกเอง ~72 ชิ้น/วัน → 💎 ~0.7/วัน (ไข่สุ่ม 10💎)
export const LUCK = { weed: { coin: [.12, 3, 8], gem: .01 }, rock: { coin: [.22, 8, 20], gem: .01 }, stump: { coin: [.22, 8, 20], gem: .01 }, tree: { coin: [.25, 10, 25], gem: .01 },
  bigRock: { coin: [.5, 25, 60], gem: .01 }, bigTree: { coin: [.5, 25, 60], gem: .01 }, woodtree: { coin: [.15, 5, 15], gem: .01 } };
export const xpNeed = lv => Math.round(20 * 1.6 ** (lv - 1));

// เควสสอนเล่น (ทีละข้อ · ผู้ออกแบบ 7 ธ.ค.: เควสมี id · go = ลูกศรชี้เป้า · auto = เคยทำแล้วตอนเควสมาถึง → ข้ามเงียบๆ)
// v0.60.2 ไล่เล่นผู้เล่นใหม่: 🏭 เปิด Lv 4 → ส่งน้องทำงานที่ 🪵 โรงไม้ก่อน · แปรรูปหลัง Lv 4 · v0.60.1 (ผู้ออกแบบ 8 ธ.ค.) เรียงใหม่ตามขั้นเล่นจริง · เควสใหม่แทรกในหมวดที่เหมาะได้ (ตามหา id ที่ยังไม่ทำตัวแรก)
// เควสอัปเดต: ระบบใหม่ต่อท้ายรายการ → ผู้เล่นเก่าที่ยังไม่เคยทำจะได้เควสสอน · ห้ามเปลี่ยน id
// go: { deb:[ชนิด] } สิ่งกีดขวางที่ใกล้สุด · { obj, empty, crop } ของในฟาร์ม · { nav } ปุ่มเมนู · { card } ของในร้าน (ต่อจาก nav build)
const n = (s, k) => (s.stat || {})[k] || 0; const grown = s => s.chunks.some(c => !BASE_CHUNKS.some(b => b[0] === c[0] && b[1] === c[1])); /* ขยายเกาะแล้ว */
export const QUESTS = [
  /* 🌱 ฟาร์มเบื้องต้น (Lv 1) */
  { id: 'weed', t: 'เคลียร์หญ้ารก 3 ก้อน', tip: 'แตะหญ้ารกที่ลูกศรชี้', ok: s => n(s, 'clear') >= 3, give: { coin: 20 }, go: { deb: ['weed'] } },
  { id: 'plant', t: 'ปลูกแครอทในแปลงผัก', tip: 'แตะแปลงผักว่าง แล้วเลือกเมล็ด', ok: s => n(s, 'plant') >= 1, give: { coin: 10 }, go: { obj: 'field', empty: 1 } },
  { id: 'harvest', t: 'เก็บแครอท', tip: 'รอผักโต แล้วแตะแปลงเพื่อเก็บ', ok: s => n(s, 'harvest') >= 1, give: { coin: 20 }, go: { obj: 'field', crop: 1 } },
  { id: 'sell', t: 'ขายของที่กล่องขายของ', tip: 'แตะกล่องขายของ → เลือกของ (เช่น หญ้าแห้งจากการถางหญ้า) · ผักขายไม่ได้', ok: s => n(s, 'sold') >= 1, give: { coin: 30 }, go: { obj: 'sellbox' } },
  { id: 'rock', t: 'ทุบหินหรือตอไม้ 5 ชิ้น', tip: 'แตะก้อนหินหรือตอไม้', ok: s => n(s, 'clearHard') >= 5, give: { coin: 50 }, go: { deb: ['rock', 'stump', 'bigRock'] } },
  { id: 'helper', t: '🧑‍🌾 ปลดล็อก: ชาวสวนทำงานเอง', tip: 'แตะรับรางวัล', ok: () => true, give: { coin: 30 }, wk: 1, auto: 1, skip: s => !!s.wk },
  /* ⛵ ผจญภัย + น้อง: จับตัวแรก → หม้อยักษ์ → ป้อน */
  { id: 'boat', t: '⛵ ผจญภัยครั้งแรก', tip: 'แตะ 🗺️ ผจญภัย', ok: s => !!s.boat, give: { gem: 20 }, go: { nav: 'adv' }, auto: 1 },
  { id: 'catch', t: '🃏 จับภูตป่าบนเกาะ 1 ตัว', tip: 'บนเกาะ สู้ภูตป่าที่เดินอยู่ ชนะแล้วใช้ 🃏 การ์ดจับ (เข้า 📖 สมุดการ์ด)', ok: s => n(s, 'caught') >= 1, give: { coin: 60 }, go: { nav: 'adv' }, auto: 1 }, /* v0.50 ต้องมีน้องนอกทีมไปประจำที่ผลิต */
  { id: 'cook', t: '🍲 ต้มหม้อยักษ์ให้น้อง', tip: 'Lv 2 · หม้อยังรก = แตะแล้วถางก่อน · แตะ 🍲 หม้อยักษ์ → ＋ เลือกผัก/อาหาร → ทำอาหาร · 1 ชม. น้องที่ทำงานแล้วหิวจะมากินเอง', ok: s => n(s, 'pot') >= 1 || n(s, 'cook') >= 1, give: { coin: 40 }, go: { obj: 'granary' }, auto: 1 },
  { id: 'feed', t: '⬆ อัปเลเวลน้อง 1 ครั้ง', tip: 'ชนะการต่อสู้ได้ ✨ Spirit of Luthonia (หารให้น้องที่ไปสู้) · ครบแล้วแตะ 🐾 สัตว์ → เลือกน้อง → ⬆ อัปเลเวล', ok: s => n(s, 'feed') >= 1 || n(s, 'lvup') >= 1, give: { coin: 40 }, go: { nav: 'pets' }, auto: 1 }, /* ✨ v0.73 เดิม = ป้อนอาหาร (id เดิม) */
  /* 🏡 ขยายฟาร์ม: โรงไม้ → ส่งน้องทำงาน · Lv 4 แปรรูปไม้แผ่น → 🃏 โต๊ะการ์ด (ต้องใช้ไม้แผ่น) */
  { id: 'plot', t: '🛒 ซื้อแปลงผักเพิ่ม 1 แปลง', tip: 'Lv 2 · แตะ 🛒 ร้าน → แปลงผัก → วาง', ok: s => n(s, 'built_plot') >= 1 || s.objs.filter(o => o.k === 'field' && !o.wild).length >= 2, give: { wood: 5 }, go: { nav: 'build', card: 'field' } },
  { id: 'mine', t: '⛏️ ส่งน้องขุดแร่', tip: 'ได้ 🪙 + แร่ · แตะปากถ้ำเหมืองมุมเกาะ → ส่งน้อง', ok: s => n(s, 'dig') >= 5 || !!((s.jobs || {}).mine || { pets: [] }).pets.length, give: { coin: 80 }, go: { land: 'mine' }, auto: 1 }, /* v0.76.5 ย้ายมาช่วง Lv 2 (เหมืองเปิด Lv 2) */
  { id: 'path', t: 'ทำทางเดินหิน 4 ช่อง', tip: 'แตะ 🛒 ร้าน → ทางเดินหิน', ok: s => n(s, 'built_path') >= 4, give: { coin: 40 }, go: { nav: 'build', card: 'path' } },
  { id: 'mill', t: '🪵 ถางโรงผลิตไม้', tip: 'แตะโรงผลิตไม้ที่รก (ลูกศรชี้) → ถาง · ส่งน้องตัดไม้ได้ไม้เรื่อยๆ', ok: s => s.objs.some(o => o.k === 'mill' && !o.wild), give: { coin: 60 }, go: { obj: 'mill', wild: 1 }, auto: 1 },
  { id: 'staff', t: '🐾 ส่งน้องไปทำงาน', tip: 'แตะ 🪵 โรงผลิตไม้ → แตะวงน้อง → เลือกน้องที่จับมา (น้องนอกทีม)', ok: s => Object.entries(s.jobs || {}).some(([k, j]) => !k.startsWith('field') && j.pets.length), give: { coin: 40 }, go: { obj: 'mill' }, auto: 1 }, /* v0.54 โรงครัวไม่ใช้น้องแล้ว */
  { id: 'fix', t: '🏘️ ซ่อมหมู่บ้านบนเกาะ 1 จุด', tip: 'แตะ 🗺️ ผจญภัย → เดินไปป้าย 🔨', ok: s => Object.values(s.isl || {}).some(k => (k.fix || []).length), give: { gem: 20 }, go: { nav: 'adv' }, auto: 1 },
  { id: 'lv3', t: 'ชาวสวนถึง Lv 3', tip: 'ทำงานในฟาร์มเพื่อเก็บ EXP', ok: s => s.lv >= 3, give: { coin: 100 } },
  { id: 'order', t: '📋 ส่งออเดอร์ 1 ใบ', tip: 'แตะ 📋 ออเดอร์', ok: s => n(s, 'order') >= 1, give: { gem: 10 }, go: { nav: 'ord' }, auto: 1 },
  /* 🏝️ v0.76.7 แยกเควสขยายเกาะเป็น 3 ขั้น (ผู้ออกแบบ 10 ธ.ค.) */
  { id: 'soilw', t: '🏜️ ถางโรงถมดิน', tip: 'Lv 3 · แตะโรงถมดินที่รก (ลูกศรชี้) → ถาง', ok: s => s.objs.some(o => o.k === 'soilworks' && !o.wild) || grown(s), give: { coin: 60 }, go: { obj: 'soilworks', wild: 1 }, auto: 1 },
  { id: 'sod', t: '🟩 อัดดินถม 2 ก้อน', tip: '🏜️ ดินได้จากการสู้บนเกาะ (เข้าคลังเอง) · โรงถมดิน → ส่งน้อง → ดิน 10 = ดินถม 1', ok: s => (s.inv.sod || 0) >= 2 || grown(s), give: { coin: 80 }, go: { obj: 'soilworks' }, auto: 1 },
  { id: 'expand', t: '↔️ ขยายเกาะ 1 แปลง', tip: '🛒 ร้าน → ↔️ ขยาย → เลือกแปลง (ใช้ 🟩 ดินถม)', ok: s => grown(s), give: { coin: 200 }, go: { nav: 'build' } },
  { id: 'lv4', t: 'ชาวสวนถึง Lv 4', tip: 'Lv 3 เปิด 🏭 แปรรูป · Lv 4 เปิด 🎣 ท่าน้ำ · ทำงานในฟาร์ม/ผจญภัยเพื่อเก็บ EXP', ok: s => s.lv >= 4, give: { coin: 100 }, auto: 1 },
  { id: 'egg', t: '🥚 เปิดไข่ได้น้องเพิ่ม', tip: 'น้องทุกตัวมีงานแล้ว · 🛒 ร้าน → ไข่ → 💎10 (ไข่หายาก) · น้องใหม่เข้าทีมก่อน เลือกไป 🏭 ได้เลย', ok: s => n(s, 'egg') >= 1 || (s.pets || []).length >= 4, give: { coin: 50 }, go: { nav: 'build', cat: 'egg', sel: '[data-e1="egg"]' }, auto: 1 },
  { id: 'proc', t: '🏭 แปรรูปวัตถุดิบ 1 ชิ้น', tip: 'Lv 3 · ถาง 🏭 โรงงานและคลัง → ใส่น้อง → เลือกสูตร (เช่น ไม้แผ่น)', ok: s => n(s, 'proc') >= 1, give: { coin: 50 }, go: { obj: 'shed' }, auto: 1 },
  { id: 'cardbench', t: '🃏 ถางโต๊ะทำการ์ด', tip: 'แตะโต๊ะทำการ์ดที่รก (ลูกศรชี้) → ถาง (ฟรี)', ok: s => s.objs.some(o => o.k === 'cardbench' && !o.wild), give: { coin: 100 }, go: { obj: 'cardbench', wild: 1 }, auto: 1 },
  /* 🏖️ ชายหาด */
  { id: 'beach', t: '🏖️ ไปดูท่าน้ำริมหาด', tip: 'แตะท่าน้ำริมเกาะ (ลูกศรชี้)', ok: s => n(s, 'beach') >= 1, give: { coin: 30 }, go: { land: 'pier' }, auto: 1 },
  { id: 'pierfix', t: '🔨 ซ่อมท่าน้ำริมหาด', tip: 'แตะท่าน้ำริมเกาะ → 🔨 ซ่อม', ok: s => ((s.beach || {}).fix || []).includes('pier'), give: { coin: 50 }, go: { land: 'pier' }, auto: 1 },
  { id: 'fish', t: '🎣 ส่งน้องตกปลา', tip: 'แตะท่าน้ำริมเกาะ → 🎣 ส่งน้อง', ok: s => n(s, 'fish') >= 1 || !!((s.jobs || {}).fish || { pets: [] }).pets.length, give: { coin: 40 }, go: { land: 'pier' }, auto: 1 },
  { id: 'millup', t: '⬆ อัปโรงไม้เป็นขั้น 2', tip: 'แตะโรงผลิตไม้ → ⬆ ขั้น → อัป (🪵60 🪨30 🪙600) · ผลิตเร็วขึ้น ×1.25', ok: s => Object.entries(s.jobs || {}).some(([k, j]) => k.startsWith('mill:') && (j.lv || 0) >= 1), give: { gem: 20 }, go: { obj: 'mill' }, auto: 1 }, /* v0.76.9 ผู้ออกแบบ 10 ธ.ค.: ที่ใช้เงินช่วง Lv 5 (ถางฟรีแล้ว) */
  { id: 'hutfix', t: '🛖 ซ่อมกระท่อมชาวประมง', tip: 'แตะกระท่อมริมหาด → 🔨 ซ่อม', ok: s => ((s.beach || {}).fix || []).includes('hut'), give: { gem: 10 }, go: { land: 'hut' }, auto: 1 },
  { id: 'fishcook', t: '🍣 ทำอาหารจากปลา', tip: 'แตะ 🏡 บ้าน → ✏️ จัดบ้าน วาง 🍳 ชุดครัว (มีให้แล้ว) → แตะครัว → ปลาย่าง', ok: s => n(s, 'fcook') >= 1, give: { coin: 60 }, go: { obj: 'house' }, auto: 1 },
  { id: 'book5', t: '📖 ตกปลาให้ได้ 5 ชนิด', tip: 'ส่งน้องธาตุน้ำตกปลา · อัปท่าน้ำ = ปลาดีขึ้น', ok: s => Object.keys((s.beach || {}).book || {}).filter(k => !['f_boot', 'f_bottle'].includes(k)).length >= 5, give: { gem: 20 }, go: { land: 'pier' }, auto: 1 },
  /* ⛏️ เหมืองแร่ (Lv 5) */
  { id: 'mine5', t: '⛏️ เก็บของจากเหมือง 20 ชิ้น', tip: 'แตะปากถ้ำเหมือง → เก็บ', ok: s => ((s.mine || {}).best || 0) >= 5 || n(s, 'job_mine') >= 20, give: { gem: 10 }, go: { land: 'mine' }, auto: 1 },
  { id: 'furnace', t: '🔥 ถางเตาหลอม', tip: 'Lv 5 · แตะเตาหลอมที่รก (ลูกศรชี้) → ถาง', ok: s => n(s, 'built_furnace') >= 1 || s.objs.some(o => o.k === 'furnace' && !o.wild), give: { coin: 200 }, go: { obj: 'furnace', wild: 1 }, auto: 1 },
  { id: 'smelt', t: '🧱 หลอมแท่งทองแดง 1 แท่ง', tip: 'แตะ 🔥 เตาหลอม → แร่ทองแดง 3 + ถ่านหิน 1', ok: s => n(s, 'smelt') >= 1, give: { coin: 150 }, go: { obj: 'furnace' }, auto: 1 },
  { id: 'pick1', t: '⛏️ อัปเหมือง 1 ขั้น', tip: 'แตะปากถ้ำเหมือง → อัป (ใช้แท่งทองแดง/เหล็ก)', ok: s => ((s.mine || {}).pick || 0) >= 1 || (((s.jobs || {}).mine || {}).lv || 0) >= 2, give: { gem: 10 }, go: { land: 'mine' }, auto: 1 },
  /* 💎 อัญมณี (Lv 5) */
  { id: 'gembench', t: '💎 ถางโต๊ะเจียระไน', tip: 'Lv 5 · แตะโต๊ะเจียระไนที่รก (ลูกศรชี้) → ถาง', ok: s => n(s, 'built_gembench') >= 1 || s.objs.some(o => o.k === 'gembench' && !o.wild), give: { coin: 300 }, go: { obj: 'gembench', wild: 1 }, auto: 1 },
  { id: 'gemcut', t: '💮 เจียระไนพลอย 1 ชิ้น', tip: 'แตะ 💎 โต๊ะเจียระไน → พลอยดิบ 2 ก้อน (เกรดเดียวกัน)', ok: s => n(s, 'gemcut') >= 1, give: { coin: 200 }, go: { obj: 'gembench' }, auto: 1 },
  { id: 'equip', t: '💍 ใส่เครื่องประดับให้น้อง', tip: 'ถาง 💍 โต๊ะช่างเครื่องประดับ (ลูกศรชี้) → ทำแหวน → 🐾 น้อง → แตะช่องเครื่องประดับ', ok: s => n(s, 'equip') >= 1, give: { gem: 10 }, go: { nav: 'pets' }, auto: 1 }
];
export const QUEST_OLD = ['weed', 'plant', 'harvest', 'sell', 'plot', 'rock', 'path', 'lv3', 'expand']; /* ลำดับเดิม (s.q เป็นเลข) → ย้ายเซฟ */
export const LOOK = {
  skin: [0xf7d4b2, 0xe8b48e, 0xc08a62, 0x8a5a3c],
  hair: [0x6e3c22, 0x2a1a14, 0xd8a860, 0xb04a2a],
  outfit: [0x4f80cc, 0x5aa04a, 0xc0503a, 0x8a5ab0, 0xe0a030, 0x4a4a5a],
};
export const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.floor(n).toLocaleString('en-US');
