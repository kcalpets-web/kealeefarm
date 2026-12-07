// KEALEE FARM · 🪑 นั่ง/นอนเล่น (v0.49: ไม่มีพลังงานแล้ว · เหลือแค่ท่า/ความสูงที่นั่ง ใช้ใน src/farm/view.js · src/home/view.js)
import { EN } from '../data/energy.js';
export { EN };
export const restMul = k => EN.rest[k] || 0; /* > 0 = นั่ง/นอนได้ */
export const restSeat = k => EN.seat[k] || .45;
export const restPose = k => EN.bed.includes(k) ? 'lie' : 'sit';
