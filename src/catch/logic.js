// KEALEE FARM · 🃏 ตรรกะจับภูตป่าด้วยการ์ด + 📖 สมุดการ์ด (ไม่มีภาพ · ตัวเลข src/data/catch.js)
// ชนะแล้ว → targets (ภูตป่าที่ล้ม ไม่ใช่ตัวคุม/บอส) → tryCatch (ใช้การ์ด 1 ใบ · ครั้งแรกสำเร็จแน่) → gain (ซ้ำ = เศษ · ไม่เข้าทีมเอง)
import { CATCH_BAR, CARDS, CAGES, OLD_CAGE, CATCH_P, CATCH_T, CATCH_MAX, FREE_CARDS, FREE_CAGES, ALBUM_GOAL } from '../data/catch.js';
import { SPECIES } from '../data/pets.js';
import { gain } from '../pets/logic.js';
export { CATCH_BAR, CARDS, CAGES, CATCH_P, FREE_CARDS, FREE_CAGES, ALBUM_GOAL };
export const cardList = s => Object.keys(CARDS).filter(k => (s.inv[k] || 0) > 0), cageList = cardList;
export const first = s => !((s.stat || {}).caught);
export const odds = (s, sp, card) => first(s) ? 1 : (CATCH_T[SPECIES[sp].rar] || CATCH_T.L)[Object.keys(CARDS).indexOf(card)] ?? .05;
/* หน่วยศัตรูที่จับได้ (จากการต่อสู้ที่ชนะ) */
export const targets = units => units.filter(u => u.side === 'f' && u.wild != null && !u.guardian && !u.big).map(u => u.wild);
/* 🎯 แถบจังหวะ: zone(card, c) โซนกลางที่ c · barBonus(z, x) = โบนัสเมื่อหยุดเข็มที่ x (0–1) */
export const zone = (card, c = .5) => { const [g, w] = CATCH_BAR.w[card] || CATCH_BAR.w.card1; c = Math.max(w / 2, Math.min(1 - w / 2, c)); return { c, g, w } };
export const barBonus = (z, x) => { const d = Math.abs(x - z.c); return d <= z.g / 2 ? CATCH_BAR.gold : d <= z.w / 2 ? CATCH_BAR.green : 0 };
/* 🍲 v0.75.1 ป้อนอาหารภูตก่อนจับ (ผู้ออกแบบ 9 ธ.ค.): อาหารดี (พลังงานมาก) = ชอบมาก · ครั้งละ 2–15% · รวมสูงสุด FEED_MAX */
export const FEED_MAX = .3;
export const feedAff = en => Math.min(.15, Math.max(.02, Math.round(Math.sqrt(Math.max(1, en)) * 1.4) / 100));
export const oddsB = (s, sp, card, bonus = 0) => first(s) ? 1 : Math.min(CATCH_MAX, odds(s, sp, card) + bonus);
export function tryCatch(s, sp, card, rnd = Math.random, bonus = 0) {
  if (!CARDS[card] || !((s.inv[card] || 0) > 0) || !SPECIES[sp]) return null;
  const p = oddsB(s, sp, card, bonus); s.inv[card]--; s.stat = s.stat || {};
  if (rnd() >= p) { s.stat.catchMiss = (s.stat.catchMiss || 0) + 1; return { ok: false, p } }
  s.stat.caught = (s.stat.caught || 0) + 1; const r = gain(s, sp, false); dex(s); return { ok: true, p, ...r };
}
/* 📖 สมุดการ์ด: s.dex = ชนิดที่เคยมี (ไม่หายแม้ใช้น้องไปแลก) · s.albumG = จำนวนขั้นรางวัลที่รับแล้ว */
export function dex(s) { const d = new Set(s.dex || []); for (const p of s.pets || []) d.add(p.sp); s.dex = [...d].sort((a, b) => a - b); return s.dex }
export const has = (s, sp) => dex(s).includes(sp);
export const count = s => dex(s).length;
export const nextGoal = s => ALBUM_GOAL[s.albumG || 0] || null;
export const canClaim = s => { const g = nextGoal(s); return !!g && count(s) >= g[0] };
export function claim(s) { if (!canClaim(s)) return 0; const [, gem] = nextGoal(s); s.albumG = (s.albumG || 0) + 1; s.inv.gem = (s.inv.gem || 0) + gem; return gem }
/* เริ่มเกม/เซฟเก่า: การ์ดธรรมดาฟรี 3 ใบ · กรงจากร่างแรก → การ์ดขั้นเดียวกัน */
export function migrate(s) { s.inv = s.inv || {}; let n = 0;
  for (const [o, k] of Object.entries(OLD_CAGE)) if (s.inv[o]) { s.inv[k] = (s.inv[k] || 0) + s.inv[o]; delete s.inv[o] }
  if (!s.cagev) { s.cagev = 1; s.inv.card1 = (s.inv.card1 || 0) + FREE_CARDS; n = FREE_CARDS }
  dex(s); return n }
