// 화면 전환과 문제 풀이 흐름
(() => {
  const $app = document.getElementById('app');
  const S = MT.store;
  const ROUND = 5;
  const TODAY_N = 8;
  const PRAISE = ['정답이에요! 🎉', '훌륭해요! 👏', '맞았어요! 최고! 🌟', '와, 정말 잘했어요! 💯', '딩동댕! 🔔'];
  const AVATARS = ['🦉', '🐰', '🐻', '🐯', '🦊', '🐼', '🐸', '🐧', '🦄', '🐬', '🐱', '🐶'];
  const TIERS = {
    basic: { name: '기본', icon: '🌱', lv: [[0, 1], [0, 1], [1, 2], [1, 2], [2, 3]], key: '@b', desc: '쉬운 문제로 개념 익히기' },
    normal: { name: '실력', icon: '⭐', lv: [[1, 2], [2, 3], [3, 4], [3, 4], [4, 'C']], key: '', desc: '교과서 수준 문제' },
    hard: { name: '도전', icon: '🏆', lv: [[3, 4], [4, 'C'], ['C', 'H'], ['C', 'H'], ['H']], key: '@h', desc: '응용 문제에 도전' },
    deep: { name: '심화', icon: '🔥', lv: [['H'], ['H'], ['H'], ['H', 'T'], ['H', 'T']], key: '@d', desc: '여러 단계로 푸는 어려운 문제' },
    top: { name: '최상위', icon: '👑', lv: [['T'], ['T'], ['T'], ['T'], ['T']], key: '@t', desc: '깊이 생각해야 하는 최고 난도' },
    acad: { name: '학원 심화', icon: '🎓', lv: [['A'], ['A', 'B'], ['B'], ['B'], ['B']], key: '@a', desc: '학원 시험처럼 조건이 여러 개인 문제' },
  };

  // ---------- 문제 만들기: 난이도 고르기 + 같은 문제 반복 막기 ----------
  // spec: 0~4(단원 기본 단계), 'H'(심화 문제 은행), 'T'(최상위 문제 은행), 'A'(학원 심화 문제 은행), 'B'(더 어려운 학원 심화 문제 은행), 'C'(도전 문제), 또는 그 배열(무작위로 하나)
  const LADDER = [0, 1, 2, 3, 4, 'C', 'H', 'T', 'A', 'B'];
  const LADDER_NAME = ['기본 1', '기본 2', '실력 1', '실력 2', '실력 3', '도전', '심화', '최상위', '학원 심화', '학원 심화+'];
  const clampLv = x => Math.max(0, Math.min(LADDER.length - 1, x));
  // 단원 실력(0~7). 아직 기록이 없으면 받은 별을 보고 정한다
  function skillOf(id) {
    const d = S.data(), v = (d.skill || {})[id];
    if (Number.isFinite(v)) return clampLv(v);
    const st = d.stars, got = k => st[id + k] >= 3;
    return got('@a') ? 8 : got('@t') ? 7 : got('@d') ? 6.5 : got('@h') ? 5.5 : got('') ? 4.5 : 3;
  }
  // 문제를 풀 때마다 실력을 조금씩 고친다. 지금 실력보다 훨씬 쉬운 문제를 맞히거나 훨씬 어려운 문제를 틀린 것은 세지 않는다
  function tuneSkill(p, firstTry) {
    if (!p || p.fromWrong || !(p.lv >= 0) || !MT.units[p.uid] || !S.me()) return;
    const d = S.data(), now = skillOf(p.uid), diff = p.lv - now;
    if (firstTry ? diff <= -1 : diff >= 1) return;
    d.skill = d.skill || {};
    d.skill[p.uid] = Math.round(clampLv(now + (firstTry ? 0.5 : -0.5)) * 10) / 10;
    S.save();
  }
  function genFor(id, s) {
    const def = MT.units[id];
    if (s === 'C') return MT.challenge[id] ? MT.challenge[id]() : def.problem(4);
    // tpl: 어떤 틀로 만든 문제인지 (한 판에서 같은 틀을 피할 때 쓴다)
    const from = (bank, name) => { const k = MT.R(0, bank.length - 1), p = bank[k](); p.tpl = name + k; return p; };
    if (s === 'B' && MT.acad2 && MT.acad2[id] && MT.acad2[id].length) return from(MT.acad2[id], 'B');
    if ((s === 'A' || s === 'B') && MT.acad && MT.acad[id] && MT.acad[id].length) return from(MT.acad[id], 'A');
    if ((s === 'T' || s === 'A' || s === 'B') && MT.top && MT.top[id] && MT.top[id].length) return from(MT.top[id], 'T');
    if (s === 'H' || s === 'T' || s === 'A' || s === 'B') {
      const bank = (MT.hard[id] || []).concat(MT.challenge[id] ? [MT.challenge[id]] : []);
      return bank.length ? from(bank, 'H') : def.problem(4);
    }
    return def.problem(s);
  }
  const plainQ = p => String(p.q).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  // 저장 공간을 아끼려고 문제 글을 짧은 해시로 줄여 기억한다
  const qKey = p => { let h = 5381; for (const c of `${plainQ(p)}|${JSON.stringify(p.answer)}`) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const qSkel = p => plainQ(p).replace(/\d+(\.\d+)?/g, '#');
  // 최근에 낸 문제(단원마다 100개)와 이번 판에 낸 문제 틀을 피해서 새 문제를 고른다
  function freshProblem(id, spec, round, o = {}) {
    const d = S.data(), seen = (d.seen = d.seen || {})[id] || [];
    let pick = null;
    for (let t = 0; t < 40; t++) {
      const s = Array.isArray(spec) ? MT.pick(spec) : spec, p = genFor(id, s);
      p.lv = LADDER.indexOf(s);
      if (!pick) pick = p;
      if (seen.includes(qKey(p)) && t < 30) continue;
      if (round && (round.has(qSkel(p)) || (p.tpl && round.has(id + p.tpl))) && t < 36) continue;
      pick = p;
      break;
    }
    pick.uid = id;
    if (round) { round.add(qSkel(pick)); if (pick.tpl) round.add(id + pick.tpl); }
    delete pick.tpl;
    if (!o.noSave) { d.seen[id] = seen.concat(qKey(pick)).slice(-100); S.save(); }
    return pick;
  }

  // ---------- 오답 복습: 같은 유형을 새 숫자로 ----------
  // 두 글이 얼마나 비슷한지 (0~1). 숫자는 무시하고 이웃한 두 글자씩 비교한다
  const pairsOf = t => { const m = new Map(), x = t.replace(/\s+/g, ''); for (let i = 0; i < x.length - 1; i++) { const k = x.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
  const alike = (A, B) => { let same = 0, a = 0, b = 0; A.forEach((n, k) => { a += n; same += Math.min(n, B.get(k) || 0); }); B.forEach(n => (b += n)); return a + b ? (2 * same) / (a + b) : 1; };
  const kindOf = p => (['number', 'fraction', 'mixed'].includes(p.type) ? 'num' : p.type) + '|' + (p.unit || '') + '|' + (p.fields || []).map(x => (x && x.label) || (typeof x === 'string' ? x : '')).join();
  // 틀린 문제와 가장 비슷한 문제를 같은 단원의 모든 문제 틀에서 찾는다. 숫자까지 같으면 안 되고, 비슷한 것이 없으면 null
  function variantOf(w) {
    // 육각형·오각형처럼 이름만 다른 다각형은 숫자만 다른 것으로 본다
    const skel = p => qSkel(p).replace(/[삼사오육칠팔구십]각(?=형|기둥|뿔)/g, '#각');
    const p0 = w.p, sk0 = skel(p0), base = pairsOf(sk0), kind = kindOf(p0), id = w.uid, gens = [];
    // 글, 그림, 보기(순서는 상관없이)가 모두 같으면 같은 문제
    const full = p => [p.q, p.pic || '', ...(p.choices || []).slice().sort()].join('|'), full0 = full(p0);
    // 숫자가 없는 문제는 개념을 묻는 것이라(선대칭·점대칭처럼) 글이 똑같을 때만 바꾼다
    const exact = !sk0.includes('#');
    if (id === 'contest') MT.contest.BANK.forEach(b => gens.push([-1, b.gen, 8]));
    else if (MT.units[id]) {
      for (let lv = 0; lv < 5; lv++) gens.push([lv, () => MT.units[id].problem(lv), 30]);
      if (MT.challenge[id]) gens.push([5, MT.challenge[id], 8]);
      (MT.hard[id] || []).forEach(g => gens.push([6, g, 8]));
      ((MT.top || {})[id] || []).forEach(g => gens.push([7, g, 8]));
      ((MT.acad || {})[id] || []).forEach(g => gens.push([8, g, 8]));
      ((MT.acad2 || {})[id] || []).forEach(g => gens.push([9, g, 8]));
    }
    let best = [], top = 0.7;
    for (const [lv, gen, n] of gens) for (let k = 0; k < n; k++) {
      let p = null;
      try { p = gen(); } catch { /* 만들지 못하면 넘어간다 */ }
      if (!p || kindOf(p) !== kind || full(p) === full0) continue;
      const sk = skel(p), near = sk === sk0 ? 1 : exact ? 0 : alike(pairsOf(sk), base);
      if (near < 0.7) continue;
      // 글이 똑같이 비슷하면 원래와 같은 난이도를 고른다
      const sc = near + (p0.lv >= 0 && p0.lv === lv ? 0.02 : 0);
      if (sc > top + 1e-9) { top = sc; best = [p]; } else if (Math.abs(sc - top) <= 1e-9) best.push(p);
    }
    return best.length ? MT.pick(best) : null;
  }
  // 오답 하나를 복습 문제로. early: 복습할 날이 되기 전에 미리 연습하는 것
  // 바꿀 문제가 없으면 원래 문제를 내고, 보기는 순서를 섞어서 자리를 외워 맞히지 못하게 한다
  function reviewProblem(w, early = false) {
    const v = variantOf(w), p = JSON.parse(JSON.stringify(v || w.p));
    if (!v && p.type === 'choice') { const right = p.choices[p.answer]; p.choices = MT.shuffle(p.choices.slice()); p.answer = p.choices.indexOf(right); }
    return { ...p, uid: w.uid, fromWrong: true, wrongId: w.id, early };
  }
  function reviewDone(p, firstTry) {
    if (!p.wrongId) return;
    if (p.early) { if (firstTry) MT.ev.bump('review'); return; }
    const r = S.reviewWrong(p.wrongId, firstTry);
    if (!r) return;
    toast(r.done ? '🎓 세 번 모두 맞혀서 이 문제는 <b>졸업</b>이에요!' : firstTry ? `📅 잘했어요! <b>${r.days}일 뒤</b>에 다시 풀어요.` : '📅 괜찮아요. <b>내일</b>부터 다시 복습해요.');
  }

  const $ = s => $app.querySelector(s);
  const stars = n => `<span class="stars">${'★'.repeat(n)}<span class="off">${'☆'.repeat(3 - n)}</span></span>`;
  const header = (title, back) => `
    <header class="top">
      ${back ? `<a class="nav" href="${back}" aria-label="뒤로">◀</a>` : '<span class="nav-space"></span>'}
      <h1>${title}</h1>
      <a class="nav" href="#/" aria-label="처음으로">🏠</a>
    </header>`;
  const allUnits = () => MT.curriculum.flatMap(g => g.semesters.flatMap(s => s.units.map(u => ({ ...u, grade: g.grade, sem: s.name }))));
  const info = id => { for (const g of MT.curriculum) for (const s of g.semesters) for (const u of s.units) if (u.id === id) return { g, s, u }; return null; };
  const unitName = id => { if (id === 'contest') return '🧠 경시·추론'; const i = info(id); return i ? `${MT.gradeName(i.g.grade)} ${i.u.title}` : ''; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- 설정 적용 ----------
  function applySettings() {
    const st = S.settings();
    document.documentElement.dataset.theme = st.theme === 'dark' ? 'dark' : 'light';
    document.documentElement.style.setProperty('--zoom', { s: 0.9, m: 1, l: 1.15 }[st.font] || 1);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = st.theme === 'dark' ? '#1e1f24' : '#ff8b3d';
  }

  // ---------- 알림 ----------
  function toast(html, ms = 2600) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = html;
    t.style.top = `${18 + document.querySelectorAll('.toast').length * 60}px`;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => t.remove(), ms + 400);
  }
  // 배지와 이번 주 목표 확인 → 축하
  const checkBadges = () => {
    if (S.me() && S.checkGoal()) { toast('🎯 이번 주 목표를 이루었어요! 최고예요!', 3500); MT.fx.celebrate(); }
    const got = MT.badges.check();
    got.forEach((b, i) => setTimeout(() => toast(`<span class="t-big">${b.icon}</span> 새 배지! <b>${b.name}</b>`, 3200), i * 900));
    if (got.length) { MT.fx.fanfare(); MT.fx.confetti(40); }
  };

  // ---------- 읽어 주기 ----------
  function speakEl(el) {
    if (!el || !('speechSynthesis' in window)) return;
    const c = el.cloneNode(true);
    c.querySelectorAll('svg, button, .no-read, table, .widget').forEach(x => x.remove());
    c.querySelectorAll('.frac').forEach(fr => { const [n, d] = fr.children; fr.replaceWith(` ${d.textContent}분의 ${n.textContent} `); });
    // 중학교 수식: 거듭제곱, 근호, 음수
    c.querySelectorAll('sup').forEach(x => x.replaceWith({ 2: '의 제곱 ', 3: '의 세제곱 ' }[x.textContent] || `의 ${x.textContent}제곱 `));
    c.querySelectorAll('.rd').forEach(x => x.replaceWith(`${x.textContent}땡`));
    c.querySelectorAll('.root').forEach(x => x.replaceWith(` 루트 ${x.textContent.replace('√', '')} `));
    const t = c.textContent
      .replace(/cm²/g, '제곱센티미터').replace(/cm³/g, '세제곱센티미터').replace(/m²/g, '제곱미터').replace(/m³/g, '세제곱미터').replace(/²/g, '의 제곱 ').replace(/³/g, '의 세제곱 ')
      .replace(/(^|[(=,<>×÷+]|[가-힣\s])−(?=[\dA-Za-z])/g, '$1 마이너스 ')
      .replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/\+/g, ' 더하기 ')
      .replace(/[−-](?=\s*\d)/g, ' 빼기 ').replace(/=/g, ' 은 ').replace(/□/g, ' 네모 ')
      .replace(/°/g, '도').replace(/%/g, '퍼센트').replace(/ : /g, ' 대 ')
      .replace(/\s+/g, ' ');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ko-KR';
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  // ======================================================================
  // 프로필
  // ======================================================================
  function viewProfileForm(id) {
    const p = id ? S.profiles().find(x => x.id === id) : null;
    const st = { name: p ? p.name : '', grade: p ? p.grade : 0, avatar: p ? p.avatar : AVATARS[0] };
    const first = !S.profiles().length;
    const draw = () => {
      $app.innerHTML = (first ? '' : header(p ? '프로필 고치기' : '새 프로필', '#/settings')) + `
        <main class="wrap">
          ${first ? `<section class="hero"><div class="mascot">🦉</div><h1>수학 시간</h1><p>반가워요! 먼저 나를 소개해 주세요.</p></section>` : ''}
          <section class="card form">
            <label class="f-label">이름</label>
            <input id="pname" class="f-input" maxlength="10" placeholder="이름을 써 주세요" value="${esc(st.name)}">
            <label class="f-label">몇 학년이에요?</label>
            ${MT.gradeSeg(st.grade)}
            <label class="f-label">캐릭터</label>
            <div class="avatars">${AVATARS.map(a => `<button class="av${st.avatar === a ? ' on' : ''}" data-a="${a}">${a}</button>`).join('')}</div>
            <div class="row"><button class="btn primary" id="psave">${p ? '저장하기' : '시작하기 🚀'}</button></div>
            <p class="f-err" id="perr"></p>
          </section>
        </main>`;
      $('#pname').oninput = e => (st.name = e.target.value);
      $app.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => { st.grade = +b.dataset.g; draw(); }));
      $app.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => { st.avatar = b.dataset.a; draw(); }));
      $('#psave').onclick = () => {
        const name = st.name.trim();
        if (!name) return ($('#perr').textContent = '이름을 써 주세요.');
        if (!st.grade) return ($('#perr').textContent = '학년을 골라 주세요.');
        if (p) S.updateProfile(p.id, { name, grade: st.grade, avatar: st.avatar });
        else S.addProfile({ name, grade: st.grade, avatar: st.avatar });
        location.hash = '#/';
        if (first) route();
      };
    };
    draw();
  }

  function viewProfiles() {
    $app.innerHTML = header('누가 공부할까요?', '#/') + `
      <main class="wrap">
        <div class="profiles">
          ${S.profiles().map(p => `<button class="profile-card${p.id === S.current() ? ' on' : ''}" data-id="${p.id}"><span class="p-av">${p.avatar}</span><b>${esc(p.name)}</b><small>${MT.gradeName(p.grade)}</small></button>`).join('')}
          <a class="profile-card add" href="#/profile/new"><span class="p-av">➕</span><b>새 프로필</b></a>
        </div>
      </main>`;
    $app.querySelectorAll('[data-id]').forEach(b => (b.onclick = () => { S.setCurrent(b.dataset.id); location.hash = '#/'; }));
  }

  // ======================================================================
  // 처음 화면
  // ======================================================================
  function viewHome() {
    const me = S.me();
    if (!me) return viewProfileForm();
    if (!me.grade) return viewProfileForm(me.id);
    const d = S.data(), today = d.days[S.dayKey()] || { solved: 0 }, streak = S.streak();
    const doneToday = !!d.todayDone[S.dayKey()];
    const g = MT.curriculum.find(x => x.grade === me.grade);
    const badgeN = Object.keys(d.badges).length;
    $app.innerHTML = `
      <main class="wrap">
        <section class="hello">
          <a class="hello-av" href="#/profiles" aria-label="프로필 바꾸기">${me.avatar}</a>
          <div class="hello-text"><h1>안녕, <span class="nm">${esc(me.name)}</span>!</h1>
            <p>${streak ? `🔥 <b>${streak}일</b> 연속` : '오늘 첫 문제를 풀어 볼까요?'} · 오늘 <b>${today.solved}</b>문제</p></div>
          ${MT.petChip()}
        </section>
        <div id="installBox"></div>
        <nav class="big-menu">
          <a class="bm today${doneToday ? ' done' : ''}" href="#/today"><span>☀️</span><b>오늘의 학습</b><small>${doneToday ? '오늘 완료! ✅ 한 번 더 해도 돼요' : `${TODAY_N}문제 · 약 5분`}</small></a>
          <a class="bm wrong" href="#/wrong"><span>📝</span><b>오답노트</b><small>${S.dueWrong().length ? `오늘 복습할 문제 ${S.dueWrong().length}개` : d.wrong.length ? '오늘 복습할 문제가 없어요' : '틀린 문제가 없어요'}</small></a>
          <a class="bm mine" href="#/grade/${me.grade}" style="--c:${g ? g.color : '#ff8787'}"><span>${g ? g.icon : '📚'}</span><b>${MT.gradeName(me.grade)} 공부하기</b><small>개념 배우기 · 문제 풀기</small></a>
          <a class="bm drill" href="#/drill"><span>⚡</span><b>계산 연습</b><small>1분 동안 빠르게!</small></a>
        </nav>
        ${MT.keep.card()}
        ${MT.ev.homeCard()}
        <a class="card contest-card" href="#/contest"><span class="mc-icon">🧠</span><span class="mc-body"><b>경시·추론 문제</b><small>최상위보다 어려운 대회 문제 · 논리, 경우의 수, 규칙 찾기</small></span><span class="go">▶</span></a>
        ${recoCard()}
        ${goalCard()}
        ${[['🏫 초등학교', x => x.grade < 7, ''], ['🎓 중학교', x => x.grade > 6, ' mid']].map(([name, f, cls]) => `<h2 class="sec-title">${name}</h2>
        <nav class="grades small${cls}">
          ${MT.curriculum.filter(f).map(x => `<a class="grade-btn" href="#/grade/${x.grade}" style="--c:${x.color}"><span class="g-icon">${x.icon}</span><span class="g-name">${MT.gradeName(x.grade)}</span></a>`).join('')}
        </nav>`).join('')}
        <nav class="foot-menu">
          <a href="#/badges">🏅<span>배지 ${badgeN}/${MT.badges.LIST.length}</span></a>
          <a href="#/report">📊<span>학습 리포트</span></a>
          <a href="#/pet">🐣<span>내 캐릭터</span></a>
          <a href="#/room">🏠<span>캐릭터 방</span></a>
          <a href="#/mission">🎯<span>미션·이벤트</span></a>
          <a href="#/prep">📝<span>시험 대비</span></a>
          <a href="#/contest">🧠<span>경시·추론</span></a>
          <a href="#/battle">⚔️<span>둘이서 대결</span></a>
          <a href="#/family">👨‍👩‍👧<span>가족 순위</span></a>
          <a href="#/print">🖨️<span>학습지 인쇄</span></a>
          <a href="#/profiles">👤<span>프로필 바꾸기</span></a>
          <a href="#/settings">⚙️<span>설정</span></a>
        </nav>
      </main>`;
    MT.keep.mountCard($app);
    renderInstall();
  }

  // ======================================================================
  // 학년, 단원
  // ======================================================================
  function viewGrade(grade) {
    const g = MT.curriculum.find(x => x.grade === grade);
    if (!g) return viewHome();
    const st = S.data().stars;
    $app.innerHTML = header(`${g.icon} ${MT.gradeName(g.grade)}`, '#/') + `
      <main class="wrap">
        <a class="card contest-card prep-card" href="#/prep/${g.grade}"><span class="mc-icon">📝</span><span class="mc-body"><b>시험 대비</b><small>시험 범위와 시간을 정해서 풀고, 약한 단원을 찾아요</small></span><span class="go">▶</span></a>
        ${g.grade < 7 ? `<a class="card contest-card prep-card" href="#/strategy"><span class="mc-icon">🧭</span><span class="mc-body"><b>학원 문제 푸는 방법</b><small>과부족, 거꾸로 풀기, 나무 심기처럼 자주 쓰는 방법을 그림으로 배워요</small></span><span class="go">▶</span></a>` : ''}
        ${g.semesters.map((s, si) => `
          <div class="sem-head"><h2 class="sec-title">${s.name}</h2>
            <a class="btn mini exam-link" href="#/exam/${g.grade}-${si}">📋 ${s.name} 총정리${S.data().exams[`sem${g.grade}-${si}`] ? ` · 최고 ${S.data().exams[`sem${g.grade}-${si}`].best}점` : ''}</a></div>
          <div class="units">
            ${s.units.map(u => `
              <a class="unit-card" href="#/unit/${u.id}" style="--c:${g.color}">
                <span class="u-icon">${u.icon}</span>
                <span class="u-title">${u.title}</span>
                <span class="u-stars">${stars(st[u.id] || 0)}${st[u.id + '@a'] >= 3 ? ' <span title="학원 심화 성공">🎓</span>' : st[u.id + '@t'] >= 3 ? ' <span title="최상위 성공">👑</span>' : st[u.id + '@d'] >= 3 ? ' <span title="심화 성공">🔥</span>' : st[u.id + '@h'] >= 3 ? ' <span title="도전 성공">🏆</span>' : ''}</span>
              </a>`).join('')}
          </div>`).join('')}
      </main>`;
  }

  function viewUnit(id) {
    const def = MT.units[id], inf = info(id);
    if (!def || !inf) return viewHome();
    const { g, u } = inf, st = S.data().stars, stat = S.data().stats[id];
    $app.innerHTML = header(`${u.icon} ${u.title}`, `#/grade/${g.grade}`) + `
      <main class="wrap">
        <section class="card unit-intro" style="--c:${g.color}">
          <div class="big-icon">${u.icon}</div>
          <h2>${MT.gradeName(g.grade)} · ${u.title}</h2>
          <p>${def.intro}</p>
          ${stat ? `<p class="u-stat">지금까지 ${stat.solved}문제 · 정답률 ${Math.round((stat.correct / stat.solved) * 100)}%</p>` : ''}
        </section>
        <a class="menu-btn learn wide" href="#/unit/${id}/learn/0"><span>📖</span>개념 배우기<small>그림으로 차근차근 (${def.learn.length}장)</small></a>
        <a class="menu-btn auto wide" href="#/unit/${id}/practice/auto"><span>🎯</span>맞춤 연습<small>내 실력에 맞춰 난이도가 바뀌어요 · 지금 실력: ${LADDER_NAME[Math.round(skillOf(id))]}</small></a>
        <h2 class="sec-title">✏️ 문제 풀기</h2>
        <div class="tiers">
          ${Object.entries(TIERS).map(([k, t]) => `
            <a class="tier ${k}" href="#/unit/${id}/practice/${k}">
              <span class="t-icon">${t.icon}</span><b>${t.name}</b><small>${t.desc}</small>${stars(st[id + t.key] || 0)}
            </a>`).join('')}
        </div>
        <p class="contest-tip">👑 최상위도 쉽다면? <a class="link" href="#/contest">🧠 경시·추론 문제</a>에 도전해 보세요.</p>
        <a class="menu-btn exam wide" href="#/unit/${id}/exam"><span>📋</span>단원 평가<small>10문제 · 힌트 없이 실력 확인${S.data().exams[id] ? ` · 최고 ${S.data().exams[id].best}점` : ''}</small></a>
        ${g.grade < 7 ? `<a class="menu-btn write wide" href="#/write/${id}"><span>✍️</span>서술형 연습<small>풀이 과정의 빈칸을 채우며 서술형 답안 쓰는 법을 익혀요</small>${stars(st[id + '@w'] || 0)}</a>
        <a class="menu-btn strat wide" href="#/strategy"><span>🧭</span>학원 문제 푸는 방법<small>과부족, 거꾸로 풀기 같은 방법을 그림으로 배워요</small></a>` : ''}
      </main>`;
  }

  function viewLearn(id, i) {
    const def = MT.units[id], inf = info(id);
    if (!def || !inf) return viewHome();
    const n = def.learn.length;
    i = Math.max(0, Math.min(n - 1, i || 0));
    const slide = def.learn[i];
    const body = typeof slide.body === 'function' ? slide.body() : slide.body;
    $app.innerHTML = header(`📖 ${inf.u.title}`, `#/unit/${id}`) + `
      <main class="wrap">
        <div class="progress">${Array.from({ length: n }, (_, k) => `<a href="#/unit/${id}/learn/${k}" class="dot ${k < i ? 'ok' : k === i ? 'now' : ''}" aria-label="${k + 1}장"></a>`).join('')}</div>
        <article class="card slide" id="slide">
          <div class="q-head"><span class="q-num">${i + 1} / ${n}</span><span class="q-tools"><button class="icon-btn" id="speak" title="읽어 주기" aria-label="읽어 주기">🔊</button></span></div>
          <h2>${slide.title}</h2>
          ${body}
          <div class="flag-row"><button class="flag-link" id="flag">🚩 설명이 이상해요</button></div>
        </article>
        <div class="row nav-row sticky-nav">
          ${i > 0 ? `<a class="btn ghost" href="#/unit/${id}/learn/${i - 1}">◀ 이전</a>` : '<span></span>'}
          ${i < n - 1 ? `<a class="btn primary" href="#/unit/${id}/learn/${i + 1}">다음 ▶</a>` : `<a class="btn primary" href="#/unit/${id}">✏️ 문제 풀러 가기</a>`}
        </div>
      </main>`;
    $('#speak').onclick = () => speakEl($('#slide'));
    $('#flag').onclick = () => MT.extra.flagSlide(id, i, slide.title);
    if (i === n - 1) { const k = `${id}`, ev = MT.ev.today(); ev.learned = ev.learned || []; if (!ev.learned.includes(k)) { ev.learned.push(k); MT.ev.bump('learn'); } }
    MT.mountWidgets($('#slide'));
    window.scrollTo(0, 0);
  }

  // ======================================================================
  // 문제 풀이 엔진 (단원 연습, 오늘의 학습, 오답노트가 함께 쓴다)
  // ======================================================================
  // 학원 문제 푸는 방법 안내 (초등 도전 이상 문제에만)
  const strat = p => (MT.strategyLink && p && (p.uid || '').startsWith('g') && p.lv >= 5 ? MT.strategyLink(p) : '');
  function answerText(p) {
    if (p.answerText) return p.answerText;
    if (p.type === 'fraction') return (p.answer[0] < 0 ? '−' : '') + MT.f(Math.abs(p.answer[0]), p.answer[1]);
    if (p.type === 'choice') return p.choices[p.answer];
    if (p.labels) return p.answer.map((v, k) => `${p.labels[k]} ${MT.neg(v)}${p.fields[k]}`).join(', ');
    if (p.type === 'multi') return p.answer.map((v, k) => `${MT.fmt(v)}${p.fields[k]}`).join(' ');
    if (p.type === 'mixed') { const [w, n, d] = p.answer; return `${w || ''}${n ? MT.f(n, d) : ''}${p.unit ? ' ' + p.unit : ''}`; }
    return `${MT.neg(MT.fmt(p.answer))}${p.unit ? ' ' + p.unit : ''}`;
  }
  function answerUI(p) {
    const unit = p.unit ? `<span class="unit">${p.unit}</span>` : '';
    // 휴대폰의 숫자 자판에는 −가 없을 수 있어서 중학교는 보통 자판을 쓴다
    const im = kind => (MT.isMid(p) ? 'text' : kind);
    if (p.type === 'choice') return `<div class="choices">${p.choices.map((c, k) => `<button class="choice" data-k="${k}">${c}</button>`).join('')}</div>`;
    const fracIn = `<div class="frac-in"><input id="an" class="ans small" inputmode="${im('numeric')}" autocomplete="off" placeholder="분자" aria-label="분자"><div class="bar"></div><input id="ad" class="ans small" inputmode="${im('numeric')}" autocomplete="off" placeholder="분모" aria-label="분모"></div>`;
    if (p.type === 'fraction') return `<div class="ans-row"><span class="ans-label">답</span>${fracIn}${unit}</div>`;
    if (p.type === 'mixed') return `<div class="ans-row"><span class="ans-label">답</span><input id="aw" class="ans small" inputmode="numeric" autocomplete="off" placeholder="자연수" aria-label="자연수 부분">${fracIn}${unit}</div><div class="ans-note">자연수 부분이 없으면 비워 두세요.</div>`;
    if (p.type === 'multi') return `<div class="ans-row"><span class="ans-label">답</span>${p.fields.map((fl, k) => `${p.labels ? `<span class="in-pair"><span class="unit">${p.labels[k]}</span>` : ''}<input id="f${k}" class="ans small" inputmode="${im('decimal')}" autocomplete="off" placeholder="?" aria-label="${p.labels ? p.labels[k].replace(/<[^>]+>/g, '') : fl}"><span class="unit">${fl}</span>${p.labels ? '</span>' : ''}`).join('')}</div>`;
    return `<div class="ans-row"><span class="ans-label">답</span><input id="ans" class="ans" inputmode="${im('decimal')}" autocomplete="off" placeholder="?" aria-label="답">${unit}</div>`;
  }
  const stepsHTML = p => `<ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;

  // ---------- 화면 숫자판 (휴대폰 키보드 대신) ----------
  const useKeypad = () => { const k = S.settings().keypad || 'auto'; return k === 'on' || (k === 'auto' && matchMedia('(pointer: coarse)').matches); };
  // 소수로 답할 수 있는 단원 (정답이 자연수여도 소수점 키를 보여 줘서 답을 알려 주지 않게)
  const DEC_UNITS = ['g3-frac', 'g4-decimal', 'g5-decmul', 'g5-reduce', 'g6-decdiv1', 'g6-decdiv2', 'g6-circle', 'g6-solids', 'g6-ratio'];
  const needDot = p => (p.type === 'number' || p.type === 'multi') && (DEC_UNITS.includes(p.uid) || [].concat(p.answer).some(v => !Number.isInteger(v)));
  // o: { ok: 확인 키 글자, hint: 힌트 키를 보일지 }
  const padHTML = (p, o = {}) => {
    const multi = p.type !== 'number', key = (k, label = k, cls = '') => `<button class="key ${cls}" data-pk="${k}">${label}</button>`;
    const blank = '<span class="key-gap"></span>';
    const mid = MT.isMid(p); // 중학교는 답의 부호나 소수점을 짐작할 수 없게 −와 . 키를 늘 보여 준다
    return `<div class="keypad qpad no-read">
      ${key('7')}${key('8')}${key('9')}${key('⌫', '⌫', 'fn')}
      ${key('4')}${key('5')}${key('6')}${mid ? key('−', '−', 'fn') : needDot(p) ? key('.') : blank}
      ${key('1')}${key('2')}${key('3')}${key('0')}
      ${mid ? (p.type === 'fraction' ? blank : key('.')) + (o.hint === false ? blank : key('hint', '💡', 'fn')) + (multi ? key('next', '다음 칸 ▶', 'fn wide2') : blank + blank) : o.hint === false ? (multi ? key('next', '다음 칸 ▶', 'fn wide2') : blank + blank) : (multi ? key('hint', '💡', 'fn') + key('next', '다음 칸 ▶', 'fn') : key('hint', '💡 힌트', 'fn wide2'))}
      ${key('ok', o.ok || '확인 ✔', mid ? 'ok wide4' : 'ok wide2')}
    </div>`;
  };
  let padReset = null; // 다시 풀 때 숫자판이 첫 칸부터 쓰게
  function attachKeypad(root, o = {}) {
    const inputs = [...root.querySelectorAll('.answer-card input')];
    if (!inputs.length) return;
    let cur = inputs[0];
    const mark = () => inputs.forEach(x => x.classList.toggle('cur', x === cur));
    padReset = () => { cur = inputs[0]; mark(); };
    inputs.forEach(inp => { inp.setAttribute('inputmode', 'none'); inp.addEventListener('focus', () => { cur = inp; mark(); }); inp.addEventListener('click', () => { cur = inp; mark(); }); });
    mark();
    root.querySelectorAll('[data-pk]').forEach(b => {
      b.addEventListener('mousedown', e => e.preventDefault());
      b.onclick = () => {
        if (cur.disabled || b.disabled) return;
        const k = b.dataset.pk;
        if (k === 'ok') return o.onOk && o.onOk();
        if (k === 'hint') return o.onHint && o.onHint();
        if (k === '⌫') cur.value = cur.value.slice(0, -1);
        else if (k === '−') cur.value = /^[-−]/.test(cur.value) ? cur.value.slice(1) : '−' + cur.value;
        else if (k === 'next') cur = inputs[(inputs.indexOf(cur) + 1) % inputs.length];
        else if (cur.value.length < 10) cur.value += k;
        mark();
      };
    });
  }
  // 쉼표와 빈칸을 지우고, 여러 모양의 빼기 부호를 '-'로 바꾼다
  const typed = s => { const v = s.replace(/[,\s]/g, '').replace(/[−–—‐‑－]/g, '-').replace(/^[+＋]/, ''); return v === '-' ? '' : v; };
  function judge(p) {
    if (p.type === 'fraction') {
      const n = parseInt(typed($('#an').value), 10), d = parseInt(typed($('#ad').value), 10);
      if (isNaN(n) || isNaN(d)) return null;
      if (d === 0) return false;
      if (p.lowest && MT.gcd(Math.abs(n), Math.abs(d)) !== 1) return false;
      if (p.exact) return n === p.answer[0] && d === p.answer[1];
      return n * p.answer[1] === p.answer[0] * d;
    }
    if (p.type === 'mixed') {
      const wv = $('#aw').value.trim(), nv = $('#an').value.trim(), dv = $('#ad').value.trim();
      if (!wv && !nv) return null;
      if (nv && !dv) return null;
      const w = wv ? parseInt(wv, 10) : 0, n = nv ? parseInt(nv, 10) : 0, d = dv ? parseInt(dv, 10) : 1;
      if ([w, n, d].some(isNaN) || d === 0) return false;
      if ((p.proper || p.lowest) && n >= d) return false;
      if (p.lowest && n && MT.gcd(n, d) !== 1) return false;
      const [aw, an, ad] = p.answer;
      return (w * d + n) * ad === (aw * ad + an) * d;
    }
    if (p.type === 'multi') {
      const vals = p.fields.map((_, k) => typed($(`#f${k}`).value));
      if (vals.some(v => v === '')) return null;
      return vals.every((v, k) => Math.abs(Number(v) - p.answer[k]) < 1e-6);
    }
    const v = typed($('#ans').value.replace(/원/g, ''));
    if (!v) return null;
    const x = Number(v);
    if (isNaN(x)) return false;
    return Math.abs(x - p.answer) < 1e-6;
  }

  // 학생이 쓴 답 (틀린 까닭을 짐작할 때 쓴다). 숫자로 읽을 수 없으면 null
  function typedValue(p, k) {
    if (p.type === 'choice') { const t = String(p.choices[k]).replace(/<[^>]+>/g, '').replace(/,/g, '').trim(); return /^\d+(\.\d+)?$/.test(t) ? +t : null; }
    const v = id => { const s = typed(($(id) || {}).value || ''); return s === '' ? null : Number(s); };
    if (p.type === 'number') return v('#ans');
    if (p.type === 'fraction') { const n = v('#an'), d = v('#ad'); return n != null && d ? [n, d] : null; }
    if (p.type === 'mixed') { const w = v('#aw') || 0, n = v('#an') || 0, d = v('#ad') || 1; return [w, n, d]; }
    return null;
  }
  const whyBox = msg => (msg ? `<div class="why">🔎 <b>혹시 이런 실수를 했나요?</b><br>${msg}</div>` : '');

  // cfg: { title, back, total, next(i) → 문제, tag(p) → 작은 글, onDone(p, firstTry), finish(results) → 결과 화면 html }
  // 단계별 힌트: 무엇을 구할까 → 어떤 방법을 쓸까 → 첫 단계. 첫 단계에 답이 보이면 빼고 보여 준다
  function hintSteps(p) {
    const out = [], text = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
    const parts = String(p.q).replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, '').split(/<br\s*\/?>|(?<=[.?!])\s+/).map(x => x.trim()).filter(x => text(x).trim());
    const ask = parts.filter(x => /\?/.test(text(x))).pop();
    if (ask && parts.length > 1) out.push({ t: '🔍 무엇을 구할까요?', h: `${ask}<br><small>문제에서 알려 준 수와 조건을 메모장에 적어 보세요.</small>` });
    if (p.hint) out.push({ t: '🧭 어떤 방법을 쓸까요?', h: p.hint });
    const first = (p.steps || [])[0];
    if (first && p.steps.length > 1) {
      const nums = s => (text(s).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) || []).map(Number), have = nums(first);
      const shown = p.type === 'choice' ? text(first).includes(text(p.choices[p.answer]).trim()) : [].concat(p.answer).every(v => have.includes(Math.abs(Number(v))));
      if (!shown && !/<b>/.test(first)) out.push({ t: '✏️ 첫 단계', h: first });
    }
    return out;
  }
  function runQuiz(cfg) {
    const st = { i: 0, tries: 0, results: [], p: null, done: false, hint: 0 };
    const fb = html => {
      const el = $('#fb');
      el.innerHTML = html;
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const nb = $('#nextBtn');
      if (nb) nb.onclick = () => { if (st.i + 1 < cfg.total) { st.i++; newProblem(); } else finish(); };
    };
    // 힌트나 '다시 생각해요'는 문제와 답 칸 사이에 보여서 문제가 화면에서 사라지지 않게
    const fbTop = html => { const el = $('#fbTop'); el.innerHTML = html; el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    const nextBtn = () => `<div class="row"><button class="btn primary" id="nextBtn">${st.i + 1 < cfg.total ? '다음 문제 ▶' : '결과 보기 🏁'}</button></div>`;
    const lock = () => $app.querySelectorAll('.answer-card input, .answer-card button').forEach(x => (x.disabled = true));
    const done = firstTry => {
      st.done = true;
      lock();
      if (st.p.uid) S.record(st.p.uid, firstTry, st.p);
      tuneSkill(st.p, firstTry);
      if (cfg.onDone) cfg.onDone(st.p, firstTry);
      checkBadges();
    };

    function drawHints(cls, title) {
      const hs = hintSteps(st.p);
      if (!hs.length) return fbTop(`<div class="fb ${cls}"><div class="fb-title">${title}</div><div class="hint">문제를 천천히 다시 읽어 보세요.</div></div>`);
      const n = Math.min(st.hint, hs.length);
      fbTop(`<div class="fb ${cls}"><div class="fb-title">${title}</div>${cls === 'retry' ? whyBox(st.why) + strat(st.p) : ''}<ol class="hints">${hs.slice(0, n).map(x => `<li><b>${x.t}</b><div class="hint">${x.h}</div></li>`).join('')}</ol>
        ${n < hs.length ? `<button class="btn ghost" id="moreHint">💡 ${n ? '다음 힌트' : '힌트 보기'} (${n}/${hs.length})</button>` : '<small class="hint-end">힌트를 모두 봤어요. 이제 풀어 볼까요?</small>'}</div>`);
      if ($('#moreHint')) $('#moreHint').onclick = () => { if (!st.done) { st.hint = n + 1; drawHints(cls, title); } };
    }

    function result(ok, btn, typedAns) {
      if (st.done) return;
      const p = st.p;
      if (!ok && typedAns != null && MT.why) st.why = MT.why(p, typedAns);
      if (ok) MT.fx.right(); else MT.fx.wrong();
      if (ok) {
        st.results[st.i] = st.tries === 0 ? 1 : 0.5;
        if (btn) btn.classList.add('right');
        done(st.tries === 0);
        $('#fbTop').innerHTML = '';
        fb(`<div class="fb good"><div class="fb-title">${MT.pick(PRAISE)}</div><details><summary>풀이 다시 보기</summary>${stepsHTML(p)}</details>${nextBtn()}</div>`);
      } else if (st.tries === 0) {
        st.tries = 1;
        if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
        $app.querySelectorAll('.answer-card input').forEach(x => (x.value = ''));
        // 틀리면 '어떤 방법을 쓸까'까지 보여 준다
        const hs = hintSteps(p);
        st.hint = Math.max(st.hint, hs.findIndex(x => x.t.startsWith('🧭')) + 1);
        drawHints('retry', '🤔 다시 한번 생각해 볼까요?');
        const first = $app.querySelector('.answer-card input');
        if (useKeypad() && padReset) padReset();
        else if (first) first.focus({ preventScroll: true });
      } else {
        st.results[st.i] = 0;
        if (btn) btn.classList.add('wrong');
        if (p.type === 'choice') $app.querySelector(`.choice[data-k="${p.answer}"]`).classList.add('right');
        done(false);
        $('#fbTop').innerHTML = '';
        fb(`<div class="fb sol"><div class="fb-title">💪 괜찮아요! 같이 풀어 봐요.</div>${whyBox(st.why)}${stepsHTML(p)}${strat(p)}<div class="answer-line">정답: <b>${answerText(p)}</b></div>
          ${p.fromWrong || !p.uid ? '' : '<p class="note-saved">📝 오답노트에 저장했어요.</p>'}${nextBtn()}</div>`);
      }
    }

    function newProblem() {
      MT.scratch.close();
      st.p = cfg.next(st.i);
      st.tries = 0;
      st.hint = 0;
      st.why = null;
      st.done = false;
      draw();
    }

    function draw() {
      const p = st.p;
      $app.innerHTML = header(cfg.title, cfg.back) + `
        <main class="wrap">
          <div class="progress">${Array.from({ length: cfg.total }, (_, k) => {
            const r = st.results[k];
            return `<span class="dot ${k < st.i ? (r === 1 ? 'ok' : r ? 'half' : 'no') : k === st.i ? 'now' : ''}"></span>`;
          }).join('')}</div>
          <section class="card q-card" id="qcard">
            <div class="q-head"><span class="q-num">문제 ${st.i + 1}</span>${cfg.tag ? `<span class="q-tag">${cfg.tag(p)}</span>` : ''}
              <span class="q-tools"><button class="icon-btn" id="memo" title="풀이 메모장" aria-label="풀이 메모장">✏️</button><button class="icon-btn" id="speak" title="읽어 주기" aria-label="읽어 주기">🔊</button></span></div>
            <div class="q-text">${p.q}</div>
            ${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}
            <div class="flag-row"><button class="flag-link" id="flag">🚩 문제가 이상해요</button></div>
          </section>
          <div id="fbTop"></div>
          <section class="card answer-card">
            ${answerUI(p)}
            ${p.type !== 'choice' && useKeypad() ? padHTML(p) : `<div class="row">
              <button class="btn ghost" id="hintBtn">💡 힌트</button>
              ${p.type === 'choice' ? '' : '<button class="btn primary" id="check">확인하기</button>'}
            </div>`}
          </section>
          <div id="fb"></div>
        </main>`;
      $('#speak').onclick = () => speakEl($('#qcard'));
      $('#memo').onclick = () => MT.scratch.toggle();
      $('#flag').onclick = () => MT.extra.flagProblem(p);
      const showHint = () => { if (st.done) return; st.hint = Math.max(1, st.hint + 1); drawHints('hintbox', '💡 힌트'); };
      if ($('#hintBtn')) $('#hintBtn').onclick = showHint;
      if (p.type === 'choice') {
        $app.querySelectorAll('.choice').forEach(b => (b.onclick = () => result(+b.dataset.k === p.answer, b, typedValue(p, +b.dataset.k))));
      } else {
        const check = () => {
          const ok = judge(p);
          if (ok === null) return fbTop('<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요!</div></div>');
          result(ok, null, typedValue(p));
        };
        if ($('#check')) $('#check').onclick = check;
        $app.querySelectorAll('.answer-card input').forEach((inp, k, all) => {
          inp.addEventListener('keydown', e => {
            if (e.key !== 'Enter') return;
            if (k < all.length - 1 && !all[k + 1].value) all[k + 1].focus();
            else check();
          });
        });
        const first = $app.querySelector('.answer-card input');
        if (useKeypad()) attachKeypad($app, { onOk: check, onHint: showHint });
        else if (first && matchMedia('(pointer: fine)').matches) first.focus();
      }
      window.scrollTo(0, 0);
    }

    function finish() {
      MT.scratch.close();
      $app.innerHTML = header(cfg.title, cfg.back) + `<main class="wrap">${cfg.finish(st.results)}</main>`;
      const again = $('#again');
      if (again && cfg.again) again.onclick = cfg.again;
      checkBadges();
    }
    if (!cfg.total) return;
    newProblem();
  }
  const scoreOf = rs => rs.reduce((a, b) => a + b, 0);
  const starOf = (score, total) => { const r = score / total; return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r >= 0.3 ? 1 : 0; };
  const MSG = ['괜찮아요! 개념을 다시 보고 오면 더 잘할 수 있어요 🌱', '좋아요! 조금만 더 연습해 봐요 🙂', '아주 잘했어요! 👏', '최고예요! 수학 박사님! 🏆'];

  // ---------- 단원 연습 ----------
  function viewPractice(id, tier) {
    const def = MT.units[id], inf = info(id), t = TIERS[tier] || TIERS.normal;
    if (!def || !inf) return viewHome();
    const round = new Set();
    runQuiz({
      title: `${t.icon} ${inf.u.title} · ${t.name}`, back: `#/unit/${id}`, total: ROUND,
      next: i => {
        return freshProblem(id, t.lv[i], round);
      },
      finish: rs => {
        const s = starOf(scoreOf(rs), ROUND);
        S.setStars(id + t.key, s);
        if (s === 3) MT.ev.bump('star3');
        if (tier === 'deep' || tier === 'top') MT.ev.bump('deep');
        if (s === 3) setTimeout(MT.fx.celebrate, 200);
        return `<section class="card result"><div class="big-stars">${stars(s)}</div><h2>${MSG[s]}</h2>
          <p>${ROUND}문제 중 <b>${rs.filter(r => r > 0).length}</b>문제를 맞혔어요!</p>
          ${(() => { const ks = Object.keys(TIERS), nk = ks[ks.indexOf(tier) + 1]; return s === 3 && nk ? `<p>다음 단계 <a class="link" href="#/unit/${id}/practice/${nk}">${TIERS[nk].icon} ${TIERS[nk].name}</a>에 도전해 볼까요?</p>` : ''; })()}
          <div class="row wrap-row"><button class="btn primary" id="again">🔁 다시 풀기</button><a class="btn" href="#/unit/${id}/learn/0">📖 개념 다시 보기</a><a class="btn ghost" href="#/unit/${id}">단원으로</a></div></section>`;
      },
      again: () => viewPractice(id, tier),
    });
  }

  // ---------- 맞춤 연습: 맞히면 어려워지고 틀리면 쉬워진다 ----------
  const AUTO_N = 10;
  function viewAuto(id) {
    const inf = info(id);
    if (!MT.units[id] || !inf) return viewHome();
    const round = new Set(), from = Math.round(skillOf(id));
    runQuiz({
      title: `🎯 ${inf.u.title} · 맞춤`, back: `#/unit/${id}`, total: AUTO_N,
      next: () => freshProblem(id, LADDER[Math.round(skillOf(id))], round),
      tag: p => `난이도 ${LADDER_NAME[p.lv]}`,
      finish: rs => {
        const to = Math.round(skillOf(id)), ok = rs.filter(r => r === 1).length;
        MT.ev.bump('auto');
        if (to > from) setTimeout(MT.fx.celebrate, 200);
        return `<section class="card result"><div class="big-emoji">${to > from ? '📈' : '🎯'}</div><h2>${to > from ? '실력이 올랐어요!' : to < from ? '쉬운 문제로 다시 다져 봐요!' : '실력을 잘 지켰어요!'}</h2>
          <p>${AUTO_N}문제 중 <b>${ok}</b>문제를 한 번에 맞혔어요.</p>
          <div class="ladder" role="img" aria-label="지금 실력 ${LADDER_NAME[to]}">${LADDER_NAME.map((n, k) => `<span class="${k === to ? 'now' : k < to ? 'on' : ''}">${n}</span>`).join('')}</div>
          <p>${from === to ? '' : `${LADDER_NAME[from]} → `}<b>${LADDER_NAME[to]}</b></p>
          <div class="row wrap-row"><button class="btn primary" id="again">🎯 계속하기</button><a class="btn" href="#/unit/${id}/learn/0">📖 개념 다시 보기</a><a class="btn ghost" href="#/unit/${id}">단원으로</a></div></section>`;
      },
      again: () => viewAuto(id),
    });
  }

  // ---------- 경시·추론 ----------
  // 한 판 10문제: 최근에 낸 유형은 뒤로 미루고, 최근에 낸 문제(100개)와 똑같은 문제는 피한다
  function contestRound(band, n = 10) {
    const d = S.data(), seen = (d.seen = d.seen || {}), keys = seen.contest || [], slot = 'contest-' + band;
    const all = MT.contest.BANK.map((b, i) => ({ b, i })).filter(x => x.b.bands.includes(band));
    const used = seen[slot] || [], at = x => used.lastIndexOf(x.i);
    const order = MT.shuffle(all).sort((x, y) => at(x) - at(y)), out = [], newKeys = [], newTypes = [];
    for (const { b, i } of order) {
      if (out.length >= n) break;
      let p = null;
      for (let t = 0; t < 25; t++) { const q = b.gen(); if (q) { p = q; if (!keys.includes(qKey(q))) break; } }
      if (!p) continue;
      out.push({ ...p, cat: b.cat, uid: 'contest' });
      newKeys.push(qKey(p));
      newTypes.push(i);
    }
    seen.contest = keys.concat(newKeys).slice(-100);
    seen[slot] = used.concat(newTypes).slice(-60);
    S.save();
    return MT.shuffle(out);
  }
  function viewContest(band) {
    const d = S.data(), best = (d.contest = d.contest || {}), B = MT.contest.BANDS, me = S.me();
    if (!B[band]) {
      const cats = [...new Set(MT.contest.BANK.map(b => b.cat))];
      $app.innerHTML = header('🧠 경시·추론 문제', '#/') + `
        <main class="wrap">
          <section class="card unit-intro"><div class="big-icon">🧠</div><h2>경시대회·추론 문제</h2>
            <p>👑 최상위보다 한 단계 더 어려운 문제예요. 단원과 상관없이 <b>깊이 생각하는 힘</b>을 길러요. 한 판에 10문제, 한 번에 맞히면 먹이 2개!</p>
            <div class="chips">${cats.map(c => `<span class="chip">${c}</span>`).join('')}</div></section>
          <div class="contest-bands">${Object.entries(B).map(([k, b]) => `<a class="tier ${k === 'lo' ? 'deep' : 'top'}${me && ((k === 'lo' && me.grade <= 4) || (k === 'hi' && me.grade >= 5)) ? ' mine' : ''}" href="#/contest/${k}"><span class="t-icon">${b.icon}</span><b>${b.name}</b><small>${MT.contest.BANK.filter(x => x.bands.includes(k)).length}가지 문제 유형</small><small>${best[k] ? `최고 ${best[k]}점` : '아직 안 풀었어요'}</small></a>`).join('')}</div>
          <p class="caption">문제는 풀 때마다 새로 만들어져요. 조건에 맞는 답이 하나뿐인지 컴퓨터가 모든 경우를 따져 확인한 문제만 나와요. 연습장(✏️)을 펴고 차근차근 풀어 보세요.</p>
        </main>`;
      return;
    }
    const list = contestRound(band);
    runQuiz({
      title: `🧠 경시·추론 · ${B[band].name}`, back: '#/contest', total: list.length,
      next: i => list[i],
      tag: p => p.cat,
      // 기본 먹이 1개에 1개를 더해 2개
      onDone: (p, firstTry) => { if (firstTry) { S.data().pet.food += 1; S.save(); } },
      finish: rs => {
        const score = Math.round(scoreOf(rs) * 10), s = starOf(scoreOf(rs), list.length), isBest = score > (best[band] || 0);
        if (isBest) best[band] = score;
        S.save();
        MT.ev.bump('contest');
        if (score >= 90) setTimeout(MT.fx.celebrate, 200);
        return `<section class="card result"><div class="big-emoji">🧠</div><h2>${score}점! ${stars(s)}</h2>
          <p>${list.length}문제 중 <b>${rs.filter(r => r > 0).length}</b>문제를 맞혔어요.${isBest ? ' 🎉 <b>최고 기록!</b>' : ` (최고 ${best[band]}점)`}</p>
          <p class="caption">경시 문제는 어른도 어려워해요. 틀린 문제는 오답노트에 저장했으니 나중에 다시 풀어 보세요.</p>
          <div class="row wrap-row"><button class="btn primary" id="again">🔁 새 문제로 다시</button><a class="btn ghost" href="#/contest">목록으로</a></div></section>`;
      },
      again: () => viewContest(band),
    });
  }

  // ---------- 오늘의 학습 ----------
  function viewToday() {
    const me = S.me();
    if (!me) return viewHome();
    const d = S.data();
    // 경시 문제는 오래 걸려서 오늘의 학습 복습에는 넣지 않는다
    const review = S.dueWrong().filter(w => w.uid !== 'contest').slice(0, 3).map(w => reviewProblem(w));
    const mine = allUnits().filter(u => u.grade === me.grade).concat(me.grade ? [] : allUnits());
    const studied = mine.filter(u => d.stats[u.id] || d.stars[u.id]);
    const pool = studied.length >= 2 ? studied : mine;
    const list = review.slice(), todayRound = new Set();
    while (list.length < TODAY_N) {
      const u = MT.pick(pool);
      // 단원 실력에 맞춰 조금 쉬운 것부터 조금 어려운 것까지
      const L = Math.min(6, Math.round(skillOf(u.id)));
      list.push(freshProblem(u.id, [L - 1, L, L, L + 1].map(x => LADDER[Math.min(6, clampLv(x))]), todayRound));
    }
    runQuiz({
      title: '☀️ 오늘의 학습', back: '#/', total: list.length,
      next: i => list[i],
      tag: p => (p.fromWrong ? '📝 오답 복습 · ' : '') + unitName(p.uid),
      onDone: reviewDone,
      finish: rs => {
        S.data().todayDone[S.dayKey()] = true;
        S.save();
        MT.ev.bump('today');
        const s = starOf(scoreOf(rs), list.length);
        return `<section class="card result"><div class="big-emoji">☀️</div><h2>오늘의 학습 끝! ${stars(s)}</h2>
          <p>${list.length}문제 중 <b>${rs.filter(r => r > 0).length}</b>문제를 맞혔어요. 🔥 ${S.streak()}일 연속 공부 중!</p>
          <div class="row wrap-row"><a class="btn primary" href="#/">🏠 처음으로</a><a class="btn" href="#/wrong">📝 오답노트</a></div></section>`;
      },
    });
  }

  // ---------- 오답노트 ----------
  function viewWrong(kind = 'all') {
    const d = S.data(), KIND = { all: ['전체', () => true], unit: ['단원', w => w.uid !== 'contest'], contest: ['🧠 경시', w => w.uid === 'contest'] };
    const list = d.wrong.filter(KIND[kind][1]), due = S.dueWrong().filter(KIND[kind][1]), t = S.dayKey(), N = 10;
    const day = k => { const [, m, dd] = k.split('-').map(Number); return k <= t ? '오늘 복습' : k === S.addDays(t, 1) ? '내일' : `${m}월 ${dd}일`; };
    const soon = list.map(w => w.due).sort()[0];
    const shown = list.slice().sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
    $app.innerHTML = header('📝 오답노트', '#/') + `
      <main class="wrap">
        <section class="card wrong-head">
          <p>틀린 문제와 <b>같은 유형</b>을 되도록 <b>새 숫자</b>로 다시 풀어요. 틀린 날부터 <b>1일 → 3일 → 7일</b> 간격으로 세 번 모두 한 번에 맞히면 졸업해요. 🎓</p>
          <p class="u-stat">지금까지 졸업한 문제: <b>${d.graduated}</b>개</p>
          ${!list.length ? `<p class="empty">${kind === 'all' || !d.wrong.length ? '틀린 문제가 하나도 없어요! 👍' : '여기에는 틀린 문제가 없어요! 👍'}</p>`
            : due.length ? `<div class="row"><button class="btn primary" id="review">✏️ 오늘 복습하기 (${Math.min(N, due.length)}문제)</button></div>${due.length > N ? `<p class="caption">오늘 복습할 문제는 모두 ${due.length}개예요. ${N}문제씩 나누어 풀어요.</p>` : ''}`
            : `<p class="empty">오늘 복습할 문제는 없어요! 다음 복습은 <b>${day(soon)}</b>이에요.</p><div class="row"><button class="btn" id="early">💪 미리 연습하기 (${Math.min(N, list.length)}문제)</button></div><p class="caption">미리 연습은 복습 횟수에 들어가지 않아요. 틀려도 처음으로 돌아가지 않아요.</p>`}
        </section>
        <div class="seg wrong-seg">${Object.entries(KIND).map(([k, [n, f]]) => `<button class="seg-btn${k === kind ? ' on' : ''}" data-wk="${k}" aria-pressed="${k === kind}">${n} ${d.wrong.filter(f).length}</button>`).join('')}</div>
        ${shown.map(w => `<div class="wrong-item"><div><b>${unitName(w.uid)}</b><div class="w-q">${w.p.q.replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, ' ').replace(/<br>/g, ' ').replace(/<(?!span|\/span)[^>]+>/g, '')}</div></div>
          <div class="w-right"><span class="w-streak" role="img" aria-label="복습 3번 중 ${w.stage}번 성공">${'●'.repeat(w.stage)}${'○'.repeat(S.REVIEW.length - w.stage)}</span><small class="w-due${w.due <= t ? ' now' : ''}">${day(w.due)}</small><button class="w-del" data-id="${w.id}" aria-label="지우기">✕</button></div></div>`).join('')}
      </main>`;
    $app.querySelectorAll('.w-del').forEach(b => (b.onclick = () => { if (!confirm('이 문제를 오답노트에서 지울까요?')) return; d.wrong = d.wrong.filter(x => x.id !== b.dataset.id); S.save(); viewWrong(kind); }));
    $app.querySelectorAll('[data-wk]').forEach(b => (b.onclick = () => viewWrong(b.dataset.wk)));
    const start = (ws, early) => {
      const items = ws.slice(0, N).map(w => reviewProblem(w, early));
      runQuiz({
        title: early ? '💪 미리 연습하기' : '📝 오늘의 오답 복습', back: '#/wrong', total: items.length, next: i => items[i], tag: p => unitName(p.uid),
        onDone: reviewDone,
        finish: rs => `<section class="card result"><div class="big-emoji">📝</div><h2>${early ? '연습 끝!' : '복습 끝!'}</h2><p>${items.length}문제 중 <b>${rs.filter(r => r === 1).length}</b>문제를 한 번에 맞혔어요.</p>
          <p>오늘 남은 복습: <b>${S.dueWrong().length}</b>개 · 오답노트: <b>${S.data().wrong.length}</b>개 · 졸업: <b>${S.data().graduated}</b>개</p><div class="row wrap-row"><a class="btn primary" href="#/wrong">📝 오답노트로</a><a class="btn" href="#/">🏠 처음으로</a></div></section>`,
      });
    };
    if ($('#review')) $('#review').onclick = () => start(due, false);
    if ($('#early')) $('#early').onclick = () => start(MT.shuffle(list.slice()), true);
  }

  // ======================================================================
  // 계산 연습
  // ======================================================================
  function viewDrills() {
    const me = S.me(), best = S.data().drills;
    $app.innerHTML = header('⚡ 계산 연습', '#/') + `
      <main class="wrap">
        <p class="lead">1분 동안 몇 문제를 맞힐 수 있을까요? 화면의 숫자판으로 빠르게 답을 써요.</p>
        <div class="drills">${MT.drills.map(dr => `<a class="drill-card${me && dr.grade <= me.grade ? '' : ' later'}" href="#/drill/${dr.id}"><span class="d-icon">${dr.icon}</span><b>${dr.name}</b><small>${MT.gradeName(dr.grade)}~ · 최고 ${best[dr.id] || 0}개</small></a>`).join('')}</div>
      </main>`;
  }
  let drillTimer = null;
  function viewDrill(id) {
    const dr = MT.drills.find(x => x.id === id);
    if (!dr) return viewDrills();
    const SEC = 60;
    $app.innerHTML = header(`${dr.icon} ${dr.name}`, '#/drill') + `
      <main class="wrap center"><section class="card result"><div class="big-emoji">${dr.icon}</div><h2>${dr.name}</h2>
        <p>${SEC}초 동안 최대한 많이 맞혀 보세요!<br>최고 기록: <b>${S.data().drills[id] || 0}개</b></p>
        <div class="row"><button class="btn primary" id="go">시작! ▶</button></div></section></main>`;
    $('#go').onclick = () => {
      let left = SEC, correct = 0, solved = 0, cur = dr.gen(), typed = '';
      const target = () => String(cur.a);
      const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'];
      $app.innerHTML = header(`${dr.icon} ${dr.name}`, '#/drill') + `
        <main class="wrap drill-play">
          <div class="d-top"><div class="d-time"><div id="tbar"></div></div><span id="tleft">${SEC}</span>초 · ✅ <b id="dc">0</b></div>
          <section class="card d-q"><div id="dq">${cur.q}</div><div class="d-ans" id="da">&nbsp;</div></section>
          <div class="keypad">${keys.map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}<button class="key ok" data-k="ok">확인</button></div>
        </main>`;
      const show = cls => { $('#da').textContent = typed || ' '; $('#da').className = 'd-ans ' + (cls || ''); };
      const nextQ = () => { cur = dr.gen(); typed = ''; $('#dq').textContent = cur.q; show(); };
      const submit = () => {
        if (!typed) return;
        solved++;
        if (Math.abs(Number(typed) - cur.a) < 1e-9) { correct++; MT.fx.right(); $('#dc').textContent = correct; show('right'); setTimeout(nextQ, 180); }
        else { MT.fx.wrong(); show('wrong'); setTimeout(() => { typed = ''; $('#da').innerHTML = `정답 ${cur.a}`; setTimeout(nextQ, 700); }, 250); }
      };
      const press = k => {
        if (left <= 0) return;
        if (k === 'ok' || k === 'Enter') return submit();
        if (k === '⌫' || k === 'Backspace') typed = typed.slice(0, -1);
        else if (/^[0-9.]$/.test(k) && typed.length < 8) typed += k;
        show();
        if (typed === target()) submit();
      };
      $app.querySelectorAll('.key').forEach(b => (b.onclick = () => press(b.dataset.k)));
      const onKey = e => { if (location.hash !== `#/drill/${id}`) return document.removeEventListener('keydown', onKey); press(e.key); };
      document.addEventListener('keydown', onKey);
      clearInterval(drillTimer);
      drillTimer = setInterval(() => {
        left--;
        const tl = $('#tleft'), tb = $('#tbar');
        if (!tl) return clearInterval(drillTimer);
        tl.textContent = left;
        tb.style.width = `${(left / SEC) * 100}%`;
        if (left > 0) return;
        clearInterval(drillTimer);
        document.removeEventListener('keydown', onKey);
        const isBest = S.recordDrill(id, correct, solved);
        $app.innerHTML = header(`${dr.icon} ${dr.name}`, '#/drill') + `
          <main class="wrap"><section class="card result"><div class="big-emoji">${isBest && correct ? '🎉' : '⏱️'}</div>
            <h2>${correct}개 맞혔어요!</h2><p>${solved}문제 중 ${correct}문제 정답${isBest && correct ? ' · <b>최고 기록!</b>' : ''}</p><p>최고 기록: <b>${S.data().drills[id]}개</b></p>
            <div class="row wrap-row"><button class="btn primary" id="again">🔁 다시 하기</button><a class="btn" href="#/drill">다른 연습</a></div></section></main>`;
        $('#again').onclick = () => viewDrill(id);
        checkBadges();
      }, 1000);
    };
  }

  // ======================================================================
  // 배지, 리포트, 설정
  // ======================================================================
  function viewBadges() {
    const got = S.data().badges;
    $app.innerHTML = header('🏅 배지', '#/') + `
      <main class="wrap"><p class="lead">${Object.keys(got).length} / ${MT.badges.LIST.length}개를 모았어요.</p>
        <div class="badges">${MT.badges.LIST.map(b => `<div class="badge${got[b.id] ? ' on' : ''}"><span class="b-icon">${b.icon}</span><b>${b.name}</b><small>${b.desc}</small>${got[b.id] ? `<em>${got[b.id]}</em>` : ''}</div>`).join('')}</div>
      </main>`;
  }

  function viewReport() {
    const me = S.me();
    if (!me) return viewHome();
    const d = S.data();
    const totalSolved = Object.values(d.stats).reduce((a, s) => a + s.solved, 0);
    const totalCorrect = Object.values(d.stats).reduce((a, s) => a + s.correct, 0);
    const days = Array.from({ length: 7 }, (_, k) => S.addDays(S.dayKey(), k - 6));
    const W = ['일', '월', '화', '수', '목', '금', '토'];
    const labels = days.map(k => { const [y, m, dd] = k.split('-').map(Number); return W[new Date(y, m - 1, dd).getDay()]; });
    const vals = days.map(k => (d.days[k] ? d.days[k].solved : 0));
    const studiedDays = vals.filter(Boolean).length;
    const weak = Object.entries(d.stats).filter(([id, s]) => info(id) && s.solved >= 3).map(([id, s]) => ({ id, s, r: s.correct / s.solved })).sort((a, b) => a.r - b.r).slice(0, 5);
    const gradeRows = MT.curriculum.map(g => { const us = g.semesters.flatMap(s => s.units); const got = us.reduce((a, u) => a + (d.stars[u.id] || 0), 0); const touched = us.filter(u => d.stats[u.id]).length; return [MT.gradeName(g.grade), `${touched} / ${us.length}`, `⭐ ${got} / ${us.length * 3}`]; });
    $app.innerHTML = header('📊 학습 리포트', '#/') + `
      <main class="wrap">
        <section class="card"><h2>${me.avatar} ${esc(me.name)} (${MT.gradeName(me.grade)})</h2>
          <div class="kpis">
            <div><b>${S.streak()}일</b><small>연속 공부</small></div>
            <div><b>${studiedDays}일</b><small>최근 7일 중 공부한 날</small></div>
            <div><b>${totalSolved}</b><small>푼 문제 (단원)</small></div>
            <div><b>${totalSolved ? Math.round((totalCorrect / totalSolved) * 100) : 0}%</b><small>한 번에 맞힌 비율</small></div>
          </div></section>
        <section class="card"><h3>최근 7일 푼 문제 수</h3>${D_bar(labels, vals)}</section>
        <section class="card"><h3>더 연습이 필요한 단원</h3>
          ${weak.length ? `<table class="dtable report-t"><tr><th>단원</th><th>푼 문제</th><th>정답률</th><th></th></tr>${weak.map(w => `<tr><td>${unitName(w.id)}</td><td>${w.s.solved}</td><td>${Math.round(w.r * 100)}%</td><td><a class="link" href="#/unit/${w.id}">연습하기</a></td></tr>`).join('')}</table>` : '<p class="empty">단원마다 3문제 이상 풀면 여기에 보여요.</p>'}
        </section>
        <section class="card"><h3>학년별 진도</h3>${MT.D.table(['학년', '공부한 단원', '받은 별'], gradeRows)}</section>
        <section class="card"><h3>오답노트와 계산 연습</h3>
          <p>오답노트에 남은 문제 <b>${d.wrong.length}</b>개 · 졸업한 문제 <b>${d.graduated}</b>개 · 배지 <b>${Object.keys(d.badges).length}</b>개</p>
          ${Object.keys(d.drills).length ? MT.D.table(['계산 연습', '최고 기록'], MT.drills.filter(x => d.drills[x.id]).map(x => [`${x.icon} ${x.name}`, `${d.drills[x.id]}개`])) : ''}
        </section>
      </main>`;
  }
  const D_bar = (labels, vals) => (vals.some(Boolean) ? MT.D.barGraph(labels, vals, { unit: '문제', showValues: true, color: '#ff8b3d' }) : '<p class="empty">아직 기록이 없어요.</p>');

  function viewSettings() {
    const st = S.settings();
    $app.innerHTML = header('⚙️ 설정', '#/') + `
      <main class="wrap">
        <section class="card form">
          <label class="f-label">화면 색</label>
          <div class="seg">${[['light', '☀️ 밝게'], ['dark', '🌙 어둡게']].map(([k, l]) => `<button class="seg-btn${st.theme === k ? ' on' : ''}" data-theme="${k}">${l}</button>`).join('')}</div>
          <label class="f-label">글자 크기</label>
          <div class="seg">${[['s', '작게'], ['m', '보통'], ['l', '크게']].map(([k, l]) => `<button class="seg-btn${st.font === k ? ' on' : ''}" data-font="${k}">${l}</button>`).join('')}</div>
          <label class="f-label">효과음</label>
          <div class="seg">${[[true, '🔔 켜기'], [false, '🔕 끄기']].map(([k, l]) => `<button class="seg-btn${(st.sound !== false) === k ? ' on' : ''}" data-sound="${k}">${l}</button>`).join('')}</div>
          <label class="f-label">답 쓰는 숫자판</label>
          <div class="seg">${[['auto', '자동 (휴대폰·태블릿)'], ['on', '항상'], ['off', '쓰지 않기']].map(([k, l]) => `<button class="seg-btn${(st.keypad || 'auto') === k ? ' on' : ''}" data-pad="${k}">${l}</button>`).join('')}</div>
        </section>
        <section class="card form">
          <label class="f-label">⏰ 쉬는 시간 알림</label>
          <div class="seg">${[[0, '끄기'], [20, '20분'], [30, '30분'], [40, '40분']].map(([k, l]) => `<button class="seg-btn${+(st.breakMin || 0) === k ? ' on' : ''}" data-brk="${k}">${l}</button>`).join('')}</div>
          <p class="caption">문제를 풀거나 설명을 보는 시간이 정한 만큼 지나면 잠깐 쉬자고 알려 줘요.</p>
          <label class="f-label">🔒 부모님 잠금</label>
          <p class="caption">비밀번호를 정하면 설정, 학습 리포트, 프로필 고치기를 열 때 비밀번호가 필요해요.</p>
          <div class="row wrap-row"><button class="btn" id="pinSet">${MT.extra.hasPin() ? '비밀번호 바꾸기' : '비밀번호 정하기'}</button>${MT.extra.hasPin() ? '<button class="btn ghost" id="pinOff">잠금 끄기</button>' : ''}</div>
        </section>
        <h2 class="sec-title">🚩 신고된 문제 (${S.reports().length})</h2>
        <section class="card">
          ${S.reports().length ? `<pre class="reports">${esc(MT.extra.reportsText())}</pre>
            <div class="row wrap-row"><button class="btn" id="repCopy">📋 내용 복사하기</button><button class="btn ghost" id="repClear">모두 지우기</button></div>
            <p class="caption">복사해서 보내 주시면 문제를 고칠 수 있어요.</p>` : '<p class="empty">아직 신고된 문제가 없어요.</p>'}
        </section>
        <h2 class="sec-title" id="backup">💾 기록 백업</h2>
        <section class="card">
          <p>학습 기록은 이 기기의 브라우저에만 저장돼요. 기기를 바꾸거나 브라우저 데이터를 지우기 전에 파일로 저장해 두세요. <b>일주일에 한 번</b> 백업하면 좋아요.</p>
          <p class="u-stat" id="bkLast">${MT.keep.lastText()}</p>
          <div class="row wrap-row"><button class="btn primary" id="exportBtn">📤 기록을 파일로 저장</button><button class="btn" id="importBtn">📥 파일에서 불러오기</button><button class="btn" id="mergeBtn">🔗 다른 기기 기록 합치기</button></div>
          <p class="caption"><b>불러오기</b>: 지금 기록을 파일 기록으로 바꿔요. <b>합치기</b>: 다른 기기에서 저장한 파일을 지금 기록에 더해요. 이름과 학년이 같으면 같은 사람으로 합쳐요.</p>
          <input type="file" id="importFile" accept=".json,application/json" hidden>
          <p class="f-err" id="bkMsg" role="status"></p>
          ${S.broken() ? '<p class="caption">⚠️ 읽지 못한 예전 기록이 있어서 원본을 남겨 두었어요. 파일로 저장해 두면 고칠 수 있는지 확인해 볼 수 있어요.</p><div class="row"><button class="btn ghost" id="brokenBtn">📄 읽지 못한 기록 저장하기</button></div>' : ''}
          <p class="caption" id="keepState"></p><div class="row"><button class="btn ghost" id="keepAsk" hidden>🔒 기록 보호 요청하기</button></div>
        </section>
        <h2 class="sec-title">프로필</h2>
        <section class="card">
          ${S.profiles().map(p => `<div class="prof-row"><span class="p-av">${p.avatar}</span><b>${esc(p.name)}</b><small>${MT.gradeName(p.grade)}</small>${p.id === S.current() ? '<em>사용 중</em>' : `<button class="btn mini" data-use="${p.id}">바꾸기</button>`}
            <a class="btn mini ghost" href="#/profile/edit/${p.id}">고치기</a><button class="btn mini ghost" data-del="${p.id}">지우기</button></div>`).join('')}
          <div class="row"><a class="btn" href="#/profile/new">➕ 새 프로필</a></div>
        </section>
      </main>`;
    $app.querySelectorAll('[data-theme]').forEach(b => (b.onclick = () => { S.setSetting('theme', b.dataset.theme); applySettings(); viewSettings(); }));
    $app.querySelectorAll('[data-font]').forEach(b => (b.onclick = () => { S.setSetting('font', b.dataset.font); applySettings(); viewSettings(); }));
    $app.querySelectorAll('[data-sound]').forEach(b => (b.onclick = () => { S.setSetting('sound', b.dataset.sound === 'true'); MT.fx.right(); viewSettings(); }));
    $app.querySelectorAll('[data-pad]').forEach(b => (b.onclick = () => { S.setSetting('keypad', b.dataset.pad); viewSettings(); }));
    $('#exportBtn').onclick = () => {
      MT.keep.backup();
      $('#bkLast').textContent = MT.keep.lastText();
      $('#bkMsg').textContent = '✅ 파일로 저장했어요. 다운로드 폴더를 확인해 보세요.';
    };
    if ($('#brokenBtn')) $('#brokenBtn').onclick = () => MT.keep.saveBroken();
    const showKeep = (st, asked) => {
      const el = $('#keepState');
      if (!el) return; // 그사이 다른 화면으로 옮긴 경우
      el.textContent = { on: '🔒 브라우저가 기록을 보호하고 있어요. 공간이 모자라도 저절로 지우지 않아요. 직접 지우면 사라지니 백업은 꼭 해 주세요.', off: asked ? '브라우저가 아직 보호를 허락하지 않았어요. 앱을 설치하거나 자주 쓰면 허락될 수 있어요. 백업은 꼭 해 주세요.' : '공간이 많이 모자라면 브라우저가 기록을 지울 수도 있어요.', none: '이 브라우저는 기록 보호를 지원하지 않아요. 백업을 꼭 해 주세요.' }[st];
      $('#keepAsk').hidden = st !== 'off';
    };
    MT.keep.status().then(st => showKeep(st, false));
    $('#keepAsk').onclick = () => MT.keep.protect().then(st => showKeep(st, true));
    let mode = 'replace';
    $('#importBtn').onclick = () => { mode = 'replace'; $('#importFile').click(); };
    $('#mergeBtn').onclick = () => { mode = 'merge'; $('#importFile').click(); };
    $app.querySelectorAll('[data-brk]').forEach(b => (b.onclick = () => { S.setSetting('breakMin', +b.dataset.brk); viewSettings(); }));
    $('#pinSet').onclick = () => MT.extra.setPin();
    const po = $('#pinOff');
    if (po) po.onclick = () => { if (confirm('부모님 잠금을 끌까요?')) { S.setSetting('pin', ''); viewSettings(); } };
    const rc = $('#repCopy');
    if (rc) rc.onclick = async () => { try { await navigator.clipboard.writeText(MT.extra.reportsText()); toast('📋 복사했어요!'); } catch { toast('복사하지 못했어요. 글자를 길게 눌러 직접 복사해 주세요.'); } };
    const rcl = $('#repClear');
    if (rcl) rcl.onclick = () => { if (confirm('신고된 문제를 모두 지울까요?')) { S.clearReports(); viewSettings(); } };
    $('#importFile').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const obj = JSON.parse(await file.text());
        if (mode === 'merge') {
          const r = S.mergeAll(obj);
          toast(`🔗 합쳤어요! 합친 사람 ${r.merged}명, 새로 온 사람 ${r.added}명`);
          e.target.value = '';
          return viewSettings();
        }
        if (!confirm('지금 이 기기의 기록을 파일의 기록으로 바꿀까요? 지금 기록은 사라져요.')) return;
        S.importAll(obj);
        applySettings();
        toast('📥 기록을 불러왔어요!');
        location.hash = '#/';
      } catch (err) { $('#bkMsg').textContent = '❌ 불러오지 못했어요: ' + (err.message || '파일을 확인해 주세요.'); }
    };
    $app.querySelectorAll('[data-use]').forEach(b => (b.onclick = () => { S.setCurrent(b.dataset.use); viewSettings(); }));
    $app.querySelectorAll('[data-del]').forEach(b => (b.onclick = () => {
      const p = S.profiles().find(x => x.id === b.dataset.del);
      if (!confirm(`${p.name}의 프로필과 모든 학습 기록을 지울까요? 지우면 되돌릴 수 없어요.`)) return;
      S.removeProfile(p.id);
      if (!S.profiles().length) location.hash = '#/';
      viewSettings();
    }));
  }

  // ======================================================================
  // 다음 공부 추천
  // ======================================================================
  function recommend() {
    const me = S.me(), d = S.data();
    if (!me) return null;
    const mine = allUnits().filter(u => u.grade === me.grade);
    const acc = id => { const s = d.stats[id]; return s && s.solved >= 3 ? s.correct / s.solved : null; };
    const due = S.dueWrong().length;
    if (due >= 3) return { icon: '📝', text: `오늘 복습할 오답이 ${due}개 있어요`, sub: '틀린 문제부터 졸업시켜 볼까요?', href: '#/wrong' };
    const weak = mine.filter(u => acc(u.id) !== null && acc(u.id) < 0.6).sort((a, b) => acc(a.id) - acc(b.id))[0];
    if (weak) return { icon: '📖', text: `${weak.title} 정답률이 ${Math.round(acc(weak.id) * 100)}%예요`, sub: '개념을 다시 보고 🌱 기본 단계부터 풀어 봐요', href: `#/unit/${weak.id}/learn/0` };
    const mid = mine.find(u => d.stars[u.id] >= 1 && d.stars[u.id] < 3);
    if (mid) return { icon: '⭐', text: `${mid.title} 별 3개에 도전해요`, sub: `지금 별 ${d.stars[mid.id]}개 · 실력 단계 다시 풀기`, href: `#/unit/${mid.id}/practice/normal` };
    const next = mine.find(u => !d.stats[u.id]);
    if (next) return { icon: '🆕', text: `새 단원: ${next.sem} ${next.title}`, sub: '개념 배우기부터 시작해요', href: `#/unit/${next.id}/learn/0` };
    const hard = mine.find(u => d.stars[u.id] >= 3 && !(d.stars[u.id + '@h'] >= 3));
    if (hard) return { icon: '🏆', text: `${hard.title} 도전 단계`, sub: '실력 별 3개! 응용 문제에 도전해요', href: `#/unit/${hard.id}/practice/hard` };
    const exam = mine.find(u => !(d.exams[u.id] && d.exams[u.id].best >= 90));
    if (exam) return { icon: '📋', text: `${exam.title} 단원 평가`, sub: '90점 이상을 목표로!', href: `#/unit/${exam.id}/exam` };
    return { icon: '🎉', text: `${MT.gradeName(me.grade)} 단원을 모두 끝냈어요!`, sub: '다음 학년을 미리 공부하거나 계산 연습을 해 봐요', href: '#/drill' };
  }
  const recoCard = () => { const r = recommend(); return r ? `<a class="reco" href="${r.href}"><span class="r-icon">${r.icon}</span><div><small>🧭 다음 공부 추천</small><b>${r.text}</b><span>${r.sub}</span></div><span class="r-go">▶</span></a>` : ''; };

  // ======================================================================
  // 이번 주 목표
  // ======================================================================
  const bar = (v, max) => `<div class="pbar"><div style="width:${Math.min(100, (v / max) * 100)}%"></div></div>`;
  function goalCard() {
    const d = S.data(), w = S.week(), met = d.goalsMet[w.key];
    return `<a class="goal-card${met ? ' met' : ''}" href="#/goal"><div class="g-row"><b>🎯 이번 주 목표</b><small>${met ? '달성! 🎉' : '바꾸기 ▶'}</small></div>
      <div class="g-line"><span>문제 ${w.solved} / ${d.goal.solved}개</span>${bar(w.solved, d.goal.solved)}</div>
      <div class="g-line"><span>공부한 날 ${w.days} / ${d.goal.days}일</span>${bar(w.days, d.goal.days)}</div></a>`;
  }
  function viewGoal() {
    const d = S.data();
    const draw = () => {
      $app.innerHTML = header('🎯 이번 주 목표', '#/') + `
        <main class="wrap"><section class="card form">
          <p>월요일부터 일요일까지 이룰 목표를 정해요. 이루면 축하해 줄게요! 🎉</p>
          <label class="f-label">푼 문제 수</label>
          <div class="w-step big"><button class="w-btn" data-k="solved" data-d="-10">−10</button><b>${d.goal.solved}개</b><button class="w-btn" data-k="solved" data-d="10">+10</button></div>
          <label class="f-label">공부한 날</label>
          <div class="w-step big"><button class="w-btn" data-k="days" data-d="-1">−1</button><b>${d.goal.days}일</b><button class="w-btn" data-k="days" data-d="1">+1</button></div>
          ${goalCard().replace('href="#/goal"', '')}
          <div class="row"><a class="btn primary" href="#/">저장했어요 ✔</a></div>
        </section></main>`;
      $app.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => {
        const k = b.dataset.k, v = d.goal[k] + +b.dataset.d;
        d.goal[k] = k === 'solved' ? Math.max(10, Math.min(500, v)) : Math.max(1, Math.min(7, v));
        S.save();
        draw();
      }));
    };
    draw();
  }

  // ======================================================================
  // 가족 순위
  // ======================================================================
  function viewFamily() {
    const rows = S.profiles().map(p => ({ p, w: S.week(p.id), st: S.streak(p.id) })).sort((a, b) => b.w.solved - a.w.solved || b.w.days - a.w.days);
    const medal = i => ['🥇', '🥈', '🥉'][i] || `${i + 1}`;
    $app.innerHTML = header('👨‍👩‍👧 가족 순위', '#/') + `
      <main class="wrap"><p class="lead">이번 주(월~일)에 푼 문제 수로 순위를 정해요.</p>
        ${rows.map((r, i) => `<div class="fam${r.p.id === S.current() ? ' me' : ''}"><span class="f-rank">${medal(i)}</span><span class="p-av">${r.p.avatar}</span>
          <div class="f-info"><b>${esc(r.p.name)}</b><small>${MT.gradeName(r.p.grade)} · 공부한 날 ${r.w.days}일 · 🔥 ${r.st}일 연속</small></div><span class="f-score">${r.w.solved}<small>문제</small></span></div>`).join('')}
        ${rows.length < 2 ? '<p class="empty">가족이 함께 쓰려면 ⚙️ 설정에서 프로필을 더 만들어 보세요.</p>' : ''}
      </main>`;
  }

  // ======================================================================
  // 단원 평가, 학기 총정리 (힌트 없이 한 번에 풀고 마지막에 채점)
  // ======================================================================
  function runExam(cfg) {
    const ans = [];
    let i = 0;
    const list = cfg.list;
    const draw = () => {
      const p = list[i];
      $app.innerHTML = header(cfg.title, cfg.back) + `
        <main class="wrap">
          <div class="progress">${list.map((_, k) => `<span class="dot ${k < i ? 'ok' : k === i ? 'now' : ''}"></span>`).join('')}</div>
          <section class="card q-card" id="qcard">
            <div class="q-head"><span class="q-num">${i + 1} / ${list.length}</span><span class="q-tag">${cfg.tag ? cfg.tag(p) : ''}</span>
              <span class="q-tools"><button class="icon-btn" id="memo" title="풀이 메모장" aria-label="풀이 메모장">✏️</button><button class="icon-btn" id="speak" title="읽어 주기" aria-label="읽어 주기">🔊</button></span></div>
            <div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}
            <div class="flag-row"><button class="flag-link" id="flag">🚩 문제가 이상해요</button></div>
          </section>
          <div id="fb"></div>
          <section class="card answer-card">${answerUI(p)}${p.type !== 'choice' && useKeypad() ? padHTML(p, { hint: false, ok: i + 1 < list.length ? '다음 ▶' : '채점 🏁' })
            : `<div class="row">${p.type === 'choice' ? '' : `<button class="btn primary" id="next">${i + 1 < list.length ? '다음 ▶' : '채점하기 🏁'}</button>`}</div>`}
          </section>
        </main>`;
      $('#speak').onclick = () => speakEl($('#qcard'));
      $('#memo').onclick = () => MT.scratch.toggle();
      $('#flag').onclick = () => MT.extra.flagProblem(p);
      const go = ok => { MT.fx.tick(); ans[i] = ok; MT.scratch.close(); i++; if (i < list.length) draw(); else finish(); };
      if (p.type === 'choice') $app.querySelectorAll('.choice').forEach(b => (b.onclick = () => go(+b.dataset.k === p.answer)));
      else {
        const next = () => { const ok = judge(p); if (ok === null) { $('#fb').innerHTML = '<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요!</div></div>'; return; } go(ok); };
        if ($('#next')) $('#next').onclick = next;
        $app.querySelectorAll('.answer-card input').forEach((inp, k, all) => inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (k < all.length - 1 && !all[k + 1].value) all[k + 1].focus(); else next(); }));
        if (useKeypad()) attachKeypad($app, { onOk: next });
        else { const f = $app.querySelector('.answer-card input'); if (f && matchMedia('(pointer: fine)').matches) f.focus(); }
      }
      window.scrollTo(0, 0);
    };
    const finish = () => {
      list.forEach((p, k) => { S.record(p.uid, ans[k], p); tuneSkill(p, ans[k]); });
      const right = ans.filter(Boolean).length, score = Math.round((right / list.length) * 100);
      S.recordExam(cfg.key, score);
      if (score >= 90) setTimeout(MT.fx.celebrate, 200);
      const msg = score >= 90 ? '최고예요! 🏆' : score >= 70 ? '잘했어요! 👏' : score >= 50 ? '조금만 더 연습해요 🙂' : '개념을 다시 보고 오면 더 잘할 수 있어요 🌱';
      $app.innerHTML = header(cfg.title, cfg.back) + `
        <main class="wrap">
          <section class="card result"><div class="score">${score}<small>점</small></div><h2>${msg}</h2><p>${list.length}문제 중 <b>${right}</b>문제 정답 · 최고 ${S.data().exams[cfg.key].best}점</p>
            ${right < list.length ? '<p class="note-saved">📝 틀린 문제는 오답노트에 저장했어요.</p>' : ''}
            <div class="row wrap-row"><button class="btn primary" id="again">🔁 다시 풀기</button><a class="btn ghost" href="${cfg.back}">돌아가기</a></div></section>
          <h2 class="sec-title">채점 결과</h2>
          ${list.map((p, k) => `<div class="exam-item ${ans[k] ? 'ok' : 'no'}"><div class="ei-head"><b>${ans[k] ? '⭕' : '❌'} ${k + 1}번</b>${cfg.tag ? `<small>${cfg.tag(p)}</small>` : ''}</div>
            <div class="ei-q">${p.q}</div>${ans[k] ? '' : `<details><summary>풀이와 정답 보기</summary>${stepsHTML(p)}<div class="answer-line">정답: <b>${answerText(p)}</b></div></details>`}</div>`).join('')}
        </main>`;
      $('#again').onclick = cfg.again;
      checkBadges();
    };
    draw();
  }
  function viewUnitExam(id) {
    const def = MT.units[id], inf = info(id);
    if (!def || !inf) return viewHome();
    const round = new Set();
    const list = [[1, 2], [2, 3], [2, 3], [3, 4], [3, 4], [3, 4, 'C'], ['C', 'H'], ['H'], ['H'], ['H', 'T']].map(spec => freshProblem(id, spec, round));
    runExam({ title: `📋 ${inf.u.title} 단원 평가`, back: `#/unit/${id}`, key: id, list, again: () => viewUnitExam(id) });
  }
  function viewSemExam(code) {
    const [gr, si] = code.split('-').map(Number), g = MT.curriculum.find(x => x.grade === gr), s = g && g.semesters[si];
    if (!s) return viewHome();
    const round = new Set();
    const list = MT.shuffle(s.units.flatMap(u => [[1, 2, 3], [3, 4, 'H']].map(spec => freshProblem(u.id, spec, round))));
    runExam({ title: `📋 ${MT.gradeName(gr)} ${s.name} 총정리`, back: `#/grade/${gr}`, key: `sem${code}`, list, tag: p => info(p.uid).u.title, again: () => viewSemExam(code) });
  }

  // ======================================================================
  // 학습지 인쇄
  // ======================================================================
  function viewPrint() {
    const me = S.me();
    const st = { grade: (me && me.grade) || 2, unit: '', tier: 'normal', n: 10, sheet: null };
    const draw = () => {
      const g = MT.curriculum.find(x => x.grade === st.grade), units = g.semesters.flatMap(s => s.units.map(u => ({ ...u, sem: s.name })));
      if (!units.some(u => u.id === st.unit)) st.unit = units[0].id;
      $app.innerHTML = header('🖨️ 학습지 인쇄', '#/') + `
        <main class="wrap">
          <section class="card form no-print">
            <label class="f-label">학년</label>${MT.gradeSeg(st.grade)}
            <label class="f-label">단원</label><select id="punit" class="f-input">${units.map(u => `<option value="${u.id}"${u.id === st.unit ? ' selected' : ''}>${u.sem} · ${u.title}</option>`).join('')}</select>
            <label class="f-label">난이도</label><div class="seg">${Object.entries(TIERS).map(([k, t]) => `<button class="seg-btn${st.tier === k ? ' on' : ''}" data-t="${k}">${t.icon} ${t.name}</button>`).join('')}</div>
            <label class="f-label">문제 수</label><div class="seg">${[10, 20].map(x => `<button class="seg-btn${st.n === x ? ' on' : ''}" data-n="${x}">${x}문제</button>`).join('')}</div>
            <div class="row"><button class="btn primary" id="make">📄 학습지 만들기</button>${st.sheet ? '<button class="btn" id="doPrint">🖨️ 인쇄하기</button>' : ''}</div>
            ${st.sheet ? '<p class="caption">인쇄 창에서 “PDF로 저장”을 고르면 파일로 저장할 수 있어요.</p>' : ''}
          </section>
          ${st.sheet || ''}
        </main>`;
      $app.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => { st.grade = +b.dataset.g; st.sheet = null; draw(); }));
      $app.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { st.tier = b.dataset.t; draw(); }));
      $app.querySelectorAll('[data-n]').forEach(b => (b.onclick = () => { st.n = +b.dataset.n; draw(); }));
      $('#punit').onchange = e => { st.unit = e.target.value; };
      $('#make').onclick = () => { st.sheet = makeSheet(st); draw(); };
      const pr = $('#doPrint');
      if (pr) pr.onclick = () => window.print();
    };
    draw();
  }
  function makeSheet(st) {
    const def = MT.units[st.unit], inf = info(st.unit), t = TIERS[st.tier];
    const printRound = new Set();
    const list = Array.from({ length: st.n }, (_, i) => {
      return freshProblem(st.unit, t.lv[i % t.lv.length], printRound, { noSave: true });
    });
    const blank = p => (p.type === 'choice' ? `<div class="ws-choices">${p.choices.map((c, k) => `<span>${'①②③④'[k]} ${c}</span>`).join('')}</div>` : `<div class="ws-ans">답: ____________ ${p.unit || (p.labels ? `(${p.labels.join(', ')})` : p.fields ? p.fields.join(' ') : '')}</div>`);
    return `<section class="print-sheet">
      <div class="ws-head"><h2>${MT.gradeName(inf.g.grade)} ${inf.u.title} · ${t.name}</h2><span>이름: __________ &nbsp; 날짜: ____ 월 ____ 일 &nbsp; 점수: ______</span></div>
      ${list.map((p, i) => `<div class="ws-item"><b class="ws-no">${i + 1}.</b><div class="ws-body"><div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}${blank(p)}</div></div>`).join('')}
      <div class="ws-key"><h2>정답</h2><ol>${list.map(p => `<li>${answerText(p)}</li>`).join('')}</ol></div>
    </section>`;
  }

  // ======================================================================
  // 앱 설치 (PWA)
  // ======================================================================
  let deferredInstall = null;
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function renderInstall() {
    const box = document.getElementById('installBox');
    if (!box) return;
    if (isStandalone()) { box.innerHTML = ''; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredInstall) {
      box.innerHTML = '<button class="install-btn" id="installBtn">📲 앱으로 설치하기</button>';
      document.getElementById('installBtn').onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; renderInstall(); };
    } else if (ios) box.innerHTML = '<div class="install-tip">📲 Safari의 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 누르면 앱처럼 쓸 수 있어요.</div>';
    else box.innerHTML = '';
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderInstall(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; renderInstall(); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    let shown = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || shown) return;
      shown = true;
      const bar = document.createElement('div');
      bar.className = 'update-bar';
      bar.innerHTML = '✨ 새 버전이 있어요! <button>새로고침</button>';
      bar.querySelector('button').onclick = () => location.reload();
      document.body.appendChild(bar);
    });
  }

  // ======================================================================
  // 주소(#)에 따라 화면 고르기
  // ======================================================================
  function route() {
    window.scrollTo(0, 0);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    clearInterval(drillTimer);
    MT.scratch.close();
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (!S.me() && h[0] !== 'profile') return viewProfileForm();
    if (MT.extra.guard(h)) return;
    if (h[0] !== 'profile') MT.ev.checkIn();
    if (MT.routes[h[0]]) return MT.routes[h[0]](h);
    switch (h[0]) {
      case 'grade': return viewGrade(+h[1]);
      case 'contest': return viewContest(h[1]);
      case 'unit':
        if (h[2] === 'learn') return viewLearn(h[1], +(h[3] || 0));
        if (h[2] === 'practice' && h[3] === 'auto') return viewAuto(h[1]);
        if (h[2] === 'practice') return viewPractice(h[1], h[3] || 'normal');
        if (h[2] === 'exam') return viewUnitExam(h[1]);
        return viewUnit(h[1]);
      case 'today': return viewToday();
      case 'wrong': return viewWrong();
      case 'drill': return h[1] ? viewDrill(h[1]) : viewDrills();
      case 'badges': return viewBadges();
      case 'report': return viewReport();
      case 'settings': viewSettings(); if (h[1] === 'backup') $('#backup').scrollIntoView(); return;
      case 'profiles': return viewProfiles();
      case 'profile': return viewProfileForm(h[1] === 'edit' ? h[2] : null);
      case 'goal': return viewGoal();
      case 'family': return viewFamily();
      case 'print': return viewPrint();
      case 'exam': return viewSemExam(h[1] || '');
      default: return viewHome();
    }
  }
  // ---------- 숫자 뒤 조사 고치기: "8를" → "8을", "분수 + 은/는"도 분자를 보고 고친다 ----------
  const PAIRS = { 을: '을/를', 를: '을/를', 이: '이/가', 가: '이/가', 은: '은/는', 는: '은/는', 과: '과/와', 와: '과/와' };
  const JOSA_RE = /(\d+(?:\.\d+)?\)?)(을|를|이|가|은|는|과|와)(?=[\s.,!?)·:…]|$)/g;
  // 숫자 뒤 '로/으로': 끝자리가 0(십·백…), 3(삼), 6(육)이면 '으로'
  const BE_RE = /(\d+(?:\.\d+)?)(이에요|예요|이었어요|였어요)/g;
  const RO_RE = /(\d+(?:\.\d+)?)(으로|로)(?=[\s.,!?)·:…]|$)/g;
  const LEAD_RE = /^(을|를|이|가|은|는|과|와)(?=[\s.,!?)·:…]|$)/;
  function fixJosa(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const t of nodes) {
      if (t.parentElement && t.parentElement.closest('svg, textarea, pre')) continue;
      let v = t.nodeValue.replace(JOSA_RE, (m, n, pt) => n + MT.p(n.replace(')', ''), PAIRS[pt])).replace(RO_RE, (m, n) => n + (/[036]$/.test(n) ? '으로' : '로')).replace(BE_RE, (m, n, e) => MT.j(n, /었|였/.test(e) ? '이었어요/였어요' : '이에요/예요'));
      const prev = t.previousSibling, lead = v.match(LEAD_RE);
      if (lead && prev && prev.nodeType === 1 && prev.classList.contains('frac')) {
        const n = (prev.querySelector('.fn') || {}).textContent;
        if (/^\d+$/.test((n || '').trim())) v = MT.p(n.trim(), PAIRS[lead[1]]) + v.slice(1);
      }
      // 근호와 순환마디 뒤의 조사
      if (lead && prev && prev.nodeType === 1 && (prev.classList.contains('root') || prev.classList.contains('rd'))) {
        const n = (prev.textContent.match(/\d+$/) || [])[0];
        if (n) v = MT.p(n, PAIRS[lead[1]]) + v.slice(1);
      }
      // 분수 뒤의 이에요/예요
      const be = v.match(/^(이에요|예요)/);
      if (be && prev && prev.nodeType === 1 && prev.classList.contains('frac')) {
        const n = ((prev.querySelector('.fn') || {}).textContent || '').trim();
        if (/^\d+$/.test(n)) v = MT.p(n, '이에요/예요') + v.slice(be[1].length);
      }
      if (v !== t.nodeValue) t.nodeValue = v;
    }
  }
  new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(n => { if (n.nodeType === 1) fixJosa(n); else if (n.nodeType === 3 && n.parentNode) fixJosa(n.parentNode); }); })
    .observe($app, { childList: true, subtree: true });
  MT.fixJosa = fixJosa;

  MT.ui = { typedValue, whyBox, tuneSkill, freshProblem, variantOf, app: $app, header, answerUI, judge, answerText, stepsHTML, esc, toast, useKeypad, padHTML, attachKeypad, speakEl, info, unitName, allUnits, checkBadges, stars };
  applySettings();
  window.addEventListener('hashchange', route);
  route();
})();
