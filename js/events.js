// 오늘의 미션, 출석 보상, 이벤트(주말 먹이 2배, 연속 정답, 행운 클로버, 행운 단원)
(() => {
  const S = MT.store;
  const U = () => MT.ui;
  const toast = h => U() && U().toast(h, 3000);

  // ---------- 날짜로 정해지는 무작위 (같은 날 같은 프로필이면 같은 결과) ----------
  const seedOf = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  const rng = seed => () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ---------- 미션 목록 ----------
  // key: 무엇을 세는지, goals: 날마다 고르는 목표 수, food: 보상 먹이
  const POOL = [
    { id: 'first', key: 'first', goals: [10, 15, 20], food: 5, text: n => `✅ 문제 ${n}개를 한 번에 맞히기` },
    { id: 'combo', key: 'combo', goals: [5, 7, 10], food: 6, text: n => `🔥 ${n}문제 연속으로 한 번에 맞히기` },
    { id: 'units', key: 'units', goals: [2, 3], food: 5, text: n => `🗺️ 서로 다른 단원 ${n}곳에서 문제 풀기` },
    { id: 'deep', key: 'deep', goals: [1], food: 8, text: () => '👑 심화나 최상위 단계 한 판 끝내기' },
    { id: 'star3', key: 'star3', goals: [1, 2], food: 6, text: n => `⭐ 연습 문제에서 별 3개 ${n}번 받기` },
    { id: 'drill', key: 'drill', goals: [1, 2], food: 4, text: n => `⚡ 계산 연습 ${n}번 하기` },
    { id: 'exam', key: 'exam', goals: [1], food: 6, text: () => '📋 단원 평가나 학기 총정리 1번 보기' },
    { id: 'review', key: 'review', goals: [2, 3], food: 5, text: n => `📝 오답노트 문제 ${n}개 다시 맞히기`, need: d => d.wrong.length >= 2 },
    { id: 'learn', key: 'learn', goals: [1], food: 4, text: () => '📖 개념 배우기를 끝까지 보기' },
    { id: 'today', key: 'today', goals: [1], food: 5, text: () => '☀️ 오늘의 학습 끝내기' },
    { id: 'auto', key: 'auto', goals: [1], food: 6, text: () => '🎯 맞춤 연습 한 판 끝내기' },
    { id: 'contest', key: 'contest', goals: [1], food: 8, text: () => '🧠 경시·추론 문제 한 판 끝내기' },
    { id: 'lucky', key: 'lucky', goals: [3, 5], food: 6, text: n => `🍀 오늘의 행운 단원에서 ${n}문제 맞히기` },
  ];
  const ATT = [3, 3, 5, 5, 7, 7, 10];
  const BOX_FOOD = 5;

  const myUnits = () => { const me = S.me(), g = MT.curriculum.find(x => x.grade === (me && me.grade)) || MT.curriculum[0]; return g.semesters.flatMap(s => s.units); };

  // 오늘의 상태: 날짜가 바뀌면 새 미션을 뽑는다
  function today() {
    const d = S.data(), t = S.dayKey(), me = S.me();
    d.ev = d.ev || {};
    const ev = d.ev;
    if (ev.day !== t) {
      const r = rng(seedOf(t + (me ? me.id : '')));
      const pool = POOL.filter(m => !m.need || m.need(d)), list = [];
      while (list.length < 3 && pool.length) { const m = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({ id: m.id, goal: m.goals[Math.floor(r() * m.goals.length)] }); }
      const us = myUnits();
      Object.assign(ev, { day: t, list, prog: {}, units: [], claimed: [], box: false, combo: 0, lucky: us[Math.floor(r() * us.length)].id });
      S.save();
    }
    return ev;
  }
  const def = id => POOL.find(m => m.id === id);
  const prog = (ev, m) => Math.min(m.goal, ev.prog[def(m.id).key] || 0);
  const done = (ev, m) => prog(ev, m) >= m.goal;
  const weekend = () => [0, 6].includes(new Date().getDay());

  // 진행도 올리기. 미션을 막 끝냈으면 알려 준다
  function bump(key, n = 1, max = false) {
    if (!S.me()) return;
    const ev = today(), before = ev.list.filter(m => done(ev, m)).length;
    ev.prog[key] = max ? Math.max(ev.prog[key] || 0, n) : (ev.prog[key] || 0) + n;
    S.save();
    const after = ev.list.filter(m => done(ev, m));
    if (after.length > before) setTimeout(() => toast(`🎯 미션 완료! <b>${after.length}/3</b> · <a href="#/mission">먹이 받으러 가기</a>`), 900);
  }

  // ---------- 기록 함수에 이벤트 붙이기 ----------
  const rec = S.record;
  S.record = (uid, firstTry, p) => {
    rec(uid, firstTry, p);
    if (!S.me()) return;
    const ev = today(), d = S.data();
    if (uid !== 'contest' && !ev.units.includes(uid)) { ev.units.push(uid); bump('units', ev.units.length, true); }
    if (!firstTry) { ev.combo = 0; S.save(); return; }
    let bonus = 0, msg = [];
    ev.combo = (ev.combo || 0) + 1;
    bump('first');
    bump('combo', ev.combo, true);
    if (weekend()) bonus += 1;
    if (uid === ev.lucky) { bonus += 1; bump('lucky'); }
    if (ev.combo % 5 === 0) { bonus += 2; msg.push(`🔥 ${ev.combo}연속 정답! 먹이 +2`); }
    if (Math.random() < 0.05) { bonus += 3; msg.push('🍀 행운 클로버! 먹이 +3'); }
    d.pet.food += bonus;
    S.save();
    if (msg.length) setTimeout(() => toast(msg.join('<br>')), 700);
  };
  const rw = S.reviewWrong;
  S.reviewWrong = (id, firstTry) => { const r = rw(id, firstTry); if (firstTry && r) bump('review'); return r; };
  const rd = S.recordDrill;
  S.recordDrill = (...a) => { const r = rd(...a); bump('drill'); return r; };
  const re = S.recordExam;
  S.recordExam = (...a) => { re(...a); bump('exam'); };

  // ---------- 출석: 하루 처음 들어오면 먹이 ----------
  function checkIn() {
    if (!S.me()) return;
    const d = S.data(); d.ev = d.ev || {};
    const att = (d.ev.att = d.ev.att || { last: '', run: 0 }), t = S.dayKey();
    if (att.last === t) return;
    att.run = att.last === S.addDays(t, -1) && att.run < 7 ? att.run + 1 : 1;
    att.last = t;
    const food = ATT[att.run - 1];
    d.pet.food += food;
    let extra = '';
    if (att.run === 7) { const tr = MT.petApi.giveTreasure(); if (tr) extra = `<br>🎁 7일 출석 보물: ${tr[0]} ${tr[1]}`; else { d.pet.food += 10; extra = '<br>🎁 7일 출석 보너스 먹이 +10'; } }
    S.save();
    setTimeout(() => toast(`📅 출석 ${att.run}일째! 먹이 <b>+${food}</b>${extra}`), 400);
  }

  // ---------- 홈 화면 카드 ----------
  function homeCard() {
    if (!S.me()) return '';
    const ev = today(), n = ev.list.filter(m => done(ev, m)).length, ready = ev.list.filter(m => done(ev, m) && !ev.claimed.includes(m.id)).length + (n === 3 && ev.claimed.length === 3 && !ev.box ? 1 : 0);
    return `<a class="card mission-card" href="#/mission">
      <span class="mc-icon">🎯</span>
      <span class="mc-body"><b>오늘의 미션 ${n}/3</b>${ready ? ` <span class="mc-dot">받을 보상 ${ready}개!</span>` : ''}
        <small>${weekend() ? '🎉 주말 이벤트: 먹이 2배! · ' : ''}🍀 행운 단원: ${U().unitName(ev.lucky)}</small>
        <span class="pbar"><span style="width:${(n / 3) * 100}%"></span></span></span>
    </a>`;
  }

  // ---------- 미션 화면 ----------
  MT.routes.mission = () => {
    const draw = () => {
      const ev = today(), d = S.data(), att = (d.ev.att || { run: 0 }), n = ev.list.filter(m => done(ev, m)).length;
      U().app.innerHTML = U().header('🎯 미션과 이벤트', '#/') + `
        <main class="wrap">
          <section class="card">
            <h2 class="sec-title">📅 출석 보상 <small class="cnt">${att.run}일째</small></h2>
            <div class="att">${ATT.map((f, i) => `<div class="att-day${i < att.run ? ' on' : ''}"><small>${i + 1}일</small><span>${i === 6 ? '🎁' : '🍎'}</span><b>+${f}</b></div>`).join('')}</div>
            <p class="caption">하루에 한 번 들어오면 먹이를 받아요. 7일 연속이면 보물 아이템도 받아요. 하루를 빠지면 1일부터 다시 시작해요.</p>
          </section>
          <h2 class="sec-title">🎯 오늘의 미션 <small class="cnt">${n}/3</small></h2>
          <div class="missions">${ev.list.map(m => { const p = prog(ev, m), D = def(m.id), got = ev.claimed.includes(m.id);
            return `<div class="card mission${done(ev, m) ? ' done' : ''}">
              <div class="m-text"><b>${D.text(m.goal)}</b><small>${p} / ${m.goal}</small><span class="pbar"><span style="width:${(p / m.goal) * 100}%"></span></span></div>
              ${got ? '<span class="m-got">받았어요 ✅</span>' : `<button class="btn ${done(ev, m) ? 'primary' : ''}" data-claim="${m.id}" ${done(ev, m) ? '' : 'disabled'}>🍎 +${D.food}</button>`}
            </div>`; }).join('')}</div>
          <div class="card treasure${ev.box ? ' opened' : ''}">
            <span class="t-box">${ev.box ? '📭' : '🎁'}</span>
            <div><b>보물 상자</b><small>${ev.box ? '오늘 보물 상자를 열었어요. 내일 또 만나요!' : '미션 3개의 보상을 모두 받으면 열 수 있어요. 보물 아이템 + 먹이 5개'}</small></div>
            ${ev.box ? '' : `<button class="btn primary" id="openBox" ${ev.claimed.length === 3 ? '' : 'disabled'}>열기</button>`}
          </div>
          <h2 class="sec-title">🎉 이벤트</h2>
          <ul class="events">
            <li class="${weekend() ? 'on' : ''}"><span>🎉</span><div><b>주말 먹이 2배</b><small>토요일·일요일에는 한 번에 맞힐 때 먹이를 2개 받아요.${weekend() ? ' <b>지금 진행 중!</b>' : ''}</small></div></li>
            <li class="on"><span>🍀</span><div><b>오늘의 행운 단원: ${U().unitName(ev.lucky)}</b><small>이 단원 문제를 한 번에 맞히면 먹이 +1개 더! <a class="link" href="#/unit/${ev.lucky}">풀러 가기</a></small></div></li>
            <li class="on"><span>🔥</span><div><b>연속 정답 보너스</b><small>5문제 연속으로 한 번에 맞힐 때마다 먹이 +2개 (지금 ${ev.combo || 0}연속)</small></div></li>
            <li class="on"><span>☘️</span><div><b>행운 클로버</b><small>한 번에 맞히면 가끔 행운 클로버가 나와서 먹이 +3개!</small></div></li>
          </ul>
          <div class="row wrap-row"><a class="btn primary" href="#/pet">🐣 먹이 주러 가기 (🍎 ${d.pet.food}개)</a></div>
        </main>`;
      U().app.querySelectorAll('[data-claim]').forEach(b => (b.onclick = () => {
        const m = ev.list.find(x => x.id === b.dataset.claim);
        if (!m || !done(ev, m) || ev.claimed.includes(m.id)) return;
        ev.claimed.push(m.id); d.pet.food += def(m.id).food; S.save();
        MT.fx.right(); toast(`🍎 먹이 <b>+${def(m.id).food}</b>!`); draw();
      }));
      const ob = document.getElementById('openBox');
      if (ob) ob.onclick = () => {
        if (ev.box || ev.claimed.length < 3) return;
        ev.box = true; d.pet.food += BOX_FOOD;
        const tr = MT.petApi.giveTreasure();
        if (!tr) d.pet.food += 10;
        S.save(); MT.fx.celebrate();
        toast(tr ? `🎁 보물 <b>${tr[0]} ${tr[1]}</b>${MT.p(tr[1], '을/를')} 얻었어요! 먹이 +${BOX_FOOD}` : `🎁 보물을 모두 모았어요! 먹이 +${BOX_FOOD + 10}`, 4000);
        draw();
      };
    };
    draw();
  };

  MT.ev = { bump, checkIn, homeCard, today };
})();
