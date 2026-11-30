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
    const battleRound = new Set();
    const newProblem = () => {
      const id = MT.units[cfg.unit] ? cfg.unit : MT.pick(cfg.units).id;
      p = U().freshProblem(id, [1, 2, 3, 3, 'H'], battleRound);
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
  // LV는 진화 단계마다 필요한 레벨. 그림은 js/petart.js에서 그리고, 종류마다 레벨과 꾸미기를 따로 저장한다
  const LV = [1, 2, 4, 7, 10, 14, 17, 20, 24, 28, 33, 38, 44, 50];
  // 7번째 단계부터 바뀌는 배경(css의 sc0~sc7)에 떠다니는 장식: 숲, 물빛, 노을, 번개, 불꽃, 달밤, 은하, 전설
  const FLOATS = ['🍃', '💧', '✨', '⚡', '🔥', '🌙', '💫', '👑'];
  // early: 처음 6단계 이름, noun: 직업 앞에 붙는 이름, king: 마지막 단계 이름
  const KINDS = {
    bird: { name: '새', early: ['알', '깨어난 알', '아기 새', '꼬마 새', '씩씩한 새', '늠름한 새'], noun: '새', king: '하늘 임금' },
    dino: { name: '공룡', early: ['공룡 알', '깨어난 알', '아기 공룡', '꼬마 공룡', '씩씩한 공룡', '늠름한 공룡'], noun: '공룡', king: '공룡 임금' },
    cat: { name: '고양이', early: ['신비한 알', '깨어난 알', '아기 고양이', '꼬마 고양이', '씩씩한 고양이', '늠름한 고양이'], noun: '고양이', king: '고양이 임금' },
    dog: { name: '강아지', early: ['신비한 알', '깨어난 알', '아기 강아지', '꼬마 강아지', '씩씩한 강아지', '늠름한 강아지'], noun: '강아지', king: '강아지 임금' },
    sea: { name: '바다 친구', early: ['바다 알', '깨어난 알', '아기 돌고래', '꼬마 돌고래', '씩씩한 돌고래', '늠름한 돌고래'], noun: '돌고래', king: '바다 임금' },
    plant: { name: '식물', early: ['씨앗', '싹튼 씨앗', '아기 새싹', '꼬마 새싹', '꽃 요정', '늠름한 꽃 요정'], noun: '꽃 요정', king: '꽃의 임금' },
    bug: { name: '곤충', early: ['작은 알', '깨어난 알', '아기 나비', '꼬마 나비', '씩씩한 나비', '늠름한 나비'], noun: '나비', king: '나비 임금' },
    frog: { name: '개구리', early: ['개구리 알', '깨어난 알', '아기 개구리', '꼬마 개구리', '씩씩한 개구리', '늠름한 개구리'], noun: '개구리', king: '개구리 임금' },
    horse: { name: '말', early: ['반짝이 알', '깨어난 알', '아기 망아지', '꼬마 망아지', '어린 유니콘', '늠름한 유니콘'], noun: '유니콘', king: '유니콘 임금' },
  };
  // 7~13번째 단계의 직업 (마지막 14번째는 king)
  const JOBS = ['숲의 지킴이', '물빛 탐험가', '노을 모험가', '번개 전사', '불꽃 기사', '달빛 마법사', '은하 영웅'];
  // 레벨 아이템: 지금 캐릭터의 레벨이 되면 열린다
  const ITEMS = [[2, '🎀', '리본'], [3, '🧢', '모자'], [4, '🌸', '꽃핀'], [5, '🕶️', '선글라스'], [6, '🎓', '학사모'], [7, '🧣', '목도리'], [8, '👑', '왕관'], [9, '🎒', '가방'],
    [10, '🎩', '중절모'], [11, '⚽', '축구공'], [12, '🪄', '요술봉'], [13, '🎧', '헤드폰'], [14, '🏅', '메달'], [15, '🎸', '기타'], [16, '🛹', '스케이트보드'], [18, '🔭', '망원경'],
    [20, '🚀', '로켓'], [22, '🌈', '무지개'], [25, '💎', '보석'], [30, '🏆', '트로피'], [35, '🪐', '행성'], [40, '🌟', '큰 별']];
  // 보물 아이템: 미션 보물 상자와 7일 출석으로 모은다. 모든 캐릭터가 함께 쓴다
  const TREASURE = [['🍦', '아이스크림'], ['🍩', '도넛'], ['🎈', '풍선'], ['🧸', '곰 인형'], ['🪁', '연'], ['🎨', '팔레트'], ['📚', '책 더미'], ['🧩', '퍼즐'], ['🎲', '주사위'], ['🪀', '요요'],
    ['🍀', '네잎클로버'], ['🍉', '수박'], ['🧁', '컵케이크'], ['🎃', '호박'], ['⛄', '눈사람'], ['🎄', '트리'], ['🪅', '피냐타'], ['🔮', '수정 구슬'], ['🌙', '달'], ['🎠', '회전목마']];
  const giveTreasure = () => { const box = petBox(), own = (box.owned = box.owned || []), left = TREASURE.filter(t => !own.includes(t[0])); if (!left.length) return null; const t = MT.pick(left); own.push(t[0]); S.save(); return t; };
  const canWear = (pet, e) => !e || ITEMS.some(([lv, x]) => x === e && pet.level >= lv) || (petBox().owned || []).includes(e);
  const aura = lv => (lv >= 30 ? ' aura2' : lv >= 20 ? ' aura1' : '');
  const need = lv => lv * 30;
  // '로/으로': 받침이 없거나 ㄹ 받침이면 '로'
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xac00, b = c >= 0 && c < 11172 ? c % 28 : 0; return w + (b === 0 || b === 8 ? '로' : '으로'); };
  const stageAt = (kind, i) => { const k = KINDS[kind] || KINDS.bird; return { i, kind, lv: LV[i], name: k.early[i] || (JOBS[i - 6] ? `${JOBS[i - 6]} ${k.noun}` : k.king) }; };
  const stage = (kind, lv) => stageAt(kind, Math.max(0, LV.filter(l => lv >= l).length - 1));
  const nextStage = (kind, lv) => { const i = LV.findIndex(l => l > lv); return i < 0 ? null : stageAt(kind, i); };
  // 마지막 단계(Lv.50) 다음에는 10레벨마다 전설의 별을 하나씩 받는다
  const LAST = LV[LV.length - 1];
  const starsOf = lv => Math.max(0, Math.floor((lv - LAST) / 10));
  const scene = i => (i >= 6 ? ` sc sc${i - 6}` : '');
  // 다음 진화(마지막 단계에서는 다음 별)까지 채운 에너지: 레벨이 1 오를 때마다 하나씩 찬다
  const energy = (st, lv) => { const last = st.i === LV.length - 1, from = last ? LAST + starsOf(lv) * 10 : st.lv, all = last ? 10 : LV[st.i + 1] - st.lv; return { all, now: Math.min(all, lv - from), last }; };
  const art = (st, lv = st.lv) => { const en = energy(st, lv); return MT.petArt(st.kind, st.i, st.i === LV.length - 1 && starsOf(lv) ? 1 : en.now / en.all); };
  // 배경과 에너지 구슬까지 넣은 큰 그림
  const petPic = (st, pet, cls = '') => { const en = energy(st, pet.level);
    return `<div class="pet-scene${scene(st.i)}${cls}">${st.i >= 6 ? [0, 1, 2, 3, 4, 5].map(k => `<i class="float f${k}" aria-hidden="true">${FLOATS[st.i - 6]}</i>`).join('') : ''}
      <div class="pet-big${aura(pet.level)}">${art(st, pet.level)}</div>${pet.wear ? `<span class="pet-wear">${pet.wear}</span>` : ''}${cls ? '<b class="lvup-text" aria-hidden="true">LEVEL UP!</b>' : ''}</div>
      <div class="orbs"><span aria-hidden="true">${Array.from({ length: en.all }, (_, k) => `<i${k < en.now ? ` class="on${cls && k === en.now - 1 ? ' new' : ''}"` : ''}></i>`).join('')}</span><small>${en.last ? '별' : '진화'} 에너지 ${en.now}/${en.all}</small></div>`; };
  // 먹이는 모든 캐릭터가 함께 쓰고, 레벨·경험치·꾸미기는 캐릭터마다 따로
  const petBox = () => { const d = S.data(); d.pet = d.pet || { food: 0, active: 'bird', list: {} }; d.pet.list = d.pet.list || {}; return d.pet; };
  const petOf = kind => { const box = petBox(), k = kind || box.active || 'bird'; return (box.list[k] = box.list[k] || { xp: 0, level: 1, wear: '' }); };
  MT.petApi = { box: () => petBox(), pet: () => petOf(), giveTreasure, TREASURE, KINDS, LAST, artOf: (kind, lv) => art(stage(kind, lv), lv) };
  MT.petChip = () => { const box = petBox(), pet = petOf(), st = stage(box.active, pet.level); return `<a class="pet-chip${scene(st.i)}" href="#/pet" aria-label="내 캐릭터"><span>${art(st, pet.level)}${pet.wear ? `<i>${pet.wear}</i>` : ''}</span><small>Lv.${pet.level}</small></a>`; };
  // 창(dialog) 띄우기: 닫기 버튼·창 바깥·Esc로 닫고, 닫으면 바로 없앤다. 닫는 함수를 돌려준다
  function popup(dlg, closeBtn) {
    const back = document.activeElement;
    const close = () => { if (!dlg.isConnected) return; if (dlg.open) dlg.close(); dlg.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); };
    closeBtn.onclick = close;
    dlg.onclick = ev => { if (ev.target !== dlg) return; const r = dlg.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) close(); };
    dlg.onclose = close;
    dlg.onkeydown = ev => { if (ev.key === 'Escape') { ev.preventDefault(); close(); } };
    dlg.showModal();
    return close;
  }

  // 🎟️ 쿠폰: 숫자 4자리를 넣으면 지금 고른 캐릭터가 최고 등급(Lv.50)이 된다.
  // 번호는 그대로 적지 않고 해시로만 비교한다. 다 넣어 보지 못하게 5번 틀리면 10분 동안 막는다 (이 기기 전체)
  const COUPON = 'daf29c335f48d47406226f7846391553d3220fa0061a11f30d5e30a442218f7a';
  const C_KEY = 'mathtime-coupon', C_TRIES = 5, C_WAIT = 10 * 60 * 1000;
  const cLoad = () => { try { const v = JSON.parse(localStorage.getItem(C_KEY)) || {}; return { fail: +v.fail || 0, until: +v.until || 0 }; } catch { return { fail: 0, until: 0 }; } };
  const cSave = v => { try { localStorage.setItem(C_KEY, JSON.stringify(v)); } catch { /* 무시 */ } };
  const cWait = () => { const left = cLoad().until - Date.now(); return left > 0 ? Math.ceil(Math.min(left, C_WAIT) / 60000) : 0; };
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  function openCoupon(kind, onUse) {
    if ($('.pv')) return;
    const pet = petOf(kind), from = stage(kind, pet.level), to = stage(kind, LAST), dlg = document.createElement('dialog');
    const isMax = pet.level >= LAST;
    dlg.className = 'pv coupon';
    dlg.setAttribute('aria-label', '쿠폰 등록');
    dlg.innerHTML = `
      <div class="pv-head"><b>🎟️ 쿠폰 등록</b><button class="icon-btn" id="cpClose" aria-label="닫기">✕</button></div>
      <div id="cpBody">${isMax ? `<div class="cp-art">${art(from, pet.level)}</div><p><b>${from.name}</b>${MT.p(from.name, '은/는')} 이미 최고 등급이에요!</p><p class="caption">다른 캐릭터에 쓰려면 캐릭터를 먼저 바꿔 주세요.</p>`
        : `<form id="cpForm" novalidate><label class="f-label" for="cpCode">쿠폰 번호 (숫자 4자리)</label>
          <input id="cpCode" class="f-input cp-code" type="text" inputmode="numeric" maxlength="4" autocomplete="off" enterkeyhint="done" placeholder="0000" aria-describedby="cpErr">
          <p class="f-err" id="cpErr" role="alert"></p><button class="btn primary" id="cpOk">확인</button></form>`}</div>`;
    U().app.append(dlg);
    const q = sel => dlg.querySelector(sel), close = popup(dlg, q('#cpClose'));
    if (isMax) return;
    const input = q('#cpCode'), err = q('#cpErr'), ok = q('#cpOk');
    const locked = () => { const m = cWait(); if (m) { err.textContent = `여러 번 틀려서 잠시 쉬어야 해요. ${m}분 뒤에 다시 해 주세요.`; input.disabled = ok.disabled = true; } return m > 0; };
    input.oninput = () => { input.value = input.value.replace(/\D/g, '').slice(0, 4); err.textContent = ''; };
    if (!locked()) input.focus();
    q('#cpForm').onsubmit = async ev => {
      ev.preventDefault();
      if (ok.disabled || locked()) return;
      if (!/^\d{4}$/.test(input.value)) { err.textContent = '숫자 4자리를 모두 써 주세요.'; input.focus(); return; }
      ok.disabled = true;
      let hit = false;
      try { hit = (await sha('mathtime-coupon:' + input.value)) === COUPON; } catch { err.textContent = '여기에서는 쿠폰을 확인할 수 없어요. 설치한 앱에서 다시 해 주세요.'; ok.disabled = false; return; }
      if (!dlg.isConnected) return;
      ok.disabled = false;
      if (!hit) {
        const v = cLoad(), fail = (v.until && v.until <= Date.now() ? 0 : v.fail) + 1;
        cSave(fail >= C_TRIES ? { fail: 0, until: Date.now() + C_WAIT } : { fail, until: 0 });
        MT.fx.wrong();
        input.value = '';
        if (!locked()) { err.textContent = `쿠폰 번호가 맞지 않아요. (${C_TRIES - fail}번 더 해 볼 수 있어요)`; input.focus(); }
        return;
      }
      cSave({ fail: 0, until: 0 });
      q('#cpBody').innerHTML = `<div class="cp-change"><div>${art(from, pet.level)}<small>Lv.${pet.level}</small></div><b aria-hidden="true">➡️</b><div>${art(to)}<small>Lv.${LAST}</small></div></div>
        <h2>${to.name}</h2><p>${KINDS[kind].name} 캐릭터를 최고 등급으로 올릴까요?</p><p class="caption">한 번 올리면 되돌릴 수 없어요. 먹이와 다른 캐릭터는 그대로예요.</p>
        <div class="row wrap-row"><button class="btn primary" id="cpUse">✨ 사용하기</button><button class="btn" id="cpNo">취소</button></div>`;
      q('#cpNo').onclick = close;
      q('#cpUse').onclick = () => { if (pet.level >= LAST) return; pet.level = LAST; pet.xp = 0; S.save(); close(); onUse(from); };
      q('#cpUse').focus();
    };
  }

  // 레벨별 미리 보기. 보기만 하고 저장된 기록은 바꾸지 않는다
  const PV_MAX = LAST + 20;
  function openPreview(startKind, startLv) {
    if ($('.pv')) return;
    const box = petBox(), dlg = document.createElement('dialog');
    let kind = startKind, lv = startLv;
    const mine = () => box.list[kind] || { xp: 0, level: 1, wear: '' };
    dlg.className = 'pv';
    dlg.setAttribute('aria-label', '레벨별 미리 보기');
    dlg.innerHTML = `
      <div class="pv-head"><b>👀 레벨별 미리 보기</b><button class="icon-btn" id="pvClose" aria-label="닫기">✕</button></div>
      <div class="pv-kinds">${Object.entries(KINDS).map(([k, v]) => `<button data-pk="${k}" aria-label="${v.name}">${art(stageAt(k, 5))}</button>`).join('')}</div>
      <div id="pvPic"></div>
      <div class="pv-level"><button class="btn" id="pvPrev" aria-label="이전 모습">◀</button><b id="pvLv"></b><button class="btn" id="pvNext" aria-label="다음 모습">▶</button></div>
      <input type="range" id="pvRange" min="1" max="${PV_MAX}" step="1" aria-label="미리 볼 레벨">
      <div id="pvInfo" aria-live="polite"></div>`;
    U().app.append(dlg);
    const q = sel => dlg.querySelector(sel);
    const show = () => {
      const me = mine(), st = stage(kind, lv), stars = starsOf(lv), items = ITEMS.filter(([l]) => l === lv);
      // 지금 레벨에서 그 레벨까지 필요한 먹이 (먹이 1개 = 경험치 10)
      let xp = -me.xp;
      for (let l = me.level; l < lv; l++) xp += need(l);
      q('#pvPic').innerHTML = petPic(st, { level: lv, wear: me.wear });
      q('#pvLv').textContent = `Lv.${lv}`;
      q('#pvRange').value = lv;
      q('#pvRange').setAttribute('aria-valuetext', `레벨 ${lv}, ${st.name}`);
      q('#pvInfo').innerHTML = `<h2>${st.name}</h2>
        ${stars ? `<p class="legend">⭐ 전설의 별 ${stars}개</p>` : ''}
        ${items.length ? `<p>🎁 열리는 아이템: ${items.map(([, e, n]) => `${e} ${n}`).join(', ')}</p>` : ''}
        <p>${lv < me.level ? '✅ 이미 지나온 레벨이에요' : lv === me.level ? '📍 지금 레벨이에요' : `🍎 앞으로 먹이 <b>${MT.fmt(Math.ceil(xp / 10))}</b>개가 더 필요해요`}</p>`;
      q('#pvPrev').disabled = lv <= 1;
      q('#pvNext').disabled = lv >= PV_MAX;
      dlg.querySelectorAll('[data-pk]').forEach(b => { const on = b.dataset.pk === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    };
    // ◀ ▶는 모습이나 별이 바뀌는 레벨로 건너뛴다
    const stops = [...LV, LAST + 10, PV_MAX];
    q('#pvPrev').onclick = () => { lv = stops.filter(l => l < lv).pop() || 1; show(); };
    q('#pvNext').onclick = () => { lv = stops.find(l => l > lv) || PV_MAX; show(); };
    q('#pvRange').oninput = ev => { lv = +ev.target.value; show(); };
    dlg.querySelectorAll('[data-pk]').forEach(b => (b.onclick = () => { kind = b.dataset.pk; show(); }));
    show();
    popup(dlg, q('#pvClose'));
  }
  MT.routes.pet = () => {
    const box = petBox();
    const draw = (msg = '', evo = null, up = false) => {
      const kind = box.active || 'bird', pet = petOf(kind), st = stage(kind, pet.level), nx = nextStage(kind, pet.level);
      U().app.innerHTML = U().header('🐣 내 캐릭터', '#/') + `
        <main class="wrap">
          <section class="card result pet">
            ${petPic(st, pet, up ? ' lvup' : '')}
            <h2>${st.name} · Lv.${pet.level}</h2>
            ${starsOf(pet.level) ? `<p class="legend">⭐ 전설의 별 ${starsOf(pet.level)}개</p>` : ''}
            <div class="g-line"><span>경험치 ${pet.xp} / ${need(pet.level)}</span><div class="pbar"><div style="width:${(pet.xp / need(pet.level)) * 100}%"></div></div></div>
            <p>🍎 먹이 <b>${box.food}</b>개 ${nx ? `· Lv.${nx.lv}${MT.p(nx.lv, '이/가')} 되면 새로운 모습으로 진화해요!` : `· Lv.${LAST + (starsOf(pet.level) + 1) * 10}에 전설의 별 ⭐을 받아요`}</p>
            <p class="f-err">${msg}</p>
            <div class="row wrap-row"><button class="btn primary" id="feed1" ${box.food ? '' : 'disabled'}>🍎 먹이 1개 주기</button><button class="btn" id="feedAll" ${box.food > 1 ? '' : 'disabled'}>🍎 모두 주기</button></div>
            ${pet.level < 20 ? `<p class="caption">Lv.20이 되면 ✨ 반짝이는 빛, Lv.30이 되면 🌈 무지갯빛이 생겨요.</p>` : ''}
            <div class="row wrap-row pet-more"><a class="btn ghost" href="#/mission">🎯 미션하고 먹이 더 받기</a><a class="btn ghost" href="#/room">🏠 방 꾸미기</a><button class="btn ghost" id="cpOpen">🎟️ 쿠폰 등록</button></div>
            <p class="caption">문제를 한 번에 맞히면 먹이 1개, 계산 연습 5개마다 1개, 평가 20점마다 1개를 받아요. 먹이는 모든 캐릭터가 함께 써요.</p>
          </section>
          <h2 class="sec-title">📖 진화 도감 <small class="cnt">${st.i + 1} / ${LV.length}</small></h2>
          <p class="lead">Lv.${LAST}까지 모습이 계속 바뀌어요. 그다음에는 10레벨마다 전설의 별 ⭐을 받아요. 칸을 누르면 그 레벨의 모습을 미리 볼 수 있어요.</p>
          <div class="row wrap-row pv-open"><button class="btn primary" id="pvOpen">👀 레벨별 미리 보기</button></div>
          <div class="stages">${LV.map((lv, k) => { const x = stageAt(kind, k), open = k <= st.i, next = k === st.i + 1;
            return `<button data-lv="${lv}" aria-label="Lv.${lv} 미리 보기" class="stg${open ? scene(k) : next ? ' next' : ' locked'}${k === st.i ? ' on' : ''}"><span${next ? ' class="shadow"' : ''}>${open || next ? art(x) : '❓'}</span><b>${open ? x.name : next ? '다음 모습' : '???'}</b><small>Lv.${lv}</small></button>`; }).join('')}</div>
          <h2 class="sec-title">🔄 캐릭터 바꾸기</h2>
          <p class="lead">캐릭터마다 레벨이 따로 저장돼요. 바꿔도 키운 레벨은 그대로 남아 있어요.</p>
          <div class="kinds">${Object.entries(KINDS).map(([k, v]) => { const pp = box.list[k], lv = pp ? pp.level : 1, s2 = stage(k, lv);
            return `<button class="kind${k === kind ? ' on' : ''}" data-kind="${k}"><span>${art(s2, lv)}</span><b>${v.name}</b><small>${pp ? `Lv.${lv} · ${s2.name}` : '처음부터'}</small></button>`; }).join('')}</div>
          <h2 class="sec-title">🎁 레벨 아이템 <small class="cnt">${ITEMS.filter(([lv]) => pet.level >= lv).length} / ${ITEMS.length}</small></h2>
          <p class="lead">지금 캐릭터의 레벨이 오르면 하나씩 열려요.</p>
          <div class="items"><button class="item${pet.wear ? '' : ' on'}" data-e=""><span>🚫</span><small>벗기</small></button>${ITEMS.map(([lv, e, n]) => `<button class="item${pet.wear === e ? ' on' : ''}" data-e="${e}" ${pet.level >= lv ? '' : 'disabled'}><span>${pet.level >= lv ? e : '🔒'}</span><small>${pet.level >= lv ? n : `Lv.${lv}`}</small></button>`).join('')}</div>
          <h2 class="sec-title">💎 보물 아이템 <small class="cnt">${(box.owned || []).length} / ${TREASURE.length}</small></h2>
          <p class="lead">오늘의 미션을 모두 끝내고 보물 상자를 열거나, 7일 동안 출석하면 하나씩 모여요. 모든 캐릭터가 함께 써요.</p>
          <div class="items">${TREASURE.map(([e, n]) => { const has = (box.owned || []).includes(e); return `<button class="item${pet.wear === e ? ' on' : ''}" data-e="${e}" ${has ? '' : 'disabled'}><span>${has ? e : '❓'}</span><small>${has ? n : '???'}</small></button>`; }).join('')}</div>
        </main>`;
      if (evo) {
        const el = document.createElement('div');
        el.className = 'evo';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        el.setAttribute('aria-label', '진화했어요');
        el.innerHTML = `<div class="evo-box"><p class="evo-title">✨ 진화했어요! ✨</p><div class="evo-from">${art(evo)}</div><div>⬇️</div>${petPic(st, pet)}<h2>${st.name}</h2><p>Lv.${pet.level}</p><button class="btn primary" id="evoOk">우와! 계속하기</button></div>`;
        U().app.append(el);
        const ok = $('#evoOk'), close = () => { el.remove(); $('#feed1').focus({ preventScroll: true }); };
        ok.onclick = close;
        el.onkeydown = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') ev.preventDefault(); };
        ok.focus({ preventScroll: true });
      }
      const feed = n => {
        const before = pet.level, old = stage(kind, before), oldStars = starsOf(before);
        for (let i = 0; i < n && box.food > 0; i++) { box.food--; pet.xp += 10; while (pet.xp >= need(pet.level)) { pet.xp -= need(pet.level); pet.level++; } }
        S.save();
        U().checkBadges();
        MT.fx.right();
        if (pet.level > before) {
          MT.fx.celebrate();
          const after = stage(kind, pet.level);
          if (after.i !== old.i) draw(`🎉 ${ro(after.name)} 자랐어요!`, old);
          else draw(starsOf(pet.level) > oldStars ? `⭐ 전설의 별이 ${starsOf(pet.level)}개가 되었어요!` : `⬆️ Lv.${pet.level}${MT.p(pet.level, '이/가')} 되었어요!`, null, true);
        } else draw('냠냠! 😋');
      };
      $('#cpOpen').onclick = () => openCoupon(kind, old => { MT.fx.celebrate(); U().checkBadges(); draw('🎟️ 쿠폰으로 최고 등급이 되었어요!', old); });
      $('#pvOpen').onclick = () => openPreview(kind, nx ? nx.lv : pet.level);
      U().app.querySelectorAll('[data-lv]').forEach(b => (b.onclick = () => openPreview(kind, +b.dataset.lv)));
      $('#feed1').onclick = () => feed(1);
      $('#feedAll').onclick = () => feed(box.food);
      U().app.querySelectorAll('[data-e]').forEach(b => (b.onclick = () => { if (!canWear(pet, b.dataset.e)) return; pet.wear = b.dataset.e; S.save(); draw(); }));
      U().app.querySelectorAll('[data-kind]').forEach(b => (b.onclick = () => {
        if (b.dataset.kind === kind) return;
        box.active = b.dataset.kind;
        petOf(box.active);
        S.save();
        MT.fx.tick();
        draw(`${KINDS[box.active].name} 캐릭터로 바꿨어요!`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }));
    };
    draw();
  };

  MT.extra = { popup, flagProblem, flagSlide, reportsText, guard, setPin, hasPin };
})();
