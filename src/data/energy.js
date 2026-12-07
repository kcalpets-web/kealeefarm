// ⚡ ตัวเลขพลังงาน (ผู้ออกแบบ 8 ธ.ค.) · max 100 · ฟื้น 1 หน่วยต่อ regenSec วินาที (0 → เต็ม ≈ 2 ชม.)
// rest = ตัวคูณตอนนั่ง/นอน (ของในบ้าน FURN + ของในฟาร์ม BUILD) · bed = ของที่นอนได้ · foodDiv = EXP อาหาร ÷ นี้ = พลังงานที่ได้
// cost = พลังงานต่อครั้ง (fish = ตกปลา · ขุดหินในเหมืองกำหนดต่อชนิดหิน)
export const EN = { max: 100, regenSec: 72, rest: { chair: 2, bench: 2, logBench: 2, sofa: 3, bed: 6 }, bed: ['bed'], seat: { chair: .46, sofa: .5, bed: .55, bench: .42, logBench: .42 }, lieZ: -.55, foodDiv: 4, cost: { fish: 2 } };
