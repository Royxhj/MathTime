// 문제 신고, 부모님 잠금, 공부 시간 알림, 둘이서 대결, 캐릭터 키우기
(() => {
  const S = MT.store;
  const U = () => MT.ui; // app.js가 채워 준다
  const $ = s => U().app.querySelector(s);
  MT.routes = MT.routes || {};

  // ======================================================================
  // 🚩 문제 신고
  // ======================================================================
  const REASONS = ['답이 틀린 것 같아요', '문제가 이상해요', '그림이 이상해요', '설명이 어려워요', '기타'];
  function flag(item) {
    const box = document.createElement('div');
    box.className = 'modal-bg';
    box.innerHTML = `<div class="modal" role="dialog" aria-label="문제 신고"><h3>🚩 무엇이 이상한가요?</h3>
      <div class="reasons">${REASONS.map((r, i) => `<button class="seg-btn" data-r="${i}">${r}</button>`).join('')}</div>
      <textarea id="flagMemo" class="f-input" rows="2" maxlength="200" placeholder="더 하고 싶은 말 (안 써도 돼요)"></textarea>
      <div class="row"><button class="btn ghost" data-x="1">취소</button><button class="btn primary" id="flagSend" disabled>보내기</button></div></div>`;
    document.body.appendChild(box);
    let reason = null;
    box.addEventListener('click', e => {
      const r = e.target.closest('[data-r]');
      if (r) { reason = REASONS[+r.dataset.r]; box.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', b === r)); box.querySelector('#flagSend').disabled = false; }
      if (e.target.dataset.x || e.target === box) box.remove();
    });
    box.querySelector('#flagSend').onclick = () => {
      const me = S.me();
      S.addReport({ reason, memo: box.querySelector('#flagMemo').value.trim(), who: me ? me.name : '', ...item });
      box.remove();
      U().toast('🚩 알려 줘서 고마워요! 부모님이 설정에서 볼 수 있어요.');
    };
  }
  // 문제 신고에 남길 내용: 글자만 (그림은 빼서 가볍게)
  const plain = html => String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, '[그림]').replace(/<span class="frac"><span class="fn">([^<]*)<\/span><span class="fd">([^<]*)<\/span><\/span>/g, '$1/$2').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const flagProblem = p => flag({ kind: '문제', unit: p.uid ? U().unitName(p.uid) : '', text: plain(p.q), answer: plain(U().answerText(p)) });
  const flagSlide = (id, i, title) => flag({ kind: '개념 설명', unit: U().unitName(id), text: `${i + 1}장 · ${plain(title)}` });
  const reportsText = () => S.reports().map((r, i) => `${i + 1}. [${r.kind}] ${r.unit} — ${r.reason}${r.memo ? ` (${r.memo})` : ''}\n   ${r.text}${r.answer ? ` / 앱의 정답: ${r.answer}` : ''}\n   ${r.at.slice(0, 16).replace('T', ' ')} ${r.who || ''}`).join('\n\n');

  // ======================================================================
  // 🔒 부모님 잠금: 4자리 비밀번호. 한 번 풀면 앱을 닫을 때까지 열려 있다
  // ======================================================================
  const LOCKED = ['settings', 'report', 'profile'];
  const unlocked = () => sessionStorage.getItem('mt-unlock') === '1';
  const hash = pin => { let h = 7; for (const c of 'mathtime:' + pin) h = (h * 31 + c.charCodeAt(0)) >>> 0; return String(h); };
  const hasPin = () => !!S.settings().pin;
  function guard(h) {
    if (!hasPin() || unlocked() || !LOCKED.includes(h[0])) return false;
    if (h[0] === 'profile' && h[1] !== 'edit') return false; // 새 프로필 만들기는 열어 둔다
    pinScreen('부모님 확인', '설정과 리포트는 부모님 비밀번호가 필요해요.', pin => {
      if (hash(pin) !== S.settings().pin) return false;
      sessionStorage.setItem('mt-unlock', '1');
      return true;
    });
    return true;
  }
  // 숫자 4개를 받는 화면. check(pin) → true면 원래 화면으로
  function pinScreen(title, msg, check, back = '#/') {
    let pin = '';
    const draw = (err = '') => {
      U().app.innerHTML = U().header(`🔒 ${title}`, back) + `
        <main class="wrap"><section class="card result">
          <p>${msg}</p>
          <div class="pin-dots">${[0, 1, 2, 3].map(i => `<span class="${i < pin.length ? 'on' : ''}"></span>`).join('')}</div>
          <p class="f-err">${err}</p>
          <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(k => (k ? `<button class="key" data-k="${k}">${k}</button>` : '<span></span>')).join('')}</div>
          ${hasPin() && check.forgot !== false ? '<p><button class="btn mini ghost" id="forgot">비밀번호를 잊었어요</button></p>' : ''}
        </section></main>`;
      U().app.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => {
        const k = b.dataset.k;
        if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
        if (pin.length === 4) {
          const ok = check(pin);
          if (ok) { route(); return; }
          pin = '';
          return draw('비밀번호가 맞지 않아요.');
        }
        draw();
      }));
      const fg = $('#forgot');
      if (fg) fg.onclick = forgotPin;
    };
    draw();
  }
  // 비밀번호를 잊었을 때: 어른용 계산 문제를 맞히면 잠금을 끈다
  function forgotPin() {
    const a = MT.R(13, 49), b = MT.R(13, 49);
    const v = prompt(`부모님 확인 문제예요.\n${a} × ${b} = ?\n맞히면 비밀번호 잠금이 꺼져요.`);
    if (v === null) return;
    if (Number(v) === a * b) { S.setSetting('pin', ''); sessionStorage.setItem('mt-unlock', '1'); U().toast('🔓 잠금을 껐어요. 설정에서 새 비밀번호를 정해 주세요.'); route(); }
    else alert('답이 맞지 않아요.');
  }
  function setPin() {
    let first = null;
    const ask = () => pinScreen('비밀번호 정하기', first ? '한 번 더 눌러 주세요.' : '새 비밀번호 4자리를 눌러 주세요.', pin => {
      if (!first) { first = pin; ask(); return false; }
      if (pin !== first) { first = null; U().toast('두 번 누른 비밀번호가 달라요. 처음부터 다시 해 주세요.'); ask(); return false; }
      S.setSetting('pin', hash(pin));
      sessionStorage.setItem('mt-unlock', '1');
      U().toast('🔒 비밀번호를 정했어요.');
      location.hash = '#/settings';
      return true;
    }, '#/settings');
    ask();
  }
  const route = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

  // ======================================================================
  // ⏰ 공부 시간 알림: 문제·설명 화면에 머문 시간을 세다가 쉬자고 알려 준다
  // ======================================================================
  const STUDY = /^#\/(unit|today|wrong|drill|exam|battle)/;
  let studySec = +sessionStorage.getItem('mt-study') || 0;
  setInterval(() => {
    const limit = +(S.settings().breakMin || 0);
    if (!limit || document.visibilityState !== 'visible' || !STUDY.test(location.hash) || document.getElementById('breakBox')) return;
    studySec++;
    if (studySec % 10 === 0) sessionStorage.setItem('mt-study', studySec);
    if (studySec >= limit * 60) showBreak(limit);
  }, 1000);
  function showBreak(limit) {
    const tips = ['🙆 두 팔을 머리 위로 쭉 뻗어 보세요', '👀 창밖 먼 곳을 20초 동안 바라봐요', '💧 물 한 잔 마시고 와요', '🤸 일어나서 제자리 뛰기 10번!', '🔄 목을 천천히 한 바퀴 돌려요'];
    const box = document.createElement('div');
    box.id = 'breakBox';
    box.className = 'modal-bg';
    box.innerHTML = `<div class="modal break"><div class="big-emoji">🧘</div><h2>${limit}분 동안 열심히 했어요!</h2><p>잠깐 쉬어 볼까요?</p><p class="b-tip">${MT.pick(tips)}</p>
      <p class="caption" id="bwait">5초 뒤에 계속할 수 있어요</p><div class="row"><button class="btn primary" id="bgo" disabled>다 쉬었어요 ▶</button></div></div>`;
    document.body.appendChild(box);
    let w = 5;
    const t = setInterval(() => { w--; const el = box.querySelector('#bwait'); if (el) el.textContent = w > 0 ? `${w}초 뒤에 계속할 수 있어요` : ''; if (w <= 0) { clearInterval(t); box.querySelector('#bgo').disabled = false; } }, 1000);
    box.querySelector('#bgo').onclick = () => { studySec = 0; sessionStorage.setItem('mt-study', 0); box.remove(); };
  }

  // ======================================================================
  // ⚔️ 둘이서 대결: 같은 문제를 차례로 풀고 맞힌 수를 겨룬다
  // ======================================================================
  const ROUNDS = 5;
  MT.routes.battle = () => {
    const profs = S.profiles();
    const st = { p1: profs[0] ? profs[0].name : '1번', p2: profs[1] ? profs[1].name : '2번', grade: (S.me() && S.me().grade) || 3, unit: 'mix' };
    const draw = () => {
      const g = MT.curriculum.find(x => x.grade === st.grade);
      const units = g.semesters.flatMap(s => s.units);
      U().app.innerHTML = U().header('⚔️ 둘이서 대결', '#/') + `
        <main class="wrap"><section class="card form">
          <p>같은 문제를 한 사람씩 차례로 풀어요. 상대가 푸는 동안에는 화면을 보지 않기! 🙈 ${ROUNDS}문제 중 더 많이 맞힌 사람이 이겨요.</p>
          <label class="f-label">🔵 첫 번째 사람</label><input id="bp1" class="f-input" maxlength="10" value="${U().esc(st.p1)}">
          <label class="f-label">🔴 두 번째 사람</label><input id="bp2" class="f-input" maxlength="10" value="${U().esc(st.p2)}">
          <label class="f-label">학년</label><div class="seg">${[2, 3, 4, 5, 6].map(x => `<button class="seg-btn${st.grade === x ? ' on' : ''}" data-g="${x}">${x}학년</button>`).join('')}</div>
          <label class="f-label">단원</label><select id="bunit" class="f-input"><option value="mix">🎲 학년 전체 섞기</option>${units.map(u => `<option value="${u.id}"${u.id === st.unit ? ' selected' : ''}>${u.title}</option>`).join('')}</select>
          <div class="row"><button class="btn primary" id="bgo">⚔️ 대결 시작!</button></div>
        </section></main>`;
      $('#bp1').oninput = e => (st.p1 = e.target.value);
      $('#bp2').oninput = e => (st.p2 = e.target.value);
      U().app.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => { st.grade = +b.dataset.g; st.unit = 'mix'; draw(); }));
      $('#bunit').onchange = e => (st.unit = e.target.value);
      $('#bgo').onclick = () => startBattle({ ...st, p1: st.p1.trim() || '1번', p2: st.p2.trim() || '2번', units });
    };
    draw();
  };
  function startBattle(cfg) {
    const names = [cfg.p1, cfg.p2], score = [0, 0];
    let round = 0, turn = 0, p = null, got = [false, false];
    const newProblem = () => {
      const id = MT.units[cfg.unit] ? cfg.unit : MT.pick(cfg.units).id;
      p = MT.units[id].problem(MT.R(1, 3));
      p.uid = id;
      got = [false, false];
    };
    const handOver = () => {
      U().app.innerHTML = U().header('⚔️ 둘이서 대결', '#/battle') + `
        <main class="wrap"><section class="card result">
          <div class="big-emoji">${turn ? '🔴' : '🔵'}</div><h2>${U().esc(names[turn])} 차례예요!</h2>
          <p>${round + 1}번째 문제 · 점수 🔵 ${score[0]} : ${score[1]} 🔴</p>
          ${turn ? `<p>${U().esc(names[0])}, 기기를 ${U().esc(names[1])}에게 넘겨 주세요.</p>` : ''}
          <div class="row"><button class="btn primary" id="ready">준비됐어요 ▶</button></div>
        </section></main>`;
      $('#ready').onclick = play;
    };
    const play = () => {
      U().app.innerHTML = U().header(`${turn ? '🔴' : '🔵'} ${U().esc(names[turn])} 차례`, '#/battle') + `
        <main class="wrap">
          <section class="card q-card"><div class="q-head"><span class="q-num">${round + 1} / ${ROUNDS}</span><span class="q-tag">${U().unitName(p.uid)}</span></div>
            <div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}</section>
          <section class="card answer-card">${U().answerUI(p)}${p.type !== 'choice' && U().useKeypad() ? U().padHTML(p, { hint: false, ok: '이걸로 ✔' })
            : `<div class="row">${p.type === 'choice' ? '' : '<button class="btn primary" id="bdone">이걸로 할래요 ✔</button>'}</div>`}</section>
          <div id="fb"></div>
        </main>`;
      const done = ok => {
        got[turn] = ok;
        MT.fx.tick();
        if (turn === 0) { turn = 1; handOver(); } else reveal();
      };
      if (p.type === 'choice') U().app.querySelectorAll('.choice').forEach(b => (b.onclick = () => done(+b.dataset.k === p.answer)));
      else {
        const submit = () => { const ok = U().judge(p); if (ok === null) { $('#fb').innerHTML = '<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요!</div></div>'; return; } done(ok); };
        if ($('#bdone')) $('#bdone').onclick = submit;
        if (U().useKeypad()) U().attachKeypad(U().app, { onOk: submit });
      }
      window.scrollTo(0, 0);
    };
    const reveal = () => {
      got.forEach((g, i) => { if (g) score[i]++; });
      if (got[0] || got[1]) MT.fx.right(); else MT.fx.wrong();
      U().app.innerHTML = U().header('⚔️ 결과 공개', '#/battle') + `
        <main class="wrap">
          <section class="card"><div class="q-text">${p.q}</div><div class="answer-line">정답: <b>${U().answerText(p)}</b></div>
            <div class="vs"><div class="${got[0] ? 'win' : ''}">🔵 ${U().esc(names[0])}<b>${got[0] ? '⭕' : '❌'}</b></div><div class="${got[1] ? 'win' : ''}">🔴 ${U().esc(names[1])}<b>${got[1] ? '⭕' : '❌'}</b></div></div>
            <p class="lead">점수 🔵 ${score[0]} : ${score[1]} 🔴</p>
            <details><summary>풀이 보기</summary>${U().stepsHTML(p)}</details>
            <div class="row"><button class="btn primary" id="bnext">${round + 1 < ROUNDS ? '다음 문제 ▶' : '최종 결과 🏁'}</button></div></section>
        </main>`;
      $('#bnext').onclick = () => { round++; turn = 0; if (round < ROUNDS) { newProblem(); handOver(); } else final(); };
    };
    const final = () => {
      const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1;
      MT.fx.celebrate();
      U().app.innerHTML = U().header('⚔️ 최종 결과', '#/battle') + `
        <main class="wrap"><section class="card result">
          <div class="big-emoji">${w < 0 ? '🤝' : '🏆'}</div><h2>${w < 0 ? '비겼어요! 둘 다 최고!' : `${U().esc(names[w])} 승리!`}</h2>
          <p class="score-vs">🔵 ${score[0]} : ${score[1]} 🔴</p>
          <div class="row wrap-row"><button class="btn primary" id="bagain">🔁 한 번 더</button><a class="btn" href="#/battle">설정 바꾸기</a><a class="btn ghost" href="#/">🏠 처음으로</a></div>
        </section></main>`;
      $('#bagain').onclick = () => startBattle(cfg);
    };
    newProblem();
    handOver();
  }

  // ======================================================================
  // 🐣 캐릭터 키우기: 문제를 맞히면 먹이를 받고, 먹이를 주면 자란다
  // ======================================================================
  const STAGES = [[1, '🥚', '알'], [2, '🐣', '아기 새'], [4, '🐥', '병아리'], [7, '🦉', '부엉이'], [10, '🦅', '독수리'], [14, '🐉', '용']];
  const ITEMS = [[2, '🎀', '리본'], [3, '🧢', '모자'], [5, '🕶️', '선글라스'], [6, '🎓', '학사모'], [8, '👑', '왕관'], [12, '🪄', '요술봉']];
  const need = lv => lv * 30;
  // '로/으로': 받침이 없거나 ㄹ 받침이면 '로'
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xac00, b = c >= 0 && c < 11172 ? c % 28 : 0; return w + (b === 0 || b === 8 ? '로' : '으로'); };
  const stageOf = lv => STAGES.filter(s => lv >= s[0]).pop();
  const petOf = () => S.data().pet;
  MT.petChip = () => { const pet = petOf(), s = stageOf(pet.level); return `<a class="pet-chip" href="#/pet" aria-label="내 캐릭터">${s[1]}${pet.wear || ''}<small>Lv.${pet.level}</small></a>`; };
  MT.routes.pet = () => {
    const pet = petOf();
    const draw = (msg = '') => {
      const s = stageOf(pet.level), next = STAGES.find(x => x[0] > pet.level);
      U().app.innerHTML = U().header('🐣 내 캐릭터', '#/') + `
        <main class="wrap">
          <section class="card result pet">
            <div class="pet-big">${s[1]}<span class="pet-wear">${pet.wear || ''}</span></div>
            <h2>${s[2]} · Lv.${pet.level}</h2>
            <div class="g-line"><span>경험치 ${pet.xp} / ${need(pet.level)}</span><div class="pbar"><div style="width:${(pet.xp / need(pet.level)) * 100}%"></div></div></div>
            <p>🍎 먹이 <b>${pet.food}</b>개 ${next ? `· Lv.${next[0]}${MT.p(next[0], '이/가')} 되면 ${next[1]} ${ro(next[2])} 자라요` : '· 가장 크게 자랐어요!'}</p>
            <p class="f-err">${msg}</p>
            <div class="row wrap-row"><button class="btn primary" id="feed1" ${pet.food ? '' : 'disabled'}>🍎 먹이 1개 주기</button><button class="btn" id="feedAll" ${pet.food > 1 ? '' : 'disabled'}>🍎 모두 주기</button></div>
            <p class="caption">문제를 한 번에 맞히면 먹이 1개, 계산 연습 5개마다 1개, 평가 20점마다 1개를 받아요.</p>
          </section>
          <h2 class="sec-title">🎁 꾸미기</h2>
          <div class="items">${ITEMS.map(([lv, e, n]) => `<button class="item${pet.wear === e ? ' on' : ''}" data-e="${e}" ${pet.level >= lv ? '' : 'disabled'}><span>${pet.level >= lv ? e : '🔒'}</span><small>${pet.level >= lv ? n : `Lv.${lv}`}</small></button>`).join('')}
            <button class="item${pet.wear ? '' : ' on'}" data-e=""><span>🚫</span><small>벗기</small></button></div>
        </main>`;
      const feed = n => {
        const before = pet.level;
        for (let i = 0; i < n && pet.food > 0; i++) { pet.food--; pet.xp += 10; while (pet.xp >= need(pet.level)) { pet.xp -= need(pet.level); pet.level++; } }
        S.save();
        MT.fx.right();
        if (pet.level > before) {
          const grew = stageOf(pet.level)[1] !== stageOf(before)[1];
          MT.fx.celebrate();
          draw(grew ? `🎉 ${ro(stageOf(pet.level)[2])} 자랐어요!` : `⬆️ Lv.${pet.level}${MT.p(pet.level, '이/가')} 되었어요!`);
        } else draw('냠냠! 😋');
      };
      $('#feed1').onclick = () => feed(1);
      $('#feedAll').onclick = () => feed(pet.food);
      U().app.querySelectorAll('[data-e]').forEach(b => (b.onclick = () => { pet.wear = b.dataset.e; S.save(); draw(); }));
    };
    draw();
  };

  MT.extra = { flagProblem, flagSlide, reportsText, guard, setPin, hasPin };
})();
