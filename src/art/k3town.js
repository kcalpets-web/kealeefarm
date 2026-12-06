// 🌳 เกาะ 3 นครต้นไม้ยักษ์ (ภาพตัวอย่าง · ผู้ออกแบบ: เกาะถัดไปต้องแฟนตาซี อลังการ)
// ต้นไม้โลกกลางเกาะ (บันไดเวียน · ลานรอบลำต้น · บ้านบนกิ่ง) · ต้นไม้ยักษ์รอบๆ + สะพานเชือก · เห็ดยักษ์เรืองแสง · ศาลคริสตัลที่โคนต้น · หิ่งห้อย
// ทุกฟังก์ชันคืน { parts, glow: [[x,y,z,สี,ขนาด]] } · ok = ซ่อมแล้ว (เขียวสด เรืองแสง) / พัง (ใบเหี่ยว คริสตัลดับ)
import { part as P } from './kit.js';

const BARK = 0x7a5034, BARK2 = 0x5e3c26, BARK3 = 0x94643e, ROOT = 0x6a4630, LEAF = 0x2e8a5a, LEAF2 = 0x3aa66a, LEAF3 = 0x52c07a, DEAD = 0x8a7a4a, DEAD2 = 0x6a5e3e;
const PLANK = 0xc8955a, PLANK2 = 0xb07e48, ROPE = 0xd8bc84, ROOF = 0x3a7ab8, ROOF2 = 0x2a5e98, WALL = 0xf0e0c0, LAMP = 0xffd27a, CRY = 0x7af0ff, CRY2 = 0xb8a0ff, CRY_D = 0x5a6a7a, STEM = 0xf2e8d6;
const off = (a, x, y, z, s = 1) => a.map(q => ({ ...q, z: q.z.map(v => v * s), p: [x + q.p[0] * s, y + q.p[1] * s, z + q.p[2] * s] }));
const gl = (g, x, y, z, s = 1) => g.map(([a, b, c, col, r]) => [x + a * s, y + b * s, z + c * s, col, r * s]);
const add = (out, r, x, y, z, s = 1) => { out.parts.push(...off(r.parts, x, y, z, s)); out.glow.push(...gl(r.glow, x, y, z, s)) };

/* 🏠 บ้านบนกิ่ง: ทรงกลมไม้ หลังคากรวยฟ้า หน้าต่างกลมเรืองแสง · พัง = หลังคาเปิด ผนังโหว่ */
export function treeHouse(ok = 1, roof = ROOF) { const a = [], glow = [];
  a.push(P('cyl', [1.5, 1.1, 1.5], [0, .55, 0], ok ? WALL : 0xb8a888), P('cyl', [1.6, .12, 1.6], [0, 1.1, 0], BARK3));
  if (ok) { a.push(P('cone', [2.1, 1.3, 2.1], [0, 1.8, 0], roof), P('cone', [.5, .5, .5], [0, 2.6, 0], ROOF2), P('sphere', [.14, .14, .14], [0, 2.9, 0], LAMP),
      P('rbox', [.44, .62, .1], [0, .34, .74], BARK2, { k: .4 }), P('sphere', [.34, .34, .08], [-.42, .72, .66], LAMP), P('sphere', [.3, .3, .08], [.48, .7, .62], LAMP), P('cyl', [.05, .5, .05], [.9, 1.3, .4], BARK2), P('sphere', [.22, .28, .22], [.9, 1.0, .4], LAMP));
    glow.push([-.42, .72, .8, LAMP, .9], [.48, .7, .76, LAMP, .8], [.9, 1, .4, LAMP, 1.2], [0, 2.9, 0, LAMP, .7]) }
  else a.push(P('cone', [2, .8, 2], [.5, .5, .9], DEAD2, { r: [.9, 0, .4] }), P('box', [.6, .5, .1], [0, .6, .76], 0x3a2a1a), P('box', [.9, .08, .2], [-.8, .1, .5], PLANK2, { r: [0, .6, 0] }));
  return { parts: a, glow } }

/* 🪢 สะพานเชือกจาก a ไป b ([x,y,z]) · หย่อนกลาง · พัง = ไม้หลุดเป็นช่วง ไม่มีโคม */
export function ropeBridge(A, B, ok = 1) { const a = [], glow = [], dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), n = Math.max(4, Math.round(L / .42)), nx = Math.cos(ry), nz = -Math.sin(ry);
  const at = t => [A[0] + dx * t, A[1] + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * L * .07, A[2] + dz * t];
  for (let i = 0; i <= n; i++) { const t = i / n, [x, y, z] = at(t); if (!ok && i % 3 === 1 && i > 1 && i < n - 1) continue; a.push(P('box', [1.1, .07, .3], [x, y, z], i % 2 ? PLANK : PLANK2, { r: [0, ry, 0] }));
    for (const k of [-1, 1]) if (i % 2 === 0 && (ok || i % 4)) a.push(P('sphere', [.07, .07, .07], [x + nx * .55 * k, y + .55, z + nz * .55 * k], ROPE)) }
  for (const k of [-1, 1]) for (let i = 0; i <= 24; i++) { const t = i / 24, [x, y, z] = at(t); if (ok || i % 5) a.push(P('sphere', [.06, .06, .06], [x + nx * .55 * k, y + .58, z + nz * .55 * k], ROPE)) }
  if (ok) for (const t of [.25, .5, .75]) { const [x, y, z] = at(t); a.push(P('sphere', [.2, .26, .2], [x + nx * .55, y + .35, z + nz * .55], LAMP)); glow.push([x + nx * .55, y + .35, z + nz * .55, LAMP, 1]) }
  return { parts: a, glow } }

/* 🍄 เห็ดยักษ์เรืองแสง (ใช้เป็นหลังคา/โคมก็ได้) */
export function glowShroom(h = 2, c = 0x6ae0ff, ok = 1) { const a = [P('cyl', [.36 * h / 2, h, .36 * h / 2], [0, h / 2, 0], STEM), P('dome', [1.7 * h / 2, .8 * h / 2, 1.7 * h / 2], [0, h, 0], ok ? c : 0x8a8478), P('cyl', [1.5 * h / 2, .06, 1.5 * h / 2], [0, h + .01, 0], ok ? 0xe8fcff : 0x9a9488)];
  if (ok) for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283; a.push(P('sphere', [.16, .1, .16], [Math.cos(g) * .45 * h / 2, h + .32 * h / 2, Math.sin(g) * .45 * h / 2], 0xffffff)) }
  return { parts: a, glow: ok ? [[0, h + .2, 0, c, 1.6 * h / 2], [0, h * .7, 0, c, 1.1 * h / 2]] : [] } }

/* 💎 ศาลคริสตัล: ฐานรากไม้ + กลุ่มคริสตัล + หัวใจคริสตัลลอย (y 4.2) · พัง = คริสตัลมืด แตก หัวใจหาย */
export function crystalShrine(ok = 1) { const a = [], glow = [];
  a.push(P('cyl', [3.6, .4, 3.6], [0, .2, 0], 0x8a8a7a), P('cyl', [2.8, .4, 2.8], [0, .6, 0], 0xa8a898), P('cyl', [2, .3, 2], [0, .95, 0], 0x8a8a7a));
  for (let i = 0; i < 6; i++) { const g = i / 6 * 6.283 + .3; a.push(P('cyl', [.5, 1.6, .5], [Math.cos(g) * 1.9, .7, Math.sin(g) * 1.9], ROOT, { r: [Math.sin(g) * .5, 0, -Math.cos(g) * .5] })) }
  const cl = [[0, 0, 1.9, 0], [.55, .3, 1.2, .35], [-.5, .25, 1.4, -.3], [.2, -.55, 1.1, .2], [-.3, -.5, 1, -.2]];
  for (const [x, z, h, t] of cl) { const c = ok ? (h > 1.3 ? CRY : CRY2) : CRY_D; a.push(P('hex', [.5 * h / 1.4, h, .5 * h / 1.4], [x, 1.1 + h / 2, z], c, { r: [t * .5, 0, t] }), P('pyr', [.5 * h / 1.4, .5, .5 * h / 1.4], [x + Math.sin(t) * -h / 2, 1.1 + h + .2, z], c, { r: [t * .5, 0, t] })) }
  if (ok) { a.push(P('drop', [.9, 1.4, .9], [0, 4.2, 0], 0xb8f8ff, { r: [Math.PI, 0, 0] })); glow.push([0, 2, 0, CRY, 2.6], [0, 4.2, 0, 0xc8fcff, 3.4], [.6, 1.7, .3, CRY2, 1.2], [-.5, 1.8, .3, CRY, 1.2]) }
  else a.push(P('hex', [.4, .9, .4], [1.3, 1.2, .9], CRY_D, { r: [1.3, 0, .4] }), P('hex', [.3, .6, .3], [-1.2, 1.15, 1], CRY_D, { r: [1.4, .5, 0] }));
  return { parts: a, glow } }

/* 🌳 ต้นไม้ยักษ์รอบนอก: ลำต้น + ราก + พุ่มใบ + ลาน (สูง py) + บ้าน 1 หลัง */
export function bigTree(h = 7, py = 4, ok = 1, roof = ROOF) { const a = [], glow = [], w = h * .2;
  a.push(P('cyl', [w, h, w], [0, h / 2, 0], BARK), P('cyl', [w * 1.25, h * .3, w * 1.25], [0, h * .15, 0], BARK2));
  for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .4; a.push(P('cone', [w * .5, w * 1.8, w * .5], [Math.cos(g) * w * .7, w * .3, Math.sin(g) * w * .7], ROOT, { r: [Math.sin(g) * 1.2, 0, -Math.cos(g) * 1.2] })) }
  const LC = ok ? [LEAF, LEAF2, LEAF3] : [DEAD, DEAD2, DEAD];
  for (const [x, y, z, s, c] of [[0, h + .6, 0, 2.2, 0], [-1.6, h - .2, .4, 1.6, 1], [1.5, h - .1, -.3, 1.7, 2], [.3, h + 1.6, -.4, 1.5, 1], [-.4, h - .4, -1.4, 1.4, 2], [.8, h - .5, 1.3, 1.3, 0]]) a.push(P('sphere', [s * 2, s * 1.4, s * 2], [x, y, z], LC[c]));
  if (ok) for (let i = 0; i < 6; i++) { const g = i * 1.1; a.push(P('sphere', [.24, .3, .24], [Math.cos(g) * 2.2, h - .6 + (i % 2) * .6, Math.sin(g) * 2.2], LAMP)); glow.push([Math.cos(g) * 2.2, h - .6 + (i % 2) * .6, Math.sin(g) * 2.2, LAMP, .9]) }
  a.push(P('cyl', [w + 2.6, .2, w + 2.6], [0, py, 0], ok ? PLANK : PLANK2), P('cyl', [w + 2.7, .1, w + 2.7], [0, py - .14, 0], BARK3));
  for (let i = 0; i < 4; i++) { const g = i / 4 * 6.283 + .78; a.push(P('cyl', [.12, py, .12], [Math.cos(g) * (w / 2 + 1.1), py / 2, Math.sin(g) * (w / 2 + 1.1)], BARK2)) }
  const hs = treeHouse(ok, roof); a.push(...off(hs.parts, 0, py + .1, w / 2 + .8, .8)); glow.push(...gl(hs.glow, 0, py + .1, w / 2 + .8, .8));
  return { parts: a, glow } }

/* 🌲 ต้นไม้โลก (กลางเกาะ): ลำต้นใหญ่สูง 13 · ราก · บันไดเวียน · ลาน 2 ชั้น (y 4.5 · 9) · บ้าน 4 หลัง · พุ่มใบใหญ่ + ผลเรืองแสง */
export function worldTree(ok = 1) { const a = [], glow = [], H = 13, W = 3.4;
  a.push(P('cyl', [W, H, W], [0, H / 2, 0], BARK), P('cyl', [W * 1.3, 3, W * 1.3], [0, 1.5, 0], BARK2), P('cyl', [W * .8, H * .9, W * .8], [.5, H * .5, .3], BARK3));
  for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283 + .2; a.push(P('cone', [1.1, 4.4, 1.1], [Math.cos(g) * 2.6, .7, Math.sin(g) * 2.6], ROOT, { r: [Math.sin(g) * 1.25, 0, -Math.cos(g) * 1.25] })) }
  for (let i = 0; i < 34; i++) { const g = i * .42, y = .3 + i * .26; if (!ok && i % 4 === 2) continue; a.push(P('box', [1, .1, .45], [Math.cos(g) * (W / 2 + .5), y, Math.sin(g) * (W / 2 + .5)], i % 2 ? PLANK : PLANK2, { r: [0, -g, 0] })) } /* บันไดเวียน */
  for (const [y, r] of [[4.5, 3.6], [9, 3]]) { a.push(P('cyl', [W + r * 2, .24, W + r * 2], [0, y, 0], ok ? PLANK : PLANK2), P('cyl', [W + r * 2 + .1, .12, W + r * 2 + .1], [0, y - .16, 0], BARK3));
    for (let i = 0; i < 16; i++) { const g = i / 16 * 6.283; if (ok || i % 3) a.push(P('cyl', [.08, .5, .08], [Math.cos(g) * (W / 2 + r - .1), y + .3, Math.sin(g) * (W / 2 + r - .1)], BARK2)) }
    for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .5; a.push(P('cone', [.4, r * 1.2, .4], [Math.cos(g) * (W / 2 + r * .45), y - r * .35, Math.sin(g) * (W / 2 + r * .45)], BARK2, { r: [Math.sin(g) * -.9, 0, Math.cos(g) * .9] })) } }
  for (const [g, y, rr, rf] of [[.6, 4.6, 4.3, ROOF], [2.6, 4.6, 4.3, 0xc85a6a], [4.4, 4.6, 4.3, ROOF], [1.6, 9.1, 3.8, 0xe89a3a], [3.9, 9.1, 3.8, 0x8a5ac8]]) { const hs = treeHouse(ok, rf), x = Math.cos(g) * rr, z = Math.sin(g) * rr; a.push(...off(hs.parts, x, y, z, .85)); glow.push(...gl(hs.glow, x, y, z, .85)) }
  const LC = ok ? [LEAF, LEAF2, LEAF3] : [DEAD, DEAD2, DEAD];
  for (const [x, y, z, s, c] of [[0, 15, 0, 5, 0], [-4.5, 13.5, 1, 3.6, 1], [4.6, 13.6, -.5, 3.8, 2], [-1, 17, -1, 3.6, 1], [1.8, 13, 3.4, 3.2, 2], [-2.4, 13.2, -3.6, 3.4, 0], [3.4, 16, 2, 2.8, 1], [-4, 16.2, -1.6, 2.6, 2]]) a.push(P('sphere', [s * 2, s * 1.3, s * 2], [x, y, z], LC[c]));
  if (ok) { for (let i = 0; i < 16; i++) { const g = i * .9, r = 4.2 + (i % 3), y = 12 + (i % 4) * .9; const c = i % 3 ? 0xffd27a : 0x9af0ff; a.push(P('sphere', [.34, .42, .34], [Math.cos(g) * r, y, Math.sin(g) * r], c)); glow.push([Math.cos(g) * r, y, Math.sin(g) * r, c, 1.3]) }
    for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283; for (let j = 0; j < 3; j++) a.push(P('sphere', [.12, .12, .12], [Math.cos(g) * 5.2, 11.4 - j * .5, Math.sin(g) * 5.2], 0x6ac87a)); a.push(P('sphere', [.2, .24, .2], [Math.cos(g) * 5.2, 9.9, Math.sin(g) * 5.2], LAMP)); glow.push([Math.cos(g) * 5.2, 9.9, Math.sin(g) * 5.2, LAMP, .9]) } } /* เถาวัลย์ + โคมห้อย */
  return { parts: a, glow } }

/* ฉากรวม (ภาพตัวอย่าง): ต้นไม้โลก + ต้นไม้ยักษ์ 4 ต้น + สะพานเชือก + ศาลคริสตัล + เห็ดยักษ์ */
export function k3TownScene(ok = 1) { const out = { parts: [], glow: [] };
  add(out, worldTree(ok), 0, 0, -4);
  const T = [[-11, -3, 7, 4, ROOF], [11, -2, 7.5, 4, 0xc85a6a], [-8, 7, 6, 3.4, 0xe89a3a], [8.5, 7.5, 6.2, 3.4, 0x8a5ac8]];
  for (const [x, z, h, py, rf] of T) add(out, bigTree(h, py, ok, rf), x, 0, z);
  for (const [x, z, py] of [[-11, -3, 4], [11, -2, 4]]) { const s = Math.sign(x); add(out, ropeBridge([x - s * 2.4, py + .1, z], [s * 5.1, 4.62, -4 + (z + 4) * .2], ok), 0, 0, 0) }
  add(out, ropeBridge([-8 + 2.2, 3.5, 7 - .8], [-2.8, 4.62, -.2], ok), 0, 0, 0); add(out, ropeBridge([8.5 - 2.2, 3.5, 7.5 - .8], [2.8, 4.62, -.2], ok), 0, 0, 0);
  add(out, crystalShrine(ok), 0, 0, 3.2, .9);
  for (const [x, z, h, c] of [[-4.5, 4.5, 2.4, 0x6ae0ff], [4.8, 4.2, 2, 0xff8ad8], [-14, 3, 3.2, 0x8af0a8], [14, 4, 2.8, 0x6ae0ff], [-3, 10, 1.6, 0xff8ad8], [3.4, 11, 1.8, 0x8af0a8], [-15, -8, 3.6, 0xb89aff], [15.5, -7, 3.4, 0xff8ad8], [0, 12.5, 1.4, 0x6ae0ff]]) add(out, glowShroom(h, c, ok), x, 0, z);
  return out }

// ---------- 🚧 อุปสรรคเกาะ 3 (แกน z ของโมเดล = แนวทางเดิน · กั้นขวางแกน x กว้าง ~2.6) · shut = ปิด · open = เปิดแล้ว ----------
const plc = (parts, x, z, s = 1, ry = 0, y = 0) => { const c = Math.cos(ry), n = Math.sin(ry); return parts.map(q => { const px = q.p[0] * s, pz = q.p[2] * s; return { ...q, z: q.z.map(v => v * s), p: [x + px * c + pz * n, y + q.p[1] * s, z - px * n + pz * c], r: [q.r[0], q.r[1] + ry, q.r[2]] } }) };
const trunk = (x, h = 2.2, c = BARK) => [P('cyl', [.42, h, .42], [x, h / 2, 0], c), P('cone', [.6, .5, .6], [x, .15, 0], BARK2)];
const stump = (x, z, s = 1) => [P('cyl', [.7 * s, .45 * s, .7 * s], [x, .22 * s, z], BARK), P('cyl', [.6 * s, .05, .6 * s], [x, .46 * s, z], 0xe0c08a)];
const fern = (x, z, s = 1) => [0, 1, 2, 3, 4].map(i => P('drop', [.22 * s, .9 * s, .1 * s], [x + Math.cos(i * 1.26) * .2 * s, .35 * s, z + Math.sin(i * 1.26) * .2 * s], i % 2 ? 0x3a9a5a : 0x2e8a4e, { r: [Math.sin(i * 1.26) * .9, 0, -Math.cos(i * 1.26) * .9] }));
const bearBody = sit => sit ? [P('sphere', [1.3, 1.3, 1.1], [0, .65, 0], 0x7a5032), P('sphere', [.9, .8, .8], [0, 1.55, .1], 0x8a5a3a), P('sphere', [.4, .3, .3], [0, 1.45, .48], 0xd8b088), P('sphere', [.12, .1, .1], [0, 1.55, .62], 0x2a1a1a), ...[-1, 1].flatMap(k => [P('sphere', [.28, .28, .2], [k * .36, 1.95, .05], 0x7a5032), P('sphere', [.08, .1, .05], [k * .2, 1.7, .5], 0x1a1a1a)]), P('cyl', [.5, .5, .5], [.3, .95, .55], 0xe8a83a), P('cyl', [.52, .08, .52], [.3, 1.22, .55], 0xc88a2a)]
  : [P('sphere', [2.4, 1.3, 1.5], [0, .62, 0], 0x7a5032), P('sphere', [1, .9, .95], [1.25, .6, .15], 0x8a5a3a), P('sphere', [.42, .32, .35], [1.68, .5, .3], 0xd8b088), P('sphere', [.13, .1, .1], [1.86, .55, .35], 0x2a1a1a), P('sphere', [.3, .3, .2], [1.2, 1.05, -.05], 0x7a5032), P('box', [.18, .03, .03], [1.45, .7, .55], 0x1a1a1a), ...[[-.7, .7], [.5, .7], [-.7, -.7], [.5, -.7]].map(([x, z]) => P('sphere', [.45, .35, .45], [x, .2, z], 0x6a4428)), ...[0, 1, 2].map(i => P('box', [.18, .12, .04], [1.7 + i * .25, 1.35 + i * .2, .2], 0xffffff))]; /* Zzz */
const hive = () => [P('sphere', [.8, 1.1, .8], [0, 1.9, 0], 0xe8b04a), ...[0, 1, 2].map(i => P('cyl', [.82 - i * .12, .08, .82 - i * .12], [0, 1.55 + i * .35, 0], 0xc8902a)), P('sphere', [.2, .2, .1], [0, 1.6, .38], 0x3a2a1a)];
const wasps = n => Array.from({ length: n }, (_, i) => { const g = i * 2.4, x = Math.cos(g) * (.8 + (i % 3) * .3), y = 1.2 + (i % 4) * .3, z = Math.sin(g) * .6; return [P('sphere', [.2, .14, .14], [x, y, z], 0xffd23a), P('box', [.06, .15, .15], [x, y, z], 0x2a2a2a), P('sphere', [.14, .06, .1], [x, y + .1, z], 0xe8f8ff)] }).flat();
export const K3_OBS = {
  roots: { shut: () => [...[-1, 0, 1].map(k => P('cyl', [.55 + Math.abs(k) * .1, 3.2, .55], [0, .35, k * .45], k ? ROOT : BARK2, { r: [0, 0, 1.57 + k * .12] })), ...[-1, 1].map(k => P('cone', [.4, 1.2, .4], [k * 1.2, .6, k * .3], ROOT, { r: [k * .5, 0, k * .6] })), ...fern(-1.5, .9), ...fern(1.5, -.8)],
    open: () => [...stump(-1.35, .2, .9), ...stump(1.35, -.2, .9), P('cyl', [.5, 1, .5], [-1.3, .25, .9], ROOT, { r: [1.57, .4, 0] }), ...fern(-1.6, .9), ...fern(1.6, -.8)] },
  web: { shut: () => { const a = [...trunk(-1.4), ...trunk(1.4)]; for (let i = 0; i < 8; i++) { const g = i / 8 * Math.PI; a.push(P('box', [2.6, .04, .04], [0, 1.15, 0], 0xf0f0f8, { r: [0, 0, g] })) } for (const r of [.4, .75, 1.05]) for (let i = 0; i < 16; i++) { const g = i / 16 * 6.283; a.push(P('sphere', [.06, .06, .06], [Math.cos(g) * r, 1.15 + Math.sin(g) * r, 0], 0xf8f8ff)) }
      return [...a, P('sphere', [.5, .4, .4], [.3, 1.6, .1], 0x3a2a4a), P('sphere', [.3, .26, .26], [.3, 1.85, .25], 0x4a3a5a), ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(k => P('box', [.5, .04, .04], [.3 + k * .4, 1.55 - i * .08, .1 + (i - 1.5) * .12], 0x2a1a3a, { r: [0, 0, k * (.5 + i * .1)] }))), ...[-1, 1].map(k => P('sphere', [.07, .07, .05], [.3 + k * .08, 1.9, .42], 0xff4a4a))] },
    open: () => [...trunk(-1.4), ...trunk(1.4), ...[0, 1].map(i => P('box', [.5, .04, .04], [-1.1, .8 + i * .5, 0], 0x5a5a5a, { r: [0, 0, .6 - i] })), P('box', [.4, .04, .04], [1.1, 1.4, 0], 0x5a5a5a, { r: [0, 0, -.5] })] },
  spore: { shut: () => [...[[-.9, 0, 1.6], [.8, .2, 1.3], [0, -.35, 1.1]].flatMap(([x, z, h]) => [P('cyl', [.3 * h, h, .3 * h], [x, h / 2, z], STEM), P('dome', [1.3 * h, .7 * h, 1.3 * h], [x, h, z], 0xa86ac8), ...[0, 1, 2].map(i => P('sphere', [.14, .1, .14], [x + Math.cos(i * 2) * .35 * h, h + .3 * h, z + Math.sin(i * 2) * .35 * h], 0xf0d8ff))]),
      ...Array.from({ length: 14 }, (_, i) => P('sphere', [.5 + (i % 3) * .2, .4 + (i % 2) * .2, .5], [Math.cos(i * 1.9) * 1.2, 1.9 + (i % 4) * .3, Math.sin(i * 1.9) * .6], i % 2 ? 0xe0c8f0 : 0xd0b8e8))],
    open: () => [...[[-1.45, .3, .8], [1.45, -.2, .7]].flatMap(([x, z, h]) => [P('cyl', [.3 * h, h, .3 * h], [x, h / 2, z], STEM), P('dome', [1.3 * h, .5 * h, 1.3 * h], [x, h, z], 0x8a6a9a)])] },
  bear: { shut: () => bearBody(0).map(q => ({ ...q, p: [q.p[0] - .3, q.p[1], q.p[2]] })), open: () => plc(bearBody(1), 1.6, .2, .8, -.6) },
  log: { shut: () => [P('cyl', [.95, 3.4, .95], [0, .48, 0], BARK, { r: [0, 0, 1.57] }), P('cyl', [.82, .05, .82], [1.72, .48, 0], 0xe0c08a, { r: [0, 0, 1.57] }), P('cyl', [.82, .05, .82], [-1.72, .48, 0], 0xe0c08a, { r: [0, 0, 1.57] }), P('cyl', [.2, 1, .2], [.5, 1.1, .1], BARK2, { r: [.3, 0, -.6] }), P('sphere', [.8, .6, .8], [.85, 1.5, .2], LEAF2), P('sphere', [.6, .5, .6], [-.6, 1.05, -.3], 0x6aa84a)],
    open: () => [P('cyl', [.95, 1.2, .95], [-1.6, .48, .3], BARK, { r: [0, .4, 1.57] }), P('cyl', [.95, 1.2, .95], [1.6, .48, -.3], BARK, { r: [0, -.4, 1.57] }), P('cyl', [.82, .05, .82], [-1, .48, .05], 0xe0c08a, { r: [0, .4, 1.57] }), P('cyl', [.82, .05, .82], [1, .48, -.05], 0xe0c08a, { r: [0, -.4, 1.57] }), ...[0, 1, 2, 3].map(i => P('box', [.12, .04, .08], [(i - 1.5) * .3, .03, .5], 0xe8d0a0))] },
  rbridge: { shut: () => [P('box', [3, .06, 1.8], [0, .02, 0], 0x1a2a22), P('box', [3, .07, .9], [0, .025, 0], 0x0e1a14), ...[-1, 1].flatMap(k => [P('cyl', [.14, .9, .14], [-.75, .45, k * .95], BARK2), P('cyl', [.14, .9, .14], [.75, .45, k * .95], BARK2), P('box', [1, .07, .3], [k * .55, .1, k * 1.05], PLANK2, { r: [k * .4, 0, 0] })]), P('sphere', [.06, .06, .5], [-.75, .8, -.7], ROPE), P('sphere', [.06, .06, .5], [.75, .78, .7], ROPE)],
    open: () => [P('box', [3, .06, 1.8], [0, .02, 0], 0x1a2a22), P('box', [3, .07, .9], [0, .025, 0], 0x0e1a14), ...[0, 1, 2, 3, 4, 5].map(i => P('box', [1.3, .07, .26], [0, .12, -.85 + i * .34], i % 2 ? PLANK : PLANK2)), ...[-1, 1].flatMap(k => [P('cyl', [.14, .9, .14], [k * .75, .45, -.95], BARK2), P('cyl', [.14, .9, .14], [k * .75, .45, .95], BARK2), P('box', [.05, .05, 1.9], [k * .75, .7, 0], 0x6ab84a)])] },
  wasp: { shut: () => [...trunk(-1.3, 2.6), P('cyl', [.18, 1.6, .18], [-.6, 2.4, 0], BARK2, { r: [0, 0, 1.4] }), ...plc(hive(), .1, 0, .9, 0, .3), ...wasps(9)], open: () => [...trunk(-1.3, 2.6), P('cyl', [.18, 1.6, .18], [-.6, 2.4, 0], BARK2, { r: [0, 0, 1.4] }), P('cyl', [.05, .5, .05], [.1, 1.95, 0], 0x5a4030), P('sphere', [.5, .3, .5], [1.4, .15, .4], 0x8a6a3a)] },
  thorn: { shut: () => { const a = []; for (let i = 0; i < 6; i++) { const x = -1.2 + i * .48, z = (i % 2 - .5) * .4; a.push(P('sphere', [.85, 1, .85], [x, .55, z], i % 2 ? 0x3a6a3a : 0x4a7a3a)); for (let j = 0; j < 4; j++) { const g = j * 1.6 + i; a.push(P('cone', [.08, .4, .08], [x + Math.cos(g) * .4, .6 + Math.sin(g * 2) * .3, z + Math.sin(g) * .4], 0xd8c8a0, { r: [Math.sin(g) * 1.4, 0, -Math.cos(g) * 1.4] })) } } return a },
    open: () => [...[-1.5, 1.5].flatMap(x => [P('sphere', [.8, .7, .8], [x, .38, 0], 0x3a6a3a), ...[0, 1, 2].map(j => P('cone', [.08, .4, .08], [x + Math.cos(j * 2) * .35, .5, Math.sin(j * 2) * .35], 0xd8c8a0, { r: [Math.sin(j * 2) * 1.4, 0, -Math.cos(j * 2) * 1.4] }))]), ...[0, 1, 2].map(i => P('box', [.4, .05, .06], [(i - 1) * .4, .03, .3], 0x5a7a3a, { r: [0, i, 0] }))] },
  rgate: { shut: () => [...[-1, 1].flatMap(k => [P('cyl', [.6, 2.8, .6], [k * 1.35, 1.4, 0], ROOT), P('cone', [.8, .6, .8], [k * 1.35, .2, 0], BARK2)]), P('cyl', [.5, 3.2, .5], [0, 2.75, 0], ROOT, { r: [0, 0, 1.57] }), ...[-.7, 0, .7].map(x => P('cyl', [.3, 2.4, .3], [x, 1.2, 0], BARK2, { r: [0, 0, x * .15] })), P('hex', [.5, .7, .5], [0, 1.4, .25], CRY_D), P('pyr', [.5, .3, .5], [0, 1.9, .25], CRY_D)],
    open: () => [...[-1, 1].flatMap(k => [P('cyl', [.6, 2.8, .6], [k * 1.35, 1.4, 0], ROOT), P('cone', [.8, .6, .8], [k * 1.35, .2, 0], BARK2), P('cyl', [.3, 2, .3], [k * 1.6, .7, .3], BARK2, { r: [0, 0, k * .5] })]), P('cyl', [.5, 3.2, .5], [0, 2.75, 0], ROOT, { r: [0, 0, 1.57] }), P('hex', [.5, .7, .5], [0, 3.35, 0], CRY), P('pyr', [.5, .3, .5], [0, 3.85, 0], CRY), P('pyr', [.5, .3, .5], [0, 2.85, 0], CRY, { r: [Math.PI, 0, 0] })] },
  vineGate: { shut: () => [...[-1, 1].map(k => P('cyl', [.32, 2.6, .32], [k * 1.35, 1.3, 0], BARK)), P('cyl', [.26, 3, .26], [0, 2.55, 0], BARK2, { r: [0, 0, 1.57] }), ...Array.from({ length: 11 }, (_, i) => P('box', [.12, 2 - (i % 3) * .3, .08], [-1.15 + i * .23, 1.5 + (i % 3) * .15, 0], i % 2 ? 0x3a9a4a : 0x4aaa5a)), ...[0, 1, 2, 3].map(i => P('sphere', [.16, .16, .1], [-.9 + i * .6, 1.4 + (i % 2) * .4, .08], i % 2 ? 0xff8ad8 : 0xfff2a0))],
    open: () => [...[-1, 1].map(k => P('cyl', [.32, 2.6, .32], [k * 1.35, 1.3, 0], BARK)), P('cyl', [.26, 3, .26], [0, 2.55, 0], BARK2, { r: [0, 0, 1.57] }), ...[-1, 1].flatMap(k => [0, 1, 2].map(i => P('box', [.12, 1.8, .08], [k * (1.1 - i * .08), 1.5, .1], 0x3a9a4a, { r: [0, 0, k * (.15 + i * .1)] })))] },
  ember: { shut: () => [...stump(0, 0, 1.5), ...[0, 1, 2, 3, 4].map(i => P('drop', [.3 + (i % 2) * .15, .7 + (i % 3) * .3, .3], [Math.cos(i * 1.3) * .4, 1, Math.sin(i * 1.3) * .35], i % 2 ? 0xff7a2a : 0xffc83a)), P('drop', [.3, .9, .3], [0, 1.2, 0], 0xfff0a0), ...[-1, 1].map(k => P('sphere', [.2, .2, .2], [k * 1.2, .1, .5], 0x4a3a3a))],
    open: () => [...stump(0, 0, 1.5).map(q => ({ ...q, c: q.c === BARK ? 0x3a2a22 : 0x2a2220 })), ...[0, 1, 2].map(i => P('sphere', [.35 + i * .1, .3, .35], [Math.sin(i) * .2, 1 + i * .35, 0], 0xe8eef0))] },
};

// ---------- 🌲 ฉากเกาะ 3: ป่าทึบนอกทาง · เห็ดเรืองแสง · เฟิร์น · หิ่งห้อย · ต้นไม้โลก (พัง) + ศาลคริสตัล (พัง) ท้ายเกาะ · ท่าเรือ ----------
const pine = (s = 1) => [P('cyl', [.3, 1.2, .3], [0, .6, 0], BARK2), P('cone', [1.9, 1.6, 1.9], [0, 1.6, 0], 0x2e7a4e), P('cone', [1.5, 1.4, 1.5], [0, 2.4, 0], 0x388a56), P('cone', [1, 1.2, 1], [0, 3.1, 0], 0x46a062)];
const oak = () => [P('cyl', [.4, 1.6, .4], [0, .8, 0], BARK), P('sphere', [2.2, 1.7, 2.2], [0, 2.3, 0], 0x2e8a5a), P('sphere', [1.4, 1.1, 1.4], [.6, 2.9, .2], 0x3aa66a), P('sphere', [1.2, 1, 1.2], [-.6, 2.7, -.4], 0x2a7a4e)];
const mossRock = () => [P('rbox', [1.3, .8, 1], [0, .35, 0], 0x7a8a80, { k: .7 }), P('rbox', [1.1, .22, .9], [0, .74, 0], 0x4a9a5a, { k: .8 })];
export function k3Scene(api, rnd) {
  const out = [], glow = [], add = (p, x, z, s = 1, ry = 0, y = api.h(x, z) - .04) => { const r = typeof p === 'function' ? p() : p; out.push(...plc(r.parts || r, x, z, s, ry, y)); for (const [a, b, c, col, rr] of r.glow || []) glow.push([x + a * s, y + b * s, z + c * s, col, rr * s * 1.3]) };
  const T = api.tree || [2, -16], nearTree = (x, z) => Math.hypot(x - T[0], (z - T[1]) * 1.1) < 6.5;
  for (let gx = -19; gx <= 19; gx += 1.35) for (let gz = -22; gz <= 22; gz += 1.35) {
    const x = gx + (rnd() - .5) * .7, z = gz + (rnd() - .5) * .7, d = api.dPath(x, z), k = rnd(), s = rnd(), ry = rnd() * 6.28;
    if (!api.inIsland(x, z) || nearTree(x, z) || (api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - .8 && x < x1 + .8 && z > z0 - .8 && z < z1 + 2.6)) continue;
    if (d < 2.3) { if (d > 1.3 && k < .3) add(() => fern(0, 0, .8 + s * .4), x, z, 1, ry); continue }
    if (k < .08) glow.push([x, 1 + s * 2, z, s < .5 ? 0xfff2a0 : 0xa8ffe0, .45]); /* หิ่งห้อย */
    const tall = api.dPath(x, z - 2.2) > 2 && api.dPath(x, z - 4.4) > 2 && !(api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - 2.5 && x < x1 + 2.5 && z > z0 && z < z1 + 6.5); /* ต้นสูง: ห้ามอยู่ฝั่งกล้อง (ใต้) ของทาง */
    if (k < .45) tall ? add(k < .25 ? pine : oak, x, z, .8 + s * .5, ry) : add(() => [...fern(-.3, 0, 1), ...fern(.3, .2, .8)], x, z, 1, ry);
    else if (k < .55) add(mossRock, x, z, tall ? .8 + s * .5 : .45 + s * .2, ry);
    else if (k < .72) add(glowShroom(tall ? 1 + s * 1.4 : .45 + s * .2, [0x6ae0ff, 0xff8ad8, 0x8af0a8, 0xb89aff][Math.floor(s * 4)]), x, z, 1, ry);
    else add(() => fern(0, 0, 1 + s * .5), x, z, 1, ry);
  }
  /* ต้นไม้โลก + ศาลคริสตัล = ฉากจบ (I.finale 'heart' · K3_REPAIR.k3heart) */
  for (let i = 0; i < 4; i++) out.push(...plc([P('box', [1.6, .1, .9], [0, .05, 0], 0x9a7048)], api.start ? api.start[0] : 2, (api.start ? api.start[1] : 19.5) + .4 + i * .9, 1, 0, 0));
  return { parts: out, water: [], glow };
}

/* 🏘️ จุดซ่อมหมู่บ้านเกาะ 3 (ผู้ออกแบบ 6 ธ.ค.): บ้านตอไม้ 2 หลัง · สวนเห็ดเรืองแสง · สะพานเชือกข้ามร่องผา · บ่อหิ่งห้อย · ลิฟต์ตะกร้า
   ทุกชิ้นสูงไม่เกิน ~5 (กล้องมองจากทิศใต้) · ok 0 = พัง (ใบเหี่ยว เห็ดเทา ไม้หลุด) · move = ส่วนที่ขยับ */
const FIRE = 0xfff2a0, FIRE2 = 0xb8ff9a, WATER = 0x3a8ab0, WATER2 = 0x6ac0d8, MUD = 0x5a4a34, STONE = 0x8a8a7a, STONE2 = 0xa8a898;
/* 🏠 บ้านตอไม้: ตอยักษ์ (ลาน y 1.6) + บันได + บ้านบนกิ่ง + พุ่มใบเล็กข้างหลัง */
export function stumpHouse(ok = 1, roof = ROOF) { const a = [], glow = [], LC = ok ? [LEAF, LEAF2] : [DEAD, DEAD2];
  a.push(P('cyl', [2.2, 1.6, 2.2], [0, .8, 0], BARK), P('cyl', [2.6, .5, 2.6], [0, .25, 0], BARK2), P('cyl', [2.3, .12, 2.3], [0, 1.62, 0], 0xd8b07a));
  for (let i = 0; i < 5; i++) { const g = i / 5 * 6.283 + .3; a.push(P('cone', [.5, 1.4, .5], [Math.cos(g) * 1.2, .25, Math.sin(g) * 1.2], ROOT, { r: [Math.sin(g) * 1.3, 0, -Math.cos(g) * 1.3] })) }
  for (let i = 0; i < 5; i++) if (ok || i % 2) a.push(P('box', [.7, .1, .3], [.6 + i * .02, .25 + i * .3, 1.3 - i * .06], i % 2 ? PLANK : PLANK2)); /* บันได */
  a.push(P('cyl', [.3, 2.4, .3], [-.7, 2.6, -.8], BARK3), P('sphere', [2.6, 1.8, 2.4], [-.8, 4.2, -1], LC[0]), P('sphere', [1.6, 1.2, 1.6], [.3, 4.6, -1.3], LC[1]));
  const h = treeHouse(ok, roof); a.push(...off(h.parts, .1, 1.68, .1, .78)); glow.push(...gl(h.glow, .1, 1.68, .1, .78));
  if (ok) for (const [x, z] of [[-1.05, .7], [1.05, .5]]) { a.push(P('cyl', [.04, .5, .04], [x, 1.9, z], BARK2), P('sphere', [.2, .24, .2], [x, 2.2, z], LAMP)); glow.push([x, 2.2, z, LAMP, 1]) }
  return { parts: a, glow } }
/* 🍄 สวนเห็ดเรืองแสง: เห็ดยักษ์ 3 ดอก + เห็ดจิ๋ว + หินเหยียบ · พัง = เห็ดเทาล้ม */
export function shroomGarden(ok = 1) { const a = [P('cyl', [3.2, .1, 3.2], [0, .05, 0], ok ? 0x3a6a4a : 0x5a5440)], glow = [];
  for (const [x, z, h, c, t] of [[-.8, -.5, 2.4, 0x6ae0ff, 0], [.9, -.2, 1.8, 0xff8ad8, .1], [0, .8, 1.3, 0x8af0a8, -.1]]) { const m = glowShroom(h, c, ok); a.push(...off(ok ? m.parts : m.parts.map(q => ({ ...q, r: [t + .5, 0, .4] })), x, 0, z)); glow.push(...gl(m.glow, x, 0, z)) }
  for (let i = 0; i < 7; i++) { const g = i * .9, r = 1.3 + (i % 2) * .2, c = [0x6ae0ff, 0xff8ad8, 0xb89aff][i % 3]; a.push(P('cyl', [.06, .3, .06], [Math.cos(g) * r, .15, Math.sin(g) * r], STEM), P('dome', [.26, .16, .26], [Math.cos(g) * r, .3, Math.sin(g) * r], ok ? c : 0x8a8478)) }
  for (const [x, z] of [[1.3, 1.2], [.6, 1.5], [-.3, 1.65]]) a.push(P('cyl', [.36, .08, .36], [x, .1, z], STONE2));
  return { parts: a, glow } }
/* 🪢 สะพานเชือกข้ามร่องผา: ร่องลึกมืด + เสา 4 ต้น + สะพาน · พัง = แผ่นไม้หลุด เชือกขาด */
export function gullyBridge(ok = 1) { const a = [], glow = [];
  a.push(P('box', [1.6, .1, 4.6], [0, -.02, 0], 0x2a4a3a), P('box', [.9, .11, 4.6], [0, -.01, 0], ok ? 0x3a8ab0 : 0x4a4434), P('box', [.4, .115, 4.6], [0, -.005, 0], ok ? 0x7ac8e0 : 0x5a5040)); /* ร่องผา + ลำธารก้นร่อง */
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) a.push(P('rbox', [.6, .42 + (i % 2) * .16, .8], [k * 1.02, .14, -2 + i * .8], i % 2 ? STONE : STONE2, { k: .7, r: [0, i * .7, k * .15] })); /* ขอบผาหิน */
  for (const x of [-1.75, 1.75]) for (const z of [-.6, .6]) { a.push(P('cyl', [.14, 1.3, .14], [x, .65, z], BARK2), P('cone', [.2, .16, .2], [x, 1.36, z], BARK3)); if (ok) { a.push(P('sphere', [.2, .26, .2], [x, 1.56, z], LAMP)); glow.push([x, 1.56, z, LAMP, 1]) } }
  const b = ropeBridge([-1.75, .62, 0], [1.75, .62, 0], ok); a.push(...b.parts); glow.push(...b.glow);
  if (!ok) a.push(P('box', [1, .07, .3], [.2, .05, 1.2], PLANK2, { r: [0, .8, .3] }), P('box', [1, .07, .3], [-.3, .05, -1.4], PLANK, { r: [0, -.5, -.2] }));
  return { parts: a, glow } }
/* ✨ บ่อหิ่งห้อย: แอ่งน้ำ + หินขอบ + กกเรืองแสง · พัง = แอ่งโคลนแห้ง */
export function fireflyPond(ok = 1) { const a = [P('cyl', [3.4, .12, 2.8], [0, .06, 0], ok ? WATER : MUD), P('cyl', [2.6, .13, 2.1], [0, .065, 0], ok ? WATER2 : 0x6a5a40)], glow = [];
  for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283; a.push(P('rbox', [.5, .3, .4], [Math.cos(g) * 1.75, .12, Math.sin(g) * 1.45], i % 2 ? STONE : STONE2, { k: .7, r: [0, g, 0] })) }
  for (const [x, z] of [[-1.2, -.8], [1.3, -.6], [-1.4, .5]]) for (let j = 0; j < 4; j++) { const h = .6 + j * .15; a.push(P('cyl', [.04, h, .04], [x + j * .1 - .15, h / 2, z + (j % 2) * .1], ok ? 0x6aa84a : 0x8a7a4a)); if (ok && j % 2) { a.push(P('sphere', [.09, .14, .09], [x + j * .1 - .15, h + .05, z + (j % 2) * .1], FIRE2)); glow.push([x + j * .1 - .15, h + .05, z, FIRE2, .5]) } }
  if (ok) { for (const [x, z] of [[.3, .3], [-.5, -.2]]) a.push(P('cyl', [.4, .04, .4], [x, .14, z], 0x4aa86a), P('sphere', [.12, .1, .12], [x, .2, z], 0xfff2c0)); glow.push([0, .5, 0, FIRE, 2.2]) }
  return { parts: a, glow } }
/* 🧺 ลิฟต์ตะกร้า: ลำต้นสูง + ลานบน (y 4.6) + รอก + เชือก · ตะกร้าขึ้นลง (move 'lift') · พัง = ลานเอียง ตะกร้าคว่ำที่พื้น */
export function basketLift(ok = 1) { const a = [], glow = [], LC = ok ? [LEAF, LEAF2] : [DEAD, DEAD2];
  a.push(P('cyl', [1.2, 4, 1.2], [0, 2, 0], BARK), P('cyl', [1.5, .8, 1.5], [0, .4, 0], BARK2), P('cyl', [2.5, .16, 2.5], [.3, 3.6, 0], ok ? PLANK : PLANK2, ok ? {} : { r: [0, 0, .12] }));
  for (let i = 0; i < 4; i++) { const g = i / 4 * 6.283 + .4; a.push(P('cone', [.45, 1.3, .45], [Math.cos(g) * .7, .2, Math.sin(g) * .7], ROOT, { r: [Math.sin(g) * 1.3, 0, -Math.cos(g) * 1.3] })) }
  if (ok) for (let i = 0; i < 10; i++) { const g = i / 10 * 6.283; a.push(P('cyl', [.06, .4, .06], [.3 + Math.cos(g) * 1.15, 3.88, Math.sin(g) * 1.15], BARK2)) } /* ราวลาน */
  a.push(P('sphere', [2.4, 1.5, 2.4], [-.4, 4.9, -.6], LC[0]), P('sphere', [1.4, 1, 1.4], [.6, 5.5, -.6], LC[1]));
  a.push(P('box', [1.6, .12, .12], [1.1, 4.3, 0], BARK2), P('cyl', [.07, .7, .07], [.4, 3.95, 0], BARK2));
  if (ok) { a.push(P('ring', [.5, .5, .5], [1.6, 4.15, 0], 0x8a6a3a, { r: [1.57, 0, 0] }), P('cyl', [.03, 3.6, .03], [1.84, 2.4, 0], ROPE), P('sphere', [.2, .24, .2], [-.6, 4.05, .9], LAMP), P('sphere', [.2, .24, .2], [1.2, 4.05, -.6], LAMP)); glow.push([-.6, 4.05, .9, LAMP, 1], [1.2, 4.05, -.6, LAMP, 1]) }
  else a.push(P('cyl', [.5, .55, .5], [1.9, .3, .6], 0xb88a4a, { r: [1.4, 0, .3] }), P('cyl', [.03, 1.4, .03], [2.3, .05, .2], ROPE, { r: [0, 0, 1.4] }));
  return { parts: a, glow } }
const basket = () => [P('cyl', [.5, .5, .5], [0, .25, 0], 0xb88a4a), P('ring', [.5, .5, .5], [0, .5, 0], 0x8a6a3a, { r: [1.57, 0, 0] }), P('sphere', [.22, .2, .22], [-.1, .55, .05], 0xe85a4a), P('sphere', [.18, .16, .18], [.14, .55, -.08], 0xf0c040), P('cyl', [.03, .6, .03], [0, .8, 0], ROPE)];
const flies = (n, r, c = FIRE) => Array.from({ length: n }, (_, i) => P('sphere', [.09, .09, .09], [Math.cos(i * 2.4) * r * (.6 + (i % 3) * .2), Math.sin(i * 1.7) * .4, Math.sin(i * 2.4) * r * (.6 + (i % 3) * .2)], i % 2 ? c : FIRE2));
export const K3_MOVE = {
  house: () => ({ at: [0, 3.4, 0], kind: 'orbit', parts: flies(5, 1.6) }),
  shroom: () => ({ at: [0, 1.8, 0], kind: 'orbit', parts: flies(7, 1.5, 0x9af0ff) }),
  bridge: () => ({ at: [0, .9, 0], kind: 'orbit', parts: flies(5, 1.4) }),
  pond: () => ({ at: [0, .9, 0], kind: 'orbit', parts: flies(10, 1.6) }),
  lift: () => ({ at: [1.84, .1, 0], kind: 'lift', h: 2.9, parts: basket() }),
};
const flyGlow = (m, n = 4) => { const r = m(); return r.parts.slice(0, n).map(q => [q.p[0] + r.at[0], q.p[1] + r.at[1], q.p[2] + r.at[2], FIRE, .5]) };
export const K3_REPAIR = {
  k3hutA: { broken: () => stumpHouse(0).parts, fixed: () => stumpHouse(1).parts, glow: () => stumpHouse(1).glow, move: K3_MOVE.house, done: 'บ้านตอไม้มีไฟอีกครั้ง หิ่งห้อยกลับมาบินรอบบ้าน!' },
  k3shroom: { broken: () => shroomGarden(0).parts, fixed: () => shroomGarden(1).parts, glow: () => shroomGarden(1).glow, move: K3_MOVE.shroom, done: 'เห็ดยักษ์เรืองแสงส่องทางทั่วป่า!' },
  k3bridge: { broken: () => gullyBridge(0).parts, fixed: () => gullyBridge(1).parts, glow: () => gullyBridge(1).glow, move: K3_MOVE.bridge, done: 'สะพานเชือกแข็งแรง โคมสว่างสองฝั่งผา!' },
  k3pond: { broken: () => fireflyPond(0).parts, fixed: () => fireflyPond(1).parts, glow: () => [...fireflyPond(1).glow, ...flyGlow(K3_MOVE.pond)], move: K3_MOVE.pond, done: 'น้ำกลับมา หิ่งห้อยนับร้อยบินว่อนบ่อ!' },
  k3lift: { broken: () => basketLift(0).parts, fixed: () => basketLift(1).parts, glow: () => basketLift(1).glow, move: K3_MOVE.lift, done: 'ลิฟต์ตะกร้าใช้ได้แล้ว ส่งของขึ้นลงต้นไม้ได้อีกครั้ง!' },
  k3hutB: { broken: () => stumpHouse(0).parts, fixed: () => stumpHouse(1, 0xc85a8a).parts, glow: () => stumpHouse(1, 0xc85a8a).glow, move: K3_MOVE.house, done: 'บ้านตอไม้หลังคาชมพูสว่างไสว ชาวป่ากลับบ้านได้แล้ว!' },
};

/* 💎 ฉากจบเกาะ 3 (ผู้ออกแบบ 6 ธ.ค.): ศาลคริสตัล (จุดกลาง) + ต้นไม้โลกด้านหลัง (z −7.33 · ย่อ .767 = ขนาดเดิม .46 เมื่อศาล .6)
   พัง = ใบเหี่ยว คริสตัลดับ · ซ่อมแล้ว = ต้นไม้เขียว ผลเรืองแสง + หัวใจคริสตัลลอยหมุน (move 'ring' y 6.2 · ยกจากพื้นในคัตซีน) */
const HEART_Y = 6.2, TREE_Z = -7.33, TREE_S = .767;
const heartScene = ok => { const s = crystalShrine(ok), t = worldTree(ok), heart = q => q.s === 'drop' && q.p[1] === 4.2;
  return { parts: [...s.parts.filter(q => !heart(q)), ...off(t.parts, 0, 0, TREE_Z, TREE_S)], glow: [...s.glow.filter(g => g[1] !== 4.2), ...gl(t.glow, 0, 0, TREE_Z, TREE_S)] } };
const heartRing = () => [P('drop', [.9, 1.4, .9], [0, 0, 0], 0xb8f8ff, { r: [Math.PI, 0, 0] }), ...Array.from({ length: 8 }, (_, i) => { const g = i / 8 * 6.283; return P('hex', [.16, .34, .16], [Math.cos(g) * 1.4, Math.sin(i * 1.7) * .2, Math.sin(g) * 1.4], i % 2 ? CRY : CRY2) })];
K3_REPAIR.k3heart = { broken: () => heartScene(0).parts, fixed: () => heartScene(1).parts, glow: () => [...heartScene(1).glow, [0, HEART_Y, 0, 0xc8fcff, 3.4]],
  move: () => ({ at: [0, HEART_Y, 0], kind: 'ring', core: [.42, 0xe8fdff], parts: heartRing() }), done: 'หัวใจคริสตัลกลับคืนสู่ศาล ต้นไม้โลกฟื้นแล้ว!' };
