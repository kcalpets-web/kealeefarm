// KEALEE FARM · 🍲 หม้อยักษ์ (v0.54 · ผู้ออกแบบ 8 ธ.ค. · ไม่มีภาพ): แทนโรงครัว · ไม่ใช้น้อง
// ผู้เล่นเลือกผัก/อาหาร 1 อย่าง → ต้ม 1 ชม. · ระหว่างนั้นน้องที่ทำงานอยู่และหิว (พลังงาน < 20) มากินจนเต็ม (หม้อดึงของจากคลัง) · หมดเวลา/ของหมด = หยุด
// s.pot = { k, st, end, ate (ชิ้นที่กิน), n (ครั้ง) } · s.potLast = ผลรอบล่าสุด
import { FOODS } from '../data/pets.js';
import { CROPS } from '../data/farm.js';
import * as JB from '../job/logic.js';
import { canPay, pay } from '../farm/logic.js';
export const POT = { ms: 3600e3, hungry: 20 };
/* ⬆ v0.63 อัปหม้อ (ร่าง PLAN-v1 8 ธ.ค.): ขั้นสูง = ต้มนานขึ้น · s.potLv (0 = ขั้น 1) */
export const POT_LVS = [{ h: 1 }, { h: 2, up: { plank: 20, brick: 10, coin: 1000 } }, { h: 4, up: { bar_fe: 10, coin: 4000 } }, { h: 8, up: { bar_ag: 10, coin: 12000 } }];
export const lvOf = s => Math.max(0, Math.min(s.potLv || 0, POT_LVS.length - 1));
export const hOf = s => POT_LVS[lvOf(s)].h, msOf = s => hOf(s) * 3600e3;
export const upCost = s => (POT_LVS[lvOf(s) + 1] || {}).up || null;
export const canUp = s => { const c = upCost(s); return !!c && hasPot(s) && canPay(s, c) };
export function upgrade(s) { const c = upCost(s); if (!c || !hasPot(s) || !pay(s, c)) return false; s.potLv = lvOf(s) + 1; return true } /* กำลังต้มอยู่ = รอบนี้เวลาเท่าเดิม */
const base = k => k.replace(/_q\d$/, '');
export const isFood = k => !!FOODS[k] || !!CROPS[base(k)];
export const en = k => FOODS[k] ? FOODS[k].en || 1 : (CROPS[base(k)] || {}).en || 1;
export const have = (s, k) => (FOODS[k] ? (s.food || {})[k] : s.inv[k]) || 0;
const take = (s, k, n) => { if (FOODS[k]) s.food[k] -= n; else s.inv[k] -= n };
/* ของที่ใส่หม้อได้ (พลังงานน้อยก่อน) */
export const keys = s => [...Object.keys(FOODS).filter(k => (s.food || {})[k] > 0), ...Object.keys(s.inv).filter(k => s.inv[k] > 0 && CROPS[base(k)])].sort((a, b) => en(a) - en(b));
export const hasPot = s => (s.objs || []).some(o => o.k === 'granary');
export const active = (s, now = Date.now()) => !!(s.pot && s.pot.end > now);
export const left = (s, now = Date.now()) => s.pot ? Math.max(0, s.pot.end - now) : 0;
export function start(s, k, now = Date.now()) { if (!hasPot(s) || active(s, now) || !isFood(k) || !have(s, k)) return false; s.pot = { k, st: now, end: now + msOf(s), ate: 0, n: 0 }; s.stat = s.stat || {}; s.stat.pot = (s.stat.pot || 0) + 1; return true }
export function stop(s) { if (!s.pot) return false; s.potLast = { k: s.pot.k, ate: s.pot.ate, n: s.pot.n }; delete s.pot; return true }
/* น้องที่ทำงานอยู่ [site, pet] */
export const workers = s => Object.entries(s.jobs || {}).flatMap(([site, j]) => (j.pets || []).map(id => [site, (s.pets || []).find(p => p.id === id)])).filter(([, p]) => p);
export const hungry = s => workers(s).filter(([, p]) => JB.enOf(p) < POT.hungry);
/* เดินเวลา: ป้อนน้องหิว (ถึงเวลา min(now, end)) · คืน [{ id, site, n }] ที่กิน · ปิดเกมไว้ = คิดตอนครบเวลา */
export function tick(s, now = Date.now()) { const P = s.pot; if (!P) return []; if (!hasPot(s)) { stop(s); return [] }
  const t = Math.min(now, P.end); JB.tickAll(s, t); const fed = [];
  for (const [site, p] of workers(s)) { if (JB.enOf(p) >= POT.hungry) continue; const h = have(s, P.k); if (!h) break;
    const e = en(P.k), n = Math.min(h, Math.ceil(JB.room(p) / e)), g = JB.feed(s, p.id, n * e, t), used = Math.min(n, Math.ceil(g / e)); if (!used) continue;
    take(s, P.k, used); P.ate += used; P.n++; s.stat.potfeed = (s.stat.potfeed || 0) + 1; fed.push({ id: p.id, site, n: used }) }
  if (now >= P.end || !have(s, P.k)) stop(s); return fed }
