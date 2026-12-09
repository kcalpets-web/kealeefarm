// KEALEE FARM · โมเดลทั้งหมด ประกอบจากชุดตัดแปะ (kit.js) · 1 ช่อง = 1 หน่วย · จุดศูนย์กลาง = กลางพื้นที่ที่วาง
import { cardBench } from './cards.js'; import { giantPot } from './pot.js';
import { part as P, pair, PARTS, model } from './kit.js';
import { LOOK } from '../data/farm.js';
import { K3_NODE, LATE2_CROP_PARTS, LATE2_PARTS } from './k3.js';
import { K4_NODE } from './k4.js';
import { GRANARY_PARTS, SHED_PARTS, penParts } from './kitchen.js';
import { COLD_PARTS } from './cold.js';
import { MILL_PARTS, millPile } from './mill.js';
import { SOIL_PARTS } from './soil.js';
export { millPile };
import { furnace } from './smelt.js';
import { overgrow, dull, lockSign } from './overgrow.js';
import { gemBench, jewelBench, DECO_GEM } from './gem.js';

const SKIN = LOOK.skin;
export function farmerParts(look = {}) {
  const c = (v, L) => v > 15 ? v : L[v ?? 0]; /* ค่าเลขดัชนี หรือสีตรง (ชาวบ้านบนเกาะ) */
  const sk = c(look.skin, SKIN), hr = c(look.hair, LOOK.hair), oc = c(look.outfit, LOOK.outfit), dk = shade(oc, -.18);
  return [
    P('rbox', [.13, .2, .14], [.1, .13, 0], dk, { r: [0, 0, .18] }), P('rbox', [.13, .2, .14], [-.1, .13, 0], dk, { r: [0, 0, -.18] }),
    ...pair([P('rbox', [.15, .08, .19], [.125, .04, .02], 0x7a4a2a)]), P('rbox', [.36, .3, .25], [0, .35, 0], oc), P('rbox', [.37, .11, .26], [0, .47, 0], 0xf4e8ca),
    ...pair([P('rbox', [.05, .2, .04], [.1, .39, .12], dk)]),
    ...pair([P('rbox', [.1, .22, .1], [.24, .36, 0], 0xf4e8ca, { r: [0, 0, .7] }), P('sphere', [.11, .11, .11], [.32, .27, 0], sk)]), P('cyl', [.1, .06, .1], [0, .54, 0], sk),
    P('rbox', [.58, .48, .48], [0, .79, 0], sk, { k: .45 }), P('rbox', [.62, .2, .52], [0, .97, -.02], hr, { k: .5 }), P('rbox', [.62, .34, .18], [0, .86, -.2], hr, { k: .5 }),
    P('sphere', [.34, .16, .2], [.12, .92, .2], hr, { r: [0, 0, -.3] }),
    ...(look.hat ? look.hat() : look.hat === 0 ? [] : PARTS.hatStraw([0, 1.06, 0])), ...(look.gear ? look.gear() : []), ...PARTS.eyesDot([0, .78, .235]), ...PARTS.cheeks([0, .71, .228]), P('sphere', [.06, .03, .02], [0, .69, .238], 0xa04a4a),
  ];
}
/* 🧭 ชุดนักผจญภัย (ผู้ออกแบบ 7 ธ.ค.: เจอเรือ → เปลี่ยนชุดในเรือ): หมวกปีกกว้าง + ผ้าพันคอ + เสื้อกั๊กกากี + เป้ + เข็มขัดกระเป๋า · ใช้บนเกาะ/ในด่าน */
const KHAKI = 0xb08a52, LEATHER = 0x7a4a2a, LEATHER2 = 0x5a3420;
export const hatExplorer = () => [P('disc', [.9, .035, .9], [0, 1.07, 0], 0x9a6a3a), P('cyl', [.44, .2, .44], [0, 1.17, 0], 0xa8784a), P('cyl', [.45, .06, .45], [0, 1.1, 0], LEATHER2), P('rbox', [.12, .05, .03], [.16, 1.12, .2], 0xe0a030, { r: [0, -.6, 0] }), P('drop', [.05, .2, .05], [-.2, 1.24, .06], 0xd04a3a, { r: [0, 0, .5] })];
export const advGear = () => [
  P('rbox', [.3, .3, .15], [0, .36, -.2], LEATHER, { k: .4 }), P('rbox', [.31, .1, .16], [0, .47, -.205], LEATHER2, { k: .4 }), P('cyl', [.11, .36, .11], [0, .56, -.2], 0x5a8a4a, { r: [0, 0, Math.PI / 2] }), P('rbox', [.16, .1, .05], [0, .3, -.285], 0x8a5a34),
  P('rbox', [.32, .07, .29], [0, .545, 0], 0xd04a3a, { k: .5 }), P('rbox', [.07, .14, .04], [.06, .47, .14], 0xd04a3a, { r: [0, 0, .25] }),
  P('box', [.37, .05, .265], [0, .235, 0], LEATHER2), P('sphere', [.035, .035, .02], [0, .235, .135], 0xf0c040), P('rbox', [.09, .08, .06], [-.13, .27, .14], LEATHER, { k: .4 }),
];
export const advLook = look => ({ ...look, outfit: KHAKI, hat: hatExplorer, gear: advGear });
function shade(hex, d) { const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255, f = v => Math.max(0, Math.min(255, Math.round(v * (1 + d)))); return (f(r) << 16) | (f(g) << 8) | f(b) }

const WOOD = 0xa87a4c, WOOD2 = 0xc08c58, SOIL = 0x7a5232, STONE = 0xa8a8a0, LEAF = 0x5aa84a;
const tree = (s = 1, c = LEAF) => [P('cyl', [.16 * s, .55 * s, .16 * s], [0, .27 * s, 0], 0x8a5a34), P('sphere', [.8 * s, .72 * s, .8 * s], [0, .82 * s, 0], c), P('sphere', [.5 * s, .44 * s, .5 * s], [.2 * s, 1.08 * s, .1 * s], shade(c, .12))];
const flower = (x, z, c) => [P('cyl', [.02, .12, .02], [x, .06, z], 0x4a8a3a), P('sphere', [.09, .06, .09], [x, .13, z], c), P('sphere', [.035, .03, .035], [x, .16, z], 0xffe066)];

export const BUILD_PARTS = {
  house: () => [P('box', [2.5, .12, 2.4], [0, .06, 0], 0xb8a890), P('rbox', [2.3, 1.35, 2.1], [0, .78, 0], 0xf2e2c4, { k: .2 }),
    P('tri', [2.7, 1.0, 2.5], [0, 1.95, 0], 0xd05a3e), P('tri', [2.75, .1, 2.55], [0, 1.47, 0], 0xb0442e),
    P('box', [.45, .75, .06], [0, .5, 1.06], 0x8a5a34), P('sphere', [.05, .05, .03], [.13, .5, 1.1], 0xffd040),
    ...pair([P('box', [.42, .38, .05], [.68, .9, 1.06], 0x9ad6ea), P('box', [.48, .06, .07], [.68, .68, 1.07], 0xffffff)]),
    P('box', [.28, .6, .28], [.65, 2.1, -.45], 0x8a6a5a), P('rbox', [.9, .1, .35], [0, .16, 1.32], 0xc8b898)],
  sellbox: () => [P('box', [.72, .48, .58], [0, .28, 0], WOOD), P('box', [.76, .08, .62], [0, .56, 0], WOOD2), ...pair([P('box', [.06, .5, .6], [.34, .28, 0], 0x8a5a34)]),
    P('cyl', [.26, .05, .26], [0, .66, .1], 0xffc83a, { r: [Math.PI / 2 - .4, 0, 0] }), P('cyl', [.14, .06, .14], [0, .67, .11], 0xf0a020, { r: [Math.PI / 2 - .4, 0, 0] })],
  plot: () => [P('rbox', [.92, .12, .92], [0, .05, 0], SOIL, { k: .6 }), ...[-.25, 0, .25].map(x => P('rbox', [.14, .04, .8], [x, .12, 0], shade(SOIL, -.12)))],
  path: () => [P('hex', [.55, .05, .5], [-.15, .025, -.15], STONE), P('hex', [.45, .05, .42], [.2, .025, .2], shade(STONE, .06)), P('hex', [.3, .05, .3], [.25, .025, -.25], shade(STONE, -.05))],
  flowers: () => [P('rbox', [.9, .1, .9], [0, .05, 0], 0x6a4a2a, { k: .6 }), ...[[-.25, -.25, 0xff8ab0], [.2, -.2, 0xffe066], [-.2, .2, 0xffffff], [.25, .25, 0xc89aff], [0, 0, 0xff6a6a]].flatMap(([x, z, c]) => flower(x, z + 0, c).map(q => ({ ...q, p: [q.p[0], q.p[1] + .08, q.p[2]] })))],
  fence: () => [...pair([P('box', [.1, .55, .1], [.38, .28, 0], WOOD)]), P('box', [.92, .07, .06], [0, .4, 0], WOOD2), P('box', [.92, .07, .06], [0, .2, 0], WOOD2)],
  sapling: () => tree(.75),
  lamp: () => [P('cyl', [.07, .9, .07], [0, .45, 0], 0x5a4a3a), P('box', [.24, .24, .24], [0, 1.0, 0], 0xffe9a0), P('pyr', [.22, .14, .22], [0, 1.2, 0], 0x5a4a3a), P('disc', [.3, .05, .3], [0, .025, 0], 0x5a4a3a)],
  bench: () => [P('box', [1.6, .08, .45], [0, .38, 0], WOOD2), P('box', [1.6, .3, .07], [0, .6, -.2], WOOD2), ...pair([P('box', [.08, .38, .4], [.7, .19, 0], 0x6a4a2a)])],
  pond: () => [P('disc', [1.8, .04, 1.7], [0, .02, 0], 0x6ac0e0), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283; return P('rbox', [.3, .16, .26], [Math.cos(a) * .92, .06, Math.sin(a) * .86], shade(STONE, (i % 3 - 1) * .06)) }),
    P('disc', [.3, .02, .25], [.3, .05, -.2], 0x6ab85a), P('sphere', [.08, .05, .08], [.32, .08, -.2], 0xff9ac0)],
  workbench: () => [P('box', [1.7, .1, .7], [0, .6, 0], WOOD2), ...[[-.75, -.28], [.75, -.28], [-.75, .28], [.75, .28]].map(([x, z]) => P('box', [.1, .6, .1], [x, .3, z], 0x6a4a2a)),
    P('box', [.3, .2, .2], [-.4, .75, 0], 0x9a9aa6), P('cyl', [.04, .4, .04], [.3, .72, 0], 0x8a5a34, { r: [0, 0, 1.3] }), P('box', [.14, .1, .1], [.48, .76, 0], 0x9a9aa6)],
  arch: () => [...pair([P('cyl', [.12, 1.3, .12], [.75, .65, 0], WOOD)]), P('ring', [1.7, 1.5, .5], [0, 1.25, 0], 0x5aa84a), ...[-.7, -.35, 0, .35, .7].map((x, i) => P('sphere', [.16, .14, .16], [x, 1.25 + Math.cos(x * 2.2) * .5, .05], [0xff8ab0, 0xffe066, 0xffffff, 0xff6a6a, 0xc89aff][i]))],
  statue: () => [P('box', [.8, .25, .8], [0, .12, 0], 0x9a9a96), P('box', [.6, .2, .6], [0, .34, 0], 0xa8a8a2), P('rbox', [.5, .5, .45], [0, .7, 0], 0xb8b8b2, { k: .5 }), ...pair([P('cone', [.1, .25, .1], [.16, 1.0, 0], 0xb8b8b2, { r: [0, 0, -.3] })]), ...PARTS.eyesAngry([0, .74, .23], .9).map(q => ({ ...q, c: 0x7a7a76 })), P('pent', [.3, .1, .3], [0, 1.0, 0], 0xffc83a)],
  nest: () => [P('cyl', [.7, .18, .7], [0, .09, 0], 0xb08a50), P('ring', [.9, .9, .5], [0, .2, 0], 0xc8a060, { r: [Math.PI / 2, 0, 0] }), ...[0, 1, 2, 3, 4, 5].map(i => P('cone', [.05, .25, .05], [Math.cos(i) * .38, .22, Math.sin(i) * .38], 0xd8b878, { r: [Math.sin(i) * .9, 0, -Math.cos(i) * .9] }))],
  pen: () => [P('box', [2.9, .04, 2.9], [0, .02, 0], 0xb8a070), ...[-1.4, -.47, .47, 1.4].flatMap(v => [P('box', [.1, .55, .1], [v, .28, -1.4], WOOD), P('box', [.1, .55, .1], [-1.4, .28, v], WOOD), P('box', [.1, .55, .1], [1.4, .28, v], WOOD)]),
    P('box', [2.9, .07, .06], [0, .42, -1.4], WOOD2), P('box', [.06, .07, 2.9], [-1.4, .42, 0], WOOD2), P('box', [.06, .07, 2.9], [1.4, .42, 0], WOOD2),
    P('box', [.9, .07, .06], [-.95, .42, 1.4], WOOD2), P('box', [.9, .07, .06], [.95, .42, 1.4], WOOD2), P('box', [.1, .55, .1], [-1.4, .28, 1.4], WOOD), P('box', [.1, .55, .1], [1.4, .28, 1.4], WOOD),
    P('box', [.7, .2, .35], [.7, .1, -.9], 0x8a6040), P('rbox', [.6, .25, .5], [-.7, .12, -.8], 0xe0c060)],
};
// ของใหม่ที่ใช้วัตถุดิบจากโต๊ะช่าง (ผู้ออกแบบ 4 ธ.ค. · ดู tools/art/workbench.html) · รวมเข้า BUILD_PARTS ด้านล่าง
const BRICK = 0xc8684a, ROPE = 0xd8b878, PLANK = 0xd8a868;
export const CRAFT_PARTS = {
  windmill: () => [P('cyl', [1.3, .25, 1.3], [0, .12, 0], STONE), P('cone', [1.1, 1.9, 1.1], [0, 1.2, 0], 0xf4ecd8), P('box', [.34, .5, .06], [0, .5, .52], 0x8a5a34), P('cone', [.9, .55, .9], [0, 2.35, 0], BRICK),
    P('cyl', [.18, .18, .3], [0, 1.85, .5], 0x6a4a2a, { r: [1.57, 0, 0] }), ...[0, 1, 2, 3].map(i => P('box', [.24, 1.05, .04], [Math.sin(i * 1.571 + .4) * .55, 1.85 + Math.cos(i * 1.571 + .4) * .55, .66], PLANK, { r: [0, 0, -(i * 1.571 + .4)] }))],
  well: () => [P('cyl', [.9, .45, .9], [0, .22, 0], BRICK), P('cyl', [.72, .05, .72], [0, .46, 0], 0x4a9ad0), ...[-.42, .42].map(x => P('box', [.08, .9, .08], [x, .9, 0], 0x8a5a34)), P('cyl', [.08, .9, .08], [0, 1.15, 0], 0x6a4a2a, { r: [0, 0, 1.57] }),
    P('cyl', [.08, .3, .08], [0, .9, 0], ROPE), P('cyl', [.22, .2, .22], [0, .68, 0], 0x8a5a34), P('pyr', [1.1, .4, .7], [0, 1.5, 0], BRICK, { r: [0, .785, 0] })],
  gazebo: () => [P('box', [1.8, .12, 1.8], [0, .06, 0], PLANK), ...[[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]].map(([x, z]) => P('box', [.12, 1.1, .12], [x, .65, z], 0x8a5a34)),
    P('pyr', [2.4, .7, 2.4], [0, 1.55, 0], 0x5aa84a, { r: [0, .785, 0] }), P('box', [1.7, .06, .06], [0, .6, -.8], ROPE), P('box', [.06, .06, 1.7], [-.8, .6, 0], ROPE), P('box', [.06, .06, 1.7], [.8, .6, 0], ROPE),
    P('rbox', [.7, .22, .45], [0, .3, -.35], 0xe8786a, { k: .5 }), P('cyl', [.3, .3, .3], [.45, .28, .3], PLANK)],
};
Object.assign(BUILD_PARTS, CRAFT_PARTS);
// อาณาจักร 2 ริมน้ำ (ผู้ออกแบบ 4 ธ.ค. · รอดูภาพ tools/art/k2.html): ของแต่งธีมน้ำ + ผักใหม่
export const WATER_PARTS = {
  bridge: () => [P('box', [1.8, .06, .9], [0, .02, 0], 0x6ac0e0), ...[-.7, -.35, 0, .35, .7].map((x, i) => P('box', [.32, .08, .8], [x, .18 + Math.sin((x + .9) / 1.8 * Math.PI) * .14, 0], i % 2 ? PLANK : WOOD2)),
    ...[-.4, .4].flatMap(z => [P('box', [1.8, .05, .05], [0, .5, z], WOOD), ...[-.8, 0, .8].map(x => P('box', [.07, .4, .07], [x, .3 + (x ? 0 : .12), z], 0x8a5a34))])],
  lotus: () => [P('disc', [.9, .04, .9], [0, .02, 0], 0x6ac0e0), ...[[-.2, -.15], [.22, .1], [-.05, .25]].map(([x, z], i) => P('disc', [.34, .03, .3], [x, .06, z], i ? 0x5ab84a : 0x6ac84a)),
    P('cone', [.22, .22, .22], [.05, .18, -.05], 0xf8a0c0), P('cone', [.14, .2, .14], [.05, .24, -.05], 0xffd0e0), P('sphere', [.08, .05, .08], [.05, .3, -.05], 0xffd060)],
  boat: () => [P('disc', [1.9, .04, 1], [0, .02, 0], 0x6ac0e0), P('rbox', [1.4, .26, .55], [0, .2, 0], WOOD2, { k: .6 }), P('box', [1.2, .06, .42], [0, .32, 0], 0x8a5a34), P('box', [.1, .06, .5], [.2, .36, 0], PLANK),
    P('cyl', [.04, .9, .04], [-.1, .75, 0], 0x6a4a2a), P('tri', [.5, .55, .03], [.12, .85, 0], 0xfff6e0)],
};
export const NEW_CROP_PARTS = {
  morning: () => rows((x, z) => [P('cyl', [.03, .3, .03], [x, .25, z], 0x7ab84a), P('drop', [.14, .2, .06], [x + .06, .38, z], 0x5ab84a, { r: [0, 0, -.5] }), P('drop', [.14, .2, .06], [x - .06, .33, z], 0x6ac84a, { r: [0, 0, .5] })]),
  tomato: () => rows((x, z) => [P('cone', [.2, .3, .2], [x, .3, z], 0x4a9a3a), P('sphere', [.13, .12, .13], [x + .05, .2, z + .05], 0xe8403a), P('sphere', [.1, .09, .1], [x - .06, .3, z], 0xf05a3a)]),
};
Object.assign(BUILD_PARTS, WATER_PARTS);

export const DEBRIS_PARTS = {
  weed: () => [P('cone', [.2, .3, .2], [-.12, .15, 0], 0x6aa840), P('cone', [.18, .26, .18], [.1, .13, .08], 0x7ab84a), P('cone', [.16, .22, .16], [.04, .11, -.12], 0x5a9a3a)],
  rock: () => [P('rbox', [.6, .34, .5], [0, .17, 0], 0x9a9a96, { k: .7 }), P('rbox', [.3, .2, .28], [.22, .1, .2], 0xa8a8a2, { k: .7 })],
  tree: () => tree(.85, 0x5aa84a),
  bigTree: () => tree(1.35, 0x3e8a48),
  bigRock: () => [P('rbox', [.95, .75, .85], [0, .37, 0], 0x8e8e8a, { k: .7 }), P('rbox', [.5, .4, .45], [.3, .2, .3], 0x9e9e98, { k: .7 }), P('rbox', [.35, .3, .3], [-.32, .15, .3], 0xa8a8a2, { k: .7 })],
  stump: () => [P('cyl', [.5, .34, .5], [0, .17, 0], 0x8a5a34), P('disc', [.44, .03, .44], [0, .35, 0], 0xd8b080), P('disc', [.22, .035, .22], [0, .36, 0], 0xb88a5a),
    P('cone', [.14, .14, .14], [.28, .05, .1], 0x7a4a2a, { r: [0, 0, -1.3] }), P('cone', [.14, .14, .14], [-.26, .05, -.1], 0x7a4a2a, { r: [0, 0, 1.3] })],
};
// ผัก 3 ระยะ: 0 = ต้นอ่อน · 1 = กำลังโต · 2 = พร้อมเก็บ
const rows = f => [-.25, .25].flatMap(x => [-.25, .25].flatMap(z => f(x, z)));
export const CROP_PARTS = {
  sprout: () => rows((x, z) => [P('cone', [.08, .14, .08], [x, .19, z], 0x8ad860)]),
  grow: c => rows((x, z) => c === 'wheat' ? [P('cyl', [.03, .3, .03], [x, .27, z], 0x8ab84a)] : [P('cone', [.16, .24, .16], [x, .24, z], c === 'cabbage' ? 0x8acc6a : 0x5aa84a)]),
  carrot: () => rows((x, z) => [P('cone', [.18, .26, .18], [x, .3, z], 0x4a9a3a), P('cone', [.12, .14, .12], [x, .17, z], 0xe87a2a, { r: [Math.PI, 0, 0] })]),
  wheat: () => rows((x, z) => [-.05, .05].flatMap(d => [P('cyl', [.025, .42, .025], [x + d, .33, z], 0xd8b84a), P('drop', [.07, .14, .07], [x + d, .58, z], 0xe8c860)])),
  cabbage: () => rows((x, z) => [P('sphere', [.26, .22, .26], [x, .24, z], 0x8acc6a), P('sphere', [.16, .14, .16], [x, .3, z], 0xb8e890)]),
  pumpkin: () => [P('sphere', [.56, .4, .52], [0, .3, 0], 0xf08a2a, { k: .85 }), P('cyl', [.06, .12, .06], [0, .55, 0], 0x6a8a3a), P('sphere', [.2, .04, .14], [.12, .52, .06], 0x5aa84a)],
};
Object.assign(CROP_PARTS, NEW_CROP_PARTS);
/* 🟫 แปลงผักชุด 3×3 = 9 แปลง (ผู้ออกแบบ 7 ธ.ค.) · ดินแปลงย่อย 9 แปลง + ขอบไม้ซุง + เสามุม · ผักวาง 9 ชุดรวมเป็นก้อนเดียว */
const FC = [-1, 0, 1], FE = 1.48, shift = (ps, dx, dz) => ps.map(q => ({ ...q, p: [q.p[0] + dx, q.p[1], q.p[2] + dz] }));
export const FIELD_PARTS = () => [
  P('rbox', [2.96, .08, 2.96], [0, .03, 0], shade(SOIL, .08), { k: .3 }),
  ...FC.flatMap(x => FC.flatMap(z => shift(BUILD_PARTS.plot(), x, z).map(q => ({ ...q, z: [q.z[0] * .96, q.z[1], q.z[2] * .96] })))),
  ...[-FE, FE].flatMap(v => [P('cyl', [.12, 2.9, .12], [v, .1, 0], WOOD, { r: [Math.PI / 2, 0, 0] }), P('cyl', [.12, 2.9, .12], [0, .1, v], WOOD, { r: [0, 0, Math.PI / 2] })]),
  ...[[-FE, -FE], [FE, -FE], [-FE, FE], [FE, FE]].map(([x, z]) => P('cyl', [.17, .34, .17], [x, .17, z], WOOD2)),
];
BUILD_PARTS.field = FIELD_PARTS;
export const fieldCrop = (c, st, n = 9) => FC.flatMap(x => FC.map(z => [x, z])).slice(9 - n).flatMap(([x, z]) => (shift(st === 0 ? CROP_PARTS.sprout() : st === 1 ? CROP_PARTS.grow(c) : CROP_PARTS[c](), x, z)));
// ของปลดล็อก Lv 12–20 (ผู้ออกแบบ 4 ธ.ค. · ดูภาพ tools/art/late.html): ผัก 3 · ของแต่ง 5
export const LATE_CROP_PARTS = {
  corn: () => rows((x, z) => [P('cyl', [.04, .5, .04], [x, .35, z], 0x6aa840), P('drop', [.1, .5, .06], [x + .07, .4, z], 0x5a9a3a, { r: [0, 0, -.6] }), P('drop', [.1, .45, .06], [x - .07, .36, z], 0x6ab84a, { r: [0, 0, .6] }),
    P('rbox', [.1, .22, .1], [x + .05, .5, z + .04], 0xf6d04a, { k: .8 }), P('cone', [.11, .12, .11], [x + .05, .38, z + .04], 0x8ac05a, { r: [Math.PI, 0, 0] })]),
  melon: () => [[-.22, -.2, 1], [.24, .18, .85]].flatMap(([x, z, k]) => [P('sphere', [.44 * k, .34 * k, .38 * k], [x, .2 * k + .06, z], 0x5ab84a, { k: .9 }),
    ...[-.12, 0, .12].map(d => P('sphere', [.05 * k, .35 * k, .39 * k], [x + d * k, .2 * k + .06, z], 0x2a6a2a)), P('drop', [.14, .2, .06], [x + .1, .38, z - .12], 0x5aa84a, { r: [0, 0, -1.2] })]),
  sunflower: () => rows((x, z) => [P('cyl', [.04, .6, .04], [x, .42, z], 0x5a9a3a), P('drop', [.12, .2, .05], [x + .08, .38, z], 0x5aa84a, { r: [0, 0, -1] }),
    ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return P('drop', [.07, .12, .03], [x + Math.cos(a) * .1, .78 + Math.sin(a) * .1, z + .03], 0xffcc2a, { r: [0, 0, a - 1.571] }) }), P('cyl', [.12, .04, .12], [x, .78, z + .05], 0x7a4a2a, { r: [1.571, 0, 0] })]),
};
export const LATE_PARTS = {
  swing: () => [...pair([P('cyl', [.08, 1.26, .08], [.62, .6, .18], WOOD, { r: [-.29, 0, 0] }), P('cyl', [.08, 1.26, .08], [.62, .6, -.18], WOOD, { r: [.29, 0, 0] }), P('box', [.08, .06, .5], [.62, .5, 0], WOOD2)]),
    P('cyl', [.09, 1.44, .09], [0, 1.2, 0], 0x8a5a34, { r: [0, 0, 1.571] }), ...pair([P('cyl', [.025, .74, .025], [.24, .8, 0], ROPE)]), P('box', [.6, .06, .26], [0, .42, 0], PLANK), P('disc', [.7, .02, .4], [0, .01, 0], 0xb89a6a)],
  greenhouse: () => [P('box', [1.8, .14, 1.8], [0, .07, 0], 0xc8c0b0), P('box', [1.7, .8, 1.4], [0, .54, -.15], 0xb8e4f0), P('box', [1.7, .3, .06], [0, .29, .82], 0xb8e4f0), P('tri', [1.7, .6, 1.74], [0, 1.24, 0], 0xa8dcec),
    ...[-.85, 0, .85].flatMap(x => [P('box', [.06, .82, 1.74], [x, .54, 0], 0xf4f4ee)]), P('box', [1.74, .06, 1.74], [0, .95, 0], 0xf4f4ee), ...[-.5, 0, .5].flatMap((x, i) => [P('box', [.36, .16, .3], [x, .52, .6], 0x8a5a34), P('sphere', [.3, .26, .26], [x, .7, .6], [0x5aa84a, 0xff8ab0, 0xffd04a][i])])],
  clock: () => [P('box', [1.2, .2, 1.2], [0, .1, 0], 0xa8a8a0), P('box', [.9, 1.8, .9], [0, 1.1, 0], BRICK), P('box', [1, .12, 1], [0, 2.04, 0], 0xf4ecd8), P('pyr', [.82, .7, .82], [0, 2.45, 0], 0x5a7ad8),
    P('disc', [.6, .05, .6], [0, 1.6, .46], 0xfff6e0, { r: [1.571, 0, 0] }), P('box', [.04, .22, .03], [0, 1.68, .49], 0x3a3020), P('box', [.16, .04, .03], [.07, 1.6, .49], 0x3a3020), P('box', [.34, .54, .04], [0, .48, .46], 0x8a5a34),
    P('sphere', [.12, .12, .12], [0, 2.86, 0], 0xf6c43a)],
  fountain: () => [P('cyl', [1.9, .3, 1.9], [0, .15, 0], 0xc8c4b8), P('disc', [1.66, .04, 1.66], [0, .3, 0], 0x6ac0e0), P('cyl', [.3, .7, .3], [0, .6, 0], 0xd8d4c8), P('cyl', [.9, .12, .9], [0, .96, 0], 0xc8c4b8),
    P('disc', [.76, .03, .76], [0, 1.03, 0], 0x7ad0f0), P('cyl', [.12, .4, .12], [0, 1.2, 0], 0xd8d4c8), P('drop', [.2, .3, .2], [0, 1.5, 0], 0xa8e8ff),
    ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283; return P('drop', [.08, .16, .08], [Math.cos(a) * .5, .9, Math.sin(a) * .5], 0xa8e8ff, { r: [Math.sin(a) * .6, 0, -Math.cos(a) * .6] }) })],
  goldStatue: () => [P('box', [.8, .25, .8], [0, .12, 0], 0x9a9a96), P('box', [.6, .2, .6], [0, .34, 0], 0xa8a8a2), P('rbox', [.44, .4, .36], [0, .64, 0], 0xf6c43a, { k: .6 }), P('sphere', [.38, .34, .36], [0, 1.0, 0], 0xf6c43a),
    ...pair([P('cone', [.12, .2, .1], [.13, 1.2, 0], 0xf6c43a, { r: [0, 0, -.35] })]), ...pair([P('sphere', [.05, .05, .03], [.08, 1.02, .17], 0x5a3000)]), P('sphere', [.12, .08, .08], [0, .94, .17], 0xffd870),
    ...pair([P('pyr', [.08, .1, .04], [.2, 1.34, .02], 0xfff0a0)]), P('pyr', [.08, .14, .04], [0, 1.37, .02], 0xfff0a0)],
};
Object.assign(CROP_PARTS, LATE_CROP_PARTS, LATE2_CROP_PARTS); Object.assign(BUILD_PARTS, LATE_PARTS, LATE2_PARTS);
// ต้นไม้ตัดได้ 3 ระยะ: 0 ต้นกล้า · 1 ต้นอ่อน · 2 โตเต็มที่ (ตัดได้)
export const WOODTREE_PARTS = [
  () => [P('disc', [.5, .06, .5], [0, .03, 0], 0x7a5232), P('cyl', [.04, .2, .04], [0, .12, 0], 0x6a8a3a), P('sphere', [.2, .06, .12], [.06, .22, 0], 0x6ac84a, { r: [0, 0, .4] }), P('sphere', [.2, .06, .12], [-.06, .22, 0], 0x5ab83a, { r: [0, 0, -.4] })],
  () => [P('disc', [.5, .06, .5], [0, .03, 0], 0x7a5232), ...tree(.5, 0x6ab84a)],
  () => [P('disc', [.5, .06, .5], [0, .03, 0], 0x7a5232), ...tree(.95, 0x4e9a42)],
];
// จุดทรัพยากรในผจญภัย: [พร้อมเก็บ, เก็บแล้ว (รอเกิดใหม่)]
export const NODE_PARTS = {
  tree: [() => tree(.95, 0x4e9a42), () => [P('cyl', [.36, .26, .36], [0, .13, 0], 0x8a5a34), P('disc', [.32, .03, .32], [0, .27, 0], 0xd8b080)]],
  rock: [() => [P('rbox', [.7, .5, .6], [0, .25, 0], 0x9a9a96, { k: .7 }), P('pyr', [.14, .2, .14], [.12, .5, .05], 0xb8a8e8), P('rbox', [.3, .22, .26], [.28, .11, .22], 0xa8a8a2, { k: .7 })], () => [P('rbox', [.3, .14, .26], [0, .07, 0], 0x9a9a96, { k: .7 })]],
  bush: [() => [P('sphere', [.7, .5, .66], [0, .28, 0], 0x3e8a3a), ...[[.22, .4, .2], [-.2, .45, .15], [.05, .55, -.1], [-.1, .32, .28], [.25, .3, -.15]].map(([x, y, z]) => P('sphere', [.1, .1, .1], [x, y, z], 0x5a5ad8))], () => [P('sphere', [.6, .36, .56], [0, .2, 0], 0x5a7a3a)]],
  grass: [() => [-.18, 0, .18].flatMap((x, i) => [P('cone', [.16, .5, .16], [x, .25, (i - 1) * .1], 0x6ab84a, { r: [0, 0, x] }), P('cone', [.12, .38, .12], [x + .08, .19, (i - 1) * .1 + .12], 0x7ac85a)]), () => [P('cone', [.2, .12, .2], [0, .06, 0], 0x8a9a5a)]],
};
// อาณาจักร 2 บึงริมน้ำ: กองดินเหนียว · กอกก (พร้อมเก็บ / เก็บแล้ว) · แอ่งน้ำ
Object.assign(NODE_PARTS, {
  clay: [() => [P('rbox', [.8, .34, .7], [0, .17, 0], 0xb8805a, { k: .7 }), P('rbox', [.44, .26, .4], [.12, .4, -.05], 0xc8906a, { k: .7 }), P('sphere', [.16, .1, .14], [-.25, .3, .2], 0xd8a07a)], () => [P('disc', [.6, .06, .5], [0, .03, 0], 0x9a6a4a)]],
  reed: [() => [-.2, -.07, .07, .2, 0].flatMap((x, i) => [P('cyl', [.05, .9, .05], [x, .45, (i % 2) * .12 - .06], 0x7ab04a, { r: [0, 0, x * .5] }), ...(i % 2 ? [] : [P('cyl', [.09, .22, .09], [x * 1.2, .86, (i % 2) * .12 - .06], 0x8a5a34)])]), () => [-.1, .1].map(x => P('cyl', [.05, .14, .05], [x, .07, 0], 0x8a9a5a))],
});
Object.assign(NODE_PARTS, K3_NODE, K4_NODE); /* อาณาจักร 3 ป่าลึก: ไม้เนื้อแข็ง · เห็ดป่า */
export const SWAMP_PARTS = { puddle: () => [P('disc', [1.4, .03, 1], [0, .015, 0], 0x6ac0e0), P('disc', [.3, .035, .24], [.3, .03, .1], 0x5ab84a)], lily: () => [P('disc', [.9, .03, .8], [0, .015, 0], 0x6ac0e0), P('disc', [.3, .035, .26], [-.1, .03, 0], 0x5ab84a), P('cone', [.12, .12, .12], [-.1, .1, 0], 0xf8a0c0)] };
export const EDGE_PARTS = { edgeTree: s => tree(s, 0x3e8a48), bigTree: () => tree(1.35, 0x3e8a48), bigRock: () => DEBRIS_PARTS.bigRock() };
// ไข่ (สีตามธาตุ) · ready = ร้าวพร้อมฟัก
const EGG_COL = { leaf: [0xbfe8a0, 0x6ab84a], fire: [0xffd0a0, 0xf08a3a], water: [0xc8ecff, 0x4ab0e6], earth: [0xe0d6c4, 0x9a7ad8], wind: [0xf4f6ff, 0x9ad0ff], bolt: [0xfff2b0, 0xffc830] };
export function eggParts(el, ready = false) {
  const [a, b] = EGG_COL[el] || EGG_COL.leaf;
  return [P('drop', [.36, .46, .36], [0, .23, 0], a), P('sphere', [.12, .07, .06], [.11, .26, .14], b), P('sphere', [.09, .05, .05], [-.12, .18, .13], b), P('sphere', [.08, .05, .05], [-.02, .36, .15], b),
    ...(ready ? [P('box', [.18, .02, .02], [0, .3, .175], 0x5a4a3a, { r: [0, 0, .5] }), P('box', [.14, .02, .02], [.08, .27, .17], 0x5a4a3a, { r: [0, 0, -.6] })] : [])];
}
export const SCENERY = { tree: (s, c) => tree(s, c), post: () => [P('box', [.12, .6, .12], [0, .3, 0], WOOD)], rail: len => [P('box', [len, .07, .06], [0, .42, 0], WOOD2), P('box', [len, .07, .06], [0, .22, 0], WOOD2)] };

// แคชโมเดล: สร้างครั้งเดียวต่อแบบ แล้ว clone (ใช้รูปทรงร่วมกัน)
const CACHE = new Map();
export function make(T, k, fn, opt) { if (!CACHE.has(k)) CACHE.set(k, model(T, fn(), opt)); return CACHE.get(k).clone() }
export { model };
// 🍳 โต๊ะครัว + 🐾 คอกแบบใหม่ (ผู้ออกแบบ 6 ธ.ค.) · คอกตามขั้น/ประตูวาดใน farm/view (penParts)
Object.assign(BUILD_PARTS, { cardbench: () => cardBench(1, 1), granary: () => giantPot(0), /* v0.54 🍲 หม้อยักษ์ */ shed: SHED_PARTS, cold: COLD_PARTS, mill: MILL_PARTS, soilworks: SOIL_PARTS, furnace: () => furnace(1), jewelbench: () => jewelBench(1), gembench: () => gemBench(1), gemLamp: DECO_GEM.gq, gemFount: DECO_GEM.ga, rubyCat: DECO_GEM.gr, dragonGate: DECO_GEM.gd, pen: () => penParts(0, false) });
/* 🌿 v0.70 ที่ทำงานสภาพรก (ยังไม่ถาง): โมเดลหม่น + เถาวัลย์ + ป้าย (🔒 / พร้อมถาง) · แบบ C (ผู้ออกแบบ 10 ธ.ค.) */
const WILD_BASE = { furnace: () => furnace(0), jewelbench: () => jewelBench(0), gembench: () => gemBench(0), cardbench: () => cardBench(1, 0) };
const WILD_SEED = { soilworks: 10, field: 2, mill: 3, cardbench: 5, granary: 4, shed: 6, furnace: 7, gembench: 8, jewelbench: 9 };
export function wildParts(k, ready) { const f = WILD_BASE[k] || BUILD_PARTS[k], base = typeof f === 'function' ? f() : f; return [...dull(base, .4), ...overgrow(base, WILD_SEED[k] || 3, 'a'), ...lockSign(base, ready)] }
export { penParts };
