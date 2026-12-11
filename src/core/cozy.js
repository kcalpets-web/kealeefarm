// KEALEE FARM · 🌸 v0.77.1 โหมด Cozy ทดลอง (ผู้ออกแบบ 11 ธ.ค.: ลิงก์แยก /cozy/) · เซฟแยก · ไม่มีคลาวด์
// สำรวจมากกว่าสู้: จุดเก็บของบนเกาะ · ซ่อมหมู่บ้านด้วยของในเกาะ (ได้ของแต่งเลย) · มอนสเตอร์น้อยลง ไม่ไล่ · สู้ไม่จับเวลา · จับพลาดการ์ดไม่หาย
// เทสต์ตั้ง window.__kfCozy = 1 ได้
export const COZY = typeof location !== 'undefined' && (/\/cozy\//.test(location.pathname) || /[?&]cozy=1\b/.test(location.search) || !!globalThis.__kfCozy);
