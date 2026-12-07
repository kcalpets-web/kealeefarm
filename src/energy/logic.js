// KEALEE FARM · ⚡ พลังงาน (ผู้ออกแบบ 8 ธ.ค.): ใช้กับ ⛏️ เหมือง + 🎣 ตกปลา · ฟื้นเองตามเวลา (แม้ปิดเกม) · 🪑 นั่ง/🛏️ นอน = ฟื้นเร็วขึ้น (เฉพาะตอนเปิดเกม) · 🍲 กินอาหาร = ฟื้นทันที
// s.en = { v: ค่า ณ เวลา t, t } · ไม่มีภาพ
import { EN } from '../data/energy.js';
import { FOODS } from '../data/pets.js';
export { EN };
const ensure = (s, now) => { if (!s.en || !(s.en.t > 0)) s.en = { v: EN.max, t: now }; return s.en };
/* ค่าตอนนี้ (รวมที่ฟื้นตามเวลา) · เก็บลงเซฟด้วย */
export function cur(s, now = Date.now()) { const e = ensure(s, now), dt = Math.max(0, now - e.t) / 1000; e.v = Math.min(EN.max, e.v + dt / EN.regenSec); e.t = now; return e.v }
export const val = (s, now = Date.now()) => Math.floor(cur(s, now));
export const full = (s, now = Date.now()) => cur(s, now) >= EN.max;
/* นาทีที่เหลือจนเต็ม (mul = ตัวคูณจากที่พัก) */
export const fullMin = (s, mul = 1, now = Date.now()) => Math.ceil((EN.max - cur(s, now)) * EN.regenSec / mul / 60);
/* ใช้พลังงาน n · ไม่พอ = false */
export function use(s, n, now = Date.now()) { const v = cur(s, now); if (v < n) return false; s.en.v = v - n; return true }
export const has = (s, n, now = Date.now()) => cur(s, now) >= n;
/* พัก (เรียกทุกเฟรมตอนนั่ง/นอน) · ฟื้นเพิ่มจากปกติ (mul - 1) เท่า */
export function rest(s, dt, mul, now = Date.now()) { if (!(mul > 1)) return; const v = cur(s, now); s.en.v = Math.min(EN.max, v + dt * (mul - 1) / EN.regenSec) }
export const restMul = k => EN.rest[k] || 0;
export const restSeat = k => EN.seat[k] || .45;
export const restPose = k => EN.bed.includes(k) ? 'lie' : 'sit';
/* 🍲 กินอาหาร: ฟื้นตาม EXP ของอาหาร (ขั้นต่ำ 5 · สูงสุดเต็ม) */
export const foodEn = k => FOODS[k] ? Math.max(5, Math.min(EN.max, Math.round(FOODS[k].exp / EN.foodDiv))) : 0;
export function eat(s, k, now = Date.now()) { if (!(s.food && s.food[k] > 0)) return 0; const g = gain(s, k, now); if (g) s.food[k]--; return g }
/* ได้ ⚡ จากอาหาร k (ไม่หักของ · ใช้กับ 🎒 แถบด่วน) · 0 = เต็ม/กินไม่ได้ */
export function gain(s, k, now = Date.now()) { if (!foodEn(k)) return 0; const v = cur(s, now); if (v >= EN.max) return 0; const g = Math.min(EN.max - v, foodEn(k)); s.en.v = v + g; return Math.round(g) }
