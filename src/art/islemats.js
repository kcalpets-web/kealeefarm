// KEALEE FARM · 🧺 v0.77.1 ของเก็บบนเกาะ (ผู้ออกแบบ 10 ธ.ค.: ซ่อมหมู่บ้านด้วยของที่หาในเกาะแทนเงิน)
// เกาะละ 3 ชนิด · NODE[k] = จุดเก็บบนแผนที่ (สูง ~0.8 หน่วย) · ICON[k] = ไอคอนของ · ดูภาพ tools/art/islemats.html
import { part as P } from './kit.js';
const DIRT = 0x8a6a44, ROCK = 0x8a8478, ROCK2 = 0x6e6a60, LEAF = 0x5aa83a, LEAF2 = 0x3e8a2e;
const rnd = (i, a) => Math.sin(i * 12.9898 + a * 78.233) * .5 + .5;
/* ฐานดินเล็ก ๆ ใต้จุดเก็บ */
const base = (c = DIRT, r = .55) => [P('disc', [r * 2, .06, r * 1.8], [0, .03, 0], c)];

/* ---------- เกาะ 1 ทุ่งต้นกล้า ---------- */
const STRAW = 0xe8c050, STRAW2 = 0xc89a30, TIE = 0xa8402a;
const strawBundle = (x, z, s = 1, ry = 0) => [...Array.from({ length: 9 }, (_, i) => { const a = i * .698 + ry, t = .22; return P('cyl', [.05 * s, .62 * s, .05 * s], [x + Math.cos(a) * .07 * s, .31 * s, z + Math.sin(a) * .07 * s], i % 2 ? STRAW : STRAW2, { r: [Math.sin(a) * t, 0, -Math.cos(a) * t] }) }),
  ...Array.from({ length: 7 }, (_, i) => P('sphere', [.07 * s, .1 * s, .07 * s], [x + Math.cos(i * .9) * .13 * s, .64 * s, z + Math.sin(i * .9) * .13 * s], 0xf4d870)), P('cyl', [.2 * s, .07 * s, .2 * s], [x, .3 * s, z], TIE)];
const clover = (x, z, s = 1, c = 0x4ab040) => [0, 1, 2, 3].map(i => P('sphere', [.2 * s, .06 * s, .2 * s], [x + Math.cos(i * 1.571) * .11 * s, .3 * s, z + Math.sin(i * 1.571) * .11 * s], c)).concat([P('cyl', [.03 * s, .3 * s, .03 * s], [x, .15 * s, z], LEAF2), P('sphere', [.06 * s, .05 * s, .06 * s], [x, .33 * s, z], 0xf0e070)]);
const tulip = (x, z, s = 1, c = 0xe85a7a) => [P('cyl', [.04 * s, .5 * s, .04 * s], [x, .25 * s, z], LEAF2), P('drop', [.12 * s, .26 * s, .06 * s], [x + .08 * s, .16 * s, z], LEAF, { r: [0, 0, -.5] }),
  P('sphere', [.22 * s, .26 * s, .22 * s], [x, .58 * s, z], c), ...[0, 1, 2].map(i => P('cone', [.1 * s, .14 * s, .1 * s], [x + Math.cos(i * 2.09) * .07 * s, .73 * s, z + Math.sin(i * 2.09) * .07 * s], c))];

/* ---------- เกาะ 2 บึงบัว ---------- */
const PEARL = 0xf4eef8, SHELL = 0xe8b0c0, SHELL2 = 0xd08aa0, CATT = 0x7a4a2a, REED = 0x8aa84a, WATER = 0x5aa8c8;
const shell = (x, z, s = 1, ry = 0) => [P('dome', [.5 * s, .18 * s, .42 * s], [x, .02 * s, z], SHELL, { r: [0, ry, 0] }), ...[-1, 0, 1].map(i => P('box', [.03 * s, .19 * s, .4 * s], [x + i * .12 * s, .03 * s, z], SHELL2, { r: [0, ry, 0] })),
  P('dome', [.5 * s, .14 * s, .42 * s], [x, .2 * s, z - .1 * s], SHELL, { r: [-.9, ry, 0] }), P('sphere', [.14 * s, .14 * s, .14 * s], [x, .16 * s, z + .04 * s], PEARL)];
const cattail = (x, z, s = 1, lean = 0) => [P('cyl', [.03 * s, .9 * s, .03 * s], [x, .45 * s, z], REED, { r: [0, 0, lean] }), P('cyl', [.1 * s, .26 * s, .1 * s], [x - Math.sin(lean) * .7 * s, .78 * s, z], CATT, { r: [0, 0, lean] }),
  P('drop', [.12 * s, .4 * s, .04 * s], [x + .06 * s, .2 * s, z + .04], REED, { r: [0, .5, -.3] })];
const petal = (x, z, s = 1, c = 0xf4a0c8) => [0, 1, 2, 3, 4].map(i => P('drop', [.16 * s, .34 * s, .08 * s], [x + Math.cos(i * 1.257) * .1 * s, .2 * s, z + Math.sin(i * 1.257) * .1 * s], c, { r: [Math.sin(i * 1.257) * .5, 0, -Math.cos(i * 1.257) * .5] }))
  .concat([P('sphere', [.12 * s, .1 * s, .12 * s], [x, .18 * s, z], 0xf8e070)]);

/* ---------- เกาะ 3 ป่าลึก ---------- */
const MOSS = 0x4ad8a0, MOSS2 = 0x2aa878, BARK = 0x6a4428, BARK2 = 0x8a5a34, AMBER = 0xf0a020, AMBER2 = 0xd87810, FEATH = 0x3a8ae8, FEATH2 = 0x50c8e8;
const mossBall = (x, y, z, s = 1) => [P('sphere', [.3 * s, .24 * s, .3 * s], [x, y + .12 * s, z], MOSS), P('sphere', [.16 * s, .14 * s, .16 * s], [x + .1 * s, y + .2 * s, z + .06 * s], MOSS2), P('sphere', [.08 * s, .08 * s, .08 * s], [x - .1 * s, y + .22 * s, z], 0xb8f8d8)];
const amber = (x, y, z, s = 1) => [P('drop', [.24 * s, .34 * s, .2 * s], [x, y, z], AMBER), P('sphere', [.08 * s, .08 * s, .06 * s], [x - .04 * s, y + .06 * s, z + .08 * s], 0xffe080)];
const feather = (x, y, z, s = 1, ry = 0, c = FEATH) => [P('drop', [.16 * s, .6 * s, .04 * s], [x, y + .3 * s, z], c, { r: [0, ry, .25] }), P('drop', [.08 * s, .3 * s, .05 * s], [x + .02 * s, y + .36 * s, z], FEATH2, { r: [0, ry, .25] }),
  P('cyl', [.02 * s, .7 * s, .02 * s], [x - .02 * s, y + .3 * s, z], 0xe8e8e8, { r: [0, ry, .25] })];

/* ---------- เกาะ 4 ภูเขาไฟ ---------- */
const OBS = 0x2a2438, OBS2 = 0x4a3a6a, SULF = 0xf0d830, SULF2 = 0xc8a818, ASH = 0x5a5250, SCALE = 0xd8402a, SCALE2 = 0xf08a3a;
const shard = (x, z, h, c = OBS, ry = 0, t = 0) => [P('pyr', [.16, h, .14], [x, h / 2, z], c, { r: [t, ry, t * .6] })];
const crystal = (x, z, h, c = SULF, t = 0) => [P('hex', [.12, h, .12], [x, h / 2, z], c, { r: [t, 0, t] }), P('cone', [.12, .12, .12], [x + Math.sin(t) * h / 2, h + .04, z], c === SULF ? 0xfff090 : c, { r: [t, 0, t] })];
const scale = (x, y, z, s = 1, ry = 0) => [P('drop', [.3 * s, .36 * s, .07 * s], [x, y, z], SCALE, { r: [-1.2, ry, Math.PI] }), P('drop', [.18 * s, .22 * s, .08 * s], [x, y + .02 * s, z + .02 * s], SCALE2, { r: [-1.2, ry, Math.PI] })];

export const NODE = {
  im_straw: () => [...base(), ...strawBundle(-.18, -.1), ...strawBundle(.22, .02, .85, .4), P('cyl', [.24, .7, .24], [.02, .2, .3], STRAW, { r: [0, .9, Math.PI / 2] }), P('cyl', [.26, .07, .26], [.02, .2, .3], TIE, { r: [0, .9, Math.PI / 2] }), P('box', [.5, .04, .06], [.05, .06, .42], STRAW2, { r: [0, .6, 0] })],
  im_clover: () => [...base(0x7a9a4a), ...[[-.28, -.1], [.1, -.25], [.3, .12], [-.05, .2], [-.3, .3], [.15, .38]].flatMap(([x, z], i) => clover(x, z, .9 + rnd(i, 1) * .3, i === 2 ? 0x6ac850 : 0x4ab040)), ...clover(.02, -.02, 1.35, 0x5acc48)],
  im_bloom: () => [...base(0x7a9a4a), ...tulip(-.2, -.05, 1, 0xe85a7a), ...tulip(.15, -.18, .85, 0xf0b030), ...tulip(.25, .2, .9, 0xb070e0), ...tulip(-.1, .28, .75, 0xf08aa8), P('sphere', [.5, .2, .4], [0, .05, 0], LEAF2)],
  im_shell: () => [...base(0xd8c08a), ...shell(-.12, 0, 1.2), ...shell(.3, .25, .6, .8), P('sphere', [.12, .1, .12], [-.38, .06, .3], ROCK)],
  im_cattail: () => [P('disc', [1.1, .04, 1], [0, .02, 0], WATER), ...cattail(-.15, -.1, 1, .1), ...cattail(.12, -.18, 1.15, -.12), ...cattail(.25, .12, .85, -.2), ...cattail(-.25, .2, .8, .25)],
  im_petal: () => [P('disc', [1.1, .04, 1], [0, .02, 0], WATER), P('disc', [.9, .03, .8], [-.05, .05, .05], 0x4a9a4a), ...petal(-.05, .05, 1.3), ...petal(.3, -.2, .7, 0xf8c0e0)],
  im_moss: () => [...base(0x4a3a2a), P('cyl', [.36, 1.1, .36], [0, .2, 0], BARK, { r: [0, .4, Math.PI / 2] }), P('disc', [.32, .02, .32], [.5, .2, .22], BARK2, { r: [0, .4, Math.PI / 2] }), ...mossBall(-.1, .3, 0, 1.1), ...mossBall(.3, .26, .1, .8), ...mossBall(-.4, .1, .2, .7)],
  im_amber: () => [...base(0x4a3a2a), P('cyl', [.62, .5, .62], [0, .25, 0], BARK), P('disc', [.56, .04, .56], [0, .5, 0], BARK2), P('disc', [.3, .045, .3], [0, .51, 0], 0xb07a44),
    ...amber(.28, .32, .2, 1), ...amber(-.22, .36, .22, .7), ...amber(.05, .58, 0, .8)],
  im_feather: () => [...base(0x4a3a2a), P('ring', [.9, .9, 1.2], [0, .12, 0], BARK2, { r: [Math.PI / 2, 0, 0] }), P('dome', [.6, .12, .6], [0, .06, 0], 0x8a6a3a),
    ...feather(-.05, .1, 0, 1, 0), ...feather(.15, .1, .05, .8, .8, 0x2acc8a), ...feather(-.2, .1, .1, .7, -.6, 0xe85a8a)],
  im_obsid: () => [...base(ASH), P('dome', [.8, .24, .7], [0, .02, 0], ROCK2), ...shard(-.1, -.05, .7), ...shard(.18, .1, .5, OBS2, .5, .25), ...shard(-.25, .2, .42, OBS, -.3, -.3), ...shard(.05, .3, .3, OBS2, 0, .4)],
  im_sulfur: () => [...base(ASH), P('dome', [.8, .2, .7], [0, .02, 0], 0x8a7a50), ...crystal(0, 0, .6), ...crystal(.18, .12, .4, SULF2, -.35), ...crystal(-.2, .1, .44, SULF, .35), ...crystal(.05, -.2, .32, SULF2, .2)],
  im_scale: () => [...base(ASH), P('dome', [.9, .36, .8], [0, .02, 0], ROCK2), ...scale(-.12, .3, -.02, 1, .3), ...scale(.22, .24, .12, .8, -.5), ...scale(.02, .16, .3, .7, .1), P('sphere', [.12, .1, .12], [-.34, .3, .2], 0xf08a3a)],
};
export const ICON = {
  im_straw: () => [...strawBundle(0, 0, 1.6)],
  im_clover: () => clover(0, 0, 2.4, 0x5acc48),
  im_bloom: () => tulip(0, 0, 1.6),
  im_shell: () => shell(0, 0, 1.6),
  im_cattail: () => [...cattail(-.1, 0, 1), ...cattail(.12, .05, .9, -.2)],
  im_petal: () => petal(0, 0, 2),
  im_moss: () => mossBall(0, 0, 0, 2),
  im_amber: () => amber(0, 0, 0, 2),
  im_feather: () => [...feather(-.08, 0, 0, 1.6), ...feather(.12, 0, .05, 1.3, .9, 0x2acc8a)],
  im_obsid: () => [...shard(0, 0, .8), ...shard(.16, .1, .5, OBS2, .5, .3)],
  im_sulfur: () => [...crystal(0, 0, .7), ...crystal(.16, .06, .45, SULF2, -.35), ...crystal(-.16, .06, .5, SULF, .35)],
  im_scale: () => scale(0, 0, 0, 2),
};
