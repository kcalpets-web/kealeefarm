# KEALEE FARM — คู่มือสำหรับ Claude Code

repo: `kcalpets-web/kealeefarm` (เดิมชื่อ kealee2 · เปลี่ยนชื่อ 3 ธ.ค. 2569)

เกมฟาร์ม + สัตว์เลี้ยง + ด่าน ⭐ (แต่ละด่าน = แผนที่ไม่รู้จบ สุ่มใหม่ · 3 เควส = 3 ดาว · สำรวจ 2 นาทีแล้วหัวหน้าโผล่ · สู้เรียลไทม์ 1 ต่อ 1 · เกจสกิล/โล่ · จำกัดเวลา 3–4 นาที) · มือถือแนวตั้ง · ลิงก์ https://kcalpets-web.github.io/kealeefarm/ (GitHub Pages จาก main)
แผน: `docs/PLAN-v1.md` (อ่านก่อนเริ่มงาน) · เรื่องเก่า (idle / KEALEE) ใน `docs/PLAN.md` ใช้อ้างอิงเท่านั้น · เนื้อเรื่องเบาๆ ต่อเกาะ (เกาะทรุดโทรม → ผู้เล่นช่วยซ่อมหมู่บ้าน → ปลดล็อกของแต่งฟาร์ม) · 🏝️ เกาะผจญภัย (docs/PLAN-island.md): ปุ่มผจญภัยพาเข้าเกาะ 1

## กฎ
- ตอบภาษาไทย สั้น อ่านบนมือถือ · งานภาพส่งภาพให้ดูก่อนขึ้นเกม
- Firestore rule ที่ต้องมี: `match /kealeefarm/{uid} { allow read, write: if request.auth != null && request.auth.uid == uid; }` · บัญชีเก็บแค่ชื่อ รูป uid
- ไม่มีปุ่มเงินจริง · ห้ามมีอีเมลผู้ออกแบบในไฟล์ · เซฟอยู่บนเครื่องผู้เล่น (`kealeefarm_save_v1`)
- ทำงานใน branch `dev` · ขึ้น `main` (= เว็บจริง) เมื่อผู้ออกแบบบอก "ขึ้นเว็บได้" เท่านั้น
- ภาพ: แบบ ข. (3D + เส้นขอบเข้ม + สีเรียบ toon + เอฟเฟกต์) · low-poly ตัดแปะจากชุดรูปทรง + ชิ้นส่วนสำเร็จรูป (`src/art/kit.js`) · ตัวละครเล็กลง 20% (SZ=.8) · โลกเป็นตารางช่อง (1 ช่อง = 1 หน่วย)

## โครงสร้าง (ES modules ไม่มีขั้น build)
```
index.html            หน้าเกม + CSS
sw.js                 ออฟไลน์ (scope ./) · เปลี่ยน VERSION ทุกครั้งที่ปล่อย
src/data/farm.js      ตัวเลขฟาร์ม (VER · ผัก · สิ่งก่อสร้าง · สิ่งกีดขวาง · เควส · ขนาดฟาร์ม)
src/core/save.js      เซฟ/โหลด (แยกตามผู้เล่น: Guest / g_<uid>)
src/core/audio.js     🎵 เสียง (สังเคราะห์ Web Audio): INST เครื่องดนตรี · TRACKS farm island battle mine beach · SFX · AU {unlock pause setVol music sfx} · main.js MUS (mode → เพลง · เช็กทุก 300ms) · sfx(k) · ตั้งค่า [data-vol] · เก็บ kealeefarm_vol · tools/test/audio.cjs
src/core/cloud.js     เข้าสู่ระบบ Google + เซฟคลาวด์ (Firebase hello-54c01 ร่วมกับเป็นสุข · เอกสาร kealeefarm/{uid})
src/farm/logic.js     ตรรกะฟาร์ม (ไม่มีภาพ): 🌱 v0.50 แปลง = ที่ผลิต (stage/left จากคิว o.q[0] tot/sp · ปลูก = CR.enqueue สูตร g_<ผัก> · เก็บ = CR.collect → harvest · UI main.js fieldPop · fieldMig ให้น้องช่วยปลูก · ขั้นแปลง = ปลดผัก FIELD_LVS + CR.cropOk · ผัก/อาหาร = พลังงานน้อง CROPS.en/FOODS.en main.js fdKeys/fdEn) · วาง/ย้าย/เก็บ · ปลูก/เก็บ/ขาย · ขยาย · หาทางเดิน · ที่เก็บ (STORES): 🏚️ ยุ้ง granary = ผัก · 🏭 โรงงานและคลัง shed = วัตถุดิบ · ❄️ ห้องเย็น cold = ปลา/เนื้อสัตว์ (isCold · ฟรี 1 หลัง s.coldv · ภาพ src/art/cold.js · main.js coldPop) · v0.49 ช่องแบบเป้: 120 ช่อง × 999 (SLOT_MAX · ไม่มีขยาย) · binOf/storedIn (= ช่องที่ใช้)/capacity/space(s,b,k)/roomFor/fits · stash (เกิน = ขายเป็นเหรียญ) · จำกัดจำนวนสร้าง BUILD.max (เลข หรือ [[lv,n]]) builtN/maxOf/atMax/nextMax · migLimit (หลังที่เกิน = คืนค่าสร้าง) · 🟫 แปลง 3×3 BUILD.field (o.crop o.at o.n · isField/plotN/seedCost · plant ×9 · harvest ทีละชุด {n got left full} · migField แปลงเดี่ยวเซฟเก่า → คืนเงิน + ชุดฟรี) · lastGran · migStores (โต๊ะช่าง → shed)
src/farm/view.js      ฉาก 3D ฟาร์ม · แตะเดิน · ลากเลื่อนฉาก · สองนิ้วซูม · โหมดสร้าง · เลือกแปลงขยาย
src/data/battle.js    ต่อสู้: ธาตุแพ้ทาง · ค่าพลังสัตว์ · ⚔️ v0.60 เรียลไทม์: GAUGE 10 · HIT_POW · SK_TIER s/m/h (ตี 3/5/8 ครั้ง) · petSkills (น้องละ 1 · ตำนาน 2) · foeSkills · SHIELD_NEED 4 · SWAP_CD 3 · gapOf(spd) 1–2 วิ · HP_MUL · ศัตรู · ตัวคุม · รางวัล
src/battle/logic.js   ตรรกะต่อสู้เรียลไทม์ (ไม่มีภาพ): create(allies, foes, {lim, auto}) · tick(B, dt) → เหตุการณ์ · useSkill/useShield/swap/flee · ready/shieldReady · bestPick · ล้ม = ตัวถัดไปออกเอง · lim หมด = แพ้ (capped) · simulate · เลือดเต็มทุกครั้ง (IL.hp = 1 · ไม่มีเลือดค้าง) · main.js startBattle/batTick/batHud (pointerdown)/batPause · batSec (3/4 นาที) · STAR_SEC ใน src/data/stages.js
src/battle/view.js    ฉาก 3D ต่อสู้ (กล้องเฉียง · น้องล่างซ้ายเห็นหลัง · ศัตรูบนขวา · เงาแทนแท่น) · ป้าย HP · พุ่งตี · ตัวเลขดาเมจ · 🛡️ ฟองโล่ · play(ev) ไม่รอ
src/data/stages.js    ด่านย่อย ⭐ (อาณาจักร k1 ทุ่งต้นกล้า · k2 บึงริมน้ำ · k3 ป่าลึก (need = เปิดเมื่อผ่านด่าน) · อาณาจักรละ 10 ด่าน · ตัวคุม 3 6 9 · บอส 10 · ไม่มีแบบแปลน (ของปลดล็อกตามเลเวลผู้เล่น · lockOf) · เลขด่านรวม SL.gNum · หัวหน้า/ตัวคุม · เควสรอง · วัตถุดิบประจำด่าน · ตัวเลขแผนที่: เวลา เพดานเทิร์น ของที่เก็บได้)
src/stage/logic.js    ตรรกะด่าน (ไม่มีภาพ): เปิดทีละด่าน · บันทึกดาว · ย้ายเซฟเก่าจากโหมดสำรวจ
src/explore/logic.js  ตรรกะแผนที่ไม่รู้จบ (ไม่มีภาพ): รอบ · เควส · กระเป๋า · นาฬิกา · ผลจบ (ไม่ผ่าน = 10%)
src/explore/view.js   ฉาก 3D แผนที่ไม่รู้จบ: 🤖 ออโต้ทั้งด่าน (setAuto) · ก้อนแผนที่สุ่มจาก seed · แตะพื้น = เดินไปจุดนั้น (ไม่มีจอย) · แตะของ = เดินไปเอง · ค้างเก็บวัตถุดิบแบบฟาร์ม (แถบ → ตอ) · มอนสเตอร์/หัวหน้า · ลูกศร · เรดาร์
src/data/home.js      ในบ้าน: ขนาดห้อง · ราคาต่อเติม (📜 + เหรียญ/ไม้/หิน) · ของแต่งบ้าน
src/home/logic.js     ตรรกะในบ้าน: ห้อง · ต่อเติม (ติดขอบเท่านั้น) · ประตู · ของแต่ง ซื้อ/วาง/ย้าย/เก็บ · หาทาง
src/home/view.js      ฉาก 3D ในบ้าน · โหมดจัดบ้าน · เลือกช่องต่อเติม
src/art/home.js       โมเดลของแต่งบ้าน
src/art/icons.js      ไอคอนแบบ ข.: ชุด 1 เงิน/วัตถุดิบ · ชุด 2 ผัก · ชุด 4 เมนู/ปุ่ม · ชุด 5 หัวข้อ/แท็บ/ด่าน/ธาตุ (แทนอีโมจิทุกที่ · ICON_ALIAS ชี้อีโมจิไปภาพ b:/f:) · ชุด 3 สิ่งก่อสร้าง/ของแต่งบ้าน วาดจากโมเดลจริง (bic/fic บนการ์ด) · main.js วาดตอนเปิดเกม
src/art/creatures.js  PETS (= ภูต 60 ตัวตามลำดับ SPECIES) + มอนสเตอร์ (MOBS)
src/art/monsters.js   ภาพภูตจากฟาร์ม 60 ตัว (MON_ART ตามชื่อ) · ดูทั้งหมด tools/art/monsters60.html
src/data/pets.js      สายพันธุ์ 60 ตัว (ระดับติดตัวชนิด · ต่อท้ายเท่านั้น ห้ามสลับลำดับ) · ธาตุ · ขอบ/ดาว/เศษ · ไข่สุ่ม · อาหาร · ทีม · RAR.gem = 💎 ต่อเศษ
src/pets/logic.js     ตรรกะสัตว์ (ไม่มีภาพ): ตัวแรก · ไข่กาชา 💎 (openEgg · openEgg10 การันตี · pity) · ซ้ำ = เศษ · แลก · อัปดาว +10% / เลื่อนขอบ +20% (tierMul ใน data/pets.js · ศัตรูใช้ด้วย · starsOf · ไม่จำกัดเลเวล · ทุกตัวถึง Lv 30) · ศัตรูใช้ขั้นเดียวกัน (KINGDOMS[].tier · เกาะ 4 = เทา★1) · 💎 ซื้อเศษ (buyShard) · ทีม · ป้อนอาหาร · ย้ายเซฟเก่า
src/art/kit.js        ชุดรูปทรง + ชิ้นส่วนสำเร็จรูป + model() รวมเป็นก้อนเดียว · ลายแบบ ข.: สี toon + เส้นขอบเข้ม (setLineRes)
src/art/models.js     โมเดลทุกชิ้นในเกม (ชาวสวน บ้าน ผัก ...) + แคช · src/art/k3.js = อาณาจักร 3 + ของ Lv 21–30 · src/art/k4.js = อาณาจักร 4 ภูเขาไฟ (มอนสเตอร์ วัตถุดิบ อุปสรรค K4_OBS) · src/art/k4town.js = นครเตาหลอม + ฉากเกาะ k4Scene
src/art/rig.js        ชาวสวนแบบมีข้อต่อ (หัว แขน ขา) + ท่าเดินแบบ KEALEE (เร่ง/ผ่อน · ขาแกว่ง แขนสวน · เอน · เด้ง · หายใจ · ท่าทำงาน) · ใช้ในฟาร์ม ในบ้าน แผนที่ · ดูท่า tools/art/walk.html
src/catch/logic.js    🃏 จับภูตป่าด้วยการ์ด (ไม่มีภาพ · การ์ด 3 ขั้น card1-3 ทำที่ 🏭 · ภาพ src/art/cards.js ICONS_CARD · tools/art/cards.html · 📖 สมุดการ์ด dex/count/has/nextGoal/canClaim/claim ALBUM_GOAL → 💎 · main.js albumPop/petCard): ชนะแล้ว main.js catchFlow/catchAsk · targets (เฉพาะภูต SPECIES ไม่ใช่ตัวคุม) · 🎯 แถบจังหวะ zone/barBonus/oddsB (CATCH_BAR ทอง +20 เขียว +10 · การ์ดดีโซนกว้าง · main.js catchAsk barRun/barStop) · odds (ตาราง CATCH_T ระดับน้อง × การ์ด · first = 100% สอนเล่น) · tryCatch (พลาด = การ์ดหาย · จับได้ = gain ไม่เข้าทีม · s.stat.caught) · migrate ฟรี 3 การ์ด (s.cagev · กรงร่างแรก → การ์ด · เกมใหม่เรียกด้วย) · ตัวเลข src/data/catch.js (CAGES → ITEMS/RECIPES โรงงาน) · 🎬 v0.61.1 catchAnim ลุ้นจับ (สั่น 3 ครั้ง → สำเร็จ/การ์ดแตก · แตะข้าม) · ภูตป่าบนเกาะ island/logic wildPool/mobSpots · ไม่มีคอกแล้ว (v0.50 · F.migPen คืนค่า · น้องไม่จำกัด · farm/view syncPets เดินอิสระ ≤ 8)
🐾 v0.59 main.js tmrTick: ไอคอน .pwhy เหนือหัวน้องว่างงาน (petWhy(site) → idle 💤 / full 📦 / tired 😫 · null = กำลังทำงาน · view.petScreen) · แตะ = openSite(site) · siteObj
🐾 v0.58 farm/view syncPets: แสดงเฉพาะน้องใน s.jobs · runs(site) (q[0].end > now) = ยืนที่จุดงาน · ไม่ทำงาน = เดินเล่น · น้องอื่นไม่ออกมา · เรียก syncPets ทุก 1 วิใน loop
⭐ v0.56 ไม่มีเกรดแล้ว: QUAL = [ปกติ] (QUAL_OLD เก็บไว้) → rollQ/rollOreQ/rollFish ได้ 0 เสมอ · ITEMS ไม่มี _qN · main.js v56Mig รวมของเกรดทุกที่ (inv food bag eq คิว jobs pot ord) · PET_EN.ms 120000 (1 หน่วย/2 นาที)
♾️ v0.55 ผลิตต่อเนื่อง: CR.isLoop(o) = แปลง · 🪵 โรงไม้ · ⛏️ เหมือง · 🎣 ท่าน้ำ → enqueue n = FIELD_CAP 100 · doneN = fieldDone · collect เก็บเท่าที่คลังรับ แล้ว refill (สุ่ม j.roll เพิ่ม) · cancelRun = เก็บแล้วหยุด · main.js wbPop ส่ง P.field/noN (ปุ่ม ▶ เริ่ม) · JOB lvs ไม่มี cap แล้ว อัป = sp · v55Mig/CR.loopMig ขยายงานเก่า
src/pot/logic.js      🍲 v0.54 หม้อยักษ์ (BUILD.granary ภาพ src/art/pot.js giantPot · ไม่มีน้องทำงาน · ไม่ใช่ที่ผลิต): POT {ms 1 ชม. hungry 20} · keys/have/en · start(s,k) s.pot {k st end ate n} · stop → s.potLast · workers/hungry · tick (JB.tickAll แล้วป้อนน้องทำงานที่หิวจนเต็ม หักของจากคลัง · หมดเวลา/ของหมด = หยุด) · main.js potPop/potRun (tmrTick ทุก 1 วิ → view.potEat(id) น้องเดินมากิน 😋 แล้วกลับ) · v54Mig คืนคิวยุ้งเก่า · 🌱 ผักเก็บที่แปลง binOf 'field' ชนิดละ 999 ไม่กินช่อง · tools/test/pot.cjs
src/data/craft.js     🔨 สูตร (RECIPES · WB_Q · STATION: อาหาร = cook → (v0.54 ยุ้งในฟาร์ม = หม้อยักษ์ ไม่ทำอาหารแล้ว) 🍳 ครัวในบ้าน (FURN cook:1)  (v0.50 ยุ้ง = คิวมีเวลา ต้องมีน้อง · ครัวในบ้านทำทันที CR.cook/maxCook) · วัตถุดิบ = 🏭 โรงงานและคลัง shed ต่อคิว · MAT_LV 4) · src/craft/logic.js ตรรกะ: enqueue · ready · collect · cancelLast · recipesOf
src/art/kitchen.js    โมเดลยุ้ง (GRANARY_PARTS) + โรงงานและคลัง (SHED_PARTS) + ชุดครัวในบ้าน (KITCHEN_PARTS.home) + คอก 3 ขั้น/ประตู (penParts) · ดูภาพ tools/art/granary.html · kitchen.html
src/data/islands.js   🏝️ เกาะผจญภัย (docs/PLAN-island.md): ของผจญภัย ITEMS · แผนที่เกาะทำมือ (ทาง จุดด่าน อุปสรรค need/el/open ทางลัด · หีบ · rew ของรางวัลต่อด่าน · mobs จุดเกิดมอนสเตอร์) · เศษแผนที่ FRAG_AT · เลือดฟื้นในฟาร์ม HEAL_SEC
src/island/logic.js   ตรรกะเกาะ (ไม่มีภาพ): ซ่อมหมู่บ้าน spot/canFix/repair/isFixed/fixCount (ของแต่ง BUILD.fix = 'k1:house' → lockOf {fix}) · ตาราง grid · อุปสรรค check/use · เดิน reach/route/near/reachable · หมอก reveal/seen (hex) · grant ของ+เศษแผนที่ · islandOpen · เลือดค้าง s.hpf hp/setHp/healTick/teamDown · eat (🍲 อาหารฟื้นเลือด HEAL_FOOD) · healBag (แถบด่วนบนเกาะ: อาหารในเป้ → น้องที่เลือก · main.js healPick) · mobSpots (มอนสเตอร์เดินในทาง ไม่เซฟ) · 💨 rollMobs/WILD_P ภูตป่าสุ่มโผล่ทุกครั้งที่เข้าเกาะ (แพ้/จับไม่ได้ = หนี) · ย้ายเซฟเก่า
src/island/view.js    ฉาก 3D เกาะ: 🎬 คัตซีน (cineRun · focus กล้อง · fixAnim ซ่อมเสร็จ · openCine เปิดทาง · hooks.onCine ซ่อน HUD) · ของซ่อมแล้วขยับ (moveTick) · พื้นตลิ่ง (heightfield) + ทางดินขอบเนียน · หมอก = shader ทุกวัสดุ (fogify · texture ตาราง) · แตะ = หาทาง/เดิน · แตะจุดด่าน/อุปสรรค/หีบ → hooks.onArrive · 👉 hint (คัตซีนชี้ลูกศร: เดินใกล้จุดซ่อมที่พร้อม/อุปสรรคครั้งแรก → main.js islHint · จำใน s.isl[kid].hint · ไม่ชี้ถ้ากำลังเดินไปจุดนั้น · ป้ายพร้อมซ่อมเด้ง .iFix.go · เทสต์ปิดด้วย window.__kfNoHint) · ⛺ แคมป์ = จุดด่าน (cfg.camp · เดินเข้ารัศมี CAMP_R → hooks.onCamp → main.js islFight · backOff) · ✨ useAnim (ท่าใช้ของ FX ต่ออุปสรรค · sparks) · 👾 มอนสเตอร์เดินเล่น/วิ่งเข้าหา → hooks.onMob (main.js islMob) · แผนที่ drawMap
src/art/islands.js    🏘️ หมู่บ้าน: REPAIR_ART (พัง/ซ่อม) + villager + ของแต่งฟาร์มจากหมู่บ้าน (Object.assign BUILD_PARTS) · ดูภาพ tools/art/village.html (เกาะ 2: K2_REPAIR ใน src/art/k2town.js · tools/art/k2village.html · k2obs.html) · ฉากเกาะ SCENES[kid] (ผนังทาง ภูเขา ลำธาร กำแพง → รวมเป็นก้อน) · โมเดลอุปสรรค OBS_ART (shut/open) · place() · main.js ส่วน 🏝️: islEnter/islLeave/islNodePop/islArrive/islBattleEnd/islHud (mode 'island')
tools/test/island.cjs เกาะในเบราว์เซอร์ (เข้า · เดิน · สู้ · ได้ของ · ใช้เปิดทาง · แผนที่ · แพ้กลับฟาร์ม · ฟื้นเลือด)
src/expe/logic.js     🧭 ส่งน้องสำรวจ (ไม่มีภาพ): isOpen (ชนะบอสเกาะ) · send/recall (ตามเวลาจริง ≤ 8 ชม. · < 15 นาที = ไม่ได้) · preview · bonus · ⚡ sweep/sweepGive (แคมป์ 3 ดาว · SL.shardLeft แคมป์ละ 3/สัปดาห์) · ตัวเลข EXPE ใน src/data/islands.js · s.expe · PL.away · UI: main.js expePop/sweepPop (ปุ่มใต้เกาะในแผนที่โลก wActs) · tools/test/expe.mjs/.cjs
src/order/logic.js    📋 ออเดอร์รายวัน (ไม่มีภาพ): ensure (วันละ 3 ใบ · dayKey) · make/line (สุ่มจากของที่ปลดแล้ว) · canDo/haveN (เกรดดาว = เกรดนั้นขึ้นไป) · deliver (หักเกรดต่ำก่อน · ครบ 3 = 💎) · reroll · ตัวเลข src/data/orders.js · s.ord · UI main.js orderPop (NAV 'ord') · tools/test/order.mjs/.cjs
src/ach/logic.js      🏆 ความสำเร็จ (ACH · ready · claim → 💎)
src/data/beach.js     🏖️ ชายหาด: FISH (10 ชนิด + ของแปลก · ลงทะเบียน ITEMS fish:1 → ยุ้ง) · RODS 5 ขั้น = ระดับท่าน้ำ JOB.fish (w น้ำหนัก B/R/E/L/ของแปลก · qb เกรด · up ค่าอัป) · BAIT (เหลือไว้คืนเงินเซฟเก่า) · BOOK_GEM 📖 · SPOTS ริมน้ำ/ปลายท่า · BFIX ซ่อม pier/hut · 🍣 อาหารจากปลา = FOODS (fix 'beach:pier' · noBuy) + RECIPES ใน src/data/craft.js (CR.have/take รวมปลาทุกเกรด) + HEAL_FOOD
src/beach/logic.js    ตรรกะหาด (ไม่มีภาพ · s.beach {fix rod bait use seen book}): canFix/repair · odds/rollFish (ใช้ใน job/logic ตกปลา · ชนิดใหม่ = 💎 · book/best) · v0.49 ไม่มีตกเอง (ส่งน้องที่ท่าน้ำ) · bookN · 📋 ออเดอร์ขอปลา (order/logic line)
🏝️ v0.51 ไม่มีฉากหาดแยกแล้ว (ลบ src/beach/view.js · ปุ่ม 🏖️/⛏️ ในเมนูล่างออก): ท่าน้ำ เรือ กระท่อม (ภาพ src/art/beach.js) + ปากถ้ำเหมือง (mineCave ใน src/art/mine.js) วางบนหาดรอบเกาะฟาร์มใน src/farm/view.js (LAND(bounds) ขยับตามขอบเกาะ · buildLand · landHit → hooks.onLand · landPos/landIds · lookAt เทสต์) · main.js LAND_BTN/onLand (เมนู .omenu เดียวกับของในฟาร์ม gateId 'L:<id>') · เหมือง < Lv 6 = หินถล่มปิด · ไอคอนกลม .pbub เหนือเหมือง/ท่าน้ำ (LSITES · collectAll เก็บด้วย) · เควส go.land = ลูกศรชี้ของริมหาด · bfixPop ซ่อมแล้ว view.sync
src/data/energy.js    🪑 ที่นั่ง (v0.49 ไม่มีพลังงานแล้ว): EN.rest (ของที่นั่ง/นอนได้) · seat ความสูงที่นั่ง · bed
src/energy/logic.js   restMul/restSeat/restPose เท่านั้น · ท่า A.pose 'sit'/'lie' ใน src/art/rig.js · view.sit(o)/stand()/rest ในฟาร์ม (bench → OBJ_BTN 🪑 นั่งเล่น) + ในบ้าน (แตะเก้าอี้/โซฟา/เตียง) · tools/test/energy.cjs
src/data/mine.js      ⛏️ เหมือง (v0.49 = ส่งน้องขุด ดู src/job): MINE.lv 6 · BANDS/bandOf (ชั้นเดิม → ระดับเหมืองตอนย้ายเซฟ) · ORE_VAL + ลงทะเบียนแร่ใน ITEMS/MAT_VAL (→ 🏭) · ภาพแร่ใน src/art/mine.js
src/mine/logic.js     ensure · isOpen (Lv 6) · rollOreQ (แร่มีเกรด copper_q1…)
src/data/jobs.js      🐾 งานน้อง: JOB.mill 🪵 โรงผลิตไม้ (sec · suit ธาตุ · lvs {pets cap up}) · JOB.mine ⛏️ · JOB.fish 🎣 · PET_LV_BONUS .02 · MINE_JOB (แร่ตามระดับ · 💎/💠 ลุ้น)
src/job/logic.js      ตรรกะงานน้อง (⛏️🎣 v0.53 เหมือง/ท่าน้ำ = ที่ผลิต (JOB st · ความจุต่อรอบ 20/30/40/50/60 · ของเสมือน S.land[k] = JB.landObj · site 'mine'/'fish' · siteOfObj o.land) · RECIPES m_dig/f_cast (rnd · สุ่มของไว้ตอนสั่ง j.roll = JB.rollUnit · CR.outOf · สมุดปลานับตอนเก็บ JB.book · s.stat job_mine/job_fish) · main.js wbPop('mine'/'fish') · lsObjs/stObjs ไอคอนกลม + เก็บทั้งฟาร์ม · v53Mig ของค้างเข้าคลัง · 🐾 farm/view syncPets น้องทำงานไปยืนที่จุดงาน (workAt ท่าน้ำ/เหมือง · หน้าที่ผลิต) ขยับตามงาน · 🃏 v0.52 โต๊ะทำการ์ด BUILD.cardbench (Lv 3 · max 1 · ภาพ cardBench ใน src/art/cards.js) = ที่ผลิต JOB.cardbench · ขั้นโต๊ะปลดการ์ด (RECIPES card slv · CR.stLock) · 🏭 ไม่ทำการ์ดแล้ว · 🪵 โรงไม้เป็นที่ผลิตแบบอื่น (RECIPES.w_wood · STATION wood) · ความจุต่อรอบทุกที่ 20/40/60 · main.js v52Mig (เก็บไม้ค้าง · Lv 3+ ได้โต๊ะฟรีในคลังร้าน) · 🐾 v0.51 งานละน้อง 1 ตัวทุกขั้น (JOB lvs pets 1 · JB.trim เซฟเก่าเกิน = เรียกกลับ) · หน้าโรงไม้/เหมือง/ท่าน้ำ = main.js jobMain แบบโรงครัว (petHead: ⬆ ขั้น [data-pup] → jobPop(site,false,back) หน้าอัป · วงน้อง [data-pswap] · 🍲 [data-sfeed] · ความจุ · [data-jc] เก็บ) · 🍲 v0.50 พลังงานน้อง p.en ถังละ 100 · PET_EN {max ms} ใน src/data/jobs.js · enOf/fresh/room/feed/tired/hoursLeft · tick/advance จำลองกินระหว่างทำงาน (หมด = ไม่นับความเร็ว · ที่ผลิต retime) · UI ที่ผลิตแบบร่าง main.js prodH/prodClick/prodBind (prodP · .phead วงน้อง [data-pswap] → jobPop pick เปลี่ยนตัว · [data-sfeed] · [data-pup] · การ์ด .pcd [data-pr] · แถบ [data-pn] [data-pm] · [data-pgo] ทำ · [data-pget] เก็บ · [data-pcancel] CR.cancelRun) · ที่ผลิตน้อง 1 ตัว ST_LVS sp · JB.oneSt · ทำทีละงาน WB_Q 1 · เทสต์ __kfGo(r, n) · workFeedPop · jobPop [data-jfeed] · v0.50 ที่ผลิต st: shed/granary/furnace/gembench = '<k>:<id>' · speed = ผลรวม mulOf · retime คิวเมื่อเปลี่ยนน้อง · ถอนหมด = พัก j.left · craft/logic why 'pet' · main.js staffRow/stOpen · 🔢 qtyH/bindQty/qN + ปุ่มเดียว goBtn/goSync/goQueue [data-go] (เทสต์ window.__kfGo(r, n)) (− n ＋ สูงสุด ≤ 20 CR.MAX_N · CR.maxN) ทุกที่ผลิต · curPop กันตัวจับเวลาวาดทับป๊อปอื่น · __kf.staffAll เทสต์ · ไม่มีภาพ · s.jobs[site] {pets lv t acc n got} · site 'mill:<id>' 'mine' 'fish'): tick/tickAll ตามเวลาจริง · เพดาน cap (เต็ม = หยุด) · assign/unassign/cands/can (ทีม/สำรวจ/ทำงานซ้อนไม่ได้) · suitTag/mulOf/perHour · collect (เข้าคลัง) · upgrade/upCost/upLock · lockOf (เหมือง Lv 6 · ท่าน้ำต้องซ่อม) · migrate (เซฟเก่า: เบ็ด→ระดับท่าน้ำ · เหยื่อ→🪙 · ชั้นลึกสุด→ระดับเหมือง · อีเต้อ→คืนแท่ง+🪙) · UI main.js jobPop(site) · ภาพโรงผลิตไม้ src/art/mill.js (tools/art/mill.html) · tools/test/job.mjs/.cjs
src/data/smelt.js     🔥 เตาหลอม (ขั้น 3 เหมือง): SMELT.lv · BARS แท่งแร่ 5 ชนิด (ลงทะเบียน ITEMS/MAT_VAL → 🏭 · RECIPES cat 'bar' · STATION.bar = 'furnace') · PICKS (v0.49 เหลือไว้คืนของเซฟเก่า) · SPIRIT 💠 → เศษ · BUILD.furnace ใน farm.js · ภาพ src/art/smelt.js (furnace · bar · pickaxe · ICONS_SMELT · tools/art/smelt.html)
src/smelt/logic.js    ตรรกะ (ไม่มีภาพ): หลอม = คิวใน src/craft/logic.js (isStation รวม furnace) · spiritOf/canSpirit/spiritTrade (เฉพาะน้องที่มี) · UI: main.js wbPop (o.k furnace) · shardPop spRow · tools/test/smelt.mjs/.cjs
src/data/gem.js       💎 เหมืองขั้น 4: GEM.lv 7 · GEMS · CUT พลอยเจียระไน (cutKey cg_<พลอย>_qN · ITEMS cut:1) · SLOTS ring/neck/brace (lv น้อง 1/10/20 · bar · mul) · BONUS ต่อพลอย · gradeMul · jKey j_<ช่อง>_<พลอย>_qN (ITEMS jewel:1) · RECIPES cat gem/jewel (exact:1 = ใช้ของตรงเกรด) → STATION 'gembench' · BUILD gembench + ของแต่ง gemLamp gemFount rubyCat dragonGate (ค่าสร้าง cg_ = ทุกเกรด หักต่ำก่อน · farm/logic payHave) · jewelBonus/petBonus (ใช้ใน battle/logic petUnit) · ภาพ src/art/gem.js (ICONS_GEM · 'j:ช่อง_พลอย' 'c:พลอย' ภาพตามพลอย) · tools/art/gem.html
src/gem/logic.js      ตรรกะ (ไม่มีภาพ): isOpen · slotOpen · jewelsFor · equip/unequip (p.eq · ใส่ทับ = ชิ้นเดิมคืนคลัง) · bonusTxt · worn · UI main.js gemPop (แท็บเจียระไน/เครื่องประดับ · เลือกเกรด/ช่อง) · petInfo jewelRow → jewelPick · tools/test/gem.mjs/.cjs
src/mshop/logic.js    🪵 ร้านวัตถุดิบ (ไม่มีภาพ): MSHOP (mul 3 · keys 12 ชนิด · base · max 999) · price · maxBuy · mark (s.mseen · เรียกใน main.js after) · list · canBuy/buy ({why lock/coin/full}) · UI main.js catalog bcat 'mat' [data-mb] → matBuyPop (− n ＋) · tools/test/mshop.mjs/.cjs
src/data/bag.js       🎒 เป้: BAG (start 120 · max 999 ต่อช่อง · quick 10 · up [] ไม่มีขยายแล้ว)
src/bag/core.js       แกนเป้ (ไม่พึ่ง farm/logic · s.bag {n sl hide}): ensure/count/used/total/room/fitsAny/add/addAll/take/drop (🗑️)/swap (ชนิดเดียวกัน = รวมกอง) · v0.46: เป้อันเดียว = แถบด่วน ใช้นอกฟาร์มเท่านั้น · ในฟาร์มเข้าคลังอย่างเดียว (stash ไม่เข้าเป้ · harvest ยุ้งเต็ม = {full} · F.fullFor → clearDebris/chop {full}) · F.noBag เหลือไว้เข้ากันได้
src/bag/logic.js      เป้ ↔ คลัง: toStore/dump/fromStore (🍲 อาหาร ↔ s.food) · usable/use (แตะแถบด่วน = กิน ⚡ · E.gain) · nextUp/upgrade · sell/sellable (🪙 ขายจากเป้ได้ทุกที่ · main.js bagSellPop) · 🗂️ CATS/catOf/catN หมวดในเป้ (main.js bagCat · .bcats) · loot (ของเกาะ: 🪙💎 เข้ากระเป๋า · ของเข้าเป้ · เต็ม = คลัง · main.js islLoot) · UI main.js qbar() (#qbar แถบด่วน · QB_MODES = เหมือง หาด เกาะ · ในฟาร์มเปิดที่ 📦 คลัง (bagMini เป้คู่กัน) · เท 2 ทาง: fill คลัง→เป้ / stack เป้→คลัง) · bagFull(sel) (เป้เต็ม · สลับ · เข้าคลัง · ขยาย · 🧰 ของผจญภัยไม่กินช่อง · บนเกาะปุ่มป้อน) · sellItemPop [data-tobag] · bagBody อาหาร [data-fbag] → foodBagPop · qbUse · tools/test/bag.mjs/.cjs
src/intro/boat.js     ⛵ คัตซีนผจญภัยครั้งแรก (ฉากแยก: หาด ท่าน้ำ เรือ · เดินขึ้นเรือ → เปลี่ยนชุดในห้องเรือ → ชุดนักผจญภัย → เรือออก) · main.js boatIntro (ปุ่มผจญภัยตอน !S.boat · ข้ามได้) · ชุด advLook/hatExplorer/advGear ใน src/art/models.js (farmerParts รับ look.gear) · main.js advL() ใช้บนเกาะ/ในด่าน
📜 เควส: QUESTS ใน src/data/farm.js ตาม id (s.qd ทำแล้ว · s.qa ถึงคิว · auto = ถึงคิวแล้วเคยทำ → ข้าม (เฉพาะเซฟเก่า · ผู้เล่นใหม่ s.qv2 = ขึ้นรับรางวัล) · go.cat/sel ชี้แท็บในร้าน · skip · wk = ปลดล็อกชาวสวนทำงานเอง s.wk) · เควสอัปเดตระบบใหม่ = ต่อท้ายรายการ (ห้ามเปลี่ยน id) · go = ลูกศรชี้เป้า (deb/obj/nav/card) → main.js qTarget/qArrowTick (.qArrow) · questMig ย้ายเซฟเก่า (s.q เลข → QUEST_OLD)
src/main.js           (คนงาน: wkTick/wkJobs/wkDo · wkOn = S.wk && !S.noAuto · wkIntro · แตะของ: onObjTap/OBJ_BTN · ป้ายเวลาโรงงาน: tmrTick · 📦 ไอคอนกลม .pbub (วงหมุน --p แทนเวลา) ผลิตได้แล้ว → collectAll เก็บทั้งฟาร์ม)
src/main.js           หน้าจอ · HUD · เมนู · ป๊อปอัป · วนลูป
🎓 v0.61 สอนเล่น (main.js ส่วน 🎓): S.tut {s ขั้น f ep} · TUT [{id t tg ok go}] · tutTick (กล่อง #tutB + ลูกศร .tutA ทุกเฟรม) · tutNew ฟาร์มใหม่ (ไม่มีแปลง/หม้อ) · tutMobs ภูต t1 t3 มอนสเตอร์ t2 · tutBat/tutHold (หยุดรอแตะสกิล/โล่) · tutEgg (น้องจากไข่ไม่เข้าทีมเอง) · ขั้น egg2/back2/team สอนจัดทีม (v0.62) · tutSkip (ไข่ฟรี 2 ใบ) · F.TUT_OPEN ปลดล็อกชั่วคราว · เทสต์อื่นตั้ง window.__kfNoTut · tools/test/tut.cjs
tools/test/farm.mjs   ทดสอบตรรกะฟาร์ม: node tools/test/farm.mjs
tools/test/smoke.cjs  เล่นจริงในเบราว์เซอร์ + ภาพหน้าจอ
tools/test/cloud.cjs  ทดสอบเข้าสู่ระบบ/เซฟคลาวด์ด้วย Firebase จำลอง
tools/test/battle.cjs ด่านแผนที่ + ต่อสู้ในเบราว์เซอร์ (เดินเก็บ · ชนมอนสเตอร์ · 🎒 เปลี่ยนตัว · หัวหน้า · 🏁 สรุป · ตัวคุม/แบบแปลน · หมดเวลา 10% · แพ้) · tools/sim-stages.mjs จำลองสมดุลด่าน + เพดานเทิร์น
tools/test/stages.mjs ทดสอบตรรกะด่าน + แผนที่ (เควส · ดาว · นาฬิกา · 10% · เพดานเทิร์น)
tools/test/home.mjs   ทดสอบตรรกะในบ้าน · tools/test/home.cjs เล่นในบ้านจริงในเบราว์เซอร์
tools/test/tap.cjs    แตะของในแผนที่ด่าน = เดินไปเก็บ (เล่นเอง + ออโต้)
tools/test/pets.cjs   สัตว์ในเบราว์เซอร์ (แตะไข่ = เปิดเลย · ซ้ำ = เศษ · อัปดาว/ขอบ · แลก)
tools/test/worker.cjs 🧑‍🌾 ชาวสวนทำงานเอง (เก็บผัก · หญ้า/หิน/ตอ · ตัดไม้ · เดินเล่น) · แตะของ = ไอคอน (.omenu) · ปิดในตั้งค่า (S.noAuto) · เทสต์อื่นปิดคนงานหลัง #hOk
tools/test/layout.cjs ทุกหน้า × ขนาดจอ (มือถือแนวตั้ง/นอน · ไอแพด · คอม) ภาพหน้าจอ · SIZES=844x390,1366x800
tools/test/update.cjs ป๊อปอัปมีเวอร์ชันใหม่ (เทียบ VER ใน src/data/farm.js) + เซฟก่อนรีเฟรช
tools/art/            ห้องทำภาพตัวอย่าง (old/ = ของแนวเก่า)
```
- hook ทดสอบ: `window.__kf` (petsPop, penPop, bagPop, granaryPop, cookN, penLogic, wbPop, craftLogic, eggOpen, eggOpen10, achPop, ach, lvUp, ico, petLogic, S, ex, run, exploreLogic, bat, bv, bctx, onBump, battleLogic, openStages, closeStages, startStage, stageLogic, view, home, enterHome, leaveHome, homeLogic, logic, startGame, sync, save)
- ฟาร์ม ในบ้าน แผนที่ด่าน ต่อสู้ ใช้ canvas เดียวกัน (mode: game · home · explore · battle) · แต่ละ view มี `setActive()` ปิดการรับนิ้วตอนไม่ได้ใช้
- ระวัง: คอมเมนต์ `//` กลางบรรทัดกลืนโค้ดที่ตามมา (เคยทำให้ลากฉากพัง) · ใช้ `/* */` ถ้าต้องมีโค้ดต่อท้าย

## ทดสอบก่อน commit
```bash
node tools/test/farm.mjs && node tools/test/pets.mjs && node tools/test/home.mjs && node tools/test/stages.mjs && node tools/test/craft.mjs && node tools/test/island.mjs && node tools/test/expe.mjs && node tools/test/order.mjs && node tools/test/beach.mjs && node tools/test/energy.mjs && node tools/test/mine.mjs && node tools/test/smelt.mjs && node tools/test/bag.mjs && node tools/test/gem.mjs && node tools/test/mshop.mjs && node tools/test/job.mjs && node tools/test/catch.mjs
NODE_PATH=$(npm root -g) node tools/test/smoke.cjs /tmp/kf     # ต้องจบด้วย ✅ ผ่าน
NODE_PATH=$(npm root -g) node tools/test/cloud.cjs /tmp/kfc    # เข้าสู่ระบบ/คลาวด์
NODE_PATH=$(npm root -g) node tools/test/update.cjs /tmp/kfu   # ป๊อปอัปอัปเดต
NODE_PATH=$(npm root -g) node tools/test/home.cjs /tmp/kfh     # ในบ้าน
NODE_PATH=$(npm root -g) node tools/test/battle.cjs /tmp/kfb   # ต่อสู้
NODE_PATH=$(npm root -g) node tools/test/pets.cjs /tmp/kfp     # สัตว์เลี้ยง
NODE_PATH=$(npm root -g) node tools/test/craft.cjs /tmp/kfcr    # โต๊ะช่าง
NODE_PATH=$(npm root -g) node tools/test/expe.cjs /tmp/kfx      # สำรวจ + กวาด
NODE_PATH=$(npm root -g) node tools/test/order.cjs /tmp/kfo      # ออเดอร์รายวัน
NODE_PATH=$(npm root -g) node tools/test/beach.cjs /tmp/kfbe     # 🏖️ ชายหาด + ตกปลา
NODE_PATH=$(npm root -g) node tools/test/energy.cjs /tmp/kfen     # 🪑 นั่ง/นอนเล่น (ไม่มี ⚡)
NODE_PATH=$(npm root -g) node tools/test/pot.cjs /tmp/kfpot     # 🍲 หม้อยักษ์ · น้องหิวมากิน
NODE_PATH=$(npm root -g) node tools/test/job.cjs /tmp/kfjob     # 🐾 งานน้อง: โรงผลิตไม้ · เหมือง
NODE_PATH=$(npm root -g) node tools/test/smelt.cjs /tmp/kfsm     # 🔥 เตาหลอม · อีเต้อ · 💠
NODE_PATH=$(npm root -g) node tools/test/bag.cjs /tmp/kfbag      # 🎒 เป้ · แถบด่วนกินอาหาร
NODE_PATH=$(npm root -g) node tools/test/gem.cjs /tmp/kfgem      # 💎 โต๊ะช่างอัญมณี · เครื่องประดับน้อง
NODE_PATH=$(npm root -g) node tools/test/mshop.cjs /tmp/kfms     # 🪵 ร้านวัตถุดิบ
NODE_PATH=$(npm root -g) node tools/test/catch.cjs /tmp/kfcat    # 🃏 จับภูต + 📖 สมุดการ์ด
NODE_PATH=$(npm root -g) node tools/test/audio.cjs /tmp/kfau      # 🎵 เพลง/เสียง
NODE_PATH=$(npm root -g) node tools/test/worker.cjs /tmp/kfwk   # คนงาน + แตะของ = ไอคอน
NODE_PATH=$(npm root -g) node tools/test/layout.cjs /tmp/kflay  # ทุกจอ (ดูภาพ)
NODE_PATH=$(npm root -g) node tools/test/tut.cjs /tmp/kftut      # 🎓 สอนเล่น: บอทแตะตามลูกศรจนจบ + ข้าม
NODE_PATH=$(npm root -g) node tools/test/newplayer.cjs /tmp/np   # 🧑‍🌾 ไล่เล่นผู้เล่นใหม่ตามเควสถึง Lv 6 (ข้ามเวลา · ขั้นตอนใน tools/test/np/ · log.txt)
grep -rlE "[a-z0-9._-]+@[a-z0-9-]+\.[a-z]{2,}" src index.html && echo "มีอีเมล!"   # ต้องไม่มีผล
```
