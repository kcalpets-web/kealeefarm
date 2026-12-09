// KEALEE FARM · 🏖️ ตรรกะชายหาด (ไม่มีภาพ · ผู้ออกแบบ 7 ธ.ค.)
// s.beach = { fix: ['pier','hut'], rod: ขั้นเบ็ด, bait: { worm: n }, use: 1 (ใช้เหยื่อ), seen: 1 (เคยเข้า) }
// ซ่อม: canFix/repair · ตกปลา: castSec (เวลารอ) → catchFish (สุ่มปลา + เกรด → 🎒 เป้) · เบ็ด: rodUp · เหยื่อ: buyBait
import { FISH, RODS, BAIT, SPOTS, BFIX, RAR_ORDER, BOOK_GEM } from '../data/beach.js';
import { QUAL, qKey } from '../data/farm.js';
import { canPay, pay, stash, gainXp, give } from '../farm/logic.js';
import * as BC from '../bag/core.js';

export function ensure(s) { if (!s.beach) s.beach = { fix: [], rod: 0, bait: {}, use: 1 }; const b = s.beach; b.fix = b.fix || []; b.bait = b.bait || {}; return b }
const stat = (s, k, n = 1) => { s.stat = s.stat || {}; s.stat[k] = (s.stat[k] || 0) + n };
export const isFixed = (s, id) => ensure(s).fix.includes(id);
export const canFish = s => isFixed(s, 'pier'); /* ซ่อมท่าน้ำ = ได้เบ็ด */
export const fishKeys = () => Object.keys(FISH).flatMap(k => FISH[k].junk ? [qKey(k, 0)] : QUAL.map((_, q) => qKey(k, q)));
export const bagOk = s => BC.fitsAny(s, fishKeys()); /* 🎒 เป้เต็ม = ตกไม่ได้ (เหมือนเหมือง) */
export function canFix(s, id) { const f = BFIX[id]; if (!f) return { ok: false, why: 'ไม่มีจุดนี้' }; if (isFixed(s, id)) return { ok: false, why: 'ซ่อมแล้ว' }; if (f.lv && (s.lv || 1) < f.lv) return { ok: false, why: `ปลดที่ชาวสวน Lv ${f.lv}`, lv: f.lv };
  if (f.need && !isFixed(s, f.need)) return { ok: false, why: `ซ่อม${BFIX[f.need].name}ก่อน` }; if (!canPay(s, f.cost)) return { ok: false, why: 'ของไม่พอ', poor: 1 }; return { ok: true } }
export function repair(s, id) { if (!canFix(s, id).ok) return false; pay(s, BFIX[id].cost); ensure(s).fix.push(id); stat(s, 'bfix'); return true }
/* 🎣 เบ็ด */
export const rod = s => RODS[ensure(s).rod] || RODS[0];
export const rodNext = s => RODS[ensure(s).rod + 1] || null;
export function rodUp(s) { const n = rodNext(s); if (!n || !isFixed(s, 'hut') || !pay(s, n.up)) return false; ensure(s).rod++; stat(s, 'rodUp'); return true }
/* 🪱 เหยื่อ: ซื้อทีละแพ็ก · ใช้อัตโนมัติถ้าเปิด */
export const baitLock = (s, k) => (BAIT[k].rod || 0) > ensure(s).rod ? BAIT[k].rod : 0;
export function buyBait(s, k, packs = 1) { const B = BAIT[k]; if (!B || !isFixed(s, 'hut') || baitLock(s, k) || !pay(s, { coin: B.coin * B.pack * packs })) return false; const b = ensure(s); b.bait[k] = (b.bait[k] || 0) + B.pack * packs; return true }
export const baitSel = s => { const b = ensure(s); return BAIT[b.sel] ? b.sel : 'worm' };
export const baitOn = s => { const b = ensure(s), k = baitSel(s); return b.use && (b.bait[k] || 0) > 0 ? k : null };
export function setBait(s, k) { const b = ensure(s); if (k === null) { b.use = 0; return true } if (!BAIT[k]) return false; b.sel = k; b.use = 1; return true }
export const castSec = s => rod(s).sec * (baitOn(s) ? BAIT[baitOn(s)].sec : 1);
/* สุ่มระดับ: น้ำหนักตามเบ็ด · ปลายท่าดันปลาหายาก · เหยื่อลดของแปลก */
export function odds(s, spot = 'shore') { const R = rod(s), m = (SPOTS[spot] || SPOTS.shore).rare, bt = baitOn(s), B = bt ? BAIT[bt] : {}, w = R.w.map((v, i) => i === 0 ? v : i === 1 ? v * m * (B.rare || 1) : i < 4 ? v * m * (B.epic || 1) : v * (B.junk || 1)), t = w.reduce((a, b) => a + b, 0); return w.map(v => v / t) }
export function rollFish(s, spot = 'shore', rnd = Math.random) {
  const p = odds(s, spot); let u = rnd(), i = 0; for (; i < p.length - 1; i++) { if (u < p[i]) break; u -= p[i] }
  const pool = Object.keys(FISH).filter(k => i === 4 ? FISH[k].junk : FISH[k].rar === RAR_ORDER[i]); const k = pool[Math.floor(rnd() * pool.length) % pool.length];
  if (FISH[k].junk) return { k, q: 0 }; const bt = baitOn(s); let v = rnd() * Math.max(.1, 1 - rod(s).qb - (bt ? BAIT[bt].qb || 0 : 0)), q = 0; for (let j = QUAL.length - 1; j > 0; j--) { if (v < QUAL[j].p) { q = j; break } v -= QUAL[j].p } return { k, q } }
export const bookN = s => Object.keys(ensure(s).book || {}).filter(k => FISH[k] && !FISH[k].junk).length;
/* ได้ปลา: ใช้เหยื่อ 1 · เข้า 🎒 เป้ (เต็ม = เข้ายุ้ง/ขาย · ปกติ bagOk กันไว้ก่อนเหวี่ยง) · EXP ชาวสวน */
export function catchFish(s, spot = 'shore', rnd = Math.random) {
  if (!canFish(s)) return null; const b = ensure(s), bt = baitOn(s); if (bt) b.bait[bt]--;
  const { k, q } = rollFish(s, spot, rnd), key = qKey(k, q), F = FISH[k], st = BC.add(s, key, 1) ? { sold: 0, bag: 1 } : { ...stash(s, { [key]: 1 }), bag: 0 };
  stat(s, 'fish'); if (F.rar && F.rar !== 'B') stat(s, 'fish' + F.rar); if (q) stat(s, 'fq' + q);
  b.book = b.book || {}; b.best = b.best || {}; const fresh = !b.book[k]; b.book[k] = (b.book[k] || 0) + 1; if (q > (b.best[k] || 0)) b.best[k] = q;
  const gem = fresh && F.rar ? BOOK_GEM[F.rar] : 0; if (gem) give(s, { gem });
  return { k, q, key, f: F, sold: st.sold, bag: st.bag, bait: bt, fresh, gem, up: gainXp(s, F.xp) };
}
