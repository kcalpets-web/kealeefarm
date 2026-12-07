// ตรรกะแปรรูปที่ 🏭 โรงงานและคลัง (เดิมโต๊ะช่าง · ไม่มีภาพ) · คิวอยู่บนของในฟาร์ม: o.q = [{ r, end }] เรียงตามเวลาเสร็จ
import { RECIPES, WB_Q, STATION, MAT_LV } from '../data/craft.js';
import { CROPS, ITEMS, QUAL, qKey } from '../data/farm.js';
import '../data/beach.js'; import { SMELT } from '../data/smelt.js'; import { GEM } from '../data/gem.js'; /* 💎 พลอย/เครื่องประดับ (cat gem/jewel → โต๊ะช่างอัญมณี · ตรงเกรด) */ /* 🔥 ลงทะเบียนแท่งแร่ (cat bar → เตาหลอม) */ /* 🐟 ลงทะเบียนปลาใน ITEMS (สูตรอาหารปลา) */
import { FOODS } from '../data/pets.js';
import { lockOf, canPay, pay, space } from '../farm/logic.js';
export { RECIPES, WB_Q, STATION, MAT_LV };
export const isStation = o => !!o && (o.k === 'shed' || o.k === 'furnace' || o.k === 'gembench');
export const recipesOf = k => Object.keys(RECIPES).filter(r => STATION[RECIPES[r].cat] === k);
export const isFood = k => !!FOODS[k];
// สูตรล็อกถ้าอาหารที่ได้หรือผักที่ใช้ยังไม่ปลดล็อก
export const recipeLock = (s, r) => { if (RECIPES[r].cat === 'mat' && s.lv < MAT_LV) return { lv: MAT_LV }; if (RECIPES[r].cat === 'bar' && s.lv < SMELT.lv) return { lv: SMELT.lv }; if ((RECIPES[r].cat === 'gem' || RECIPES[r].cat === 'jewel') && s.lv < GEM.lv) return { lv: GEM.lv }; for (const k of Object.keys(RECIPES[r].out)) if (FOODS[k]) { const l = lockOf(s, FOODS[k]); if (l) return l } for (const k of Object.keys(RECIPES[r].in)) if (CROPS[k]) { const l = lockOf(s, CROPS[k]); if (l) return { ...l, crop: k } } return null };
const wb = (s, id) => { const o = s.objs.find(q => q.id === id && isStation(q)); if (o) o.q = o.q || []; return o };
export function enqueue(s, id, r, now = Date.now()) {
  const o = wb(s, id), R = RECIPES[r]; if (!o || !R || STATION[R.cat] !== o.k || recipeLock(s, r) || o.q.length >= WB_Q || !R.in || !Object.entries(R.in).every(([k, v]) => (R.exact ? s.inv[k] || 0 : have(s, k)) >= v)) return null;
  const paid = {}; for (const [k, v] of Object.entries(R.in)) Object.assign(paid, R.exact ? (s.inv[k] -= v, { [k]: v }) : takeQ(s, k, v)); const start = Math.max(now, o.q.length ? o.q[o.q.length - 1].end : now), job = { r, end: start + R.sec * 1000, paid }; o.q.push(job); s.stat = s.stat || {}; s.stat.proc = (s.stat.proc || 0) + 1; if (R.cat === 'gem') s.stat.gemcut = (s.stat.gemcut || 0) + 1; if (R.cat === 'bar') s.stat.smelt = (s.stat.smelt || 0) + 1; return job;
}
export const ready = (o, now = Date.now()) => (o.q || []).filter(j => j.end <= now).length;
export function collect(s, id, now = Date.now()) {
  const o = wb(s, id); if (!o) return null; const got = {}; s.food = s.food || {};
  while (o.q.length && o.q[0].end <= now) { const need = Object.entries(RECIPES[o.q[0].r].out).reduce((a, [k, v]) => a + (isFood(k) ? 0 : v), 0); if (need > space(s, 'shed')) { got.full = 1; break } /* 🏚️ ยุ้งเต็ม = รอในโต๊ะ */ const j = o.q.shift(); for (const [k, v] of Object.entries(RECIPES[j.r].out)) { if (isFood(k)) s.food[k] = (s.food[k] || 0) + v; else s.inv[k] = (s.inv[k] || 0) + v; got[k] = (got[k] || 0) + v } s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + 1 }
  return got;
}
// 🐟 ปลา / ⛏️ แร่ในสูตร = ทุกเกรดรวมกัน (หักเกรดต่ำก่อน) · ของอื่น = ตรงชื่อ
const graded = k => (ITEMS[k] || {}).fish || (ITEMS[k] || {}).ore;
const fishKeys = k => [k, ...QUAL.map((_, q) => q && qKey(k, q)).filter(q => q && ITEMS[q])];
export const have = (s, k) => graded(k) ? fishKeys(k).reduce((a, q) => a + (s.inv[q] || 0), 0) : s.inv[k] || 0;
/* หักของ · คืน { key: จำนวน } ที่หักจริง (ไว้คืนเกรดเดิมตอนยกเลิก) */
function takeQ(s, k, n) { const out = {}; if (!graded(k)) { s.inv[k] -= n; out[k] = n; return out } for (const q of fishKeys(k)) { const t = Math.min(n, s.inv[q] || 0); if (t) { s.inv[q] -= t; n -= t; out[q] = t } if (!n) break } return out }
const take = (s, k, n) => { takeQ(s, k, n) };
// 🍳 ทำอาหารทันที (ผู้ออกแบบ 6 ธ.ค.): n ชุด · สูงสุด = วัตถุดิบพอ (ไม่เกิน 999)
export const maxCook = (s, r) => { const R = RECIPES[r]; if (!R || R.cat !== 'food' || recipeLock(s, r)) return 0; return Math.min(999, ...Object.entries(R.in).map(([k, v]) => Math.floor(have(s, k) / v))) };
export function cook(s, r, n) {
  const R = RECIPES[r]; n = Math.floor(n); if (!R || !(n >= 1) || n > maxCook(s, r)) return null; const got = {}; s.food = s.food || {};
  for (const [k, v] of Object.entries(R.in)) take(s, k, v * n); for (const [k, v] of Object.entries(R.out)) { s.food[k] = (s.food[k] || 0) + v * n; got[k] = v * n }
  s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + n; s.stat.cook = (s.stat.cook || 0) + n; if (Object.keys(R.in).some(k => (ITEMS[k] || {}).fish)) s.stat.fcook = (s.stat.fcook || 0) + n; return got;
}
// ยกเลิกชิ้นที่ยังไม่เริ่ม (ตัวท้ายคิว) → คืนของ
export function cancelLast(s, id, now = Date.now()) {
  const o = wb(s, id); if (!o || !o.q.length) return false; const j = o.q[o.q.length - 1], R = RECIPES[j.r], start = j.end - R.sec * 1000; if (start <= now) return false;
  o.q.pop(); for (const [k, v] of Object.entries(j.paid || R.in)) s.inv[k] = (s.inv[k] || 0) + v; return true;
}
// เก็บ/รื้อโต๊ะ → ของที่ทำเสร็จเข้ากระเป๋า · ที่ยังไม่เสร็จคืนวัตถุดิบ
export function unload(s, o, now = Date.now()) { if (!isStation(o) || !o.q) return; s.food = s.food || {}; for (const j of o.q) { const R = RECIPES[j.r], src = j.end <= now ? R.out : j.paid || R.in; for (const [k, v] of Object.entries(src)) { if (src === R.out && isFood(k)) s.food[k] = (s.food[k] || 0) + v; else s.inv[k] = (s.inv[k] || 0) + v } } o.q = [] }
