// KEALEE FARM · 🐾 งานน้อง (ผู้ออกแบบ 7 ธ.ค. · docs/NEXT.md ข้อ 4–6): ส่งน้องไปทำงาน → ผลิตของตามเวลาจริง → ผู้เล่นแตะเก็บ
// ทุกงานใช้ระบบเดียวกัน: ขั้น (lv) = จำนวนน้อง + เพดานเก็บ · เต็ม = หยุดผลิต · ความเร็ว = ธาตุเหมาะ × (1 + 2%/Lv น้อง)
// mill = 🪵 โรงผลิตไม้ (สิ่งก่อสร้างในฟาร์ม · สร้างได้ตามเลเวล) · mine = ⛏️ เหมือง (ระดับ = ช่วงแร่) · fish = 🎣 ท่าน้ำ (ระดับ = เบ็ดเดิม)
export const JOB = {
  mill: { name: 'โรงผลิตไม้', ic: '🪵', verb: 'ตัดไม้', sec: 120, suit: { leaf: 1.5, earth: 1.2 },
    lvs: [{ pets: 1, cap: 50 }, { pets: 2, cap: 150, up: { wood: 60, stone: 30, coin: 600 } }, { pets: 3, cap: 400, up: { wood: 150, stone: 80, coin: 2500 } }] },
  mine: { name: 'เหมืองแร่', ic: '⛏️', verb: 'ขุดแร่', sec: 180, suit: { earth: 1.5, fire: 1.2 },
    lvs: [{ pets: 1, cap: 60 }, { pets: 2, cap: 120, up: { stone: 120, coal: 20, coin: 1000 } }, { pets: 2, cap: 200, up: { bar_cu: 8, bar_fe: 6, coin: 3000 } },
      { pets: 3, cap: 300, up: { bar_fe: 12, bar_ag: 8, coin: 8000 } }, { pets: 3, cap: 400, up: { bar_ag: 12, bar_au: 8, coin: 20000 } }] },
  fish: { name: 'ท่าน้ำ', ic: '🎣', verb: 'ตกปลา', sec: 240, suit: { water: 1.5, wind: 1.2 },
    lvs: [{ pets: 1, cap: 30 }, { pets: 2, cap: 60 }, { pets: 2, cap: 100 }, { pets: 3, cap: 150 }, { pets: 3, cap: 200 }] }, /* ค่าอัป = RODS[lv].up (src/data/beach.js) */
};
export const PET_LV_BONUS = .02;
/* ⛏️ เหมือง: ต่อชิ้น หิน 40% (ถ่านหิน 10%) · แร่ 60% (ช่วงของระดับ 70% · ช่วงต่ำกว่า 30%) · 💎/💠 โอกาสแยก (ไม่กินเพดาน) */
export const MINE_JOB = { stone: .4, coal: .1, cur: .7, gem: lv => .006 + lv * .002, spirit: lv => lv ? .003 + lv * .0015 : 0 };
/* 🔢 สร้างโรงผลิตไม้ได้ตามเลเวลผู้เล่น */
export const MILL_MAX = [[1, 1], [10, 2], [20, 3]];
