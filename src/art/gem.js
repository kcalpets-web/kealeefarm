// KEALEE FARM · 💎 โต๊ะช่างอัญมณี + พลอยเจียระไน + เครื่องประดับน้อง 3 ช่อง + ของแต่งฟาร์ม 4 ชิ้น (เหมืองขั้น 4 · ผู้ออกแบบ 8 ธ.ค. · ภาพตัวอย่าง tools/art/gem.html)
// ทุกฟังก์ชันคืนรายการชิ้นส่วน P(...) แบบ ข. (kit.js)
import { part as P, pair } from './kit.js';
import { METAL } from './smelt.js';

const WOOD = 0x8a5a34, WOOD2 = 0xa8743e, STONE = 0x9a948a, STONE2 = 0x76706a, IRON = 0x4e525a;
/* 💎 พลอย 4 ชนิด (สีเดียวกับแร่ใน src/art/mine.js) */
export const GEMC = { quartz: { c: 0xf0f0f8, c2: 0xc8d8f0 }, amethyst: { c: 0x9a5ae0, c2: 0xc89af8 }, ruby: { c: 0xe02a4a, c2: 0xff7a90 }, dragon: { c: 0xff6a1a, c2: 0xffc04a } };
/* พลอยเจียระไน (ทรงเพชร: ยอดตัด + ก้นแหลม) */
export const cut = (g = 'ruby', k = 1) => { const G = GEMC[g]; return [P('hex', [.34 * k, .1 * k, .34 * k], [0, .42 * k, 0], G.c2), P('cone', [.34 * k, .34 * k, .34 * k], [0, .2 * k, 0], G.c, { r: [Math.PI, 0, 0] }),
  P('hex', [.2 * k, .02 * k, .2 * k], [0, .475 * k, 0], 0xffffff), P('box', [.05 * k, .1 * k, .02 * k], [-.1 * k, .4 * k, .16 * k], 0xffffff)] };
/* เครื่องประดับ: 💍 แหวน (เงิน) · 📿 สร้อย (ทอง) · 🔗 กำไล (มิธริล) · พลอยตามชนิด */
export const JEWEL_METAL = { ring: 'silver', neck: 'gold', brace: 'mithril' };
const lift = (parts, y, x = 0, z = 0) => parts.map(q => ({ ...q, p: [q.p[0] + x, q.p[1] + y, q.p[2] + z] }));
/* พลอยห้อยกลับหัว (สร้อย) */
const drop = (g, k, y) => { const G = GEMC[g]; return [P('hex', [.34 * k, .1 * k, .34 * k], [0, y, 0], G.c2), P('cone', [.34 * k, .34 * k, .34 * k], [0, y - .22 * k, 0], G.c, { r: [Math.PI, 0, 0] }), P('box', [.05 * k, .08 * k, .02 * k], [-.08 * k, y - .08 * k, .14 * k], 0xffffff)] };
export const ring = (g = 'ruby') => { const M = METAL.silver; return [P('ring', [.5, .5, .5], [0, .25, 0], M.c), P('box', [.16, .08, .12], [0, .5, 0], M.c2), ...lift(cut(g, .42), .5)] };
export const neck = (g = 'ruby') => { const M = METAL.gold; return [P('ring', [.7, .8, .22], [0, .72, 0], M.c), ...[-.6, .6, -1.1, 1.1].map(a => P('sphere', [.06, .06, .06], [Math.sin(a) * .28, .72 - Math.cos(a) * .32, .02], M.c2)),
  P('sphere', [.07, .07, .07], [0, .38, .02], M.c2), ...drop(g, .5, .3)] };
export const brace = (g = 'ruby') => { const M = METAL.mithril, G = GEMC[g]; return [P('ring', [1, 1, .9], [0, .45, 0], M.c), P('ring', [1.04, 1.04, .2], [0, .45, 0], M.c2),
  ...[-.55, 0, .55].map(a => P('sphere', [a ? .1 : .14, a ? .1 : .14, .08], [Math.sin(a) * .4, .45 + Math.cos(a) * .4, .1], a ? G.c2 : G.c))] };
export const JEWEL = { ring, neck, brace };
/* 🪨 พลอยดิบ (ใช้ภาพแร่เดิม) → 💎 โต๊ะช่างอัญมณี 2×2: โต๊ะไม้ · หินเจียร (ล้อหมุน + มือหมุน) · แว่นขยายบนก้าน · ถาดพลอย · โคมเล็ก */
export const gemBench = (on = 1) => [
  P('rbox', [1.9, .12, 1.6], [0, .06, 0], STONE2, { k: .3 }),
  P('rbox', [1.6, .1, 1], [0, .74, -.1], WOOD2, { k: .2 }), ...[[-.7, .3], [.7, .3], [-.7, -.5], [.7, -.5]].map(([x, z]) => P('box', [.1, .68, .1], [x, .38, z], WOOD)), P('box', [1.4, .06, .06], [0, .3, .3], WOOD),
  /* หินเจียร */ P('box', [.34, .3, .26], [-.45, .93, -.15], IRON), P('cyl', [.36, .1, .36], [-.45, 1.2, -.15], STONE, { r: [Math.PI / 2, 0, 0] }), P('cyl', [.2, .12, .2], [-.45, 1.2, -.15], STONE2, { r: [Math.PI / 2, 0, 0] }),
  P('box', [.04, .22, .04], [-.45, 1.2, .0], IRON), P('cyl', [.04, .1, .04], [-.45, 1.1, .06], 0xc03a2a, { r: [Math.PI / 2, 0, 0] }), ...(on ? [...[0, 1, 2].map(i => P('sphere', [.04, .04, .04], [-.25 + i * .06, 1.28 + i * .05, -.1], 0xffe07a))] : []),
  /* แว่นขยาย */ P('cyl', [.05, .04, .05], [.5, .81, -.35], IRON), P('box', [.03, .5, .03], [.5, 1.05, -.35], IRON), P('box', [.03, .3, .03], [.38, 1.28, -.3], IRON, { r: [0, 0, 1.1] }), P('ring', [.2, .2, .04], [.26, 1.2, -.24], 0xd0a040, { r: [-.9, 0, 0] }), P('cyl', [.18, .02, .18], [.26, 1.2, -.24], 0xd8f0ff, { r: [.67, 0, 0] }),
  /* ถาดพลอย */ P('rbox', [.6, .06, .36], [.3, .8, .2], 0x5a3a7a, { k: .4 }), ...[['quartz', .1], ['amethyst', .26], ['ruby', .42], ['dragon', .56]].flatMap(([g, x]) => cut(g, .28).map(q => ({ ...q, p: [x + q.p[0], .82 + q.p[1], .22 + q.p[2]] }))),
  /* โคม */ P('cyl', [.05, .5, .05], [.75, 1.04, -.5], IRON), P('sphere', [.14, .14, .14], [.75, 1.36, -.5], on ? 0xfff0a0 : 0xd8d0b0), P('cone', [.2, .14, .2], [.75, 1.48, -.5], IRON),
  /* ป้าย */ P('box', [.5, .26, .04], [0, .5, .52], WOOD2), ...cut('ruby', .3).map(q => ({ ...q, p: [q.p[0], .4 + q.p[1], .56] })),
];
/* 🏛️ ของแต่งฟาร์ม 4 ชิ้น (1×1) */
const cluster = (g, k = 1) => { const G = GEMC[g]; return [[0, 0, .7, 0], [-.16, .02, .45, .35], [.16, -.04, .5, -.3], [.02, .16, .38, -.15]].map(([x, z, h, a]) => P('hex', [.13 * k, h * k, .13 * k], [x * k, h * k / 2, z * k], h > .6 ? G.c2 : G.c, { r: [a * .6, 0, -a] })) };
export const decoQuartz = () => [P('cyl', [.36, .14, .36], [0, .07, 0], STONE2), P('cyl', [.08, .9, .08], [0, .6, 0], IRON), P('cyl', [.3, .06, .3], [0, 1.06, 0], IRON), ...cluster('quartz', .7).map(q => ({ ...q, p: [q.p[0], q.p[1] + 1.08, q.p[2]] }))];
export const decoAmethyst = () => [P('cyl', [.48, .2, .48], [0, .1, 0], STONE), P('cyl', [.4, .06, .4], [0, .21, 0], 0x6ac0e8), P('cyl', [.12, .4, .12], [0, .4, 0], STONE), P('cyl', [.26, .08, .26], [0, .6, 0], STONE2), P('cyl', [.22, .03, .22], [0, .65, 0], 0x8ad0f0),
  ...cluster('amethyst', .55).map(q => ({ ...q, p: [q.p[0], q.p[1] + .64, q.p[2]] })), ...[0, 1, 2, 3].map(i => P('drop', [.05, .1, .05], [Math.cos(i * 1.57) * .24, .42, Math.sin(i * 1.57) * .24], 0x9ad8f8))];
/* รูปปั้นแมวนั่ง · ทับทิมที่ปลอกคอ */
export const decoRuby = () => { const W = 0xe0dad0, W2 = 0xc8c0b4; return [P('box', [.56, .26, .56], [0, .13, 0], STONE), P('box', [.46, .06, .46], [0, .29, 0], STONE2),
  P('sphere', [.34, .42, .3], [0, .54, -.02], W), P('sphere', [.3, .26, .26], [0, .84, .02], W), ...[-1, 1].map(s => P('cone', [.1, .16, .08], [s * .1, 1.0, .02], W, { r: [0, 0, -s * .3] })),
  ...[-1, 1].map(s => P('sphere', [.1, .12, .12], [s * .1, .38, .12], W2)), P('cyl', [.05, .36, .05], [.18, .48, -.16], W2, { r: [.4, 0, -.5] }),
  ...[-1, 1].map(s => P('sphere', [.035, .045, .02], [s * .07, .86, .14], 0x3a3030)), P('cone', [.04, .03, .02], [0, .81, .15], 0xe08a9a, { r: [Math.PI, 0, 0] }),
  P('ring', [.3, .3, .3], [0, .7, .02], 0xc03a2a, { r: [Math.PI / 2, 0, 0] }), ...lift(cut('ruby', .3), .56, 0, .16)] };
export const decoDragon = () => [P('hex', [.5, .12, .5], [0, .06, 0], STONE2), ...[-1, 1].flatMap(s => [P('box', [.1, .9, .1], [s * .32, .55, 0], 0xb03a2a), P('box', [.14, .08, .14], [s * .32, 1.02, 0], 0xf0b020)]),
  P('box', [.9, .08, .2], [0, 1.08, 0], 0xb03a2a), P('tri', [1, .18, .24], [0, 1.2, 0], 0xf0b020), P('cyl', [.16, .26, .16], [0, .25, 0], STONE), P('cyl', [.22, .05, .22], [0, .4, 0], 0xf0b020),
  ...cluster('dragon', .6).map(q => ({ ...q, p: [q.p[0], q.p[1] + .42, q.p[2]] }))];
export const DECO_GEM = { gq: decoQuartz, ga: decoAmethyst, gr: decoRuby, gd: decoDragon };
/* ไอคอน: พลอยเจียระไน 4 · เครื่องประดับ 3 ช่อง (อีโมจิ = แบบทับทิม) · 'j:ช่อง_พลอย' = ภาพตามพลอยจริง (ใช้ในหน้าใส่ของ/โต๊ะช่าง) */
const GN = { quartz: '💮', amethyst: '🟪', ruby: '🟥', dragon: '⚜️' }, JN = { ring: '💍', neck: '📿', brace: '🔗' };
export const ICONS_GEM = [...Object.entries(GN).map(([g, e]) => ['cg_' + g, e, '', () => cut(g)]), ...Object.entries(JN).map(([j, e]) => ['j_' + j, e, '', () => JEWEL[j]('ruby')]),
  ...Object.keys(JN).flatMap(j => Object.keys(GN).map(g => ['j:' + j + '_' + g, 'j:' + j + '_' + g, '', () => JEWEL[j](g)])), ...Object.keys(GN).map(g => ['c:' + g, 'c:' + g, '', () => cut(g)])];
