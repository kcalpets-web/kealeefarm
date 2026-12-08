module.exports = async H => { const { p, W, ev, modal, shot, tap, st, skip, closeAll, claim, tapObj, tapDeb, arrow, notes } = H;
  const qa = async id => { const s = await st(); if (s.q !== id) { notes.push(`คาดเควส ${id} แต่เป็น ${s.q}`); throw new Error('เควสค้าง: ' + s.q) } if (!(await arrow()) && !s.ok) notes.push(`เควส ${s.q}: ไม่มีลูกศร`); return s };
  const autoOn = () => ev(() => { const a = document.querySelector('[data-bt="auto"]'); if (a && !a.classList.contains('on')) a.click() });
  /* boat */ await qa('boat'); await shot('q-boat'); await ev(() => document.querySelector('#nav [data-tab="adv"]').click()); await W(2500); await shot('boat-cine'); await p.click('.bCine b').catch(() => notes.push('ไม่มีปุ่มข้ามคัตซีนเรือ')); await W(2000); await shot('island-enter');
  /* catch แบบผู้เล่นจริง: เดิน goTo · ชนมอนสเตอร์ = สู้ออโต้ · ภูตป่า = หน้าจับ */
  let caught = false, fights = 0;
  const fight = async tag => { fights++; await W(1200); if (fights === 1) await shot('battle-first'); await autoOn();
    await p.waitForFunction(() => !__kf.bat || !!document.querySelector('#modal.on [data-cg]') || /ผ่านด่าน|แพ้/.test(document.getElementById('modal').innerText), null, { timeout: 200000, polling: 300 }).catch(() => notes.push('สู้นานเกิน ' + tag));
    if (await ev(() => !!document.querySelector('#modal.on [data-cg]'))) { await shot('catch-ask'); await ev(() => document.querySelector('#modal [data-cg]').click()); await W(600); await shot('catch-bar'); await ev(() => document.querySelector('#modal .btn[data-stop]').click()); await W(1300); await shot('catch-result'); caught = caught || (await st()).ok; await W(800) }
    const m = await modal(); if (/แพ้/.test(m)) notes.push(`แพ้: ${tag}`); if (/ผ่านด่าน/.test(m)) await shot('camp-win-' + tag);
    await closeAll(); await p.waitForFunction(() => !__kf.bat, null, { timeout: 20000 }).catch(() => {}); await W(600) };
  const go = async (q, tag) => { for (let k = 0; k < 5; k++) { await ev(q => __kf.iv.goTo(q), q);
      await p.waitForFunction(() => document.getElementById('modal').classList.contains('on') || !!__kf.bat, null, { timeout: 30000 }).catch(() => {});
      if (await ev(() => !!__kf.bat)) { const kind = await ev(() => __kf.bctx.kind + ':' + (__kf.bctx.label || '')); notes.push(`สู้ (${tag}): ${kind}`); await fight(tag); if (kind.startsWith('lead')) return; continue } return } };
  await go({ t: 'node', n: 1, p: [-9.5, 3], y: .5 }, 'แคมป์ 1');
  await go(await ev(() => __kf.iv.targets().find(q => q.id === 'cliff') || { t: 'obs', id: 'cliff', p: [-11, -2.2] }), 'หน้าผา'); await shot('cliff');
  await ev(() => document.querySelector('#modal [data-use]')?.click()); await W(3500); await closeAll();
  if (!(await ev(() => __kf.islLogic.isOpen(__kf.S, 'k1', 'cliff')))) notes.push('เปิดหน้าผาไม่ได้: ' + (await modal()).slice(0, 80));
  const m1 = await ev(() => __kf.iv.mobs().find(m => m.id === 'm1')); if (m1 && !caught) { notes.push('m1 เดินถึงได้: ' + (await ev(m => __kf.islLogic.reachable(__kf.S, 'k1', [m.x, m.z]), m1)));
    await ev(m => { __kf.iv.tp(m.x, m.z + 2.2); __kf.islLogic.reveal(__kf.S, 'k1', m.x, m.z); __kf.iv.fogSync(); __kf.iv.grace(0) }, m1); await W(300); await shot('wild-near'); await p.waitForFunction(() => !!__kf.bat, null, { timeout: 8000 }).catch(() => notes.push('ภูตป่าไม่วิ่งเข้าหา')); if (await ev(() => !!__kf.bat)) await fight('ภูตป่า') }
  const s1 = await st(); notes.push(`หลังจับ: น้อง ${s1.pets} ตัว · การ์ด ${s1.cards} · สู้ ${fights} ครั้ง`); await claim();
  /* กลับฟาร์ม */ await ev(() => { const b = document.querySelector('[data-ih="home"]') || document.querySelector('[data-ih="world"]'); b && b.click() }); await W(2500); await closeAll(); await shot('back-farm');
  if (!(await ev(() => !__kf.isl))) { await ev(() => __kf.islLeave && __kf.islLeave()); await W(2000); notes.push('ปุ่มบ้านบนเกาะไม่พากลับฟาร์ม (ใช้ islLeave)') }
  await claim(); console.log(JSON.stringify(await st()));
  await require(__dirname + '/steps3.cjs')(H);
};
