// 시험 대비: 단원, 문제 수, 시간을 정해서 시험처럼 풀고, 끝나면 약한 단원을 알려 준다
(() => {
  const S = MT.store, $ = s => document.querySelector(s);
  const LEVEL = {
    easy: ['🌱 쉽게', [[0, 1], [1, 2], [1, 2], [2, 3], [3, 4]]],
    school: ['🏫 학교 시험처럼', [[1, 2], [2, 3], [2, 3], [3, 4], [4, 'C'], ['C', 'H']]],
    hard: ['🔥 어렵게', [[3, 4], [4, 'C'], ['H'], ['H'], ['H', 'T']]],
    acad: ['🎓 학원 심화', [['T', 'A'], ['A', 'B'], ['B'], ['B'], ['B']]],
  };
  const WEAK = 70; // 정답률이 이보다 낮으면 약한 단원
  let timer = null, pickState = null;
  const pct = (a, b) => Math.round((a / b) * 100);
  const mmss = sec => `${Math.floor(sec / 60)}분 ${String(sec % 60).padStart(2, '0')}초`;
  const unitsOf = grade => MT.curriculum.find(x => x.grade === grade).semesters.flatMap(s => s.units);
  const history = () => (Array.isArray(S.data().prep) ? S.data().prep : []);

  // ---------- 시험 범위 고르기 ----------
  function view() {
    const { header, info } = MT.ui, me = S.me();
    if (!pickState) pickState = { grade: (me && me.grade) || 2, on: new Set(), n: 20, min: 30, lv: 'school' };
    const st = pickState;
    const draw = () => {
      const g = MT.curriculum.find(x => x.grade === st.grade), chosen = unitsOf(st.grade).filter(u => st.on.has(u.id));
      const past = history().slice(-5).reverse();
      MT.ui.app.innerHTML = header('📝 시험 대비', '#/') + `
        <main class="wrap">
          <section class="card form">
            <p class="caption">중간고사, 기말고사, 단원 평가처럼 범위와 시간을 정해서 풀어 봐요. 끝나면 어느 단원을 더 공부하면 좋을지 알려 줘요.</p>
            <label class="f-label">학년</label>${MT.gradeSeg(st.grade)}
            <label class="f-label">시험 범위</label>
            ${g.semesters.map((s, i) => `<div class="prep-sem"><b>${s.name}</b><button class="btn mini" data-all="${i}">${s.units.every(u => st.on.has(u.id)) ? '모두 빼기' : '모두 고르기'}</button></div>
              <div class="prep-units">${s.units.map(u => `<button class="prep-unit${st.on.has(u.id) ? ' on' : ''}" data-u="${u.id}" aria-pressed="${st.on.has(u.id)}">${st.on.has(u.id) ? '✅' : '⬜'} ${u.icon} ${u.title}</button>`).join('')}</div>`).join('')}
            <label class="f-label">난이도</label><div class="seg">${Object.entries(LEVEL).map(([k, v]) => `<button class="seg-btn${st.lv === k ? ' on' : ''}" data-lv="${k}">${v[0]}</button>`).join('')}</div>
            <label class="f-label">문제 수</label><div class="seg">${[10, 20, 30].map(x => `<button class="seg-btn${st.n === x ? ' on' : ''}" data-n="${x}">${x}문제</button>`).join('')}</div>
            <label class="f-label">시간</label><div class="seg">${[0, 20, 30, 45].map(x => `<button class="seg-btn${st.min === x ? ' on' : ''}" data-min="${x}">${x ? `${x}분` : '제한 없음'}</button>`).join('')}</div>
            <p class="f-err" id="pErr" role="alert"></p>
            <button class="btn primary big-btn" id="start">${chosen.length ? `시험 시작 (${chosen.length}단원 · ${Math.max(st.n, chosen.length)}문제)` : '시험 시작'}</button>
          </section>
          ${past.length ? `<section class="card"><h3>지난 시험</h3>${past.map(r => { const names = Object.keys(r.units || {}).filter(info).map(id => info(id).u.title); return `<div class="prep-past"><b>${+r.score || 0}점</b><span>${names.slice(0, 2).join(', ')}${names.length > 2 ? ` 외 ${names.length - 2}단원` : ''}</span><small>${+r.n || 0}문제 · ${String(r.day || '').replace(/[^\d-]/g, '')}</small></div>`; }).join('')}</section>` : ''}
        </main>`;
      const on = (sel, f) => MT.ui.app.querySelectorAll(sel).forEach(b => (b.onclick = () => { const y = window.scrollY; f(b.dataset); draw(); window.scrollTo(0, y); }));
      on('[data-g]', d => { if (st.grade !== +d.g) { st.grade = +d.g; st.on.clear(); } });
      on('[data-u]', d => { if (st.on.has(d.u)) st.on.delete(d.u); else st.on.add(d.u); });
      on('[data-all]', d => { const us = g.semesters[+d.all].units, full = us.every(u => st.on.has(u.id)); us.forEach(u => (full ? st.on.delete(u.id) : st.on.add(u.id))); });
      on('[data-lv]', d => { st.lv = d.lv; });
      on('[data-n]', d => { st.n = +d.n; });
      on('[data-min]', d => { st.min = +d.min; });
      $('#start').onclick = () => {
        if (!chosen.length) { $('#pErr').textContent = '시험 범위를 한 단원 이상 골라 주세요.'; return; }
        // 단원마다 적어도 한 문제는 나오게 한다
        start({ ids: chosen.map(u => u.id), n: Math.max(st.n, chosen.length), min: st.min, lv: st.lv });
      };
    };
    draw();
  }

  // 고른 단원에서 문제를 고르게 뽑는다. 쉬운 문제부터 나온다
  function makeList(cfg) {
    const round = new Set(), specs = LEVEL[cfg.lv][1], ids = MT.shuffle(cfg.ids.slice()), list = [];
    for (let k = 0; k < cfg.n; k++) {
      // 단원마다 쉬운 문제와 어려운 문제가 골고루 나오게 한다
      const step = Math.floor((k * specs.length) / cfg.n);
      list.push({ p: MT.ui.freshProblem(ids[k % ids.length], specs[step], round), no: k });
    }
    return list;
  }

  // ---------- 시험 풀기 ----------
  function start(cfg) {
    const { header, answerUI, judge, useKeypad, padHTML, attachKeypad, speakEl } = MT.ui;
    const list = makeList(cfg), todo = list.map((_, k) => k), begin = Date.now(), end = cfg.min ? begin + cfg.min * 60000 : 0;
    const key = location.hash;
    const left = () => Math.max(0, Math.ceil((end - Date.now()) / 1000));
    const stop = () => { clearInterval(timer); timer = null; };
    const done = late => { stop(); MT.scratch.close(); result(cfg, list, Math.round((Math.min(Date.now(), end || Infinity) - begin) / 1000), late); };
    const tick = () => {
      const el = $('#prepTime');
      if (!el || location.hash !== key) return stop();
      const s = left();
      el.textContent = `⏱️ ${mmss(s)}`;
      el.classList.toggle('hurry', s <= 60);
      if (!s) done(true);
    };
    const draw = () => {
      const { p, no } = list[todo[0]], last = todo.length === 1, word = last ? '채점 🏁' : '다음 ▶';
      MT.ui.app.innerHTML = header('📝 시험 대비', '#/prep') + `
        <main class="wrap">
          <div class="prep-bar"><b>${list.length - todo.length} / ${list.length}문제 풀었어요</b>${end ? `<span id="prepTime" class="prep-time">⏱️ ${mmss(left())}</span>` : '<span id="prepTime" hidden></span>'}</div>
          <div class="prep-track"><i style="width:${pct(list.length - todo.length, list.length)}%"></i></div>
          <section class="card q-card" id="qcard">
            <div class="q-head"><span class="q-num">${no + 1}번</span><span class="q-tag">${MT.ui.unitName(p.uid)}</span>
              <span class="q-tools"><button class="icon-btn" id="memo" title="풀이 메모장" aria-label="풀이 메모장">✏️</button><button class="icon-btn" id="speak" title="읽어 주기" aria-label="읽어 주기">🔊</button></span></div>
            <div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}
            <div class="flag-row"><button class="flag-link" id="flag">🚩 문제가 이상해요</button></div>
          </section>
          <div id="fb"></div>
          <section class="card answer-card">${answerUI(p)}${p.type !== 'choice' && useKeypad() ? padHTML(p, { hint: false, ok: word }) : p.type === 'choice' ? '' : `<div class="row"><button class="btn primary" id="next">${word}</button></div>`}</section>
          <div class="row wrap-row">${last ? '' : '<button class="btn" id="later">⏭️ 나중에 풀기</button>'}<button class="btn ghost" id="quit">시험 끝내기</button></div>
        </main>`;
      $('#speak').onclick = () => speakEl($('#qcard'));
      $('#memo').onclick = () => MT.scratch.toggle();
      $('#flag').onclick = () => MT.extra.flagProblem(p);
      // 실수로 나가면 푼 내용이 사라지므로 한 번 물어본다
      MT.ui.app.querySelectorAll('header.top a').forEach(a => (a.onclick = e => {
        if (!confirm('시험을 그만두고 나갈까요? 지금까지 푼 답은 저장되지 않아요.')) return e.preventDefault();
        stop();
        MT.scratch.close();
        if (a.getAttribute('href') === key) { e.preventDefault(); view(); window.scrollTo(0, 0); }
      }));
      // 틀린 답은 채점 결과에서 어떤 실수였는지 짐작해 알려 준다
      const answer = (ok, typedAns) => { MT.fx.tick(); const it = list[todo[0]]; it.ok = ok; it.why = ok || typedAns == null || !MT.why ? null : MT.why(p, typedAns); todo.shift(); MT.scratch.close(); if (todo.length) draw(); else done(false); };
      if (p.type === 'choice') MT.ui.app.querySelectorAll('.choice').forEach(b => (b.onclick = () => answer(+b.dataset.k === p.answer, MT.ui.typedValue(p, +b.dataset.k))));
      else {
        const next = () => { const ok = judge(p); if (ok === null) { $('#fb').innerHTML = '<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요! 모르겠으면 나중에 풀기를 눌러요.</div></div>'; return; } answer(ok, MT.ui.typedValue(p)); };
        if ($('#next')) $('#next').onclick = next;
        MT.ui.app.querySelectorAll('.answer-card input').forEach((inp, k, all) => inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (k < all.length - 1 && !all[k + 1].value) all[k + 1].focus(); else next(); }));
        if (useKeypad()) attachKeypad(MT.ui.app, { onOk: next });
        else { const f = $('.answer-card input'); if (f && matchMedia('(pointer: fine)').matches) f.focus(); }
      }
      if ($('#later')) $('#later').onclick = () => { todo.push(todo.shift()); MT.scratch.close(); draw(); };
      $('#quit').onclick = () => { if (confirm(`아직 풀지 않은 문제가 ${todo.length}개 있어요. 시험을 끝내고 채점할까요?`)) done(false); };
      window.scrollTo(0, 0);
    };
    stop();
    draw();
    if (end) timer = setInterval(tick, 500);
  }

  // ---------- 채점 결과와 약한 단원 ----------
  function result(cfg, list, sec, late) {
    const { header, stepsHTML, answerText, info, unitName } = MT.ui;
    const units = {};
    // 시간이 모자라 풀지 못한 문제는 점수에서는 틀린 것으로 세지만, 공부 기록과 오답노트에는 넣지 않는다
    for (const { p, ok } of list) {
      const u = (units[p.uid] = units[p.uid] || [0, 0]);
      u[1]++;
      if (ok) u[0]++;
      if (ok !== undefined) { S.record(p.uid, ok, p); MT.ui.tuneSkill(p, ok); }
    }
    const right = list.filter(x => x.ok).length, wrong = list.filter(x => x.ok === false).length, empty = list.length - right - wrong, score = pct(right, list.length);
    const d = S.data();
    d.prep = [...history(), { day: S.dayKey(), t: Date.now(), n: list.length, score, sec, units }].slice(-20);
    S.recordExam('prep', score);
    if (score >= 90) setTimeout(MT.fx.celebrate, 200);
    const rows = Object.entries(units).map(([id, [a, b]]) => ({ id, a, b, r: pct(a, b) })).sort((x, y) => x.r - y.r), weak = rows.filter(x => x.r < WEAK);
    const msg = score >= 90 ? '시험 준비가 잘 되었어요! 🏆' : score >= 70 ? '조금만 더 하면 완벽해요! 👏' : '약한 단원부터 차근차근 해 봐요 🌱';
    MT.ui.app.innerHTML = header('📝 시험 결과', '#/prep') + `
      <main class="wrap">
        <section class="card result"><div class="score">${score}<small>점</small></div><h2>${late ? '⏰ 시간이 다 됐어요!' : msg}</h2>
          <p>${list.length}문제 중 <b>${right}</b>문제 정답 · 걸린 시간 ${mmss(sec)}${empty ? ` · 풀지 않은 문제 ${empty}개` : ''}</p>
          ${wrong ? '<p class="note-saved">📝 틀린 문제는 오답노트에 저장했어요.</p>' : ''}</section>
        <section class="card"><h3>단원별 결과</h3>
          ${rows.map(x => `<div class="prep-row${x.r < WEAK ? ' weak' : ''}"><span class="prep-name">${info(x.id).u.icon} ${unitName(x.id)}</span><b>${x.a} / ${x.b}</b><div class="prep-track"><i style="width:${x.r}%"></i></div></div>`).join('')}
          ${rows.some(x => x.b < 3) ? '<p class="caption">문제가 한두 개뿐인 단원은 결과가 정확하지 않을 수 있어요. 문제 수를 늘리면 더 정확해져요.</p>' : ''}</section>
        ${weak.length ? `<section class="card"><h3>💡 더 공부하면 좋은 단원</h3>
          ${weak.map(x => `<div class="prep-weak"><b>${unitName(x.id)}</b><span><a class="btn mini" href="#/unit/${x.id}/learn">📖 개념</a><a class="btn mini" href="#/unit/${x.id}/practice/auto">✏️ 연습</a></span></div>`).join('')}
          <button class="btn primary" id="weakAgain">약한 단원만 다시 시험 보기</button></section>` : '<section class="card"><h3>💪 약한 단원이 없어요!</h3><p>모든 단원에서 정답률이 70%를 넘었어요. 더 어려운 시험에도 도전해 봐요.</p></section>'}
        <div class="row wrap-row"><button class="btn primary" id="again">🔁 같은 범위로 새 시험</button><a class="btn ghost" href="#/prep" id="back">범위 다시 고르기</a></div>
        <h2 class="sec-title">채점 결과</h2>
        ${list.map(({ p, ok, no, why }) => `<div class="exam-item ${ok ? 'ok' : 'no'}"><div class="ei-head"><b>${ok ? '⭕' : ok === false ? '❌' : '➖'} ${no + 1}번</b><small>${unitName(p.uid)}${ok === undefined ? ' · 풀지 않았어요' : ''}</small></div>
          <div class="ei-q">${p.q}</div>${ok ? '' : `${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}${MT.ui.whyBox(why)}<details><summary>풀이와 정답 보기</summary>${stepsHTML(p)}<div class="answer-line">정답: <b>${answerText(p)}</b></div></details>`}</div>`).join('')}
      </main>`;
    $('#again').onclick = () => start(cfg);
    // 주소가 그대로라서 화면만 다시 그린다
    MT.ui.app.querySelectorAll('a[href="#/prep"]').forEach(a => (a.onclick = e => { e.preventDefault(); view(); window.scrollTo(0, 0); }));
    if ($('#weakAgain')) $('#weakAgain').onclick = () => start({ ...cfg, ids: weak.map(x => x.id), n: Math.min(cfg.n, Math.max(10, weak.length * 3)) });
    MT.ui.checkBadges();
    window.scrollTo(0, 0);
  }

  // #/prep/5처럼 학년을 붙이면 그 학년이 골라져 있다
  MT.routes.prep = h => {
    clearInterval(timer);
    const g = +h[1];
    if (MT.curriculum.some(x => x.grade === g) && (!pickState || pickState.grade !== g)) pickState = { on: new Set(), n: 20, min: 30, lv: 'school', ...pickState, grade: g };
    if (pickState && ![...pickState.on].every(id => unitsOf(pickState.grade).some(u => u.id === id))) pickState.on.clear();
    view();
  };
})();
