// KEALEE FARM · 🃏 การ์ดจับน้อง 3 ขั้น (ผู้ออกแบบ 7 ธ.ค. · แทนกรง · ภาพตัวอย่าง tools/art/cards.html)
// การ์ดเปล่าตั้งเอียง: กรอบตามขั้น (ธรรมดา = ไม้ครีม · เงิน · ทอง) · หน้าการ์ดมีตราอุ้งเท้า · ขั้นสูงมีอัญมณีมุม
import { part as P } from './kit.js';
export const CARD_TIER = {
  1: { fr: 0x9a6a3a, fr2: 0xc89a5a, face: 0xfff4dc, paw: 0x8ac860, gem: 0 },
  2: { fr: 0x9aa4b4, fr2: 0xdce4ee, face: 0xeef4ff, paw: 0x4a8ad8, gem: 0x7ab8ff },
  3: { fr: 0xd89a10, fr2: 0xffd84a, face: 0xfff8d8, paw: 0xe04a6a, gem: 0xe02a4a },
};
const one = (t, dx = 0, dz = 0, ry = 0) => { const T = CARD_TIER[t], z = .06, f = .035;
  const q = [P('rbox', [.62, .86, z], [0, .5, 0], T.fr, { k: .2 }), P('rbox', [.52, .76, z], [0, .5, f], T.fr2, { k: .2 }), P('box', [.44, .66, .01], [0, .5, f + .03], T.face),
    /* ตราอุ้งเท้า */ P('sphere', [.2, .17, .02], [0, .43, f + .04], T.paw), ...[[-.11, .56], [-.04, .62], [.04, .62], [.11, .56]].map(([x, y]) => P('sphere', [.08, .09, .02], [x, y, f + .04], T.paw)),
    /* แถบชื่อ */ P('box', [.34, .05, .01], [0, .24, f + .04], T.fr2), P('box', [.22, .03, .01], [0, .78, f + .04], T.fr2),
    ...(T.gem ? [P('sphere', [.07, .07, .04], [-.23, .85, f + .02], T.gem), P('sphere', [.07, .07, .04], [.23, .85, f + .02], T.gem)] : [])];
  return q.map(o => { const [x, y, zz] = o.p, c = Math.cos(ry), s = Math.sin(ry); return { ...o, p: [x * c + zz * s + dx, y, -x * s + zz * c + dz], r: [o.r[0] - .12, o.r[1] + ry, o.r[2]] } }) };
/* ไอคอน = การ์ด 2 ใบซ้อน (ใบหลังเอียง) */
export const blankCard = t => [...one(t, -.14, -.12, .35).map(o => ({ ...o, r: [o.r[0], o.r[1], o.r[2] + .18] })), ...one(t, .06, .04, -.1)];
export const ICONS_CARD = [['card1', '🃏', 'การ์ดธรรมดา', () => blankCard(1)], ['card2', '🎴', 'การ์ดเงิน', () => blankCard(2)], ['card3', '🎫', 'การ์ดทอง', () => blankCard(3)]];
