// KEALEE FARM · ⛏️ ตรรกะเหมือง (ไม่มีภาพ · ผู้ออกแบบ 8 ธ.ค.)
// s.mine = { deep: ชั้นลิฟต์ลึกสุดที่ปลดแล้ว (0/5/10…) · best: ชั้นลึกสุดที่เคยถึง · cur: { f, seed, dug: [ช่อง], dead: [มอนสเตอร์] } (ชั้นที่ค้างอยู่ · ออกแล้วกลับมาต่อได้) }
// ชั้น = ตาราง ROOM.w × ROOM.d สุ่มจาก seed · layout(f, seed) → { cells, lad, mobs, elev } · ขุด dig() ใช้ ⚡ → ของ + ดรอป · บันได down() · ลิฟต์ goFloor()
import { MINE, ROCK, DEEP_SEC, hardP, oreP, oresOf, DROP, MOB, ROOM, bandOf, oreQMul, oreKeys } from '../data/mine.js';
import { QUAL, qKey } from '../data/farm.js';
import * as BC from '../bag/core.js';
import { gainXp, give } from '../farm/logic.js';
import * as E from '../energy/logic.js';
import { PICKS } from '../data/smelt.js';

const W = ROOM.w, D = ROOM.d;
export const idx = (x, z) => z * W + x, xy = i => [i % W, Math.floor(i / W)];
export function ensure(s) { if (!s.mine) s.mine = { deep: 0, best: 0, cur: null }; const m = s.mine; m.deep = m.deep || 0; m.best = m.best || 0; return m }
const stat = (s, k, n = 1) => { s.stat = s.stat || {}; s.stat[k] = (s.stat[k] || 0) + n };
export const isOpen = s => (s.lv || 1) >= MINE.lv;
const rng = seed => { let i = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => (i = (i * 16807) % 2147483647) / 2147483647 };
export const hasElev = f => f === 1 || f % MINE.elev === 0;
/* ชั้นลิฟต์ที่ไปได้ (ชั้น 1 + ทุก 5 ชั้นที่เคยถึง) */
export const stops = s => [1, ...Array.from({ length: Math.floor(ensure(s).deep / MINE.elev) }, (_, i) => (i + 1) * MINE.elev)];
/* ---------- สร้างชั้น ---------- */
const cache = new Map();
export function layout(f, seed) {
  const key = f + ':' + seed; if (cache.has(key)) return cache.get(key); const r = rng(seed * 131 + f * 7919), band = bandOf(f), cells = new Array(W * D).fill(null);
  const free = new Set([idx(...MINE.entry), idx(MINE.entry[0] - 1, D - 1), idx(MINE.entry[0] + 1, D - 1), idx(MINE.entry[0], D - 2)]); if (hasElev(f)) { free.add(idx(...MINE.elevAt)); free.add(idx(MINE.elevAt[0], D - 2)) }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const i = idx(x, z); if (free.has(i) || z === D - 1 || r() > MINE.fill) continue;
    const u = r(); let k = 'stone', ore; if (u < oreP(f)) { k = 'ore'; const pool = r() < .75 || band === 0 ? oresOf(band) : oresOf(band - 1); ore = pool[Math.floor(r() * pool.length) % pool.length] } else if (u < oreP(f) + hardP(f)) k = 'hard';
    cells[i] = ore ? { k, ore, v: Math.floor(r() * 3) } : { k, v: Math.floor(r() * 3) } }
  /* บันได: ใต้หินธรรมดา/แข็งก้อนหนึ่งในครึ่งบน (ไกลทางเข้า) · ชั้นสุดท้ายไม่มี */
  let lad = -1; if (f < MINE.floors) { const c = cells.map((q, i) => q && q.k !== 'ore' && xy(i)[1] < D - 3 ? i : -1).filter(i => i >= 0), far = c.filter(i => xy(i)[1] < D / 2); const pick = far.length ? far : c; lad = pick.length ? pick[Math.floor(r() * pick.length) % pick.length] : idx(4, 1); if (!cells[lad]) cells[lad] = { k: 'stone', v: 0 } }
  /* มอนสเตอร์: อยู่บนช่องว่าง */
  const mobs = []; if (f >= MOB.from) { const n = (r() < MOB.p1 ? 1 : 0) + (r() < MOB.p2 ? 1 : 0), pool = MOB.pool[band], empty = cells.map((q, i) => !q && !free.has(i) && xy(i)[1] < D - 2 ? i : -1).filter(i => i >= 0);
    for (let j = 0; j < n && empty.length; j++) { const i = empty.splice(Math.floor(r() * empty.length) % empty.length, 1)[0]; mobs.push({ id: j, k: pool[Math.floor(r() * pool.length) % pool.length], lv: MOB.lv(f), tier: MOB.tier(f), at: i }) } }
  const L = { f, band, cells, lad, mobs, elev: hasElev(f) }; cache.set(key, L); if (cache.size > 40) cache.delete(cache.keys().next().value); return L;
}
/* ---------- สถานะชั้นปัจจุบัน ---------- */
export const cur = s => ensure(s).cur;
export function enter(s, f = 1, seed = Date.now() % 1e6) { const m = ensure(s); if (f !== 1 && !stops(s).includes(f)) return null; m.cur = { f, seed, dug: [], dead: [] }; reach(s, f); stat(s, 'mine'); return m.cur }
function reach(s, f) { const m = ensure(s); if (f > m.best) m.best = f; if (f % MINE.elev === 0 && f > m.deep) { m.deep = f; return true } return false }
export const floor = s => { const c = cur(s); return c && layout(c.f, c.seed) };
/* ช่องนี้มีหินไหม (ยังไม่ขุด) */
export function rock(s, i) { const c = cur(s), L = floor(s); return L && L.cells[i] && !c.dug.includes(i) ? L.cells[i] : null }
export const walk = (s, x, z) => x >= 0 && z >= 0 && x < W && z < D && !rock(s, idx(x, z));
export const ladderOpen = s => { const c = cur(s), L = floor(s); return !!(L && L.lad >= 0 && c.dug.includes(L.lad)) };
/* ⛏️ อีเต้อ (src/data/smelt.js): s.mine.pick 0–5 → เร็วขึ้น · ⚡ น้อยลง · แร่คู่ · 💎 */
export const pickLv = s => Math.max(0, Math.min(PICKS.length - 1, ensure(s).pick || 0)), pick = s => PICKS[pickLv(s)];
const enK = (s, k) => k === 'hard' ? pick(s).hardEn : k === 'ore' ? pick(s).oreEn : ROCK[k].en;
export const secOf = (s, i) => { const q = rock(s, i), L = floor(s); return q ? ROCK[q.k].sec * (q.k === 'ore' ? 1 + L.band * .2 : 1) * (1 + DEEP_SEC * L.f) * pick(s).sec : 0 };
export const enOf = (s, i) => { const q = rock(s, i); return q ? enK(s, q.k) : 0 };
/* ขุดได้ไหม: มีหิน · ⚡ พอ */
/* ขุดได้ไหม: มีหิน · ⚡ พอ · 🎒 เป้มีที่ (ผู้ออกแบบ 8 ธ.ค.: ของในเหมืองเข้าเป้ · กลับฟาร์มย้ายเข้าคลังเอง) */
export function canDig(s, i) { const q = rock(s, i); if (!q) return { ok: false, why: 'ไม่มีหิน' }; const en = enK(s, q.k); if (!E.has(s, en)) return { ok: false, why: 'en', need: en };
  if (!BC.fitsAny(s, q.k === 'ore' ? oreKeys(q.ore) : Object.keys(ROCK[q.k].give))) return { ok: false, why: 'bag' }; return { ok: true } }
/* ⭐ เกรดแร่: QUAL[q].p × mul */
export const rollOreQ = (rnd, mul) => { let u = rnd(); for (let q = QUAL.length - 1; q > 0; q--) { const p = QUAL[q].p * mul; if (u < p) return q; u -= p } return 0 };
/* ⛏️ ขุดเสร็จ: หัก ⚡ · ของ (+ ถ่านหิน · แร่มีเกรด) เข้า 🎒 เป้ (ไม่พอที่ = lost) · 🪙 💎 เข้ากระเป๋าเงิน · 💠 เข้าเป้ · เจอบันได */
export function dig(s, i, rnd = Math.random) {
  if (!canDig(s, i).ok) return null; const q = rock(s, i), c = cur(s), L = floor(s), R = ROCK[q.k], P = pick(s); E.use(s, enK(s, q.k)); c.dug.push(i);
  const got = { ...R.give }; let g = 0; if (q.k === 'ore') { g = rollOreQ(rnd, oreQMul(L.band, pickLv(s))); got[qKey(q.ore, g)] = rnd() < .25 + L.band * .03 + P.dbl ? 2 : 1 }
  if (R.coal && rnd() < R.coal) got.coal = (got.coal || 0) + 1;
  const luck = {}; if (rnd() < DROP.coin.p) luck.coin = DROP.coin.n(L.f); if (rnd() < DROP.gem.p(L.f) * P.gem) luck.gem = DROP.gem.n(); if (rnd() < DROP.spirit.p(L.f)) luck.spirit = DROP.spirit.n();
  const lost = BC.addAll(s, { ...got, ...(luck.spirit ? { spirit: luck.spirit } : {}) }); if (luck.coin || luck.gem) give(s, { coin: luck.coin || 0, gem: luck.gem || 0 });
  stat(s, 'dig'); if (q.k === 'ore') stat(s, 'ore'); if (g) stat(s, 'oq' + g); if (luck.gem) stat(s, 'mgem');
  return { k: q.k, got, q: g, luck, lost, lad: i === L.lad, up: gainXp(s, R.xp) };
}
/* 🪜 ลงชั้นถัดไป (ต้องเปิดบันไดแล้ว) · ถึงชั้นลิฟต์ = ปลดจุดเซฟ */
export function down(s, seed = Date.now() % 1e6) { const c = cur(s); if (!c || !ladderOpen(s) || c.f >= MINE.floors) return null; const f = c.f + 1; ensure(s).cur = { f, seed, dug: [], dead: [] }; const unlock = reach(s, f); return { f, unlock } }
/* 🛗 ลิฟต์: ไปชั้นที่ปลดแล้ว */
export const goFloor = (s, f, seed) => stops(s).includes(f) ? enter(s, f, seed) : null;
/* ออกจากเหมือง = ชั้นที่ค้างหายเสมอ (ผู้ออกแบบ 8 ธ.ค.) · เข้าใหม่ได้ที่ชั้น 1 หรือชั้นลิฟต์ที่ปลดแล้ว (หิน/บันไดสุ่มใหม่) */
export const leave = s => { ensure(s).cur = null };
/* 👾 มอนสเตอร์ที่ยังอยู่ · ชนะแล้ว kill */
export const mobs = s => { const c = cur(s), L = floor(s); return L ? L.mobs.filter(m => !c.dead.includes(m.id)) : [] };
export function kill(s, id) { const c = cur(s); if (c && !c.dead.includes(id)) c.dead.push(id); stat(s, 'mkill') }
/* ของจากมอนสเตอร์: แร่ของช่วงนี้ 1 ก้อน (main.js ใส่เป้) */
export const mobDrop = s => { const L = floor(s), o = oresOf(L ? L.band : 0); return { [o[0]]: 1 } };
