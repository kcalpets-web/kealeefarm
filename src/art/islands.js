// KEALEE FARM · ภาพเกาะผจญภัย (ต่อจากต้นแบบ tools/art/island3.html) · ข้อมูลเกาะ src/data/islands.js
// ฉาก = รายการชิ้นส่วน (part) ของทั้งเกาะ → view รวมเป็นก้อนใหญ่ไม่กี่ก้อน (เร็วบนมือถือ)
import { part as P } from './kit.js';
import { BUILD_PARTS, DEBRIS_PARTS, SCENERY, CROP_PARTS, farmerParts } from './models.js';
import { K4_OBS } from './k4.js';
import { k4Scene, K4_REPAIR, K4_MOVE, forgeHouse, brazierPlaza, lavaArch, crystalGarden, spireTower } from './k4town.js';
import { K3_OBS, k3Scene, K3_REPAIR, K3_MOVE, stumpHouse, shroomGarden, gullyBridge, fireflyPond, basketLift } from './k3town.js';
import { K2_OBS, k2Scene, K2_REPAIR, K2_HATS, K2_MOVE, lotusHouse, lotusPond, brookBridge, lampPier, skyAltar } from './k2town.js';

// วางชิ้นส่วนชุดหนึ่งที่ (x,z) หมุน ry ย่อขยาย s (ใช้รวมหลายโมเดลเป็นก้อนเดียว)
export const place = (parts, x, z, s = 1, ry = 0, y = 0) => { const c = Math.cos(ry), n = Math.sin(ry);
  return parts.map(q => { const px = q.p[0] * s, pz = q.p[2] * s; return { ...q, z: q.z.map(v => v * s), p: [x + px * c + pz * n, y + q.p[1] * s, z - px * n + pz * c], r: [q.r[0], q.r[1] + ry, q.r[2]] } }) };
const GR = 0x8e8e8a, WD = 0x9a6a3a;
const mountain = s => [P('cone', [3 * s, 3.4 * s, 3 * s], [0, 1.7 * s, 0], 0x8a8478), P('cone', [2.2 * s, 2.6 * s, 2.2 * s], [1.3 * s, 1.3 * s, .6 * s], 0x9a9488), P('cone', [1.1 * s, .9 * s, 1.1 * s], [0, 3 * s, 0], 0xf4f4f8)];
const logPile = () => [P('cyl', [.55, 2.2, .55], [0, .3, 0], WD, { r: [0, 0, 1.57] }), P('disc', [.5, .04, .5], [1.11, .3, 0], 0xe0b880, { r: [0, 0, 1.57] }), P('cyl', [.45, 1.6, .45], [.2, .75, .2], 0x8a5a2e, { r: [0, .5, 1.57] })];
const WALL = 0xc8bca8;
const wallSeg = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = [P('box', [L, 1.3, .55], [0, .65, 0], WALL)]; for (let i = 0; i < L / .7; i++) a.push(P('box', [.32, .3, .6], [-L / 2 + .3 + i * .7, 1.45, 0], 0xb8ac98)); return place(a, (x0 + x1) / 2, (z0 + z1) / 2, 1, -Math.atan2(z1 - z0, x1 - x0)) };
const tower = (x, z) => place([P('cyl', [1.2, 2.2, 1.2], [0, 1.1, 0], 0xb8ac98), P('cone', [1.5, 1.1, 1.5], [0, 2.75, 0], 0xc85a3a)], x, z);
export const campfire = () => [P('cyl', [.12, .9, .12], [0, .1, 0], 0x8a5a2e, { r: [0, .6, 1.57] }), P('cyl', [.12, .9, .12], [0, .1, 0], 0x8a5a2e, { r: [0, -.6, 1.57] }), P('cone', [.45, .7, .45], [0, .45, 0], 0xff8a2a), P('cone', [.25, .45, .25], [0, .45, 0], 0xffe066)];
export const chestParts = open => open ? [P('rbox', [.7, .42, .5], [0, .21, 0], 0xa86a34), P('box', [.74, .08, .54], [0, .5, -.3], 0xd8a040, { r: [-1.1, 0, 0] })] : [P('rbox', [.7, .42, .5], [0, .21, 0], 0xa86a34), P('box', [.74, .08, .54], [0, .42, 0], 0xd8a040), P('box', [.12, .16, .06], [0, .3, .27], 0xffd24a)];

// ---------- อุปสรรค: shut = ยังปิด · open = เปิดแล้ว (เดินผ่านได้) ----------
const vine = () => { const a = []; for (let i = 0; i < 9; i++) a.push(P('cyl', [.12, 1.6 + (i % 3) * .3, .12], [(i - 4) * .26, .8, (i % 2) * .15], i % 2 ? 0x3a7a2a : 0x4a8a32, { r: [(i % 3 - 1) * .25, 0, (i % 2 ? .2 : -.2)] }));
  for (let i = 0; i < 12; i++) a.push(P('sphere', [.3, .22, .3], [(i % 6 - 2.5) * .4, .5 + Math.floor(i / 6) * .8 + (i % 2) * .2, .12], i % 3 ? 0x5aa83a : 0x6ac04a)); a.push(P('sphere', [.16, .16, .16], [.4, 1.3, .2], 0xe85a8a)); return a };
const stubs = (c = 0x3a3028) => [[-.8, .1], [-.3, -.1], [.3, .12], [.8, -.05]].map(([x, z], i) => P('cyl', [.12, .18 + (i % 2) * .1, .12], [x, .1, z], c));
const rocksSmall = () => [[-.7, .2], [.5, -.3], [.1, .5], [.8, .4], [-.3, -.5], [-.9, -.3]].map(([x, z], i) => P('rbox', [.4 + (i % 3) * .1, .18, .35], [x, .09, z], i % 2 ? GR : 0xa8a8a2, { k: .7 }));
const rockPile = () => [P('rbox', [1.2, .9, 1], [-.5, .45, 0], GR, { k: .7 }), P('rbox', [1, .8, .9], [.6, .4, .2], 0xa8a8a2, { k: .7 }), P('rbox', [.8, .7, .7], [0, 1, -.1], 0x9e9e98, { k: .7 }), P('rbox', [.6, .5, .6], [-.9, .25, .4], 0x9e9e98, { k: .7 })];
const sign = () => [P('box', [.08, .9, .08], [1.3, .45, .7], WD), P('box', [.7, .4, .06], [1.3, .9, .72], 0xe0b060)];
const caveArch = () => [P('rbox', [1.1, 2.3, 2.2], [-1.55, 1.15, 0], GR, { k: .7 }), P('rbox', [1.1, 2.4, 2.2], [1.55, 1.2, 0], 0x9e9e98, { k: .7 }), P('rbox', [4.3, 1, 2.3], [0, 2.4, 0], 0xa8a8a2, { k: .7 }), P('rbox', [1.6, .8, 1.4], [-.6, 3.1, -.2], 0x9e9e98, { k: .7 }), P('rbox', [1.2, .6, 1.1], [.9, 3, .3], GR, { k: .7 })];
export const OBS_ART = {
  /* หน้าผา (ผู้ออกแบบ 7 ธ.ค.: ของเปิดแล้วต้องไม่ยืนขวางกลางทาง) · เปิด = ขั้นหินเตี้ยๆ + ราวเชือกสองข้าง */
  cliff: { shut: () => [P('rbox', [1.3, 2.2, 1.6], [-1.4, 1.1, 0], GR, { k: .7 }), P('rbox', [1.3, 2.4, 1.6], [1.4, 1.1, 0], 0x9e9e98, { k: .7 }), P('rbox', [1.8, 1.6, 1.1], [0, .8, -.2], 0xa8a8a2, { k: .7 })],
    open: () => [P('rbox', [1.3, 2.2, 1.6], [-1.4, 1.1, 0], GR, { k: .7 }), P('rbox', [1.3, 2.4, 1.6], [1.4, 1.2, 0], 0x9e9e98, { k: .7 }), ...[0, 1, 2].map(i => P('box', [1.5, .09 + i * .05, .4], [0, .05 + i * .025, -.5 + i * .4], i % 2 ? 0xa8a8a2 : 0x9e9e98)),
      ...[-.82, .82].flatMap(x => [P('cyl', [.05, .7, .05], [x, .35, -.6], 0xc8a060), P('cyl', [.05, .7, .05], [x, .35, .6], 0xc8a060), P('cyl', [.03, 1.2, .03], [x, .62, 0], 0xe0c080, { r: [1.57, 0, 0] })])] },
  door: { shut: () => [P('box', [.3, 1.9, .3], [-1, .95, 0], WD), P('box', [.3, 1.9, .3], [1, .95, 0], WD), P('box', [2.4, .28, .36], [0, 1.95, 0], 0x7a5228), P('box', [1.7, 1.5, .12], [0, .78, 0], 0xb08050), P('box', [.2, .26, .14], [.5, .85, .02], 0xffd24a)],
    open: () => [P('box', [.3, 1.9, .3], [-1, .95, 0], WD), P('box', [.3, 1.9, .3], [1, .95, 0], WD), P('box', [2.4, .28, .36], [0, 1.95, 0], 0x7a5228), P('box', [.9, 1.5, .1], [-1.15, .78, .5], 0xb08050, { r: [0, 1.3, 0] })] },
  rubble: { shut: rockPile, open: rocksSmall },
  vine: { shut: vine, open: () => stubs() },
  /* 🔥 เกวียนของหมู่บ้านถูกเผาคว่ำขวางทาง (มอนสเตอร์บุกหมู่บ้าน) · ใช้ถังน้ำดับ → ซากไหม้ถูกดันไปข้างทาง */
  fire: { shut: () => [P('box', [1.7, .5, .9], [0, .4, 0], 0x5a3a24, { r: [0, 0, .25] }), P('cyl', [.42, .1, .42], [-.6, .42, .52], 0x3a2a1a, { r: [1.57, 0, 0] }), P('cyl', [.42, .1, .42], [.7, .2, .5], 0x3a2a1a, { r: [1.2, .3, 0] }),
      P('box', [.5, .4, .5], [.75, .2, -.55], 0x8a5a2e, { r: [0, .4, 0] }), P('box', [.4, .35, .4], [-.85, .18, -.5], 0x7a4a24, { r: [0, -.3, .2] }),
      P('cone', [1.0, 1.4, 1.0], [0, 1.1, 0], 0xff7a2a), P('cone', [.6, 1.0, .6], [.45, 1.0, .1], 0xffb43a), P('cone', [.45, .8, .45], [-.45, .95, -.1], 0xffb43a), P('cone', [.3, .5, .3], [-.1, 1.2, .25], 0xffe066),
      P('sphere', [.4, .35, .4], [.2, 2.2, -.1], 0x6a6a70), P('sphere', [.3, .26, .3], [-.15, 2.6, .05], 0x8a8a90)],
    open: () => [P('box', [1.1, .3, .6], [1.55, .2, .1], 0x4a3a2e, { r: [0, 1.4, .1] }), P('cyl', [.3, .08, .3], [1.3, .3, .5], 0x2a2018, { r: [1.57, 0, 0] }), P('disc', [1.0, .03, 1.0], [0, .02, 0], 0x7a7a80)] },
  /* ถ้ำ = ซุ้มหินโค้งคร่อมทาง (เดินลอดใต้) · ปิด = ปากถ้ำมืด · เปิด = ตะเกียงสองข้าง */
  cave: { shut: () => [...caveArch(), P('box', [1.9, 1.85, .2], [0, .93, .95], 0x141824), P('box', [1.9, 1.85, .2], [0, .93, -.95], 0x141824)],
    open: () => [...caveArch(), ...[-1, 1].flatMap(x => [P('box', [.08, .9, .08], [x * .95, .45, 1.25], WD), P('sphere', [.22, .26, .22], [x * .95, 1, 1.25], 0xffd24a)])] },
  bridge: { shut: () => [P('box', [.36, .08, .8], [-.75, .2, 0], 0xb08050), P('box', [.32, .08, .8], [-.4, .26, 0], 0x9a6a3a), P('box', [.36, .08, .8], [.75, .2, 0], 0xb08050), P('box', [.3, .08, .6], [.4, .1, .15], 0x9a6a3a, { r: [0, .3, .5] }), ...[[-1, -.45], [-1, .45], [1, -.45], [1, .45]].map(([x, z]) => P('cyl', [.1, .7, .1], [x, .35, z], WD))],
    open: () => [...BUILD_PARTS.bridge().filter((q, i) => i), ...[[-1, -.45], [-1, .45], [1, -.45], [1, .45]].map(([x, z]) => P('cyl', [.1, .7, .1], [x, .35, z], WD))] },
  swamp: { shut: () => [P('disc', [2.4, .05, 2], [0, .03, 0], 0x6a4a8a), P('disc', [1.6, .06, 1.4], [.5, .05, -.4], 0x8a5aa8), P('disc', [1.3, .06, 1.1], [-.6, .05, .5], 0x7a8a3a), ...[[.2, .3], [-.4, -.2], [.7, .3]].map(([x, z]) => P('sphere', [.22, .2, .22], [x, .12, z], 0xb88ae8))],
    open: () => [P('disc', [2.4, .04, 2], [0, .02, 0], 0x7a9a5a), ...[[-.6, .4], [0, 0], [.6, -.4]].map(([x, z]) => P('disc', [.5, .1, .5], [x, .05, z], GR))] },
  gate: { shut: () => [P('box', [.5, 1.8, 2.4], [0, .9, 0], 0x7a5228), ...[-.7, 0, .7].map(z => P('box', [.56, .14, .08], [0, .9, z], 0x4a4a52)), P('box', [.56, .14, 2.3], [0, 1.3, 0], 0x4a4a52), P('box', [.6, .3, .3], [0, .9, 0], 0xffd24a)],
    open: () => [P('box', [1.1, 1.8, .14], [.6, .9, -1.15], 0x7a5228), P('box', [1.1, 1.8, .14], [.6, .9, 1.15], 0x7a5228)] },
  slide: { shut: () => [...rockPile(), ...sign()], open: rocksSmall },
  log: { shut: () => [P('cyl', [.55, 2.6, .55], [0, .3, 0], WD, { r: [0, 0, 1.57] }), P('disc', [.5, .04, .5], [1.31, .3, 0], 0xe0b880, { r: [0, 0, 1.57] }), P('cyl', [.12, .5, .12], [.4, .7, 0], 0x7a5228, { r: [0, 0, .4] })],
    open: () => [P('cyl', [.5, 1, .5], [-1.6, .25, 0], WD, { r: [0, 0, 1.57] }), P('cyl', [.5, 1, .5], [1.6, .25, 0], WD, { r: [0, 0, 1.57] })] },
  boulder: { shut: () => place(DEBRIS_PARTS.bigRock(), 0, 0, 1.6), open: rocksSmall },
};
// ทิศอุปสรรค (หมุนให้ขวางทาง) · ทางลงล่าง/ขึ้นบน = 0 · ทางซ้าย-ขวา = π/2
Object.assign(OBS_ART, K2_OBS, K3_OBS, K4_OBS); /* อุปสรรคเกาะ 2 (หันตามทางอัตโนมัติ) */
export const OBS_ROT = { cliff: .25, door: Math.PI / 2, rubble: 0, vine: Math.PI / 2, fire: 0, cave: -.2, bridge: 0, swamp: 0, gate: 0, slide: .8, log: Math.PI / 2 + .05, boulder: .5 };

// ---------- ฉากเกาะ: ผนังทาง (ของที่ผ่านไม่ได้) + ของประจำเกาะ ----------
// api = { dPath(x,z) ระยะถึงทางใกล้สุด, inIsland(x,z) } · คืน { parts: [ชิ้นส่วนทั้งหมด], water: [[x,z,ยาว,กว้าง,มุม]] (ลำธาร), fall: [x,z] }
export const SCENES = {
  k1(api, rnd) {
    const lowH = (x, z, r) => Math.min(api.h(x, z), api.h(x + r, z), api.h(x - r, z), api.h(x, z + r), api.h(x, z - r)) - .04; /* วางบนจุดต่ำสุดของฐาน ไม่ลอย */
    const out = [], water = [], add = (p, x, z, s = 1, ry, y = lowH(x, z, .55 * s)) => out.push(...place(typeof p === 'function' ? p() : p, x, z, s, ry, y));
    const RX = 2.4, RZ0 = -7.5, rx = z => RX + Math.sin(z * .4) * .6, inRiver = (x, z) => z > RZ0 - 1 && Math.abs(x - rx(z)) < 1.25, inCity = (x, z) => x > 7.6 && z > 6.3;
    for (let z = RZ0; z < 20; z += .5) water.push([rx(z), z, .55, 1.6, 0]);
    add([P('rbox', [4.2, 3.2, 2.2], [0, 1.6, 0], GR, { k: .7 }), P('rbox', [2.6, 2.2, 1.6], [-1.6, 1.1, .5], 0x9e9e98, { k: .7 }), P('rbox', [2.2, 2.6, 1.6], [1.7, 1.3, .4], 0x8a8a84, { k: .7 }), P('box', [1.2, 2.8, .3], [0, 1.5, 1.15], 0x8ad0f4), P('box', [.5, 2.8, .32], [-.2, 1.5, 1.2], 0xcaf0ff),
      ...[-.5, 0, .5, -.25, .3].map((x, i) => P('sphere', [.5, .3, .4], [x, .25 + (i > 2 ? .2 : 0), 1.5 + (i % 2) * .2], 0xf4fcff))], RX, RZ0 - 1.6, 1, 0, 0);
    out.push(...wallSeg(8.3, 7, 8.3, 10.8), ...wallSeg(8.3, 13.2, 8.3, 16.5), ...wallSeg(8.3, 7, 14, 7), ...tower(8.3, 7), ...tower(8.3, 10.8), ...tower(8.3, 13.2), ...tower(8.3, 16.5)); /* กำแพงอยู่บนลานเรียบ (flat) */
    const inVil = (x, z) => (api.vil || []).some(([x0, z0, x1, z1]) => x > x0 - .8 && x < x1 + .8 && z > z0 - .6 && z < z1 + 2.6); /* หน้าจุดซ่อม (ฝั่งกล้อง) โล่ง ไม่มีต้นไม้บัง */
    const zone = (x, z) => z < -5 && x < 1 ? 'mtn' : z < -4 ? 'cliff' : x < -3 && z > 4 ? 'log' : 'wood';
    for (let gx = -15; gx <= 15; gx += 1.45) for (let gz = -18.5; gz <= 18.5; gz += 1.45) {
      const x = gx + (rnd() - .5) * .7, z = gz + (rnd() - .5) * .7, d = api.dPath(x, z), k = rnd(), s = rnd(), ry = rnd() * 6.28;
      if (!api.inIsland(x, z) || d < 2.3 || inRiver(x, z) || Math.hypot(x - RX, z - RZ0 + 1.6) < 3) continue;
      if (inVil(x, z)) continue; if (inCity(x, z)) { if (k < .12) add(SCENERY.tree(.7, 0x5aa84a), x, z, 1); continue }
      const zn = zone(x, z);
      if (zn === 'mtn') { if (d > 3.4 && k < .45) add(mountain(.75 + s * .35), x, z, 1, ry); else add(DEBRIS_PARTS.bigRock, x, z, 1.3 + s * .5, ry) }
      else if (zn === 'cliff') add(k < .6 ? DEBRIS_PARTS.bigRock : DEBRIS_PARTS.bigTree, x, z, 1.2 + s * .5, ry);
      else if (zn === 'log') { if (k < .3) add(logPile, x, z, .9, ry); else add(DEBRIS_PARTS.bigTree, x, z, 1.1 + s * .4, ry) }
      else add(k < .8 ? DEBRIS_PARTS.bigTree : DEBRIS_PARTS.bigRock, x, z, 1.1 + s * .45, ry);
    }
    add(BUILD_PARTS.flowers, -7.5, 1.2); /* หมู่บ้าน (ซ่อมได้) อยู่ใน ISLANDS.k1.village · REPAIR_ART */ add(BUILD_PARTS.goldStatue, 11.5, 15, 1.1); add(BUILD_PARTS.lamp, 10, 10.2); add(BUILD_PARTS.lamp, 13, 10.2);
    for (let i = 0; i < 4; i++) add([P('box', [1.4, .1, .9], [0, .05, 0], 0xb08050)], -9.5, 16.3 + i * .9, 1, 0, 0); add(BUILD_PARTS.boat, -7.7, 21, 1.1, 0, -.35); add(campfire, -11.6, 16.2, 1.1, 0, 0); /* กองไฟท่าเรือ: ข้างท่า ไม่ขวางทาง */
    return { parts: out, water };
  },
  k2: k2Scene,
  k3: k3Scene,
  k4: k4Scene,
};

// ---------- 🏘️ หมู่บ้านประจำเกาะ (ผู้ออกแบบ 7 ธ.ค.): จุดซ่อม = สภาพพัง (broken) → ซ่อมแล้ว (fixed) · ซ่อมเสร็จปลดล็อกของแต่งฟาร์มธีมเกาะ ----------
/* วัฒนธรรมชาวต้นกล้า: บ้านโตจากผักยักษ์ · ต้นกล้าแม่กลางลาน (โคมแขวนใบ) · กังหันดอกทานตะวัน · บัวรดน้ำยักษ์เป็นน้ำพุ · ธงราวสีสด */
const PUMP = [0xf08a2a, 0xe0761c], PUMP_D = [0x9a7a52, 0x8a6a44], LEAF2 = 0x6ab84a, LEAF3 = 0x8ad06a, DOOR = 0x8a5a34, GLASS = 0x9ad8f0, CREAM = 0xfff0d0, DEAD = 0xa08a5a;
const fl = (x, z, c, y = 0) => [P('cyl', [.03, .18, .03], [x, y + .09, z], 0x4a8a3a), P('sphere', [.13, .08, .13], [x, y + .19, z], c), P('sphere', [.05, .04, .05], [x, y + .23, z], 0xffe066)];
const FLC = [0xff6a8a, 0xffd84a, 0xffffff, 0xb07aff, 0xff9a3a];
const bunting = (x0, z0, x1, z1, h) => { const a = [P('cyl', [.06, h, .06], [x0, h / 2, z0], 0x8a5a34), P('cyl', [.06, h, .06], [x1, h / 2, z1], 0x8a5a34), P('sphere', [.1, .1, .1], [x0, h, z0], 0xffd84a), P('sphere', [.1, .1, .1], [x1, h, z1], 0xffd84a)], n = 7, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(z1 - z0, x1 - x0);
  for (let i = 1; i < n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * .28; a.push(P('cone', [.2, .26, .04], [x0 + (x1 - x0) * t, h - .16 - sag, z0 + (z1 - z0) * t], FLC[i % 5], { r: [Math.PI, -ry, 0] })) } return a };
const pumpkinHouse = ok => { const a = [], C = ok ? PUMP : PUMP_D;
  for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283; if (!ok && i === 1) continue; a.push(P('sphere', [.78, 1.3, .78], [Math.sin(g) * .5, .66, Math.cos(g) * .5], C[i % 2])) }
  if (ok) { a.push(P('cyl', [.2, .42, .2], [0, 1.42, 0], 0x6a8a3a, { r: [0, 0, .15] }), P('sphere', [.7, .07, .36], [.38, 1.38, .05], LEAF2, { r: [0, .3, -.25] }), P('ring', [.4, .4, .4], [-.28, 1.5, 0], LEAF3, { r: [1.57, 0, .4] }),
      P('rbox', [.5, .66, .1], [0, .36, .98], DOOR, { k: .3 }), P('sphere', [.5, .5, .1], [0, .68, .98], DOOR), P('sphere', [.06, .06, .04], [.14, .38, 1.04], 0xffd040),
      ...[-1, 1].flatMap(k => [P('sphere', [.36, .36, .08], [k * .55, .86, .82], CREAM), P('sphere', [.27, .27, .08], [k * .55, .86, .86], GLASS), P('box', [.4, .1, .14], [k * .55, .63, .88], DOOR), ...fl(k * .45, .9, FLC[k + 1], .6), ...fl(k * .64, .9, FLC[k + 2], .6)]),
      P('cyl', [.2, .45, .2], [-.45, 1.38, -.35], 0xa86a4a), P('cyl', [.26, .08, .26], [-.45, 1.62, -.35], 0x8a4a3a), 
      P('cyl', [.05, .7, .05], [.62, .35, 1.12], 0x5a4a3a), P('sphere', [.2, .24, .2], [.62, .78, 1.12], 0xffd84a), ...[0, 1, 2].map(i => P('disc', [.32, .04, .26], [-.05 + i * .06, .02, 1.3 + i * .32], 0xd8ccb0)), ...fl(-.75, 1.05, 0xff6a8a), ...fl(.95, .7, 0xffffff), ...fl(-.95, .55, 0xffd84a)) }
  else a.push(P('sphere', [.6, 1, .6], [.3, .62, .3], 0x2a1e14), P('cyl', [.18, .4, .18], [.8, .1, .9], 0x6a6a3a, { r: [1.57, .6, 0] }), P('box', [.5, .7, .06], [-.1, .32, 1.0], 0x5a4030, { r: [-.25, 0, .2] }),
      P('sphere', [.5, .06, .3], [-.9, .05, .5], DEAD, { r: [0, .7, 0] }), ...[0, 1, 2].map(i => P('box', [.05, .5, .04], [-.2 + i * .25, .9, .9 - i * .05], 0x3a2a1a, { r: [.3, 0, .4 - i * .4] })));
  return a };
const sprout = ok => { const a = [P('hex', [2.5, .08, 2.5], [0, .04, 0], ok ? 0xe0d4b8 : 0xb8ac94)];
  for (let i = 0; i < 12; i++) { const g = i / 12 * 6.283; a.push(P('rbox', [.36, .1, .26], [Math.cos(g) * 1.2, .06, Math.sin(g) * 1.2], i % 2 ? 0xc8bca0 : 0xd8ccb0, { k: .6, r: [0, -g, 0] })) }
  if (ok) { a.push(P('cyl', [.3, 1.1, .3], [0, .6, 0], LEAF2));
    for (let i = 0; i < 8; i++) { const g = i / 8 * 6.283 + .2; a.push(...fl(Math.cos(g) * .55, Math.sin(g) * .55, FLC[i % 5], .08)) }
    a.push(P('box', [.9, .1, .3], [0, .3, 1.75], 0xb07a44), ...[-.35, .35].map(x => P('box', [.08, .28, .26], [x, .14, 1.75], 0x8a5a34))) }
  else a.push(P('cyl', [.26, 1.2, .26], [.25, .55, 0], 0x8a8a4a, { r: [0, 0, -.5] }), P('sphere', [1.4, .1, .6], [1.2, .08, .2], DEAD, { r: [0, .4, 0] }), P('sphere', [1.2, .1, .55], [-.9, .08, -.3], 0x8a7448, { r: [0, -.5, 0] }),
      ...[0, 1, 2].map(i => P('box', [.6, .02, .06], [-.5 + i * .5, .085, .7 - i * .5], 0x5a4a3a, { r: [0, i * .9, 0] })), P('box', [.9, .1, .3], [.1, .06, 1.75], 0x6a5030, { r: [0, .4, .1] }));
  return a };
const sunMill = ok => { const a = [P('hex', [1.1, .25, 1.1], [0, .12, 0], 0xa8a090), P('hex', [.95, 1.7, .95], [0, 1.05, 0], ok ? 0xf0e0b8 : 0xb8a888), P('box', [.34, .55, .06], [0, .48, .45], ok ? DOOR : 0x3a2a1a)];
  if (ok) { a.push(P('cone', [1.25, .8, 1.25], [0, 2.3, 0], LEAF2), P('sphere', [.24, .24, .24], [0, 2.75, 0], LEAF3), P('sphere', [.2, .2, .06], [0, 1.4, .46], GLASS), P('cyl', [.1, .3, .1], [0, 1.95, .55], 0x6a4a2a, { r: [1.57, 0, 0] }),
);
    a.push(...[-1, 1].map(k => P('sphere', [.5, .06, .26], [k * .55, .7, .2], LEAF2, { r: [0, 0, k * -.5] })), ...fl(-.6, .7, 0xff6a8a), ...fl(.65, .55, 0xffffff)) }
  else { a.push(P('cone', [1.2, .7, 1.2], [1.1, .3, -.3], 0x8a8a5a, { r: [0, 0, 1.9] }), P('disc', [.62, .1, .62], [-.3, .06, 1.0], 0x5a3a1a));
    for (let i = 0; i < 6; i++) { const g = i * 1.1; a.push(P('drop', [.18, .55, .05], [-.3 + Math.cos(g) * .7, .04, 1.0 + Math.sin(g) * .5], 0xa89050, { r: [1.57, 0, g] })) } }
  return a };
const canFountain = ok => { const a = [P('cyl', [2, .3, 2], [0, .15, 0], 0xb8b2a4), P('cyl', [1.7, .32, 1.7], [0, .17, 0], ok ? 0x5ab4e8 : 0x8a7a5a)];
  if (ok) { a.push(...[[.5, .4], [-.3, .6], [.2, -.55]].map(([x, z]) => P('disc', [.34, .04, .34], [x, .34, z], 0x5aa84a)), ...fl(.5, .4, 0xff8ab0, .3),
      P('cyl', [.7, .8, .7], [-.4, .85, -.3], 0x4ab0a8, { r: [0, 0, -.35] }), P('cyl', [.74, .1, .74], [-.27, 1.22, -.3], 0x3a9a92, { r: [0, 0, -.35] }), P('ring', [.5, .5, .5], [-.75, 1.0, -.3], 0x3a9a92, { r: [0, 0, -.35] }),
      P('cyl', [.12, .9, .12], [.15, 1.0, -.3], 0x4ab0a8, { r: [0, 0, -1.05] }), P('cone', [.3, .3, .3], [.55, 1.24, -.3], 0x3a9a92, { r: [0, 0, -1.05] }), P('disc', [.26, .04, .26], [.63, 1.29, -.3], 0xdaf0f0, { r: [0, 0, -1.05] }));
    a.push(P('ring', [.4, .4, .2], [.85, .34, -.3], 0xdaf4ff, { r: [1.57, 0, 0] })) }
  else a.push(...[0, 1, 2, 3].map(i => P('box', [.5, .02, .05], [-.4 + i * .3, .34, -.2 + (i % 2) * .4], 0x5a4a3a, { r: [0, i, 0] })), P('cyl', [.7, .8, .7], [.95, .38, .8], 0x8a9a98, { r: [1.57, .3, 0] }), P('cyl', [.12, .8, .12], [1.4, .2, 1.3], 0x7a8a88, { r: [1.57, -.4, 0] }));
  return a };
const garden = ok => { const a = [P('box', [2.6, .14, 1.9], [0, .07, 0], ok ? 0x8a5a34 : 0x9a7a5a)], cs = [[-.95, -.55], [-.3, -.55], [.35, -.55], [.95, -.55], [-.95, .05], [-.3, .05], [.35, .05], [.95, .05], [-.95, .6], [-.3, .6], [.35, .6]];
  cs.forEach(([x, z], i) => { const k = i % 3; if (!ok) a.push(P('cone', [.12, .2, .12], [x, .22, z], 0x9a8a5a, { r: [.4, i, .3] }));
    else if (k === 0) a.push(P('sphere', [.36, .3, .36], [x, .28, z], 0x8ad06a), P('sphere', [.22, .2, .22], [x, .34, z], 0xb8e890));
    else if (k === 1) a.push(...[-.08, .08].map(d => P('cone', [.1, .3, .1], [x + d, .3, z], 0x5aa84a)), P('cone', [.12, .14, .12], [x, .16, z], 0xff8a2a, { r: [Math.PI, 0, 0] }));
    else a.push(...[0, 1, 2, 3, 4].map(j => P('sphere', [.2, .26, .14], [x + Math.sin(j * 1.26) * .1, .28, z + Math.cos(j * 1.26) * .1], j % 2 ? 0xf08a2a : 0xe0761c)), P('cyl', [.04, .12, .04], [x, .45, z], 0x6a8a3a)) });
  const sx = .95, sz = .6; a.push(P('cyl', [.05, 1.4, .05], [sx, .7, sz], 0x8a5a34), P('box', [.8, .06, .06], [sx, 1.05, sz], 0x8a5a34), P('rbox', [.4, .45, .2], [sx, .95, sz], ok ? 0x5a8ac8 : 0x6a6a5a), P('sphere', [.3, .3, .3], [sx, 1.4, sz], ok ? 0xf0d8a0 : 0xa89878), P('cone', [.5, .3, .5], [sx, 1.6, sz], ok ? 0xe8c060 : 0x6a5a4a));
  return a };
/* ส่วนที่ขยับได้หลังซ่อม (หมุน/แกว่ง/ควัน/น้ำไหล) · at = จุดหมุน · พิกัดชิ้นส่วนนับจากจุดหมุน */
const MOVE = {
  mill: () => ({ at: [0, 1.95, .72], kind: 'spin', parts: [P('disc', [.62, .14, .62], [0, 0, 0], 0x7a4a2a, { r: [1.57, 0, 0] }), P('disc', [.4, .15, .4], [0, 0, .02], 0x5a3a1a, { r: [1.57, 0, 0] }),
    ...Array.from({ length: 12 }, (_, i) => { const g = i / 12 * 6.283; return P('drop', [.2, .6, .08], [Math.cos(g) * .55, Math.sin(g) * .55, -.02], i % 2 ? 0xffc83a : 0xffd84a, { r: [0, 0, g - 1.57] }) })] }),
  house: () => ({ at: [-.45, 1.75, -.35], kind: 'smoke', parts: [P('sphere', [.24, .2, .24], [0, 0, 0], 0xeef0f4), P('sphere', [.16, .14, .16], [.08, .14, .04], 0xf8f8fa)] }),
  sprout: () => ({ at: [0, 1.15, 0], kind: 'sway', parts: place([P('cyl', [.24, 1, .24], [.08, 1.5, 0], LEAF3, { r: [0, 0, -.12] }), P('sphere', [.34, .3, .34], [.14, 2.02, 0], LEAF3),
    P('sphere', [1.5, .14, .7], [-.78, 2.05, 0], LEAF2, { r: [0, 0, .32] }), P('sphere', [1.5, .14, .7], [.95, 2.15, 0], LEAF3, { r: [0, 0, -.28] }), P('box', [1.2, .04, .05], [-.78, 2.12, 0], 0x4a9a3a, { r: [0, 0, .32] }), P('box', [1.2, .04, .05], [.95, 2.22, 0], 0x5aa84a, { r: [0, 0, -.28] }),
    ...[[-1.3, 1.85, 0xffd84a], [-.65, 2.05, 0xff8a5a], [.75, 2.1, 0xffd84a], [1.45, 1.95, 0xff6a8a]].flatMap(([x, y, c]) => [P('cyl', [.02, .4, .02], [x, y - .2, .1], 0x3a3a3a), P('sphere', [.2, .26, .2], [x, y - .52, .1], c), P('cyl', [.1, .06, .1], [x, y - .37, .1], 0x8a5a34)])], 0, 0, 1, 0, -1.15) }),
  well: () => ({ at: [.68, 1.18, -.3], kind: 'drip', parts: Array.from({ length: 7 }, (_, i) => P('sphere', [.09, .14, .09], [i * .03, -i * .17, i % 2 ? .06 : -.06], 0x9ad8ff)) }),
  field: () => ({ at: [-1.45, 0, -.65], kind: 'sway', parts: [[0, -.3], [0, .25]].flatMap(([x, z]) => [P('cyl', [.04, 1.3, .04], [x, .65, z], 0x4a8a3a), P('disc', [.42, .08, .42], [x, 1.32, z + .08], 0xffc83a, { r: [1.3, 0, 0] }), P('disc', [.22, .1, .22], [x, 1.33, z + .12], 0x6a4a2a, { r: [1.3, 0, 0] })]) }),
};
export const withMove = (base, k) => { const m = MOVE[k](); return [...base, ...place(m.parts, m.at[0], m.at[2], 1, 0, m.at[1])] };
export const REPAIR_ART = { house: { broken: () => pumpkinHouse(0), fixed: () => pumpkinHouse(1), move: MOVE.house, done: 'ปล่องไฟมีควันลอยอีกครั้ง!' }, sprout: { broken: () => sprout(0), fixed: () => sprout(1), move: MOVE.sprout, done: 'ต้นกล้าแม่ฟื้นแล้ว โคมสว่างทั่วลาน!' },
  mill: { broken: () => sunMill(0), fixed: () => sunMill(1), move: MOVE.mill, done: 'กังหันทานตะวันหมุนอีกครั้ง!' }, well: { broken: () => canFountain(0), fixed: () => canFountain(1), move: MOVE.well, done: 'น้ำพุไหลแล้ว บ่อกลับมาใส!' },
  field: { broken: () => garden(0), fixed: () => garden(1), move: MOVE.field, done: 'แปลงผักงอกงามอีกครั้ง!' } };
/* ของแต่งฟาร์มที่ปลดล็อกจากการซ่อม (2×2 ช่อง) */
Object.assign(BUILD_PARTS, { pumpkinHouse: () => place(withMove(pumpkinHouse(1), 'house'), 0, 0, .85), sproutLamp: () => place(withMove(sprout(1), 'sprout'), 0, 0, .72), sunMill: () => place(withMove(sunMill(1), 'mill'), 0, 0, .85), canFountain: () => place(withMove(canFountain(1), 'well'), 0, 0, .85), veggieGarden: () => place(withMove(garden(1), 'field'), 0, 0, .7) });
// ชาวบ้าน (ตัวนิ่ง · farmerParts หน้าตาต่างกัน)
const HATS = { none: 0, leaf: () => [P('cyl', [.05, .22, .05], [0, 1.14, 0], 0x4a8a3a), P('sphere', [.34, .05, .18], [.15, 1.26, 0], 0x6ab84a, { r: [0, 0, .4] }), P('sphere', [.3, .05, .16], [-.13, 1.24, 0], 0x8ad06a, { r: [0, 0, -.4] })],
  wreath: () => [P('ring', [.7, .7, .7], [0, 1.0, 0], 0x6ab84a, { r: [1.57, 0, 0] }), ...[0, 1, 2, 3, 4, 5].map(i => P('sphere', [.12, .1, .12], [Math.cos(i * 1.05) * .3, 1.03, Math.sin(i * 1.05) * .3], [0xff6a8a, 0xffd84a, 0xffffff][i % 3]))], bun: () => [P('sphere', [.22, .2, .22], [0, 1.12, -.12], 0xe8e8e8)], scarf: () => [P('rbox', [.66, .16, .56], [0, 1.02, -.02], 0xd84a5a, { k: .5 }), P('cone', [.12, .2, .06], [0, .95, -.3], 0xd84a5a, { r: [2.6, 0, 0] })],
  cap: () => [P('cyl', [.34, .14, .34], [0, 1.08, 0], 0x3a6ac8), P('box', [.34, .04, .22], [0, 1.02, .28], 0x3a6ac8)] };
Object.assign(HATS, K2_HATS);
export const villager = look => farmerParts({ ...look, hat: HATS[look.hat || 'none'] });
/* 🪷 เกาะ 2: จุดซ่อม + ของแต่งฟาร์มที่ปลดล็อก (ชิ้นขยับรวมเป็นก้อนเดียว) */
Object.assign(REPAIR_ART, K2_REPAIR, K3_REPAIR, K4_REPAIR);
const mv2 = (r, k) => { const m = K2_MOVE[k](); return [...r.parts, ...place(m.parts, m.at[0], m.at[2], 1, 0, m.at[1])] };
Object.assign(BUILD_PARTS, { lotusHut: () => place(mv2(lotusHouse(1), 'lotus'), 0, 0, .62), lotusHutV: () => place(mv2(lotusHouse(1, 0xc8a8ff, 0xe8d8ff), 'lotus'), 0, 0, .62), lotusPond: () => place(mv2(lotusPond(1), 'pond'), 0, 0, .5),
  lanternBridge: () => place(mv2(brookBridge(1), 'bridge'), 0, 0, .42), lampPier: () => place(mv2(lampPier(1), 'pier'), 0, 0, .48), skyAltar: () => place(mv2(skyAltar(1), 'altar'), 0, 0, .55) });
/* 🌳 เกาะ 3: ของแต่งฟาร์มจากหมู่บ้านต้นไม้ */
const mv3 = (r, k) => { const m = K3_MOVE[k](); return [...r.parts, ...place(m.parts, m.at[0], m.at[2], 1, 0, m.at[1])] };
Object.assign(BUILD_PARTS, { stumpHut: () => place(mv3(stumpHouse(1), 'house'), 0, 0, .42), stumpHutP: () => place(mv3(stumpHouse(1, 0xc85a8a), 'house'), 0, 0, .42), shroomGarden: () => place(mv3(shroomGarden(1), 'shroom'), 0, 0, .5),
  gullyBridge: () => place(mv3(gullyBridge(1), 'bridge'), 0, 0, .42), fireflyPond: () => place(mv3(fireflyPond(1), 'pond'), 0, 0, .5), basketLift: () => place(mv3(basketLift(1), 'lift'), 0, 0, .4) });
/* 🌋 เกาะ 4: ของแต่งฟาร์มจากนครเตาหลอม */
const mv4 = (r, k) => { const m = K4_MOVE[k](); return [...r.parts, ...place(m.parts, m.at[0], m.at[2], 1, 0, m.at[1])] };
Object.assign(BUILD_PARTS, { forgeHut: () => place(mv4(forgeHouse(1), 'forge'), 0, 0, .55), forgeHutB: () => place(mv4(forgeHouse(1, 0x3a6ab8), 'forge'), 0, 0, .55), brazierPlaza: () => place(mv4(brazierPlaza(1), 'plaza'), 0, 0, .5),
  lavaArch: () => place(mv4(lavaArch(1), 'arch'), 0, 0, .45), crystalGarden: () => place(mv4(crystalGarden(1), 'garden'), 0, 0, .55), obsSpire: () => place(mv4(spireTower(1), 'spire'), 0, 0, .5) });
