// ตรรกะแปรรูปที่ 🏭 โรงงานและคลัง (เดิมโต๊ะช่าง · ไม่มีภาพ) · คิวอยู่บนของในฟาร์ม: o.q = [{ r, end }] เรียงตามเวลาเสร็จ
import { RECIPES, WB_Q, STATION, MAT_LV, FIELD_CAP } from '../data/craft.js';
export { FIELD_CAP };
import { CROPS, ITEMS, QUAL, qKey } from '../data/farm.js';
import '../data/beach.js'; import '../data/catch.js'; import { SMELT } from '../data/smelt.js'; import { GEM } from '../data/gem.js'; import '../data/soil.js'; /* 💎 พลอย/เครื่องประดับ (cat gem/jewel → โต๊ะช่างอัญมณี · ตรงเกรด) */ /* 🔥 ลงทะเบียนแท่งแร่ (cat bar → เตาหลอม) */ /* 🐟 ลงทะเบียนปลาใน ITEMS (สูตรอาหารปลา) */
import { FOODS } from '../data/pets.js';
import { lockOf, canPay, pay, space, fits, harvest, harvestN, fieldDone } from '../farm/logic.js';
import { speed, siteOfObj, advance, lvOf, L, landObj, rollUnit, book, lockOf as jobLock } from '../job/logic.js'; /* 🐾 v0.50 ที่ผลิตต้องมีน้อง (ความเร็ว = รวมความเหมาะ) */
export { RECIPES, WB_Q, STATION, MAT_LV };
export const isStation = o => !!o && (!!o.land || o.k === 'shed' || o.k === 'furnace' || o.k === 'gembench' || o.k === 'jewelbench' || o.k === 'field' || o.k === 'mill' || o.k === 'cardbench' || o.k === 'soilworks'); /* v0.52 🪵 โรงไม้ · 🃏 โต๊ะทำการ์ด */
/* ♾️ v0.55 ผลิตต่อเนื่องแบบแปลงผัก (ผู้ออกแบบ 8 ธ.ค.): แปลง · 🪵 โรงไม้ · ⛏️ เหมือง · 🎣 ท่าน้ำ = กดเริ่มครั้งเดียว ทำไปเรื่อยๆ ค้างได้สูงสุด FIELD_CAP (100) · เต็ม = หยุด · เก็บ = ที่ว่างกลับมาผลิตต่อ */
export const isLoop = o => !!o && (o.k === 'field' || o.k === 'mill' || !!o.land);
/* 🃏 สูตรที่ต้องอัปที่ผลิตก่อน (slv = ขั้น) */
export const stLock = (s, o, r) => { const R = RECIPES[r]; return !!(R && R.slv && o && lvOf(s, siteOfObj(o)) < R.slv) }; /* 🌱 v0.50 แปลงผัก = ที่ผลิต */
export const recipesOf = k => Object.keys(RECIPES).filter(r => STATION[RECIPES[r].cat] === k);
export const isFood = k => !!FOODS[k];
// สูตรล็อกถ้าอาหารที่ได้หรือผักที่ใช้ยังไม่ปลดล็อก
export const recipeLock = (s, r) => { if (RECIPES[r].crop) return null; /* 🌱 ผักปลดด้วยขั้นแปลง (cropOk) */ if (RECIPES[r].lv) { if (s.lv < RECIPES[r].lv) return { lv: RECIPES[r].lv } } else if (RECIPES[r].cat === 'mat' && s.lv < MAT_LV) return { lv: MAT_LV }; /* 🃏 การ์ดมี lv ของตัวเอง */ if (RECIPES[r].cat === 'bar' && s.lv < SMELT.lv) return { lv: SMELT.lv }; if ((RECIPES[r].cat === 'gem' || RECIPES[r].cat === 'jewel') && s.lv < GEM.lv) return { lv: GEM.lv }; for (const k of Object.keys(RECIPES[r].out)) if (FOODS[k]) { const l = lockOf(s, FOODS[k]); if (l) return l } for (const k of Object.keys(RECIPES[r].in)) if (CROPS[k]) { const l = lockOf(s, CROPS[k]); if (l) return { ...l, crop: k } } return null };
/* 🌱 แปลงขั้น i ปลูกผักลำดับ 0..i ได้ */
export const cropIdx = k => Object.keys(CROPS).indexOf(k);
export const cropOk = (s, o, k) => cropIdx(k) <= lvOf(s, 'field:' + o.id);
const wb = (s, id) => { if (typeof id === 'string') return landObj(s, id); const o = s.objs.find(q => q.id === id && isStation(q)); if (o) o.q = o.q || []; return o };
/* v0.53 ของที่ได้จาก d ชุดแรกของงาน (สุ่มไว้ตอนสั่ง j.roll · สูตรปกติ = out × d) */
export const outOf = (j, d = j.n || 1) => { if (!j.roll) return Object.fromEntries(Object.entries(RECIPES[j.r].out).map(([k, v]) => [k, v * d])); const o = {}; for (const u of j.roll.slice(0, d)) for (const [k, v] of Object.entries(u)) o[k] = (o[k] || 0) + v; return o };
const noGem = o => Object.fromEntries(Object.entries(o).filter(([k]) => !isFood(k) && k !== 'gem' && k !== 'coin')); /* 💎🪙 ไม่กินที่เก็บ */
/* เข้าคลัง/อาหาร · 🐟 สมุดปลา (ชนิดใหม่ = 💎) · สถิติงานน้อง job_<ชนิด> (เควส) */
function give(s, R, items, got, n) { s.food = s.food || {}; for (const [k, v] of Object.entries(items)) { if (isFood(k)) s.food[k] = (s.food[k] || 0) + v; else s.inv[k] = (s.inv[k] || 0) + v; got[k] = (got[k] || 0) + v }
  if (!R.rnd) return; s.stat = s.stat || {}; s.stat['job_' + R.rnd] = (s.stat['job_' + R.rnd] || 0) + n;
  if (R.rnd === 'fish') for (const [k, v] of Object.entries(items)) { if (!(ITEMS[k] || {}).fish) continue; const b = k.replace(/_q\d$/, ''), q = k === b ? 0 : +k.slice(-1); for (let i = 0; i < v; i++) { const g = book(s, b, q); if (g) { s.inv.gem = (s.inv.gem || 0) + g; got.gem = (got.gem || 0) + g } } } }
/* n = จำนวนชุด (อาหารที่ยุ้งเลือกได้ · อื่นๆ 1) · ไม่มีน้อง = null · คืน job { r, n, st, end, paid } */
export const why = (s, id, r, n = 1) => { const o = wb(s, id), R = RECIPES[r]; if (!o || !R || STATION[R.cat] !== o.k) return 'bad'; if (recipeLock(s, r) || (R.crop && !cropOk(s, o, R.crop)) || stLock(s, o, r) || (o.land && jobLock(s, o.k))) return 'lock'; if (!speed(s, siteOfObj(o))) return 'pet'; if (o.q.length >= WB_Q) return 'q';
  if (!R.in || !Object.entries(R.in).every(([k, v]) => (R.exact ? s.inv[k] || 0 : have(s, k)) >= v * n)) return 'mat'; return null };
export function enqueue(s, id, r, now = Date.now(), n = 1) {
  n = RECIPES[r] && (RECIPES[r].crop || isLoop(wb(s, id))) ? FIELD_CAP : Math.max(1, Math.min(Math.floor(n) || 1, (() => { const o0 = wb(s, id); return o0 && RECIPES[r] ? capN(s, o0, r) : MAX_N })())); /* 🌱 แปลง = ผลิตจนเต็ม 100 */ { const o0 = wb(s, id); if (o0) advance(s, siteOfObj(o0), now) } /* 🍲 เดินเวลา/อาหารก่อน */ if (why(s, id, r, n)) return null; const o = wb(s, id), R = RECIPES[r], sp = speed(s, siteOfObj(o));
  const paid = {}; for (const [k, v] of Object.entries(R.in)) for (const [pk, pv] of Object.entries(R.exact ? (s.inv[k] -= v * n, { [k]: v * n }) : takeQ(s, k, v * n))) paid[pk] = (paid[pk] || 0) + pv;
  const last = o.q[o.q.length - 1], start = Math.max(now, last && last.end || now), job = { r, n, st: start, end: start + R.sec * n * 1000 / sp, paid, tot: R.sec * n * 1000, sp }; if (R.rnd) { const lv = lvOf(s, siteOfObj(o)); job.roll = Array.from({ length: n }, () => rollUnit(R.rnd, lv)) } /* ⛏️🎣 สุ่มของไว้ตอนสั่ง */ o.q.push(job); if (R.crop) { o.crop = R.crop; o.n = 9; delete o.at; s.stat = s.stat || {}; s.stat.plant = (s.stat.plant || 0) + 1 } /* 🌱 แปลง: ภาพผักโตตามงาน */ s.stat = s.stat || {}; if (o.k === 'shed') s.stat.proc = (s.stat.proc || 0) + 1; /* v0.60.2 นับเฉพาะ 🏭 (ปลูกผัก/โรงไม้ไม่นับ) */ if (R.cat === 'gem') s.stat.gemcut = (s.stat.gemcut || 0) + 1; if (R.cat === 'bar') s.stat.smelt = (s.stat.smelt || 0) + 1; return job;
}
/* ทำได้มากสุด = เท่าที่ของพอ (ไม่เกิน MAX_N = 20 ต่อครั้ง · ผู้ออกแบบ 8 ธ.ค.) */
export const MAX_N = 20;
/* 📦 ความจุต่อรอบ (ผู้ออกแบบ 8 ธ.ค.): ชิ้นที่ได้ต่อการสั่ง 1 ครั้ง ≤ ความจุขั้นที่ผลิต → จำนวนชุดสูงสุด */
export const capOf = (s, o) => o && !isLoop(o) ? (L(s, siteOfObj(o)).cap || 0) : 0;
export const capN = (s, o, r) => { const c = capOf(s, o), out = Object.values(RECIPES[r].out)[0] || 1; return c ? Math.max(1, Math.floor(c / out)) : MAX_N };
export const maxN = (s, r, o) => { const R = RECIPES[r]; if (!R || recipeLock(s, r) || stLock(s, o, r)) return 0; return Math.min(o ? capN(s, o, r) : MAX_N, ...Object.entries(R.in).map(([k, v]) => Math.floor((R.exact ? s.inv[k] || 0 : have(s, k)) / v))) };
export const ready = (o, now = Date.now()) => (o.q || []).filter(j => j.end && j.end <= now).length;
export const paused = o => (o.q || []).some(j => !j.end); /* เรียกน้องกลับหมด = คิวหยุดรอ */
const refill = (j, d, now) => { const per1 = (j.tot || 1) / (j.n || 1); if (j.end) { j.end = Math.max(j.end, now) + d * per1 / (j.sp || 1); if (j.st == null || j.st > now) j.st = now } else j.left = (j.left || 0) + d * per1 };
/* ♾️ v0.55 เซฟเก่า: งานโรงไม้/เหมือง/ท่าน้ำที่สั่งไว้ n ชิ้น → ขยายเป็นผลิตต่อเนื่อง 100 */
export function loopMig(s, o, now = Date.now()) { const j = o && isLoop(o) && o.k !== 'field' && (o.q || [])[0]; if (!j || (j.n || 1) >= FIELD_CAP) return 0; const R = RECIPES[j.r]; if (!R) return 0; o.q = [j]; const add = FIELD_CAP - (j.n || 1), per1 = R.sec * 1000;
  if (j.roll) { const lv = lvOf(s, siteOfObj(o)); j.roll = j.roll.concat(Array.from({ length: add }, () => rollUnit(R.rnd, lv))) } j.n = FIELD_CAP; j.tot = per1 * FIELD_CAP; if (j.end) j.end = Math.max(j.end, now) + add * per1 / (j.sp || 1); else j.left = (j.left || 0) + add * per1; return 1 }
export function collect(s, id, now = Date.now()) {
  const o = wb(s, id); if (!o) return null; advance(s, siteOfObj(o), now); const got = {}; s.food = s.food || {};
  if (o.k === 'field') { const j = o.q[0]; if (!j) return got; const d = fieldDone(o, now); if (!d || !o.crop) return got; const r = harvestN(s, o.crop, d); if (r.full) got.full = 1; Object.assign(got, r.got); if (r.up) got.up = r.up;
    if (r.n) refill(j, r.n, now); return got }
  if (isLoop(o)) { const j = o.q[0]; if (!j) return got; let d = doneN(o, now); while (d > 0 && !fits(s, noGem(outOf(j, d)))) { d--; got.full = 1 } if (!d) return got; /* ♾️ เก็บเท่าที่คลังรับได้ → ที่ว่างผลิตต่อ */
    const R = RECIPES[j.r]; give(s, R, outOf(j, d), got, d); if (j.roll) { const lv = lvOf(s, siteOfObj(o)); j.roll = j.roll.slice(d).concat(Array.from({ length: d }, () => rollUnit(R.rnd, lv))) } refill(j, d, now);
    s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + d; return got } /* 🌱 เก็บที่โตแล้ว (สุ่มเกรด · คลังเต็ม = ค้างในแปลง) → ที่ว่างกลับมาผลิตต่อ */
  while (o.q.length && o.q[0].end && o.q[0].end <= now) { if (!fits(s, noGem(outOf(o.q[0])))) { got.full = 1; break } /* 🏚️ ยุ้งเต็ม = รอในโต๊ะ */
    const j = o.q.shift(), n = j.n || 1, R = RECIPES[j.r]; give(s, R, outOf(j, n), got, n);
    s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + n; if (R.cat === 'food') { s.stat.cook = (s.stat.cook || 0) + n; if (Object.keys(R.in).some(k => (ITEMS[k] || {}).fish)) s.stat.fcook = (s.stat.fcook || 0) + n } }
  return got;
}
/* 📦 ผู้ออกแบบ 8 ธ.ค.: ไอคอนกลมเหนือที่ผลิต · ตัวเลข = ผลิตได้แล้วเท่าไหร่ (ชุดที่เสร็จ) · แตะ = เก็บทั้งฟาร์ม
   doneN = ชุดที่เสร็จของงานแรก (คิดจากเวลาที่เหลือ ÷ เวลาต่อชุดที่ความเร็วปัจจุบัน · แปลง = ทั้งแปลงหรือไม่มี) */
export function doneN(o, now = Date.now()) { if (isLoop(o)) return fieldDone(o, now); const j = (o.q || [])[0]; if (!j || !j.end) return 0; const n = j.n || 1; if (j.end <= now) return n;
  const per = RECIPES[j.r].sec * 1000 / (j.sp || 1); return Math.max(0, Math.min(n, n - Math.ceil((j.end - now) / per - 1e-6))) }
export function madeOf(o, now = Date.now()) { const d = doneN(o, now); if (!d) return {}; const j = o.q[0]; if (o.k === 'field') return o.crop ? { [o.crop]: d } : {}; return outOf(j, d) }
export function collectDone(s, id, now = Date.now()) {
  const o = wb(s, id); if (!o) return null; const got = collect(s, id, now) || {}; if (got.full || isLoop(o)) return got; const j = o.q[0], d = doneN(o, now); if (!j || !d) return got;
  const n = j.n || 1, R = RECIPES[j.r]; if (d >= n) return got; const out = outOf(j, d); if (!fits(s, noGem(out))) { got.full = 1; return got }
  give(s, R, out, got, d); if (j.roll) j.roll = j.roll.slice(d);
  for (const k in j.paid || {}) j.paid[k] = Math.round(j.paid[k] * (n - d) / n); j.n = n - d; j.tot = R.sec * j.n * 1000; /* ยกเลิกทีหลัง = คืนเฉพาะส่วนที่ยังไม่ทำ */
  s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + d; if (R.cat === 'food') { s.stat.cook = (s.stat.cook || 0) + d; if (Object.keys(R.in).some(k => (ITEMS[k] || {}).fish)) s.stat.fcook = (s.stat.fcook || 0) + d }
  return got }
// 🐟 ปลา / ⛏️ แร่ในสูตร = ทุกเกรดรวมกัน (หักเกรดต่ำก่อน) · ของอื่น = ตรงชื่อ
const graded = k => (ITEMS[k] || {}).fish || (ITEMS[k] || {}).ore;
const fishKeys = k => [k, ...QUAL.map((_, q) => q && qKey(k, q)).filter(q => q && ITEMS[q])];
export const have = (s, k) => graded(k) ? fishKeys(k).reduce((a, q) => a + (s.inv[q] || 0), 0) : s.inv[k] || 0;
/* หักของ · คืน { key: จำนวน } ที่หักจริง (ไว้คืนเกรดเดิมตอนยกเลิก) */
function takeQ(s, k, n) { const out = {}; if (!graded(k)) { s.inv[k] -= n; out[k] = n; return out } for (const q of fishKeys(k)) { const t = Math.min(n, s.inv[q] || 0); if (t) { s.inv[q] -= t; n -= t; out[q] = t } if (!n) break } return out }
const take = (s, k, n) => { takeQ(s, k, n) };
// 🍳 ทำอาหารทันที (ผู้ออกแบบ 6 ธ.ค.): n ชุด · สูงสุด = วัตถุดิบพอ (ไม่เกิน MAX_N = 20 · ผู้ออกแบบ 8 ธ.ค.)
export const maxCook = (s, r) => { const R = RECIPES[r]; if (!R || R.cat !== 'food' || recipeLock(s, r)) return 0; return Math.min(MAX_N, ...Object.entries(R.in).map(([k, v]) => Math.floor(have(s, k) / v))) };
export function cook(s, r, n) {
  const R = RECIPES[r]; n = Math.floor(n); if (!R || !(n >= 1) || n > maxCook(s, r)) return null; const got = {}; s.food = s.food || {};
  for (const [k, v] of Object.entries(R.in)) take(s, k, v * n); for (const [k, v] of Object.entries(R.out)) { s.food[k] = (s.food[k] || 0) + v * n; got[k] = v * n }
  s.stat = s.stat || {}; s.stat.craft = (s.stat.craft || 0) + n; s.stat.cook = (s.stat.cook || 0) + n; if (Object.keys(R.in).some(k => (ITEMS[k] || {}).fish)) s.stat.fcook = (s.stat.fcook || 0) + n; return got;
}
// ยกเลิกชิ้นที่ยังไม่เริ่ม (ตัวท้ายคิว) → คืนของ
export function cancelLast(s, id, now = Date.now()) {
  const o = wb(s, id); if (!o || !o.q.length) return false; advance(s, siteOfObj(o), now); const j = o.q[o.q.length - 1]; if (j.end && (j.st != null ? j.st : j.end - RECIPES[j.r].sec * 1000) <= now) return false; /* หยุดรอ (ไม่มี end) = ยกเลิกได้ */
  o.q.pop(); for (const [k, v] of Object.entries(j.paid || RECIPES[j.r].in)) s.inv[k] = (s.inv[k] || 0) + v; return true;
}
// ผู้ออกแบบ 8 ธ.ค. ทำทีละงาน: ยกเลิกงานที่ยังไม่เสร็จ (เริ่มแล้วก็ได้) → คืนของทั้งหมด
export function cancelRun(s, id, now = Date.now()) { const o = wb(s, id); if (!o || !o.q.length) return false; advance(s, siteOfObj(o), now);
  if (isLoop(o)) { const g = collect(s, id, now); if (g.full) return false; o.q = []; if (o.k === 'field') { delete o.crop; delete o.n; delete o.at } return g } /* ♾️ หยุด = เก็บที่ทำแล้วก่อน */ /* 🌱 หยุดปลูก = เก็บที่โตแล้วก่อน (เต็ม = หยุดไม่ได้) */
  const j = o.q[o.q.length - 1]; if (j.end && j.end <= now) return false;
  o.q.pop(); for (const [k, v] of Object.entries(j.paid || RECIPES[j.r].in)) s.inv[k] = (s.inv[k] || 0) + v; if (o.k === 'field') { delete o.crop; delete o.n } return true }
// เก็บ/รื้อโต๊ะ → ของที่ทำเสร็จเข้ากระเป๋า · ที่ยังไม่เสร็จคืนวัตถุดิบ
export function unload(s, o, now = Date.now()) { if (!isStation(o) || !o.q) return; s.food = s.food || {}; for (const j of o.q) { const R = RECIPES[j.r], done = j.end && j.end <= now, src = done ? outOf(j) : j.paid || R.in, m = 1; for (const [k, v] of Object.entries(src)) { if (done && isFood(k)) s.food[k] = (s.food[k] || 0) + v * m; else s.inv[k] = (s.inv[k] || 0) + v * m } } o.q = [] }
