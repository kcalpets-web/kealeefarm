// KEALEE FARM · 💎 เหมืองขั้น 4: โต๊ะช่างอัญมณี + พลอยเจียระไน + เครื่องประดับน้อง 3 ช่อง + ของแต่งฟาร์ม 4 ชิ้น (ผู้ออกแบบ 7 ธ.ค.)
// พลอยดิบ (ควอตซ์ อเมทิสต์ ทับทิม ผลึกมังกร · มีเกรด) → เจียระไน (เกรดเดิม) → เครื่องประดับ (เกรดเดิม) · ทำที่ 💎 โต๊ะช่าง (คิวเวลาจริงแบบ 🏭)
// สูตรของที่นี่ใช้ของ "ตรงเกรด" (R.exact) ไม่รวมเกรดแบบสูตรปลา/แร่อื่น · ภาพ src/art/gem.js (tools/art/gem.html)
import { ITEMS, MAT_VAL, QUAL, qKey, BUILD } from './farm.js';
import { RECIPES, STATION } from './craft.js';
import { ORE_VAL } from './mine.js';
import './smelt.js'; /* แท่งแร่ */

export const GEM = { lv: 5 }; /* v0.70 ผู้ออกแบบ 10 ธ.ค.: Lv 5 (เดิม 7) */
export const GEMS = ['quartz', 'amethyst', 'ruby', 'dragon'];
/* 💎 พลอยเจียระไน: in = พลอยดิบ 2 (เกรดเดียวกัน) → 1 · sec ต่อชิ้น */
export const CUT = {
  quartz: { name: 'ควอตซ์เจียระไน', ic: '💮', sec: 60 },
  amethyst: { name: 'อเมทิสต์เจียระไน', ic: '🟪', sec: 120 },
  ruby: { name: 'ทับทิมเจียระไน', ic: '🟥', sec: 240 },
  dragon: { name: 'ผลึกมังกรเจียระไน', ic: '⚜️', sec: 480 },
};
export const GEM_NAME = { quartz: 'ควอตซ์', amethyst: 'อเมทิสต์', ruby: 'ทับทิม', dragon: 'ผลึกมังกร' };
/* 💍📿🔗 ช่องเครื่องประดับ: lv = เลเวลน้องที่เปิดช่อง · bar = แท่งที่ใช้ (2 แท่ง + พลอยเจียระไน 1) · mul = ตัวคูณโบนัส */
/* 💍 v0.68.1 (ผู้ออกแบบ 9 ธ.ค.): เครื่องประดับปลดทีละชิ้นตามเลเวลผู้เล่น · แหวน Lv 7–10 · สร้อย 11–14 · กำไล 15–18 (ควอตซ์ → อเมทิสต์ → ทับทิม → ผลึกมังกร) */
export const JEWEL_LV = (sl, g) => GEM.lv + Object.keys(SLOTS).indexOf(sl) * 4 + GEMS.indexOf(g);
export const SLOTS = {
  ring: { name: 'แหวน', ic: '💍', lv: 1, bar: 'bar_ag', n: 2, sec: 300, mul: 1 },
  neck: { name: 'สร้อย', ic: '📿', lv: 10, bar: 'bar_au', n: 2, sec: 600, mul: 1.5 },
  brace: { name: 'กำไล', ic: '🔗', lv: 20, bar: 'bar_mi', n: 2, sec: 900, mul: 2 },
};
/* โบนัสพลังต่อพลอย (ช่องแหวน เกรดปกติ) · × ช่อง × เกรด (1 + .3 × เกรด) */
export const BONUS = { quartz: { hp: .06 }, amethyst: { def: .06 }, ruby: { atk: .06 }, dragon: { hp: .03, atk: .03, def: .03, spd: .03 } };
export const STAT_IC = { hp: '❤️', atk: '⚔️', def: '🛡️', spd: '💨' };
export const gradeMul = q => 1 + .3 * (q || 0);

export const cutKey = (g, q) => qKey('cg_' + g, q);
export const jKey = (slot, g, q) => qKey(`j_${slot}_${g}`, q);
STATION.gem = 'gembench'; STATION.jewel = 'jewelbench'; /* v0.68 แยกโต๊ะ: 💎 เจียระไน · 💍 เครื่องประดับ */
for (const g of GEMS) for (let q = 0; q < QUAL.length; q++) {
  const c = CUT[g], ck = cutKey(g, q); ITEMS[ck] = { name: c.name, ic: c.ic, cut: 1, gem: g, q }; MAT_VAL[ck] = Math.round(ORE_VAL[g] * 2.5 * (1 + .4 * q));
  RECIPES[ck] = { cat: 'gem', exact: 1, in: { [qKey(g, q)]: 2 }, out: { [ck]: 1 }, sec: c.sec };
  for (const [sl, S] of Object.entries(SLOTS)) { const jk = jKey(sl, g, q); ITEMS[jk] = { name: S.name + GEM_NAME[g], ic: S.ic, jewel: 1, slot: sl, gem: g, q }; MAT_VAL[jk] = Math.round(MAT_VAL[ck] + 2 * { bar_ag: 85, bar_au: 170, bar_mi: 330 }[S.bar] * 1.2);
    RECIPES[jk] = { cat: 'jewel', exact: 1, in: { [ck]: 1, [S.bar]: S.n }, out: { [jk]: 1 }, sec: S.sec, lv: JEWEL_LV(sl, g) } }
}
/* โบนัสของชิ้นเดียว { hp, atk, def, spd } (สัดส่วน) */
export function jewelBonus(k) { const it = ITEMS[k]; if (!it || !it.jewel) return {}; const m = SLOTS[it.slot].mul * gradeMul(it.q), o = {}; for (const [s, v] of Object.entries(BONUS[it.gem])) o[s] = v * m; return o }
/* โบนัสรวมของน้อง (p.eq = { ring, neck, brace }) · ช่องที่ยังไม่เปิดตามเลเวลไม่นับ */
export function petBonus(p) { const o = { hp: 0, atk: 0, def: 0, spd: 0 }; for (const [sl, k] of Object.entries((p && p.eq) || {})) { if (!k || !SLOTS[sl] || (p.lv || 1) < SLOTS[sl].lv) continue; for (const [s, v] of Object.entries(jewelBonus(k))) o[s] += v } return o }

/* 🏗️ โต๊ะช่างอัญมณี + ของแต่งฟาร์ม 4 ชิ้น (ภาพ BUILD_PARTS ใน src/art/models.js) */
Object.assign(BUILD, {
  gembench: { name: 'โต๊ะเจียระไน', ic: '💎', w: 2, d: 2, cost: { coin: 2500 }, lv: GEM.lv, cat: 'farm', max: 1, site: 1 },
  jewelbench: { name: 'โต๊ะช่างเครื่องประดับ', ic: '💍', w: 2, d: 2, cost: { coin: 2500 }, lv: GEM.lv, cat: 'farm', max: 1, site: 1 }, /* v0.68 (ผู้ออกแบบ 9 ธ.ค.) */
  gemLamp: { name: 'โคมควอตซ์', ic: '💮', w: 1, d: 1, cost: { cg_quartz: 3, bar_fe: 4, coin: 1500 }, lv: 7, cat: 'deco' },
  gemFount: { name: 'น้ำพุอเมทิสต์', ic: '🟪', w: 1, d: 1, cost: { cg_amethyst: 4, bar_ag: 4, coin: 3000 }, lv: 8, cat: 'deco' },
  rubyCat: { name: 'รูปปั้นแมวทับทิม', ic: '🟥', w: 1, d: 1, cost: { cg_ruby: 4, bar_au: 3, coin: 6000 }, lv: 9, cat: 'deco' },
  dragonGate: { name: 'ซุ้มผลึกมังกร', ic: '⚜️', w: 1, d: 1, cost: { cg_dragon: 5, bar_mi: 3, coin: 12000 }, lv: 10, cat: 'deco' },
});
