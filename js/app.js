// 화면 전환과 문제 풀이 흐름
(() => {
  const $app = document.getElementById('app');
  const S = MT.store;
  const ROUND = 5;
  const TODAY_N = 8;
  const PRAISE = ['정답이에요! 🎉', '훌륭해요! 👏', '맞았어요! 최고! 🌟', '와, 정말 잘했어요! 💯', '딩동댕! 🔔'];
  const AVATARS = ['🦉', '🐰', '🐻', '🐯', '🦊', '🐼', '🐸', '🐧', '🦄', '🐬', '🐱', '🐶'];
  const TIERS = {
    basic: { name: '기본', icon: '🌱', lv: [0, 0, 1, 1, 2], key: '@b', desc: '쉬운 문제로 개념 익히기' },
    normal: { name: '실력', icon: '⭐', lv: [0, 1, 2, 3, 4], key: '', desc: '교과서 수준 문제' },
    hard: { name: '도전', icon: '🏆', lv: [2, 3, 4, 'C', 'C'], key: '@h', desc: '여러 단계로 푸는 응용 문제' },
  };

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
  const unitName = id => { const i = info(id); return i ? `${i.g.grade}학년 ${i.u.title}` : ''; };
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
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => t.remove(), ms + 400);
  }
  const checkBadges = () => MT.badges.check().forEach((b, i) => setTimeout(() => toast(`<span class="t-big">${b.icon}</span> 새 배지! <b>${b.name}</b>`, 3200), i * 900));

  // ---------- 읽어 주기 ----------
  function speakEl(el) {
    if (!el || !('speechSynthesis' in window)) return;
    const c = el.cloneNode(true);
    c.querySelectorAll('svg, button, .no-read, table, .widget').forEach(x => x.remove());
    c.querySelectorAll('.frac').forEach(fr => { const [n, d] = fr.children; fr.replaceWith(` ${d.textContent}분의 ${n.textContent} `); });
    const t = c.textContent
      .replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/\+/g, ' 더하기 ')
      .replace(/[−-](?=\s*\d)/g, ' 빼기 ').replace(/=/g, ' 은 ').replace(/□/g, ' 네모 ')
      .replace(/°/g, '도').replace(/cm²/g, '제곱센티미터').replace(/cm³/g, '세제곱센티미터').replace(/%/g, '퍼센트').replace(/ : /g, ' 대 ')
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
            <div class="seg">${[2, 3, 4, 5, 6].map(g => `<button class="seg-btn${st.grade === g ? ' on' : ''}" data-g="${g}">${g}학년</button>`).join('')}</div>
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
          ${S.profiles().map(p => `<button class="profile-card${p.id === S.current() ? ' on' : ''}" data-id="${p.id}"><span class="p-av">${p.avatar}</span><b>${esc(p.name)}</b><small>${p.grade}학년</small></button>`).join('')}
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
          <div><h1>안녕, ${esc(me.name)}!</h1>
            <p>${streak ? `🔥 <b>${streak}일</b> 연속 공부 중` : '오늘 첫 문제를 풀어 볼까요?'} · 오늘 푼 문제 <b>${today.solved}</b>개</p></div>
        </section>
        <div id="installBox"></div>
        <nav class="big-menu">
          <a class="bm today${doneToday ? ' done' : ''}" href="#/today"><span>☀️</span><b>오늘의 학습</b><small>${doneToday ? '오늘 완료! ✅ 한 번 더 해도 돼요' : `${TODAY_N}문제 · 약 5분`}</small></a>
          <a class="bm wrong" href="#/wrong"><span>📝</span><b>오답노트</b><small>${d.wrong.length ? `다시 풀 문제 ${d.wrong.length}개` : '틀린 문제가 없어요'}</small></a>
          <a class="bm mine" href="#/grade/${me.grade}" style="--c:${g ? g.color : '#ff8787'}"><span>${g ? g.icon : '📚'}</span><b>${me.grade}학년 공부하기</b><small>개념 배우기 · 문제 풀기</small></a>
          <a class="bm drill" href="#/drill"><span>⚡</span><b>계산 연습</b><small>1분 동안 빠르게!</small></a>
        </nav>
        <h2 class="sec-title">다른 학년</h2>
        <nav class="grades small">
          ${MT.curriculum.map(x => `<a class="grade-btn" href="#/grade/${x.grade}" style="--c:${x.color}"><span class="g-icon">${x.icon}</span><span class="g-name">${x.grade}학년</span></a>`).join('')}
        </nav>
        <nav class="foot-menu">
          <a href="#/badges">🏅<span>배지 ${badgeN}/${MT.badges.LIST.length}</span></a>
          <a href="#/report">📊<span>학습 리포트</span></a>
          <a href="#/settings">⚙️<span>설정</span></a>
        </nav>
      </main>`;
    renderInstall();
  }

  // ======================================================================
  // 학년, 단원
  // ======================================================================
  function viewGrade(grade) {
    const g = MT.curriculum.find(x => x.grade === grade);
    if (!g) return viewHome();
    const st = S.data().stars;
    $app.innerHTML = header(`${g.icon} ${g.grade}학년`, '#/') + `
      <main class="wrap">
        ${g.semesters.map(s => `
          <h2 class="sec-title">${s.name}</h2>
          <div class="units">
            ${s.units.map(u => `
              <a class="unit-card" href="#/unit/${u.id}" style="--c:${g.color}">
                <span class="u-icon">${u.icon}</span>
                <span class="u-title">${u.title}</span>
                <span class="u-stars">${stars(st[u.id] || 0)}${st[u.id + '@h'] >= 3 ? ' <span title="도전 성공">🏆</span>' : ''}</span>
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
          <h2>${g.grade}학년 · ${u.title}</h2>
          <p>${def.intro}</p>
          ${stat ? `<p class="u-stat">지금까지 ${stat.solved}문제 · 정답률 ${Math.round((stat.correct / stat.solved) * 100)}%</p>` : ''}
        </section>
        <a class="menu-btn learn wide" href="#/unit/${id}/learn/0"><span>📖</span>개념 배우기<small>그림으로 차근차근 (${def.learn.length}장)</small></a>
        <h2 class="sec-title">✏️ 문제 풀기</h2>
        <div class="tiers">
          ${Object.entries(TIERS).map(([k, t]) => `
            <a class="tier ${k}" href="#/unit/${id}/practice/${k}">
              <span class="t-icon">${t.icon}</span><b>${t.name}</b><small>${t.desc}</small>${stars(st[id + t.key] || 0)}
            </a>`).join('')}
        </div>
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
          <div class="q-head"><span class="q-num">${i + 1} / ${n}</span><button class="icon-btn" id="speak" title="읽어 주기">🔊</button></div>
          <h2>${slide.title}</h2>
          ${body}
        </article>
        <div class="row nav-row">
          ${i > 0 ? `<a class="btn ghost" href="#/unit/${id}/learn/${i - 1}">◀ 이전</a>` : '<span></span>'}
          ${i < n - 1 ? `<a class="btn primary" href="#/unit/${id}/learn/${i + 1}">다음 ▶</a>` : `<a class="btn primary" href="#/unit/${id}">✏️ 문제 풀러 가기</a>`}
        </div>
      </main>`;
    $('#speak').onclick = () => speakEl($('#slide'));
    MT.mountWidgets($('#slide'));
    window.scrollTo(0, 0);
  }

  // ======================================================================
  // 문제 풀이 엔진 (단원 연습, 오늘의 학습, 오답노트가 함께 쓴다)
  // ======================================================================
  function answerText(p) {
    if (p.answerText) return p.answerText;
    if (p.type === 'fraction') return MT.f(p.answer[0], p.answer[1]);
    if (p.type === 'choice') return p.choices[p.answer];
    if (p.type === 'multi') return p.answer.map((v, k) => `${MT.fmt(v)}${p.fields[k]}`).join(' ');
    if (p.type === 'mixed') { const [w, n, d] = p.answer; return `${w || ''}${n ? MT.f(n, d) : ''}${p.unit ? ' ' + p.unit : ''}`; }
    return `${MT.fmt(p.answer)}${p.unit ? ' ' + p.unit : ''}`;
  }
  function answerUI(p) {
    const unit = p.unit ? `<span class="unit">${p.unit}</span>` : '';
    if (p.type === 'choice') return `<div class="choices">${p.choices.map((c, k) => `<button class="choice" data-k="${k}">${c}</button>`).join('')}</div>`;
    const fracIn = `<div class="frac-in"><input id="an" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분자" aria-label="분자"><div class="bar"></div><input id="ad" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분모" aria-label="분모"></div>`;
    if (p.type === 'fraction') return `<div class="ans-row"><span class="ans-label">답</span>${fracIn}${unit}</div>`;
    if (p.type === 'mixed') return `<div class="ans-row"><span class="ans-label">답</span><input id="aw" class="ans small" inputmode="numeric" autocomplete="off" placeholder="자연수" aria-label="자연수 부분">${fracIn}${unit}</div><div class="ans-note">자연수 부분이 없으면 비워 두세요.</div>`;
    if (p.type === 'multi') return `<div class="ans-row"><span class="ans-label">답</span>${p.fields.map((fl, k) => `<input id="f${k}" class="ans small" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="${fl}"><span class="unit">${fl}</span>`).join('')}</div>`;
    return `<div class="ans-row"><span class="ans-label">답</span><input id="ans" class="ans" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="답">${unit}</div>`;
  }
  const stepsHTML = p => `<ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;
  function judge(p) {
    if (p.type === 'fraction') {
      const n = parseInt($('#an').value, 10), d = parseInt($('#ad').value, 10);
      if (isNaN(n) || isNaN(d)) return null;
      if (d === 0) return false;
      if (p.lowest && MT.gcd(Math.abs(n), d) !== 1) return false;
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
      const vals = p.fields.map((_, k) => $(`#f${k}`).value.replace(/[,\s]/g, ''));
      if (vals.some(v => v === '')) return null;
      return vals.every((v, k) => Math.abs(Number(v) - p.answer[k]) < 1e-6);
    }
    const v = $('#ans').value.replace(/[,\s원]/g, '');
    if (!v) return null;
    const x = Number(v);
    if (isNaN(x)) return false;
    return Math.abs(x - p.answer) < 1e-6;
  }

  // cfg: { title, back, total, next(i) → 문제, tag(p) → 작은 글, onDone(p, firstTry), finish(results) → 결과 화면 html }
  function runQuiz(cfg) {
    const st = { i: 0, tries: 0, results: [], p: null, done: false };
    const fb = html => {
      const el = $('#fb');
      el.innerHTML = html;
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const nb = $('#nextBtn');
      if (nb) nb.onclick = () => { if (st.i + 1 < cfg.total) { st.i++; newProblem(); } else finish(); };
    };
    const nextBtn = () => `<div class="row"><button class="btn primary" id="nextBtn">${st.i + 1 < cfg.total ? '다음 문제 ▶' : '결과 보기 🏁'}</button></div>`;
    const lock = () => $app.querySelectorAll('.answer-card input, .answer-card button').forEach(x => (x.disabled = true));
    const done = firstTry => {
      st.done = true;
      lock();
      if (st.p.uid) S.record(st.p.uid, firstTry, st.p);
      if (cfg.onDone) cfg.onDone(st.p, firstTry);
      checkBadges();
    };

    function result(ok, btn) {
      if (st.done) return;
      const p = st.p;
      if (ok) {
        st.results[st.i] = st.tries === 0 ? 1 : 0.5;
        if (btn) btn.classList.add('right');
        done(st.tries === 0);
        fb(`<div class="fb good"><div class="fb-title">${MT.pick(PRAISE)}</div><details><summary>풀이 다시 보기</summary>${stepsHTML(p)}</details>${nextBtn()}</div>`);
      } else if (st.tries === 0) {
        st.tries = 1;
        if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
        $app.querySelectorAll('.answer-card input').forEach(x => (x.value = ''));
        fb(`<div class="fb retry"><div class="fb-title">🤔 다시 한번 생각해 볼까요?</div><div class="hint">${p.hint}</div></div>`);
        const first = $app.querySelector('.answer-card input');
        if (first) first.focus();
      } else {
        st.results[st.i] = 0;
        if (btn) btn.classList.add('wrong');
        if (p.type === 'choice') $app.querySelector(`.choice[data-k="${p.answer}"]`).classList.add('right');
        done(false);
        fb(`<div class="fb sol"><div class="fb-title">💪 괜찮아요! 같이 풀어 봐요.</div>${stepsHTML(p)}<div class="answer-line">정답: <b>${answerText(p)}</b></div>
          ${p.fromWrong ? '' : '<p class="note-saved">📝 오답노트에 저장했어요.</p>'}${nextBtn()}</div>`);
      }
    }

    function newProblem() {
      MT.scratch.close();
      st.p = cfg.next(st.i);
      st.tries = 0;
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
              <span class="q-tools"><button class="icon-btn" id="memo" title="풀이 메모장">✏️</button><button class="icon-btn" id="speak" title="읽어 주기">🔊</button></span></div>
            <div class="q-text">${p.q}</div>
            ${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}
          </section>
          <section class="card answer-card">
            ${answerUI(p)}
            <div class="row">
              <button class="btn ghost" id="hintBtn">💡 힌트</button>
              ${p.type === 'choice' ? '' : '<button class="btn primary" id="check">확인하기</button>'}
            </div>
          </section>
          <div id="fb"></div>
        </main>`;
      $('#speak').onclick = () => speakEl($('#qcard'));
      $('#memo').onclick = () => MT.scratch.toggle();
      $('#hintBtn').onclick = () => { if (!st.done) fb(`<div class="fb hintbox"><div class="fb-title">💡 힌트</div><div class="hint">${p.hint}</div></div>`); };
      if (p.type === 'choice') {
        $app.querySelectorAll('.choice').forEach(b => (b.onclick = () => result(+b.dataset.k === p.answer, b)));
      } else {
        const check = () => {
          const ok = judge(p);
          if (ok === null) return fb('<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요!</div></div>');
          result(ok);
        };
        $('#check').onclick = check;
        $app.querySelectorAll('.answer-card input').forEach((inp, k, all) => {
          inp.addEventListener('keydown', e => {
            if (e.key !== 'Enter') return;
            if (k < all.length - 1 && !all[k + 1].value) all[k + 1].focus();
            else check();
          });
        });
        const first = $app.querySelector('.answer-card input');
        if (first && matchMedia('(pointer: fine)').matches) first.focus();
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
    runQuiz({
      title: `${t.icon} ${inf.u.title} · ${t.name}`, back: `#/unit/${id}`, total: ROUND,
      next: i => {
        const lv = t.lv[i];
        const p = lv === 'C' ? (MT.challenge[id] ? MT.challenge[id]() : def.problem(4)) : def.problem(lv);
        p.uid = id;
        return p;
      },
      finish: rs => {
        const s = starOf(scoreOf(rs), ROUND);
        S.setStars(id + t.key, s);
        return `<section class="card result"><div class="big-stars">${stars(s)}</div><h2>${MSG[s]}</h2>
          <p>${ROUND}문제 중 <b>${rs.filter(r => r > 0).length}</b>문제를 맞혔어요!</p>
          ${s === 3 && tier !== 'hard' ? `<p>다음 단계 <a class="link" href="#/unit/${id}/practice/${tier === 'basic' ? 'normal' : 'hard'}">${tier === 'basic' ? '⭐ 실력' : '🏆 도전'}</a>에 도전해 볼까요?</p>` : ''}
          <div class="row wrap-row"><button class="btn primary" id="again">🔁 다시 풀기</button><a class="btn" href="#/unit/${id}/learn/0">📖 개념 다시 보기</a><a class="btn ghost" href="#/unit/${id}">단원으로</a></div></section>`;
      },
      again: () => viewPractice(id, tier),
    });
  }

  // ---------- 오늘의 학습 ----------
  function viewToday() {
    const me = S.me();
    if (!me) return viewHome();
    const d = S.data();
    const review = d.wrong.slice(0, 3).map(w => ({ ...JSON.parse(JSON.stringify(w.p)), uid: w.uid, fromWrong: true, wrongId: w.id }));
    const mine = allUnits().filter(u => u.grade === me.grade).concat(me.grade ? [] : allUnits());
    const studied = mine.filter(u => d.stats[u.id] || d.stars[u.id]);
    const pool = studied.length >= 2 ? studied : mine;
    const list = review.slice();
    while (list.length < TODAY_N) {
      const u = MT.pick(pool), p = MT.units[u.id].problem(MT.R(1, 3));
      p.uid = u.id;
      list.push(p);
    }
    runQuiz({
      title: '☀️ 오늘의 학습', back: '#/', total: list.length,
      next: i => list[i],
      tag: p => (p.fromWrong ? '📝 오답 복습 · ' : '') + unitName(p.uid),
      onDone: (p, firstTry) => { if (p.wrongId && S.reviewWrong(p.wrongId, firstTry)) toast('🎓 오답노트 문제를 <b>졸업</b>했어요!'); },
      finish: rs => {
        S.data().todayDone[S.dayKey()] = true;
        S.save();
        const s = starOf(scoreOf(rs), list.length);
        return `<section class="card result"><div class="big-emoji">☀️</div><h2>오늘의 학습 끝! ${stars(s)}</h2>
          <p>${list.length}문제 중 <b>${rs.filter(r => r > 0).length}</b>문제를 맞혔어요. 🔥 ${S.streak()}일 연속 공부 중!</p>
          <div class="row wrap-row"><a class="btn primary" href="#/">🏠 처음으로</a><a class="btn" href="#/wrong">📝 오답노트</a></div></section>`;
      },
    });
  }

  // ---------- 오답노트 ----------
  function viewWrong() {
    const d = S.data();
    const list = d.wrong;
    $app.innerHTML = header('📝 오답노트', '#/') + `
      <main class="wrap">
        <section class="card wrong-head">
          <p>틀린 문제를 모아 두었어요. <b>연속 2번</b> 맞히면 졸업해서 노트에서 빠져요. 🎓</p>
          <p class="u-stat">지금까지 졸업한 문제: <b>${d.graduated}</b>개</p>
          ${list.length ? `<div class="row"><button class="btn primary" id="review">✏️ 다시 풀기 (${Math.min(10, list.length)}문제)</button></div>` : '<p class="empty">틀린 문제가 하나도 없어요! 👍</p>'}
        </section>
        ${list.map(w => `<div class="wrong-item"><div><b>${unitName(w.uid)}</b><div class="w-q">${w.p.q.replace(/<br>/g, ' ').replace(/<(?!span|\/span)[^>]+>/g, '')}</div></div>
          <div class="w-right"><span class="w-streak" title="연속으로 맞힌 횟수">${'●'.repeat(w.streak)}${'○'.repeat(2 - w.streak)}</span><button class="w-del" data-id="${w.id}" aria-label="지우기">✕</button></div></div>`).reverse().join('')}
      </main>`;
    $app.querySelectorAll('.w-del').forEach(b => (b.onclick = () => { if (!confirm('이 문제를 오답노트에서 지울까요?')) return; d.wrong = d.wrong.filter(x => x.id !== b.dataset.id); S.save(); viewWrong(); }));
    const rv = $('#review');
    if (rv) rv.onclick = () => {
      const items = list.slice(0, 10).map(w => ({ ...JSON.parse(JSON.stringify(w.p)), uid: w.uid, fromWrong: true, wrongId: w.id }));
      runQuiz({
        title: '📝 오답 다시 풀기', back: '#/wrong', total: items.length, next: i => items[i], tag: p => unitName(p.uid),
        onDone: (p, firstTry) => { if (S.reviewWrong(p.wrongId, firstTry)) toast('🎓 이 문제는 <b>졸업</b>이에요!'); },
        finish: rs => `<section class="card result"><div class="big-emoji">📝</div><h2>복습 끝!</h2><p>${items.length}문제 중 <b>${rs.filter(r => r === 1).length}</b>문제를 한 번에 맞혔어요.</p>
          <p>남은 오답: <b>${S.data().wrong.length}</b>개 · 졸업: <b>${S.data().graduated}</b>개</p><div class="row wrap-row"><a class="btn primary" href="#/wrong">📝 오답노트로</a><a class="btn" href="#/">🏠 처음으로</a></div></section>`,
      });
    };
  }

  // ======================================================================
  // 계산 연습
  // ======================================================================
  function viewDrills() {
    const me = S.me(), best = S.data().drills;
    $app.innerHTML = header('⚡ 계산 연습', '#/') + `
      <main class="wrap">
        <p class="lead">1분 동안 몇 문제를 맞힐 수 있을까요? 화면의 숫자판으로 빠르게 답을 써요.</p>
        <div class="drills">${MT.drills.map(dr => `<a class="drill-card${me && dr.grade <= me.grade ? '' : ' later'}" href="#/drill/${dr.id}"><span class="d-icon">${dr.icon}</span><b>${dr.name}</b><small>${dr.grade}학년~ · 최고 ${best[dr.id] || 0}개</small></a>`).join('')}</div>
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
        if (Math.abs(Number(typed) - cur.a) < 1e-9) { correct++; $('#dc').textContent = correct; show('right'); setTimeout(nextQ, 180); }
        else { show('wrong'); setTimeout(() => { typed = ''; $('#da').innerHTML = `정답 ${cur.a}`; setTimeout(nextQ, 700); }, 250); }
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
    const weak = Object.entries(d.stats).filter(([, s]) => s.solved >= 3).map(([id, s]) => ({ id, s, r: s.correct / s.solved })).sort((a, b) => a.r - b.r).slice(0, 5);
    const gradeRows = MT.curriculum.map(g => { const us = g.semesters.flatMap(s => s.units); const got = us.reduce((a, u) => a + (d.stars[u.id] || 0), 0); const touched = us.filter(u => d.stats[u.id]).length; return [`${g.grade}학년`, `${touched} / ${us.length}`, `⭐ ${got} / ${us.length * 3}`]; });
    $app.innerHTML = header('📊 학습 리포트', '#/') + `
      <main class="wrap">
        <section class="card"><h2>${me.avatar} ${esc(me.name)} (${me.grade}학년)</h2>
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
        </section>
        <h2 class="sec-title">프로필</h2>
        <section class="card">
          ${S.profiles().map(p => `<div class="prof-row"><span class="p-av">${p.avatar}</span><b>${esc(p.name)}</b><small>${p.grade}학년</small>${p.id === S.current() ? '<em>사용 중</em>' : `<button class="btn mini" data-use="${p.id}">바꾸기</button>`}
            <a class="btn mini ghost" href="#/profile/edit/${p.id}">고치기</a><button class="btn mini ghost" data-del="${p.id}">지우기</button></div>`).join('')}
          <div class="row"><a class="btn" href="#/profile/new">➕ 새 프로필</a></div>
        </section>
      </main>`;
    $app.querySelectorAll('[data-theme]').forEach(b => (b.onclick = () => { S.setSetting('theme', b.dataset.theme); applySettings(); viewSettings(); }));
    $app.querySelectorAll('[data-font]').forEach(b => (b.onclick = () => { S.setSetting('font', b.dataset.font); applySettings(); viewSettings(); }));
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
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    clearInterval(drillTimer);
    MT.scratch.close();
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (!S.me() && h[0] !== 'profile') return viewProfileForm();
    switch (h[0]) {
      case 'grade': return viewGrade(+h[1]);
      case 'unit':
        if (h[2] === 'learn') return viewLearn(h[1], +(h[3] || 0));
        if (h[2] === 'practice') return viewPractice(h[1], h[3] || 'normal');
        return viewUnit(h[1]);
      case 'today': return viewToday();
      case 'wrong': return viewWrong();
      case 'drill': return h[1] ? viewDrill(h[1]) : viewDrills();
      case 'badges': return viewBadges();
      case 'report': return viewReport();
      case 'settings': return viewSettings();
      case 'profiles': return viewProfiles();
      case 'profile': return viewProfileForm(h[1] === 'edit' ? h[2] : null);
      default: return viewHome();
    }
  }
  applySettings();
  window.addEventListener('hashchange', route);
  route();
})();
