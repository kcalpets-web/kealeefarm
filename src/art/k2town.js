// 🪷 เกาะ 2 บึงริมน้ำ → นครบัวลอยน้ำ (ผู้ออกแบบ 7 ธ.ค.: เกาะถัดไปต้องแฟนตาซี อลังการกว่าเกาะ 1)
// ชาวบึงอยู่บ้านดอกบัวตูมบนใบบัวยักษ์ · สะพานโค้งแขวนโคม · ศาลวิญญาณน้ำ (ลูกแก้วลอย + วงแหวนหมุน) · เกาะลอยฟ้าเทน้ำตกลงทะเลสาบ
// ชิ้นส่วนคืน { parts, glow } · glow = [x, y, z, สี, ขนาด] จุดเรืองแสง (ฉากใส่ sprite แบบบวกแสง)
import { part as P } from './kit.js';

const PAD = 0x4aa86a, PAD2 = 0x6ac884, PETAL = 0xf6a8c8, PETAL2 = 0xffd0e4, PETAL_D = 0xa87888, GOLD = 0xf0c040, WOODB = 0x8a5a3a, STONE = 0xc8d0d8, STONE2 = 0xa8b4c0, TEAL = 0x3aa8a0, TEAL2 = 0x2a8a88, ROCK = 0x8a8278, LAMP = 0xffd870;
const off = (a, x, y, z, s = 1) => a.map(q => ({ ...q, z: q.z.map(v => v * s), p: [x + q.p[0] * s, y + q.p[1] * s, z + q.p[2] * s] }));
const gl = (g, x, y, z, s = 1) => g.map(([a, b, c, col, r]) => [x + a * s, y + b * s, z + c * s, col, r * s]);

/* 🪷 บ้านดอกบัวตูมบนใบบัวยักษ์ · ok = ซ่อมแล้ว (ดอกบัวสดเรืองแสง) / พัง (ใบขาด ดอกเหี่ยว) */
export function lotusHouse(ok = 1) { const a = [], glow = [];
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
