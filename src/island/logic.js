// KEALEE FARM · ตรรกะเกาะผจญภัย (ไม่มีภาพ · ทดสอบใน node ได้) · ข้อมูล src/data/islands.js
// s.isl = { items: { ของ: จำนวน }, [kid]: { fog: hex (ช่องที่เปิดแล้ว), used: [id อุปสรรคที่ใช้ของแล้ว], chest: [id], frag, pos: [x,z]|null, got: [ด่านที่รับของแล้ว] } }
// s.hpf = { petId: เลือดที่เหลือ 0–1 } (ไม่มี = เต็ม) · เลือดค้างข้ามการต่อสู้ · ฟื้นเฉพาะตอนอยู่ฟาร์ม (healTick) หรือป้อนอาหาร
import { ISLANDS, ITEMS, FRAG_AT, FRAG_NEED, WALK_R, OBS_R, FOG_R, HEAL_SEC, CHEST_GIVE, HEAL_FOOD } from '../data/islands.js';
import { KINGDOMS, STAGES, mobOf, mobKinds } from '../data/stages.js';
import { SPECIES } from '../data/pets.js';
import { FOES } from '../data/battle.js';
import * as SL from '../stage/logic.js';
import * as BC from '../bag/core.js';
import { COZY } from '../core/cozy.js';
import { IMATS, GATHER_N, fixCost } from '../data/islemats.js';

export const has = kid => !!ISLANDS[kid];
// ---------- ตาราง (คำนวณครั้งเดียวต่อเกาะ) ----------
const G = {};
const dSeg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
export function grid(kid) {
  if (G[kid]) return G[kid];
  const I = ISLANDS[kid], W = Math.round(I.hx * 2), H = Math.round(I.hz * 2), walk = new Uint8Array(W * H), segs = [];
  for (const p of I.paths) for (let i = 0; i < p.length - 1; i++) segs.push([p[i], p[i + 1]]);
  const g = { W, H, walk, segs, cx: i => -I.hx + (i % W) + .5, cz: i => -I.hz + Math.floor(i / W) + .5, at: (x, z) => { const ix = Math.floor(x + I.hx), iz = Math.floor(z + I.hz); return ix < 0 || iz < 0 || ix >= W || iz >= H ? -1 : iz * W + ix } };
  for (let i = 0; i < W * H; i++) { const x = g.cx(i), z = g.cz(i); if (segs.some(([a, b]) => dSeg(x, z, a, b) <= WALK_R)) walk[i] = 1 }
  g.obsCells = {}; for (const o of I.obs) g.obsCells[o.id] = [...walk.keys()].filter(i => walk[i] && Math.hypot(g.cx(i) - o.at[0], g.cz(i) - o.at[1]) < OBS_R);
  return (G[kid] = g);
}
// ---------- เซฟ ----------
export function ensure(s, kid) {
  s.isl = s.isl || { items: {} }; s.hpf = s.hpf || {};
  if (kid && ISLANDS[kid] && !s.isl[kid]) { s.isl[kid] = { fog: '', used: [], chest: [], frag: 0, pos: null, got: [] }; migrate(s, kid) }
  return kid ? s.isl[kid] : s.isl;
}
// เซฟเก่า (ผ่านด่านแบบเดิมแล้ว) → ได้ของ/เศษแผนที่ของด่านที่ผ่าน · อุปสรรคที่กั้นด่านเหล่านั้นเปิด · หมอกเปิดทุกช่องที่เดินถึงได้
function migrate(s, kid) {
  const I = ISLANDS[kid], k = s.isl[kid]; let top = 0;
  for (let n = 1; n <= 10; n++) if (SL.best(s, kid, n)) { top = Math.max(top, n); grant(s, kid, n) }
  if (!top) return;
  for (const o of I.obs) if (o.to && o.to <= top && SL.best(s, kid, o.to)) { k.used.push(o.id); for (const it of o.need || []) if (!ITEMS[it].tool) take(s, it) }
  const R = reach(s, kid, I.start); for (const i of R) setFog(k, i);
}
const take = (s, it) => { const b = s.isl.items; if (b[it] > 0) b[it]--; if (!b[it]) delete b[it] };
// ผ่านด่าน n ครั้งแรก → ของ + เศษแผนที่ (เรียกหลัง SL.record) · คืน { item, frag } | null (รับไปแล้ว)
export function grant(s, kid, n) {
  const k = ensure(s, kid), I = ISLANDS[kid]; if (!I || k.got.includes(n)) return null; k.got.push(n);
  const item = I.rew[n] || null, b = s.isl.items; if (item && !(ITEMS[item].tool && b[item])) b[item] = (b[item] || 0) + 1;
  const frag = FRAG_AT.includes(n); if (frag) k.frag = Math.min(FRAG_NEED, k.frag + 1);
  return { item, frag };
}
export const items = s => ensure(s).items;
// ---------- อุปสรรค ----------
export const obs = (kid, id) => ISLANDS[kid].obs.find(o => o.id === id);
export const isOpen = (s, kid, id) => { const o = obs(kid, id); return ensure(s, kid).used.includes(id) || (!!o.open && SL.best(s, kid, o.open) > 0) };
// ใช้ได้ไหม · els = ธาตุของน้องในทีม · คืน { ok, miss: [ของที่ขาด], el (ธาตุที่ขาด) }
export function check(s, kid, id, els = []) {
  const o = obs(kid, id); if (isOpen(s, kid, id)) return { ok: false, done: true, miss: [] };
  if (o.open) return { ok: false, shortcut: o.open, miss: [] };
  const miss = (o.need || []).filter(it => !(items(s)[it] > 0)), noEl = o.el && !els.includes(o.el) ? o.el : null;
  return { ok: !miss.length && !noEl, miss, el: noEl };
}
export function use(s, kid, id, els = []) {
  const c = check(s, kid, id, els); if (!c.ok) return c;
  const o = obs(kid, id); for (const it of o.need || []) if (!ITEMS[it].tool) take(s, it); ensure(s, kid).used.push(id); return c;
}
// ---------- เดิน (ตาราง 4 ทิศ · อุปสรรคที่ยังไม่เปิดกั้นทาง) ----------
export function blocked(s, kid) {
  const g = grid(kid), b = new Uint8Array(g.W * g.H); for (let i = 0; i < b.length; i++) b[i] = g.walk[i] ? 0 : 1;
  for (const o of ISLANDS[kid].obs) if (!isOpen(s, kid, o.id)) for (const i of g.obsCells[o.id]) b[i] = 1;
  return b;
}
const nb = (g, i) => { const x = i % g.W, o = []; if (x > 0) o.push(i - 1); if (x < g.W - 1) o.push(i + 1); if (i >= g.W) o.push(i - g.W); if (i < g.W * (g.H - 1)) o.push(i + g.W); return o };
// ช่องที่เดินถึงได้จากจุด p
export function reach(s, kid, p) {
  const g = grid(kid), b = blocked(s, kid), st = g.at(...p), seen = new Set(); if (st < 0 || b[st]) return seen;
  const q = [st]; seen.add(st); while (q.length) { const i = q.shift(); for (const j of nb(g, i)) if (!b[j] && !seen.has(j)) { seen.add(j); q.push(j) } } return seen;
}
// ช่องที่เดินได้ใกล้ p ที่สุด (สำหรับจุดที่อยู่บนอุปสรรค/จุดด่าน → ยืนข้างๆ)
export function near(s, kid, p, from) {
  const g = grid(kid), R = reach(s, kid, from); let best = -1, bd = 1e9; for (const i of R) { const d = Math.hypot(g.cx(i) - p[0], g.cz(i) - p[1]); if (d < bd) { bd = d; best = i } }
  return best < 0 ? null : { i: best, x: g.cx(best), z: g.cz(best), d: bd };
}
// หาทาง (BFS) จาก a → b · คืนรายการจุด [[x,z],…] | null
export function route(s, kid, a, b) {
  const g = grid(kid), bl = blocked(s, kid), st = g.at(...a), en = g.at(...b); if (st < 0 || en < 0 || bl[en]) return null;
  const prev = new Int32Array(g.W * g.H).fill(-2); prev[st] = -1; const q = [st];
  while (q.length) { const i = q.shift(); if (i === en) break; for (const j of nb(g, i)) if (!bl[j] && prev[j] === -2) { prev[j] = i; q.push(j) } }
  if (prev[en] === -2) return null; const out = []; for (let i = en; i !== -1; i = prev[i]) out.unshift([g.cx(i), g.cz(i)]); return out;
}
// จุดด่าน/หีบไปถึงได้ไหม (มีช่องติดกันที่เดินถึง)
export const reachable = (s, kid, p, from = ISLANDS[kid].start) => { const r = near(s, kid, p, from); return !!r && r.d < 1.6 };
// ---------- หมอก (ช่องละ 1 บิต · เก็บเป็น hex) ----------
const getFog = (k, i) => { const c = k.fog.charCodeAt(i >> 2); return c ? (parseInt(k.fog[i >> 2], 16) >> (i & 3)) & 1 : 0 };
function setFog(k, i) { const j = i >> 2; while (k.fog.length <= j) k.fog += '0'; const v = parseInt(k.fog[j], 16) | (1 << (i & 3)); k.fog = k.fog.slice(0, j) + v.toString(16) + k.fog.slice(j + 1) }
export const seen = (s, kid, x, z) => { const g = grid(kid), i = g.at(x, z); return i >= 0 && !!getFog(ensure(s, kid), i) };
// เปิดหมอกรอบจุด (x,z) รัศมี r · คืนจำนวนช่องที่เพิ่งเปิด
export function reveal(s, kid, x, z, r = FOG_R) {
  const k = ensure(s, kid), g = grid(kid); let n = 0;
  for (let iz = Math.max(0, Math.floor(z + ISLANDS[kid].hz - r)); iz <= Math.min(g.H - 1, Math.floor(z + ISLANDS[kid].hz + r)); iz++)
    for (let ix = Math.max(0, Math.floor(x + ISLANDS[kid].hx - r)); ix <= Math.min(g.W - 1, Math.floor(x + ISLANDS[kid].hx + r)); ix++) { const i = iz * g.W + ix; if (Math.hypot(g.cx(i) - x, g.cz(i) - z) <= r && !getFog(k, i)) { setFog(k, i); n++ } }
  return n;
}
export const explored = (s, kid) => { const g = grid(kid), k = ensure(s, kid); let a = 0, b = 0; for (let i = 0; i < g.W * g.H; i++) if (g.walk[i]) { b++; if (getFog(k, i)) a++ } return b ? a / b : 0 };
// ---------- หีบ ----------
export function openChest(s, kid, id) { const k = ensure(s, kid); if (k.chest.includes(id)) return null; k.chest.push(id); return { ...CHEST_GIVE } }
// ---------- เกาะเปิด: เกาะแรกเปิดเสมอ · เกาะถัดไป = เศษแผนที่ของเกาะก่อนหน้าครบ (บอสให้ชิ้นสุดท้าย) ----------
export function islandOpen(s, kid) {
  const i = KINGDOMS.findIndex(k => k.id === kid); if (i <= 0) return i === 0; const prev = KINGDOMS[i - 1].id;
  return ISLANDS[prev] ? ensure(s, prev).frag >= FRAG_NEED : SL.kOpen(s, kid);
}
// ตำแหน่งเข้าเกาะ: ที่ค้างไว้ หรือจุดเริ่ม (แพ้ = กลับฟาร์ม · ครั้งหน้าเริ่มที่ท่าเรือ)
export const entry = (s, kid) => ensure(s, kid).pos || ISLANDS[kid].start;
export const savePos = (s, kid, p) => { ensure(s, kid).pos = p ? [+p[0].toFixed(2), +p[1].toFixed(2)] : null };
// ---------- เลือดค้าง ----------
/* v0.60 (ผู้ออกแบบ 8 ธ.ค.): เลือดเต็มทุกครั้งที่เริ่มสู้ · ไม่มีเลือดค้าง/ฟื้นด้วยอาหารแล้ว → hp = 1 เสมอ · ล้าง s.hpf เก่า */
export const hp = (s, id) => { if (ensure(s) && s.hpf && Object.keys(s.hpf).length) s.hpf = {}; return 1 };
export function setHp(s, id, f) { ensure(s); return; /* v0.60 ไม่มีเลือดค้าง */ f = Math.max(0, Math.min(1, f)); if (f >= 1) delete s.hpf[id]; else s.hpf[id] = Math.round(f * 1e6) / 1e6 }
// อยู่ฟาร์ม dt วินาที → ฟื้นทุกตัว
export function healTick(s, dt) { ensure(s); for (const id of Object.keys(s.hpf)) setHp(s, id, s.hpf[id] + dt / HEAL_SEC) }
export const heal = (s, id, f) => setHp(s, id, hp(s, id) + f);
// ทีมล้มหมด = กลับฟาร์ม (ครั้งหน้าเริ่มที่ท่าเรือ)
// 🍲 ป้อนอาหารฟื้นเลือด · คืน { hp ใหม่ } | null (ไม่มีอาหาร / เลือดเต็มแล้ว)
export function eat(s, id, k) { const f = HEAL_FOOD[k]; if (!f || !(s.food && s.food[k] > 0) || hp(s, id) >= 1) return null; s.food[k]--; setHp(s, id, hp(s, id) + f); return { hp: hp(s, id) } }
// ⛺ แคมป์ 3★ ที่รับรางวัลสัปดาห์นี้แล้ว = หายไป (ผู้ออกแบบ 7 ธ.ค.) · จันทร์ 00:00 กลับมาให้สู้ใหม่ (รอบเดียวกับเศษน้องรายสัปดาห์)
export const campGone = (s, kid, n, t = Date.now()) => SL.best(s, kid, n) >= 3 && SL.shardSp(kid, n) != null && !SL.shardReady(s, kid, n, t);
/* 🎒 แถบด่วนบนเกาะ: อาหารช่อง i → ฟื้นเลือดน้องในทีมที่เลือดน้อยสุด (v0.45) · คืน { id, k, hp } หรือ { why: 'no'|'full' } */
export function healBag(s, team, i) { const q = BC.ensure(s).sl[i]; if (!q) return null; const f = HEAL_FOOD[q.k]; if (!f) return { why: 'no' };
  const id = team.filter(x => hp(s, x) < 1).sort((a, b) => hp(s, a) - hp(s, b))[0]; if (id == null) return { why: 'full' }; const k = q.k; BC.take(s, i, 1); setHp(s, id, hp(s, id) + f); return { id, k, hp: hp(s, id) } }
export const teamDown = (s, team) => team.length > 0 && team.every(id => hp(s, id) <= 0);
export function lose(s, kid) { savePos(s, kid, null) }
// ธาตุของน้องในทีม (ที่ยังไม่ล้ม)
export const teamEls = s => (s.team || []).map(id => (s.pets || []).find(p => p.id === id)).filter(p => p && hp(s, p.id) > 0).map(p => SPECIES[p.sp].el);
export const seenI = (s, kid, i) => !!getFog(ensure(s, kid), i);
// มองเห็นกันได้ไหม (เส้นตรง a→b ไม่ผ่านช่องที่ตัน · ใช้ตัดมุมทางเดิน) · blk = blocked() ที่คำนวณไว้แล้ว
export function los(kid, blk, a, b) { const g = grid(kid), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .25), nx = -(b[1] - a[1]) / (L || 1) * .45, nz = (b[0] - a[0]) / (L || 1) * .45;
  for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; for (const k of [-1, 0, 1]) { const j = g.at(x + nx * k, z + nz * k); if (j < 0 || blk[j]) return false } } return true }
// ด่านที่ให้ของชิ้นนี้ (บอกผู้เล่นว่าต้องไปหาที่ไหน)
export const whereItem = (kid, it) => { const e = Object.entries(ISLANDS[kid].rew).find(([, v]) => v === it); return e ? +e[0] : null };
// ---------- 👾 มอนสเตอร์เดินในทาง (ผู้ออกแบบ 6 ธ.ค.) ----------
// จุดเกิดตายตัว (ISLANDS[kid].mobs = [x, z, ด่าน]) · ชนิด + เลเวลตามด่านนั้น (ลูกกระจ๊อก = เลเวลต่ำสุดของด่าน · สลับชนิดตามลำดับ)
// ไม่เซฟ: เข้าเกาะใหม่ = เกิดใหม่ครบ (ฆ่าแล้วหายเฉพาะรอบที่อยู่บนเกาะ)
const MS = {};
/* 🪤 ภูตป่าของเกาะ: ธาตุเดียวกับมอนสเตอร์บนเกาะ · ระดับทั่วไป/หายาก */
export function wildPool(kid) { const els = new Set(STAGES[kid].flatMap(st => st.foes.map(f => f[0] === 'pet' ? SPECIES[f[2]].el : (FOES[f[0]] || {}).el)).filter(Boolean));
  return SPECIES.map((q, i) => i).filter(i => (SPECIES[i].rar === 'B' || SPECIES[i].rar === 'R') && els.has(SPECIES[i].el)) }
export function mobSpots(kid) {
  if (MS[kid]) return MS[kid];
  return (MS[kid] = (ISLANDS[kid].mobs || []).map(([x, z, n], i) => [x, z, n, i]).filter(([, , , i]) => !COZY || i === 0 || i % 2).map(([x, z, n, i]) => /* 🌸 cozy มอนสเตอร์ 9 → 5 (เก็บภูตป่า) */ { const st = STAGES[kid][n - 1], ks = mobKinds(st), m = { id: 'm' + i, x, z, n, ...mobOf(st, ks[i % ks.length]), tier: SL.tierOf(kid) };
    if (i % 2) { const pool = wildPool(kid); if (pool.length) { m.wild = pool[(i * 7 + n) % pool.length]; m.k = 'pet' } } /* 🪤 v0.50 ภูตป่าเดินบนเกาะ (ทุกตัวที่ 2) */ return m }));
}
// 💨 v0.60.3 ภูตป่าหนีได้ (ผู้ออกแบบ 8 ธ.ค.): แพ้/จับไม่ได้/ปล่อย = หายจากแผนที่ · สุ่มใหม่ทุกครั้งที่เข้าเกาะตามระดับ (WILD_P) · ไม่ออก = มอนสเตอร์ธรรมดาแทน · keep = ยังไม่เคยจับ (สอนเล่น) โผล่ครบทุกจุด
export const WILD_P = { B: .6, R: .3, E: .12, L: .04 };
export function rollMobs(kid, rnd = Math.random, keep = false) {
  return mobSpots(kid).map((m, i) => { if (m.wild == null || keep || rnd() < (WILD_P[SPECIES[m.wild].rar] ?? .3)) return m;
    const st = STAGES[kid][m.n - 1], ks = mobKinds(st), q = { ...m, ...mobOf(st, ks[i % ks.length]) }; delete q.wild; return q });
}

// 🏘️ ซ่อมหมู่บ้าน (ผู้ออกแบบ 7 ธ.ค.): จุดซ่อม → จ่ายของ (main.js) → fix · ซ่อมครบ = รางวัล village.done
export const spot = (kid, id) => ((ISLANDS[kid].village || {}).spots || []).find(q => q.id === id);
export const isFixed = (s, kid, id) => (ensure(s, kid).fix || []).includes(id);
export function canFix(s, kid, id) { const q = spot(kid, id); if (!q || isFixed(s, kid, id)) return { ok: false, done: true }; if (q.need && SL.best(s, kid, q.need) < 1) return { ok: false, need: q.need }; return { ok: true } }
export function repair(s, kid, id) { if (!canFix(s, kid, id).ok) return null; const k = ensure(s, kid); k.fix = [...(k.fix || []), id]; const V = ISLANDS[kid].village; return { all: V.spots.every(q => k.fix.includes(q.id)) } }
export const fixCount = (s, kid) => { const V = ISLANDS[kid].village; return V ? [V.spots.filter(q => isFixed(s, kid, q.id)).length, V.spots.length] : [0, 0] };
// ⛩️ ฉากจบเกาะ: ชนะด่าน finale.n แล้วยังไม่ได้ดูคัตซีน → due · finish = จำว่าดูแล้ว (ศาลเป็นแบบซ่อมแล้ว)
export const finDone = (s, kid) => !!ensure(s, kid).fin;
export const finDue = (s, kid) => { const F = ISLANDS[kid] && ISLANDS[kid].finale; return !!F && !finDone(s, kid) && !!SL.best(s, kid, F.n) };
export const finish = (s, kid) => { if (!finDue(s, kid)) return false; ensure(s, kid).fin = 1; return true };

// 🧺 v0.77.1 จุดเก็บของบนเกาะ (cozy): วางตามทางห่างจากแคมป์/อุปสรรค/หีบ/จุดซ่อม/จุดเกิดมอนสเตอร์ · ห่างกัน ≥ 5 · ชิดขอบทางสลับซ้ายขวา · ไม่เซฟ (กลับมาทุกครั้งที่เข้าเกาะ)
const GS = {};
export function gatherSpots(kid) { if (GS[kid]) return GS[kid]; const I = ISLANDS[kid], L = IMATS[kid]; if (!L) return (GS[kid] = []);
  const avoid = [I.start, ...Object.values(I.nodes), ...I.obs.map(o => o.at), ...I.chests.map(c => c.at), ...((I.village || {}).spots || []).map(q => q.at), ...(I.mobs || []).map(m => [m[0], m[1]])];
  const cand = []; I.paths.forEach((P, pi) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .5) continue;
    for (let t = 1; t < l; t += 1) { const sd = (cand.length % 2 ? 1 : -1) * .6, x = a[0] + dx * t / l - dz / l * sd, z = a[1] + dz * t / l + dx / l * sd; if (avoid.every(([ax, az]) => Math.hypot(ax - x, az - z) >= 1.8)) cand.push([x, z]) } } });
  const out = []; let mind = 6; while (out.length < GATHER_N && mind >= 2.5) { for (const c of cand) { if (out.length >= GATHER_N) break; if (out.every(o => Math.hypot(o[0] - c[0], o[1] - c[1]) >= mind)) out.push(c) } mind -= .5 }
  return (GS[kid] = out.map(([x, z], i) => ({ id: 'g' + i, x: +x.toFixed(2), z: +z.toFixed(2), mat: L[i % 3][0] }))) }
export const gatherGive = (rnd = Math.random) => 2 + (rnd() < .5 ? 1 : 0);
/* 🔨 ค่าซ่อม: cozy = ของเก็บบนเกาะ · ปกติ = q.cost เดิม */
export function costOf(kid, id) { const V = ISLANDS[kid].village, i = V.spots.findIndex(q => q.id === id), q = V.spots[i]; return (COZY && fixCost(kid, q, i)) || q.cost }
