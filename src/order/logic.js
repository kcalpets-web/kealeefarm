// 📋 ออเดอร์รายวัน (ไม่มีภาพ) · ตัวเลขใน src/data/orders.js
// s.ord = { d: วัน (yyyymmdd), list: [{ who, lines: [{ k, n, q? }], done }], rr: เปลี่ยนไปแล้ว, gem: รับโบนัสแล้ว }
import { ORD_MIN, ORD_N, ORD_MUL, ORD_QMUL, ORD_GEM, ORD_REROLL, ORD_WHO, ORD_CROP_N, ORD_RAW, ORD_ISL_MAT, ORD_MADE } from '../data/orders.js';
import { CROPS, ITEMS, QUAL, qKey } from '../data/farm.js';
import { FOODS } from '../data/pets.js';
import { RECIPES, MAT_LV } from '../data/craft.js';
import { valOf, give, gainXp, lockOf } from '../farm/logic.js';
import { islandOpen } from '../island/logic.js';
import { FISH } from '../data/beach.js';

export const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() };
const isls = s => ['k1', 'k2', 'k3', 'k4'].filter(k => k === 'k1' || islandOpen(s, k));
const ri = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (rnd, L) => L[Math.floor(rnd() * L.length)];
// มูลค่าต่อชิ้น: ผัก/วัตถุดิบ = ราคาขาย · อาหาร = ราคาผักที่ใช้ทำ ÷ จำนวนที่ได้
export const unitVal = k => { if (FOODS[k]) { const R = RECIPES[k]; return R ? Object.entries(R.in).reduce((a, [m, v]) => a + valOf(m) * v, 0) / R.out[k] : FOODS[k].coin } return valOf(k) };
export const lineVal = L => Math.round(unitVal(L.q ? qKey(L.k, L.q) : L.k) * L.n * (L.q ? ORD_QMUL : ORD_MUL));
export const reward = (o, lv = 1) => { const coin = Math.max(ORD_MIN(lv), o.lines.reduce((a, L) => a + lineVal(L), 0)); return { coin, xp: Math.max(3, Math.round(coin / 10)) } };

function line(s, rnd, used) {
  const crops = Object.entries(CROPS).filter(([k, c]) => (c.lv || 1) <= s.lv && !used.has(k)).sort((a, b) => b[1].lv - a[1].lv).slice(0, 6);
  const foods = Object.keys(FOODS).filter(k => !lockOf(s, FOODS[k]) && RECIPES[k] && !used.has(k));
  const mats = [...ORD_RAW, ...isls(s).flatMap(k => ORD_ISL_MAT[k] || []), ...(s.lv >= MAT_LV ? ORD_MADE : [])].filter(k => !used.has(k));
  /* 🐟 ปลาที่เคยจับได้ (ซ่อมท่าน้ำแล้ว) · ทุกเกรดส่งได้ */
  const B = s.beach || {}, fishes = (B.fix || []).includes('pier') ? Object.keys(B.book || {}).filter(k => FISH[k] && FISH[k].rar && FISH[k].rar !== 'L' && !used.has(k)) : [];
  if (fishes.length && rnd() < .2) { const k = pick(rnd, fishes), r0 = FISH[k].rar; return { k, n: r0 === 'B' ? ri(rnd, 2, 4) : r0 === 'R' ? ri(rnd, 1, 2) : 1 } }
  const r = rnd(), kind = r < .5 && crops.length ? 'crop' : r < .75 && foods.length ? 'food' : mats.length ? 'mat' : 'crop';
  if (kind === 'crop' && crops.length) { const [k, c] = pick(rnd, crops), [, a, b] = ORD_CROP_N.find(q => c.sec <= q[0]);
    /* v0.56 ไม่มีเกรดแล้ว */
    return { k, n: ri(rnd, a, b) } }
  if (kind === 'food') return { k: pick(rnd, foods), n: ri(rnd, 2, 5) };
  const k = pick(rnd, mats); return { k, n: ORD_MADE.includes(k) ? ri(rnd, 2, 5) : ORD_RAW.includes(k) ? ri(rnd, 10, 25) : ri(rnd, 6, 15) };
}
export function make(s, rnd = Math.random) {
  const nl = s.lv < 3 ? 1 : s.lv < 8 ? ri(rnd, 1, 2) : ri(rnd, 1, 3), used = new Set(), lines = [];
  for (let i = 0; i < nl; i++) { const L = line(s, rnd, used); if (!L || used.has(L.k)) continue; used.add(L.k); lines.push(L) }
  return { who: pick(rnd, isls(s).flatMap(k => ORD_WHO[k])), lines, done: 0 };
}
// เปิดวันใหม่ = สุ่มใหม่ 3 ใบ
export function ensure(s, now = Date.now(), rnd = Math.random) {
  const d = dayKey(now); if (!s.ord || s.ord.d !== d) { s.ord = { d, list: Array.from({ length: ORD_N }, () => make(s, rnd)), rr: 0, gem: 0 };
    /* v0.60.2 ออเดอร์แรกของผู้เล่นใหม่ = แครอท (ปลูกเป็นอย่างแรก · เควสส่งออเดอร์ไม่ค้าง) */ if (!((s.stat || {}).order) && s.ord.list[0]) s.ord.list[0].lines = [{ k: 'carrot', n: 9 }] }
  return s.ord;
}
// มีของพอไหม · เกรดดาว = เกรดนั้นขึ้นไป
const keysOf = L => (ITEMS[L.k] || {}).fish && !L.q ? QUAL.map((_, q) => q ? qKey(L.k, q) : L.k).filter(k => ITEMS[k]) : L.q ? QUAL.map((_, q) => q).filter(q => q >= L.q).map(q => qKey(L.k, q)) : [L.k];
const bagOf = (s, k) => FOODS[k] ? (s.food || {}) : s.inv;
export const haveN = (s, L) => keysOf(L).reduce((a, k) => a + (bagOf(s, k)[k] || 0), 0);
export const canDo = (s, o) => !o.done && o.lines.every(L => haveN(s, L) >= L.n);
export const readyN = (s, now = Date.now()) => ensure(s, now).list.filter(o => canDo(s, o)).length;
export function deliver(s, i, now = Date.now()) {
  const O = ensure(s, now), o = O.list[i]; if (!o || !canDo(s, o)) return null;
  for (const L of o.lines) { let n = L.n; for (const k of keysOf(L)) { const b = bagOf(s, k), t = Math.min(n, b[k] || 0); b[k] -= t; n -= t; if (!n) break } } /* เกรดต่ำสุดที่ใช้ได้ก่อน */
  o.done = 1; const r = reward(o, s.lv); give(s, { coin: r.coin }); const up = gainXp(s, r.xp); s.stat.order = (s.stat.order || 0) + 1;
  let gem = 0; if (!O.gem && O.list.every(q => q.done)) { O.gem = 1; gem = ORD_GEM; give(s, { gem }) }
  return { ...r, up, gem };
}
export const rerollLeft = (s, now = Date.now()) => ORD_REROLL - ensure(s, now).rr;
export function reroll(s, i, now = Date.now(), rnd = Math.random) { const O = ensure(s, now); if (!O.list[i] || O.list[i].done || O.rr >= ORD_REROLL) return false; O.rr++; O.list[i] = make(s, rnd); return true }
