// 학원 심화 문제의 그림.
// 문제를 만드는 코드는 그대로 두고, 문제 글을 읽어서 그린다. 그래서 그림과 문제의 숫자가 어긋나지 않고 답이 그림에 적히지 않는다.
// 단원: [[문제 글에 들어 있는 말, (문제 글, 풀이 그림인지) => 그림, 풀이 그림도 넣을지]]
(() => {
  const X = MT.picx;
  if (!X) return;
  const { D, C, rad, INK, SKY, SUN, LEAF, ROSE, LILAC, RED, BLUE, GRAY, fig, L, dash, P, Re, Ci, El, Pa, dot, T, many, span, spanV, ang, reg, grid, cap, tree, tapes, boxFig, blocks, tank, cyl, plain, ok } = X;
  const n = (t, re, k = 1) => { const m = t.match(re); return m ? +m[k].replace(/,/g, '') : NaN; };
  const tri = (x, y, s, up = true, fill = SUN) => P(up ? [[x, y + s * 0.87], [x + s / 2, y], [x + s, y + s * 0.87]] : [[x, y], [x + s, y], [x + s / 2, y + s * 0.87]], fill, { sw: 2.5 });
  // 막대 (성냥개비)
  const stick = (x1, y1, x2, y2, col = '#e8590c') => L(x1, y1, x2, y2, { color: col, sw: 5 }) + Ci(x2, y2, 3.5, RED, { sw: 0 });
  const arc = (x1, y1, x2, y2, h, col = BLUE) => Pa(`M${x1} ${y1}Q${(x1 + x2) / 2} ${y1 - h} ${x2} ${y2}`, 'none', { stroke: col, sw: 2.5, dash: '5 4' });

  const PICS = {
    'g2-shape': [
      [/한 꼭짓점에서 마주 보는 변까지 선분을 \d+개/, t => { const k = n(t, /선분을 (\d+)개/), m = n(t, /나란한 선분을 (\d+)개/) || 0, W = 240, H = 160, A = [W / 2, 0];
        const cut = j => [W / 2 - (W / 2) * j, H * j];
        return fig(-10, -10, W + 20, H + 34, P([A, [0, H], [W, H]], SUN) + many(k, i => L(A[0], A[1], (W * (i + 1)) / (k + 1), H, { sw: 2.5, color: BLUE })) + many(m, i => { const j = (i + 1) / (m + 1), [x, y] = cut(j); return L(x, y, W - x, y, { sw: 2.5, color: RED }); }) + cap(W / 2, H + 18, `선분 ${k}개${m ? `, 밑변과 나란한 선분 ${m}개` : ''}`)); }],
      [/삼각형을 한 줄로 이어 붙여 만들어요/, (t, sol) => { const s = 56; return fig(-8, -8, 4 * s * 0.5 + s + 16, s * 0.87 + (sol ? 40 : 18), many(5, k => tri(k * s * 0.5, 0, s, k % 2 === 0, k % 2 ? '#fff' : SUN)) + (sol ? T((5 * s * 0.5 + s) / 2 - 10, s * 0.87 + 22, '처음 3개, 그다음부터 2개씩', RED, 13) : '')); }, true],
    ],
    'g2-cm': [
      [/길이가 \d+cm인 색 테이프 \d+장을 똑같은 길이만큼씩 겹치게/, (t, sol) => tapes(Math.min(n(t, /테이프 (\d+)장/), 5), `${n(t, /길이가 (\d+)cm/)}cm`, '겹친 부분 ?', sol), true],
      [/색 테이프 여러 장을 \d+cm씩 겹치게/, (t, sol) => tapes(3, `${n(t, /길이가 (\d+)cm/)}cm`, `${n(t, /(\d+)cm씩 겹치게/)}cm 겹침`, sol), true],
      [/길이가 \d+cm, \d+cm, \d+cm인 막대가 하나씩/, t => { const v = t.match(/길이가 (\d+)cm, (\d+)cm, (\d+)cm/).slice(1).map(Number), k = 200 / Math.max(...v); return fig(-50, -8, 290, 116, v.map((x, i) => Re(0, i * 36, x * k, 20, ['#ffc9c9', '#a5d8ff', '#b2f2bb'][i]) + T(-26, i * 36 + 10, `${x}cm`, BLUE, 14)).join('')); }],
    ],
    'g2-meter': [
      [/우물 바닥에 달팽이가/, (t, sol) => { const up = n(t, /낮에 (\d+)cm/), dn = n(t, /밤에 (\d+)cm/); return fig(-90, -16, 270, 200, Re(0, 0, 80, 170, '#e9ecef') + Re(8, 0, 64, 166, '#fff', { sw: 0 }) + L(-40, 0, 0, 0, { color: '#2f9e44', sw: 4 }) + L(80, 0, 120, 0, { color: '#2f9e44', sw: 4 }) + D.emoji(40, 150, '🐌', 24) + D.arrow(30, 136, 30, 80, { color: RED }) + D.arrow(52, 80, 52, 104, { color: BLUE }) + T(-30, 108, `낮 ${up}cm`, RED, 13) + T(140, 92, `밤 ${dn}cm`, BLUE, 13) + (sol ? cap(40, 192, '마지막 날은 미끄러지지 않아요') : '')); }, true],
    ],
    'g2-pattern': [
      [/달력에서 가운데 날짜와 그 위, 아래, 왼쪽, 오른쪽/, () => { const s = 52, cell = (c, r, txt, f) => Re(c * s, r * s, s, s, f, { sw: 2 }) + T(c * s + s / 2, r * s + s / 2, txt, INK, 15);
        return fig(-6, -6, 3 * s + 12, 3 * s + 12, cell(1, 0, '□−7', SKY) + cell(0, 1, '□−1', SKY) + cell(1, 1, '□', SUN) + cell(2, 1, '□+1', SKY) + cell(1, 2, '□+7', SKY)); }],
    ],
    'g3-plane': [
      [/가로로 \d+칸, 세로로 \d+칸인 모눈종이/, t => { const a = n(t, /가로로 (\d+)칸/), b = n(t, /세로로 (\d+)칸/), s = Math.min(40, 260 / a, 200 / b); return fig(-6, -6, a * s + 12, b * s + 12, grid(a, b, s, '#fff')); }],
      [/정사각형 \d+개를 겹치지 않게 나란히 붙여/, t => { const k = n(t, /정사각형 (\d+)개/), s = Math.min(44, 280 / k); return fig(-8, -8, k * s + 16, s + 40, many(k, i => Re(i * s, 0, s, s, i % 2 ? SKY : SUN, { sw: 2.5 })) + span(0, k * s, s + 10, '가로')); }],
      [/가장 큰 정사각형을 잘라 내고/, t => { const a = n(t, /가로 (\d+)cm/), b = n(t, /세로 (\d+)cm/), k = Math.min(260 / a, 170 / b); return fig(-8, -8, a * k + 70, b * k + 40, Re(0, 0, a * k, b * k, SUN) + Re(0, 0, b * k, b * k, 'none', { dash: '6 5', stroke: RED }) + span(0, a * k, b * k + 8, `${a}cm`) + T(a * k + 34, (b * k) / 2, `${b}cm`, BLUE)); }],
    ],
    'g3-div': [
      [/길의 한쪽에 처음부터 끝까지 \d+m 간격으로 나무/, (t, sol) => { const len = n(t, /길이가 (\d+)m/), g = n(t, /(\d+)m 간격/); return fig(-14, -46, 300, 96, L(0, 0, 270, 0, { color: '#ced4da', sw: 8 }) + [0, 54, 108, 216, 270].map(x => tree(x, -2)).join('') + T(162, -18, '…', INK, 22) + T(27, 18, `${g}m`, RED, 13) + span(0, 270, 30, `${len}m`) + (sol ? '' : '')); }],
    ],
    'g3-mul1': [
      [/원 모양 호수 둘레에 \d+m 간격으로/, t => fig(-122, -136, 244, 266, Ci(0, 0, 70, '#a5d8ff') + many(10, k => { const a = rad(k * 36 - 90); return tree(92 * Math.cos(a), 92 * Math.sin(a) + 12); }) + T(0, 0, '호수', BLUE, 15) + cap(0, 116, `${n(t, /(\d+)m 간격/)}m 간격`))],
    ],
    'g3-lentime': [
      [/이 기차가 1분에 \d+m씩 가는 빠르기로 터널을/, (t, sol) => { const a = n(t, /길이는 (\d+)m/); return fig(-10, -40, 330, sol ? 132 : 106, Pa('M60 26V-20H250V26', '#e9ecef') + Re(0, 4, 60, 22, '#ffa94d', { rx: 6 }) + T(30, -10, `${a}m`, RED, 13) + span(60, 250, 40, '터널 ?') + (sol ? span(60, 310, 64, '간 거리 = 터널 + 기차', RED) + Re(250, 4, 60, 22, '#ffa94d', { rx: 6, dash: '4 3' }) : '')); }, true],
    ],
    'g3-circle': [
      [/원 \d+개를 한 줄로 그렸어요. 각 원은 바로 옆 원의 중심을 지나도록/, (t, sol) => { const r = n(t, /반지름이 (\d+)cm/), k = n(t, /원 (\d+)개/), d = Math.min(k, 5), R = Math.min(40, 300 / (d + 1)), W = R * (d + 1);
        return fig(-10, -R - 10, W + 20, 2 * R + 40, many(d, i => Ci(R + i * R, 0, R, 'none', { sw: 2.5 }) + dot(R + i * R, 0)) + L(R, 0, 2 * R, 0, { color: RED }) + T(R * 1.5, -12, `${r}cm`, RED, 13) + (/둘러싸는 직사각형/.test(t) ? Re(0, -R, W, 2 * R, 'none', { dash: '6 5', stroke: BLUE, sw: 2 }) : '') + (k > d ? T(W / 2, R + 18, `… 모두 ${k}개`, GRAY, 13) : '')); }],
      [/작은 원 \d+개가 큰 원의 한 지름 위에/, t => { const k = n(t, /작은 원 (\d+)개/), r = n(t, /반지름이 (\d+)cm/), s = 100 / k; return fig(-110, -110, 220, 220, Ci(0, 0, 100, '#fff') + dash(-100, 0, 100, 0) + many(k, i => Ci(-100 + s + 2 * s * i, 0, s, SKY, { sw: 2 })) + T(-100 + s, -s - 10, `${r}cm`, RED, 13)); }],
      [/직사각형 모양 종이에 반지름이 \d+cm인 원을 겹치지 않게/, t => { const a = n(t, /가로 (\d+)cm/), b = n(t, /세로 (\d+)cm/), r = n(t, /반지름이 (\d+)cm/), k = Math.min(260 / a, 170 / b), R = r * k;
        return fig(-10, -10, a * k + 70, b * k + 44, Re(0, 0, a * k, b * k, '#fff') + many(2, i => Ci(R + 2 * R * i, R, R, SKY, { sw: 2 })) + Ci(R, 3 * R, R, SKY, { sw: 2 }) + T(5 * R, R, '…', INK, 20) + span(0, a * k, b * k + 10, `${a}cm`) + T(a * k + 34, (b * k) / 2, `${b}cm`, BLUE)); }],
    ],
    'g4-angle': [
      [/시계가 \d+시 \d+분을 가리키고/, t => MT.D.clock(n(t, /(\d+)시/), n(t, /(\d+)분/))],
      [/반직선 \d+개를 그어 180°를 크기가 같은 각/, t => { const k = n(t, /반직선 (\d+)개/), a = 180 / (k + 1); return fig(-130, -130, 260, 150, L(-120, 0, 120, 0) + many(k, i => L(0, 0, 115 * Math.cos(rad(a * (i + 1))), -115 * Math.sin(rad(a * (i + 1))), { color: BLUE })) + dot(0, 0) + ang([0, 0], 0, a, 30, '', RED)); }],
    ],
    'g4-tri': [
      [/정삼각형 \d+개를 이웃한 삼각형과 한 변씩 맞닿도록/, t => { const k = n(t, /정삼각형 (\d+)개/), s = Math.min(60, 300 / ((k + 1) / 2)); return fig(-8, -8, ((k + 1) / 2) * s + 16, s * 0.87 + 16, many(k, i => tri((i * s) / 2, 0, s, i % 2 === 0, i % 2 ? SKY : SUN))); }],
      [/한 변이 \d+칸인 큰 정삼각형을 빈틈없이/, t => { const k = n(t, /한 변이 (\d+)칸/), s = Math.min(48, 260 / k), h = s * 0.87;
        return fig(-(k * s) / 2 - 8, -8, k * s + 16, k * h + 16, many(k, j => many(j + 1, i => tri(-(j + 1) * s / 2 + i * s, j * h, s, true, SUN)))); }],
    ],
    'g4-quad': [
      [/서로 평행한 직선 \d+개와, 이 직선들과 만나는 또 다른 서로 평행한 직선 \d+개/, t => { const m = n(t, /평행한 직선 (\d+)개와/), k = n(t, /또 다른 서로 평행한 직선 (\d+)개/);
        return fig(-10, -10, 300, 200, many(m, i => L(0, 20 + i * (150 / Math.max(m - 1, 1)), 280, 20 + i * (150 / Math.max(m - 1, 1)), { color: BLUE, sw: 2.5 })) + many(k, i => L(30 + i * (200 / Math.max(k - 1, 1)), 0, 70 + i * (200 / Math.max(k - 1, 1)) - 20, 180, { color: RED, sw: 2.5 }))); }],
    ],
    'g4-pattern': [
      [/바둑돌을 가로, 세로 \d+개씩 정사각형 모양으로 빈틈없이/, t => { const k = n(t, /세로 (\d+)개씩/), s = Math.min(22, 240 / k); return fig(-4, -4, k * s + 8, k * s + 8, many(k, j => many(k, i => { const layer = Math.min(i, j, k - 1 - i, k - 1 - j); return Ci(i * s + s / 2, j * s + s / 2, s * 0.42, layer % 2 ? INK : '#fff', { sw: 1.5 }); }))); }],
    ],
    'g4-line': [
      [/수도를 틀었더니 물의 높이가 1분에 \d+cm씩 올라갔어요/, t => fig(-84, -40, 290, 200, tank(0, 110, 140, 50) + D.arrow(30, -30, 30, 40, { color: BLUE }) + T(-30, -18, `1분에 ${n(t, /1분에 (\d+)cm씩 올라/)}cm ↑`, BLUE, 12) + D.arrow(80, 140, 80, 156, { color: RED }) + T(140, 150, `1분에 ${n(t, /1분에 (\d+)cm씩 낮아/)}cm ↓`, RED, 12) + T(55, 116, `${n(t, /물이 (\d+)cm 높이/)}cm`, INK, 13))],
    ],
    'g5-corr': [
      [/성냥개비로 작은 정삼각형을 붙여 큰 정삼각형을/, () => { const s = 34, h = s * 0.87, big = (x0, k) => many(k, j => many(j + 1, i => { const x = x0 - (j + 1) * s / 2 + i * s, y = j * h; return stick(x, y + h, x + s / 2, y) + stick(x + s / 2, y, x + s, y + h) + stick(x, y + h, x + s, y + h); }));
        return fig(-10, -8, 320, 3 * h + 34, big(30, 1) + big(110, 2) + big(240, 3) + T(30, 3 * h + 18, '1칸', GRAY, 13) + T(110, 3 * h + 18, '2칸', GRAY, 13) + T(240, 3 * h + 18, '3칸', GRAY, 13)); }],
      [/성냥개비로 정사각형을 한 줄로 이어 만들어요/, () => { const s = 50; return fig(-8, -8, 3 * s + 16, s + 16, many(3, i => stick(i * s, 0, i * s + s, 0) + stick(i * s, s, i * s + s, s) + stick(i * s, 0, i * s, s)) + stick(3 * s, 0, 3 * s, s)); }],
      [/탁자 1개에는 \d+명이 앉을 수 있어요/, () => { const w = 60; return fig(-14, -26, 3 * w + 28, 92, many(3, i => Re(i * w, 0, w, 40, '#ffd8a8', { sw: 2.5 }) + Ci(i * w + 18, -14, 9, SKY, { sw: 2 }) + Ci(i * w + 42, -14, 9, SKY, { sw: 2 }) + Ci(i * w + 18, 54, 9, SKY, { sw: 2 }) + Ci(i * w + 42, 54, 9, SKY, { sw: 2 })) + Ci(-8, 20, 9, ROSE, { sw: 2 }) + Ci(3 * w + 8, 20, 9, ROSE, { sw: 2 })); }],
      [/수도로 1분에 \d+L씩 물을 넣는데, 물통 아래 구멍으로/, t => fig(-70, -40, 270, 200, tank(0, 110, 140, 40) + D.arrow(30, -30, 30, 40, { color: BLUE }) + T(-24, -18, `+${n(t, /1분에 (\d+)L씩 물을 넣/)}L`, BLUE, 14) + D.arrow(55, 140, 55, 158, { color: RED }) + T(110, 152, `−${n(t, /구멍으로 1분에 (\d+)L/)}L`, RED, 14) + cap(55, 70, '1분마다'))],
    ],
    'g5-divisor': [
      [/직사각형 모양 땅의 둘레에 같은 간격으로 나무를/, t => { const a = n(t, /가로 (\d+)m/), b = n(t, /세로 (\d+)m/), k = Math.min(240 / a, 140 / b); return fig(-30, -40, a * k + 90, b * k + 86, Re(0, 0, a * k, b * k, LEAF) + tree(0, 0) + tree(a * k, 0) + tree(0, b * k) + tree(a * k, b * k) + span(0, a * k, b * k + 14, `${a}m`) + T(a * k + 40, (b * k) / 2, `${b}m`, BLUE)); }],
    ],
    'g5-area': [
      [/사다리꼴에 대각선 하나를 그어/, t => { const a = n(t, /윗변이 (\d+)cm/), b = n(t, /아랫변이 (\d+)cm/), h = n(t, /높이가 (\d+)cm/), k = 240 / b, A = [20, 0], B = [20 + a * k, 0], Cc = [b * k, h * k > 150 ? 150 : h * k], Dd = [0, Cc[1]];
        return fig(-40, -30, b * k + 80, Cc[1] + 66, P([A, Dd, Cc], SUN) + P([A, B, Cc], SKY) + L(A[0], A[1], Cc[0], Cc[1], { color: RED }) + T((A[0] + B[0]) / 2, -14, `${a}cm`, BLUE, 14) + T(b * k / 2, Cc[1] + 18, `${b}cm`, BLUE, 14) + dash(20, 0, 20, Cc[1]) + T(-22, Cc[1] / 2, `${h}cm`, BLUE, 13)); }],
    ],
    'g5-congsym': [
      [/점대칭도형인 육각형이 있어요/, t => { const p = reg(6, 80, 0, 0, 0); return fig(-130, -100, 260, 200, P(p, SUN) + dot(0, 0, RED) + X.mid(p[0], p[1], `${n(t, /변의 길이는 (\d+)cm와/)}cm`, -24, BLUE) + X.mid(p[1], p[2], `${n(t, /cm와 (\d+)cm예요/)}cm`, -20, BLUE) + X.mid(p[3], p[4], '?', -20, RED)); }],
      [/두 직사각형의 가운데가 겹치도록 십자 모양으로/, t => { const a = n(t, /가로 (\d+)cm/), b = n(t, /세로 (\d+)cm/), k = 220 / a, w = a * k, h = Math.max(24, b * k);
        return fig(-w / 2 - 10, -w / 2 - 10, w + 60, w + 30, Re(-w / 2, -h / 2, w, h, '#ffc9c9', { op: 0.7 }) + Re(-h / 2, -w / 2, h, w, '#a5d8ff', { op: 0.7 }) + T(w / 4 + 10, -h / 2 - 12, `${a}cm`, BLUE, 13) + T(w / 2 + 24, 0, `${b}cm`, BLUE, 13)); }],
    ],
    'g5-fracadd2': [
      [/가 수도만 틀면 \d+분, 나 수도만 틀면 \d+분/, t => fig(-30, -50, 240, 190, tank(30, 120, 120, 30) + D.emoji(40, -26, '🚰', 26) + D.emoji(140, -26, '🚰', 26) + T(10, -6, `가 ${n(t, /가 수도만 틀면 (\d+)분/)}분`, BLUE, 12) + T(176, -6, `나 ${n(t, /나 수도만 틀면 (\d+)분/)}분`, RED, 12) + cap(90, 134, '가득 채우는 데 걸리는 시간'))],
    ],
    'g5-fracmul': [
      [/이 공을 \d+cm 높이에서 떨어뜨렸어요. 공이 두 번째로/, t => { const H = n(t, /공을 (\d+)cm/); return fig(-40, -10, 330, 180, L(0, 160, 290, 160, { sw: 4 }) + dash(10, 0, 10, 160) + Pa('M10 0V160Q70 40 130 160Q170 90 210 160Q240 130 270 160', 'none', { stroke: RED, sw: 2.5 }) + Ci(10, 0, 8, '#ffa94d', { sw: 2 }) + T(-20, 80, `${H}cm`, BLUE, 13) + T(70, 84, '?', RED) + T(170, 112, '?', RED)); }],
    ],
    'g5-cuboid': [
      [/리본으로 가로 방향과 세로 방향으로 한 바퀴씩/, t => boxFig(n(t, /가로 (\d+)cm/), n(t, /세로 (\d+)cm/), n(t, /높이 (\d+)cm/), { labels: [`${n(t, /가로 (\d+)cm/)}cm`, `${n(t, /세로 (\d+)cm/)}cm`, `${n(t, /높이 (\d+)cm/)}cm`], extra: x => L(x.w / 2, 0, x.w / 2, x.h, { color: RED, sw: 4 }) + L(0, x.h / 2, x.w, x.h / 2, { color: RED, sw: 4 }) + L(x.w / 2, 0, x.w / 2 + x.d, -x.dy, { color: RED, sw: 4 }) + L(x.w, x.h / 2, x.w + x.d, x.h / 2 - x.dy, { color: RED, sw: 4 }) })],
      [/직육면체의 가로는 세로보다 \d+cm 길고, 높이는 세로의 2배/, () => boxFig(5, 3, 6, { labels: ['세로 + ?', '세로', '세로 × 2'] })],
    ],
    'g6-volume': [
      [/직육면체 모양 수조에 물이 \d+cm 높이까지/, t => { const big = /정육면체 모양 돌/.test(t), h = n(t, /물이 (\d+)cm 높이/); return fig(-14, -30, 300, 200, tank(0, 200, 150, 80) + (big ? Re(70, 100, 50, 50, '#adb5bd', { sw: 2 }) + Re(130, 100, 50, 50, '#adb5bd', { sw: 2 }) : El(100, 130, 40, 20, '#adb5bd', { sw: 2 })) + spanV(222, 70, 150, `${h}cm`) + cap(100, -14, `가로 ${n(t, /가로 (\d+)cm/)}cm, 세로 ${n(t, /세로 (\d+)cm/)}cm`)); }],
    ],
    'g6-space': [
      [/쌓기나무를 가로 \d+개, 세로 \d+개, 높이 \d+개로 빈틈없이 쌓아/, t => blocks(n(t, /가로 (\d+)개/), n(t, /세로 (\d+)개/), n(t, /높이 (\d+)개/))],
      [/위에서 보면 가로 \d+칸, 세로 \d+칸인 직사각형이고, 앞과 옆에서 보면 모두 높이가 \d+층/, t => { const a = n(t, /가로 (\d+)칸/), b = n(t, /세로 (\d+)칸/), h = n(t, /높이가 (\d+)층/), s = Math.min(24, 110 / Math.max(a, b, h));
        return fig(-8, -26, 2 * Math.max(a, b) * s + 3 * s + 30, Math.max(b, h) * s + 34, grid(a, b, s, SUN) + T((a * s) / 2, -14, '위', GRAY, 13) + grid(a, h, s, SKY, a * s + 2 * s) + T(a * s + 2 * s + (a * s) / 2, -14, '앞', GRAY, 13)); }],
      [/직육면체의 한 꼭짓점에서 한 모서리가 \d+cm인 정육면체를 잘라/, t => boxFig(n(t, /가로 (\d+)cm/), n(t, /세로 (\d+)cm/), n(t, /높이 (\d+)cm/), { labels: [`${n(t, /가로 (\d+)cm/)}cm`, `${n(t, /세로 (\d+)cm/)}cm`, `${n(t, /높이 (\d+)cm/)}cm`], extra: x => Re(x.w - 26, 0, 26, 26, '#fff', { dash: '4 3', stroke: RED, sw: 2.5 }) })],
    ],
    'g6-circle': [
      [/정사각형 안에 크기가 같은 원 4개를/, t => { const a = n(t, /한 변이 (\d+)cm/); return fig(-10, -10, 180, 200, Re(0, 0, 160, 160, SUN) + many(4, i => Ci(40 + (i % 2) * 80, 40 + Math.floor(i / 2) * 80, 40, '#fff', { sw: 2.5 })) + T(80, 178, `${a}cm`, BLUE)); }],
      [/원기둥 모양 통 3개를 서로 맞닿게 세모 모양으로/, (t, sol) => { const r = 34, c = [[0, 0], [2 * r, 0], [r, -r * 1.732]];
        return fig(-r - 16, -r * 1.732 - r - 16, 4 * r + 32, r * 1.732 + 2 * r + 44, c.map(([x, y]) => Ci(x, y, r, SKY, { sw: 2 })).join('') + L(0, r, 2 * r, r, { color: sol ? BLUE : RED, sw: 4 }) + L(-r * 0.866, -r / 2, r - r * 0.866, -r * 1.732 - r / 2, { color: sol ? BLUE : RED, sw: 4 }) + L(2 * r + r * 0.866, -r / 2, r + r * 0.866, -r * 1.732 - r / 2, { color: sol ? BLUE : RED, sw: 4 }) + dot(0, 0) + L(0, 0, -r, 0) + T(-r / 2, -12, `${n(t, /반지름이 (\d+)cm/)}cm`, INK, 12) + (sol ? T(r, r + 22, '곧은 부분 = 지름, 굽은 부분 3개 = 원 1개', RED, 12) : '')); }, true],
      [/원 안에 네 꼭짓점이 원 위에 있는 정사각형/, t => fig(-90, -90, 180, 180, Ci(0, 0, 80, SKY) + P([[0, -80], [80, 0], [0, 80], [-80, 0]], '#fff') + dot(0, 0) + L(0, 0, 80, 0, { color: RED }) + T(40, -12, `${n(t, /반지름이 (\d+)cm/)}cm`, RED, 13))],
    ],
    'g6-solids': [
      [/원기둥과, 밑면의 반지름과 높이가 각각 같은 원뿔/, t => { const r = n(t, /반지름이 (\d+)cm/), h = n(t, /높이가 (\d+)cm/), k = 110 / Math.max(h, 2 * r), R = Math.max(20, r * k), H = Math.max(40, h * k);
        return fig(-R - 10, -R * 0.4 - 10, 4 * R + 90, H + R * 0.8 + 40, cyl(0, 0, R, H) + T(0, H + R * 0.4 + 18, '원기둥', GRAY, 13) + P([[2 * R + 40, 0], [R + 40, H], [3 * R + 40, H]], SUN) + El(2 * R + 40, H, R, R * 0.32, 'none') + T(2 * R + 40, H + R * 0.4 + 18, '원뿔', GRAY, 13)); }],
      [/옆면의 넓이는 [\d.]+cm²이고, 원기둥의 높이는/, t => fig(-40, -20, 280, 150, Re(0, 0, 200, 90, SKY) + T(100, 45, '옆면', INK, 15) + span(0, 200, 104, '밑면의 둘레') + T(224, 45, `${n(t, /높이는 (\d+)cm/)}cm`, BLUE, 14))],
    ],
    'g6-graphs': [
      [/길이가 \d+cm인 띠그래프에 학생/, t => { const L0 = n(t, /길이가 (\d+)cm인 띠그래프/), a = n(t, /길이가 (\d+)cm라면/), w = 280, x = (w * a) / L0; return fig(-8, -26, w + 16, 106, Re(0, 0, x, 40, '#ffc9c9', { sw: 2 }) + Re(x, 0, w - x, 40, '#e9ecef', { sw: 2 }) + T(x / 2, 20, '수학', INK, 14) + T(x / 2, -12, `${a}cm`, RED, 13) + span(0, w, 52, `${L0}cm`)); }],
    ],
  };

  function addPic(id, p) {
    if (!p || p.pic) return p;
    const t = plain(p.q), e = (PICS[id] || []).find(x => x[0].test(t));
    if (!e) return p;
    try {
      const pic = e[1](t, false);
      if (ok(pic)) p.pic = pic;
      const sol = e[2] && e[1](t, true);
      if (ok(sol) && sol !== pic) p.steps = [...p.steps, `그림으로 확인해요.${sol}`];
    } catch { /* 그림을 그리지 못해도 문제는 풀 수 있다 */ }
    return p;
  }
  for (const id of Object.keys(PICS)) for (const bank of [MT.acad, MT.acad2]) if (bank && bank[id]) bank[id] = bank[id].map(g => () => addPic(id, g()));
  MT.acadPics = PICS;
  void [LEAF, LILAC, C, arc, span];
})();
