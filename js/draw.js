// 그림 그리기 도우미 (SVG 문자열을 만든다)
MT.D = (() => {
  const C = {
    red: '#ff6b6b', blue: '#4dabf7', green: '#51cf66', yellow: '#fcc419', orange: '#ff922b',
    purple: '#9775fa', pink: '#f783ac', teal: '#20c997', gray: '#ced4da', light: '#f1f3f5', ink: '#343a40',
  };
  const r1 = v => Math.round(v * 10) / 10;
  const rad = d => (d * Math.PI) / 180;

  function svg(w, h, inner, maxW) {
    return `<svg class="pic" viewBox="0 0 ${r1(w)} ${r1(h)}" style="max-width:${r1((maxW || w) * 1.35)}px" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  }
  function text(x, y, s, o = {}) {
    const halo = o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round"' : '';
    return `<text x="${r1(x)}" y="${r1(y)}" font-size="${o.size || 18}" fill="${o.color || C.ink}" text-anchor="${o.anchor || 'middle'}" dominant-baseline="central" font-weight="${o.weight || 700}"${halo}>${s}</text>`;
  }
  function emoji(x, y, ch, size = 28) {
    return `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${ch}</text>`;
  }
  function rect(x, y, w, h, o = {}) {
    return `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${o.rx || 0}" fill="${o.fill || 'none'}" stroke="${o.stroke || C.ink}" stroke-width="${o.sw ?? 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  }
  function line(x1, y1, x2, y2, o = {}) {
    return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${o.color || C.ink}" stroke-width="${o.sw || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linecap="round"/>`;
  }
  function arrow(x1, y1, x2, y2, o = {}) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 13, col = o.color || C.ink;
    const p = s => `${r1(x2 - L * Math.cos(a + s))},${r1(y2 - L * Math.sin(a + s))}`;
    return line(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), { color: col, sw: o.sw || 3 }) +
      `<polygon points="${r1(x2)},${r1(y2)} ${p(0.45)} ${p(-0.45)}" fill="${col}"/>`;
  }

  // n묶음, 묶음마다 k개
  function groups(n, k, ch, o = {}) {
    const size = o.size || 26, cell = size + 6, per = o.perRow || 5;
    const pad = o.plate ? 14 : 8;
    const cols = Math.max(1, Math.min(k, per)), rows = Math.max(1, Math.ceil(k / per));
    const bw = cols * cell + pad * 2, bh = rows * cell + pad * 2, gap = 14, maxW = o.maxW || 640;
    const gpr = Math.max(1, Math.min(n, Math.floor((maxW + gap) / (bw + gap))));
    const lab = o.labels ? 26 : 0;
    const grows = Math.ceil(n / gpr);
    const W = gpr * (bw + gap) - gap, H = grows * (bh + lab + gap) - gap;
    let s = '';
    for (let g = 0; g < n; g++) {
      const gx = (g % gpr) * (bw + gap), gy = Math.floor(g / gpr) * (bh + lab + gap);
      if (o.plate) s += `<ellipse cx="${gx + bw / 2}" cy="${gy + bh / 2}" rx="${bw / 2}" ry="${bh / 2}" fill="#fff" stroke="${C.gray}" stroke-width="4"/>`;
      else s += rect(gx, gy, bw, bh, { rx: 14, fill: o.fill || '#fff9db', stroke: o.stroke || C.orange, dash: '6 4' });
      for (let i = 0; i < k; i++) {
        s += emoji(gx + pad + cell / 2 + (i % per) * cell, gy + pad + cell / 2 + Math.floor(i / per) * cell, ch, size);
      }
      if (o.labels) s += text(gx + bw / 2, gy + bh + 14, o.labels[g] ?? '', { size: 16 });
    }
    return svg(W + 4, H + 4, `<g transform="translate(2,2)">${s}</g>`);
  }

  // 낱개 늘어놓기 (5개마다 살짝 띄워서 세기 쉽게)
  function items(count, ch, o = {}) {
    const size = o.size || 28, cell = size + 6, per = o.perRow || 10;
    const cols = Math.min(count, per), rows = Math.ceil(count / per);
    let s = '';
    for (let i = 0; i < count; i++) {
      const c = i % per;
      s += emoji(cell / 2 + c * cell + (c >= 5 ? 10 : 0), cell / 2 + Math.floor(i / per) * cell, Array.isArray(ch) ? ch[i] : ch, size);
    }
    return svg(cols * cell + (cols > 5 ? 10 : 0), rows * cell, s);
  }

  // 색깔 구슬
  function dots(colors, o = {}) {
    const r = o.r || 14, cell = r * 2 + 8, per = o.perRow || 10;
    const cols = Math.min(colors.length, per), rows = Math.ceil(colors.length / per);
    let s = '';
    colors.forEach((c, i) => {
      const k = i % per;
      s += `<circle cx="${cell / 2 + k * cell + (k >= 5 ? 10 : 0)}" cy="${cell / 2 + Math.floor(i / per) * cell}" r="${r}" fill="${c}" stroke="${C.ink}" stroke-width="1.5"/>`;
    });
    return svg(cols * cell + (cols > 5 ? 10 : 0), rows * cell, s);
  }

  // 수 모형: 일 모형(작은 정육면체)을 5개씩 세로로 쌓기. color는 색 하나 또는 색 배열
  function onesCubes(count, x, y, color, cell = 12, H = cell * 10) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const c = Math.floor(i / 5), r = i % 5;
      s += rect(x + c * (cell + 4), y + H - (r + 1) * (cell + 4) + 4, cell, cell, { fill: Array.isArray(color) ? color[i] : color, sw: 1.5, rx: 2 });
    }
    return { s, w: Math.ceil(count / 5) * (cell + 4) };
  }
  function blocks(num, x, y, color, cell = 12) {
    const H = cell * 10;
    let s = '', cx = x;
    const h = Math.floor(num / 100), t = Math.floor((num % 100) / 10), o = num % 10;
    const white = { color: 'rgba(255,255,255,.75)', sw: 1 };
    for (let i = 0; i < h; i++) {
      s += rect(cx, y, H, H, { fill: color, sw: 1.5 });
      for (let j = 1; j < 10; j++) s += line(cx + j * cell, y, cx + j * cell, y + H, white) + line(cx, y + j * cell, cx + H, y + j * cell, white);
      cx += H + 10;
    }
    for (let i = 0; i < t; i++) {
      s += rect(cx, y, cell, H, { fill: color, sw: 1.5 });
      for (let j = 1; j < 10; j++) s += line(cx, y + j * cell, cx + cell, y + j * cell, white);
      cx += cell + 6;
    }
    if (t) cx += 6;
    const oc = onesCubes(o, cx, y, color, cell, H);
    s += oc.s;
    cx += oc.w;
    return { s, w: cx - x, h: H };
  }
  function blocksPic(rows, o = {}) {
    const cell = o.cell || 12, H = cell * 10, lab = 26;
    let s = '', y = 0, W = 0;
    for (const r of rows) {
      if (r.label != null) s += text(0, y + 11, r.label, { anchor: 'start', size: 18, color: r.color });
      const b = blocks(r.n, 0, y + lab, r.color, cell);
      s += b.s;
      W = Math.max(W, b.w);
      y += lab + H + 14;
    }
    return svg(Math.max(W, 80) + 4, y, `<g transform="translate(2,0)">${s}</g>`);
  }

  // 분수 막대. colors: 칸마다 색(없으면 흰색)
  const fill = (n, k, color) => Array.from({ length: n }, (_, i) => (i < k ? color : null));
  function fracBarInner(n, colors, x, y, w, h, o = {}) {
    const pw = w / n;
    let s = '';
    for (let i = 0; i < n; i++) {
      s += rect(x + i * pw, y, pw, h, { fill: colors[i] || '#fff', sw: 2 });
      if (o.cross && o.cross.includes(i)) {
        const a = { color: C.red, sw: 3 };
        s += line(x + i * pw + 6, y + 6, x + (i + 1) * pw - 6, y + h - 6, a) + line(x + (i + 1) * pw - 6, y + 6, x + i * pw + 6, y + h - 6, a);
      }
    }
    return s;
  }
  function fracBar(n, colors, o = {}) {
    const w = o.w || 420, h = o.h || 50, cap = o.caption ? 30 : 0;
    return svg(w + 4, h + 4 + cap, `<g transform="translate(2,2)">${fracBarInner(n, colors, 0, 0, w, h, o)}${o.caption ? text(w / 2, h + 18, o.caption, { size: 17 }) : ''}</g>`, o.maxW);
  }

  // 원 모양(피자) 분수
  function pieInner(n, colors, cx, cy, r) {
    if (n === 1) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${colors[0] || '#fff'}" stroke="${C.ink}" stroke-width="2"/>`;
    let s = '';
    for (let i = 0; i < n; i++) {
      const a0 = rad(-90 + (360 * i) / n), a1 = rad(-90 + (360 * (i + 1)) / n);
      s += `<path d="M${cx} ${cy} L${r1(cx + r * Math.cos(a0))} ${r1(cy + r * Math.sin(a0))} A${r} ${r} 0 0 1 ${r1(cx + r * Math.cos(a1))} ${r1(cy + r * Math.sin(a1))} Z" fill="${colors[i] || '#fff'}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    return s;
  }
  function pie(n, colors, o = {}) {
    const r = o.r || 80, cap = o.caption ? 32 : 0;
    return svg(2 * r + 8, 2 * r + 8 + cap, pieInner(n, colors, r + 4, r + 4, r) + (o.caption ? text(r + 4, 2 * r + 26, o.caption, { size: 17 }) : ''));
  }

  // 수직선. o.jump: 뛰어 세기 간격, o.count: 몇 번, o.highlight: 강조할 수
  function numberLine(max, o = {}) {
    const W = o.w || 640, pad = 24, x0 = pad, x1 = W - pad, sc = (x1 - x0) / max;
    const y = o.jump ? 80 : 24, H = y + 40;
    const every = o.every || (max <= 20 ? 1 : max <= 60 ? 5 : 10);
    let s = arrow(x0 - 8, y, x1 + 16, y, { sw: 3 });
    for (let i = 0; i <= max; i++) {
      const x = x0 + i * sc, hl = o.highlight && o.highlight.includes(i);
      if (max <= 60 || i % every === 0) s += line(x, y - 6, x, y + 6, { sw: 2 });
      if (i % every === 0 || hl) s += text(x, y + 22, i, { size: hl ? 17 : 14, color: hl ? C.red : C.ink });
    }
    if (o.jump) {
      const col = o.color || C.orange;
      for (let k = 0; k < o.count; k++) {
        const a = x0 + k * o.jump * sc, b = a + o.jump * sc, m = (a + b) / 2;
        s += `<path d="M${r1(a)} ${y} Q${r1(m)} ${y - 64} ${r1(b)} ${y}" fill="none" stroke="${col}" stroke-width="3"/>`;
        s += text(m, y - 44, '+' + o.jump, { size: 14, color: col });
      }
    }
    return svg(W, H, s);
  }

  // 두 줄 시간표(공배수 찾기)
  function doubleLine(a, b, max, o = {}) {
    const W = 640, x0 = 70, x1 = W - 20, sc = (x1 - x0) / max, y1 = 40, y2 = 120;
    let s = '';
    const lcm = MT.lcm(a, b);
    for (let i = lcm; i <= max; i += lcm) s += line(x0 + i * sc, y1 - 20, x0 + i * sc, y2 + 20, { color: C.green, sw: 4, dash: '6 5' });
    for (const [yy, step, col, name] of [[y1, a, C.blue, o.nameA || `${a}씩`], [y2, b, C.orange, o.nameB || `${b}씩`]]) {
      s += text(8, yy, name, { anchor: 'start', size: 15, color: col });
      s += line(x0, yy, x1, yy, { sw: 2 });
      for (let i = 0; i <= max; i++) if (i % step === 0) {
        s += `<circle cx="${r1(x0 + i * sc)}" cy="${yy}" r="7" fill="${col}"/>`;
        s += text(x0 + i * sc, yy + 20, i, { size: 13, color: col });
      }
    }
    return svg(W, 160, s);
  }

  // 모눈 위의 도형. shapes: [{pts:[[x,y]..], fill}], 좌표는 칸 단위(아래로 y 증가)
  function gridShape(cols, rows, shapes, o = {}) {
    const c = o.cell || 30, m = o.margin ?? 40;
    const X = v => m + v * c, Y = v => m + v * c;
    let s = '';
    if (o.grid !== false) {
      for (let i = 0; i <= cols; i++) s += line(X(i), Y(0), X(i), Y(rows), { color: '#dee2e6', sw: 1 });
      for (let j = 0; j <= rows; j++) s += line(X(0), Y(j), X(cols), Y(j), { color: '#dee2e6', sw: 1 });
    }
    for (const sh of shapes) {
      s += `<polygon points="${sh.pts.map(p => `${r1(X(p[0]))},${r1(Y(p[1]))}`).join(' ')}" fill="${sh.fill || C.blue}" fill-opacity="${sh.op ?? 0.55}" stroke="${sh.stroke || C.ink}" stroke-width="2.5" stroke-linejoin="round"${sh.dash ? ' stroke-dasharray="7 5"' : ''}/>`;
    }
    for (const l of o.lines || []) s += line(X(l[0]), Y(l[1]), X(l[2]), Y(l[3]), { dash: '6 4', color: l[4] || C.red, sw: 2.5 });
    for (const t of o.labels || []) s += text(X(t[0]), Y(t[1]), t[2], { size: 17, color: t[3] || C.ink, halo: true });
    return svg(cols * c + 2 * m, rows * c + 2 * m, s, o.maxW);
  }

  // 각: 수학 방향(반시계) 각도 a1에서 a2까지 부채꼴
  function wedge(vx, vy, a1, a2, r, color, o = {}) {
    let d = a2 - a1;
    while (d < 0) d += 360;
    const p = a => [r1(vx + r * Math.cos(rad(a))), r1(vy - r * Math.sin(rad(a)))];
    let s = '';
    if (Math.abs(d - 90) < 0.01 && o.square !== false) {
      const k = r * 0.5, u1 = [Math.cos(rad(a1)), -Math.sin(rad(a1))], u2 = [Math.cos(rad(a2)), -Math.sin(rad(a2))];
      s += `<path d="M${vx + k * u1[0]} ${vy + k * u1[1]} L${vx + k * (u1[0] + u2[0])} ${vy + k * (u1[1] + u2[1])} L${vx + k * u2[0]} ${vy + k * u2[1]}" fill="none" stroke="${color}" stroke-width="3"/>`;
    } else {
      const [x1, y1] = p(a1), [x2, y2] = p(a1 + d);
      s += `<path d="M${r1(vx)} ${r1(vy)} L${x1} ${y1} A${r} ${r} 0 ${d > 180 ? 1 : 0} 0 ${x2} ${y2} Z" fill="${color}" fill-opacity="${o.op ?? 0.45}" stroke="${color}" stroke-width="2"/>`;
    }
    if (o.label != null) {
      const m = a1 + d / 2, L = r + (o.ld || 18);
      s += text(vx + L * Math.cos(rad(m)), vy - L * Math.sin(rad(m)), o.label, { size: o.size || 17, color: o.lc || C.ink, halo: true });
    }
    return s;
  }
  // 꼭짓점 V에서 P, Q 쪽으로 벌어진 (작은 쪽) 각
  function angAt(V, P, Q, r, color, o = {}) {
    const ang = A => (Math.atan2(-(A.y - V.y), A.x - V.x) * 180) / Math.PI;
    let a = ang(P), b = ang(Q), d = (((b - a) % 360) + 360) % 360;
    if (d > 180) { a = b; d = 360 - d; }
    return wedge(V.x, V.y, a, a + d, r, color, o);
  }
  // 각의 크기로 실제 모양의 삼각형/사각형 그리기
  function polyAngles(angs, o = {}) {
    const n = angs.length, h = [0];
    for (let i = 1; i < n; i++) h[i] = h[i - 1] + 180 - angs[i];
    const u = h.map(a => [Math.cos(rad(a)), Math.sin(rad(a))]);
    const solve = (rx, ry, p, q) => {
      const det = u[p][0] * u[q][1] - u[q][0] * u[p][1];
      return [(rx * u[q][1] - u[q][0] * ry) / det, (u[p][0] * ry - rx * u[p][1]) / det];
    };
    let lens = [1, 1, 1, 1];
    if (n === 3) lens = [1, ...solve(-u[0][0], -u[0][1], 1, 2)];
    else {
      for (const k of [1, 0.9, 1.1, 0.8, 1.2, 0.7, 1.3, 0.6, 1.4, 0.5, 1.6]) {
        const [a, b] = solve(-(u[0][0] + k * u[1][0]), -(u[0][1] + k * u[1][1]), 2, 3);
        if (a > 0.35 && b > 0.35 && a < 2.5 && b < 2.5) { lens = [1, k, a, b]; break; }
      }
    }
    const pts = [[0, 0]];
    for (let i = 0; i < n - 1; i++) pts.push([pts[i][0] + lens[i] * u[i][0], pts[i][1] + lens[i] * u[i][1]]);
    const W = o.w || 420, H = o.h || 260, m = 46;
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = Math.min((W - 2 * m) / (maxx - minx || 1), (H - 2 * m) / (maxy - miny || 1));
    const ox = (W - 2 * m - (maxx - minx) * sc) / 2, oy = (H - 2 * m - (maxy - miny) * sc) / 2;
    const P = pts.map(([x, y]) => ({ x: m + ox + (x - minx) * sc, y: H - m - oy - (y - miny) * sc }));
    let s = `<polygon points="${P.map(p => `${r1(p.x)},${r1(p.y)}`).join(' ')}" fill="#e7f5ff" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
    const cols = o.colors || [C.red, C.blue, C.green, C.orange];
    P.forEach((V, i) => {
      s += angAt(V, P[(i + n - 1) % n], P[(i + 1) % n], o.r || 30, cols[i % cols.length], { label: o.labels ? o.labels[i] : null, square: false, ld: 22 });
    });
    return svg(W, H, s);
  }
  // 일직선 위의 두 각
  function lineAngle(x, labels) {
    const W = 440, V = { x: 220, y: 170 };
    let s = line(30, V.y, 410, V.y, { sw: 3 });
    s += wedge(V.x, V.y, 0, x, 42, C.blue, { label: labels[0], ld: 24 });
    s += wedge(V.x, V.y, x, 180, 34, C.orange, { label: labels[1], ld: 24 });
    s += line(V.x, V.y, V.x + 160 * Math.cos(rad(x)), V.y - 160 * Math.sin(rad(x)), { sw: 3 });
    return svg(W, 200, s);
  }

  // 10×10 모눈 (백분율)
  function hundredGrid(k, color = C.green) {
    const c = 22;
    let s = '';
    for (let i = 0; i < 100; i++) s += rect((i % 10) * c, Math.floor(i / 10) * c, c, c, { fill: i < k ? color : '#fff', sw: 1, stroke: '#868e96' });
    return svg(10 * c + 2, 10 * c + 2, `<g transform="translate(1,1)">${s}</g>`, 240);
  }

  // n을 직사각형 배열로 (약수 찾기)
  function arraysPic(n, o = {}) {
    const cell = 13, rr = 5, gap = 26, maxW = 620;
    const pairs = [];
    for (let a = 1; a * a <= n; a++) if (n % a === 0) pairs.push([a, n / a]);
    let x = 0, y = 0, rowH = 0, s = '', W = 0;
    for (const [a, b] of pairs) {
      const w = b * cell, h = a * cell + 26;
      if (x > 0 && x + w > maxW) { x = 0; y += rowH + gap; rowH = 0; }
      for (let r = 0; r < a; r++) for (let c = 0; c < b; c++) s += `<circle cx="${x + c * cell + cell / 2}" cy="${y + r * cell + cell / 2}" r="${rr}" fill="${o.color || C.orange}"/>`;
      s += text(x + w / 2, y + a * cell + 14, `${a} × ${b}`, { size: 15 });
      x += w + gap;
      W = Math.max(W, x - gap);
      rowH = Math.max(rowH, h);
    }
    return svg(W + 4, y + rowH + 4, s);
  }

  return {
    C, rad, svg, text, emoji, rect, line, arrow, groups, items, dots, onesCubes, blocks, blocksPic,
    fill, fracBarInner, fracBar, pieInner, pie, numberLine, doubleLine, gridShape, wedge, angAt,
    polyAngles, lineAngle, hundredGrid, arraysPic,
  };
})();
