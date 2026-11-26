// 화면 전환과 문제 풀이 흐름
(() => {
  const $app = document.getElementById('app');
  const KEY = 'mathtime-progress-v1';
  const ROUND = 5; // 한 번에 푸는 문제 수
  const PRAISE = ['정답이에요! 🎉', '훌륭해요! 👏', '맞았어요! 최고! 🌟', '와, 정말 잘했어요! 💯', '딩동댕! 🔔'];

  const loadP = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const saveStars = (id, s) => {
    const p = loadP();
    if (!(p[id] >= s)) { p[id] = s; localStorage.setItem(KEY, JSON.stringify(p)); }
  };
  const stars = n => `<span class="stars">${'★'.repeat(n)}<span class="off">${'☆'.repeat(3 - n)}</span></span>`;
  const header = (title, back) => `
    <header class="top">
      ${back ? `<a class="nav" href="${back}" aria-label="뒤로">◀</a>` : '<span class="nav-space"></span>'}
      <h1>${title}</h1>
      <a class="nav" href="#/" aria-label="처음으로">🏠</a>
    </header>`;
  const $ = s => $app.querySelector(s);

  function info(id) {
    for (const g of MT.curriculum) for (const s of g.semesters) for (const u of s.units) if (u.id === id) return { g, s, u };
    return null;
  }

  // 🔊 읽어 주기
  function speakEl(el) {
    if (!el || !('speechSynthesis' in window)) return;
    const c = el.cloneNode(true);
    c.querySelectorAll('svg, button, .no-read, table').forEach(x => x.remove());
    c.querySelectorAll('.frac').forEach(fr => {
      const [n, d] = fr.children;
      fr.replaceWith(` ${d.textContent}분의 ${n.textContent} `);
    });
    const t = c.textContent
      .replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/\+/g, ' 더하기 ')
      .replace(/[−-](?=\s*\d)/g, ' 빼기 ').replace(/=/g, ' 은 ').replace(/□/g, ' 네모 ')
      .replace(/°/g, '도').replace(/cm²/g, '제곱센티미터').replace(/%/g, '퍼센트').replace(/ : /g, ' 대 ')
      .replace(/\s+/g, ' ');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ko-KR';
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  // ---------- 처음 화면 ----------
  function viewHome() {
    const p = loadP();
    const gradeStars = g => g.semesters.flatMap(s => s.units).filter(u => u.id).reduce((a, u) => a + (p[u.id] || 0), 0);
    const gradeMax = g => g.semesters.flatMap(s => s.units).filter(u => u.id).length * 3;
    $app.innerHTML = `
      <main class="wrap">
        <section class="hero">
          <div class="mascot">🦉</div>
          <h1>수학 시간</h1>
          <p>그림으로 보고, 직접 풀면서 배우는 초등 수학</p>
        </section>
        <div id="installBox"></div>
        <h2 class="sec-title">몇 학년이에요?</h2>
        <nav class="grades">
          ${MT.curriculum.map(g => `
            <a class="grade-btn" href="#/grade/${g.grade}" style="--c:${g.color}">
              <span class="g-icon">${g.icon}</span>
              <span class="g-name">${g.grade}학년</span>
              <span class="g-stars">⭐ ${gradeStars(g)} / ${gradeMax(g)}</span>
            </a>`).join('')}
        </nav>
      </main>`;
    renderInstall();
  }

  // ---------- 학년 화면 ----------
  function viewGrade(grade) {
    const g = MT.curriculum.find(x => x.grade === grade);
    if (!g) return viewHome();
    const p = loadP();
    $app.innerHTML = header(`${g.icon} ${g.grade}학년`, '#/') + `
      <main class="wrap">
        ${g.semesters.map(s => `
          <h2 class="sec-title">${s.name}</h2>
          <div class="units">
            ${s.units.map(u => u.id && MT.units[u.id] ? `
              <a class="unit-card" href="#/unit/${u.id}" style="--c:${g.color}">
                <span class="u-icon">${u.icon}</span>
                <span class="u-title">${u.title}</span>
                ${stars(p[u.id] || 0)}
              </a>` : `
              <div class="unit-card soon">
                <span class="u-icon">${u.icon}</span>
                <span class="u-title">${u.title}</span>
                <span class="soon-tag">준비 중</span>
              </div>`).join('')}
          </div>`).join('')}
      </main>`;
  }

  // ---------- 단원 화면 ----------
  function viewUnit(id) {
    const def = MT.units[id], inf = info(id);
    if (!def || !inf) return viewHome();
    const { g, u } = inf;
    $app.innerHTML = header(`${u.icon} ${u.title}`, `#/grade/${g.grade}`) + `
      <main class="wrap">
        <section class="card unit-intro" style="--c:${g.color}">
          <div class="big-icon">${u.icon}</div>
          <h2>${g.grade}학년 · ${u.title}</h2>
          <p>${def.intro}</p>
          ${stars(loadP()[id] || 0)}
        </section>
        <div class="menu">
          <a class="menu-btn learn" href="#/unit/${id}/learn/0"><span>📖</span>개념 배우기<small>그림으로 차근차근 (${def.learn.length}장)</small></a>
          <a class="menu-btn practice" href="#/unit/${id}/practice"><span>✏️</span>문제 풀기<small>${ROUND}문제 · 별 3개에 도전!</small></a>
        </div>
      </main>`;
  }

  // ---------- 개념 배우기 ----------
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
          ${i < n - 1 ? `<a class="btn primary" href="#/unit/${id}/learn/${i + 1}">다음 ▶</a>`
            : `<a class="btn primary" href="#/unit/${id}/practice">✏️ 문제 풀러 가기</a>`}
        </div>
      </main>`;
    $('#speak').onclick = () => speakEl($('#slide'));
    window.scrollTo(0, 0);
  }

  // ---------- 문제 풀기 ----------
  function answerText(p) {
    if (p.answerText) return p.answerText;
    if (p.type === 'fraction') return MT.f(p.answer[0], p.answer[1]);
    if (p.type === 'choice') return p.choices[p.answer];
    if (p.type === 'multi') return p.answer.map((v, k) => `${MT.fmt(v)}${p.fields[k]}`).join(' ');
    if (p.type === 'mixed') {
      const [w, n, d] = p.answer;
      return `${w || ''}${n ? MT.f(n, d) : ''}${p.unit ? ' ' + p.unit : ''}`;
    }
    return `${MT.fmt(p.answer)}${p.unit ? ' ' + p.unit : ''}`;
  }
  function answerUI(p) {
    const unit = p.unit ? `<span class="unit">${p.unit}</span>` : '';
    if (p.type === 'choice') {
      return `<div class="choices">${p.choices.map((c, k) => `<button class="choice" data-k="${k}">${c}</button>`).join('')}</div>`;
    }
    if (p.type === 'fraction') {
      return `<div class="ans-row"><span class="ans-label">답</span>
        <div class="frac-in"><input id="an" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분자" aria-label="분자">
        <div class="bar"></div><input id="ad" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분모" aria-label="분모"></div>${unit}</div>`;
    }
    if (p.type === 'multi') {
      return `<div class="ans-row"><span class="ans-label">답</span>${p.fields.map((fl, k) =>
        `<input id="f${k}" class="ans small" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="${fl}"><span class="unit">${fl}</span>`).join('')}</div>`;
    }
    if (p.type === 'mixed') {
      return `<div class="ans-row"><span class="ans-label">답</span>
        <input id="aw" class="ans small" inputmode="numeric" autocomplete="off" placeholder="자연수" aria-label="자연수 부분">
        <div class="frac-in"><input id="an" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분자" aria-label="분자">
        <div class="bar"></div><input id="ad" class="ans small" inputmode="numeric" autocomplete="off" placeholder="분모" aria-label="분모"></div>${unit}</div>
        <div class="ans-note">자연수 부분이 없으면 비워 두세요.</div>`;
    }
    return `<div class="ans-row"><span class="ans-label">답</span><input id="ans" class="ans" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="답">${unit}</div>`;
  }
  const stepsHTML = p => `<ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>`;

  function viewPractice(id) {
    const def = MT.units[id], inf = info(id);
    if (!def || !inf) return viewHome();
    const st = { i: 0, tries: 0, results: [], p: null, done: false };

    const fb = html => {
      const el = $('#fb');
      el.innerHTML = html;
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const nb = $('#nextBtn');
      if (nb) nb.onclick = () => {
        if (st.i + 1 < ROUND) { st.i++; newProblem(); } else finish();
      };
    };
    const nextBtn = () => `<div class="row"><button class="btn primary" id="nextBtn">${st.i + 1 < ROUND ? '다음 문제 ▶' : '결과 보기 🏁'}</button></div>`;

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
        const w = wv ? parseInt(wv, 10) : 0, n = nv ? parseInt(nv, 10) : 0, d = dv ? parseInt(dv, 10) : 1;
        if ([w, n, d].some(isNaN) || d === 0) return false;
        if (nv && !dv) return null;
        const [aw, an, ad] = p.answer;
        if ((p.proper || p.lowest) && n >= d) return false;
        if (p.lowest && n && MT.gcd(n, d) !== 1) return false;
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

    function lock() {
      $app.querySelectorAll('.answer-card input, .answer-card button').forEach(x => (x.disabled = true));
    }

    function result(ok, btn) {
      if (st.done) return;
      const p = st.p;
      if (ok) {
        st.results[st.i] = st.tries === 0 ? 1 : 0.5;
        st.done = true;
        lock();
        if (btn) btn.classList.add('right');
        fb(`<div class="fb good"><div class="fb-title">${MT.pick(PRAISE)}</div>
          <details><summary>풀이 다시 보기</summary>${stepsHTML(p)}</details>${nextBtn()}</div>`);
      } else if (st.tries === 0) {
        st.tries = 1;
        if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
        $app.querySelectorAll('.answer-card input').forEach(x => (x.value = ''));
        fb(`<div class="fb retry"><div class="fb-title">🤔 다시 한번 생각해 볼까요?</div><div class="hint">${p.hint}</div></div>`);
        const first = $app.querySelector('.answer-card input');
        if (first) first.focus();
      } else {
        st.results[st.i] = 0;
        st.done = true;
        lock();
        if (btn) btn.classList.add('wrong');
        if (p.type === 'choice') $app.querySelector(`.choice[data-k="${p.answer}"]`).classList.add('right');
        fb(`<div class="fb sol"><div class="fb-title">💪 괜찮아요! 같이 풀어 봐요.</div>${stepsHTML(p)}
          <div class="answer-line">정답: <b>${answerText(p)}</b></div>${nextBtn()}</div>`);
      }
    }

    function newProblem() {
      st.p = def.problem(st.i);
      st.tries = 0;
      st.done = false;
      draw();
    }

    function draw() {
      const p = st.p;
      $app.innerHTML = header(`✏️ ${inf.u.title}`, `#/unit/${id}`) + `
        <main class="wrap">
          <div class="progress">${Array.from({ length: ROUND }, (_, k) => {
            const r = st.results[k];
            const cls = k < st.i ? (r === 1 ? 'ok' : r ? 'half' : 'no') : k === st.i ? 'now' : '';
            return `<span class="dot ${cls}"></span>`;
          }).join('')}</div>
          <section class="card q-card" id="qcard">
            <div class="q-head"><span class="q-num">문제 ${st.i + 1}</span><button class="icon-btn" id="speak" title="읽어 주기">🔊</button></div>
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
      $('#hintBtn').onclick = () => { if (!st.done) fb(`<div class="fb hintbox"><div class="fb-title">💡 힌트</div><div class="hint">${p.hint}</div></div>`); };
      if (p.type === 'choice') {
        $app.querySelectorAll('.choice').forEach(b => (b.onclick = () => result(+b.dataset.k === p.answer, b)));
      } else {
        const check = () => {
          const ok = judge(p);
          if (ok === null) {
            fb('<div class="fb hintbox"><div class="fb-title">✍️ 답을 먼저 써 주세요!</div></div>');
            return;
          }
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
      const score = st.results.reduce((a, b) => a + b, 0);
      const s = score >= 4.5 ? 3 : score >= 3 ? 2 : score >= 1.5 ? 1 : 0;
      saveStars(id, s);
      const msg = ['괜찮아요! 개념 배우기부터 다시 해 볼까요? 🌱', '좋아요! 개념을 한 번 더 보면 더 잘할 수 있어요 🙂', '아주 잘했어요! 👏', '최고예요! 수학 박사님! 🏆'][s];
      $app.innerHTML = header(`✏️ ${inf.u.title}`, `#/unit/${id}`) + `
        <main class="wrap">
          <section class="card result">
            <div class="big-stars">${stars(s)}</div>
            <h2>${msg}</h2>
            <p>${ROUND}문제 중 <b>${st.results.filter(r => r > 0).length}</b>문제를 맞혔어요!</p>
            <div class="row wrap-row">
              <button class="btn primary" id="again">🔁 다시 풀기</button>
              <a class="btn" href="#/unit/${id}/learn/0">📖 개념 다시 보기</a>
              <a class="btn ghost" href="#/grade/${inf.g.grade}">📚 단원 목록</a>
            </div>
          </section>
        </main>`;
      $('#again').onclick = () => viewPractice(id);
    }

    newProblem();
  }

  // ---------- 앱 설치 (PWA) ----------
  let deferredInstall = null;
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function renderInstall() {
    const box = document.getElementById('installBox');
    if (!box) return;
    if (isStandalone()) { box.innerHTML = ''; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (deferredInstall) {
      box.innerHTML = `<button class="install-btn" id="installBtn">📲 앱으로 설치하기</button>`;
      document.getElementById('installBtn').onclick = async () => {
        deferredInstall.prompt();
        await deferredInstall.userChoice.catch(() => {});
        deferredInstall = null;
        renderInstall();
      };
    } else if (ios) {
      box.innerHTML = `<div class="install-tip">📲 Safari의 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 누르면 앱처럼 쓸 수 있어요.</div>`;
    } else box.innerHTML = '';
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderInstall(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; renderInstall(); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      // 앱을 다시 볼 때마다 새 버전이 있는지 확인
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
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

  // ---------- 주소(#)에 따라 화면 고르기 ----------
  function route() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'grade') return viewGrade(+h[1]);
    if (h[0] === 'unit') {
      if (h[2] === 'learn') return viewLearn(h[1], +(h[3] || 0));
      if (h[2] === 'practice') return viewPractice(h[1]);
      return viewUnit(h[1]);
    }
    viewHome();
  }
  window.addEventListener('hashchange', route);
  route();
})();
