// KEALEE FARM · ⚔️ v0.60 ตรรกะต่อสู้เรียลไทม์ (ไม่มีภาพ · ทดสอบ/จำลองใน node ได้) · ผู้ออกแบบ 8 ธ.ค.
// พาน้องไป 3 ตัว · ลงสนามข้างละตัว · ทั้งสองฝั่งตีเองตามช่วงเวลา (u.gap วิ) · ตีปกติ +1 แถบ (สูงสุด GAUGE) · ครบ need = ใช้สกิลได้ → นับใหม่
// 🛡️ โล่ (ฝั่งเรา): ตีครบ SHIELD_NEED → กด → กันสกิลศัตรูครั้งถัดไป 100% → นับใหม่ · เปลี่ยนตัวได้ตลอด (SWAP_CD วิ) · ล้ม = ตัวถัดไปออกเอง
// เลือดเต็มทุกครั้งที่เริ่มสู้ (ไม่มีเลือดค้าง) · หมดเวลา B.lim = แพ้ (capped)
// B = { units, ai, fi, t, lim, sh, shOn, swapCd, auto, over: null|'win'|'lose'|'flee', capped }
import { SPECIES, tierMul, starsOf } from '../data/pets.js';
import { petBonus } from '../data/gem.js';
import { PET_STATS, RAR_MUL, statAt, FOES, GUARD_MUL, FOE_MUL, elemMul, HP_MUL, GAUGE, HIT_POW, SHIELD_NEED, SWAP_CD, gapOf, petSkills, foeSkills } from '../data/battle.js';

export function petUnit(p, i) {
  const sp = SPECIES[p.sp], st = statAt(PET_STATS[p.sp], p.lv, (RAR_MUL[p.rar || sp.rar] || 1) * tierMul(starsOf(p))), jb = petBonus(p); for (const k of ['hp', 'atk', 'def', 'spd']) if (jb[k]) st[k] = k === 'hp' ? Math.round(st.hp * (1 + jb.hp)) : st[k] * (1 + jb[k]) /* 💎 เครื่องประดับ */;
  return { id: 'a' + i, side: 'a', pet: p.id, sp: p.sp, name: sp.name, ic: sp.ic, el: sp.el, lv: p.lv, hp: Math.round(st.hp * HP_MUL), max: Math.round(st.hp * HP_MUL), atk: st.atk, def: st.def, spd: st.spd, gap: gapOf(PET_STATS[p.sp].spd * (1 + (jb.spd || 0))), skills: petSkills(p.sp), g: 0, t: 0 };
}
// ⚡ พลังรวม (ผู้ออกแบบ 6 ธ.ค.): ตัวเลขเดียวไว้เทียบความเก่ง · แสดงผลเท่านั้น
export const power = u => Math.round(u.max / 2 + u.atk * 3 + u.def * 3 + u.spd * 2);
export const petPower = p => power(petUnit(p, 0));
export function foeUnit(k, lv, i, { guardian = false, wild = null, gm = guardian ? GUARD_MUL : null, tier = 0 } = {}) {
  const F = wild != null ? { name: SPECIES[wild].name, ic: SPECIES[wild].ic, el: SPECIES[wild].el, st: { ...PET_STATS[wild], hp: PET_STATS[wild].hp * .9 } } : FOES[k];
  const tm = tierMul(tier), st = statAt(F.st, lv, (gm ? gm.pow : 1) * tm), hp = Math.round(st.hp * FOE_MUL.hp * (gm ? gm.hp / gm.pow : 1) * HP_MUL); /* tier = ขั้นพลังของเกาะ · gm = ตัวคูณ (ตัวคุม/ด่าน) */ st.atk *= FOE_MUL.atk;
  const big = guardian || !!F.boss;
  return { id: 'f' + i, side: 'f', k, wild, name: F.name, ic: F.ic, el: F.el, lv, tier, hp, max: hp, atk: st.atk, def: st.def, spd: st.spd, gap: gapOf(F.st.spd), skills: foeSkills(F.el, big), g: 0, t: 0, big, boss: !!F.boss };
}
const side = (B, s) => B.units.filter(u => u.side === s);
const alive = (B, s) => side(B, s).filter(u => u.hp > 0);
export const unit = (B, id) => B.units.find(u => u.id === id);
export const active = (B, s) => side(B, s)[s === 'a' ? B.ai : B.fi];
const foeOf = (B, u) => active(B, u.side === 'a' ? 'f' : 'a');
/* เริ่มตีครั้งแรกเร็วหน่อย (ครึ่งช่วง) */
const enterT = u => { u.t = u.gap * .5 };
export function create(allies, foes, { lim = 0, auto = false } = {}) {
  const B = { units: [...allies, ...foes], ai: 0, fi: 0, t: 0, lim, sh: 0, shOn: false, swapCd: 0, auto, over: null, capped: false };
  B.ai = bestPick(B); for (const u of B.units) enterT(u); return B;
}
/* ตัวที่ควรออก: ชนะทางศัตรูในสนามก่อน แล้วเลือดมาก */
export function bestPick(B) { const f = active(B, 'f'); return side(B, 'a').map((u, i) => ({ u, i })).filter(q => q.u.hp > 0).sort((x, y) => elemMul(y.u.el, f.el) - elemMul(x.u.el, f.el) || y.u.hp - x.u.hp)[0]?.i ?? 0 }
// 💎 เล่นต่อ: ฟื้นทีมเต็ม · ศัตรูคงเลือดเดิม · เวลาเริ่มใหม่
export function revive(B) { for (const u of side(B, 'a')) { u.hp = u.max; u.g = 0; enterT(u) } B.over = null; B.capped = false; B.t = 0; B.sh = 0; B.shOn = false; B.ai = bestPick(B); return B }
export const ready = (u, i) => { const k = u && u.skills[i]; return !!k && u.hp > 0 && u.g >= k.need };
export const shieldReady = B => !B.shOn && B.sh >= SHIELD_NEED;
export function damage(a, d, pow, rnd = Math.random) { const mul = elemMul(a.el, d.el); return { dmg: Math.max(1, Math.round(pow * a.atk / d.def * .35 * mul * (.9 + rnd() * .2))), mul } }
function hit(B, u, sk, ev, rnd) {
  const o = foeOf(B, u); if (!o || o.hp <= 0) return;
  if (sk && u.side === 'f' && B.shOn) { B.shOn = false; B.sh = 0; ev.push({ t: 'block', a: u.id, d: o.id, sk }); return } /* 🛡️ กันสกิลได้ 100% */
  const r = damage(u, o, sk ? sk.pow : HIT_POW, rnd); o.hp = Math.max(0, o.hp - r.dmg);
  ev.push({ t: 'hit', a: u.id, sk: sk || null, hits: [{ d: o.id, ...r, ko: o.hp <= 0 }] });
  if (o.hp <= 0) down(B, o, ev);
}
function down(B, o, ev) {
  if (o.side === 'f') { const nx = side(B, 'f').findIndex(q => q.hp > 0); if (nx < 0) { B.over = 'win'; return } B.fi = nx; const n = side(B, 'f')[nx]; enterT(n); ev.push({ t: 'enter', side: 'f', id: n.id }); return }
  if (!alive(B, 'a').length) { B.over = 'lose'; return }
  B.ai = bestPick(B); const n = active(B, 'a'); enterT(n); ev.push({ t: 'enter', side: 'a', id: n.id, ko: 1 });
}
// ใช้สกิล i ของน้องในสนาม (กดปุ่ม / ออโต้) · คืนเหตุการณ์
export function useSkill(B, i, rnd = Math.random) { const u = active(B, 'a'), ev = []; if (B.over || !ready(u, i)) return ev; const sk = u.skills[i]; u.g = 0; hit(B, u, sk, ev, rnd); return ev }
export function useShield(B) { if (B.over || !shieldReady(B)) return []; B.shOn = true; return [{ t: 'shield', id: active(B, 'a').id }] }
export function swap(B, to) { const n = side(B, 'a')[to]; if (B.over || B.swapCd > 0 || !n || n.hp <= 0 || to === B.ai) return []; const o = active(B, 'a'); B.ai = to; B.swapCd = SWAP_CD; enterT(n); return [{ t: 'leave', side: 'a', id: o.id }, { t: 'enter', side: 'a', id: n.id }] }
export const flee = B => { if (!B.over) B.over = 'flee'; return [{ t: 'flee', a: active(B, 'a').id, ok: true }] };
// ออโต้ (ฝั่งเรา): ใช้สกิลทันทีที่พร้อม (ท่าแรงกว่าก่อน) · เปิดโล่เมื่อศัตรูใกล้ใช้สกิล
function autoA(B, ev, rnd) {
  const u = active(B, 'a'), f = active(B, 'f'); if (!u || !f) return;
  if (shieldReady(B) && f.g >= f.skills[0].need - 1) ev.push(...useShield(B));
  for (let i = u.skills.length - 1; i >= 0; i--) if (ready(u, i)) { ev.push(...useSkill(B, i, rnd)); break }
}
// เดินเวลา dt วิ · คืนเหตุการณ์ให้ภาพเล่นตาม
export function tick(B, dt, rnd = Math.random) {
  const ev = []; if (B.over) return ev; B.t += dt; B.swapCd = Math.max(0, B.swapCd - dt);
  if (B.lim && B.t >= B.lim) { B.over = 'lose'; B.capped = true; return ev }
  for (const s of ['a', 'f']) {
    if (B.over) break; const u = active(B, s); if (!u || u.hp <= 0) continue; u.t -= dt; if (u.t > 0) continue; u.t += u.gap;
    if (s === 'f' && ready(u, 0)) { u.g = 0; hit(B, u, u.skills[0], ev, rnd); continue } /* ศัตรูใช้สกิลเองเมื่อครบ */
    u.g = Math.min(GAUGE, u.g + 1); if (s === 'a' && !B.shOn) B.sh = Math.min(SHIELD_NEED, B.sh + 1); hit(B, u, null, ev, rnd);
  }
  if (B.auto && !B.over) autoA(B, ev, rnd);
  return ev;
}
// จำลองจนจบ (ตัวจำลอง/เทสต์) · step วิ
export function simulate(B, step = .1, rnd = Math.random) { let n = 0; while (!B.over && n++ < 1e5) tick(B, step, rnd); return B }
export { alive, side };
