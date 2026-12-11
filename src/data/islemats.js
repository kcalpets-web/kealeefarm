// KEALEE FARM · 🧺 v0.77.1 ของเก็บบนเกาะ (ผู้ออกแบบ 10–11 ธ.ค. · ตอนนี้เปิดเฉพาะโหมด cozy ลิงก์ /cozy/)
// เกาะละ 3 ชนิด · จุดเก็บตามทาง (IL.gatherSpots) กลับมาทุกครั้งที่เข้าเกาะ · ไม่กินช่อง (ITEMS isle:1 → counted = false)
// ซ่อมหมู่บ้านด้วยของเกาะนั้น (fixCost) แทนเงิน · ซ่อมเสร็จ = ได้ของแต่งเข้าคลัง (s.store) · ของแต่งจากเกาะสร้าง/ซื้อไม่ได้ · ภาพ src/art/islemats.js
import { ITEMS } from './farm.js';
import { COZY } from '../core/cozy.js';
export const IMATS = {
  k1: [['im_straw', '🧶', 'ฟางทอง'], ['im_clover', '☘', 'ใบโคลเวอร์'], ['im_bloom', '🌷', 'ดอกไม้ป่า']],
  k2: [['im_shell', '🪸', 'หอยมุก'], ['im_cattail', '🎐', 'ธูปฤาษี'], ['im_petal', '🏵', 'กลีบบัว']],
  k3: [['im_moss', '🫒', 'มอสเรืองแสง'], ['im_amber', '🔆', 'ยางอำพัน'], ['im_feather', '🦚', 'ขนนกป่า']],
  k4: [['im_obsid', '🖤', 'ออบซิเดียน'], ['im_sulfur', '💛', 'ผลึกกำมะถัน'], ['im_scale', '🧿', 'เกล็ดมังกร']],
};
if (COZY) for (const [kid, L] of Object.entries(IMATS)) /* ตอนนี้ลงทะเบียนเฉพาะโหมด cozy */ for (const [k, ic, name] of L) ITEMS[k] = { name, ic, isle: kid };
export const GATHER_N = 12, GATHER_GIVE = [2, 3], CHEST_MAT = 4; /* จุดต่อเกาะ · ได้ต่อจุด (สุ่ม) · หีบให้ของเกาะชนิดละ */
/* ค่าซ่อม: จุดที่ i (ตามลำดับใน village.spots) ใช้ของ 2 ชนิด · มากขึ้นตามด่านที่ต้องผ่าน (need) */
export function fixCost(kid, q, i) { const L = IMATS[kid]; if (!L) return null; const n = q.need || 1;
  return { [L[i % 3][0]]: 4 + n, [L[(i + 1) % 3][0]]: 2 + Math.ceil(n / 2) } }
