# 🌸 สร้าง cozy/index.html จาก index.html (ลิงก์ทดลองแนว cozy · เซฟแยก) · python3 tools/cozy.py [--check]
import sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
s = (R / 'index.html').read_text()
s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="../">', 1).replace('<title>KEALEE FARM</title>', '<title>KEALEE FARM · Cozy</title>', 1)
out = R / 'cozy' / 'index.html'
if '--check' in sys.argv:
    ok = out.exists() and out.read_text() == s; print('cozy/index.html', 'ตรง' if ok else 'ไม่ตรง → python3 tools/cozy.py'); sys.exit(0 if ok else 1)
out.parent.mkdir(exist_ok=True); out.write_text(s); print('ok', out)
