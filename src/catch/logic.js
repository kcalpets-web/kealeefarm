// KEALEE FARM · 🪤 ตรรกะจับภูตป่า (ไม่มีภาพ · ตัวเลข src/data/catch.js)
// ชนะแล้ว → targets (ภูตป่าที่ล้ม ไม่ใช่ตัวคุม/บอส) → tryCatch (ใช้กรง 1 · ครั้งแรกสำเร็จแน่) → gain (ซ้ำ = เศษ · ไม่เข้าทีมเอง)
import { CAGES, CATCH_P, CATCH_MAX, FREE_CAGES } from '../data/catch.js';
import { SPECIES } from '../data/pets.js';
import { gain } from '../pets/logic.js';
export { CAGES, CATCH_P, FREE_CAGES };
export const cageList = s => Object.keys(CAGES).filter(k => (s.inv[k] || 0) > 0);
export const first = s => !((s.stat || {}).caught);
export const odds = (s, sp, cage) => first(s) ? 1 : Math.min(CATCH_MAX, (CATCH_P[SPECIES[sp].rar] || .05) * CAGES[cage].mul);
/* หน่วยศัตรูที่จับได้ (จากการต่อสู้ที่ชนะ) */
export const targets = units => units.filter(u => u.side === 'f' && u.wild != null && !u.guardian && !u.big).map(u => u.wild);
export function tryCatch(s, sp, cage, rnd = Math.random) {
  if (!CAGES[cage] || !((s.inv[cage] || 0) > 0) || !SPECIES[sp]) return null;
  const p = odds(s, sp, cage); s.inv[cage]--; s.stat = s.stat || {};
  if (rnd() >= p) { s.stat.catchMiss = (s.stat.catchMiss || 0) + 1; return { ok: false, p } }
  s.stat.caught = (s.stat.caught || 0) + 1; return { ok: true, p, ...gain(s, sp, false) };
}
/* เริ่มเกม/เซฟเก่า: กรงไม้ฟรี */
export function migrate(s) { if (s.cagev) return 0; s.cagev = 1; s.inv.cage1 = (s.inv.cage1 || 0) + FREE_CAGES; return FREE_CAGES }
