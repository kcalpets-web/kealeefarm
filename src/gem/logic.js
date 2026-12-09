// KEALEE FARM · 💎 ตรรกะอัญมณี (ไม่มีภาพ): เจียระไน/ทำเครื่องประดับ = คิวใน src/craft/logic.js (cat gem/jewel · สถานี 'gembench' · ตรงเกรด)
// ที่นี่: ใส่/ถอดเครื่องประดับน้อง p.eq = { ring, neck, brace } (เปิดช่องตามเลเวลน้อง 1/10/20 · ย้ายได้ฟรี · ถอด = คืนคลัง)
import { GEM, GEMS, CUT, SLOTS, BONUS, STAT_IC, GEM_NAME, cutKey, jKey, jewelBonus, petBonus, gradeMul } from '../data/gem.js';
import { ITEMS, QUAL, qKey } from '../data/farm.js';
export { JEWEL_LV } from '../data/gem.js';
export { GEM, GEMS, CUT, SLOTS, BONUS, STAT_IC, GEM_NAME, cutKey, jKey, jewelBonus, petBonus, gradeMul };

export const isOpen = s => (s.lv || 1) >= GEM.lv;
export const slotOpen = (p, sl) => !!SLOTS[sl] && (p.lv || 1) >= SLOTS[sl].lv;
export const isJewel = k => !!(ITEMS[k] || {}).jewel;
/* เครื่องประดับในคลังของช่องนี้ (เกรดสูงก่อน) */
export const jewelsFor = (s, sl) => Object.keys(s.inv || {}).filter(k => (s.inv[k] || 0) > 0 && (ITEMS[k] || {}).jewel && ITEMS[k].slot === sl).sort((a, b) => (ITEMS[b].q || 0) - (ITEMS[a].q || 0) || GEMS.indexOf(ITEMS[b].gem) - GEMS.indexOf(ITEMS[a].gem));
/* จำนวนพลอยดิบ / เจียระไน ตามเกรด (ตรงเกรด) */
export const rawN = (s, g, q) => s.inv[qKey(g, q)] || 0;
export const cutN = (s, g, q) => s.inv[cutKey(g, q)] || 0;
/* ใส่: ของในช่องเดิมคืนคลัง · คืน true/false */
export function equip(s, id, sl, k) {
  const p = (s.pets || []).find(q => q.id === id), it = ITEMS[k]; if (!p || !it || !it.jewel || it.slot !== sl || !slotOpen(p, sl) || !((s.inv[k] || 0) > 0)) return false;
  p.eq = p.eq || {}; if (p.eq[sl]) s.inv[p.eq[sl]] = (s.inv[p.eq[sl]] || 0) + 1; s.inv[k] -= 1; p.eq[sl] = k; s.stat = s.stat || {}; s.stat.equip = (s.stat.equip || 0) + 1; return true;
}
export function unequip(s, id, sl) { const p = (s.pets || []).find(q => q.id === id); if (!p || !p.eq || !p.eq[sl]) return false; const k = p.eq[sl]; s.inv[k] = (s.inv[k] || 0) + 1; delete p.eq[sl]; return true }
/* ข้อความโบนัส เช่น "❤️+9%" */
export const bonusTxt = b => Object.entries(b).filter(([, v]) => v).map(([s, v]) => `${STAT_IC[s]}+${Math.round(v * 1000) / 10}%`).join(' ');
/* นับเครื่องประดับที่ใส่อยู่ทั้งหมด (เควส/ความสำเร็จ) */
export const worn = s => (s.pets || []).reduce((a, p) => a + Object.values(p.eq || {}).filter(Boolean).length, 0);

/* 💍 v0.68 แยกโต๊ะ (ผู้ออกแบบ 9 ธ.ค.): มีโต๊ะเจียระไนแล้ว → ได้ 💍 โต๊ะช่างเครื่องประดับฟรี 1 หลัง (คลังร้าน s.store) · คิวเครื่องประดับค้างที่โต๊ะเจียระไน = คืนของ · คืน true ถ้าเปลี่ยน */
export function migJewel(s, RECIPES) { if (s.jwlv) return false; s.jwlv = 1; const gb = (s.objs || []).filter(o => o.k === 'gembench'); let ch = false;
  for (const o of gb) { const keep = []; for (const j of o.q || []) { const R = RECIPES[j.r]; if (R && R.cat === 'jewel') { for (const [k, v] of Object.entries(j.paid || R.in)) s.inv[k] = (s.inv[k] || 0) + v; ch = true } else keep.push(j) } o.q = keep }
  if ((gb.length || (s.store || {}).gembench) && !(s.objs || []).some(o => o.k === 'jewelbench') && !(s.store || {}).jewelbench) { s.store = s.store || {}; s.store.jewelbench = 1; ch = true }
  return ch }
