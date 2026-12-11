// KEALEE FARM · ตรรกะฟาร์ม (ไม่มีภาพ · ทดสอบใน node ได้)
// ช่อง (x,z) อยู่ในช่วง [-N/2, N/2-1] · ของ 1 ชิ้นมีจุดเริ่ม (x,z) + ขนาด w×d (หมุน r = 0..3 · คี่ = สลับกว้าง/ลึก)
import * as BC from '../bag/core.js';
import { RECIPES } from '../data/craft.js';
export { STORES } from '../data/farm.js';
import { PEN_UP, BASE_CHUNKS, GRID, BASE_DEBRIS, REGROW_MAX } from '../data/farm.js';
import { EXPAND_SOD } from '../data/soil.js';
import { REGROW_SEC, REGROW_MIX, CH, MAX_R, EXPAND_COST, EXPAND_LV, LAYOUT_COST, DEBRIS_PER_CHUNK, DEBRIS_MIX, CROPS, BUILD, DEBRIS, QUESTS, QUEST_OLD, ITEMS, xpNeed, STORES, storeCap, SLOT_MAX, MAT_VAL, LUCK, QUAL, qKey } from '../data/farm.js';

// ---------- แปลงฟาร์ม (chunk) ----------
// แปลง [cx,cz] ครอบช่อง x ∈ [cx·12−6, cx·12+6) · z เช่นเดียวกัน
export const CH_SIZE = CH;
export const chunkOf = (x, z) => [Math.floor((x + CH / 2) / CH), Math.floor((z + CH / 2) / CH)];
export const chunkMin = (cx, cz) => [cx * CH - CH / 2, cz * CH - CH / 2];
export const owns = (s, cx, cz) => s.chunks.some(c => c[0] === cx && c[1] === cz);
export const inside = (s, x, z) => owns(s, ...chunkOf(x, z));
export function bounds(s) { const xs = s.chunks.map(c => c[0]), zs = s.chunks.map(c => c[1]); return { x0: Math.min(...xs) * CH - CH / 2, x1: Math.max(...xs) * CH + CH / 2, z0: Math.min(...zs) * CH - CH / 2, z1: Math.max(...zs) * CH + CH / 2 } }
// ประตูผจญภัย: ขอบใต้ของแปลงใต้สุดในแนวกลาง (x = 0)
export const gateZ = s => (Math.max(...s.chunks.filter(c => c[0] === 0).map(c => c[1])) + .5) * CH;
export const dims = (k, r = 0) => { const b = BUILD[k]; return r % 2 ? [b.d, b.w] : [b.w, b.d] };
export function foot(o) { const [w, d] = dims(o.k, o.r); const t = []; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) t.push([o.x + i, o.z + j]); return t }
const key = (x, z) => x + ',' + z;

export function occupancy(s) {
  const m = new Map();
  for (const o of s.objs) for (const [x, z] of foot(o)) m.set(key(x, z), o);
  for (const d of s.debris) m.set(key(d.x, d.z), d);
  return m;
}
export const at = (s, x, z) => occupancy(s).get(key(x, z));
export function walkable(s, x, z, occ = occupancy(s)) { if (!inside(s, x, z)) return false; const o = occ.get(key(x, z)); return !o || (!o.deb && BUILD[o.k].walk) }

// ---------- เริ่มฟาร์มใหม่ ----------
export function newFarm(name, look, rnd = Math.random) {
  const s = {
    v: 1, name, look, lv: 1, xp: 0, chunks: BASE_CHUNKS.map(c => [...c]), rg: Date.now(), seq: 0, q: 0, qd: [], wk: 0, stat: {}, qv2: 1, bp: [], t: Date.now(), pos: [0.5, 1.5],
    inv: { coin: 150, gem: 100, wood: 0, stone: 0, fiber: 0, carrot: 0, wheat: 0, cabbage: 0, pumpkin: 0 },
    objs: [], debris: [],
  };
  add(s, 'house', -2, -5, 0); add(s, 'sellbox', 2, -4, 0);
  add(s, 'field', -5, 0, 0); s.fldv = 1; /* 🌱 แปลงผัก 3×3 ฟรี 1 แปลง */
  s.penx = 1; /* v0.50 ไม่มีคอก (น้องเดินอิสระ) */ s.granv = s.shedv = s.coldv = 1; s.coldx = 1;
  s.sitev = 1; ensureSites(s); /* 🌿 v0.70 ที่ทำงานครบทุกอย่างตั้งแต่ต้น (รก = ยังไม่ถาง) */
  spawnDebris(s, 0, 0, 22, rnd, true); for (const [cx, cz] of BASE_CHUNKS) if (cx || cz) spawnDebris(s, cx, cz, BASE_DEBRIS, rnd); s.islv = 1;
  return s;
}
/* 🌿 v0.70 ที่ทำงาน (ผู้ออกแบบ 10 ธ.ค.): อย่างละ 1 (แปลงผักเพิ่มตามเลเวล BUILD.field.max) · มีในฟาร์มตั้งแต่ต้น สภาพรก (o.wild) · ถึงเลเวล → จ่ายค่าถาง (= ราคาสร้างเดิม) แล้วใช้ได้ · ไม่มีในร้าน · ย้ายได้ เก็บ/ขายไม่ได้ */
export const SITES = ['field', 'mill', 'cardbench', 'granary', 'shed', 'soilworks', 'furnace', 'gembench', 'jewelbench']; /* 🟫 v0.71 โรงถมดิน */
export const isSite = k => !!(BUILD[k] || {}).site;
const SITE_AT = { field: [-5, 0], mill: [2, 2], cardbench: [-5, 5], granary: [3, -9], shed: [-9, -6], furnace: [-13, 3], gembench: [-13, -3], jewelbench: [-13, 9], soilworks: [1, 9] }; /* v0.71 เกาะ 2×3 แปลง: กระจายที่ทำงาน */
/* แปลงผักจะมีกี่แปลงในฟาร์ม (รวมที่รก) = จำนวนขั้นถัดไป (เห็นแปลงที่จะได้ล่วงหน้า 1 ขั้น) */
/* 🛒 v0.77 (ผู้ออกแบบ 10 ธ.ค.): บนเกาะมีอย่างละ 1 ตั้งแต่ต้น · ชิ้นถัดไป (แปลงผัก) ซื้อจากร้านเมื่อเลเวลถึง */
const siteWant = () => 1;
export const buyable = k => { const b = BUILD[k] || {}; return !b.site || Array.isArray(b.max) };
/* เซฟเก่า: ที่รกเกิน 1 (แปลงผักที่โผล่ล่วงหน้า) → เอาออก · มีที่ใช้ได้แล้ว = ไม่ต้องมีที่รก */
export function pruneWild(s) { let n = 0; for (const k of SITES) { const w = wildOf(s, k), keep = s.objs.some(q => q.k === k && !q.wild) || (s.store || {})[k] ? 0 : 1;
    for (const o of w.slice(keep)) { unpen(s, o); s.objs.splice(s.objs.indexOf(o), 1); n++ } }
  return n }
export const wildOf = (s, k) => s.objs.filter(o => o.k === k && o.wild);
/* ต้องการเลเวลเท่าไรถึงถางได้ (null = ถางได้แล้ว) */
export function wildNeed(s, o) { const b = BUILD[o.k]; if (!o.wild) return null; if (TUT_OPEN.has(b)) return null;
  if (o.k === 'field') { const open = s.objs.filter(q => q.k === 'field' && !q.wild).length, t = b.max.find(([, c]) => c > open); return t && (s.lv || 1) < t[0] ? t[0] : null }
  return (s.lv || 1) < (b.lv || 1) ? b.lv : null }
export function ensureSites(s) { pruneWild(s); let n = 0; for (const k of SITES) { if (!BUILD[k]) continue; const [x, z] = SITE_AT[k] || [0, 4];
    while (s.objs.filter(o => o.k === k).length + ((s.store || {})[k] || 0) < siteWant(s, k)) { const o = addFree(s, k, x, z); if (!o) break; o.wild = 1; n++ } }
  return n }
/* ถางที่รก (ฟรี): ถึงเลเวล → ใช้งานได้ · คืน {o, up} หรือ {why, lv} */
export function clearWild(s, id) { const o = s.objs.find(q => q.id === id); if (!o || !o.wild) return { why: 'ไม่ได้รก' }; const lv = wildNeed(s, o); if (lv) return { why: `ปลดที่ชาวสวน Lv ${lv}`, lv };
  delete o.wild; o.paid = {}; /* v0.77 ผู้ออกแบบ 10 ธ.ค.: ถึงเลเวล = ถางฟรี ไม่ต้องจ่าย */ stat(s, 'built_' + o.k); stat(s, 'cleared'); const up = gainXp(s, 1); ensureSites(s); return { o, up } }
/* เซฟเก่า: ที่ทำงานเกิน → คืนค่าสร้าง (เก็บหลังที่ขั้นสูงสุด · ของค้างคืนคลัง · น้องกลับ) · ที่ยังไม่มี → วางสภาพรก · ที่มีอยู่แล้วใช้ต่อได้แม้เลเวลยังไม่ถึง */
export function migSites(s) { if (s.sitev) return 0; s.sitev = 1; let n = 0; s.store = s.store || {};
  for (const k of SITES) { if (!BUILD[k]) continue; const m = k === 'field' ? Math.max(1, maxOf(s, k)) : 1;
    while (s.store[k] && builtN(s, k) > m) { s.store[k]--; if (!s.store[k]) delete s.store[k]; give(s, BUILD[k].cost || {}); n++ }
    const jl = o => ((s.jobs || {})[o.k + ':' + o.id] || {}).lv || 0, l = s.objs.filter(o => o.k === k).sort((a, b) => jl(b) - jl(a) || a.id - b.id);
    while (l.length > m) { const o = l.pop(), jj = (s.jobs || {})[o.k + ':' + o.id]; if (jj && jj.got) { stash(s, jj.got); jj.got = {} } unpen(s, o); s.objs.splice(s.objs.indexOf(o), 1); give(s, o.paid || BUILD[k].cost || {}); n++ }
    if (s.store[k]) { const o = addFree(s, k, ...(SITE_AT[k] || [0, 4])); if (o) { s.store[k]--; if (!s.store[k]) delete s.store[k] } } }
  ensureSites(s); return n }
// วางของฟรีในช่องว่างใกล้ (x,z) (คอกฟรีให้เซฟเก่า) · คืนของ หรือ null ถ้าไม่มีที่
export function addFree(s, k, x = 2, z = 0) { const p = nearFree(s, k, x, z, 0); return p ? add(s, k, p[0], p[1], 0) : null }
function add(s, k, x, z, r) { const o = { id: ++s.seq, k, x, z, r }; s.objs.push(o); return o }
// วางสิ่งกีดขวางสุ่มในช่องว่าง · เว้นทางกลางฟาร์มกับรอบตัวผู้เล่น
function pickDebris(r) { let v = r(); for (const [k, w] of DEBRIS_MIX) { if ((v -= w) < 0) return k } return 'weed' }
function spawnDebris(s, cx, cz, n, rnd, start = false) {
  const occ = occupancy(s), free = [], [x0, z0] = chunkMin(cx, cz);
  for (let x = x0; x < x0 + CH; x++) for (let z = z0; z < z0 + CH; z++) {
    if (occ.has(key(x, z)) || (start && Math.abs(x) <= 1 && z >= -2 && z <= 3)) continue; // ต้นเกม: เว้นทางกลางฟาร์ม
    if (Math.abs(x + .5) < 1.5 && z === Math.round(gateZ(s)) - 1) continue; // เว้นช่องหน้าประตู
    free.push([x, z]);
  }
  for (let i = 0; i < n && free.length; i++) {
    const [x, z] = free.splice(Math.floor(rnd() * free.length), 1)[0], v = rnd();
    s.debris.push({ id: ++s.seq, deb: 1, k: start && v < .12 ? 'weed' : pickDebris(rnd), x, z });
  }
}

// ---------- ของ ----------
/* 💎 ค่าสร้างที่เป็นพลอยเจียระไน (cg_ เกรดปกติ) = ใช้ได้ทุกเกรด หักเกรดต่ำก่อน (ผู้ออกแบบ 7 ธ.ค.) */
const anyQ = k => !!(ITEMS[k] || {}).cut && !ITEMS[k].q, qKeys = k => [k, ...[1, 2, 3, 4].map(q => k + '_q' + q).filter(x => ITEMS[x])];
export const payHave = (s, k) => anyQ(k) ? qKeys(k).reduce((a, x) => a + (s.inv[x] || 0), 0) : s.inv[k] || 0;
export const canPay = (s, cost = {}) => Object.entries(cost).every(([k, v]) => payHave(s, k) >= v);
export function pay(s, cost = {}) { if (!canPay(s, cost)) return false; for (const [k, v] of Object.entries(cost)) { if (!anyQ(k)) { s.inv[k] -= v; continue } let n = v; for (const x of qKeys(k)) { const t = Math.min(n, s.inv[x] || 0); s.inv[x] -= t; n -= t; if (!n) break } } return true }
export function give(s, items = {}) { for (const [k, v] of Object.entries(items)) s.inv[k] = (s.inv[k] || 0) + v }
export function gainXp(s, n) { s.xp += n; let up = 0; while (s.xp >= xpNeed(s.lv)) { s.xp -= xpNeed(s.lv); s.lv++; up++ } return up }
const stat = (s, k, n = 1) => s.stat[k] = (s.stat[k] || 0) + n;

// ---------- ปลดล็อก: เลเวล + แบบแปลน ----------
// คืน null = ใช้ได้ · หรือ {lv} = ยังล็อก (บอกเหตุผล)
// ผู้ออกแบบ 4 ธ.ค.: ปลดล็อกด้วยเลเวลผู้เล่นอย่างเดียว (เลิกใช้แบบแปลน 📜 · s.bp เก่าเก็บไว้เฉยๆ)
export const TUT_OPEN = new Set(); /* 🎓 v0.61 สอนเล่น: ของที่สอนสร้างก่อนถึงเลเวล (main.js ตั้งตามขั้น) */
export function lockOf(s, item) { if (TUT_OPEN.has(item)) return null; if (item.fix) { const [k, id] = item.fix.split(':'); if (!((k === 'beach' ? s.beach : (s.isl || {})[k]) || {}).fix?.includes(id)) return { fix: item.fix } } if (s.lv < (item.lv || 1)) return { lv: item.lv }; return null }

// ---------- สร้าง / ย้าย / เก็บ ----------
export function canPlace(s, k, x, z, r, ignore) {
  const occ = occupancy(s), [w, d] = dims(k, r);
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
    const tx = x + i, tz = z + j; if (!inside(s, tx, tz)) return false;
    const o = occ.get(key(tx, tz)); if (o && o !== ignore) return false;
  }
  return true;
}
/* ของตกแต่ง 2 ทาง (ผู้ออกแบบ 6 ธ.ค.): 🛒 ร้าน = เหรียญล้วน (แพง: เหรียญเดิม + วัตถุดิบ × MAT_VAL × DECO_MUL) · 🎒 คลัง 🔨 สร้าง = วัตถุดิบล้วน ไม่ใช้เหรียญ */
export const DECO_MUL = 4;
export const decoCoin = k => { const c = BUILD[k].cost || {}; let v = c.coin || 0; for (const [i, n] of Object.entries(c)) if (i !== 'coin') v += n * (MAT_VAL[i] || 3) * DECO_MUL; return Math.max(30, Math.round(v / 10) * 10) };
export const matCost = k => { const c = { ...(BUILD[k].cost || {}) }; delete c.coin; return c };
export const canCraft = k => BUILD[k].cat === 'deco' && Object.keys(matCost(k)).length > 0;
export const costOf = (k, how) => BUILD[k].cat !== 'deco' ? BUILD[k].cost : how === 'mat' ? matCost(k) : { coin: decoCoin(k) };
/* 🔢 สร้างได้กี่หลัง (v0.49): b.max = ตัวเลข หรือ [[lv, n], …] ตามเลเวลผู้เล่น · นับรวมของในคลังของแต่ง */
export const builtN = (s, k) => s.objs.filter(o => o.k === k && (!o.wild || isSite(k))).length + ((s.store || {})[k] || 0);
export const maxOf = (s, k) => { const m = BUILD[k].max ?? (BUILD[k].fix ? 1 : null); /* ✨ v0.77 ของแต่งจากเกาะ = ชิ้นเดียว */ if (m == null) return Infinity; if (typeof m === 'number') return m; let n = 0; for (const [lv, c] of m) if (s.lv >= lv) n = c; return n };
export const atMax = (s, k) => builtN(s, k) >= maxOf(s, k);
export const nextMax = (s, k) => { const m = BUILD[k].max; return Array.isArray(m) ? m.find(([lv]) => s.lv < lv) || null : null }; /* [lv, n] ขั้นถัดไป */
export function place(s, k, x, z, r = 0, how = 'coin') {
  const b = BUILD[k]; if (!b || b.fixed || !buyable(k) || atMax(s, k) || lockOf(s, b) || (how === 'mat' && !canCraft(k)) || !canPlace(s, k, x, z, r)) return null; const c = costOf(k, how); if (!pay(s, c)) return null;
  stat(s, 'built_' + k); const up = gainXp(s, 1), o = add(s, k, x, z, r); if (b.grow) o.at = Date.now(); if (b.cat === 'deco') o.paid = c; return { o, up };
}
export function move(s, id, x, z, r) {
  const o = s.objs.find(q => q.id === id); if (!o || !canPlace(s, o.k, x, z, r, o)) return false;
  Object.assign(o, { x, z, r }); return true;
}
const stJob = (s, o) => { if (s.jobs) delete s.jobs[o.k + ':' + o.id] }; /* 🐾 ที่ผลิตถูกเก็บ/รื้อ = น้องกลับ */
// คอกสัตว์ถูกเก็บ/รื้อ → อาหารในรางคืนกระเป๋า · น้องออกจากคอก (ดู src/pen/logic.js)
function unpen(s, o) {
  stJob(s, o);
  if (o.k === 'field' && o.q && o.q.length) { const j = o.q[0], done = j.end && j.end <= Date.now(); if (done && o.crop) stash(s, { [o.crop]: o.n || 0 }); else for (const [k, v] of Object.entries(j.paid || {})) s.inv[k] = (s.inv[k] || 0) + v; o.q = []; delete o.crop; delete o.n; delete o.at; return } /* 🌱 เก็บ/รื้อแปลง: โตแล้ว = ผักเข้าคลัง · ยังไม่โต = คืนค่าเมล็ด */
  if (o.k === 'granary' && o.q) { o.k = 'shed'; unpen(s, o); o.k = 'granary'; return } /* 🏚️ v0.50 ยุ้งมีคิวอาหาร */
  if (o.k === 'mill' && s.jobs && s.jobs['mill:' + o.id]) { const j = s.jobs['mill:' + o.id]; delete s.jobs['mill:' + o.id]; stash(s, j.got || {}); return } /* 🪵 น้องกลับ · ไม้ที่ค้างเข้าคลัง */
  if ((o.k === 'workbench' || o.k === 'kitchen' || o.k === 'shed' || o.k === 'furnace' || o.k === 'gembench' || o.k === 'jewelbench') && o.q) { /* โต๊ะช่าง: เสร็จแล้ว → ของเข้ากระเป๋า · ยังไม่เสร็จ → คืนวัตถุดิบ */ const now = Date.now(); s.food = s.food || {}; for (const j of o.q) { const R = RECIPES[j.r], done = j.end && j.end <= now, m = done ? j.n || 1 : 1; for (const [k, v] of Object.entries(done ? R.out : j.paid || R.in)) { if (done && !ITEMS[k]) s.food[k] = (s.food[k] || 0) + v * m; else s.inv[k] = (s.inv[k] || 0) + v * m } } delete o.q; stJob(s, o); return }
  if (o.k !== 'pen') return; s.food = s.food || {}; for (const [k, v] of Object.entries(o.food || {})) s.food[k] = (s.food[k] || 0) + v; delete o.food; delete o.pets; delete o.t }
// เซฟเก่า (v0.27.0–0.27.6): โต๊ะครัวนอกบ้าน → 🏚️ ยุ้ง (ที่เดิม ถ้าไม่พอวางใกล้ๆ ไม่มีที่ = เข้าคลังของ) · คืนจำนวนที่เปลี่ยน
export function migKitchen(s) {
  let n = 0; for (const o of s.objs.filter(q => q.k === 'kitchen')) { unpen(s, o); s.objs.splice(s.objs.indexOf(o), 1); n++;
    const at = canPlace(s, 'granary', o.x, o.z, 0) ? [o.x, o.z] : nearFree(s, 'granary', o.x, o.z, 0); if (at) add(s, 'granary', at[0], at[1], 0); else { s.store = s.store || {}; s.store.granary = (s.store.granary || 0) + 1 } }
  if (s.store && s.store.kitchen) { s.store.granary = (s.store.granary || 0) + s.store.kitchen; n += s.store.kitchen; delete s.store.kitchen }
  return n;
}
export function remove(s, id) {
  const i = s.objs.findIndex(q => q.id === id), o = s.objs[i]; if (!o || BUILD[o.k].fixed || BUILD[o.k].site || lastGran(s, o)) return false;
  if (o.crop) return false; // ต้องเก็บผักก่อน
  unpen(s, o); s.objs.splice(i, 1); give(s, o.paid || BUILD[o.k].cost); return true; /* คืนตามที่จ่ายจริง (เหรียญ หรือ วัตถุดิบ) */
}
// ---------- จัดฟาร์ม: เก็บเข้าคลังของตกแต่ง (ไม่คืนเงิน) แล้ววางกลับได้ฟรี ----------
// s.store = { kind: จำนวน } · แปลงที่มีผัก/รังที่มีไข่ เก็บไม่ได้ · ของ fixed (บ้าน กล่องขาย) ย้ายได้แต่เก็บไม่ได้
export const lastGran = (s, o) => o && !!STORES[o.k] && stores(s, o.k).length <= 1; /* ยุ้ง/โรงงานหลังสุดท้ายเก็บ/รื้อไม่ได้ */
export function canStore(o) { return o && !o.deb && !BUILD[o.k].fixed && !BUILD[o.k].site && !o.crop && !o.egg } /* 🌿 v0.70 ที่ทำงานเก็บไม่ได้ (ย้ายได้) */
export function store(s, id) {
  const i = s.objs.findIndex(q => q.id === id), o = s.objs[i]; if (!canStore(o) || lastGran(s, o)) return false;
  unpen(s, o); s.objs.splice(i, 1); s.store = s.store || {}; s.store[o.k] = (s.store[o.k] || 0) + 1; return true;
}
export function unstore(s, k, x, z, r = 0) {
  if (!((s.store || {})[k] > 0) || !canPlace(s, k, x, z, r)) return null;
  s.store[k]--; if (!s.store[k]) delete s.store[k]; const o = add(s, k, x, z, r); /* ในคลังนับรวมใน builtN แล้ว */ if (BUILD[k].grow) o.at = Date.now(); return o;
}

// 🗂️ ช่องจัดฟาร์ม: จำตำแหน่งของทุกชิ้นไว้หลายแบบ · สลับได้ · ซื้อช่องเพิ่มด้วยเหรียญ (LAYOUT_COST)
// แบบ = [{id,k,x,z,r}] · สลับแบบ: จับคู่ id เดิมก่อน แล้วชนิดเดียวกัน (รวมของในคลัง) · ที่ไม่มีที่ลง → เข้าคลัง (หรือหาช่องว่างใกล้ ๆ ถ้าเก็บไม่ได้)
const snap = s => s.objs.filter(o => !o.deb).map(o => ({ id: o.id, k: o.k, x: o.x, z: o.z, r: o.r || 0 }));
export function lays(s) { if (!s.lay) s.lay = { cur: 0, list: [snap(s)] }; return s.lay }
export const layCost = s => LAYOUT_COST[lays(s).list.length - 1] || null;
export function buyLay(s) { const L = lays(s), c = layCost(s); if (!c || !pay(s, c)) return false; L.list.push(snap(s)); return true }
export function saveLay(s) { const L = lays(s); L.list[L.cur] = snap(s) }
export function nearFree(s, k, x, z, r) { for (let d = 0; d < 30; d++) for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) if (Math.max(Math.abs(i), Math.abs(j)) === d && canPlace(s, k, x + i, z + j, r)) return [x + i, z + j]; return null }
export function useLay(s, n, extra = []) { /* extra = ของที่ยกออกมาค้างไว้ (โหมดจัดฟาร์ม) */
  const L = lays(s); if (!L.list[n]) return false; saveLay(s); if (n === L.cur && !extra.length) return true;
  const want = L.list[n], pool = s.objs.filter(o => !o.deb).concat(extra); s.objs = s.objs.filter(o => o.deb); s.store = s.store || {};
  const used = new Set(), put = (o, e) => { if (!canPlace(s, o.k, e.x, e.z, e.r)) return false; Object.assign(o, { x: e.x, z: e.z, r: e.r }); s.objs.push(o); used.add(o); return true };
  const rest = [];
  for (const e of want) { const o = pool.find(q => q.id === e.id && !used.has(q)); if (!(o && put(o, e))) rest.push(e) }
  for (const e of rest) {
    const o = pool.find(q => q.k === e.k && !used.has(q) && !q.crop && !q.egg);
    if (o) { put(o, e); continue }
    if (s.store[e.k] > 0 && canPlace(s, e.k, e.x, e.z, e.r)) { s.store[e.k]--; if (!s.store[e.k]) delete s.store[e.k]; const q = add(s, e.k, e.x, e.z, e.r); if (BUILD[e.k].grow) q.at = Date.now() }
  }
  for (const o of pool) if (!used.has(o)) {
    if (canStore(o)) { unpen(s, o); s.store[o.k] = (s.store[o.k] || 0) + 1; continue }
    const f = canPlace(s, o.k, o.x, o.z, o.r || 0) ? [o.x, o.z] : nearFree(s, o.k, o.x, o.z, o.r || 0) || [o.x, o.z]; o.x = f[0]; o.z = f[1]; s.objs.push(o);
  }
  L.cur = n; L.list[n] = snap(s); return true;
}
// ---------- 🏚️ ยุ้ง: ความจุ (ผู้ออกแบบ 6 ธ.ค.) ----------
export const counted = k => k !== 'coin' && k !== 'gem' && k !== 'sol' && !!ITEMS[k] && !ITEMS[k].isle; /* 🧺 ของเก็บบนเกาะไม่กินช่อง */ /* ✨ v0.73.6 Spirit ไม่กินช่อง */
/* 🥕 ผู้ออกแบบ 8 ธ.ค.: ผักขายไม่ได้แล้ว (ผัก = พลังงานน้อง/ทำอาหาร) */
export const isVeg = k => !!(CROPS[k] || CROPS[(ITEMS[k] || {}).base]);
export const canSell = k => counted(k) && !isVeg(k) && valOf(k) > 0;
export const isCrop = k => !!(CROPS[k] || (ITEMS[k] && (ITEMS[k].base || ITEMS[k].fish))); /* ราคาขายแบบผัก (ปลาด้วย) */
export const isCold = k => !!(ITEMS[k] && (ITEMS[k].fish || ITEMS[k].meat)); /* 🐟 ปลา · v0.67 เก็บที่ 🎣 ท่าน้ำ ชนิดละ 999 ไม่กินช่อง (ไม่มีห้องเย็นแล้ว) */
export const binOf = k => isCold(k) ? 'pier' : isCrop(k) ? 'field' : 'shed'; /* v0.54 ผัก → นับที่ 🌱 แปลง ชนิดละ 999 (ผู้ออกแบบ 8 ธ.ค. · ไม่กินช่อง) · ปลา → ห้องเย็น · อื่นๆ → โรงงานและคลัง */
export const stores = (s, b) => s.objs.filter(o => o.k === b);
export const granaries = s => stores(s, 'granary');
/* v0.49 ที่เก็บแบบเป้: 120 ช่อง · ช่องละ 999 ชิ้น (ของชนิด/เกรดเดียวกัน) · capacity/storedIn นับเป็นช่อง */
const slotsOf = v => Math.ceil(Math.max(0, v || 0) / SLOT_MAX);
export const capacity = (s, b) => stores(s, b).length ? storeCap({ k: b }) : 0;
export const storedIn = (s, b, inv = s.inv) => Object.entries(inv).reduce((a, [k, v]) => a + (counted(k) && binOf(k) === b ? slotsOf(v) : 0), 0);
/* ใส่ของ k ได้อีกกี่ชิ้น (ไม่ใส่ k = ช่องว่าง × 999) */
export const space = (s, b, k) => { if (b === 'field' || b === 'pier') return k ? Math.max(0, SLOT_MAX - (s.inv[k] || 0)) : SLOT_MAX; const free = Math.max(0, capacity(s, b) - storedIn(s, b)) * SLOT_MAX, v = k ? s.inv[k] || 0 : 0; return free + (v % SLOT_MAX ? SLOT_MAX - v % SLOT_MAX : 0) };
export const roomFor = (s, k) => counted(k) ? space(s, binOf(k), k) : Infinity;
/* ของทั้งชุดเข้าคลังได้หมดไหม */
export const fits = (s, items = {}) => { const inv = { ...s.inv }; for (const [k, v] of Object.entries(items)) if (counted(k)) inv[k] = (inv[k] || 0) + v; return Object.keys(items).every(k => !counted(k) || !['field', 'pier'].includes(binOf(k)) || inv[k] <= SLOT_MAX || inv[k] <= (s.inv[k] || 0)) && ['shed'].every(b => storedIn(s, b, inv) <= capacity(s, b) || storedIn(s, b, inv) <= storedIn(s, b)) };
export const valOf = k => CROPS[k] ? CROPS[k].sell : ITEMS[k] && (ITEMS[k].base || ITEMS[k].fish) ? ITEMS[k].sell : MAT_VAL[k] || 1;
/* ⭐ สุ่มคุณภาพตอนเก็บ: คืนขั้น 0–4 */
export const rollQ = (rnd = Math.random) => { let u = rnd(); for (let q = QUAL.length - 1; q > 0; q--) { if (u < QUAL[q].p) return q; u -= QUAL[q].p } return 0 };
/* 🧑‍🌾 คนงานทำ = ไม่ล้นเข้าเป้ (ผู้ออกแบบ 8 ธ.ค.) · noBag(fn) */
let bagOn = false; export function noBag(fn) { return fn() } /* v0.46: ของในฟาร์มเข้าคลังอย่างเดียว (ไม่ล้นเข้าเป้) */
// เก็บเข้ายุ้ง/คลัง: ส่วนที่เกินความจุ → 🎒 เป้ (ผู้ออกแบบ 8 ธ.ค.) → เป้เต็มด้วย = ขายเป็นเหรียญ · คืน { sold, over (ที่ขาย), bag (ที่เข้าเป้) }
export function stash(s, items = {}) {
  let sold = 0; const over = {}, bag = {};
  for (const [k, v] of Object.entries(items)) { if (!counted(k)) { s.inv[k] = (s.inv[k] || 0) + v; continue }
    const keep = Math.min(v, roomFor(s, k)); s.inv[k] = (s.inv[k] || 0) + keep; if (v > keep) { const inB = bagOn ? BC.add(s, k, v - keep) : 0; if (inB) bag[k] = inB; const x = v - keep - inB; if (x) { over[k] = x; sold += x * valOf(k) } } }
  if (sold) s.inv.coin = (s.inv.coin || 0) + sold; return { sold, over, bag };
}
export const storeUpCost = () => null; /* v0.49 ไม่มีขยายที่เก็บ */
export function storeUpgrade(s, id) { const o = s.objs.find(q => q.id === id), c = o && storeUpCost(o); if (!c || !pay(s, c)) return false; o.lv = (o.lv || 0) + 1; return true }
// เซฟเก่า: ยุ้งฟรี · โต๊ะช่าง → 🏭 โรงงานและคลัง (ที่เดิม · คิวไม่หาย) · ไม่มีโรงงานก็ได้ฟรี
export function migStores(s) {
  let n = 0; for (const o of s.objs.filter(q => q.k === 'workbench')) { o.k = 'shed'; const at = canPlace(s, 'shed', o.x, o.z, 0, o) ? [o.x, o.z] : nearFree(s, 'shed', o.x, o.z, 0); o.r = 0;
    if (at) { o.x = at[0]; o.z = at[1] } else { s.objs.splice(s.objs.indexOf(o), 1); unpen(s, { ...o, k: 'workbench' }); s.store = s.store || {}; s.store.shed = (s.store.shed || 0) + 1 } n++ }
  if (s.store && s.store.workbench) { s.store.shed = (s.store.shed || 0) + s.store.workbench; delete s.store.workbench; n++ }
  for (const [b, f, x, z] of [['granary', 'granv', 3, -5], ['shed', 'shedv', -5, -5]]) { if (s[f]) continue; s[f] = 1; if (stores(s, b).length || (s.store || {})[b]) continue; n++; if (!addFree(s, b, x, z)) { s.store = s.store || {}; s.store[b] = (s.store[b] || 0) + 1 } }
  return n + migLimit(s);
}
/* v0.67 เอา ❄️ ห้องเย็นออก (ผู้ออกแบบ 9 ธ.ค.): ปลาเก็บที่ท่าน้ำ · คืน 🪙 ค่าสร้างทุกหลัง (ในฟาร์ม + ในคลังร้าน) · คืนจำนวนที่คืน */
export function migCold(s) { if (s.coldx) return 0; s.coldx = 1; s.coldv = 1; let n = 0;
  for (const o of s.objs.filter(q => q.k === 'cold')) { s.objs.splice(s.objs.indexOf(o), 1); n++ }
  if (s.store && s.store.cold) { n += s.store.cold; delete s.store.cold }
  if (n) give(s, { coin: n * BUILD.cold.cost.coin }); return n }
/* v0.49 สร้างได้จำกัด: เกินจำนวน → คืนค่าสร้าง (ของข้างในไม่หาย: คลังรวมกันอยู่แล้ว · คิวโรงงานคืนของ) · เก็บหลังแรกไว้ */
/* v0.50 เซฟเก่า: เอาคอกออก · อาหารในรางคืนคลัง · คืนค่าสร้าง (คอกแรกฟรี) + ค่าขยายที่จ่ายไป */
export function migPen(s) { if (s.penx) return 0; s.penx = 1; let n = 0, first = true;
  for (const o of s.objs.filter(q => q.k === 'pen')) { unpen(s, o); s.objs.splice(s.objs.indexOf(o), 1); if (!first) give(s, o.paid || BUILD.pen.cost); first = false; for (let i = 0; i < (o.lv || 0); i++) give(s, PEN_UP[i]); n++ }
  if (s.store && s.store.pen) { for (let i = 0; i < s.store.pen; i++) give(s, BUILD.pen.cost); n += s.store.pen; delete s.store.pen } return n }
export function migLimit(s) { if ((s.limv || 0) >= 2) return 0; s.limv = 2; pruneWild(s); let n = 0; /* v0.77 limv 2: ของแต่งเกาะเกินชิ้นเดียว → คืน */
  for (const k of Object.keys(BUILD)) { const m = maxOf(s, k); if (m === Infinity) continue; s.store = s.store || {};
    while (builtN(s, k) > m) { n++; if (s.store[k]) { s.store[k]--; if (!s.store[k]) delete s.store[k] } else { const l = s.objs.filter(o => o.k === k && !o.wild), o = l[l.length - 1]; if (!o) break; unpen(s, o); s.objs.splice(s.objs.indexOf(o), 1); if (o.paid) { give(s, o.paid); continue } } give(s, BUILD[k].cost || {}) } }
  return n }
// 🍀 โชค: สุ่มเหรียญ/เพชรเพิ่ม (ไม่ติดที่เก็บ) · คืน { coin?, gem? } | null
export function luck(s, k, rnd = Math.random) { const L = LUCK[k]; if (!L) return null; const b = {};
  if (L.coin && rnd() < L.coin[0]) b.coin = L.coin[1] + Math.floor(rnd() * (L.coin[2] - L.coin[1] + 1));
  if (L.gem && rnd() < L.gem) { b.gem = 1 + (L.gem2 && rnd() < .3 ? L.gem2 : 0); stat(s, 'luckGem', b.gem) }
  if (!b.coin && !b.gem) return null; give(s, b); return b }
/* v0.46 คลังเต็ม = เก็บไม่ได้ (ไม่ขายทิ้ง) · คืนชื่อที่เก็บที่เต็ม หรือ null */
export const fullFor = (s, items = {}) => { for (const k of Object.keys(items)) if (counted(k) && roomFor(s, k) <= 0) return binOf(k); return null };
export function clearDebris(s, id, rnd = Math.random) {
  const i = s.debris.findIndex(q => q.id === id), d = s.debris[i]; if (!d) return null; const fb = fullFor(s, DEBRIS[d.k].give); if (fb) return { full: fb };
  s.debris.splice(i, 1); const D = DEBRIS[d.k], st = stash(s, D.give); stat(s, 'clear'); if (d.k !== 'weed') stat(s, 'clearHard');
  return { give: D.give, sold: st.sold, luck: luck(s, d.k, rnd), up: gainXp(s, D.xp) };
}

// ---------- ปลูก / เก็บ / ขาย ----------
/* 🌱 v0.50 แปลง = ที่ผลิต (ผู้ออกแบบ 8 ธ.ค.): ปลูก = งานในคิว o.q[0] (น้องเร่ง · หมดแรง = หยุด) · tot = งานทั้งหมด (ms ที่ความเร็ว 1) · sp = ความเร็วล่าสุด */
const gj = o => o.k === 'field' && o.q && o.q[0];
export const stage = (o, now = Date.now()) => { const j = gj(o); if (j) { if (fieldDone(o, now) > 0) return 1; const n = j.n || 1, per1 = (j.tot || 1) / n, rem = j.end ? (j.end - now) * (j.sp || 1) : j.left || per1, r1 = rem - per1 * (n - 1); return Math.max(0, Math.min(1, 1 - r1 / per1)) } /* โตแล้วอย่างน้อย 1 ต้น = แปลงสุก · ยังไม่มี = ความคืบหน้าต้นแรก */ return o.crop && o.at != null ? Math.min(1, (now - o.at) / (CROPS[o.crop].sec * 1000)) : 0 };
export const left = (o, now = Date.now()) => { const j = gj(o); if (j) return j.end ? Math.max(0, (j.end - now) / 1000) : Infinity; return Math.max(0, CROPS[o.crop].sec - (now - o.at) / 1000) };
export const isField = o => !!o && (o.k === 'plot' || o.k === 'field');
export const plotN = o => BUILD[o.k].n || 1; /* ต้นต่อแปลง: 3×3 = 9 */
export const seedCost = (o, crop) => CROPS[crop].seed * plotN(o);
export function plant(s, id, crop, now = Date.now()) {
  const o = s.objs.find(q => q.id === id), c = CROPS[crop];
  if (!isField(o) || o.crop || !c || lockOf(s, c) || !pay(s, { coin: seedCost(o, crop) })) return false;
  o.crop = crop; o.at = now; o.n = plotN(o); stat(s, 'plant'); return true;
}
/* 🌱 v0.50.1 แปลงผลิตต่อเนื่อง: ชุดที่เสร็จของงาน (ทีละต้น) · ใช้ทั้งภาพแปลงและ CR.doneN */
export function fieldDone(o, now = Date.now()) { const j = o.q && o.q[0]; if (!j) return 0; const n = j.n || 1, per1 = (j.tot || 1) / n; if (j.end) { if (j.end <= now) return n; return Math.max(0, n - Math.ceil((j.end - now) * (j.sp || 1) / per1 - 1e-6)) } return Math.max(0, n - Math.ceil((j.left || 0) / per1 - 1e-6)) }
/* เก็บ n ต้นจากแปลง (สุ่มเกรดทีละต้น · คลังเต็ม = หยุด) · ไม่แตะงาน */
export function harvestN(s, crop, k, rnd = Math.random) { const got = {}; let n = 0, best = 0, full = false;
  for (let i = 0; i < k; i++) { const q = rollQ(rnd), key = qKey(crop, q); if (roomFor(s, key) < 1) { full = true; break } give(s, { [key]: 1 }); got[key] = (got[key] || 0) + 1; n++; if (q > best) best = q; if (q) stat(s, 'q' + q) }
  if (n) stat(s, 'harvest', n); const x = CROPS[crop].xp * n / (BUILD.field.n || 9) + (s.xpr || 0), xi = Math.floor(x); s.xpr = x - xi; return { n, got, full, up: xi ? gainXp(s, xi) : 0 } } /* EXP ต่อต้น = 1/9 ของทั้งแปลง (เศษสะสม s.xpr) */
/* เก็บทั้งแปลง: สุ่มเกรดทีละต้น · ยุ้งรับไม่หมด = เก็บเท่าที่ใส่ได้ ที่เหลือค้างในแปลง (o.n) · คืน { crop, n, got {key:n}, q (เกรดดีสุด), left, full?, up } */
export function harvest(s, id, now = Date.now(), rnd = Math.random) {
  const o = s.objs.find(q => q.id === id); if (!o || !o.crop || stage(o, now) < 1) return null; const c = o.crop, got = {}; let n = 0, best = 0, full = false;
  for (let i = o.n || 1; i > 0; i--) { const q = rollQ(rnd), key = qKey(c, q); if (roomFor(s, key) < 1) { full = true; break } give(s, { [key]: 1 }); got[key] = (got[key] || 0) + 1; n++; if (q > best) best = q; if (q) stat(s, 'q' + q) }
  if (!n) return { full: 'field' };
  o.n = (o.n || 1) - n; if (o.n <= 0) { delete o.crop; delete o.at; delete o.n } stat(s, 'harvest', n);
  return { crop: c, n, got, q: best, key: qKey(c, best), left: o.n || 0, full: full ? 'field' : null, up: gainXp(s, CROPS[c].xp * n) };
}
/* v0.49 เซฟเก่า: แปลง 1×1 → คืนเงิน (ผักที่ปลูกอยู่เข้ายุ้ง) + แปลง 3×3 ฟรี 1 แปลง */
export function migField(s) { if (s.fldv) return 0; s.fldv = 1; let n = 0; const items = {};
  for (const o of s.objs.filter(q => q.k === 'plot')) { if (o.crop) items[o.crop] = (items[o.crop] || 0) + 1; s.objs.splice(s.objs.indexOf(o), 1); give(s, BUILD.plot.cost); n++ }
  if (s.store && s.store.plot) { give(s, { coin: BUILD.plot.cost.coin * s.store.plot }); n += s.store.plot; delete s.store.plot }
  stash(s, items); if (!addFree(s, 'field', -5, 0)) { s.store = s.store || {}; s.store.field = (s.store.field || 0) + 1 } return n || 1 }
export function sellAll(s) {
  let coin = 0, n = 0;
  for (const k of Object.keys(s.inv)) { const q = s.inv[k] || 0; if (q && isCrop(k) && !isVeg(k)) { coin += q * valOf(k); n += q; s.inv[k] = 0 } }
  if (n) { give(s, { coin }); stat(s, 'sold', n) } return { coin, n };
}
export const readyCount = (s, now = Date.now()) => s.objs.filter(o => o.crop && stage(o, now) >= 1).reduce((a, o) => a + (o.n || 1), 0);

// ---------- ต้นไม้ตัดได้: โต → ตัด → งอกใหม่ ----------
export const treeStage = (o, now = Date.now()) => Math.min(1, (now - (o.at || 0)) / (BUILD[o.k].grow * 1000));
export const treeLeft = (o, now = Date.now()) => Math.max(0, BUILD[o.k].grow - (now - (o.at || 0)) / 1000);
export function chop(s, id, now = Date.now(), rnd = Math.random) {
  const o = s.objs.find(q => q.id === id); if (!o || !BUILD[o.k].grow || treeStage(o, now) < 1) return null;
  const b = BUILD[o.k], fb = fullFor(s, b.give); if (fb) return { full: fb }; o.at = now; const st = stash(s, b.give); stat(s, 'chop'); return { give: b.give, sold: st.sold, luck: luck(s, o.k, rnd), up: gainXp(s, b.xp) };
}
// ---------- ของงอกใหม่เอง (หญ้า หิน ต้นไม้เล็ก) ----------
// คิดย้อนหลังตามเวลาที่ผ่านไป · ช่องว่างใดก็ได้ในฟาร์ม ยกเว้นช่องที่ชาวสวนยืน และหน้าประตู
export function regrow(s, now = Date.now(), rnd = Math.random) {
  if (!s.rg) s.rg = now;
  let due = Math.floor((now - s.rg) / (REGROW_SEC * 1000)); if (due <= 0) return 0;
  s.rg += due * REGROW_SEC * 1000; due = Math.min(due, Math.max(0, REGROW_MAX - s.debris.length)); if (!due) return 0; /* v0.71 เกาะใหญ่ขึ้น: งอกเองไม่เกิน REGROW_MAX ชิ้น */
  let n = 0;
  const occ = occupancy(s), free = [], me = (s.pos || [0, 0]).map(Math.floor), gz = gateZ(s);
  for (const [cx, cz] of s.chunks) { const [x0, z0] = chunkMin(cx, cz); for (let x = x0; x < x0 + CH; x++) for (let z = z0; z < z0 + CH; z++) if (!occ.has(key(x, z)) && !(Math.abs(x - me[0]) <= 1 && Math.abs(z - me[1]) <= 1) && !(Math.abs(x + .5) < 1.5 && z === gz - 1)) free.push([x, z]) }
  /* ห้ามงอกจนปิดทาง: ทุกชิ้น (บ้าน แปลง คอก …) ที่ชาวสวนเดินไปถึงได้ ต้องยังไปถึงได้ (BFS จากตัวชาวสวน) */
  const rings = s.objs.map(o => around(s, o).map(([x, z]) => key(x, z))), reach = () => { const seen = new Set([key(...me)]), qu = [me];
    while (qu.length) { const [cx, cz] = qu.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, nz = cz + dz, nk = key(nx, nz); if (!seen.has(nk) && walkable(s, nx, nz, occ)) { seen.add(nk); qu.push([nx, nz]) } } } return seen };
  const r0 = reach(), need = rings.filter(r => r.some(k => r0.has(k)));
  for (let i = 0; i < due && free.length;) {
    const [x, z] = free.splice(Math.floor(rnd() * free.length), 1)[0]; occ.set(key(x, z), { deb: 1 }); { const r = reach(); if (!need.every(q => q.some(k => r.has(k)))) { occ.delete(key(x, z)); continue } } i++; let v = rnd(), k = 'weed';
    for (const [kk, w] of REGROW_MIX) { if ((v -= w) < 0) { k = kk; break } }
    s.debris.push({ id: ++s.seq, deb: 1, rg: 1, k, x, z }); n++;
  }
  return n;
}

// ---------- ขยายฟาร์ม ----------
// แปลงรอบๆ ในตาราง 3×3 · ok = ซื้อได้ (ติดขอบกับแปลงที่มี) · มุมต้องมีแปลงข้างๆ ก่อน
const isBase = c => BASE_CHUNKS.some(b => b[0] === c[0] && b[1] === c[1]);
export const expandN = s => s.chunks.filter(c => !isBase(c)).length; /* ขยายไปแล้วกี่แปลง (นอกเกาะเริ่ม) */
export const EXPAND_MAX = EXPAND_SOD.length;
export const expandCost = s => EXPAND_SOD[expandN(s)] ? { sod: EXPAND_SOD[expandN(s)] } : null; /* v0.71 ดินถมอย่างเดียว */
export const expandLv = s => EXPAND_LV[expandN(s)] || 0;
export const expandLock = s => s.lv < expandLv(s) ? { lv: expandLv(s) } : null;
export function expandSlots(s) {
  const out = [];
  for (let cx = GRID.x[0]; cx <= GRID.x[1]; cx++) for (let cz = GRID.z[0]; cz <= GRID.z[1]; cz++) {
    if (owns(s, cx, cz)) continue;
    const ok = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => owns(s, cx + a, cz + b));
    out.push({ c: [cx, cz], ok });
  }
  return out;
}
export function expandAt(s, cx, cz, rnd = Math.random) {
  const slot = expandSlots(s).find(q => q.c[0] === cx && q.c[1] === cz), cost = expandCost(s);
  if (!slot || !slot.ok || !cost || expandLock(s) || !pay(s, cost)) return false;
  s.chunks.push([cx, cz]); spawnDebris(s, cx, cz, DEBRIS_PER_CHUNK, rnd); return true;
}
// เซฟเก่า (ขยายแบบ 12 → 16 → 20) → แปลงเป็นระบบแปลง: ให้แปลง 4 ทิศที่ครอบพื้นที่เดิม
export function migrate(s) {
  if (!s) return s;
  if (!s.rg) s.rg = Date.now();
  if (s.inv && s.inv.gem == null) s.inv.gem = 100; /* 💎 เริ่มต้น (เซฟเก่าก่อน v0.15) */
  if (!s.chunks) {
    s.chunks = [[0, 0]]; if ((s.size || 12) > 12) s.chunks.push([0, -1], [1, 0], [0, 1], [-1, 0]);
    delete s.size; s.debris = s.debris.filter(d => inside(s, d.x, d.z)); s.objs = s.objs.filter(o => foot(o).every(([x, z]) => inside(s, x, z)));
  }
  // ไม่มีรังฟักไข่แล้ว (ผู้ออกแบบ 4 ธ.ค.: ไข่ = กาชา ซื้อแล้วเปิดเลย) · ไข่ในรัง → คืนเข้ากระเป๋าไข่ · รังที่ซื้อเพิ่ม (เกิน 1 รังฟรี) คืนของตามราคา
  { const nests = s.objs.filter(o => o.k === 'nest'), stored = (s.store || {}).nest || 0;
    if (nests.length || stored) { s.eggs = s.eggs || {}; for (const o of nests) if (o.egg) s.eggs[o.egg] = (s.eggs[o.egg] || 0) + 1;
      const extra = Math.max(0, nests.length + stored - 1); if (extra) give(s, { coin: 200 * extra, wood: 5 * extra, fiber: 5 * extra });
      s.objs = s.objs.filter(o => o.k !== 'nest'); if (s.store) delete s.store.nest } }
  if (s.chunks && !s.islv) { s.islv = 1; for (const c of BASE_CHUNKS) if (!owns(s, ...c)) { s.chunks.push([...c]); if (s.objs.every(o => BUILD[o.k])) spawnDebris(s, c[0], c[1], BASE_DEBRIS, Math.random) } } /* 🏝️ v0.71 เกาะเริ่ม 2×3 แปลง */
  return s;
}

// ---------- เควสสอนเล่น ----------
/* เควสตาม id (s.qd = ทำแล้ว · s.qa = เควสที่ถึงคิวแล้ว) · auto: ถึงคิวแล้วเคยทำอยู่แล้ว = ข้ามเงียบๆ · skip: ข้ามเสมอ */
export function questMig(s) { if (s.qd) return; s.qd = QUEST_OLD.slice(0, s.q || 0); s.wk = 1; /* เซฟเก่ามีชาวสวนทำงานเองอยู่แล้ว */ if (s.isl && Object.keys(s.isl).length) s.boat = 1 }
export function quest(s) { questMig(s);
  for (const q of QUESTS) { if (s.qd.includes(q.id)) continue;
    if ((q.skip && q.skip(s)) || (q.auto && !s.qv2 && s.qa !== q.id && q.ok(s) && !q.wk)) /* v0.60.2 ผู้เล่นใหม่ (qv2) ไม่ข้ามเงียบ: ทำล่วงหน้า = ขึ้นรับรางวัลเลย */ { s.qd.push(q.id); continue }
    s.qa = q.id; return q }
  return null }
export function claimQuest(s) { const q = quest(s); if (!q || !q.ok(s)) return null; s.qd.push(q.id); s.q = s.qd.length; if (q.wk) s.wk = 1; give(s, q.give); return q }

// ---------- หาทางเดิน (BFS บนช่อง) ไปยังช่องข้างเป้าหมาย ----------
export function pathTo(s, from, targets) {
  const occ = occupancy(s), goal = new Set(targets.map(([x, z]) => key(x, z)));
  const start = key(...from), prev = new Map([[start, null]]), qu = [from];
  while (qu.length) {
    const c = qu.shift(), ck = key(...c);
    if (goal.has(ck)) { const out = []; for (let k = ck; k; k = prev.get(k)) out.unshift(k.split(',').map(Number)); return out }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = [c[0] + dx, c[1] + dz], nk = key(...n);
      if (!prev.has(nk) && (walkable(s, ...n, occ) || goal.has(nk))) { prev.set(nk, ck); qu.push(n) }
    }
  }
  return null;
}
// ช่องรอบของชิ้นหนึ่ง (ที่ยืนแตะได้)
export function around(s, o) {
  const t = o.deb ? [[o.x, o.z]] : foot(o), set = new Set(t.map(([x, z]) => key(x, z))), out = [];
  for (const [x, z] of t) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(x + dx, z + dz); if (!set.has(k)) out.push([x + dx, z + dz]) }
  return out;
}
