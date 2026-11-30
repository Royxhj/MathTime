// 중학교 단원을 만드는 도구: 수식 표시, 문제 만들기, 단원 등록, 그림
MT.M = (() => {
  const { R, pick, shuffle, gcd } = MT, D = MT.D, C = D.C;

  // ---------- 수식 표시 ----------
  // 글 속의 수식을 바꾼다: {3/4} → 분수, √{12} → 근호, 2^{10} → 거듭제곱, 3˙ → 순환마디의 점, 영어 소문자 → 기울인 문자
  const WORDS = new Set(['cm', 'mm', 'm', 'km', 'g', 'kg', 'mg', 'sin', 'cos', 'tan']);
  // 안쪽부터 차례로 바꾼다 (근호 안의 분수, 분수 안의 근호도 된다)
  const inner = t => {
    for (let k = 0, old = ''; k < 5 && old !== t; k++) {
      old = t;
      t = t.replace(/√\{([^{}]+)\}/g, '\uE002$1\uE003').replace(/\^\{([^{}]+)\}/g, '\uE004$1\uE005').replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '\uE008$1\uE009$2\uE00A');
    }
    return t;
  };
  const seg = t => inner(t
    .replace(/(^|[^A-Za-z])([a-z]+)(?![A-Za-z])/g, (m, pre, w) => (WORDS.has(w) ? m : `${pre}\uE000${w}\uE001`))
    .replace(/(^|[^\d.])1(?=\uE000)/g, '$1') // 1x → x
    .replace(/(\d|\uE000[a-z]+\uE001)˙/g, '\uE006$1\uE007'))
    .replace(/\uE008/g, '<span class="frac"><span class="fn">').replace(/\uE009/g, '</span><span class="fd">').replace(/\uE00A/g, '</span></span>')
    .replace(/\uE000/g, '<i class="v">').replace(/\uE001/g, '</i>')
    .replace(/\uE002/g, '<span class="root">√<span>').replace(/\uE003/g, '</span></span>')
    .replace(/\uE006/g, '<span class="rd">').replace(/\uE007/g, '</span>')
    .replace(/\uE004/g, '<sup>').replace(/\uE005/g, '</sup>');
  const math = s => String(s).replace(/ < /g, ' &lt; ').replace(/ > /g, ' &gt; ')
    .split(/(<svg[\s\S]*?<\/svg>|<[^>]+>|&[a-z]+;)/).map((t, i) => (i % 2 ? t : seg(t))).join('');

  const n = x => MT.neg(MT.round(x, 6));
  const pn = x => (x < 0 ? `(${n(x)})` : n(x));                 // 음수는 괄호로
  const sg = x => (x > 0 ? `+${x}` : n(x));                     // 부호를 꼭 쓰기
  const ps = x => `(${sg(x)})`;
  const red = (a, b) => { if (b < 0) { a = -a; b = -b; } const k = gcd(Math.abs(a), b) || 1; return [a / k, b / k]; };
  // 약분한 분수 글자. 분모가 1이면 정수
  const q = (a, b = 1) => { const [x, y] = red(a, b); return y === 1 ? n(x) : `${x < 0 ? '−' : ''}{${Math.abs(x)}/${y}}`; };
  const qp = (a, b = 1) => (a * b < 0 ? `(${q(a, b)})` : q(a, b));
  // 다항식: poly([[2, 'x'], [-3, '']]) → 2x − 3
  const poly = terms => {
    let s = '';
    for (const [c, v] of terms) {
      if (!c) continue;
      const a = Math.abs(c), body = v ? (a === 1 ? v : n(a) + v) : n(a);
      s += s ? (c < 0 ? ` − ${body}` : ` + ${body}`) : (c < 0 ? `−${body}` : body);
    }
    return s || '0';
  };
  const lin = (a, b, v = 'x') => poly([[a, v], [b, '']]);
  const quad = (a, b, c, v = 'x') => poly([[a, v + '²'], [b, v], [c, '']]);
  const nz = (a, b) => { let x; do x = R(a, b); while (!x); return x; }; // 0이 아닌 정수

  // ---------- 문제 ----------
  const N = (qs, answer, unit, hint, steps, pic) => ({ q: qs, type: 'number', answer: MT.round(answer, 6), unit, hint, steps, pic });
  // 유리수 답. 정수가 되면 숫자 칸 하나로 바꾼다
  const F = (qs, a, b, unit, hint, steps, pic) => { const [x, y] = red(a, b); return y === 1 ? N(qs, x, unit, hint, steps, pic) : { q: qs, type: 'fraction', answer: [x, y], unit, hint, steps, pic }; };
  // 여러 칸. labels는 칸 앞에 쓴다
  const V = (qs, labels, answer, hint, steps, pic, unit = '') => ({ q: qs, type: 'multi', labels, fields: labels.map(() => unit), answer, hint, steps, pic });
  // 고르기. 오답이 겹쳐서 모자라면 null (다시 만든다)
  const Ch = (qs, right, wrongs, hint, steps, pic) => {
    const w = [...new Set(wrongs.map(String))].filter(x => x !== String(right));
    if (w.length < Math.min(3, wrongs.length)) return null;
    return { q: qs, ...MT.choice(right, wrongs.length > 3 ? shuffle(w) : w), hint, steps, pic };
  };
  // 옳은 것·옳지 않은 것 고르기. T: 옳은 문장들, W: [틀린 문장, 왜 틀렸는지]들
  const tf = (about, T, W, hint) => () => {
    if (R(0, 1)) {
      const t = pick(T), w = shuffle(W).slice(0, 3);
      return Ch(`${about} 옳은 것을 고르세요.`, t, w.map(x => x[0]), hint, [...w.map(x => `“${x[0]}” → ${x[1]}`), `옳은 것: <b>${t}</b>`]);
    }
    const w = pick(W);
    return Ch(`${about} <u>옳지 않은</u> 것을 고르세요.`, w[0], shuffle(T).slice(0, 3), hint, [w[1], `옳지 않은 것: <b>${w[0]}</b>`]);
  };
  const wrap = gen => () => {
    for (let k = 0; k < 5000; k++) {
      const p = gen();
      if (!p) continue;
      for (const key of ['q', 'hint', 'unit']) if (p[key]) p[key] = math(p[key]);
      for (const key of ['steps', 'choices', 'labels']) if (p[key]) p[key] = p[key].map(math);
      return p;
    }
    throw new Error('문제를 만들지 못했어요');
  };
  // 단원 등록. lv: 다섯 단계의 문제 틀, ch: 도전, hard: 심화, top: 최상위
  const def = (id, o) => {
    const lv = o.lv.map(list => list.map(wrap));
    MT.unit(id, { intro: o.intro, learn: o.learn.map(([title, body]) => ({ title, body: typeof body === 'function' ? () => math(body()) : math(body) })), problem: k => pick(lv[k])() });
    MT.challenge[id] = wrap(() => pick(o.ch)());
    MT.hard[id] = o.hard.map(wrap);
    (MT.top = MT.top || {})[id] = o.top.map(wrap);
  };

  // ---------- 그림 ----------
  const r1 = v => Math.round(v * 10) / 10;
  const path = (pts, o = {}) => `<polyline points="${pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ')}" fill="${o.fill || 'none'}" stroke="${o.color || C.blue}" stroke-width="${o.sw || 3}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  const dot = (x, y, color = C.red, r = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${color}"/>`;
  const label = (x, y, s, o = {}) => D.text(x, y, MT.neg(s), { size: 15, halo: true, ...o });

  // 수직선: pts = [[값, '이름'], ...], range = [시작, 끝, 색, 왼쪽 점 채움, 오른쪽 점 채움] (시작이나 끝이 null이면 끝없이)
  function axis(min, max, o = {}) {
    const W = 360, x0 = 22, sc = (W - 2 * x0) / (max - min), X = v => x0 + (v - min) * sc, y = o.range ? 62 : 40, step = o.step || 1;
    let s = D.line(6, y, W - 8, y) + D.arrow(W - 30, y, W - 2, y, { sw: 2 });
    for (let v = min; v <= max + 1e-9; v += step) s += D.line(X(v), y - 5, X(v), y + 5) + (o.nolabel ? '' : label(X(v), y + 20, MT.round(v), { size: 14 }));
    for (const [v, name, col] of o.pts || []) s += dot(X(v), y, col || C.red) + label(X(v), y - 18, name, { color: col || C.red });
    for (const [a, b, col, fa, fb] of [].concat(o.range ? [o.range] : [], o.range2 ? [o.range2] : [])) {
      const h = y - (col === C.orange ? 38 : 24), xa = a == null ? 8 : X(a), xb = b == null ? W - 8 : X(b);
      s += D.line(xa, h, xb, h, { color: col, sw: 4 });
      for (const [v, full] of [[a, fa], [b, fb]]) if (v != null) s += D.line(X(v), h, X(v), y, { color: col, dash: '4 3' }) + `<circle cx="${r1(X(v))}" cy="${y}" r="5" fill="${full ? col : '#fff'}" stroke="${col}" stroke-width="2.5"/>`;
      if (a == null) s += D.arrow(xa + 20, h, xa - 4, h, { color: col }); if (b == null) s += D.arrow(xb - 20, h, xb + 4, h, { color: col });
    }
    return D.svg(W, y + 34, s);
  }

  // 좌표평면. o: pts [[x, y, 이름]], fns [[함수, 색, 이름?]], segs [[x1, y1, x2, y2, 색, 점선]], polys [[[x, y], ...]]
  function plane(xr, yr, o = {}) {
    const c = o.cell || Math.min(26, 290 / (xr[1] - xr[0]), 290 / (yr[1] - yr[0])), m = 20, X = v => m + (v - xr[0]) * c, Y = v => m + (yr[1] - v) * c;
    const W = 2 * m + (xr[1] - xr[0]) * c, H = 2 * m + (yr[1] - yr[0]) * c, st = o.step || (c < 18 ? 2 : 1);
    let s = '';
    for (let v = xr[0]; v <= xr[1]; v++) s += D.line(X(v), m, X(v), H - m, { color: '#e3e7eb', sw: 1 });
    for (let v = yr[0]; v <= yr[1]; v++) s += D.line(m, Y(v), W - m, Y(v), { color: '#e3e7eb', sw: 1 });
    s += D.arrow(6, Y(0), W - 2, Y(0), { sw: 2 }) + D.arrow(X(0), H - 6, X(0), 2, { sw: 2 });
    s += label(W - 8, Y(0) + 14, 'x', { size: 14 }) + label(X(0) - 12, 9, 'y', { size: 14 }) + label(X(0) - 9, Y(0) + 11, 'O', { size: 12 });
    if (!o.nolabel) {
      for (let v = xr[0]; v <= xr[1]; v++) if (v && v % st === 0) s += label(X(v), Y(0) + 11, v, { size: 11, weight: 500 });
      for (let v = yr[0]; v <= yr[1]; v++) if (v && v % st === 0) s += label(X(0) - 11, Y(v), v, { size: 11, weight: 500 });
    }
    for (const p of o.polys || []) s += path([...p, p[0]].map(a => [X(a[0]), Y(a[1])]), { color: C.ink, fill: 'rgba(77,171,247,.3)', sw: 2 });
    for (const [x1, y1, x2, y2, col, dash] of o.segs || []) s += D.line(X(x1), Y(y1), X(x2), Y(y2), { color: col || C.red, sw: 2, dash: dash ? '5 4' : '' });
    for (const [f, col, name] of o.fns || []) {
      let run = [], last = null;
      const flush = () => { if (run.length > 1) s += path(run, { color: col || C.blue }); run = []; };
      for (let k = 0; k <= 240; k++) {
        const x = xr[0] + ((xr[1] - xr[0]) * k) / 240, y = f(x);
        if (Number.isFinite(y) && y >= yr[0] - 1e-9 && y <= yr[1] + 1e-9) { run.push([X(x), Y(y)]); last = [x, y]; } else flush();
      }
      flush();
      if (name && last) s += label(Math.min(X(last[0]), W - 30), Y(last[1]) + (last[1] > 0 ? 14 : -14), name, { size: 14, color: col || C.blue });
    }
    for (const [x, y, name, col] of o.pts || []) s += dot(X(x), Y(y), col || C.red, 4.5) + (name ? label(X(x) + 12, Y(y) - 12, name, { size: 14, color: col || C.red }) : '');
    return D.svg(W, H, s);
  }

  // 도형 그림. P: 점 이름 → [x, y] (위쪽이 +). 크기는 자동으로 맞춘다
  // o: edges ['AB', ['AB', {dash}]], fill ['ABC'], ang [['ABC', '50°', 색]] (가운데 글자가 꼭짓점), right ['ABC'],
  //    len [['AB', '5 cm', 뒤집기]], tick [['AB', 1]], circ [['O', 반지름]], arc [['O', r, 시작각, 끝각, 채움]], lab [[x, y, 글]], hide 'XYZ'(이름을 쓰지 않을 점), dots 'O'
  function geo(P, o = {}) {
    const boxW = o.w || 270, boxH = o.h || 190, m = 34, all = Object.values(P).slice();
    for (const [c, r] of o.circ || []) { const [x, y] = P[c]; all.push([x - r, y - r], [x + r, y + r]); }
    for (const [c, r, a, b] of o.arc || []) for (let t = a; t <= b; t += 5) all.push([P[c][0] + r * Math.cos(D.rad(t)), P[c][1] + r * Math.sin(D.rad(t))]);
    for (const [x, y] of o.lab || []) all.push([x, y]);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min(boxW / (x1 - x0 || 1), boxH / (y1 - y0 || 1)), T = p => ({ x: m + (p[0] - x0) * sc, y: m + (y1 - p[1]) * sc });
    const Q = {}; for (const k in P) Q[k] = T(P[k]);
    const names = Object.keys(P), cx = names.reduce((a, k) => a + Q[k].x, 0) / names.length, cy = names.reduce((a, k) => a + Q[k].y, 0) / names.length;
    let s = '';
    for (const f of o.fill || []) s += `<polygon points="${[...f].map(k => `${r1(Q[k].x)},${r1(Q[k].y)}`).join(' ')}" fill="#d0ebff" stroke="none"/>`;
    for (const [c, r, a, b, col] of o.arc || []) {
      if (b - a > 359) { s += `<circle cx="${r1(Q[c].x)}" cy="${r1(Q[c].y)}" r="${r1(r * sc)}" fill="${col || '#d0ebff'}" stroke="${C.ink}" stroke-width="2.5"/>`; continue; }
      const v = Q[c], at = t => `${r1(v.x + r * sc * Math.cos(D.rad(t)))} ${r1(v.y - r * sc * Math.sin(D.rad(t)))}`;
      s += `<path d="M${r1(v.x)} ${r1(v.y)} L${at(a)} A${r1(r * sc)} ${r1(r * sc)} 0 ${b - a > 180 ? 1 : 0} 0 ${at(b)} Z" fill="${col || '#d0ebff'}" stroke="${C.ink}" stroke-width="2.5"/>`;
    }
    for (const [c, r] of o.circ || []) s += `<circle cx="${r1(Q[c].x)}" cy="${r1(Q[c].y)}" r="${r1(r * sc)}" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`;
    for (const [k, t, col] of o.ang || []) {
      const [a, v, b] = [...k].map(c => Q[c]), at = p => Math.atan2(p.y - v.y, p.x - v.x); // 좁은 각은 글자를 더 멀리 쓴다
      let w = Math.abs(D.rad(0) + at(a) - at(b)) * 180 / Math.PI; if (w > 180) w = 360 - w;
      s += D.angAt(v, a, b, 18, col || C.orange, { label: t, size: 14, ld: 17 + Math.max(0, 50 - w) * 0.6, square: false });
    }
    for (const k of o.right || []) s += D.angAt(Q[k[1]], Q[k[0]], Q[k[2]], 22, C.red, {}) || '';
    for (const e of o.edges || []) { const [k, st] = Array.isArray(e) ? e : [e, {}]; for (let i = 0; i + 1 < k.length; i++) s += D.line(Q[k[i]].x, Q[k[i]].y, Q[k[i + 1]].x, Q[k[i + 1]].y, { sw: 2.5, ...st }); }
    const side = (k, d, flip) => {
      const a = Q[k[0]], b = Q[k[1]], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      let nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
      if ((mx + nx - cx) ** 2 + (my + ny - cy) ** 2 < (mx - nx - cx) ** 2 + (my - ny - cy) ** 2) { nx = -nx; ny = -ny; }
      if (flip) { nx = -nx; ny = -ny; }
      return { x: mx + nx * d, y: my + ny * d, mx, my, nx, ny, ux: (b.x - a.x) / L, uy: (b.y - a.y) / L };
    };
    for (const [k, c] of o.tick || []) { const t = side(k, 0); for (let i = 0; i < c; i++) { const w = (i - (c - 1) / 2) * 6, x = t.mx + t.ux * w, y = t.my + t.uy * w; s += D.line(x - t.nx * 7, y - t.ny * 7, x + t.nx * 7, y + t.ny * 7, { color: C.red, sw: 2.5 }); } }
    for (const [k, t, flip] of o.len || []) { const w = String(t).length * 4; const v = side(k, 0, flip), d = 12 + Math.abs(v.nx) * w; s += label(v.mx + v.nx * d, v.my + v.ny * d, t, { color: '#1864ab' }); }
    for (const k of names) {
      if ((o.hide || '').includes(k)) continue;
      const v = Q[k], dx = v.x - cx, dy = v.y - cy, L = Math.hypot(dx, dy);
      if ((o.dots || '').includes(k)) s += dot(v.x, v.y, C.ink, 3.5);
      const [ux, uy] = (o.at && o.at[k]) || (L < 4 ? [0.5, 0.9] : [dx / L, dy / L]);
      s += label(v.x + ux * 16, v.y + uy * 16, k, { size: 16 });
    }
    for (const [x, y, t, st] of o.lab || []) { const v = T([x, y]); s += label(v.x, v.y, t, st); }
    return D.svg((x1 - x0) * sc + 2 * m, (y1 - y0) * sc + 2 * m, s);
  }
  // 평면 위의 점: 각도(도)와 거리
  const polar = (r, a, c = [0, 0]) => [c[0] + r * Math.cos(D.rad(a)), c[1] + r * Math.sin(D.rad(a))];

  // 히스토그램 (poly: 도수분포다각형도 그리기). start부터 w씩
  function hist(start, w, fs, o = {}) {
    const bw = Math.min(46, 270 / fs.length), max = o.max || Math.max(...fs) + 1, st = max > 24 ? 5 : max > 10 ? 2 : 1, h = Math.min(18, 170 / max), x0 = 44, y0 = 24 + max * h, X = i => x0 + (i + 1) * bw, Y = v => y0 - v * h;
    const W = x0 + (fs.length + 2) * bw + 34;
    let s = '';
    for (let v = 0; v <= max; v += st) s += D.line(x0, Y(v), W - 34, Y(v), { color: '#e3e7eb', sw: 1 }) + label(x0 - 14, Y(v), v, { size: 12, weight: 500 });
    if (!o.only) fs.forEach((f, i) => { s += D.rect(X(i), Y(f), bw, f * h, { fill: '#a5d8ff', sw: 1.5 }); });
    if (o.poly || o.only) s += path([[X(-0.5), Y(0)], ...fs.map((f, i) => [X(i + 0.5), Y(f)]), [X(fs.length + 0.5), Y(0)]], { color: C.red }) + fs.map((f, i) => dot(X(i + 0.5), Y(f), C.red, 4)).join('');
    fs.concat(0).forEach((_, i) => { s += label(X(i), y0 + 14, start + i * w, { size: 12, weight: 500 }); });
    s += D.line(x0, 14, x0, y0) + D.line(x0, y0, W - 34, y0) + label(x0, 8, o.y || '(명)', { size: 12 }) + label(W - 18, y0 + 14, o.x || '', { size: 12 });
    return D.svg(W, y0 + 28, s);
  }
  // 상자그림: rows = [[최솟값, Q1, 중앙값, Q3, 최댓값, 이름], ...]
  function box(min, max, rows, o = {}) {
    const W = 380, x0 = 54, sc = (W - x0 - 20) / (max - min), X = v => x0 + (v - min) * sc, st = o.step || (max - min > 60 ? 10 : 5), H = rows.length * 52 + 40;
    let s = '';
    for (let v = min; v <= max; v += 5) s += D.line(X(v), 8, X(v), H - 30, { color: (v - min) % 10 ? '#eef1f4' : '#ced4da', sw: 1 }) + ((v - min) % st ? '' : label(X(v), H - 16, v, { size: 12, weight: 500 }));
    s += D.line(X(min), H - 30, X(max), H - 30);
    rows.forEach(([a, b, c, d, e, name], i) => {
      const y = 30 + i * 52;
      s += D.line(X(a), y, X(b), y) + D.line(X(d), y, X(e), y) + D.line(X(a), y - 8, X(a), y + 8) + D.line(X(e), y - 8, X(e), y + 8) + D.rect(X(b), y - 15, (d - b) * sc, 30, { fill: i ? '#ffe8cc' : '#a5d8ff' }) + D.line(X(c), y - 15, X(c), y + 15, { color: C.red, sw: 3 });
      if (name) s += label(24, y, name, { size: 14 });
    });
    return D.svg(W, H, s);
  }
  // 산점도
  function scatter(pts, o = {}) {
    const a = o.min || 0, b = o.max || 100, st = o.step || 10, c = 230 / (b - a), m = 40, X = v => m + (v - a) * c, Y = v => 16 + (b - v) * c, W = m + 230 + 40, H = 16 + 230 + 40;
    let s = '';
    for (let v = a; v <= b; v += st) s += D.line(X(v), 16, X(v), Y(a), { color: '#e3e7eb', sw: 1 }) + D.line(m, Y(v), X(b), Y(v), { color: '#e3e7eb', sw: 1 }) + (o.nolabel ? '' : label(X(v), Y(a) + 13, v, { size: 11, weight: 500 }) + label(m - 15, Y(v), v, { size: 11, weight: 500 }));
    if (o.diag) s += D.line(X(a), Y(a), X(b), Y(b), { color: C.orange, dash: '5 4' });
    s += D.line(m, Y(a), X(b), Y(a)) + D.line(m, 16, m, Y(a)) + label(X((a + b) / 2), H - 10, o.x || 'x', { size: 13 }) + D.text(m + 4, 8, o.y || 'y', { size: 13, anchor: 'start' });
    for (const [x, y] of pts) s += dot(X(x), Y(y), C.blue, 4.5);
    return D.svg(W, H, s);
  }

  return { math, n, pn, sg, ps, red, q, qp, poly, lin, quad, nz, N, F, V, Ch, tf, def, path, dot, label, axis, plane, geo, polar, hist, box, scatter };
})();
