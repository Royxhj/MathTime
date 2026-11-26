// 개념 설명 속에서 직접 만져 보는 그림, 그리고 풀이 메모장
(() => {
  const D = MT.D, C = D.C, { f } = MT;
  const btn = (act, label) => `<button class="w-btn" data-act="${act}">${label}</button>`;
  const stepper = (name, label, val) => `<div class="w-step"><span>${label}</span>${btn(name + '-', '−')}<b>${val}</b>${btn(name + '+', '+')}</div>`;
  // 상태를 가진 위젯을 만든다: draw(state) → html, act(state, action)
  const make = (init, draw, act) => el => {
    const st = { ...init };
    const render = () => { el.innerHTML = draw(st); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; act(st, b.dataset.act); render(); });
    render();
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  MT.widgets = {
    // 분수 막대와 피자
    frac: make({ d: 4, n: 1 }, s => `${D.pie(s.d, D.fill(s.d, s.n, C.orange), { r: 70 })}${D.fracBar(s.d, D.fill(s.d, s.n, C.orange), { w: 360, h: 40 })}
      <div class="w-val">${f(s.n, s.d)} &nbsp;(${s.d}분의 ${s.n})</div><div class="w-ctl">${stepper('d', '분모(나눈 조각)', s.d)}${stepper('n', '분자(색칠한 조각)', s.n)}</div>`,
    (s, a) => { if (a === 'd+') s.d = clamp(s.d + 1, 2, 12); if (a === 'd-') s.d = clamp(s.d - 1, 2, 12); if (a === 'n+') s.n++; if (a === 'n-') s.n--; s.n = clamp(s.n, 0, s.d); }),
    // 시계 바늘 돌리기
    clock: make({ t: 3 * 60 + 25 }, s => { const h = Math.floor(s.t / 60) % 12 || 12, m = s.t % 60;
      return `${D.clock(h, m, { minutes: true })}<div class="w-val">${h}시 ${m}분</div><div class="w-ctl">${btn('h-', '−1시간')}${btn('m5-', '−5분')}${btn('m1-', '−1분')}${btn('m1+', '+1분')}${btn('m5+', '+5분')}${btn('h+', '+1시간')}</div>`; },
    (s, a) => { const d = { 'h-': -60, 'h+': 60, 'm5-': -5, 'm5+': 5, 'm1-': -1, 'm1+': 1 }[a] || 0; s.t = (s.t + d + 720) % 720; }),
    // 각도 바꾸기 (막대를 끄는 동안 그림만 다시 그린다)
    angle: el => {
      el.innerHTML = `<div class="w-out"></div><input type="range" class="w-range" min="0" max="180" step="5" value="60" aria-label="각도">`;
      const out = el.querySelector('.w-out'), rg = el.querySelector('input');
      const draw = () => {
        const a = +rg.value, V = { x: 180, y: 160 }, L = 150, r = D.rad(a);
        const kind = a === 0 ? '' : a < 90 ? '예각 (뾰족해요)' : a === 90 ? '직각' : a < 180 ? '둔각 (넓게 벌어졌어요)' : '일직선';
        out.innerHTML = D.svg(360, 190, `${a > 0 ? D.wedge(V.x, V.y, 0, a, 40, a === 90 ? C.red : a < 90 ? C.green : C.orange, { label: a + '°', ld: 22 }) : ''}${D.line(V.x, V.y, V.x + L, V.y, { sw: 3 })}${D.line(V.x, V.y, V.x + L * Math.cos(r), V.y - L * Math.sin(r), { sw: 3 })}`) +
          `<div class="w-val">${a}° ${kind ? '· ' + kind : ''}</div>`;
      };
      rg.addEventListener('input', draw);
      draw();
    },
    // 수 모형으로 세 자리 수 만들기
    blocks: make({ h: 2, t: 4, o: 7 }, s => `${D.blocksPic([{ n: s.h * 100 + s.t * 10 + s.o, color: C.blue }], { cell: 9 })}<div class="w-val">${s.h * 100 + s.t * 10 + s.o}</div>
      <div class="w-ctl">${stepper('h', '백 모형', s.h)}${stepper('t', '십 모형', s.t)}${stepper('o', '일 모형', s.o)}</div>`,
    (s, a) => { const k = a[0], d = a[1] === '+' ? 1 : -1; s[k] = clamp(s[k] + d, 0, 9); }),
    // 줄과 칸으로 곱셈 보기
    array: make({ r: 3, c: 4 }, s => `${D.groups(s.r, s.c, '🍎', { size: 22, perRow: s.c, maxW: 300 })}<div class="w-val">${s.c}씩 ${s.r}줄 → ${s.c} × ${s.r} = ${s.r * s.c}</div>
      <div class="w-ctl">${stepper('c', '한 줄에', s.c)}${stepper('r', '줄 수', s.r)}</div>`,
    (s, a) => { const k = a[0], d = a[1] === '+' ? 1 : -1; s[k] = clamp(s[k] + d, 1, 9); }),
    // 쌓기나무 쌓기: 칸을 누르면 한 층씩 쌓이고, 4번째에는 비워져요
    cubes: make({ hs: [[2, 1, 0], [1, 1, 0], [3, 0, 0]] }, s => {
      const total = s.hs.flat().reduce((a, b) => a + b, 0);
      const grid = `<div class="w-grid">${s.hs.map((row, r) => row.map((h, c) => `<button class="w-cell" data-act="c${r}${c}">${h || ''}</button>`).join('')).join('')}</div>`;
      const front = s.hs[0].map((_, c) => Math.max(...s.hs.map(row => row[c])));
      const side = s.hs.map(row => Math.max(...row)).reverse();
      return `<div class="pics">${total ? D.cubes(s.hs, { a: 26 }) : '<p>칸을 눌러 쌓아 보세요</p>'}${grid}</div>
        <div class="pics"><b>앞</b>${D.viewShape(front.some(Boolean) ? front : [0], { a: 18 })}<b>옆</b>${D.viewShape(side.some(Boolean) ? side : [0], { a: 18 })}</div>
        <div class="w-val">쌓기나무 ${total}개</div><p class="caption">오른쪽 칸(위에서 본 모양)을 누르면 한 층씩 쌓여요.</p>`;
    }, (s, a) => { const r = +a[1], c = +a[2]; s.hs = s.hs.map(row => row.slice()); s.hs[r][c] = (s.hs[r][c] + 1) % 4; }),
  };

  // 개념 설명 사이에 직접 해 보는 장 넣기
  const addSlide = (id, at, slide) => { const u = MT.units[id]; if (u) u.learn.splice(Math.min(at, u.learn.length), 0, slide); };
  const w = name => `<div class="widget" data-widget="${name}"></div>`;
  addSlide('g2-num3', 3, { title: '🖐️ 직접 해 보기: 수 모형', body: `<p>+ 와 − 를 눌러 수 모형을 바꿔 보세요. 어떤 수가 될까요?</p>${w('blocks')}` });
  addSlide('g2-mul', 4, { title: '🖐️ 직접 해 보기: 곱셈 배열', body: `<p>한 줄의 사과 수와 줄 수를 바꿔 보세요. 곱셈식이 어떻게 변할까요?</p>${w('array')}` });
  addSlide('g2-time', 3, { title: '🖐️ 직접 해 보기: 시계', body: `<p>버튼을 눌러 시계 바늘을 움직여 보세요. 긴바늘이 한 바퀴 돌면 짧은바늘은 어떻게 될까요?</p>${w('clock')}` });
  addSlide('g3-frac', 3, { title: '🖐️ 직접 해 보기: 분수', body: `<p>분모와 분자를 바꿔 보세요. 분모가 커지면 한 조각은 어떻게 될까요?</p>${w('frac')}` });
  addSlide('g4-angle', 2, { title: '🖐️ 직접 해 보기: 각도', body: `<p>막대를 움직여 각의 크기를 바꿔 보세요. 예각, 직각, 둔각을 찾아봐요.</p>${w('angle')}` });
  addSlide('g6-space', 3, { title: '🖐️ 직접 해 보기: 쌓기나무', body: `<p>위에서 본 모양의 칸을 눌러 쌓기나무를 쌓아 보세요. 앞과 옆에서 본 모양이 함께 바뀌어요.</p>${w('cubes')}` });

  MT.mountWidgets = root => root.querySelectorAll('[data-widget]').forEach(el => { const fn = MT.widgets[el.dataset.widget]; if (fn) fn(el); });

  // ---------- 풀이 메모장 ----------
  MT.scratch = {
    open() {
      if (document.getElementById('scratch')) return;
      const box = document.createElement('div');
      box.id = 'scratch';
      box.innerHTML = `<div class="sc-bar"><b>✏️ 풀이 메모장</b><span>${['#343a40', '#f03e3e', '#1c7ed6'].map((c, i) => `<button class="sc-col${i ? '' : ' on'}" data-c="${c}" style="background:${c}" aria-label="펜 색"></button>`).join('')}</span>
        <button class="sc-btn" data-a="clear">지우기</button><button class="sc-btn" data-a="close">닫기</button></div><canvas></canvas>`;
      document.body.appendChild(box);
      document.body.classList.add('scratch-open');
      const cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
      const fit = () => { const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = color; };
      let color = '#343a40', drawing = false;
      fit();
      const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
      cv.addEventListener('pointermove', e => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
      ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => (drawing = false)));
      box.addEventListener('click', e => {
        const c = e.target.dataset.c, a = e.target.dataset.a;
        if (c) { color = c; ctx.strokeStyle = c; box.querySelectorAll('.sc-col').forEach(b => b.classList.toggle('on', b === e.target)); }
        if (a === 'clear') ctx.clearRect(0, 0, cv.width, cv.height);
        if (a === 'close') MT.scratch.close();
      });
    },
    close() { const b = document.getElementById('scratch'); if (b) b.remove(); document.body.classList.remove('scratch-open'); },
    toggle() { document.getElementById('scratch') ? this.close() : this.open(); },
  };
})();
