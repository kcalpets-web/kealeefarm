// 🌋 เกาะ 4 ภูเขาไฟมังกร · นครเตาหลอมมังกร (ภาพตัวอย่าง · ผู้ออกแบบ: เกาะถัดไปต้องแฟนตาซี อลังการ)
// ภูเขาไฟใหญ่ท้ายเมือง (ลาวาไหล) · รูปปั้นมังกรหินขดตัวกลางเมือง ปากคาบคริสตัลไฟ · บ้านช่างตีเหล็กหลังคาโดมทองเหลือง · แม่น้ำลาวา + สะพานหินโค้ง · หอหินออบซิเดียน · คริสตัลไฟ
// ทุกฟังก์ชันคืน { parts, glow: [[x,y,z,สี,ขนาด]] } · ok = ซ่อมแล้ว (ลาวาสว่าง ไฟลุก) / พัง (เถ้าเทา ไฟดับ)
import { part as P } from './kit.js';

const ROCK = 0x5a4642, ROCK2 = 0x46363a, ROCK3 = 0x6e5650, ASH = 0x7a7470, OBS = 0x2e2440, OBS2 = 0x4a3a66, LAVA = 0xff6a1a, LAVA2 = 0xffb030, LAVA_D = 0x4a3a36;
const BRASS = 0xe0a83a, BRASS2 = 0xb8822a, STONE = 0xb8a088, STONE2 = 0x9a8470, ROOF = 0xc0402a, ROOF2 = 0x8a2a20, FIRE = 0xff8a2a, FCRY = 0xff5a3a, FCRY2 = 0xffc04a, DEAD = 0x6a6464;
const off = (a, x, y, z, s = 1) => a.map(q => ({ ...q, z: q.z.map(v => v * s), p: [x + q.p[0] * s, y + q.p[1] * s, z + q.p[2] * s] }));
const gl = (g, x, y, z, s = 1) => g.map(([a, b, c, col, r]) => [x + a * s, y + b * s, z + c * s, col, r * s]);
const add = (out, r, x, y, z, s = 1) => { out.parts.push(...off(r.parts, x, y, z, s)); out.glow.push(...gl(r.glow, x, y, z, s)) };

/* 🌋 ภูเขาไฟ: กรวยหินซ้อนชั้น ปากปล่องลาวา · ธารลาวาไหลลงข้าง · พัง = ปล่องดับ ควันเถ้า */
export function volcano(ok = 1) { const a = [], glow = [], H = 11;
  a.push(P('cone', [16, H, 14], [0, H / 2, 0], ROCK2), P('cone', [11, H * .75, 9.5], [.6, H * .62, .4], ROCK), P('cyl', [3.6, .6, 3.2], [.4, H - .9, .2], ROCK3));
  for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283, r = 6 + (i % 3); a.push(P('pyr', [2.4, 2.6 + (i % 2), 2], [Math.cos(g) * r, 1.2, Math.sin(g) * r * .85], i % 2 ? ROCK3 : ROCK, { r: [0, g, 0] })) }
  a.push(P('cyl', [2.6, .3, 2.3], [.4, H - .55, .2], ok ? LAVA : LAVA_D));
  if (ok) { glow.push([.4, H, .2, LAVA, 6], [.4, H + 2, .2, LAVA2, 4]);
    /* ธารลาวา 2 สาย ไหลลงด้านหน้า (z+) */
    for (const [sx, n] of [[-1, 9], [1, 8]]) for (let i = 0; i < n; i++) { const t = i / n, y = H - 1 - t * (H - 1.2), z = .6 + t * 7.4, x = sx * (1 + t * 2.2 + Math.sin(i) * .3);
      a.push(P('rbox', [.75, .22, 1.2], [x, y, z], i % 2 ? LAVA : LAVA2, { r: [-.85, 0, 0], k: .4 })); if (i % 2 === 0) glow.push([x, y + .3, z + .3, LAVA, 1.6]) } }
  else for (let i = 0; i < 5; i++) a.push(P('sphere', [1.6 + i * .4, 1.1 + i * .3, 1.6 + i * .4], [.4 + i * .5, H + .8 + i * 1.1, .2 - i * .2], i % 2 ? ASH : DEAD));
  return { parts: a, glow } }

/* 🐉 รูปปั้นมังกรหินขดตัว: ลำตัวเป็นวงโค้ง หัวชูขึ้น ตาไฟ ปากคาบคริสตัลไฟลอย · ปีกหิน · พัง = คริสตัลหาย ตาดับ หัวร้าว */
export function dragonStatue(ok = 1) { const a = [], glow = [], SC = ok ? 0xd0c0a4 : 0x8a8480, SC2 = ok ? 0xb09c80 : 0x6e6864;
  a.push(P('cyl', [5.4, .5, 5.4], [0, .25, 0], STONE2), P('cyl', [4.4, .5, 4.4], [0, .75, 0], STONE), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const g = i / 8 * 6.283; return P('box', [.5, .8, .5], [Math.cos(g) * 2.5, 1.3, Math.sin(g) * 2.5], STONE2) }));
  /* ลำตัวขด (ทรงกลมเรียงเป็นเกลียวรอบฐาน) */
  for (let i = 0; i < 16; i++) { const t = i / 16, g = t * 5.2 + 2.2, r = 1.9 - t * .6, y = 1.5 + t * 2.4, s = 1.25 - t * .35; a.push(P('sphere', [s, s * .9, s], [Math.cos(g) * r, y, Math.sin(g) * r], i % 2 ? SC : SC2));
    if (i % 2 === 0) a.push(P('cone', [.3, .55, .3], [Math.cos(g) * r, y + s * .55, Math.sin(g) * r], ok ? 0xc0402a : SC2)) }
  /* คอ + หัว (หันหน้า z+) */
  a.push(P('cyl', [.9, 2.2, .9], [.2, 4.9, .6], SC, { r: [.35, 0, 0] }), P('rbox', [1.5, 1.1, 1.8], [.2, 6.1, 1.2], SC, { k: .4 }), P('rbox', [1.1, .55, 1.3], [.2, 5.8, 2.3], SC2, { k: .4 }),
    ...[-1, 1].flatMap(k => [P('cone', [.3, 1.3, .3], [.2 + k * .5, 6.9, .6], 0xe8dcc8, { r: [-.7, 0, k * .3] }), P('sphere', [.26, .2, .1], [.2 + k * .45, 6.3, 2.05], ok ? FCRY2 : 0x3a3a3a)]),
    /* ปีกหิน */ ...[-1, 1].flatMap(k => [P('tri', [3, 2.2, .14], [k * 2.2, 4.4, -.6], SC2, { r: [0, k * .5, k * -.5] }), P('cyl', [.18, 3, .18], [k * 1.6, 4.4, -.5], SC, { r: [0, 0, k * -1] })]));
  if (ok) { a.push(P('pyr', [.7, 1.2, .7], [.2, 7.6, 2.6], FCRY), P('pyr', [.7, .6, .7], [.2, 6.8, 2.6], FCRY, { r: [Math.PI, 0, 0] }));
    glow.push([.2, 7.4, 2.6, FCRY, 3.4], [.2, 7.4, 2.6, FCRY2, 2], [-.25, 6.3, 2.1, FCRY2, .7], [.65, 6.3, 2.1, FCRY2, .7]) }
  else a.push(P('box', [.08, .9, .06], [.4, 6.2, 2.1], 0x2a2a2a, { r: [0, 0, .5] }));
  return { parts: a, glow } }

/* 🔨 บ้านช่างตีเหล็ก: ฐานหินหกเหลี่ยม · หลังคาโดมทองเหลือง/แดง · ปล่องควันมีไฟ · ทั่งหน้าบ้าน · พัง = โดมหลุด ไฟดับ */
export function forgeHouse(ok = 1, roof = ROOF) { const a = [], glow = [];
  a.push(P('hex', [2.4, 1.6, 2.4], [0, .8, 0], ok ? STONE : 0x9a9088), P('hex', [2.6, .2, 2.6], [0, 1.65, 0], BRASS2), P('rbox', [.6, .9, .1], [0, .45, 1.06], 0x4a2a1a, { k: .4 }),
    P('cyl', [.5, 2.2, .5], [.8, 2.3, -.5], ROCK), P('box', [.8, .45, .5], [1.4, .25, 1.4], 0x4a4a52), P('box', [.5, .3, .4], [1.4, .6, 1.4], 0x5a5a64));
  if (ok) { a.push(P('dome', [2.3, 1.5, 2.3], [0, 1.75, 0], roof), P('cyl', [.3, .5, .3], [0, 3.3, 0], BRASS), P('sphere', [.3, .3, .3], [0, 3.65, 0], BRASS), P('sphere', [.34, .3, .08], [-.6, .95, .98], FIRE), P('sphere', [.34, .3, .08], [.6, .95, .98], FIRE));
    glow.push([.8, 3.6, -.5, FIRE, 1.4], [-.6, .95, 1.1, FIRE, .9], [.6, .95, 1.1, FIRE, .9], [1.4, .9, 1.4, LAVA2, .8]) }
  else a.push(P('dome', [2.1, 1.2, 2.1], [1.2, .6, 1.4], DEAD, { r: [1.1, 0, .5] }), P('box', [.6, .5, .1], [0, 1, 1.08], 0x2a2220));
  return { parts: a, glow } }

/* 🗼 หอหินออบซิเดียน (ยอดคริสตัลไฟ) */
export function obsidianSpire(h = 5, ok = 1) { const a = [P('pent', [1.4, h, 1.4], [0, h / 2, 0], OBS), P('pent', [1.7, .4, 1.7], [0, .2, 0], OBS2), P('pyr', [1.2, 1.4, 1.2], [0, h + .7, 0], OBS2)];
  for (let i = 0; i < 4; i++) a.push(P('box', [.12, .5, .05], [Math.cos(i * 1.57) * .68, h * .6, Math.sin(i * 1.57) * .68], ok ? FCRY2 : 0x3a3a3a, { r: [0, -i * 1.57 + 1.57, 0] }));
  if (ok) { a.push(P('pyr', [.6, 1.1, .6], [0, h + 1.9, 0], FCRY)); return { parts: a, glow: [[0, h + 1.9, 0, FCRY, 2.2], [0, h * .6, 0, FCRY2, 1.2]] } }
  return { parts: a, glow: [] } }

/* 🔥 คริสตัลไฟกลุ่ม / กระถางไฟ */
export function fireCrystal(s = 1, ok = 1) { const a = [], glow = [];
  for (const [x, z, h, t] of [[0, 0, 1.6, 0], [.4, .2, 1, .4], [-.35, .25, 1.1, -.4], [.1, -.4, .8, .2]]) a.push(P('hex', [.36 * h, h, .36 * h], [x * s, h * s / 2, z * s], ok ? (h > 1.2 ? FCRY : FCRY2) : DEAD, { r: [t * .4, 0, t] }));
  if (ok) glow.push([0, 1 * s, 0, FCRY, 2 * s]); return { parts: off(a, 0, 0, 0, 1).map(q => ({ ...q, z: q.z.map(v => v * s) })), glow } }
export function brazier(ok = 1) { const a = [P('cyl', [.7, .25, .7], [0, .12, 0], ROCK2), P('cyl', [.24, 1.2, .24], [0, .8, 0], BRASS2), P('cyl', [.9, .35, .9], [0, 1.5, 0], BRASS)];
  if (ok) { a.push(P('cone', [.6, .9, .6], [0, 2.1, 0], FIRE), P('cone', [.35, .6, .35], [0, 2.2, 0], LAVA2)); return { parts: a, glow: [[0, 2.1, 0, FIRE, 1.8]] } } return { parts: a, glow: [] } }

/* 🌉 สะพานหินโค้งข้ามลาวา (แกน z = ทางเดิน) */
export function stoneArch(L = 4, ok = 1) { const a = [], n = 9;
  for (let i = 0; i <= n; i++) { const t = i / n, z = (t - .5) * L, y = .2 + Math.sin(t * Math.PI) * .7; if (!ok && i === 4) continue; a.push(P('box', [1.6, .3, L / n + .05], [0, y, z], i % 2 ? STONE : STONE2, { r: [-Math.cos(t * Math.PI) * .45, 0, 0] }));
    for (const k of [-1, 1]) if (i % 2 === 0) a.push(P('box', [.18, .45, .18], [k * .75, y + .35, z], STONE2)) }
  return { parts: a, glow: [] } }

/* 🏙️ ฉากตัวอย่างทั้งเมือง (lab) */
export function k4TownScene(ok = 1) { const out = { parts: [], glow: [] };
  add(out, volcano(ok), 0, 0, -27, 1.5);
  add(out, dragonStatue(ok), 0, 0, 1, 1.35);
  /* แม่น้ำลาวา (ซ้าย-ขวา) + สะพานหิน */
  for (let i = 0; i < 22; i++) { const x = -21 + i * 2, z = 9 + Math.sin(i * .6) * 1.2; out.parts.push(P('rbox', [2.3, .08, 1.6], [x, .04, z], ok ? (i % 2 ? LAVA : LAVA2) : LAVA_D, { k: .3 })); if (ok && i % 2) out.glow.push([x, .3, z, LAVA, 1.8]) }
  add(out, stoneArch(4, ok), 0, 0, 9.2);
  const H = [[-9, -3, ROOF], [9, -3, 0x3a6ab8], [-12, 4, 0xd8a03a], [12, 4.5, ROOF], [-6.5, 12.8, 0x8a4ac8], [7, 13, 0x3a9a7a]];
  for (const [x, z, r] of H) add(out, forgeHouse(ok, r), x, 0, z);
  for (const [x, z, h] of [[-15, -8, 6], [15, -7.5, 6.5], [-17, 2, 4], [17, 1, 4.5]]) add(out, obsidianSpire(h, ok), x, 0, z);
  for (const [x, z, s] of [[-4.5, 7, 1], [4.8, 6.6, .9], [-3, -6, 1.3], [3.6, -6.5, 1.1], [-19, -3, 1.4], [19, -2, 1.3]]) add(out, fireCrystal(s, ok), x, 0, z);
  for (const [x, z] of [[-2.6, 5.6], [2.6, 5.6], [-2.4, 12], [2.4, 12]]) add(out, brazier(ok), x, 0, z);
  return out }

// ---------- 🌋 ฉากเกาะ 4: ไหล่เขาภูเขาไฟ · หินออบซิเดียน คริสตัลไฟ ปล่องควัน บ่อลาวา ต้นไม้ไหม้ · ภูเขาไฟใหญ่ท้ายเกาะ (I.peak) · ท่าเรือ ----------
import { K4_DECO } from './k4.js';
const charTree = () => [P('cyl', [.24, 1.6, .24], [0, .8, 0], 0x3a2e2a), ...[-1, 1].map(k => P('cyl', [.1, .8, .1], [k * .3, 1.4, 0], 0x3a2e2a, { r: [0, 0, -k * .7] })), P('cyl', [.08, .5, .08], [.1, 1.75, .15], 0x2e2422, { r: [.6, 0, 0] })];
const boulders = () => [P('rbox', [1.3, .9, 1.1], [0, .4, 0], ROCK, { k: .5 }), P('rbox', [.8, .6, .7], [.6, .3, .4], ROCK3, { k: .5 }), P('box', [.6, .04, .05], [-.1, .5, .56], LAVA, { r: [0, 0, .4] })];
export function k4Scene(api, rnd) {
  const out = [], glow = [], add = (p, x, z, s = 1, ry = 0, y = api.h(x, z) - .04) => { const r = typeof p === 'function' ? p() : p; out.push(...off(r.parts || r, 0, 0, 0, 1).map(q => { const c = Math.cos(ry), n = Math.sin(ry), px = q.p[0] * s, pz = q.p[2] * s; return { ...q, z: q.z.map(v => v * s), p: [x + px * c + pz * n, y + q.p[1] * s, z - px * n + pz * c], r: [(q.r || [0, 0, 0])[0], ((q.r || [0, 0, 0])[1]) + ry, (q.r || [0, 0, 0])[2]] } }));
    for (const [a, b, cc, col, rr] of r.glow || []) glow.push([x + a * s, y + b * s, z + cc * s, col, rr * s * 1.3]) };
  const K = api.peak || [-2, -19.5], nearPeak = (x, z) => Math.hypot((x - K[0]) / 1.2, z - K[1]) < 7.5;
  /* ภูเขาไฟ + รูปปั้นมังกร = ฉากจบ (I.finale 'flame' · K4_REPAIR.k4flame) */
  for (let gx = -19; gx <= 19; gx += 1.5) for (let gz = -22; gz <= 22; gz += 1.5) {
    const x = gx + (rnd() - .5) * .8, z = gz + (rnd() - .5) * .8, d = api.dPath(x, z), k = rnd(), s = rnd(), ry = rnd() * 6.28;
    if (!api.inIsland(x, z) || nearPeak(x, z) || (api.folk || []).some(([fx, fz]) => Math.hypot(x - fx, z - fz) < 1.8) || (api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - .8 && x < x1 + .8 && z > z0 - .8 && z < z1 + 2.6)) continue;
    if (d < 2.3) { if (d > 1.4 && k < .22) add(K4_DECO.vent, x, z, .5 + s * .3, ry); continue }
    const tall = api.dPath(x, z - 2.2) > 2 && api.dPath(x, z - 4.4) > 2; /* ของสูงห้ามอยู่ฝั่งกล้อง (ใต้) ของทาง */
    if (k < .045) { add(K4_DECO.lavaPool, x, z, 1 + s * .5, ry); glow.push([x, .4, z, LAVA, 1.6 + s]) }
    else if (k < .3) add(K4_DECO.obsidian, x, z, tall ? 1.2 + s * .9 : .6 + s * .3, ry);
    else if (k < .42) { add(K4_DECO.fireCrystal, x, z, tall ? 1 + s * .6 : .6, ry); glow.push([x, .7, z, FCRY, .9]) }
    else if (k < .62) add(tall ? charTree : boulders, x, z, tall ? .9 + s * .5 : .5 + s * .3, ry);
    else if (k < .8) add(boulders, x, z, tall ? .8 + s * .6 : .5 + s * .25, ry);
    else if (k < .86) add(K4_DECO.vent, x, z, .8 + s * .4, ry);
  }
  for (let i = 0; i < 4; i++) out.push(...off([P('box', [1.6, .1, .9], [0, .05, 0], 0x6a5040)], api.start ? api.start[0] : -2, 0, (api.start ? api.start[1] : 19.5) + .4 + i * .9));
  return { parts: out, water: [], glow };
}

/* 🏘️ จุดซ่อมนครเตาหลอม เกาะ 4 (ผู้ออกแบบ 7 ธ.ค.): บ้านช่างตีเหล็ก 2 หลัง · ลานกระถางไฟ · สะพานหินข้ามลาวา · สวนคริสตัลไฟ · หอออบซิเดียน
   สูงไม่เกิน ~5 (กล้องมองจากทิศใต้) · ok 0 = พัง (ไฟดับ หินแตก คริสตัลหม่น) · move = ส่วนที่ขยับ */
const sparks = (n, r, c = LAVA2) => Array.from({ length: n }, (_, i) => P('sphere', [.08, .08, .08], [Math.cos(i * 2.4) * r * (.6 + (i % 3) * .2), Math.sin(i * 1.7) * .35, Math.sin(i * 2.4) * r * (.6 + (i % 3) * .2)], i % 2 ? c : FIRE));
/* 🔥 ลานกระถางไฟ: ลานหินหกเหลี่ยม + กระถางไฟ 4 มุม + ทั่งกลางลาน + ธงมังกร · พัง = กระถางล้ม ไฟดับ */
export function brazierPlaza(ok = 1) { const a = [P('hex', [3.6, .12, 3.6], [0, .06, 0], ok ? STONE : 0x8a8078), P('hex', [2.4, .13, 2.4], [0, .065, 0], ok ? STONE2 : 0x7a7068)], glow = [];
  for (let i = 0; i < 4; i++) { const g = i / 4 * 6.283 + .785, x = Math.cos(g) * 1.35, z = Math.sin(g) * 1.35, b = brazier(ok);
    if (ok || i % 2) { a.push(...off(b.parts, x, 0, z, .7)); glow.push(...gl(b.glow, x, 0, z, .7)) } else a.push(...off(b.parts.map(q => ({ ...q, r: [0, 0, 1.4] })), x, .3, z, .7)) }
  a.push(P('box', [.7, .35, .4], [0, .3, 0], 0x4a4a52), P('box', [.45, .2, .3], [0, .55, 0], 0x5a5a64), P('cone', [.2, .25, .2], [.42, .55, 0], 0x4a4a52, { r: [0, 0, 1.57] }));
  for (const k of [-1, 1]) { a.push(P('cyl', [.07, 2, .07], [k * 1.6, 1, -1.4], BRASS2)); if (ok) a.push(P('box', [.6, .9, .03], [k * 1.6 + .3, 1.5, -1.4], ROOF), P('sphere', [.12, .1, .02], [k * 1.6 + .3, 1.6, -1.38], FCRY2)) }
  return { parts: a, glow } }
/* 🌉 สะพานหินโค้งข้ามธารลาวา · พัง = กลางสะพานหัก ลาวาเย็นดำ */
export function lavaArch(ok = 1) { const a = [P('box', [4, .08, 1.6], [0, .03, 0], ROCK2), P('box', [4, .1, 1.1], [0, .04, 0], ok ? LAVA : LAVA_D), P('box', [4, .11, .45], [.3, .05, 0], ok ? LAVA2 : 0x5a4440)], glow = [];
  const s = stoneArch(3.4, ok); a.push(...s.parts); /* สะพานตามแกน z ข้ามธารลาวาแกน x */
  for (const x of [-1.7, 1.7]) for (const z of [-.75, .75]) { a.push(P('cyl', [.2, 1, .2], [x, .5, z], STONE2)); if (ok) { a.push(P('cone', [.22, .3, .22], [x, 1.15, z], FIRE)); glow.push([x, 1.15, z, FIRE, .8]) } }
  if (ok) glow.push([-1, .3, 0, LAVA, 1.6], [1, .3, 0, LAVA, 1.6]);
  return { parts: a, glow } }
/* 💎 สวนคริสตัลไฟ: แปลงหินดำ + คริสตัล 3 กอ + หินเหยียบ · พัง = คริสตัลหม่น แตก */
export function crystalGarden(ok = 1) { const a = [P('cyl', [3.2, .12, 3.2], [0, .06, 0], ROCK2), P('cyl', [2.6, .13, 2.6], [0, .065, 0], ok ? 0x3a2a30 : 0x5a5450)], glow = [];
  for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283; a.push(P('rbox', [.42, .26, .34], [Math.cos(g) * 1.55, .12, Math.sin(g) * 1.55], i % 2 ? STONE : STONE2, { k: .7, r: [0, g, 0] })) }
  for (const [x, z, s] of [[-.6, -.4, 1.1], [.7, -.2, .8], [0, .6, .65]]) { const c = fireCrystal(s, ok); a.push(...off(c.parts, x, 0, z)); glow.push(...gl(c.glow, x, 0, z)) }
  if (!ok) a.push(...[[.4, .9], [-.9, .5], [1, .7]].map(([x, z], i) => P('pent', [.2, .1, .2], [x, .16, z], DEAD, { r: [1.2, i, 0] })));
  return { parts: a, glow } }
/* 🗼 หอออบซิเดียน: หอหินดำ ยอดคริสตัลไฟ + วงคริสตัลลอยหมุน (move 'ring') · พัง = ยอดหัก */
export function spireTower(ok = 1) { const s = obsidianSpire(3, ok), a = [P('hex', [2.6, .3, 2.6], [0, .15, 0], STONE2), ...off(s.parts, 0, .3, 0)];
  if (!ok) a.push(P('pyr', [1, 1.2, 1], [1.2, .5, .8], OBS2, { r: [1.3, 0, .4] }), ...[0, 1, 2].map(i => P('pent', [.3, .2, .3], [-.8 + i * .5, .35, 1.1], OBS, { r: [1, i, 0] })));
  return { parts: a, glow: gl(s.glow, 0, .3, 0) } }
const crystalRing = () => Array.from({ length: 6 }, (_, i) => { const g = i / 6 * 6.283; return P('pyr', [.22, .4, .22], [Math.cos(g) * 1, 0, Math.sin(g) * 1], i % 2 ? FCRY : FCRY2) });
export const K4_MOVE = {
  forge: () => ({ at: [.8, 3.45, -.5], kind: 'smoke', parts: [P('sphere', [.34, .3, .34], [0, 0, 0], 0x8a8488), P('sphere', [.24, .2, .24], [.1, .2, .04], 0xa8a2a4)] }),
  plaza: () => ({ at: [0, 1.6, 0], kind: 'orbit', parts: sparks(8, 1.5) }),
  arch: () => ({ at: [0, .9, 0], kind: 'orbit', parts: sparks(6, 1.4) }),
  garden: () => ({ at: [0, 1.3, 0], kind: 'orbit', parts: sparks(7, 1.3, FCRY2) }),
  spire: () => ({ at: [0, 3.1, 0], kind: 'ring', parts: crystalRing() }),
};
export const K4_REPAIR = {
  k4forgeA: { broken: () => forgeHouse(0).parts, fixed: () => forgeHouse(1).parts, glow: () => forgeHouse(1).glow, move: K4_MOVE.forge, done: 'เตาหลอมลุกโชนอีกครั้ง เสียงค้อนดังทั่วนคร!' },
  k4plaza: { broken: () => brazierPlaza(0).parts, fixed: () => brazierPlaza(1).parts, glow: () => brazierPlaza(1).glow, move: K4_MOVE.plaza, done: 'กระถางไฟทั้งสี่สว่าง ลานกลางเมืองอบอุ่นอีกครั้ง!' },
  k4arch: { broken: () => lavaArch(0).parts, fixed: () => lavaArch(1).parts, glow: () => lavaArch(1).glow, move: K4_MOVE.arch, done: 'สะพานหินโค้งข้ามธารลาวาได้แล้ว!' },
  k4garden: { broken: () => crystalGarden(0).parts, fixed: () => crystalGarden(1).parts, glow: () => crystalGarden(1).glow, move: K4_MOVE.garden, done: 'คริสตัลไฟเรืองแสง ประกายลอยทั่วสวน!' },
  k4spire: { broken: () => spireTower(0).parts, fixed: () => spireTower(1).parts, glow: () => spireTower(1).glow, move: K4_MOVE.spire, done: 'ยอดหอออบซิเดียนส่องแสงเตือนภัยได้อีกครั้ง!' },
  k4forgeB: { broken: () => forgeHouse(0).parts, fixed: () => forgeHouse(1, 0x3a6ab8).parts, glow: () => forgeHouse(1, 0x3a6ab8).glow, move: K4_MOVE.forge, done: 'บ้านช่างหลังคาฟ้าสว่างไสว ชาวนครกลับบ้านได้แล้ว!' },
};

/* 🐉 ฉากจบเกาะ 4 (ผู้ออกแบบ 7 ธ.ค.): รูปปั้นมังกรหิน (จุดกลาง) + ภูเขาไฟด้านหลัง (ย้ายมาจากฉากเกาะ = เปลี่ยนสภาพได้)
   ก่อนจบ = ภูเขาไฟคลั่ง (ลาวาไหล ควันเถ้าพวยพุ่ง) รูปปั้นตาดับ · จบแล้ว = ศิลาเปลวไฟลอยหมุนที่ปากมังกร (move 'ring' · ยกจากพื้นในคัตซีน) ภูเขาไฟสงบ (ลาวาเย็นเป็นเปลือก แสงอุ่นจางๆ) */
const FIN_S = .5, VOL_Z = -11.6, VOL_S = 1.7, MOUTH = [.2, 6.9, 3.1];
const isMouth = q => q.s === 'pyr' && Math.abs(q.p[2] - 2.6) < .01;
const flameScene = ok => { const st = dragonStatue(ok), v = volcano(ok ? 0 : 1), vp = ok ? v.parts.filter(q => !(q.s === 'sphere' && q.p[1] > 10)) : [...v.parts, ...Array.from({ length: 7 }, (_, i) => P('sphere', [1.8 + i * .5, 1.3 + i * .35, 1.8 + i * .5], [.4 + Math.sin(i) * .6, 12 + i * 1.3, .2 - i * .3], i % 2 ? ASH : 0x5a5254))];
  return { parts: [...st.parts.filter(q => !isMouth(q)), ...off(vp, 0, -.3 / FIN_S, VOL_Z, VOL_S)],
    glow: [...st.glow.filter(g => Math.abs(g[2] - 2.6) > .01 || g[1] < 7), ...(ok ? [[.4, 10.5, .2, LAVA2, 3], [-1.5, 6, 3, LAVA, 1.4], [2, 4, 4, LAVA, 1.4]].map(([x, y, z, c, r]) => [x * VOL_S, y * VOL_S - .6, z * VOL_S + VOL_Z, c, r * VOL_S]) : [])] } };
const flameRing = () => [P('pyr', [.7, 1.1, .7], [0, .35, 0], FCRY), P('pyr', [.7, .6, .7], [0, -.45, 0], FCRY, { r: [Math.PI, 0, 0] }), ...Array.from({ length: 6 }, (_, i) => { const g = i / 6 * 6.283; return P('pyr', [.18, .32, .18], [Math.cos(g) * 1.1, Math.sin(i * 1.7) * .2, Math.sin(g) * 1.1], i % 2 ? FCRY : FCRY2) })];
K4_REPAIR.k4flame = { broken: () => flameScene(0).parts, fixed: () => flameScene(1).parts, glow: () => [...flameScene(1).glow, [...MOUTH, FCRY2, 3.2]],
  move: () => ({ at: MOUTH, kind: 'ring', core: [.32, 0xfff0c0], parts: flameRing() }), done: 'ศิลาเปลวไฟกลับคืนสู่ปากมังกร ภูเขาไฟสงบแล้ว!' };
