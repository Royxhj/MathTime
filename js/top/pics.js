// 최상위 문제(와 심화로 옮긴 최상위 문제)의 그림.
// 문제를 만드는 코드는 그대로 두고, 문제 글에 나온 숫자만 읽어서 그린다. 그래서 그림과 문제의 숫자가 어긋나지 않고 답이 그림에 적히지 않는다.
// 단원: [[문제 글에 들어 있는 말, (숫자들, 풀이 그림인지, 문제 글) => 그림, 풀이 그림도 넣을지]]
(() => {
  const D = MT.D, C = D.C, rad = D.rad, INK = C.ink, SKY = '#d0ebff', SUN = '#fff3bf', LEAF = '#d3f9d8', ROSE = '#ffe3e3', LILAC = '#e5dbff', RED = '#e03131', BLUE = '#1971c2', GRAY = '#868e96';
  const r1 = v => Math.round(v * 10) / 10;
  // x0, y0부터 w×h 크기의 그림
  const fig = (x0, y0, w, h, inner, max) => D.svg(w, h, `<g transform="translate(${r1(-x0)} ${r1(-y0)})">${inner}</g>`, max || Math.min(w, 300));
  const L = (x1, y1, x2, y2, o = {}) => D.line(x1, y1, x2, y2, { sw: 3, ...o });
  const dash = (x1, y1, x2, y2, color = GRAY) => L(x1, y1, x2, y2, { color, sw: 2.5, dash: '6 5' });
  const P = (pts, fill = 'none', o = {}) => `<polygon points="${pts.map(p => p.map(r1).join()).join(' ')}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 3}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` fill-opacity="${o.op}"` : ''}/>`;
  const Re = (x, y, w, h, fill = 'none', o = {}) => D.rect(x, y, w, h, { fill, sw: 3, ...o });
  const Ci = (x, y, r, fill = 'none', o = {}) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` fill-opacity="${o.op}"` : ''}/>`;
  const El = (x, y, a, b, fill = 'none', o = {}) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(a)}" ry="${r1(b)}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 3}"/>`;
  const Pa = (d, fill = 'none', o = {}) => `<path d="${d}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 3}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` fill-opacity="${o.op}"` : ''}/>`;
  const dot = (x, y, f = INK) => Ci(x, y, 4, f, { sw: 0 });
  const T = (x, y, s, color = INK, size = 16) => D.text(x, y, s, { color, size, halo: true });
  const many = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  // 두 점 가운데 옆에 길이 쓰기. off: 떨어진 거리 (오른쪽으로 가는 선이면 +가 아래쪽)
  const mid = (a, b, s, off = 16, color = BLUE) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return T((a[0] + b[0]) / 2 - (dy / l) * off, (a[1] + b[1]) / 2 + (dx / l) * off, s, color); };
  // 양쪽에 막대가 있는 길이 표시 (가로)
  const span = (x1, x2, y, s, color = BLUE) => L(x1, y, x2, y, { color, sw: 2 }) + L(x1, y - 6, x1, y + 6, { color, sw: 2 }) + L(x2, y - 6, x2, y + 6, { color, sw: 2 }) + T((x1 + x2) / 2, y + 16, s, color);
  const spanV = (x, y1, y2, s, color = BLUE, side = 1) => L(x, y1, x, y2, { color, sw: 2 }) + L(x - 6, y1, x + 6, y1, { color, sw: 2 }) + L(x - 6, y2, x + 6, y2, { color, sw: 2 }) + T(x + side * 30, (y1 + y2) / 2, s, color);
  // 꼭짓점 V에서 a1°부터 a2°까지 (수학 방향: 오른쪽 0°, 반시계 방향) 각 표시
  const ang = (V, a1, a2, r, s, color = RED, out = 18) => { const p = a => [V[0] + r * Math.cos(rad(a)), V[1] - r * Math.sin(rad(a))], m = (a1 + a2) / 2, [x1, y1] = p(a1), [x2, y2] = p(a2);
    return Pa(`M${r1(x1)} ${r1(y1)}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${r1(x2)} ${r1(y2)}`, 'none', { stroke: color }) + (s ? T(V[0] + (r + out) * Math.cos(rad(m)), V[1] - (r + out) * Math.sin(rad(m)), s, color, 15) : ''); };
  const dirOf = (A, B) => (Math.atan2(A[1] - B[1], B[0] - A[0]) * 180) / Math.PI;
  // 각 AVB (작은 쪽)
  const angle = (V, A, B, r, s, color, out) => { let a = dirOf(V, A), b = dirOf(V, B); if (a > b) [a, b] = [b, a]; if (b - a > 180) [a, b] = [b, a + 360]; return ang(V, a, b, r, s, color, out); };
  const reg = (n, R, cx = 0, cy = 0, rot = -90) => Array.from({ length: n }, (_, k) => [cx + R * Math.cos(rad(rot + (360 * k) / n)), cy + R * Math.sin(rad(rot + (360 * k) / n))]);
  const grid = (cols, rows, s, fill = '#fff', x = 0, y = 0) => many(rows, j => many(cols, i => Re(x + i * s, y + j * s, s, s, fill, { sw: 2.5 })));
  const cap = (x, y, s) => T(x, y, s, GRAY, 14);
  const tree = (x, y) => L(x, y, x, y - 14, { color: '#8d5524', sw: 5 }) + Ci(x, y - 26, 13, C.green);
  const person = (x, y, f) => Ci(x, y - 30, 8, f) + L(x, y - 21, x, y - 8, { color: INK, sw: 4 }) + L(x, y - 8, x - 6, y, { color: INK }) + L(x, y - 8, x + 6, y, { color: INK });
  // 색 테이프 n장을 겹쳐 이은 모습
  const tapes = (n, a, b, sol) => { const w = 70, o = 15, step = w - o, cs = ['#ffc9c9', '#a5d8ff', '#b2f2bb', '#ffec99', '#d0bfff'];
    return fig(-8, -34, n * step + o + 16, 106, many(n, k => Re(k * step, 0, w, 26, cs[k % 5], { op: 0.8 })) + many(n - 1, k => Re((k + 1) * step, 0, o, 26, sol ? '#ff8787' : '#adb5bd', { dash: '4 3' })) + span(0, w, 44, a) + (n > 1 ? T(step + o / 2, -16, sol ? `겹친 곳 ${n - 1}군데` : b, RED, 14) : ''), 330); };
  // 앞에서 본 상자 (직육면체). 실제 비율에 가깝게
  function box(a, b, c, o = {}) {
    const k = 120 / Math.max(a, b * 0.7, c), w = Math.max(46, a * k), h = Math.max(36, c * k), d = Math.max(26, b * k * 0.5), dy = d * 0.6, f = o.fill || SKY;
    const front = [[0, 0], [w, 0], [w, h], [0, h]], topF = [[0, 0], [d, -dy], [w + d, -dy], [w, 0]], side = [[w, 0], [w + d, -dy], [w + d, h - dy], [w, h]];
    const lab = o.labels || [];
    return { w, h, d, dy, svg: P(topF, '#e7f5ff') + P(side, '#a5d8ff') + P(front, f) + (o.hide ? dash(0, h, d, h - dy) + dash(d, h - dy, w + d, h - dy) + dash(d, h - dy, d, -dy) : '') + (lab[0] ? T(w / 2, h + 16, lab[0], BLUE) : '') + (lab[1] ? T(w + d / 2 + 26, h - dy / 2 + 12, lab[1], BLUE) : '') + (lab[2] ? T(-30, h / 2, lab[2], BLUE) : '') };
  }
  const boxFig = (a, b, c, o = {}) => { const x = box(a, b, c, o); return fig(-62, -x.dy - 8, x.w + x.d + 130, x.h + x.dy + 40, x.svg + (o.extra ? o.extra(x) : '')); };
  // 작은 정육면체로 쌓은 직육면체
  function blocks(a, b, c, fill = '#ffd8a8') {
    const s = Math.min(26, 170 / (a + b * 0.5), 150 / (c + b * 0.35)), q = s * 0.5, e = s * 0.35; let o = '';
    for (let i = 0; i < a; i++) for (let j = 0; j < c; j++) o += Re(i * s, j * s, s, s, fill, { sw: 2 });
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) o += P([[i * s + j * q, -j * e], [(i + 1) * s + j * q, -j * e], [(i + 1) * s + (j + 1) * q, -(j + 1) * e], [i * s + (j + 1) * q, -(j + 1) * e]], '#fff4e6', { sw: 2 });
    for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) o += P([[a * s + j * q, k * s - j * e], [a * s + (j + 1) * q, k * s - (j + 1) * e], [a * s + (j + 1) * q, (k + 1) * s - (j + 1) * e], [a * s + j * q, (k + 1) * s - j * e]], '#ffa94d', { sw: 2 });
    return fig(-8, -b * e - 8, a * s + b * q + 16, c * s + b * e + 16, o);
  }
  const bars = (u, vals, names, q) => { const mx = Math.max(...vals, 1) + 1, s = 13, w = 30, gap = 18, W = vals.length * (w + gap) + gap + (q ? w + gap : 0);
    return fig(-44, -18, W + 56, mx * s + 52, many(mx + 1, k => L(0, k * s, W, k * s, { color: k === mx ? INK : '#dee2e6', sw: k === mx ? 3 : 1.5 })) + L(0, 0, 0, mx * s) + T(-20, (mx - 5) * s < 0 ? 0 : (mx - 5) * s, String(5 * u), GRAY, 13) + T(-16, mx * s, '0', GRAY, 13)
      + vals.map((v, k) => Re(gap + k * (w + gap), (mx - v) * s, w, v * s, [C.blue, C.green, C.orange, C.purple][k % 4], { sw: 2 }) + T(gap + k * (w + gap) + w / 2, mx * s + 16, names[k], INK, 13)).join('') + (q ? Re(gap + vals.length * (w + gap), mx * s - 6 * s, w, 6 * s, 'none', { dash: '5 4' }) + T(gap + vals.length * (w + gap) + w / 2, mx * s - 3 * s, '?', RED) + T(gap + vals.length * (w + gap) + w / 2, mx * s + 16, names[vals.length], INK, 13) : '')); };
  // 꺾은선: 점들 [x, y값], 가로 이름
  const plot = (series, xs, o = {}) => { const all = series.flatMap(s => s.pts.map(p => p[1])), hi = Math.max(...all), lo = o.zero ? 0 : Math.min(...all), mx = Math.max(...xs.map(x => x[0])), X = x => (x / mx) * 210 + 20, Y = y => 130 - ((y - lo) / (hi - lo || 1)) * 110;
    return fig(-52, -14, 310, 190, L(0, 0, 0, 140) + L(0, 140, 245, 140) + xs.map(([x, n]) => T(X(x), 157, n, GRAY, 13)).join('') + series.map(s => s.pts.slice(1).map((p, k) => L(X(s.pts[k][0]), Y(s.pts[k][1]), X(p[0]), Y(p[1]), { color: s.color })).join('') + s.pts.map(p => dot(X(p[0]), Y(p[1]), s.color) + (p[2] ? T(X(p[0]) + (p[3] || 0), Y(p[1]) - 13, p[2], s.color, 13) : '')).join('') + (s.name ? T(X(s.pts[s.pts.length - 1][0]) + 18, Y(s.pts[s.pts.length - 1][1]) + 4, s.name, s.color, 14) : '')).join('') + (o.y ? T(-26, 8, o.y, GRAY, 13) : '')); };
  const tank = (x, w, h, lv, labels = []) => Re(x, 0, w, h, '#fff') + Re(x, h - lv, w, lv, '#a5d8ff', { sw: 0 }) + Pa(`M${x} 0V${h}H${x + w}V0`) + (labels[0] ? T(x + w / 2, h + 18, labels[0], BLUE, 14) : '');
  const cyl = (x, y, r, h, fill = SKY) => { const e = r * 0.32; return Pa(`M${r1(x - r)} ${r1(y)}V${r1(y + h)}A${r1(r)} ${r1(e)} 0 0 0 ${r1(x + r)} ${r1(y + h)}V${r1(y)}`, fill) + El(x, y, r, e, '#e7f5ff'); };
  const card = (x, s) => Re(x, 0, 46, 60, '#fff', { rx: 8 }) + T(x + 23, 31, s, INK, 30);

  const PICS = {
    'g2-shape': [
      [/성냥개비로 삼각형/, () => fig(-10, -10, 330, 92, [1, 2, 3].map((n, k) => { const x0 = [0, 78, 190][k]; return many(n, i => P(i % 2 ? [[x0 + i * 28 - 0, 0], [x0 + i * 28 + 56, 0], [x0 + i * 28 + 28, 50]] : [[x0 + i * 28, 50], [x0 + i * 28 + 56, 50], [x0 + i * 28 + 28, 0]], SUN, { stroke: '#e8590c', sw: 4 })) + cap(x0 + 28 + (n - 1) * 14, 68, `${n}개`); }).join('') + T(312, 26, '…'))],
      [/정사각형 \d+개를 한 줄로 이어 붙여 긴/, ([n]) => fig(-6, -6, n * 42 + 12, 54, grid(n, 1, 42, SKY))],
      [/가로로 \d+칸, 세로로 2칸 빈틈없이/, ([n]) => fig(-6, -6, n * 42 + 12, 96, grid(n, 2, 42, SKY))],
      [/작은 삼각형을 빈틈없이/, () => fig(-70, -8, 140, 116, many(3, j => { const y = j * 32; return many(j + 1, i => P([[(i - j / 2) * 37, y], [(i - j / 2) * 37 - 18.5, y + 32], [(i - j / 2) * 37 + 18.5, y + 32]], SUN)); }) + T(0, 104, '…'))],
    ],
    'g2-cm': [
      [/색 테이프 \d+장을 \d+cm씩 겹치게/, ([l, n, o], sol) => tapes(n, `${l}cm`, `${o}cm 겹침`, sol), true],
      [/정사각형 \d+개를 한 줄로 겹치지 않게/, ([s, k]) => fig(-8, -8, k * 44 + 16, 84, grid(k, 1, 44, LEAF) + span(0, 44, 56, `${s}cm`))],
    ],
    'g2-meter': [
      [/두 막대를 겹쳐서/, (n, _, t) => { const m = t.match(/전체 길이가 (.+?)가 되/); return fig(-10, -30, 300, 124, Re(0, 0, 160, 20, '#ffc9c9') + Re(120, 24, 160, 20, '#a5d8ff') + T(70, -14, `${n[0]}cm`) + T(215, 10, `${n[1]}cm`) + dash(120, -8, 120, 54, RED) + dash(160, -8, 160, 54, RED) + T(140, -18, '?', RED) + span(0, 280, 64, m ? m[1] : '전체')); }],
      [/두 사람이 마주 보고/, ([len, a, b], sol) => { const k = 260 / len, xa = a * k, xb = 260 - b * k; return fig(-24, -62, 312, 124, L(0, 0, 260, 0, { sw: 6, color: '#ced4da' }) + span(0, 260, 18, `${len}m`) + (sol ? person(xa, -4, '#ff8787') + person(xb, -4, '#74c0fc') + D.arrow(0, -14, xa - 10, -14, { color: RED }) + D.arrow(260, -26, xb + 10, -26, { color: BLUE }) + L(xb, -50, xa, -50, { color: '#2f9e44', sw: 5 }) + T((xa + xb) / 2, -58, '서로 떨어진 거리', '#2f9e44', 13) : person(0, -4, '#ff8787') + person(260, -4, '#74c0fc') + D.arrow(16, -16, 78, -16, { color: RED }) + D.arrow(244, -16, 182, -16, { color: BLUE }) + T(48, -34, `${a}m`, RED) + T(212, -34, `${b}m`, BLUE))); }, true],
    ],
    'g2-pattern': [
      [/쌓기나무를 첫째에/, () => fig(-8, -8, 300, 100, [1, 2, 3].map((n, k) => { const x0 = [0, 70, 170][k]; return many(n, i => many(i + 1, j => Re(x0 + i * 24, 72 - (j + 1) * 24, 24, 24, '#ffd8a8', { sw: 2.5 }))) + cap(x0 + n * 12, 84, ['첫째', '둘째', '셋째'][k]); }).join('') + T(272, 50, '…'))],
    ],
    'g3-plane': [
      [/모눈\(작은 정사각형/, ([n, m]) => fig(-6, -6, n * 42 + 12, m * 42 + 12, grid(n, m, 42, SKY))],
      [/크기가 같은 정사각형 \d+개로/, ([, c, k]) => { const s = 40, rows = c / k; return fig(-6, -6, k * s + 12, rows * s + 12, grid(k, rows, s, LEAF)); }],
      [/가장 큰 정사각형을 계속/, ([W, H], sol) => { const k = Math.min(240 / W, 190 / H), cs = [SKY, SUN, LEAF, ROSE, LILAC, '#ffe8cc']; let o = Re(0, 0, W * k, H * k, sol ? 'none' : SKY), x = 0, y = 0, w = W, h = H, c = 0; if (sol) while (w > 0 && h > 0) { const s = Math.min(w, h); for (let wide = w >= h; s > 0 && (wide ? w >= s : h >= s);) { o += Re(x * k, y * k, s * k, s * k, cs[c % 6], { sw: 2 }) + (s * k > 22 ? T((x + s / 2) * k, (y + s / 2) * k, String(s), INK, 13) : ''); if (wide) { x += s; w -= s; } else { y += s; h -= s; } if (!w || !h) break; } c++; }
        return fig(-50, -8, 310, H * k + 46, o + T(W * k / 2, H * k + 20, `${W}cm`, BLUE) + T(-26, (H * k) / 2, `${H}cm`, BLUE)); }, true],
      [/어느 세 점도/, (n, _, t) => { const m = t.match(/점 (\d+)개/), k = m && +m[1]; return !m ? '' : fig(-90, -80, 180, 160, reg(k, 66).map(([x, y]) => dot(x * 1.15, y)).join('')); }],
      [/윗변 가운데 부분/, ([W, H, w, d], sol) => { const k = Math.min(210 / W, 190 / H), a = ((W - w) / 2) * k, b = a + w * k, hh = H * k, dd = d * k; return fig(-56, -34, 300, hh + 72, P([[0, 0], [a, 0], [a, dd], [b, dd], [b, 0], [W * k, 0], [W * k, hh], [0, hh]], SKY) + (sol ? L(a, 0, a, dd, { color: RED, sw: 6 }) + L(b, 0, b, dd, { color: RED, sw: 6 }) + L(a, dd, b, dd, { color: '#2f9e44', sw: 5 }) + dash(a, 0, b, 0, '#2f9e44') + T(W * k / 2, -16, '초록 선의 길이는 같고, 빨간 선만 늘어나요', RED, 13) : dash(a, 0, b, 0) + T((a + b) / 2, -14, `${w}cm`, RED) + T(b + 24, Math.max(dd / 2, 8), `${d}cm`, RED, 14)) + T((W * k) / 2, hh + 20, `${W}cm`, BLUE) + T(-28, hh / 2, `${H}cm`, BLUE)); }, true],
    ],
    'g3-div': [
      [/통나무를/, ([len, d]) => fig(-14, -30, 308, 92, Re(0, 0, 270, 30, '#d9a066', { rx: 6 }) + El(270, 15, 9, 15, '#ffe8cc') + dash(62, -12, 62, 40, RED) + T(62, -20, '✂️', INK, 18) + T(31, 15, `${d}m`, INK, 15) + span(0, 270, 44, `${len}m`))],
    ],
    'g3-mul1': [
      [/곧은 길의 양쪽에/, ([d]) => fig(-14, -50, 316, 150, Re(-8, 0, 300, 36, '#dee2e6', { sw: 0 }) + [0, 62, 124, 226, 284].map(x => tree(x, -2) + tree(x, 76)).join('') + T(175, -22, '…') + T(175, 56, '…') + span(0, 62, 18, `${d}m`))],
    ],
    'g3-lentime': [
      [/호수가 있어요. 두 사람이 같은 곳에서/, (n, _, t) => { const m = t.match(/1분에 (\d+)m, 다른 사람은 1분에 (\d+)m/); return fig(-130, -92, 260, 190, El(0, 0, 92, 62, '#a5d8ff') + T(0, 0, '호수', BLUE) + dot(0, 62, RED) + T(0, 84, '출발', RED, 14) + Pa('M14 72Q84 68 106 26', 'none', { stroke: RED }) + D.arrow(104, 34, 110, 14, { color: RED }) + Pa('M-14 72Q-84 68 -106 26', 'none', { stroke: BLUE }) + D.arrow(-104, 34, -110, 14, { color: BLUE }) + T(98, 70, `${m[1]}m`, RED, 14) + T(-98, 70, `${m[2]}m`, BLUE, 14)); }],
      [/터널에 들어가기/, ([a, , , tun], sol) => { const t = 130, tr = 70, train = x => Re(x, 14, tr, 24, '#ff8787', { rx: 6 }) + Ci(x + 16, 42, 5, INK) + Ci(x + tr - 16, 42, 5, INK); return fig(-84, -26, 300, 116, L(-80, 48, 210, 48, { color: GRAY }) + Pa(`M0 48V12Q${t / 2} -22 ${t} 12V48`, '#dee2e6') + (sol ? train(-tr) + train(t) + span(0, t + tr, 62, `${tun}m + ${a}m`, RED) : train(-tr) + T(-tr / 2, 0, `${a}m`, RED, 14) + span(0, t, 62, `${tun}m`))); }, true],
    ],
    'g3-circle': [
      [/직사각형 안에 반지름이 \d+cm인 원을 가로로/, ([r, a, b]) => { const s = Math.min(30, 130 / a); return fig(-8, -8, a * s * 2 + 16, b * s * 2 + 16, Re(0, 0, a * 2 * s, b * 2 * s, '#fff') + many(b, j => many(a, i => Ci(s + i * 2 * s, s + j * 2 * s, s, SKY))) + dot(s, s) + L(s, s, 2 * s, s, { color: RED }) + T(s * 1.2, s - 12, `${r}cm`, RED, 13)); }],
      [/서로의 중심을 지나요/, ([r, n], sol) => { const s = Math.min(38, 260 / (n + 1)); return fig(-s - 10, -s - 14, (n + 1) * s + 20, 2 * s + (sol ? 66 : 30), many(n, k => Ci(k * s, 0, s, SKY, { op: 0.35 })) + many(n, k => dot(k * s, 0, RED)) + (sol ? L(-s, 0, n * s, 0, { color: RED }) + many(n + 2, k => L((k - 1) * s, -5, (k - 1) * s, 5, { color: RED })) + span(-s, n * s, s + 16, `반지름 ${n + 1}개`, RED) : L(0, 0, -s, 0, { color: RED }) + T(-s / 2, -14, `${r}cm`, RED, 13)), 330); }, true],
      [/크기가 다른 원 3개가/, ([, per, a, b], sol) => { const c = per / 2 - a - b, k = 62 / Math.max(a, b, c), [A, B, G] = [a * k, b * k, c * k], p = [0, 0], q = [A + B, 0], x = ((A + G) ** 2 - (B + G) ** 2 + (A + B) ** 2) / (2 * (A + B)), y = -Math.sqrt(Math.max(0, (A + G) ** 2 - x * x)), g = [x, y], lo = Math.min(-A, x - G), hi = Math.max(A + B + B, x + G), topY = Math.min(y - G, -A, -B);
        return fig(lo - 8, topY - 8, hi - lo + 16, Math.max(A, B, y + G) - topY + 16, Ci(...p, A, ROSE) + Ci(...q, B, SKY) + Ci(...g, G, LEAF) + P([p, q, g], 'none', { stroke: RED }) + (sol ? T(A / 2, 12, `${a}`, RED, 14) + T(A + B / 2, 12, `${b}`, BLUE, 14) + T((x * (A / (A + G))) / 2 - 10, (y * (A / (A + G))) / 2, `${a}`, RED, 14) + T(q[0] + ((g[0] - q[0]) * (B / (B + G))) / 2 + 10, ((g[1] - q[1]) * (B / (B + G))) / 2 + q[1], `${b}`, BLUE, 14) : T(0, A / 2 + 4, `${a}cm`, INK, 13) + T(q[0], B / 2 + 4, `${b}cm`, INK, 13) + T(x, y - G / 2, '?', RED)) + [p, q, g].map(v => dot(...v)).join('')); }, true],
      [/줄을 맞추어 그리려고/, ([W, H, r]) => { const k = Math.min(230 / W, 200 / H), q = r * k; return fig(-56, -8, 300, H * k + 46, Re(0, 0, W * k, H * k, '#fff') + Ci(q, q, q, SKY) + dot(q, q) + L(q, q, 2 * q, q, { color: RED }) + Ci(3 * q, q, q, 'none', { dash: '5 4', stroke: GRAY }) + T(4 * q + 26, q, `반지름 ${r}cm`, RED, 13).replace('text-anchor="middle"', 'text-anchor="start"') + T((W * k) / 2, H * k + 20, `${W}cm`, BLUE) + T(-28, (H * k) / 2, `${H}cm`, BLUE)); }],
      [/큰 원의 지름 위에/, ([k]) => { const R = 90, s = R / k; return fig(-R - 8, -R - 8, 2 * R + 16, 2 * R + 16, Ci(0, 0, R, SUN) + many(k, i => Ci(-R + s + i * 2 * s, 0, s, SKY)) + L(-R, 0, R, 0, { color: RED })); }],
      [/원 \d+개를 서로 맞닿게 한 줄로 그렸어요. 양 끝/, ([r, n]) => { const s = Math.min(28, 130 / n); return fig(-8, -8, 2 * n * s + 16, 2 * s + 16, many(n, i => Ci(s + i * 2 * s, s, s, SKY) + dot(s + i * 2 * s, s)) + L(s, s, 2 * s, s, { color: RED }) + T(s * 1.4, s - 12, `${r}cm`, RED, 13)); }],
    ],
    'g4-angle': [
      [/두 바늘이 이루는|긴바늘과 짧은바늘이 이루는 작은 쪽/, ([h, m]) => D.clock(h, m)],
      [/똑같은 크기의 각 \d+개로 나누었어요/, ([, n]) => fig(-140, -138, 280, 152, L(-130, 0, 130, 0) + many(n - 1, k => { const a = rad((180 * (k + 1)) / n); return L(0, 0, 124 * Math.cos(a), -124 * Math.sin(a), { color: BLUE, sw: 2.5 }); }) + dot(0, 0))],
      [/접은 선과 접기 전의 그쪽 가장자리/, ([a], sol) => { const u = (d, l) => [l * Math.cos(rad(d)), -l * Math.sin(rad(d))], F = u(a, 118), E = u(2 * a, 112); return fig(-146, -136, 292, 186, P([[0, 0], F, E], SUN, { sw: 2 }) + L(-130, 0, 0, 0) + dash(0, 0, 130, 0) + L(0, 0, ...E) + L(0, 0, ...F, { color: RED }) + T(F[0] + (F[0] > 60 ? 0 : 22), F[1] - 10, '접은 선', RED, 13) + ang([0, 0], 0, a, 40, `${a}°`, RED, 20) + (sol ? ang([0, 0], a, 2 * a, 52, `${a}°`, RED, 18) : '') + (180 - 2 * a > 0 ? ang([0, 0], 2 * a, 180, 30, '?', BLUE, 16) : '') + T(82, 18, '접기 전 가장자리', GRAY, 13) + dot(0, 0)); }, true],
    ],
    'g4-tri': [
      [/정삼각형과 이등변삼각형이 한 변을/, ([p3, per]) => { const b = p3 / 3, e = b * Math.max(0.7, Math.min(1.5, (per - b) / 2 / b)), k = 110 / Math.max(b, e), w = b * k, h1 = (w * Math.sqrt(3)) / 2, h2 = Math.sqrt((e * k) ** 2 - (w / 2) ** 2); return fig(-60, -h2 - 10, w + 120, h1 + h2 + 20, P([[0, 0], [w, 0], [w / 2, h1]], SUN) + P([[0, 0], [w, 0], [w / 2, -h2]], SKY) + T(w / 2, h1 * 0.38, '정삼각형', INK, 13) + mid([0, 0], [w / 2, -h2], '?', -16, RED)); }],
      [/크고 작은 정삼각형(은 모두| 중)/, ([, n]) => { const s = Math.min(40, 200 / n), h = (s * Math.sqrt(3)) / 2; return fig((-n * s) / 2 - 8, -8, n * s + 16, n * h + 16, many(n, j => many(j + 1, i => P([[(i - j / 2) * s, j * h], [(i - j / 2 - 0.5) * s, (j + 1) * h], [(i - j / 2 + 0.5) * s, (j + 1) * h]], SUN, { sw: 2.5 })))); }],
      [/변 ㄴㄷ을 ㄷ 쪽으로/, ([a], sol) => { const b = (180 - a) / 2, l = 96, hw = l * Math.sin(rad(a / 2)), h = l * Math.cos(rad(a / 2)), A = [0, -h], B = [-hw, 0], G = [hw, 0], R = [hw + l, 0]; return fig(-hw - 26, -h - 28, 2 * hw + l + 56, h + 58, P([A, B, G], SKY) + L(...G, ...R) + L(...A, ...R, { color: BLUE }) + T(0, -h - 14, 'ㄱ') + T(-hw - 12, 14, 'ㄴ') + T(hw, 18, 'ㄷ') + T(hw + l + 12, 14, 'ㄹ') + angle(A, B, G, 18, `${a}°`, RED, 16) + (sol ? angle(G, A, B, 15, `${b}°`, '#2f9e44', 18) + angle(G, A, R, 22, `${180 - b}°`, BLUE, 20) : '') + angle(R, A, G, 30, sol ? '' : '?', RED, 16) + [[A, B], [A, G], [G, R]].map(([p, q]) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, d = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / d) * 6, ny = ((q[0] - p[0]) / d) * 6; return L(x - nx, y - ny, x + nx, y + ny, { color: RED }); }).join('')); }, true],
    ],
    'g4-quad': [
      [/이웃한 두 각의 크기의 차/, ([d]) => { const s = (180 - d) / 2, w = 120, l = 78, dx = l * Math.cos(rad(s)), h = l * Math.sin(rad(s)), A = [dx, -h], B = [0, 0], G = [w, 0], R = [w + dx, -h]; return fig(-14, -h - 14, w + dx + 28, h + 28, P([A, B, G, R], LEAF) + angle(B, A, G, 22, '작은 각', BLUE, 28) + angle(G, B, R, 14, '큰 각', RED, 20)); }],
      [/둘레가 \d+cm인 마름모/, ([p, a]) => { const l = 92, x = l * Math.sin(rad(a / 2)), y = l * Math.cos(rad(a / 2)), v = [[0, -y], [-x, 0], [0, y], [x, 0]]; return fig(-x - 14, -y - 14, 2 * x + 28, 2 * y + 28, P(v, LILAC) + angle(v[0], v[1], v[3], 20, `${a}°`, RED, 20)); }],
      [/사다리꼴 ㄱㄴㄷㄹ이 있어요. 점 ㄱ에서/, ([, t], sol) => { const A = [52, 0], R = [142, 0], B = [0, 92], G = [196, 92], M = [106, 92]; return fig(-22, -42, 240, 168, P([A, B, G, R], SKY) + (sol ? P([A, M, G, R], SUN) + P([A, B, M], LEAF) : '') + L(...A, ...M, { color: RED }) + T(48, -14, 'ㄱ') + T(146, -14, 'ㄹ') + T(-10, 104, 'ㄴ') + T(206, 104, 'ㄷ') + T(106, 110, 'ㅁ', RED) + T(97, -16, `${t}cm`, BLUE) + (sol ? T(152, 110, `${t}cm`, BLUE) : '')); }, true],
      [/마름모 ㄱㄴㄷㄹ에서 각 ㄴㄱㄹ/, ([a]) => { const l = 96, x = l * Math.sin(rad(a / 2)), y = l * Math.cos(rad(a / 2)), v = [[0, -y], [-x, 0], [0, y], [x, 0]]; return fig(-x - 26, -y - 26, 2 * x + 52, 2 * y + 52, P(v, LILAC) + L(...v[1], ...v[3], { color: RED }) + angle(v[0], v[1], v[3], 20, `${a}°`, RED, 18) + T(0, -y - 14, 'ㄱ') + T(-x - 14, 0, 'ㄴ') + T(0, y + 14, 'ㄷ') + T(x + 14, 0, 'ㄹ')); }],
    ],
    'g4-move': [
      [/180° 돌리면 0, 1, 8은/, (n) => fig(-8, -10, 270, 88, String(n[8]).split('').map((c, k) => card(k * 50, c)).join('') + Pa('M182 12Q222 -2 232 34', 'none', { stroke: RED }) + D.arrow(230, 26, 234, 52, { color: RED }) + T(206, 62, '180°', RED))],
      [/이 움직임을 \d+번 되풀이/, ([a, b, c, e]) => { const s = 22, W = a + 1, H = b + 1, X = x => x * s, Y = y => (b - y) * s + s / 2; return fig(-10, -6, Math.max(W * s, 120) + 20, H * s + 38, many(W + 1, k => L(X(k), 0, X(k), H * s, { color: '#dee2e6', sw: 1.5 })) + many(H + 1, k => L(0, Y(k), W * s, Y(k), { color: '#dee2e6', sw: 1.5 })) + D.arrow(0, Y(0), X(a), Y(0), { color: BLUE }) + D.arrow(X(a), Y(0), X(a), Y(b), { color: RED }) + D.arrow(X(a), Y(b), X(a - c), Y(b), { color: '#2f9e44' }) + D.arrow(X(a - c), Y(b), X(a - c), Y(b - e), { color: '#9c36b5' }) + dot(0, Y(0)) + cap(Math.max((W * s) / 2, 60), H * s + 16, '한 번의 움직임')); }],
    ],
    'g4-bar': [
      [/다섯째 날의 막대는/, ([, , u, ...v]) => bars(u, v.slice(0, 4), ['1일', '2일', '3일', '4일', '5일'], true)],
      [/그래프를 다시 그리면/, ([u, a, b, c]) => bars(u, [a, b, c], ['가', '나', '다'])],
      [/네 반 전체 학생 수를 더하면/, ([u, a, b, c, d]) => bars(u, [a, b, c, d], ['1반', '2반', '3반', '4반'])],
    ],
    'g4-pattern': [
      [/방향을 바꾸어 가며 써요/, ([, k]) => { const s = Math.min(34, 280 / k); return fig(-8, -8, k * s + 16, 3 * 32 + 34, many(3, j => many(k, i => Re(i * s, j * 32, s, 32, j % 2 ? SUN : SKY, { sw: 2 }) + T((i + 0.5) * s, j * 32 + 17, String(j * k + (j % 2 ? k - i : i + 1)), INK, 14))) + T((k * s) / 2, 112, '⋮')); }],
      [/한 줄에 쓰는 수를 1개씩/, () => fig(-84, -8, 168, 172, many(4, j => many(j + 1, i => Ci((i - j / 2) * 36, 16 + j * 34, 15, SUN, { sw: 2 }) + T((i - j / 2) * 36, 17 + j * 34, String((j * (j + 1)) / 2 + i + 1), INK, 14))) + T(0, 150, '⋮'))],
      [/1층짜리는 성냥개비/, () => fig(-10, -10, 310, 124, [1, 2, 3].map((n, k) => { const cx = [20, 100, 224][k], s = 34, h = 29, y0 = 87 - n * h; return many(n, j => many(j + 1, i => P([[cx + (i - j / 2) * s, y0 + j * h], [cx + (i - j / 2 - 0.5) * s, y0 + (j + 1) * h], [cx + (i - j / 2 + 0.5) * s, y0 + (j + 1) * h]], SUN, { stroke: '#e8590c', sw: 3.5 }))) + cap(cx, 102, `${n}층`); }).join(''))],
    ],
    'g4-fracadd': [[/색 테이프 \d장을/, (n, sol, t) => tapes(+t.match(/테이프 (\d)장/)[1], '한 장', '겹친 부분', sol), true]],
    'g4-line': [
      [/잰 기온이/, (n) => { const v = n.slice(2, 7), lo = Math.min(...v); return plot([{ color: BLUE, pts: v.map((y, k) => [k, y, `${y}°`]) }], v.map((_, k) => [k, `${9 + k}시`]), { lo }); }],
      [/가 식물은 처음에/, ([a0, a, b0, b]) => plot([{ color: RED, name: '가', pts: [0, 1, 2].map(k => [k, a0 + a * k, k ? '' : `${a0}cm`, 12]) }, { color: BLUE, name: '나', pts: [0, 1, 2].map(k => [k, b0 + b * k, k ? '' : `${b0}cm`, 12]) }], [0, 1, 2].map(k => [k, k ? `${k}일` : '처음']), { zero: true })],
      [/세로 눈금 5칸은/, ([, , q, p]) => fig(-56, -10, 290, 14 * 12 + 46, many(Math.max(p, q) + 1, k => L(0, k * 7, 200, k * 7, { color: (Math.max(p, q) - k) % 5 ? '#e9ecef' : '#adb5bd', sw: 1.5 })) + dot(40, (Math.max(p, q) - q) * 7, BLUE) + dot(160, (Math.max(p, q) - p) * 7, BLUE) + dash(40, (Math.max(p, q) - q) * 7, 160, (Math.max(p, q) - p) * 7, BLUE) + T(40, Math.max(p, q) * 7 + 18, '첫째 주', INK, 13) + T(160, Math.max(p, q) * 7 + 18, '마지막 주', INK, 13) + L(0, 0, 0, Math.max(p, q) * 7))],
      [/일정한 빠르기로 타는 초/, ([t1, a, t2, b]) => plot([{ color: RED, pts: [[t1, a, `${a}mm`], [t2, b, `${b}mm`]] }], [[0, '0'], [t1, `${t1}분`], [t2, `${t2}분`], [t2 * 1.6, '']], { zero: true })],
    ],
    'g4-polygon': [
      [/\d각형의 대각선은 모두/, ([n]) => { const v = reg(n, 78); return fig(-88, -88, 176, 176, P(v, SKY) + L(...v[0], ...v[2], { color: RED }) + v.map(p => dot(...p)).join('') + T((v[0][0] + v[2][0]) / 2 - 34, (v[0][1] + v[2][1]) / 2 + 12, '대각선', RED, 13)); }],
      [/모든 변의 길이와 모든 각의 크기가 같은/, ([n]) => { const v = reg(n, 78); return fig(-88, -88, 176, 176, P(v, LEAF) + angle(v[0], v[1], v[n - 1], 18, '?', RED, 16)); }],
      [/각각 한 개의 꼭짓점을 한 점에/, (n, _, t) => { const N = { 정삼각형: 3, 정사각형: 4, 정오각형: 5, 정육각형: 6, 정팔각형: 8, 정구각형: 9, 정십각형: 10 }, [a, b] = t.match(/정[가-힣]+형/g).map(x => N[x]), s = 48;
        // 한 점(0, 0)에서 오른쪽으로 뻗은 변을 함께 쓴다. up이면 위쪽, 아니면 아래쪽
        const pg = (k, up) => { const v = [[0, 0]]; let d = 0, x = 0, y = 0; for (let i = 0; i < k - 1; i++) { x += s * Math.cos(rad(d)); y += (up ? -1 : 1) * s * Math.sin(rad(d)); v.push([x, y]); d += 360 / k; } return v; };
        const A = pg(a, true), B = pg(b, false), all = [...A, ...B], x0 = Math.min(...all.map(p => p[0]), -46) - 8, x1 = Math.max(...all.map(p => p[0])) + 8, y0 = Math.min(...all.map(p => p[1])) - 8, y1 = Math.max(...all.map(p => p[1])) + 8, in1 = 180 - 360 / a, in2 = 180 - 360 / b;
        return fig(x0, y0, x1 - x0, y1 - y0, P(A, SKY) + P(B, SUN) + ang([0, 0], in1, 360 - in2, 20, '?', RED, 15) + dot(0, 0, RED)); }],
    ],
    'g5-corr': [
      [/성냥개비로 정사각형을 옆으로/, () => fig(-8, -8, 330, 80, [1, 2, 3].map((n, k) => { const x = [0, 64, 168][k]; return many(n, i => Re(x + i * 40, 0, 40, 40, SUN, { stroke: '#e8590c', sw: 4 })) + cap(x + n * 20, 58, `${n}개`); }).join('') + T(310, 20, '…'))],
      [/탁자 1개에 6명/, () => fig(-18, -20, 326, 100, [1, 2].map((n, k) => { const x = [10, 130][k], w = 64; return Re(x, 0, n * w, 36, '#d9a066') + many(n - 1, i => L(x + (i + 1) * w, 0, x + (i + 1) * w, 36)) + many(n * 2, i => Ci(x + 16 + i * 32, -10, 7, C.blue, { sw: 2 }) + Ci(x + 16 + i * 32, 46, 7, C.blue, { sw: 2 })) + Ci(x - 11, 18, 7, C.red, { sw: 2 }) + Ci(x + n * w + 11, 18, 7, C.red, { sw: 2 }) + cap(x + (n * w) / 2, 68, `탁자 ${n}개`); }).join('') + T(298, 18, '…'))],
      [/긴 끈을 (반으로|세 겹)/, (n, _, t) => { const three = /세 겹/.test(t); return fig(-30, -24, 270, three ? 118 : 96, (three ? Pa('M0 0H190A14 14 0 0 1 190 28H20A14 14 0 0 0 20 56H210', 'none', { sw: 7, stroke: C.orange }) : Pa('M0 0H190A16 16 0 0 1 190 32H0', 'none', { sw: 7, stroke: C.orange })) + dash(104, -14, 104, three ? 70 : 46, RED) + T(104, three ? 84 : 60, '✂️ 한 번 자르기', RED, 14)); }],
    ],
    'g5-area': [
      [/한 모서리에서 가로/, ([a, b, c, d]) => { const k = Math.min(200 / a, 190 / b), W = a * k, H = b * k, x = W - c * k, y = d * k; return fig(-56, -26, 310, H + 62, P([[0, 0], [x, 0], [x, y], [W, y], [W, H], [0, H]], SKY) + dash(x, 0, W, 0) + dash(W, 0, W, y) + T((x + W) / 2, -13, `${c}cm`, RED, 14) + T(W + 26, y / 2, `${d}cm`, RED, 14) + T(W / 2, H + 20, `${a}cm`, BLUE) + T(-28, H / 2, `${b}cm`, BLUE)); }],
      [/사다리꼴의 높이가/, ([, h]) => fig(-10, -26, 250, 154, P([[56, 0], [146, 0], [210, 96], [0, 96]], LEAF) + dash(56, 0, 56, 96, RED) + T(84, 50, `${h}cm`, RED, 14) + T(101, -13, '윗변', BLUE, 14) + T(105, 114, '아랫변', BLUE, 14))],
      [/폭이 \d+m로 일정한 길/, ([W, H, w, a], sol) => { const k = Math.min(230 / W, 200 / H), ww = W * k, hh = H * k, q = w * k, y = (hh - q) * 0.45; if (sol) return fig(-70, -12, 310, (H - w) * k + 48, Re(0, 0, (W - a * w) * k, (H - w) * k, '#b2f2bb') + T(((W - a * w) * k) / 2, (H - w) * k + 20, `${W} − ${a * w}`, RED) + T(-36, ((H - w) * k) / 2, `${H} − ${w}`, RED) + T(((W - a * w) * k) / 2, ((H - w) * k) / 2, '밭을 모은 모양', '#2b8a3e', 14));
        return fig(-56, -12, 300, hh + 48, Re(0, 0, ww, hh, '#b2f2bb') + many(a, i => Re(((i + 1) * (ww - a * q)) / (a + 1) + i * q, 0, q, hh, '#ffe8cc', { sw: 0 })) + Re(0, y, ww, q, '#ffe8cc', { sw: 0 }) + Re(0, 0, ww, hh, 'none') + T(ww / 2, hh + 20, `${W}m`, BLUE) + T(-28, hh / 2, `${H}m`, BLUE) + T(ww * 0.12 + 16, y + q / 2, `${w}m`, RED, 13)); }, true],
      [/변 ㄴㄷ 위에 점 ㄹ이/, (n, sol) => { const [, a, b] = n, k = 220 / (a + b), x = a * k, A = [x * 0.6 + 60, 0]; return fig(-22, -26, 264, 172, P([A, [0, 92], [x, 92]], ROSE) + P([A, [x, 92], [220, 92]], SKY) + (sol ? dash(...A, A[0], 92, RED) + T(A[0] + (A[0] < x ? -20 : 22), 62, '높이', RED, 13) : '') + T(A[0], -14, 'ㄱ') + T(-10, 100, 'ㄴ') + T(x, 108, 'ㄹ') + T(230, 100, 'ㄷ') + T(x / 2, 130, `${a}cm`, RED, 14) + T((x + 220) / 2, 130, `${b}cm`, BLUE, 14)); }, true],
      [/가로와 세로를 각각 \d+cm씩 줄이면/, ([p, d, c]) => { const b = (p / 2 - d) / 2, a = b + d, k = 200 / a; return fig(-10, -10, 290, b * k + 46, Re(0, 0, a * k, b * k, '#ffe3e3') + Re(0, 0, (a - c) * k, (b - c) * k, SKY) + T(a * k - (c * k) / 2, b * k + 18, `${c}cm`, RED, 14) + T(a * k + 28, (b - c / 2) * k, `${c}cm`, RED, 14)); }],
    ],
    'g5-congsym': [
      [/선대칭도형인 오각형/, ([, a, b, c]) => fig(-96, -24, 192, 190, P([[0, 0], [78, 56], [48, 138], [-48, 138], [-78, 56]], LILAC) + dash(0, -18, 0, 156, RED) + T(62, 20, `${a}cm`, BLUE, 14) + T(84, 106, `${b}cm`, BLUE, 14) + T(0, 154, `${c}cm`, BLUE, 14))],
      [/대각선 ㄴㄹ을 따라 접었더니/, ([a], sol) => { const w = 190, h = w * Math.tan(rad(a)), E = [w * Math.cos(rad(2 * a)), h - w * Math.sin(rad(2 * a))], A = [0, 0], B = [0, h], G = [w, h], R = [w, 0], y0 = Math.min(0, E[1]) - 26; return fig(-26, y0, w + 52, h - y0 + 28, P([A, B, R], '#fff') + P([B, G, R], 'none', { dash: '6 5', stroke: GRAY }) + P([B, E, R], SUN, { op: 0.8 }) + L(...B, ...R, { color: RED }) + T(-12, -8, 'ㄱ') + T(-12, h + 10, 'ㄴ') + T(w + 12, h + 10, 'ㄷ') + T(w + 12, -6, 'ㄹ') + T(E[0] - 2, E[1] - 14, 'ㅁ', RED) + angle(B, G, R, 46, `${a}°`, RED, 20) + (sol ? angle(B, R, E, 60, `${a}°`, RED, 20) : '') + (2 * a < 88 ? angle(B, E, A, 34, '?', BLUE, 16) : '')); }, true],
      [/점대칭도형인 육각형/, ([p, a, b]) => { const v = [[-34, -62], [44, -54], [92, 4], [34, 62], [-44, 54], [-92, -4]], nm = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ']; return fig(-118, -92, 236, 184, P(v, LEAF) + v.map(([x, y], k) => T(x * 1.16, y * 1.24, nm[k])).join('') + dot(0, 0, RED) + mid(v[0], v[1], `${a}cm`, 15) + mid(v[1], v[2], `${b}cm`, 22) + T(0, 16, '대칭의 중심', RED, 12)); }],
      [/십자\(\+\) 모양으로/, ([a, b], sol) => { const k = 160 / b, B = b * k, A = a * k, o = (B - A) / 2; return fig(-52, -14, 290, B + 50, (sol ? Re(0, 0, B, B, 'none', { dash: '6 5', stroke: RED }) : '') + Re(0, o, B, A, SKY) + Re(o, 0, A, B, SKY, { op: 0.8 }) + Re(o, o, A, A, sol ? '#ffc078' : 'none', { dash: '5 4' }) + T(B / 2, B + 18, sol ? '주황색은 한 번만 세요' : `${a}cm`, sol ? '#d9480f' : BLUE, 14) + (sol ? '' : T(-26, B / 2, `${a}cm`, BLUE, 14) + spanV(B + 14, 0, B, `${b}cm`))); }, true],
      [/대각선 ㄱㄷ을 대칭축으로/, ([d, h2]) => { const k = 170 / Math.max(d, h2), l = d * k, h = (h2 * k) / 2, m = l * 0.38; return fig(-24, -h - 28, l + 48, 2 * h + 56, P([[0, 0], [m, -h], [l, 0], [m, h]], ROSE) + dash(0, 0, l, 0, RED) + dash(m, -h, m, h, BLUE) + T(-12, 0, 'ㄱ') + T(m, -h - 14, 'ㄴ') + T(l + 12, 0, 'ㄷ') + T(m, h + 14, 'ㄹ') + T(l * 0.7, 13, `${d}cm`, RED, 13) + T(m - 26, h * 0.42, `${h2}cm`, BLUE, 13)); }],
    ],
    'g5-decmul': [[/배만큼 튀어 오르는 공/, ([r, h], sol) => { const H = 120, a = H * r, b = a * r, t = v => Math.round(v * 1000) / 1000; return fig(-58, -18, 320, H + 44, L(-10, H, 250, H, { color: GRAY }) + D.arrow(10, 0, 10, H - 2, { color: BLUE }) + Pa(`M10 ${H}Q55 ${H - 2 * a} 100 ${H}Q135 ${H - 2 * b} 170 ${H}`, 'none', { stroke: RED, dash: '6 5' }) + Ci(10, 0, 9, C.orange) + T(-26, H / 2, `${h}m`, BLUE, 14) + (sol ? T(55, H - a - 12, `${t(h * r)}m`, RED, 13) + T(138, H - b - 12, `${t(h * r * r)}m`, RED, 13) : '') + [[10, '첫 번째'], [100, '두 번째'], [170, '세 번째']].map(([x, s], k) => dot(x, H, INK) + T(x + (k ? 0 : 6), H + 16, s, INK, 12)).join('')); }, true]],
    'g5-cuboid': [
      [/모든 모서리의 길이의 합이 \d+cm인 직육면체/, ([s, a, b]) => boxFig(a, b, s / 4 - a - b, { labels: [`${a}cm`, `${b}cm`, '?'], hide: true })],
      [/바닥에 놓았어요. 위쪽 면의 눈은/, (n) => boxFig(5, 6, 5, { fill: '#fff', extra: x => T(x.w / 2, x.h / 2, String(n[2]), RED, 34) + T((x.w + x.d) / 2, -x.dy / 2, String(n[1]), BLUE, 24) + cap(x.w / 2, x.h + 16, '앞') })],
      [/상자를 끈으로 묶었어요/, ([a, b, c]) => boxFig(a, b, c, { fill: '#ffe8cc', labels: [`${a}cm`, `${b}cm`, `${c}cm`], extra: x => { const o = { color: RED, sw: 5 }; return L(x.w / 2, x.h, x.w / 2, 0, o) + L(x.w / 2, 0, x.w / 2 + x.d, -x.dy, o) + L(x.d / 2, -x.dy / 2, x.w + x.d / 2, -x.dy / 2, o) + L(x.w + x.d / 2, -x.dy / 2, x.w + x.d / 2, x.h - x.dy / 2, o); } })],
      [/주사위 \d+개를 면끼리/, () => fig(-8, -26, 290, 82, many(3, k => Re(k * 46, 0, 46, 46, '#fff') + P([[k * 46, 0], [k * 46 + 18, -14], [k * 46 + 64, -14], [k * 46 + 46, 0]], '#f1f3f5')) + T(182, 20, '…') + Re(206, 0, 46, 46, '#fff') + P([[206, 0], [224, -14], [270, -14], [252, 0]], '#f1f3f5') + P([[252, 0], [270, -14], [270, 32], [252, 46]], '#dee2e6') + [23, 69, 115, 229].map(x => dot(x, 23)).join(''))],
      [/작은 정육면체를 가로 \d+개, 세로/, ([a, b, c]) => blocks(a, b, c)],
    ],
    'g6-prism': [[/각뿔을 밑면과 평행한 평면으로/, () => fig(-96, -12, 192, 172, P([[0, 0], [-38, 62], [8, 78], [44, 58]], SUN) + L(0, 0, 8, 78) + P([[-38, 62], [8, 78], [20, 152], [-84, 122]], SKY) + P([[8, 78], [44, 58], [88, 112], [20, 152]], '#a5d8ff') + P([[-38, 62], [8, 78], [44, 58], [0, 48]], 'none', { stroke: RED }) + T(62, 30, '자른 면', RED, 13))]],
    'g6-decdiv1': [[/그림 \d+장을 한 줄로 걸려고/, ([W, w, n]) => { const k = 270 / W, g = (W - n * w) / (n + 1); return fig(-8, -8, 290, 118, Re(0, 0, 270, 66, '#fff4e6') + many(n, i => Re((g * (i + 1) + w * i) * k, 16, w * k, 34, '#a5d8ff')) + T((g + w / 2) * k, 58, `${w}m`, INK, 12) + span(0, 270, 80, `${W}m`)); }]],
    'g6-graphs': [
      [/띠그래프로 나타냈어요. 축구/, ([, a, b, c]) => { let x = 0; return fig(-6, -6, 312, 62, [[a, '축구'], [b, '야구'], [c, '농구'], [100 - a - b - c, '수영']].map(([v, nm], k) => { const w = v * 3, o = Re(x, 0, w, 34, [SKY, SUN, LEAF, ROSE][k]) + T(x + w / 2, 18, nm, INK, 13) + (k < 3 ? T(x + w / 2, 47, `${v}%`, BLUE, 13) : T(x + w / 2, 47, '?', RED, 14)); x += w; return o; }).join('')); }],
      [/중심각이 \d+(\.\d+)?°예요/, ([a]) => fig(-92, -92, 184, 184, Ci(0, 0, 80, '#f1f3f5') + Pa(`M0 0V-80A80 80 0 ${a > 180 ? 1 : 0} 1 ${r1(80 * Math.sin(rad(a)))} ${r1(-80 * Math.cos(rad(a)))}Z`, '#ffc078') + T(48 * Math.sin(rad(a / 2)), -52 * Math.cos(rad(a / 2)), `${a}°`, RED, 15))],
      [/띠그래프에 봄, 여름, 가을/, ([len, a, b]) => { const k = 280 / len; let x = 0; return fig(-6, -6, 296, 64, [[a, '봄'], [b, '여름'], [len - a - b, '가을']].map(([v, nm], i) => { const w = v * k, o = Re(x, 0, w, 34, [ROSE, LEAF, SUN][i]) + T(x + w / 2, 18, nm, INK, 13) + (i < 2 ? T(x + w / 2, 48, `${v}cm`, BLUE, 13) : ''); x += w; return o; }).join('')); }],
    ],
    'g6-volume': [
      [/겉넓이가 \d+cm²인 직육면체의 가로/, ([s, a, b]) => boxFig(a, b, (s - 2 * a * b) / (2 * (a + b)), { labels: [`${a}cm`, `${b}cm`, '?'], hide: true })],
      [/돌을 완전히 잠기게/, (n) => { const [, , w, w2] = n, k = 100 / (w2 + 3); return fig(-46, -12, 356, 148, tank(0, 100, 110, w * k) + tank(160, 100, 110, w2 * k) + Pa(`M190 108Q188 88 206 86Q232 84 234 108Z`, '#868e96') + T(-22, 110 - (w * k) / 2, `${w}cm`, BLUE, 13) + T(284, 110 - (w2 * k) / 2, `${w2}cm`, BLUE, 13) + D.arrow(112, 60, 148, 60) + cap(50, 126, '넣기 전') + cap(210, 126, '넣은 뒤')); }],
      [/정사각형 모양의 구멍을/, ([s, h]) => boxFig(s, s * 0.9, s, { labels: [`${s}cm`], extra: x => { const q = Math.max(14, (h / s) * x.w), p = (x.w - q) / 2, py = (x.h - q) / 2; return Re(p, py, q, q, '#495057') + P([[p, py + q], [p + q * 0.3, py + q * 0.82], [p + q * 0.3, py], [p, py]], '#868e96', { sw: 2 }) + T(x.w / 2, py - 12, `${h}cm`, RED, 14); } })],
      [/네 귀퉁이에서 한 변이/, ([W, H, c], sol) => { const k = Math.min(210 / W, 200 / H), w = W * k, h = H * k, q = c * k; if (sol) return boxFig(W - 2 * c, H - 2 * c, c, { labels: [`${W - 2 * c}cm`, `${H - 2 * c}cm`, `${c}cm`] });
        return fig(-56, -26, 300, h + 62, Re(0, 0, w, h, SUN) + [[0, 0], [w - q, 0], [0, h - q], [w - q, h - q]].map(([x, y]) => Re(x, y, q, q, '#dee2e6', { dash: '5 4' })).join('') + P([[q, q], [w - q, q], [w - q, h - q], [q, h - q]], 'none', { dash: '3 5', sw: 2 }) + T(q / 2, -13, `${c}cm`, RED, 14) + T(w / 2, h + 20, `${W}cm`, BLUE) + T(-28, h / 2, `${H}cm`, BLUE)); }, true],
      [/모두 옮겨 담으면 물의 높이/, ([a, b, h, c, d]) => fig(-50, -12, 340, 150, tank(0, 100, 100, 58, [`바닥 ${a}cm × ${b}cm`]) + tank(170, 100, 100, 36, [`바닥 ${c}cm × ${d}cm`]) + D.arrow(112, 40, 158, 40) + T(-24, 72, `${h}cm`, BLUE, 13) + T(220, 82, '?', RED))],
    ],
    'g6-space': [
      [/2×2 정사각형/, (n) => fig(-6, -6, 132, 132, grid(2, 2, 60, '#fff') + n.slice(2, 6).map((v, k) => T(30 + (k % 2) * 60, 31 + Math.floor(k / 2) * 60, String(v), INK, 26)).join(''))],
      [/가로 \d+개, 세로 \d+개, 높이 \d+층/, ([a, b, c]) => blocks(a, b, c)],
    ],
    'g6-proportion': [[/일부분 겹쳐 있어요/, () => fig(-8, -8, 236, 128, Re(0, 0, 130, 80, '#ff8787', { op: 0.5 }) + Ci(146, 62, 48, '#74c0fc', { op: 0.5 }) + T(40, 36, '가') + T(160, 70, '나'))]],
    'g6-circle': [
      [/정사각형 안에 꼭 맞는 원/, ([s]) => fig(-10, -10, 180, 200, Re(0, 0, 160, 160, SUN) + Ci(80, 80, 80, '#fff') + T(80, 178, `${s}cm`, BLUE))],
      [/인 반원의 둘레/, ([r]) => fig(-96, -96, 192, 132, Pa('M-84 0A84 84 0 0 1 84 0Z', SKY) + dot(0, 0) + L(0, 0, 84, 0, { color: RED, sw: 4 }) + T(42, 18, `${r}cm`, RED))],
      [/통 \d+개를 한 줄로 맞닿게/, ([r, n], sol) => { const s = Math.min(34, 120 / n), W = (n - 1) * 2 * s; return fig(-s - 14, -s - 14, W + 2 * s + 28, 2 * s + (sol ? 52 : 28), many(n, k => Ci(k * 2 * s, 0, s, SKY, { sw: 2 })) + L(0, -s, W, -s, { color: sol ? BLUE : RED, sw: 5 }) + L(0, s, W, s, { color: sol ? BLUE : RED, sw: 5 }) + Pa(`M0 ${-s}A${s} ${s} 0 0 0 0 ${s}`, 'none', { stroke: RED, sw: 5 }) + Pa(`M${W} ${-s}A${s} ${s} 0 0 1 ${W} ${s}`, 'none', { stroke: RED, sw: 5 }) + (sol ? T(W / 2, s + 22, '빨간 곡선 2개 = 원 1개', RED, 14) : dot(0, 0) + L(0, 0, s, 0) + T(s / 2 + 2, -10, `${r}cm`, INK, 12))); }, true],
      [/달리기 경기장/, ([st]) => fig(-92, -72, 324, 150, [64, 54, 44].map((q, k) => Pa(`M0 ${-q}H140A${q} ${q} 0 0 1 140 ${q}H0A${q} ${q} 0 0 1 0 ${-q}Z`, ['#ffd8a8', '#ffe8cc', '#b2f2bb'][k])).join('') + dash(140, 0, 184, 0, RED) + dot(140, 0, RED) + T(160, -13, '반지름', RED, 12) + T(70, 30, `${st}m`, BLUE, 14) + cap(70, -10, '1번 선은 가장 안쪽'))],
      [/나뭇잎 모양의 넓이/, ([s], sol) => sol ? fig(-8, -8, 266, 124, Re(0, 0, 90, 90, '#fff') + Pa('M0 90V0A90 90 0 0 1 90 90Z', '#ffc9c9') + T(125, 46, '+', INK, 24) + Re(160, 0, 90, 90, '#fff') + Pa('M250 0H160A90 90 0 0 0 250 90Z', '#a5d8ff') + cap(125, 106, '두 도형의 합 − 정사각형')) : fig(-10, -10, 180, 204, Re(0, 0, 160, 160, '#fff') + Pa('M0 0A160 160 0 0 1 160 160A160 160 0 0 1 0 0Z', '#8ce99a') + T(80, 178, `${s}cm`, BLUE)), true],
    ],
    'g6-solids': [
      [/원기둥의 전개도에서 옆면\(직사각형\)|원기둥의 전개도 전체의 넓이/, ([r, h]) => { const k = 110 / Math.max(h, 2 * r), R = Math.max(22, r * k), H = Math.max(40, h * k); return fig(-R - 14, -R * 0.4 - 12, 2 * R + 80, H + R * 0.8 + 28, cyl(0, 0, R, H) + dot(0, 0) + L(0, 0, R, 0, { color: RED }) + T(R / 2, -11, `${r}cm`, RED, 13) + T(R + 30, H / 2, `${h}cm`, BLUE, 14)); }],
      [/옆면의 가로가 [\d.]+cm, 세로가/, ([w, h]) => fig(-50, -54, 290, 200, Re(0, 0, 180, 90, SKY) + Ci(60, -24, 24, SUN) + Ci(60, 114, 24, SUN) + T(120, 106, `${w}cm`, BLUE, 14) + T(210, 45, `${h}cm`, BLUE, 14))],
      [/롤러 옆면에 페인트/, ([r, h]) => fig(-40, -42, 300, 104, Re(60, -28, 170, 56, '#ffc9c9', { sw: 0 }) + Pa('M0 -28H150A10 28 0 0 1 150 28H0', '#a5d8ff') + El(0, 0, 10, 28, '#e7f5ff') + L(0, 0, 0, -28, { color: RED }) + T(-24, -14, `${r}cm`, RED, 13) + span(0, 150, 42, `${h}cm`))],
      [/가로를 축으로 하여 한 바퀴/, ([a, b]) => { const k = 100 / a, w = a * k, h = Math.max(26, b * k); return fig(-20, -40, 330, 124, Re(0, 0, w, h, SUN) + L(-12, h, w + 12, h, { color: RED, sw: 4 }) + T(w / 2, -14, `${a}cm`, BLUE, 13) + cap(w / 2, h + 18, '가로가 축') + Re(190, 0, w, h, SUN) + L(190, -14, 190, h + 14, { color: RED, sw: 4 }) + T(190 + w / 2, -14, `${a}cm`, BLUE, 13) + T(w + 28, h / 2, `${b}cm`, BLUE, 13) + cap(190 + w / 2, h + 24, '세로가 축')); }],
      [/직각삼각형이 있어요. 길이가/, ([a, b, c], sol) => { const k = 130 / Math.max(b, a * 1.2), A = a * k, B = b * k; return sol ? fig(-A - 50, -14, 2 * A + 110, B + 48, P([[0, 0], [-A, B], [A, B]], SKY) + dash(0, 0, 0, B, RED) + T(A / 2 + 30, B / 2, `${c}cm`, BLUE, 14) + T(0, B + 18, `${2 * a}cm`, BLUE, 14) + T(-16, B * 0.62, `${b}`, RED, 13)) : fig(-50, -22, A + 116, B + 56, P([[0, 0], [0, B], [A, B]], SUN) + L(0, -16, 0, B + 14, { color: RED, sw: 4 }) + Pa(`M0 ${B - 12}H12V${B}`, 'none', { sw: 2 }) + T(-26, B / 2, `${b}cm`, RED, 14) + T(A / 2, B + 18, `${a}cm`, BLUE, 14) + T(A / 2 + 32, B / 2 - 6, `${c}cm`, BLUE, 14)); }, true],
    ],
  };

  const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/?span[^>]*>|<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  const ok = s => s && !/NaN|undefined|Infinity/.test(s);
  // 문제에 맞는 그림을 붙인다. 이미 그림이 있거나 맞는 그림이 없으면 그대로 둔다
  function addPic(id, p) {
    if (!p || p.pic) return p;
    const t = plain(p.q), e = (PICS[id] || []).find(x => x[0].test(t));
    if (!e) return p;
    const nums = (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number);
    try {
      const pic = e[1](nums, false, t);
      if (ok(pic)) p.pic = pic;
      // 풀이 그림은 맨 뒤에 붙인다 (첫 단계 힌트로 나오지 않게)
      const sol = e[2] && e[1](nums, true, t);
      if (ok(sol) && sol !== pic) p.steps = [...p.steps, `그림으로 확인해요.${sol}`];
    } catch { /* 그림을 그리지 못해도 문제는 풀 수 있다 */ }
    return p;
  }
  for (const id of Object.keys(PICS)) for (const bank of [MT.top, MT.hard]) if (bank[id]) bank[id] = bank[id].map(g => () => addPic(id, g()));
  MT.topPics = PICS;
  // 다른 문제 은행(학원 심화)에서도 같은 그림 도구를 쓴다
  MT.picx = { D, C, rad, INK, SKY, SUN, LEAF, ROSE, LILAC, RED, BLUE, GRAY, r1, fig, L, dash, P, Re, Ci, El, Pa, dot, T, many, mid, span, spanV, ang, angle, reg, grid, cap, tree, person, tapes, box, boxFig, blocks, bars, plot, tank, cyl, card, plain, ok };
})();
