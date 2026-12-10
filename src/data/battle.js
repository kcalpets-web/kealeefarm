import { SPECIES } from './pets.js';
// KEALEE FARM · ข้อมูลต่อสู้ (ผู้ออกแบบ 4–5 ธ.ค.): พาสัตว์ไป 3 ตัว · สู้ 1 ต่อ 1 เปลี่ยนตัวได้ (🎒 กระเป๋า) · ไม่มีฟื้นเลือด · สกิล 4 (Lv 1/5/10/15) · ธาตุแพ้ทาง ×1.5 · HP เต็มเองหลังจบ
// ชนะตัวคุมพื้นที่ = ผ่านพื้นที่ (ได้ 📜 แบบแปลนชื่อเดียวกับพื้นที่ + เปิดพื้นที่ถัดไป) · สัตว์ป่าสู้ได้ ได้ EXP + ของ
// ธาตุ: ไฟ > ใบไม้ > น้ำ > ไฟ · ดิน > สายฟ้า > ลม > ดิน
export const BEATS = { fire: 'leaf', leaf: 'water', water: 'fire', earth: 'bolt', bolt: 'wind', wind: 'earth' };
export const elemMul = (a, d) => BEATS[a] === d ? 1.5 : BEATS[d] === a ? .67 : 1;
export const RAR_MUL = { B: 1, R: 1.15, E: 1.3, L: 1.5 };
// ค่าพลัง Lv 1 ของแต่ละสายพันธุ์ (index = SPECIES) · โตตามเลเวล: ดู LV_GROW
const EL_STATS = {
  leaf: { hp: 62, atk: 12, def: 11, spd: 9 },  // ใบไม้ · อึด
  fire: { hp: 52, atk: 15, def: 9, spd: 11 },  // ไฟ · ตีแรง
  water: { hp: 56, atk: 13, def: 10, spd: 10 }, // น้ำ · สมดุล
  earth: { hp: 68, atk: 12, def: 13, spd: 7 },  // ดิน · ถึก
  wind: { hp: 50, atk: 13, def: 9, spd: 14 },  // ลม · เร็ว
  bolt: { hp: 50, atk: 15, def: 8, spd: 13 },  // สายฟ้า · แรง+เร็ว
};
// 60 ตัว: ค่าพื้นฐานตามธาตุ × ลักษณะเฉพาะตัว (วนตามลำดับ · 0–5 = ค่าเดิมของน้อง 6 ตัวแรก) · ผลรวมพลังใกล้เคียงกันทุกตัว
const TILT = [{}, { hp: 1.08, atk: .95 }, { atk: 1.08, def: .94 }, { spd: 1.12, hp: .94 }, { def: 1.1, spd: .9 }, { atk: 1.05, spd: 1.05, hp: .92 }];
export const PET_STATS = SPECIES.map((q, i) => { const b = EL_STATS[q.el], t = i < 6 ? {} : TILT[i % TILT.length]; return { hp: Math.round(b.hp * (t.hp || 1)), atk: +(b.atk * (t.atk || 1)).toFixed(1), def: +(b.def * (t.def || 1)).toFixed(1), spd: +(b.spd * (t.spd || 1)).toFixed(1) } });
// เลเวล (ผู้ออกแบบ 4 ธ.ค. แก้สมดุล): HP/โจมตี +12%/Lv · ป้องกัน +2%/Lv (ดาเมจต่อทีโตตามเลเวล สู้ไม่ยืด) · ความเร็ว +5%/Lv
// mul (ระดับ/ดาว/ตัวคุม) คูณ HP กับโจมตีเท่านั้น ไม่คูณป้องกัน (เดิมคูณ 3 ค่าแล้วทบกันเกิน) · ใช้สูตรเดียวกันทั้งน้องและศัตรู
export const LV_GROW = { hp: .12, atk: .12, def: .02, spd: .05 };
export const statAt = (b, lv, mul = 1) => ({ hp: Math.round(b.hp * (1 + LV_GROW.hp * (lv - 1)) * mul), atk: b.atk * (1 + LV_GROW.atk * (lv - 1)) * mul, def: b.def * (1 + LV_GROW.def * (lv - 1)), spd: b.spd * (1 + LV_GROW.spd * (lv - 1)) });
// ⚔️ v0.60 ต่อสู้เรียลไทม์ (ผู้ออกแบบ 8 ธ.ค.): สองฝั่งตีต่อเนื่อง · ช่วงตีตามความเร็วพื้นฐาน (gapOf) · ตีปกติ HIT_POW
// แถบล่าง 10 ช่อง (GAUGE) นับการตีของน้องในสนาม · ครบ need = ใช้สกิลได้ (กด / ออโต้) แล้วนับใหม่ · น้องละ 1 ท่า (ตำนาน 2 ท่า)
// ท่าเบา s 3 ครั้ง · ท่ากลาง m 5 ครั้ง · ท่าแรง h 8 ครั้ง · 🛡️ โล่ ตีครบ SHIELD_NEED ครั้ง → กดใช้ → กันสกิลศัตรูครั้งถัดไป 100% แล้วนับใหม่
// เปลี่ยนตัวได้ตลอด (คูลดาวน์ SWAP_CD วิ) · แต่ละตัวเก็บแถบของตัวเอง · ศัตรูมีแถบสกิลของตัวเอง (ครบ = ใช้เอง)
export const HP_MUL = 2.5; /* เลือดในสนามคูณเท่ากันทั้งสองฝั่ง (สู้นานขึ้น ~ครึ่งนาที–นาที) */
export const GAUGE = 10, HIT_POW = 40, SHIELD_NEED = 4, SWAP_CD = 3;
export const SK_TIER = { s: { need: 3, pow: 60 }, m: { need: 5, pow: 110 }, h: { need: 8, pow: 190 } };
export const gapOf = spd => Math.max(1, Math.min(2, 1.5 * Math.sqrt(10 / spd))); /* วินาทีต่อการตี 1 ครั้ง (ความเร็วพื้นฐาน Lv 1) */
export const SK_NAME = {
  leaf: { s: ['ใบมีดคม', '🍃'], m: ['ระเบิดเมล็ด', '🌰'], h: ['พายุใบไม้', '🌿'] },
  fire: { s: ['กัดไฟ', '🔥'], m: ['ลูกไฟ', '☄️'], h: ['พายุเพลิง', '🌋'] },
  water: { s: ['ฟองน้ำ', '🫧'], m: ['ปืนฉีดน้ำ', '💦'], h: ['คลื่นยักษ์', '🌊'] },
  earth: { s: ['พุ่งชน', '💥'], m: ['หินกระแทก', '🪨'], h: ['แผ่นดินไหว', '⛰️'] },
  wind: { s: ['ปีกตบ', '🪶'], m: ['ใบมีดลม', '🌀'], h: ['ทอร์นาโด', '🌪️'] },
  bolt: { s: ['ประจุไฟฟ้า', '⚡'], m: ['สายฟ้าฟาด', '🌩️'], h: ['ฟ้าผ่ากระจาย', '✨'] },
};
export const skillOf = (el, t) => { const N = (SK_NAME[el] || SK_NAME.earth)[t]; return { t, n: N[0], ic: N[1], ...SK_TIER[t] } };
/* ท่าของแต่ละสายพันธุ์: ทั่วไป = เบา/กลาง สลับกัน · หายาก = กลาง · มหากาพย์ = แรง · ตำนาน = กลาง + แรง */
export const petSkills = sp => { const q = SPECIES[sp]; return (q.rar === 'L' ? ['m', 'h'] : q.rar === 'E' ? ['h'] : q.rar === 'R' ? ['m'] : [sp % 2 ? 's' : 'm']).map(t => skillOf(q.el, t)) };
/* ศัตรู: ธรรมดา = ท่ากลาง · ตัวคุม/บอส = ท่าแรง */
export const foeSkills = (el, big) => [skillOf(el, big ? 'h' : 'm')];
// ศัตรู: ค่าพลัง Lv 1 · skills = สกิลที่ใช้ (index ใน SKILLS ของธาตุ) · drop = ของเข้ากระเป๋าผจญภัย
export const FOES = {
  shroom: { name: 'เห็ดหัวร้อน', ic: '🍄', el: 'leaf', st: { hp: 42, atk: 11, def: 9, spd: 8 }, skills: [0, 1], drop: { fiber: 2 }, coin: 6 },
  stump: { name: 'ตอหนาม', ic: '🪵', el: 'earth', st: { hp: 54, atk: 11, def: 11, spd: 6 }, skills: [0, 1], drop: { wood: 3 }, coin: 8 },
  frog: { name: 'กบบวม', ic: '🐸', el: 'water', st: { hp: 46, atk: 12, def: 9, spd: 9 }, skills: [0, 1], drop: { reed: 2 }, coin: 10 }, /* อาณาจักร 2 ริมน้ำ (ผู้ออกแบบ 4 ธ.ค.) */
  crab: { name: 'ปูหนีบค้อน', ic: '🦀', el: 'earth', st: { hp: 56, atk: 12, def: 12, spd: 6 }, skills: [0, 1], drop: { clay: 2 }, coin: 12 },
  owl: { name: 'นกฮูกตาโต', ic: '🦉', el: 'wind', st: { hp: 48, atk: 12, def: 9, spd: 10 }, skills: [0, 1], drop: { mushroom: 2 }, coin: 14 }, /* อาณาจักร 3 ป่าลึก (ผู้ออกแบบ 5 ธ.ค.) */
  beetle: { name: 'ด้วงเขาใบไม้', ic: '🪲', el: 'leaf', st: { hp: 56, atk: 12, def: 12, spd: 6 }, skills: [0, 1], drop: { hardwood: 2 }, coin: 16 },
  stag: { name: 'เจ้าป่ากวางเขาเรือง', ic: '🦌', el: 'leaf', st: { hp: 78, atk: 13, def: 13, spd: 8 }, skills: [0, 1, 2, 3], drop: { hardwood: 10, mushroom: 8 }, coin: 300, boss: 1 },
  salamander: { name: 'ซาลาแมนเดอร์ไฟ', ic: '🦎', el: 'fire', st: { hp: 50, atk: 13, def: 10, spd: 10 }, skills: [0, 1], drop: { ember: 2 }, coin: 18 }, /* อาณาจักร 4 ภูเขาไฟมังกร (ผู้ออกแบบ 7 ธ.ค.) */
  golem: { name: 'โกเลมหินลาวา', ic: '🧌', el: 'earth', st: { hp: 60, atk: 12, def: 13, spd: 5 }, skills: [0, 1], drop: { lavastone: 2 }, coin: 18 },
  /* ⛏️ เหมือง (ผู้ออกแบบ 8 ธ.ค.) · ของตกเป็นแร่ (main.js mineBattleEnd) */
  caveBat: { name: 'ค้างคาวถ้ำ', ic: '🦇', el: 'wind', st: { hp: 40, atk: 12, def: 8, spd: 13 }, skills: [0, 1], drop: {}, coin: 10 },
  mole: { name: 'ตุ่นนักขุด', ic: '🐹', el: 'earth', st: { hp: 52, atk: 11, def: 12, spd: 7 }, skills: [0, 1], drop: {}, coin: 12 },
  cgolem: { name: 'โกเลมคริสตัล', ic: '💎', el: 'earth', st: { hp: 64, atk: 13, def: 14, spd: 5 }, skills: [0, 1], drop: {}, coin: 16 },
  ashbat: { name: 'ค้างคาวเถ้า', ic: '🦇', el: 'wind', st: { hp: 46, atk: 13, def: 9, spd: 12 }, skills: [0, 1], drop: { ember: 1, lavastone: 1 }, coin: 18 },
  flameDragon: { name: 'มังกรไฟเฒ่า', ic: '🐉', el: 'fire', st: { hp: 82, atk: 14, def: 13, spd: 9 }, skills: [0, 1, 2, 3], drop: { lavastone: 12, ember: 10 }, coin: 400, boss: 1 },
  kingTurtle: { name: 'ราชาเต่าบึง', ic: '🐢', el: 'water', st: { hp: 76, atk: 13, def: 13, spd: 7 }, skills: [0, 1, 2, 3], drop: { clay: 10, reed: 8 }, coin: 200, boss: 1 },
  kingStump: { name: 'ราชาตอไม้', ic: '👑', el: 'earth', st: { hp: 70, atk: 13, def: 12, spd: 8 }, skills: [0, 1, 2, 3], drop: { wood: 10, stone: 6 }, coin: 120, boss: 1 },
};
// ตัวคุม (ในด่าน) ค่าเริ่มต้น HP ×1.8 พลัง ×1.1 · ตัวใหญ่ · แต่ละด่านตั้งเองได้ใน src/data/stages.js
export const FOE_MUL = { hp: 1.1, atk: 1.05 }; // ศัตรูอ่อนกว่าสัตว์เลขเดียวกันเล็กน้อย (ปรับ 4 ธ.ค. ให้เลเวลที่ต้องใช้ผ่านด่านเท่าเดิมหลังแก้สูตร · ดู tools/sim-stages.mjs)
export const GUARD_MUL = { hp: 1.8, pow: 1.1 };
export const expFor = lv => 6 + lv * 4; // EXP ต่อศัตรู 1 ตัว (ทุกตัวในทีมได้เต็ม)
export const FLEE = .75; /* เหลือไว้ (ต่อสู้เรียลไทม์หนีได้เสมอ) */ // โอกาสหนีสำเร็จ (ตัวคุมพื้นที่หนีได้เสมอ)
