// 🌿 สิ่งก่อสร้างรก (ยังไม่ถึงเลเวล): เถาวัลย์ พุ่มไม้ ใบไม้คลุม · ใช้ซ้อนกับโมเดลจริง (ทำให้หม่นลง)
import { part as P } from './kit.js';
const LEAF = [0x3e8a3a, 0x4e9a40, 0x5aa848, 0x2e7a34], VINE = 0x3a6a2a, WOOD = 0x8a6a44;
/* สุ่มแบบคงที่ตาม seed */
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* ขนาดคร่าวๆ ของโมเดล */
export function boundsOf(parts) { let x = 0, z = 0, h = 0; for (const q of parts) { x = Math.max(x, Math.abs(q.p[0]) + q.z[0] / 2); z = Math.max(z, Math.abs(q.p[2]) + q.z[2] / 2); h = Math.max(h, q.p[1] + q.z[1] / 2) } return { x, z, h } }
/* หม่นลง (ผสมสีเทาเขียว) */
const mix = (c, t, a) => { const r = (c >> 16 & 255) * (1 - a) + (t >> 16 & 255) * a, g = (c >> 8 & 255) * (1 - a) + (t >> 8 & 255) * a, b = (c & 255) * (1 - a) + (t & 255) * a; return (r << 16) | (g << 8) | b };
export const dull = (parts, a = .45) => parts.map(q => ({ ...q, c: mix(q.c, 0x5a6a4a, a) }));
/* เถาวัลย์ 1 เส้น: ไต่ผนังแบบคดเคี้ยว แล้วเลื้อยข้ามหลังคาเข้าหากลาง · ใบเป็นคู่ */
function vine(R, x, z, h, nx, nz) { const out = [], n = 3 + Math.floor(h / .32), ph = R() * 6;
  const at = i => { const t = i / n, y = Math.min(t * 1.25, 1) * h, over = Math.max(0, t * 1.25 - 1) * 1.6, sw = Math.sin(i * .9 + ph) * .14;
    return [x + sw * nz - nx * over, y + .05, z + sw * nx - nz * over] };
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz);
    out.push(P('cyl', [.025, L + .02, .025], m, VINE, { r: [Math.atan2(dz, dy), 0, -Math.atan2(dx, Math.hypot(dy, dz))] }));
    for (const sd of [-1, 1]) out.push(P('drop', [.2, .06, .13], [m[0] + nx * .05 + sd * .08 * nz, m[1], m[2] + nz * .05 + sd * .08 * nx], LEAF[Math.floor(R() * 4)], { r: [R() * .8 - .4 + nz * .6, R() * 6, R() * .8 - .4 - nx * .6] })) }
  return out }
/* พุ่มไม้ 1 พุ่ม */
const bush = (x, z, s, c) => [P('sphere', [s, s * .75, s], [x, s * .3, z], c), P('sphere', [s * .7, s * .6, s * .7], [x + s * .3, s * .45, z - s * .2], mix(c, 0x6ab84a, .3)), P('sphere', [s * .6, s * .5, s * .6], [x - s * .3, s * .4, z + s * .2], mix(c, 0x2e6a2a, .3))];
/* แบบ A: เถาวัลย์ไต่ผนัง + พุ่มรอบฐาน + ใบคลุมหลังคา */
export function overgrow(parts, seed = 7, style = 'a') { const R = rng(seed * 97 + 13), b = boundsOf(parts), out = [];
  const W = b.x + .05, D = b.z + .05, H = b.h;
  /* เถาวัลย์บนผนัง 4 ด้าน */
  for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const len = nx ? D : W, k = style === 'b' ? 3 : 2;
    for (let i = 0; i < k; i++) { const t = (i + .5) / k * 2 - 1 + (R() - .5) * .2, hh = H * (.75 + R() * .25);
      out.push(...vine(R, nx ? nx * W : t * len, nz ? nz * D : t * len, hh, nx, nz)) } }
  /* พุ่มรอบฐาน */
  const nb = style === 'b' ? 12 : 8;
  for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2 + R() * .4, rx = (W + .15) * Math.cos(a), rz = (D + .15) * Math.sin(a);
    out.push(...bush(Math.max(-W - .2, Math.min(W + .2, rx)), Math.max(-D - .2, Math.min(D + .2, rz)), .35 + R() * .25, LEAF[i % 4])) }
  /* ใบคลุมด้านบน */
  const nt = style === 'b' ? 14 : 7;
  for (let i = 0; i < nt; i++) out.push(P('sphere', [.38 + R() * .3, .2 + R() * .12, .38 + R() * .3], [(R() - .5) * W * 1.5, H * (style === 'b' ? .78 : .9) + R() * .15, (R() - .5) * D * 1.5], LEAF[Math.floor(R() * 4)]));
  if (style === 'b') for (let i = 0; i < 6; i++) out.push(P('sphere', [W * .9, H * .5, D * .7], [(R() - .5) * W, H * .35, (R() - .5) * D], LEAF[i % 4]));
  /* ใบไม้ร่วงบนพื้น */
  for (let i = 0; i < 10; i++) out.push(P('drop', [.14, .03, .1], [(R() - .5) * (W * 2 + 1), .02, (R() - .5) * (D * 2 + 1)], i % 2 ? 0xa8883a : 0x6a9a3a, { r: [0, R() * 6, 0] }));
  return out }
/* ป้ายไม้ 🔒 หน้าสิ่งก่อสร้าง */
/* ready = ถึงเลเวลแล้ว: ป้ายเขียว + ขวานพิง (พร้อมถาง) · ไม่ใช่ = ป้ายไม้ + แม่กุญแจทอง */
export function lockSign(parts, ready = false) { const b = boundsOf(parts); const z = b.z + .55;
  const post = [P('box', [.08, .7, .08], [-.2, .35, z], WOOD), P('box', [.08, .7, .08], [.2, .35, z], WOOD)];
  if (ready) return [...post, P('rbox', [.62, .4, .07], [0, .62, z + .04], 0x6ac04a, { k: .2 }), P('rbox', [.36, .07, .05], [0, .62, z + .09], 0xffffff, { k: .3 }), P('rbox', [.07, .26, .05], [0, .62, z + .09], 0xffffff, { k: .3 }),
    P('cyl', [.05, .7, .05], [.48, .34, z - .05], 0xa87a4a, { r: [0, 0, -.35] }), P('box', [.22, .16, .05], [.58, .62, z - .05], 0xc8d0d8, { r: [0, 0, -.35] })];
  return [...post, P('rbox', [.62, .4, .07], [0, .62, z + .04], 0xc8a06a, { k: .2 }),
    P('rbox', [.2, .16, .05], [0, .58, z + .09], 0xf0c040, { k: .3 }), P('ring', [.14, .14, .05], [0, .7, z + .09], 0xb08a30, { r: [Math.PI / 2, 0, 0] })] }
