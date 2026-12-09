// KEALEE FARM · 🟫 ดิน + โรงถมดิน + ขยายเกาะ (ผู้ออกแบบ 10 ธ.ค. · v0.71)
// ผจญภัยทุกเกาะ (รวมเกาะ 1) ได้ 🟫 ดิน → โรงถมดิน (ที่ทำงานที่ 11 · น้อง 1 ตัว) อัดดิน 10 → 🧱 ดินถม 1 → ใช้ดินถมขยายเกาะ (แทนเหรียญ/ไม้ · ยกเลิกแบบเดิม)
// ภาพ src/art/soil.js (SOIL_PARTS soilPile SOIL_ICON SOD_ICON · tools/art/soil.html)
import { ITEMS, MAT_VAL, BUILD } from './farm.js';
import { RECIPES, STATION } from './craft.js';
import { JOB } from './jobs.js';

ITEMS.soil = { name: 'ดิน', ic: '🏜️' }; MAT_VAL.soil = 4;
ITEMS.sod = { name: 'ดินถม', ic: '🟩' }; MAT_VAL.sod = 50; /* ขายได้แต่ไม่คุ้ม (ไว้ขยายเกาะ) */
STATION.sod = 'soilworks';
RECIPES.sod = { cat: 'sod', in: { soil: 10 }, out: { sod: 1 }, sec: 1800 };
BUILD.soilworks = { name: 'โรงถมดิน', ic: '🏜️', w: 2, d: 2, cost: { coin: 300 }, lv: 3, cat: 'farm', max: 1, site: 1 };
JOB.soilworks = { name: 'โรงถมดิน', ic: '🏜️', verb: 'อัดดินถม', st: 1, suit: { earth: 1.5, leaf: 1.2 },
  lvs: [{ pets: 1, sp: 1, cap: 10 }, { pets: 1, sp: 1, cap: 20, up: { soil: 40, coin: 800 } }, { pets: 1, sp: 1, cap: 30, up: { soil: 80, plank: 10, coin: 2500 } }] };

/* 🟫 ดินที่ได้ (ki = ลำดับเกาะ 0,1,2,3): ชนะมอนสเตอร์ · ชนะด่าน (ทุกครั้ง) · หีบ · สำรวจ (ต่อชั่วโมง) */
export const SOIL = { mob: ki => 1 + ki, stage: ki => 3 + ki * 2, chest: 5, expeH: ki => 2 + ki };
/* 🏝️ ขยายเกาะ = ดินถม (ครั้งที่ 1…8) */
export const EXPAND_SOD = [2, 3, 4, 6, 8, 10, 12, 15];
