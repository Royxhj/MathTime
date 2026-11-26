// 그림 도우미 2: 시계, 자, 그래프, 도형, 입체도형, 쌓기나무, 수직선(소수) 등
Object.assign(MT.D, (() => {
  const D = MT.D, C = D.C, rad = D.rad;
  const r1 = v => Math.round(v * 10) / 10;
  const pts = arr => arr.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ');
  const poly = (arr, o = {}) => `<polygon points="${pts(arr)}" fill="${o.fill || 'none'}" fill-opacity="${o.op ?? 1}" stroke="${o.stroke || C.ink}" stroke-width="${o.sw || 2.5}" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="6 5"' : ''}/>`;
  const niceStep = max => (max <= 10 ? 1 : max <= 20 ? 2 : max <= 50 ? 5 : max <= 100 ? 10 : max <= 200 ? 20 : max <= 500 ? 50 : 100);

  // 시계
  function clock(h, m, o = {}) {
    const R = 90, c = 100;
    let s = `<circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`;
    for (let i = 0; i < 60; i++) {
      const a = rad(i * 6 - 90), inner = i % 5 ? R - 6 : R - 12;
      s += D.line(c + inner * Math.cos(a), c + inner * Math.sin(a), c + (R - 3) * Math.cos(a), c + (R - 3) * Math.sin(a), { sw: i % 5 ? 1 : 2.5 });
    }
    for (let k = 1; k <= 12; k++) {
      const a = rad(k * 30 - 90);
      s += D.text(c + (R - 26) * Math.cos(a), c + (R - 26) * Math.sin(a), k, { size: 17 });
    }
    const ah = rad(((h % 12) + m / 60) * 30 - 90), am = rad(m * 6 - 90);
    s += D.line(c, c, c + 46 * Math.cos(ah), c + 46 * Math.sin(ah), { sw: 8, color: C.ink });
    s += D.line(c, c, c + 72 * Math.cos(am), c + 72 * Math.sin(am), { sw: 4, color: C.red });
    s += `<circle cx="${c}" cy="${c}" r="6" fill="${C.ink}"/>`;
    if (o.minutes) {
      for (let k = 0; k < 12; k++) {
        const a = rad(k * 30 - 90);
        s += D.text(c + (R + 16) * Math.cos(a), c + (R + 16) * Math.sin(a), k * 5, { size: 12, color: C.red });
      }
      return D.svg(240, 240, `<g transform="translate(20,20)">${s}</g>`, o.maxW || 230);
    }
    return D.svg(200, 200, s, o.maxW || 190);
  }

  // 자로 길이 재기. len: 물건 길이(cm, 소수 가능), start: 물건이 시작하는 눈금
  function ruler(N, len, o = {}) {
    const pc = o.pc || 40, x0 = 20, start = o.start || 0, W = N * pc + 40;
    let s = '';
    if (len) {
      s += `<rect x="${x0 + start * pc}" y="18" width="${len * pc}" height="30" rx="8" fill="${o.color || C.yellow}" stroke="${C.ink}" stroke-width="2"/>`;
      if (o.icon) s += D.emoji(x0 + (start + len / 2) * pc, 33, o.icon, 22);
      s += D.line(x0 + start * pc, 48, x0 + start * pc, 66, { dash: '4 3', color: C.red }) + D.line(x0 + (start + len) * pc, 48, x0 + (start + len) * pc, 66, { dash: '4 3', color: C.red });
    }
    s += `<rect x="${x0 - 12}" y="66" width="${N * pc + 24}" height="50" rx="4" fill="#fff3bf" stroke="${C.ink}" stroke-width="2"/>`;
    for (let i = 0; i <= N * 10; i++) {
      const x = x0 + (i * pc) / 10, cm = i % 10 === 0, half = i % 5 === 0;
      if (!cm && !half && !o.mm) continue;
      s += D.line(x, 66, x, 66 + (cm ? 20 : half ? 13 : 8), { sw: cm ? 2 : 1 });
      if (cm) s += D.text(x, 98, i / 10, { size: 14 });
    }
    s += D.text(x0 + N * pc - 6, 108, 'cm', { size: 11, color: C.ink });
    return D.svg(W, 122, s);
  }

  // 막대그래프
  function barGraph(labels, values, o = {}) {
    const n = labels.length, W = o.w || 520, H = 300, L = 54, B = 44, T = 30;
    const step = o.step || niceStep(Math.max(...values));
    const max = o.max || Math.ceil(Math.max(...values) / step) * step;
    const ph = H - B - T, sc = ph / max, bw = Math.min(60, ((W - L - 20) / n) * 0.6);
    let s = '';
    for (let v = 0; v <= max; v += step) {
      const y = H - B - v * sc;
      s += D.line(L, y, W - 10, y, { color: '#dee2e6', sw: 1 }) + D.text(L - 8, y, v, { size: 13, anchor: 'end' });
    }
    labels.forEach((lb, i) => {
      const cx = L + ((W - L - 10) / n) * (i + 0.5), h = values[i] * sc;
      s += `<rect x="${r1(cx - bw / 2)}" y="${r1(H - B - h)}" width="${r1(bw)}" height="${r1(h)}" fill="${(o.colors || [])[i] || o.color || C.blue}" rx="3"/>`;
      s += D.text(cx, H - B + 18, lb, { size: 14 });
      if (o.showValues) s += D.text(cx, H - B - h - 12, values[i], { size: 14, color: C.ink });
    });
    s += D.line(L, T - 10, L, H - B, { sw: 2 }) + D.line(L, H - B, W - 10, H - B, { sw: 2 });
    if (o.unit) s += D.text(L - 6, T - 20, `(${o.unit})`, { size: 13, anchor: 'end' });
    return D.svg(W, H, s);
  }

  // 꺾은선그래프. o.min: 물결선으로 생략하는 아랫부분
  function lineGraph(labels, values, o = {}) {
    const n = labels.length, W = o.w || 520, H = 300, L = 60, B = 44, T = 30;
    const min = o.min || 0, step = o.step || niceStep(Math.max(...values) - min);
    const max = o.max || min + Math.ceil((Math.max(...values) - min) / step) * step;
    const sc = (H - B - T) / (max - min);
    let s = '';
    for (let v = min; v <= max + 1e-9; v += step) {
      const y = H - B - (v - min) * sc;
      s += D.line(L, y, W - 10, y, { color: '#dee2e6', sw: 1 }) + D.text(L - 10, y, MT.round(v, 2), { size: 13, anchor: 'end' });
    }
    const P = values.map((v, i) => [L + ((W - L - 10) / n) * (i + 0.5), H - B - (v - min) * sc]);
    labels.forEach((lb, i) => (s += D.text(P[i][0], H - B + 18, lb, { size: 13 })));
    s += `<polyline points="${pts(P)}" fill="none" stroke="${C.red}" stroke-width="3"/>`;
    P.forEach((p, i) => {
      s += `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="5" fill="${C.red}"/>`;
      if (o.showValues) s += D.text(p[0], p[1] - 14, values[i], { size: 13, halo: true });
    });
    s += D.line(L, T - 10, L, H - B, { sw: 2 }) + D.line(L, H - B, W - 10, H - B, { sw: 2 });
    if (min > 0) s += `<path d="M${L - 8} ${H - B - 6} l6 -5 l6 10 l6 -5" fill="none" stroke="${C.ink}" stroke-width="2"/>`;
    if (o.unit) s += D.text(L - 6, T - 20, `(${o.unit})`, { size: 13, anchor: 'end' });
    return D.svg(W, H, s);
  }

  // 그림그래프 (HTML 표). big: 큰 그림 하나의 값
  function pictureGraph(rows, o = {}) {
    const big = o.big || 10, small = o.small || 1, ic = o.icon || '🍎';
    const cells = v => `<span class="pg-big">${ic.repeat(Math.floor(v / big))}</span><span class="pg-small">${ic.repeat(Math.round((v % big) / small))}</span>`;
    return `<table class="pgraph"><tr><th>${o.head || '이름'}</th><th>${o.headV || '수'}</th></tr>${rows.map(r => `<tr><th>${r[0]}</th><td>${cells(r[1])}</td></tr>`).join('')}</table>
      <div class="legend"><span class="pg-big">${ic}</span> ${big}${o.unit || '개'} &nbsp; <span class="pg-small">${ic}</span> ${small}${o.unit || '개'}</div>`;
  }
  // ○ 그래프 (2학년)
  function oGraph(labels, values, o = {}) {
    const max = o.max || Math.max(...values);
    let h = '<table class="pgraph ograph">';
    for (let r = max; r >= 1; r--) h += `<tr><th>${r}</th>${values.map(v => `<td>${v >= r ? '○' : ''}</td>`).join('')}</tr>`;
    h += `<tr><th></th>${labels.map(l => `<th>${l}</th>`).join('')}</tr></table>`;
    return h;
  }
  // 표
  function table(head, rows) {
    return `<table class="dtable"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map((c, k) => (k === 0 ? `<th>${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</table>`;
  }
  // 자릿값 표
  function place(n, names) {
    const s = String(n), names2 = names.slice(-s.length);
    return `<table class="dtable place"><tr>${names2.map(x => `<th>${x}</th>`).join('')}</tr><tr>${s.split('').map(d => `<td>${d}</td>`).join('')}</tr></table>`;
  }

  // 띠그래프, 원그래프. parts: [[이름, %, 색]]
  const PAL = [C.red, C.blue, C.yellow, C.green, C.purple, C.orange, C.pink, C.teal];
  function bandGraph(parts, o = {}) {
    const W = 560, h = 60;
    let x = 10, s = '';
    for (let k = 0; k <= 10; k++) s += D.line(10 + k * 54, 74, 10 + k * 54, 80, { sw: 1 }) + D.text(10 + k * 54, 92, k * 10, { size: 11 });
    parts.forEach(([nm, p, col], i) => {
      const w = (540 * p) / 100;
      s += `<rect x="${r1(x)}" y="10" width="${r1(w)}" height="${h}" fill="${col || PAL[i]}" stroke="#fff" stroke-width="2"/>`;
      if (w > 40) s += D.text(x + w / 2, 30, nm, { size: 14, halo: true }) + D.text(x + w / 2, 52, o.hidePct && o.hidePct === nm ? '?' : `${p}%`, { size: 14, halo: true });
      x += w;
    });
    return D.svg(W, 100, s);
  }
  function circleGraph(parts, o = {}) {
    const c = 120, R = 100;
    let a = -90, s = '';
    parts.forEach(([nm, p, col], i) => {
      const a1 = a + (360 * p) / 100, A0 = rad(a), A1 = rad(a1), mid = rad((a + a1) / 2);
      s += `<path d="M${c} ${c} L${r1(c + R * Math.cos(A0))} ${r1(c + R * Math.sin(A0))} A${R} ${R} 0 ${p > 50 ? 1 : 0} 1 ${r1(c + R * Math.cos(A1))} ${r1(c + R * Math.sin(A1))} Z" fill="${col || PAL[i]}" stroke="#fff" stroke-width="2"/>`;
      if (p >= 7) s += D.text(c + R * 0.62 * Math.cos(mid), c + R * 0.62 * Math.sin(mid) - 9, nm, { size: 13, halo: true }) +
        D.text(c + R * 0.62 * Math.cos(mid), c + R * 0.62 * Math.sin(mid) + 9, o.hidePct === nm ? '?' : `${p}%`, { size: 13, halo: true });
      a = a1;
    });
    return D.svg(240, 240, s);
  }

  // 정다각형 꼭짓점
  const regPts = (n, R, cx = 0, cy = 0, rot = -90) => Array.from({ length: n }, (_, k) => [cx + R * Math.cos(rad(rot + (360 * k) / n)), cy + R * Math.sin(rad(rot + (360 * k) / n))]);
  // 좌표 그대로 다각형 하나 그리기 (자동 맞춤). o.side: 변 옆 글자, o.vlab: 꼭짓점 글자
  function shape(P, o = {}) {
    const W = o.w || 260, H = o.h || 200, m = o.m ?? 34;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = Math.min((W - 2 * m) / (maxx - minx || 1), (H - 2 * m) / (maxy - miny || 1));
    const ox = (W - (maxx - minx) * sc) / 2, oy = (H - (maxy - miny) * sc) / 2;
    const Q = P.map(([x, y]) => [ox + (x - minx) * sc, oy + (y - miny) * sc]);
    const cx = Q.reduce((a, p) => a + p[0], 0) / Q.length, cy = Q.reduce((a, p) => a + p[1], 0) / Q.length;
    let s = o.open ? `<polyline points="${pts(Q)}" fill="none" stroke="${C.ink}" stroke-width="3"/>` : poly(Q, { fill: o.fill || '#e7f5ff' });
    if (o.side) Q.forEach((p, i) => {
      const q = Q[(i + 1) % Q.length];
      if (!o.side[i]) return;
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = mx - cx, dy = my - cy, L = Math.hypot(dx, dy) || 1;
      s += D.text(mx + (dx / L) * 18, my + (dy / L) * 18, o.side[i], { size: 15, halo: true, color: C.blue });
    });
    if (o.vlab) Q.forEach((p, i) => {
      const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1;
      s += D.text(p[0] + (dx / L) * 16, p[1] + (dy / L) * 16, o.vlab[i], { size: 15, halo: true });
    });
    if (o.dots) Q.forEach(p => (s += `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="5" fill="${C.red}"/>`));
    if (o.diag) for (let i = 0; i < Q.length; i++) for (let j = i + 2; j < Q.length; j++) if (!(i === 0 && j === Q.length - 1)) s += D.line(Q[i][0], Q[i][1], Q[j][0], Q[j][1], { color: C.red, sw: 1.5, dash: '5 4' });
    if (o.extra) s += o.extra(Q);
    return D.svg(W, H, s, o.maxW);
  }

  // 직육면체 겨냥도. w 가로, h 높이, d 깊이
  function cuboid(w, h, d, o = {}) {
    const k = 0.5, ca = Math.cos(rad(35)) * k, sa = Math.sin(rad(35)) * k;
    const sc = Math.min(260 / (w + d * ca), 170 / (h + d * sa)), X = w * sc, Y = h * sc, dx = d * ca * sc, dy = d * sa * sc;
    const m = 40, x0 = m, y0 = m + dy;
    const FBL = [x0, y0 + Y], FBR = [x0 + X, y0 + Y], FTR = [x0 + X, y0], FTL = [x0, y0];
    const sh = p => [p[0] + dx, p[1] - dy];
    const BBL = sh(FBL), BBR = sh(FBR), BTR = sh(FTR), BTL = sh(FTL);
    const col = o.color || C.blue;
    let s = poly([FTL, FTR, BTR, BTL], { fill: col, op: 0.25 }) + poly([FTR, FBR, BBR, BTR], { fill: col, op: 0.4 }) + poly([FBL, FBR, FTR, FTL], { fill: col, op: 0.15 });
    if (!o.noHidden) s += [[BBL, BTL], [BBL, BBR], [BBL, FBL]].map(([a, b]) => D.line(a[0], a[1], b[0], b[1], { dash: '6 5', sw: 2 })).join('');
    if (o.labels) {
      const [lw, lh, ld] = o.labels;
      if (lw) s += D.text((FBL[0] + FBR[0]) / 2, FBL[1] + 18, lw, { size: 15, color: C.red, halo: true });
      if (lh) s += D.text(FBL[0] - 8, (FBL[1] + FTL[1]) / 2, lh, { size: 15, color: C.red, anchor: 'end', halo: true });
      if (ld) s += D.text((FBR[0] + BBR[0]) / 2 + 10, (FBR[1] + BBR[1]) / 2 + 10, ld, { size: 15, color: C.red, anchor: 'start', halo: true });
    }
    return D.svg(x0 + X + dx + m + 30, y0 + Y + m, s);
  }

  // 각기둥(prism) / 각뿔(pyramid) 겨냥도
  function solid(n, kind, o = {}) {
    const cx = 130, R = 90, fl = 0.32, base = kind === 'pyramid' ? 200 : 190, Hh = 140;
    const th = k => rad(90 + 180 / n + 17 + (360 * k) / n);
    const B = Array.from({ length: n }, (_, k) => [cx + R * Math.cos(th(k)), base + R * fl * Math.sin(th(k))]);
    const xs = B.map(p => p[0]), minx = Math.min(...xs), maxx = Math.max(...xs);
    const back = k => Math.sin(th(k)) < -1e-6 && Math.abs(B[k][0] - minx) > 1 && Math.abs(B[k][0] - maxx) > 1;
    const col = o.color || C.green;
    let s = '';
    const dashed = (a, b) => D.line(a[0], a[1], b[0], b[1], { dash: '6 5', sw: 2 });
    const solidL = (a, b) => D.line(a[0], a[1], b[0], b[1], { sw: 2.5 });
    const midBack = (i, j) => (B[i][1] + B[j][1]) / 2 < base - 1e-6;
    if (kind === 'prism') {
      const T = B.map(p => [p[0], p[1] - Hh]);
      s += poly(T, { fill: col, op: 0.25 });
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n;
        s += midBack(k, j) ? dashed(B[k], B[j]) : solidL(B[k], B[j]);
        s += back(k) ? dashed(B[k], T[k]) : solidL(B[k], T[k]);
      }
    } else {
      const A = [cx, base - Hh - 30];
      for (let k = 0; k < n; k++) {
        const j = (k + 1) % n;
        s += midBack(k, j) ? dashed(B[k], B[j]) : solidL(B[k], B[j]);
        s += back(k) ? dashed(B[k], A) : solidL(B[k], A);
      }
      s += `<circle cx="${A[0]}" cy="${A[1]}" r="4" fill="${C.red}"/>`;
    }
    return D.svg(260, 240, s, o.maxW || 230);
  }

  // 원기둥, 원뿔, 구
  function round3(kind, o = {}) {
    const cx = 110, rx = 80, ry = 22, top = 40, bot = 190, col = o.color || C.orange;
    const half = (y, front, X = rx) => `<path d="M${cx - X} ${y} A${X} ${ry} 0 0 ${front ? 0 : 1} ${cx + X} ${y}" fill="none" stroke="${C.ink}" stroke-width="2.5"${front ? '' : ' stroke-dasharray="6 5"'}/>`;
    let s = '';
    if (kind === 'cylinder') {
      s += `<path d="M${cx - rx} ${top} L${cx - rx} ${bot} A${rx} ${ry} 0 0 0 ${cx + rx} ${bot} L${cx + rx} ${top}" fill="${col}" fill-opacity=".2" stroke="${C.ink}" stroke-width="2.5"/>`;
      s += `<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="${col}" fill-opacity=".35" stroke="${C.ink}" stroke-width="2.5"/>` + half(bot, false);
    } else if (kind === 'cone') {
      s += `<path d="M${cx} ${top - 10} L${cx - rx} ${bot} A${rx} ${ry} 0 0 0 ${cx + rx} ${bot} Z" fill="${col}" fill-opacity=".25" stroke="${C.ink}" stroke-width="2.5"/>` + half(bot, false);
      s += `<circle cx="${cx}" cy="${top - 10}" r="4" fill="${C.red}"/>`;
    } else {
      s += `<circle cx="${cx}" cy="115" r="${rx + 5}" fill="${col}" fill-opacity=".25" stroke="${C.ink}" stroke-width="2.5"/>` + half(115, true, rx + 5) + half(115, false, rx + 5);
      s += `<circle cx="${cx}" cy="115" r="4" fill="${C.red}"/>`;
    }
    if (o.extra) s += o.extra;
    return D.svg(220, 230, s, o.maxW || 200);
  }

  // 쌓기나무. hs[r][c] = 그 칸에 쌓은 개수 (r: 뒤→앞)
  function cubes(hs, o = {}) {
    const a = o.a || 30, c30 = Math.cos(rad(30));
    const P = (x, y, z) => [(x - y) * a * c30, (x + y) * a * 0.5 - z * a];
    const faces = [];
    const R = hs.length, Cn = hs[0].length;
    const list = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) for (let z = 0; z < hs[r][c]; z++) list.push([c, r, z]);
    list.sort((p, q) => p[0] + p[1] - (q[0] + q[1]) || p[2] - q[2]);
    const all = [];
    for (const [c, r, z] of list) {
      const top = [P(c, r, z + 1), P(c + 1, r, z + 1), P(c + 1, r + 1, z + 1), P(c, r + 1, z + 1)];
      const right = [P(c + 1, r, z), P(c + 1, r + 1, z), P(c + 1, r + 1, z + 1), P(c + 1, r, z + 1)];
      const left = [P(c, r + 1, z), P(c + 1, r + 1, z), P(c + 1, r + 1, z + 1), P(c, r + 1, z + 1)];
      faces.push([top, '#ffe8cc'], [left, '#ffa94d'], [right, '#e8590c']);
      all.push(...top, ...right, ...left);
    }
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const minx = Math.min(...xs), miny = Math.min(...ys), W = Math.max(...xs) - minx + 20, H = Math.max(...ys) - miny + 20;
    const s = faces.map(([f, col]) => poly(f.map(p => [p[0] - minx + 10, p[1] - miny + 10]), { fill: col, sw: 1.5 })).join('');
    return D.svg(W, H, s, o.maxW);
  }
  // 위/앞/옆에서 본 모양 (칸 높이 배열 → 사각형 쌓기)
  function viewShape(cols, o = {}) {
    const a = o.a || 24, Hm = Math.max(...cols, 1);
    let s = '';
    cols.forEach((h, i) => { for (let k = 0; k < h; k++) s += D.rect(4 + i * a, 4 + (Hm - 1 - k) * a, a, a, { fill: o.color || '#ffd8a8', sw: 1.5 }); });
    return D.svg(cols.length * a + 8, Hm * a + 8, s, o.maxW);
  }
  function topShape(hs, o = {}) {
    const a = o.a || 24;
    let s = '';
    hs.forEach((row, r) => row.forEach((h, c) => { if (h) s += D.rect(4 + c * a, 4 + r * a, a, a, { fill: o.color || '#a5d8ff', sw: 1.5 }); if (h && o.nums) s += D.text(4 + c * a + a / 2, 4 + r * a + a / 2, h, { size: 13 }); }));
    return D.svg(hs[0].length * a + 8, hs.length * a + 8, s, o.maxW);
  }

  // 비커 (들이)
  function beaker(v, max, o = {}) {
    const x = 60, y = 20, w = 110, h = 220, lv = (h * v) / max;
    let s = `<rect x="${x}" y="${y + h - lv}" width="${w}" height="${lv}" fill="#74c0fc" fill-opacity=".7"/>`;
    s += `<path d="M${x} ${y} L${x} ${y + h} L${x + w} ${y + h} L${x + w} ${y}" fill="none" stroke="${C.ink}" stroke-width="3"/>`;
    const step = o.step || max / 10;
    for (let t = 0; t <= max + 1e-9; t += step) {
      const yy = y + h - (h * t) / max, big = Math.abs(t / (step * 5) - Math.round(t / (step * 5))) < 1e-9;
      s += D.line(x, yy, x + (big ? 22 : 12), yy, { sw: big ? 2 : 1 });
      if (big || o.allLabels) s += D.text(x - 6, yy, MT.fmt(t), { size: 12, anchor: 'end' });
    }
    s += D.text(x + w / 2, y + h + 18, o.unit || 'mL', { size: 14 });
    return D.svg(200, 270, s, 190);
  }

  // 수직선 (소수/범위). o.points: [[값, 글자, 색]], o.range: {a, b, aIn, bIn}
  function line2(min, max, step, o = {}) {
    const W = o.w || 600, x0 = 30, x1 = W - 30, n = Math.round((max - min) / step), sc = (x1 - x0) / (max - min), y = o.range ? 60 : 50;
    const X = v => x0 + (v - min) * sc;
    let s = D.arrow(x0 - 10, y, x1 + 18, y, { sw: 2.5 });
    const every = o.every || 1;
    for (let k = 0; k <= n; k++) {
      const v = MT.round(min + k * step, 4), big = k % every === 0;
      s += D.line(X(v), y - (big ? 8 : 5), X(v), y + (big ? 8 : 5), { sw: big ? 2 : 1 });
      if (big) s += D.text(X(v), y + 22, v, { size: 13 });
    }
    if (o.range) {
      const { a, b, aIn, bIn } = o.range, col = C.red;
      const xa = a == null ? x0 - 10 : X(a), xb = b == null ? x1 + 14 : X(b);
      s += D.line(xa, y - 20, xb, y - 20, { color: col, sw: 5 });
      if (a != null) s += `<circle cx="${r1(xa)}" cy="${y - 20}" r="7" fill="${aIn ? col : '#fff'}" stroke="${col}" stroke-width="3"/>`;
      if (b != null) s += `<circle cx="${r1(xb)}" cy="${y - 20}" r="7" fill="${bIn ? col : '#fff'}" stroke="${col}" stroke-width="3"/>`;
    }
    for (const [v, lb, col] of o.points || []) {
      s += `<circle cx="${r1(X(v))}" cy="${y}" r="7" fill="${col || C.red}"/>`;
      if (lb) s += D.text(X(v), y - 22, lb, { size: 15, color: col || C.red, halo: true });
    }
    return D.svg(W, y + 36, s);
  }

  // 모눈 위의 칸 모양 (평면도형의 이동, 대칭)
  function cells(list, o = {}) {
    const n = o.n || 4, a = o.a || 28;
    let s = '';
    for (let i = 0; i <= n; i++) s += D.line(4, 4 + i * a, 4 + n * a, 4 + i * a, { color: '#dee2e6', sw: 1 }) + D.line(4 + i * a, 4, 4 + i * a, 4 + n * a, { color: '#dee2e6', sw: 1 });
    for (const [c, r, col] of list) s += D.rect(4 + c * a, 4 + r * a, a, a, { fill: col || o.color || C.blue, sw: 1.5 });
    if (o.axis === 'v') s += D.line(4 + (n * a) / 2, 0, 4 + (n * a) / 2, 8 + n * a, { color: C.red, sw: 3, dash: '7 5' });
    if (o.axis === 'h') s += D.line(0, 4 + (n * a) / 2, 8 + n * a, 4 + (n * a) / 2, { color: C.red, sw: 3, dash: '7 5' });
    return D.svg(n * a + 8, n * a + 8, s, o.maxW);
  }

  // 무게: 저울 위의 물건과 바늘(눈금판)
  function scaleDial(v, max, o = {}) {
    const c = 110, R = 90;
    let s = `<circle cx="${c}" cy="${c}" r="${R}" fill="#fff" stroke="${C.ink}" stroke-width="4"/>`;
    const steps = o.steps || 10;
    for (let k = 0; k < steps * 5; k++) {
      const a = rad((360 * k) / (steps * 5) - 90), big = k % 5 === 0;
      s += D.line(c + (R - (big ? 14 : 7)) * Math.cos(a), c + (R - (big ? 14 : 7)) * Math.sin(a), c + (R - 2) * Math.cos(a), c + (R - 2) * Math.sin(a), { sw: big ? 2.5 : 1 });
      if (big) s += D.text(c + (R - 30) * Math.cos(a), c + (R - 30) * Math.sin(a), MT.fmt((max * k) / (steps * 5)), { size: 12 });
    }
    const a = rad((360 * v) / max - 90);
    s += D.line(c, c, c + (R - 12) * Math.cos(a), c + (R - 12) * Math.sin(a), { color: C.red, sw: 4 }) + `<circle cx="${c}" cy="${c}" r="6" fill="${C.red}"/>`;
    s += D.text(c, c + 36, o.unit || 'g', { size: 14 });
    return D.svg(220, 220, s, 210);
  }

  return { regPts, shape, clock, ruler, barGraph, lineGraph, pictureGraph, oGraph, table, place, bandGraph, circleGraph, cuboid, solid, round3, cubes, viewShape, topShape, beaker, line2, cells, scaleDial, PAL, poly };
})());
