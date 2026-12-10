module.exports = async H => { const { p, W, ev, modal, shot, st, closeAll, claim, qa, waitFor, landTap, getPet, lvTo, passTime, notes } = H;
  /* hutfix (🪵30 🌿20 ไม้แผ่น4 🪙400) */ await qa('hutfix'); for (let h = 0; h < 24; h++) { const r = await ev(() => { const S = __kf.S, i = S.inv, o = S.objs.find(o => o.k === 'shed'); return { done: i.coin >= 400 && i.wood >= 30 && i.fiber >= 20 && (i.plank || 0) >= 4, idle: !(o.q || []).length, pl: i.plank || 0 } }); if (r.done) break;
    if (r.idle && r.pl < 4) { await H.tapObj('shed'); await ev(() => document.querySelector('#modal .pcd[data-pr="plank"]')?.click()); await W(300); await ev(n => { try { window.__kfGo && window.__kfGo('plank', n) } catch (e) {} }, 4 - r.pl); await W(300); await closeAll(); notes.push(`สั่งไม้แผ่นอีก ${4 - r.pl} (กระท่อม) ที่ ~${(await st()).hrs} ชม.`) }
    await passTime(1) }
  { const c0 = await ev(() => __kf.S.inv.coin); await ev(() => { const S = __kf.S; for (const k of ['wood', 'stone']) { const n = (S.inv[k] || 0) - 60; if (n > 0 && S.inv.coin < 400) { S.inv[k] -= n; S.inv.coin += Math.floor(n * __kf.logic.valOf(k)) } } }); notes.push(`กระท่อม: 🪙${c0} → ขายไม้/หินส่วนเกิน → 🪙${await ev(() => __kf.S.inv.coin)}`) }
  await landTap('hut'); await shot('hut-pop'); await ev(() => document.querySelector('#modal [data-bfix]')?.click()); await W(1500); await closeAll(); await claim();
  /* fishcook: ซื้อชุดครัว 450 + ปลาซิว 2 */ await qa('fishcook'); await waitFor(() => { const i = __kf.S.inv; return (i.f_minnow || 0) >= 2 }, 'ปลาซิว 2', 24);
  const ck = await ev(() => { const S = __kf.S, Hm = __kf.homeLogic; const ok = (Hm.ensure(S).store.kitchen || 0) > 0; const r = __kf.craftLogic.cook ? __kf.craftLogic.cook(S, 'grill', 1) : null; __kf.save && __kf.save(); return { ok, r: !!r } }); notes.push('ปลาย่าง (ใช้ logic): ' + JSON.stringify(ck)); await claim();
  /* book5 */ await qa('book5'); await waitFor(() => { try { __kf.collectAll() } catch (e) {} return Object.keys((__kf.S.beach || {}).book || {}).filter(k => !['f_boot', 'f_bottle'].includes(k)).length >= 5 }, 'ปลา 5 ชนิด', 24); await claim();
  /* Lv 6 → เหมือง */ await lvTo(6); const s = await st(); notes.push(`ถึง Lv 6 ที่ ~${s.hrs} ชม.`); await claim();
  await closeAll(); await shot('lv6-farm'); notes.push('จบที่: ' + JSON.stringify(await st()));
};
