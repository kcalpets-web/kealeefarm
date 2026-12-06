// 🪷 เกาะ 2 บึงริมน้ำ → นครบัวลอยน้ำ (ผู้ออกแบบ 7 ธ.ค.: เกาะถัดไปต้องแฟนตาซี อลังการกว่าเกาะ 1)
// ชาวบึงอยู่บ้านดอกบัวตูมบนใบบัวยักษ์ · สะพานโค้งแขวนโคม · ศาลวิญญาณน้ำ (ลูกแก้วลอย + วงแหวนหมุน) · เกาะลอยฟ้าเทน้ำตกลงทะเลสาบ
// ชิ้นส่วนคืน { parts, glow } · glow = [x, y, z, สี, ขนาด] จุดเรืองแสง (ฉากใส่ sprite แบบบวกแสง)
import { part as P } from './kit.js';

const PETAL0 = 0xf6a8c8, PETAL20 = 0xffd0e4, PAD = 0x4aa86a, PAD2 = 0x6ac884, PETAL = 0xf6a8c8, PETAL2 = 0xffd0e4, PETAL_D = 0xa87888, GOLD = 0xf0c040, WOODB = 0x8a5a3a, STONE = 0xc8d0d8, STONE2 = 0xa8b4c0, TEAL = 0x3aa8a0, TEAL2 = 0x2a8a88, ROCK = 0x8a8278, LAMP = 0xffd870;
const off = (a, x, y, z, s = 1) => a.map(q => ({ ...q, z: q.z.map(v => v * s), p: [x + q.p[0] * s, y + q.p[1] * s, z + q.p[2] * s] }));
const gl = (g, x, y, z, s = 1) => g.map(([a, b, c, col, r]) => [x + a * s, y + b * s, z + c * s, col, r * s]);

/* 🪷 บ้านดอกบัวตูมบนใบบัวยักษ์ · ok = ซ่อมแล้ว (ดอกบัวสดเรืองแสง) / พัง (ใบขาด ดอกเหี่ยว) */
export function lotusHouse(ok = 1, PETAL = PETAL0, PETAL2 = PETAL20) { const a = [], glow = [];
  a.push(P('cyl', [3, .12, 3], [0, .06, 0], ok ? PAD : 0x6a7a4a), P('cyl', [2.6, .13, 2.6], [0, .07, 0], ok ? PAD2 : 0x7a8a5a), P('box', [1.2, .14, .12], [.9, .07, .6], ok ? 0x3a8a5a : 0x5a6a4a, { r: [0, -.6, 0] }));
  if (ok) { for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283; a.push(P('drop', [.9, 1.9, .55], [Math.cos(g) * .55, .95, Math.sin(g) * .55], i % 2 ? PETAL : PETAL2, { r: [Math.sin(g) * .32, 0, -Math.cos(g) * .32] })) }
    for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .3; a.push(P('drop', [.6, 1.5, .4], [Math.cos(g) * .2, 1.6, Math.sin(g) * .2], PETAL2, { r: [Math.sin(g) * .15, 0, -Math.cos(g) * .15] })) }
    a.push(P('sphere', [.22, .22, .22], [0, 2.45, 0], GOLD), P('rbox', [.5, .7, .1], [0, .5, .98], WOODB, { k: .4 }), P('sphere', [.5, .5, .1], [0, .85, .98], WOODB),
      ...[-1, 1].map(k => P('sphere', [.26, .3, .08], [k * .62, 1.15, .78], LAMP)), P('cyl', [.05, 1.1, .05], [1.25, .6, 1.0], WOODB), P('sphere', [.28, .34, .28], [1.25, 1.2, 1.0], LAMP), P('cone', [.32, .14, .32], [1.25, 1.42, 1.0], TEAL2));
    for (let i = 0; i < 4; i++) { const g = 3.6 + i * .5; a.push(P('disc', [.45, .05, .45], [Math.cos(g) * 1.65, .03, Math.sin(g) * 1.65], PAD2)) }
    glow.push([0, 2.45, 0, 0xfff2a0, 1.1], [-.62, 1.15, .82, LAMP, .9], [.62, 1.15, .82, LAMP, .9], [1.25, 1.2, 1.0, LAMP, 1.4]) }
  else { for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283; a.push(P('drop', [.8, 1.5, .5], [Math.cos(g) * .75, .55, Math.sin(g) * .75], PETAL_D, { r: [Math.sin(g) * .9, 0, -Math.cos(g) * .9] })) }
    a.push(P('drop', [.7, 1.2, .4], [-1.3, .12, .6], 0x8a6a6a, { r: [1.5, 0, .4] }), P('cyl', [.05, 1.1, .05], [1.2, .35, 1.0], 0x5a4030, { r: [0, 0, .7] }), P('sphere', [.3, .3, .3], [0, .5, 0], 0x4a3a3a)) }
  return { parts: a, glow } }

/* 🌉 สะพานโค้งไม้ + เสาโคม (ยาว L ตามแกน x) */
export function lanternBridge(L = 6, ok = 1) { const a = [], glow = [], n = Math.round(L / .45);
  for (let i = 0; i <= n; i++) { const t = i / n, x = -L / 2 + L * t, y = .35 + Math.sin(t * Math.PI) * 1.1; if (!ok && i % 3 === 1) continue; a.push(P('box', [.42, .1, 1.3], [x, y, 0], i % 2 ? 0xb07a4a : 0xa06a3a, { r: [0, 0, Math.cos(t * Math.PI) * .38] })) }
  for (const k of [-1, 1]) { for (let i = 0; i <= 4; i++) { const t = i / 4, x = -L / 2 + L * t, y = .35 + Math.sin(t * Math.PI) * 1.1; a.push(P('cyl', [.08, .9, .08], [x, y + .45, k * .62], 0x8a4a3a));
      if (ok) { a.push(P('box', [.08, .2, .08], [x, y + 1.0, k * .62], 0x3a2a2a), P('sphere', [.22, .3, .22], [x, y + .78, k * .62], i % 2 ? 0xff8a5a : LAMP)); glow.push([x, y + .78, k * .62, i % 2 ? 0xffa070 : LAMP, 1.1]) } }
    for (let i = 0; i < 12; i++) { const t0 = i / 12, t1 = (i + 1) / 12, y0 = .35 + Math.sin(t0 * Math.PI) * 1.1 + .85, y1 = .35 + Math.sin(t1 * Math.PI) * 1.1 + .85, x0 = -L / 2 + L * t0, x1 = -L / 2 + L * t1;
      if (ok || i % 4) a.push(P('box', [Math.hypot(x1 - x0, y1 - y0) + .02, .06, .06], [(x0 + x1) / 2, (y0 + y1) / 2, k * .62], 0xc84a3a, { r: [0, 0, Math.atan2(y1 - y0, x1 - x0)] })) } }
  return { parts: a, glow } }

/* ⛩️ ศาลวิญญาณน้ำ: ฐานหินหกเหลี่ยม 3 ชั้นกลางน้ำ · เสา · หลังคา 3 ชั้น · ลูกแก้ววิญญาณลอย (วงแหวน = ส่วนหมุน shrineRing) */
export function waterShrine(ok = 1) { const a = [], glow = [];
  [[5.2, .5, 0], [4.2, .5, .5], [3.3, .5, 1]].forEach(([w, h, y], i) => a.push(P('hex', [w, h, w], [0, y + h / 2, 0], i % 2 ? STONE2 : STONE)));
  for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283 + .52; a.push(P('cyl', [.26, 2.2, .26], [Math.cos(g) * 1.3, 2.6, Math.sin(g) * 1.3], ok ? 0xe8e0d0 : 0x9a9488)); if (ok) a.push(P('box', [.3, .14, .3], [Math.cos(g) * 1.3, 3.72, Math.sin(g) * 1.3], GOLD)) }
  if (ok) { a.push(P('hex', [3.8, .2, 3.8], [0, 3.85, 0], GOLD), P('cone', [4.4, 1.1, 4.4], [0, 4.5, 0], TEAL), P('hex', [2.4, .16, 2.4], [0, 5.08, 0], GOLD), P('cone', [2.9, .9, 2.9], [0, 5.55, 0], TEAL2), P('cone', [1.6, .9, 1.6], [0, 6.3, 0], TEAL), P('cyl', [.08, .7, .08], [0, 7, 0], GOLD), P('sphere', [.2, .2, .2], [0, 7.4, 0], GOLD));
    for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283; a.push(P('cone', [.24, .5, .24], [Math.cos(g) * 2.15, 4.15, Math.sin(g) * 2.15], GOLD, { r: [Math.sin(g) * -1.2, 0, Math.cos(g) * 1.2] })) }
    a.push(P('hex', [1.2, .3, 1.2], [0, 1.65, 0], GOLD), P('drop', [.5, 1, .5], [0, 2.3, 0], 0x8ae8ff), P('sphere', [1.6, 1.6, 1.6], [0, 9, 0], 0x8ae8ff), P('sphere', [1.05, 1.05, 1.05], [0, 9, 0], 0xe8fdff));
    glow.push([0, 2.3, 0, 0x9af0ff, 2], [0, 9, 0, 0x9af0ff, 6], [0, 9, 0, 0xffffff, 2.5]);
    for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283; a.push(P('cyl', [.12, .5, .12], [Math.cos(g) * 2.35, 1.25, Math.sin(g) * 2.35], STONE2), P('sphere', [.22, .26, .22], [Math.cos(g) * 2.35, 1.62, Math.sin(g) * 2.35], 0x9af0ff)); glow.push([Math.cos(g) * 2.35, 1.62, Math.sin(g) * 2.35, 0x9af0ff, 1]) } }
  else a.push(P('cone', [4.2, 1, 4.2], [1.2, .9, 2.2], 0x5a6a6a, { r: [.5, 0, .7] }), P('sphere', [.9, .9, .9], [-.6, 1.4, .9], 0x3a4a5a), P('box', [2.5, .2, .3], [-1.8, 1.1, -1], 0x6a6458, { r: [0, .5, .2] }));
  return { parts: a, glow } }
export const shrineRing = () => [...Array.from({ length: 18 }, (_, i) => { const g = i / 18 * 6.283; return P('sphere', [.22, .22, .22], [Math.cos(g) * 2.3, Math.sin(g) * .5, Math.sin(g) * 2.3], i % 3 ? GOLD : 0xfff2a0) }), ...Array.from({ length: 12 }, (_, i) => { const g = i / 12 * 6.283; return P('sphere', [.16, .16, .16], [Math.cos(g) * 1.8, Math.sin(g) * 1.6, -Math.sin(g) * .6], 0x9af0ff) })]; /* ลูกปัดโคจรรอบลูกแก้ว (y = 9 เหนือศาล · หมุนแกน y) */

/* 🏝️ เกาะลอยฟ้า + น้ำตก (ฐานหินแหลมลง · หญ้า ต้นไม้ · น้ำตกตกลงทะเลสาบ ละอองหมอก) · h = ความสูงลอย */
export function skyFalls(h = 9, ok = 1) { const a = [], glow = [];
  a.push(P('cone', [5, 4.5, 5], [0, h - 2.2, 0], ROCK, { r: [Math.PI, 0, 0] }), P('cone', [3, 3, 3], [1, h - 4, .5], 0x7a7268, { r: [Math.PI, 0, .15] }), P('cyl', [5.2, .7, 5.2], [0, h + .1, 0], 0x6ac84a), P('cyl', [5.4, .3, 5.4], [0, h - .3, 0], 0x9a8a6a));
  for (const [x, z, s] of [[-1.4, -.8, 1.2], [1.2, -1.2, 1], [-.2, -1.6, .9]]) a.push(P('cyl', [.3 * s, 1.2 * s, .3 * s], [x, h + .9 * s, z], 0x7a5a3a), P('sphere', [1.6 * s, 1.4 * s, 1.6 * s], [x, h + 1.9 * s, z], 0x5ab84a), P('sphere', [1 * s, .9 * s, 1 * s], [x + .3, h + 2.4 * s, z], 0x8ad86a), P('sphere', [.3, .3, .3], [x + .5, h + 1.5 * s, z + .6], 0xff8ab0));
  a.push(P('box', [1.3, .3, 1], [1.4, h + .4, 1.9], 0x7ac8f0), P('cyl', [.9, .4, .9], [1.4, h + .3, 1.3], 0x5ab4e8));
  if (!ok) return { parts: a.slice(0, -2).concat(P('box', [1.3, .3, 1], [1.4, h + .4, 1.9], 0x8a7a5a)), glow: [] }; /* พัง = ธารบนเกาะแห้ง น้ำตกหยุด */
  for (let i = 0; i < 14; i++) { const y = h - i * h / 14 - h / 28 + .2; a.push(P('cyl', [1 + i * .03, h / 14 + .06, .45], [1.4 + Math.sin(i * 1.7) * .05, y, 2.5], i % 2 ? 0x5ac0f8 : 0x9ad8ff), P('box', [.12, h / 14, .5], [1.1 + (i % 3) * .3, y, 2.52], 0xe8f8ff)) }
  for (let i = 0; i < 5; i++) glow.push([1.4, h * (i + .5) / 5, 2.6, 0xa8e8ff, 1.2]);
  for (let i = 0; i < 7; i++) { const g = i / 7 * 6.283; a.push(P('sphere', [.9, .6, .9], [1.4 + Math.cos(g) * .9, .25, 2.5 + Math.sin(g) * .7], 0xf0faff)) }
  glow.push([1.4, .6, 2.5, 0xe0f8ff, 3]); return { parts: a, glow } }

/* 🪷 ดอกบัวยักษ์เรืองแสงลอยน้ำ / โคมลอย */
export const glowLotus = (c = PETAL) => { const a = [P('cyl', [1.4, .08, 1.4], [0, .04, 0], PAD)]; for (let i = 0; i < 7; i++) { const g = i / 7 * 6.283; a.push(P('drop', [.42, .8, .26], [Math.cos(g) * .3, .4, Math.sin(g) * .3], i % 2 ? c : PETAL2, { r: [Math.sin(g) * .6, 0, -Math.cos(g) * .6] })) }
  a.push(P('sphere', [.2, .2, .2], [0, .4, 0], 0xfff2a0)); return { parts: a, glow: [[0, .5, 0, 0xffc8e8, 1.6]] } };
export const floatLamp = () => ({ parts: [P('disc', [.6, .08, .6], [0, .04, 0], 0x4aa86a), ...[0, 1, 2, 3, 4].map(i => P('drop', [.2, .4, .14], [Math.cos(i * 1.26) * .16, .22, Math.sin(i * 1.26) * .16], 0xffc8e0, { r: [Math.sin(i * 1.26) * .5, 0, -Math.cos(i * 1.26) * .5] })), P('sphere', [.16, .2, .16], [0, .3, 0], 0xfff2a0)], glow: [[0, .35, 0, 0xffd890, 1.5]] }); /* โคมดอกบัวลอยน้ำ */
/* ชาวบึง: หมวกใบบัว / มงกุฎดอกบัว (ใช้กับ farmerParts look.hat) */
export const K2_HATS = { pad: () => [P('cyl', [.9, .06, .9], [0, 1.1, 0], PAD), P('sphere', [.14, .12, .14], [0, 1.16, 0], PETAL)],
  crown: () => [...[0, 1, 2, 3, 4].map(i => P('drop', [.12, .3, .08], [Math.cos(i * 1.26) * .22, 1.12, Math.sin(i * 1.26) * .22], PETAL, { r: [Math.sin(i * 1.26) * .4, 0, -Math.cos(i * 1.26) * .4] })), P('sphere', [.1, .1, .1], [0, 1.12, 0], GOLD)] };

/* ฉากรวม (ภาพตัวอย่าง): ทะเลสาบ ศาลกลาง สะพาน บ้านบัวล้อมรอบ เกาะลอยฟ้าด้านหลัง · ok = ซ่อมแล้ว */
export function k2TownScene(ok = 1) { const parts = [], glow = [], add = (r, x, y, z, s = 1, ry = 0) => { const c = Math.cos(ry), n = Math.sin(ry);
    parts.push(...r.parts.map(q => { const px = q.p[0] * s, pz = q.p[2] * s; return { ...q, z: q.z.map(v => v * s), p: [x + px * c + pz * n, y + q.p[1] * s, z - px * n + pz * c], r: [q.r[0], q.r[1] + ry, q.r[2]] } }));
    glow.push(...r.glow.map(([a, b, d, col, rr]) => [x + a * s * c + d * s * n, y + b * s, z - a * s * n + d * s * c, col, rr * s])) };
  add(waterShrine(ok), 0, 0, -2);
  add(lanternBridge(5.5, ok), 0, 0, 3.2, 1, Math.PI / 2); add(lanternBridge(5, ok), -5.2, 0, -1.5, 1, .2); add(lanternBridge(5, ok), 5.2, 0, -1.5, 1, -.2);
  for (const [x, z, s] of [[-8.5, 1.5, 1], [-7.5, -5.5, .9], [8.5, 1.8, 1], [7.8, -5.2, .9], [-4.5, 6.5, .85], [4.6, 6.8, .85]]) add(lotusHouse(ok), x, 0, z, s);
  if (ok) { for (const [x, z, s] of [[-2.6, 6.8, .8], [2.7, 7.6, .7], [-11, -1.5, .9], [11, -2, .8], [-3.2, -7.8, .9], [3.4, -7.6, .8]]) add(glowLotus(), x, 0, z, s);
    for (const [x, z] of [[-1.6, 9], [1.2, 10], [-6.5, 9.5], [6, 10.2], [-10, 5], [10.2, 5.5], [0, 12]]) add(floatLamp(), x, 0, z, 1) }
  add(skyFalls(9, ok), -9, 0, -16, 1);
  return { parts, glow } }

// ---------- 🚧 อุปสรรคเกาะ 2 (แกน z ของโมเดล = แนวทางเดิน · กั้นขวางแกน x กว้าง ~2.6) · shut = ปิด · open = เปิดแล้ว ----------
const WATER = 0x4a9ad0, WATER2 = 0x7ac0e8, PLANK = 0xa87a4a, PLANK_D = 0x5a4a3a, REED = 0x7aa84a, REED2 = 0x8ab85a, CAT = 0x7a4a2a, MIST = 0xd8c8f0, MIST2 = 0xb8a8e0;
const channel = (w = 1.5) => [P('box', [2.9, .05, w], [0, .03, 0], WATER), P('box', [2.9, .052, w * .45], [0, .035, 0], WATER2), ...[-1, 1].flatMap(k => [P('box', [2.9, .1, .14], [0, .05, k * (w / 2 + .05)], 0x8a7452)])];
const reedTuft = (x, z, h = 1.4, c = REED) => [P('cone', [.12, h, .12], [x, h / 2, z], c), P('cone', [.1, h * .8, .1], [x + .1, h * .4, z + .06], REED2, { r: [0, 0, -.15] }), P('cyl', [.07, .26, .07], [x, h * .82, z], CAT)];
const raftParts = () => [...[-.75, -.38, 0, .38, .75].map(x => P('cyl', [.36, 2.2, .36], [x, .1, 0], x ? 0x9a6a3a : 0x8a5a30, { r: [1.57, 0, 0] })), ...[-.7, .7].map(z => P('box', [1.9, .06, .1], [0, .3, z], 0xd8b878))];
const frogBody = (sleep = 1) => [P('sphere', [2, 1.3, 1.7], [0, .65, 0], 0x5ab84a), P('sphere', [1.4, .8, 1.2], [0, .45, .4], 0xd8e8a0), ...[-1, 1].flatMap(k => [P('sphere', [.55, .5, .5], [k * .55, 1.3, .45], 0x5ab84a), P(sleep ? 'box' : 'sphere', sleep ? [.32, .05, .06] : [.26, .26, .12], [k * .55, 1.36, .7], sleep ? 0x2a3a2a : 0x1a1a1a),
  P('sphere', [.7, .4, .9], [k * .95, .25, -.2], 0x4aa83a)]), P('box', [.7, .04, .05], [0, .85, .95], 0x2a4a2a, { r: [0, 0, sleep ? 0 : .1] })];
export const K2_OBS = {
  gap: { shut: () => [...channel(1.6), ...[-1, 1].map(k => P('box', [.5, .08, .3], [k * .7, .1, .95], PLANK_D, { r: [.2, k * .3, 0] })), ...reedTuft(-1.4, .9), ...reedTuft(1.4, -.9, 1.2)],
    open: () => [...channel(1.6), ...raftParts().map(q => ({ ...q, p: [q.p[0], q.p[1] + .02, q.p[2]] })), ...reedTuft(-1.4, .9), ...reedTuft(1.4, -.9, 1.2)] },
  reeds: { shut: () => { const a = []; for (let i = 0; i < 16; i++) a.push(...reedTuft(-1.3 + (i % 8) * .37, (i < 8 ? -.35 : .35) + Math.sin(i) * .1, 1.5 + Math.sin(i * 3) * .35, i % 2 ? REED : 0x6a983a)); return a },
    open: () => { const a = []; for (let i = 0; i < 10; i++) a.push(P('cyl', [.06, .16, .06], [-1.2 + i * .27, .08, Math.sin(i) * .35], REED)); a.push(P('cyl', [.5, 1.2, .5], [1.6, .3, .6], 0xa8b860, { r: [1.57, 0, .3] }), P('box', [.5, .06, .1], [1.6, .3, .6], 0x8a5a3a)); return a } },
  clam: { shut: () => [P('sphere', [2.5, .9, 1.9], [0, .45, 0], 0xb8a0d8), P('sphere', [2.5, .9, 1.9], [0, .7, 0], 0xc8b4e8), ...[-.8, -.4, 0, .4, .8].map(x => P('box', [.06, .5, 1.9], [x, .8, 0], 0xa890c8, { r: [0, 0, x * .3] })), P('box', [2.3, .06, .08], [0, .58, .9], 0x5a4a7a)],
    open: () => [P('sphere', [2, .7, 1.5], [1.5, .35, .3], 0xb8a0d8), P('sphere', [2, .7, 1.5], [1.5, 1.05, -.45], 0xc8b4e8, { r: [-1, 0, 0] }), P('sphere', [.45, .45, .45], [1.5, .6, .35], 0xfff6ff)] },
  mist: { shut: () => { const a = []; for (let i = 0; i < 11; i++) a.push(P('sphere', [1 + (i % 3) * .3, .8 + (i % 2) * .3, 1], [-1.2 + (i % 6) * .48, .5 + Math.floor(i / 6) * .65, Math.sin(i * 2) * .4], i % 2 ? MIST : MIST2));
      a.push(...[-.3, -.1, .35, .55].map((x, i) => P('sphere', [.1, .14, .06], [x, 1.25 - (i > 1 ? .2 : 0), .55], 0x3a2a5a))); return a },
    open: () => [P('sphere', [.4, .3, .4], [1.5, 1.4, .3], MIST), P('sphere', [.3, .22, .3], [-1.6, 1.8, -.2], MIST2)] },
  whirl: { shut: () => [P('cyl', [2.8, .06, 2.4], [0, .03, 0], WATER), ...[1.9, 1.4, .9, .45].map((r, i) => P('ring', [r, r, .6], [0, .07 + i * .01, 0], i % 2 ? 0xd8f0ff : WATER2, { r: [1.57, 0, 0] })), P('cyl', [.3, .08, .3], [0, .06, 0], 0x1a4a6a)],
    open: () => [P('cyl', [2.8, .06, 2.4], [0, .03, 0], WATER), ...[-.8, 0, .8].map((z, i) => P('rbox', [.9, .16, .55], [i % 2 ? .1 : -.1, .1, z], 0xb8b2a4, { k: .6 })), P('cyl', [.1, .8, .1], [1.55, .45, .2], 0x5a5a6a), P('ring', [.4, .4, .4], [1.55, .2, .2], 0x5a5a6a, { r: [1.57, 0, 0] })] },
  frog: { shut: () => [...frogBody(1), P('sphere', [.15, .15, .15], [.9, 1.7, .4], 0xffffff), P('sphere', [.2, .2, .2], [1.15, 2, .4], 0xffffff)],
    open: () => frogBody(0).map(q => ({ ...q, z: q.z.map(v => v * .6), p: [1.9 + q.p[0] * .6, q.p[1] * .6, -.3 + q.p[2] * .6] })) },
  eel: { shut: () => [...channel(1.4), ...[0, 1, 2, 3, 4, 5].map(i => P('sphere', [.34, .3, .3], [-1 + i * .4, .25 + Math.sin(i * 1.3) * .2, Math.cos(i) * .15], i % 2 ? 0x3a6a9a : 0x4a7aaa)), P('sphere', [.38, .34, .34], [1.2, .5, 0], 0x3a6a9a), P('sphere', [.08, .08, .08], [1.35, .58, .14], 0xfff2a0),
      ...[-.6, .2, .9].map((x, i) => P('box', [.07, .7, .07], [x, .95, 0], 0xfff060, { r: [0, 0, i % 2 ? .5 : -.5] }))],
    open: () => [...channel(1.4), ...[-.75, -.25, .25, .75].map(x => P('box', [.44, .08, 1.8], [x, .09, 0], PLANK)), P('sphere', [.7, .5, .7], [1.75, .3, .7], 0x6a8aa0), P('ring', [.7, .7, .7], [1.75, .35, .7], 0xd8c8a0, { r: [1.57, 0, 0] })] },
  walk: { shut: () => [...channel(1.8), ...[-.8, .5].map((x, i) => P('box', [.4, .07, 1.9], [x, .07, 0], PLANK_D, { r: [0, 0, i ? .2 : -.15] })), P('box', [.4, .06, .8], [.1, .03, .6], 0x4a3a2a, { r: [.3, .4, 0] })],
    open: () => [...channel(1.8), ...[-.8, -.4, 0, .4, .8].map(x => P('box', [.38, .08, 2.1], [x, .09, 0], x ? PLANK : 0xb88a5a)), ...[-1, 1].flatMap(k => [P('cyl', [.08, .7, .08], [k * 1.1, .35, -.8], 0x6a4a2e), P('cyl', [.08, .7, .08], [k * 1.1, .35, .8], 0x6a4a2e), P('box', [.06, .06, 1.7], [k * 1.1, .65, 0], 0x8a5a34)])] },
  sgate: { shut: () => [...[-1, 1].flatMap(k => [P('cyl', [.5, 2.6, .5], [k * 1.35, 1.3, 0], 0xd8d0c0), P('cyl', [.62, .2, .62], [k * 1.35, 2.65, 0], 0xf0c040), ...[0, 1, 2, 3, 4].map(i => P('drop', [.18, .4, .1], [k * 1.35 + Math.cos(i * 1.26) * .2, 2.9, Math.sin(i * 1.26) * .2], 0xf6a8c8, { r: [Math.sin(i * 1.26) * .5, 0, -Math.cos(i * 1.26) * .5] }))]),
      P('box', [2.3, 2.2, .12], [0, 1.2, 0], 0x8ae8ff), P('box', [1.6, 1.6, .14], [0, 1.2, 0], 0xc8f8ff), P('hex', [.5, .14, .5], [0, 1.2, .08], 0xf0c040, { r: [1.57, 0, 0] })],
    open: () => [...[-1, 1].flatMap(k => [P('cyl', [.5, 2.6, .5], [k * 1.35, 1.3, 0], 0xd8d0c0), P('cyl', [.62, .2, .62], [k * 1.35, 2.65, 0], 0xf0c040), P('sphere', [.34, .34, .34], [k * 1.35, 2.95, 0], 0x9af0ff)]), P('box', [3.2, .2, .3], [0, 2.85, 0], 0xf0c040)] },
  raftTie: { shut: () => [...channel(1.6), ...raftParts().map(q => ({ ...q, z: q.z.map(v => v * .7), p: [1.9 + q.p[0] * .7, q.p[1] * .7 + .02, -.2 + q.p[2] * .7] })), P('cyl', [.1, .7, .1], [1.7, .35, 1], 0x6a4a2e)],
    open: () => [...channel(1.6), ...raftParts().map(q => ({ ...q, p: [q.p[0], q.p[1] + .02, q.p[2]] }))] },
  kelp: { shut: () => { const a = []; for (let i = 0; i < 14; i++) a.push(P('drop', [.3, 1.5 + Math.sin(i) * .3, .2], [-1.25 + (i % 7) * .42, .7, i < 7 ? -.25 : .25], i % 2 ? 0x2a6a4a : 0x3a7a3a, { r: [0, 0, Math.sin(i * 2) * .3] })); a.push(...[0, 1, 2].map(i => P('ring', [.6, .6, .6], [-.8 + i * .8, .9, 0], 0x3a6a3a, { r: [0, i, .4] }))); return a },
    open: () => [...[-1, -.4, .3, .9].map(x => P('cyl', [.08, .2, .08], [x, .1, Math.sin(x * 3) * .3], 0x2a2420)), P('disc', [1.6, .02, 1.2], [0, .015, 0], 0x4a4440)] },
};

/* 🎨 ฉากเกาะ 2: ต้นหลิว ดงกก ใบบัว/ดอกบัวในทะเลสาบ หินตะไคร่ บ้านบัวร้าง (ซ่อมได้ภายหลัง) · ศาลพังบนเกาะกลางน้ำ · เกาะลอยฟ้า (น้ำตกหยุด) */
const plc = (parts, x, z, s = 1, ry = 0, y = 0) => { const c = Math.cos(ry), n = Math.sin(ry); return parts.map(q => { const px = q.p[0] * s, pz = q.p[2] * s; return { ...q, z: q.z.map(v => v * s), p: [x + px * c + pz * n, y + q.p[1] * s, z - px * n + pz * c], r: [q.r[0], q.r[1] + ry, q.r[2]] } }) };
const willow = (s = 1) => { const a = [P('cyl', [.32, 1.9, .32], [0, .95, 0], 0x5a4a3a), P('cyl', [.18, .9, .18], [.35, 1.7, 0], 0x5a4a3a, { r: [0, 0, -.6] }), P('sphere', [1.9, .9, 1.9], [0, 2.2, 0], 0x7ab88a)]; for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283, r = .75 + (i % 2) * .2; a.push(P('drop', [.32, 1.7 + (i % 3) * .25, .22], [Math.cos(g) * r, 1.35, Math.sin(g) * r], i % 2 ? 0x9ad8a0 : 0x7ac090, { r: [Math.PI, g, 0] })) } return a }; /* หลิวใบห้อยสีฟ้าอมเขียว */
const glowShroom = () => ({ parts: [P('cyl', [.12, .5, .12], [0, .25, 0], 0xe8e0d0), P('dome', [.5, .3, .5], [0, .5, 0], 0x8ae0f0), P('cyl', [.08, .3, .08], [.3, .15, .1], 0xe8e0d0), P('dome', [.3, .18, .3], [.3, .3, .1], 0xc8a8ff)], glow: [[0, .55, 0, 0x8ae8ff, .9], [.3, .33, .1, 0xc8a8ff, .6]] }); /* เห็ดเรืองแสง */
const mossRock = () => [P('rbox', [1.4, .9, 1.1], [0, .4, 0], 0x8a9a8a, { k: .7 }), P('rbox', [1.2, .25, 1], [0, .82, 0], 0x6aa860, { k: .8 })];
export function k2Scene(api, rnd) {
  const out = [], glow = [], add = (p, x, z, s = 1, ry = 0, y = api.h(x, z) - .04) => { const r = typeof p === 'function' ? p() : p; out.push(...plc(r.parts || r, x, z, s, ry, y)); for (const [a, b, c, col, rr] of r.glow || []) glow.push([x + a * s, y + b * s, z + c * s, col, rr * s * 1.3]) };
  for (let gx = -17; gx <= 17; gx += 1.4) for (let gz = -20; gz <= 20; gz += 1.4) {
    const x = gx + (rnd() - .5) * .7, z = gz + (rnd() - .5) * .7, d = api.dPath(x, z), dl = api.dLake(x, z), k = rnd(), s = rnd(), ry = rnd() * 6.28;
    if (!api.inIsland(x, z) || api.dIsle(x, z) < 1 || (api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - .8 && x < x1 + .8 && z > z0 - .8 && z < z1 + 2.6)) continue; /* จุดซ่อม + ฝั่งกล้องโล่ง */
    if (dl < -1.2) { if (k < .18 && d > 1.6) add(k < .07 ? glowLotus(k < .035 ? 0xc8a8ff : 0xf6a8c8) : [P('cyl', [1, .05, 1], [0, 0, 0], 0x4aa86a), P('box', [.5, .06, .1], [.25, 0, .3], 0x3a8a5a, { r: [0, -.6, 0] })], x, z, .7 + s * .5, ry, .005); continue }
    if (d < 2.3 || dl < 1.3) { if (d > 1.3 && dl > -.3 && k < .35) add(() => reedTuft(0, 0, 1 + s * .5), x, z, 1, ry); continue }
    if (k < .07) glow.push([x, 1 + s * 1.5, z, s < .5 ? 0xfff2a0 : 0xa8ffe0, .45]); /* หิ่งห้อย */
    const tall = api.dPath(x, z - 2.2) > 2 && api.dPath(x, z - 4.4) > 2 && api.dLake(x, z - 3) > 0 && !(api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - 2.5 && x < x1 + 2.5 && z > z0 && z < z1 + 6.5); /* ต้นหลิวสูง: ห้ามอยู่ฝั่งกล้อง (ใต้) ของทาง/ทะเลสาบ ไม่งั้นบัง */
    if (k < .3) tall ? add(willow, x, z, .8 + s * .4, ry) : add(() => reedTuft(0, 0, 1 + s * .4), x, z, 1, ry); else if (k < .42) add(mossRock, x, z, tall ? .8 + s * .5 : .45 + s * .2, ry);
    else if (k < .62 && d > 2.9) add([P('cyl', [1.6 + s, .06, 1.3 + s * .6], [0, .03, 0], 0x4a90b8), P('cyl', [1.2 + s * .7, .065, .9 + s * .4], [0, .035, 0], 0x6aaed0), P('cyl', [.5, .07, .5], [.3, .04, .1], 0x4aa86a)], x, z, 1, ry); /* แอ่งน้ำ */
    else if (k < .85) add(() => [...reedTuft(-.3, 0, 1.3), ...reedTuft(.3, .2, 1.1), ...reedTuft(0, -.3, 1.5)], x, z, 1, ry);
    else if (k < .92 || !tall) add(glowShroom, x, z, .9 + s * .4, ry); else add(willow, x, z, 1.1, ry);
  }
  /* ⛩️ ศาลกลางน้ำ = I.finale (view วาดตามสถานะ · คัตซีนหลังชนะบอส 10) */
  for (const [x, z, ry] of [[3.8, 19.2, -.4], [15.5, 12, -.8]]) add(lotusHouse(0).parts, x, z, .75, ry);
  for (let i = 0; i < 4; i++) out.push(...plc([P('box', [1.6, .1, .9], [0, .05, 0], 0x9a7048)], 0, 19.6 + i * .9, 1, 0, 0));
  add(skyFalls(9, 0).parts, -15, -27, .8, 0, 0);
  return { parts: out, water: [], glow };
}

// ---------- 🔨 จุดซ่อมเกาะ 2 (ผู้ออกแบบ: ซ่อมเมือง → ปลดล็อกของแต่งฟาร์ม · คัตซีนทุกจุด) · broken/fixed = { parts, glow } · move = ชิ้นที่ขยับหลังซ่อม ----------
const pondBase = (rx, rz, ok) => [P('cyl', [rx + .5, .1, rz + .5], [0, .05, 0], 0x8a7a5a), P('cyl', [rx, .12, rz], [0, .06, 0], ok ? WATER : 0x6a5a40), P('cyl', [rx * .7, .125, rz * .7], [0, .065, 0], ok ? WATER2 : 0x7a6a4a),
  ...Array.from({ length: 9 }, (_, i) => { const g = i / 9 * 6.283; return P('rbox', [.4, .22, .34], [Math.cos(g) * (rx / 2 + .2), .11, Math.sin(g) * (rz / 2 + .2)], i % 2 ? STONE : STONE2, { k: .7 }) })];
/* 🌸 สวนบัวเรืองแสง: แอ่งน้ำ + บัวยักษ์ 3 ดอก + หินเหยียบ · พัง = แอ่งแห้ง ก้านบัวเหี่ยว */
export function lotusPond(ok = 1) { const a = pondBase(3.4, 2.6, ok), glow = [];
  if (ok) { for (const [x, z, s, c] of [[-.7, -.3, 1, PETAL0], [.8, .2, .8, 0xc8a8ff], [0, .75, .6, PETAL0]]) { const g = glowLotus(c); a.push(...off(g.parts, x, .1, z, s)); glow.push(...gl(g.glow, x, .1, z, s)) }
    for (const [x, z] of [[-1.5, .9], [1.5, -.8], [.2, -.95]]) a.push(P('cyl', [.55, .05, .55], [x, .14, z], PAD2)) }
  else for (const [x, z] of [[-.7, -.3], [.8, .2], [0, .75]]) a.push(P('cyl', [.05, .6, .05], [x, .35, z], 0x6a5a3a, { r: [0, 0, .5] }), P('sphere', [.3, .2, .3], [x + .2, .6, z], PETAL_D));
  return { parts: a, glow } }
/* 🌉 สะพานโคมข้ามธาร: ลำธารสั้น + สะพานโค้ง */
export function brookBridge(ok = 1) { const b = lanternBridge(3.4, ok), a = [P('box', [1.6, .1, 4.4], [0, .05, 0], ok ? WATER : 0x6a5a40), P('box', [.8, .11, 4.4], [0, .055, 0], ok ? WATER2 : 0x7a6a4a), ...[-1, 1].flatMap(k => [P('box', [.3, .2, 4.4], [k * .95, .1, 0], STONE2), ...reedTuft(k * 1.2, k * 1.5, 1)]), ...b.parts.map(q => ({ ...q, p: [q.p[0], q.p[1] - .25, q.p[2]] }))];
  return { parts: a, glow: b.glow.map(([x, y, z, c, r]) => [x, y - .25, z, c, r]) } }
/* 🏮 ท่าโคมลอย: แอ่งน้ำ + ท่าไม้ + เสาโคม · ซ่อมแล้ว = โคมดอกบัวลอยน้ำ (move) */
export function lampPier(ok = 1) { const a = pondBase(3.6, 3, ok), glow = [];
  for (let i = 0; i < 4; i++) if (ok || i % 2) a.push(P('box', [.55, .1, 1.3], [-1.6 + i * .55, .3, 0], i % 2 ? PLANK : 0x9a6a3a));
  for (const z of [-.6, .6]) a.push(P('cyl', [.12, .6, .12], [-1.85, .2, z], PLANK_D), P('cyl', [.12, .6, .12], [-.2, .2, z], PLANK_D));
  for (const z of [-.75, .75]) { a.push(P('cyl', [.07, 1.3, .07], [-1.3, .9, z], WOODB)); if (ok) { a.push(P('sphere', [.3, .38, .3], [-1.3, 1.6, z], LAMP), P('cone', [.36, .16, .36], [-1.3, 1.85, z], TEAL2)); glow.push([-1.3, 1.6, z, LAMP, 1.5]) } else a.push(P('sphere', [.26, .3, .26], [-1.1, .2, z * 1.3], 0x5a4a3a)) }
  if (ok) glow.push([.8, .4, -.5, 0xffd890, 1.3], [.4, .4, .6, 0xffd890, 1.3], [1.3, .4, .3, 0xffd890, 1.3]);
  return { parts: a, glow } }
/* 💧 แท่นเรียกน้ำ: แท่นหินหกเหลี่ยม + อ่าง · ซ่อมแล้ว = เกาะลอยจิ๋วเหนืออ่าง น้ำตกตกลงอ่าง (move ลอยขึ้นลง) · พัง = เกาะจิ๋วตกพื้น อ่างแห้ง */
export function skyAltar(ok = 1) { const a = [P('hex', [3.2, .35, 3.2], [0, .17, 0], STONE2), P('hex', [2.5, .35, 2.5], [0, .5, 0], STONE), P('cyl', [1.8, .3, 1.8], [0, .8, 0], STONE2), P('cyl', [1.4, .32, 1.4], [0, .82, 0], ok ? WATER2 : 0x7a6a4a)], glow = [];
  for (let i = 0; i < 4; i++) { const g = i / 4 * 6.283 + .78; a.push(P('cyl', [.24, ok ? 1.7 : .9, .24], [Math.cos(g) * 1.3, ok ? 1.15 : .75, Math.sin(g) * 1.3], ok ? 0xe8e0d0 : 0x9a9488)); if (ok) { a.push(P('sphere', [.26, .26, .26], [Math.cos(g) * 1.3, 2.1, Math.sin(g) * 1.3], 0x9af0ff)); glow.push([Math.cos(g) * 1.3, 2.1, Math.sin(g) * 1.3, 0x9af0ff, 1.1]) } }
  if (ok) glow.push([0, 1, 0, 0xa8e8ff, 2.2]); else a.push(...off(skyFalls(2.4, 0).parts, 2.1, -.5, .2, .3)); /* เกาะจิ๋วตกจมดินข้างแท่น */
  return { parts: a, glow } }
const ALTAR_ISLE = () => { const f = skyFalls(2.4, 1); return { parts: off(f.parts, -.42, 0, -.75, .3), glow: gl(f.glow, -.42, 0, -.75, .3) } }; /* น้ำตกของ skyFalls อยู่ที่ x 1.4 z 2.5 → เลื่อนให้ตกลงกลางอ่าง */
export const K2_MOVE = {
  lotus: () => ({ at: [0, 1.7, 0], kind: 'orbit', parts: [0, 1, 2, 3, 4].map(i => P('sphere', [.13, .13, .13], [Math.cos(i * 1.26) * 1.1, Math.sin(i * 2.1) * .35, Math.sin(i * 1.26) * 1.1], i % 2 ? 0xfff2a0 : 0xa8ffe0)) }),
  pond: () => ({ at: [0, .12, 0], kind: 'bob', parts: [[-1.2, -.8], [1.3, .9]].flatMap(([x, z]) => off(floatLamp().parts, x, 0, z, .8)) }),
  bridge: () => ({ at: [0, .12, 0], kind: 'bob', parts: [[-.1, -1.5], [.2, 1.6]].flatMap(([x, z]) => off(floatLamp().parts, x, 0, z, .7)) }),
  pier: () => ({ at: [0, .12, 0], kind: 'bob', parts: [[.8, -.5], [.4, .6], [1.3, .3]].flatMap(([x, z]) => off(floatLamp().parts, x, 0, z, 1)) }),
  altar: () => ({ at: [0, 1.75, 0], kind: 'bob', parts: ALTAR_ISLE().parts }),
};
const G = (fn, ok) => fn(ok).glow;
export const K2_REPAIR = {
  lotusA: { broken: () => lotusHouse(0).parts, fixed: () => lotusHouse(1).parts, glow: () => G(lotusHouse, 1), move: K2_MOVE.lotus, done: 'บ้านบัวบานสะพรั่ง โคมสว่างอีกครั้ง!' },
  lotusB: { broken: () => lotusHouse(0).parts, fixed: () => lotusHouse(1, 0xc8a8ff, 0xe8d8ff).parts, glow: () => lotusHouse(1, 0xc8a8ff, 0xe8d8ff).glow, move: K2_MOVE.lotus, done: 'บ้านบัวม่วงเรืองแสงทั่วฝั่งตะวันออก!' },
  pond: { broken: () => lotusPond(0).parts, fixed: () => lotusPond(1).parts, glow: () => G(lotusPond, 1), move: K2_MOVE.pond, done: 'น้ำกลับมา บัวยักษ์เรืองแสงบานแล้ว!' },
  bridge: { broken: () => brookBridge(0).parts, fixed: () => brookBridge(1).parts, glow: () => G(brookBridge, 1), move: K2_MOVE.bridge, done: 'โคมบนสะพานสว่างไสว ข้ามธารได้แล้ว!' },
  pier: { broken: () => lampPier(0).parts, fixed: () => lampPier(1).parts, glow: () => G(lampPier, 1), move: K2_MOVE.pier, done: 'โคมดอกบัวลอยเต็มท่าน้ำ!' },
  altar: { broken: () => skyAltar(0).parts, fixed: () => skyAltar(1).parts, glow: () => [...G(skyAltar, 1), ...ALTAR_ISLE().glow.map(([x, y, z, c, r]) => [x, y + 1.75, z, c, r])], move: K2_MOVE.altar, done: 'เกาะลอยกลับขึ้นฟ้า น้ำตกไหลลงแท่นอีกครั้ง!' },
};
/* ⛩️ ฉากจบเกาะ 2: ศาลวิญญาณน้ำ · ซ่อมแล้ว = ลูกแก้วลอยกลับ + ลูกปัดโคจร (move 'ring' ที่ y 9) */
const ORB = q => q.p[1] === 9;
K2_REPAIR.shrine = { broken: () => waterShrine(0).parts, fixed: () => waterShrine(1).parts.filter(q => !ORB(q)), glow: () => waterShrine(1).glow,
  move: () => ({ at: [0, 9, 0], kind: 'ring', core: [.82, 0xe8fdff], parts: [...waterShrine(1).parts.filter(ORB).map(q => ({ ...q, p: [q.p[0], 0, q.p[2]] })), ...shrineRing()] }), done: 'ลูกแก้ววิญญาณน้ำกลับคืนสู่ศาลแล้ว!' };
