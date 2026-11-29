// 캐릭터 그림: 9가지 캐릭터가 14단계로 자라는 모습을 SVG로 직접 그린다
// 0 알 → 1 깨어난 알 → 2 아기 → 3 꼬마 → 4 어린이 → 5 어른 → 6~13 직업이 바뀌며 몸 색·옷·날개·머리 장식·도구가 모두 달라진다
(() => {
  const INK = '#2b2440';
  // 캐릭터마다 바탕색, 밝은 색(배·얼굴), 포인트 색
  const SP = {
    bird: ['#ffd43b', '#fff9db', '#ff922b'], dino: ['#69db7c', '#ebfbee', '#2f9e44'], cat: ['#ffa94d', '#fff4e6', '#e8590c'],
    dog: ['#d0a06c', '#fff4e6', '#7a4a24'], sea: ['#4dabf7', '#e7f5ff', '#1971c2'], plant: ['#a9e34b', '#f4fce3', '#f06595'],
    bug: ['#ffe066', '#fff9db', '#9775fa'], frog: ['#51cf66', '#f4fce3', '#2b8a3e'], horse: ['#f3f0ff', '#ffffff', '#da77f2'],
  };
  // 직업마다 몸에 섞는 색, 옷 색, 빛나는 색
  const TH = [
    ['#37b24d', '#2b8a3e', '#c0eb75'], ['#22b8cf', '#1864ab', '#99e9f2'], ['#ff8787', '#c2410c', '#ffd8a8'], ['#fcc419', '#343a40', '#fff3bf'],
    ['#f03e3e', '#a61e1e', '#ffc078'], ['#748ffc', '#2b2f77', '#fff3bf'], ['#9c36b5', '#3b1a78', '#eebefa'], ['#ffd43b', '#f59f00', '#ffffff'],
  ];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  // 단계마다 몸 비율: [머리 크기, 머리 높이, 몸 너비, 몸 길이, 몸 높이]
  const FORM = [0, 0, [58, 190, 30, 26, 240], [54, 172, 35, 35, 228], [50, 152, 38, 45, 217], [47, 134, 43, 55, 206],
    [46, 128, 45, 58, 203], [45, 126, 46, 59, 202], [45, 124, 47, 60, 201], [44, 122, 50, 61, 200], [44, 120, 53, 62, 199], [44, 122, 50, 62, 199], [43, 118, 55, 63, 198], [43, 116, 58, 64, 197]];

  const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
  const E = (cx, cy, rx, ry, fill, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${x}/>`;
  const NS = 'stroke="none"';
  // 좌우 대칭: 왼쪽 그림을 오른쪽에도 뒤집어 그린다
  const both = (s, cx = 0) => s + `<g transform="translate(${2 * cx} 0) scale(-1 1)">${s}</g>`;
  const star = (cx, cy, r, fill, x = '') => { let d = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? r * 0.45 : r; d += `${k ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; } return P(d + 'Z', fill, x); };
  const bolt = (x, y, s, fill, e = '') => P(`M${x} ${y - 14 * s}l${-10 * s} ${16 * s}h${8 * s}l${-4 * s} ${13 * s}l${14 * s} ${-18 * s}h${-8 * s}l${6 * s} ${-11 * s}z`, fill, e);
  const limb = (x1, y1, x2, y2, w, fill) => `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="${w + 8}"/><path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;

  // ---------- 머리 (가운데 0,0 · 반지름 50 기준). g: 자란 정도 0~1 ----------
  const HEAD = {
    cat: (c, g) => ({
      back: both(P(`M-45 -8L${-46 - 6 * g} ${-58 - 16 * g}L-8 -42Z`, c.m) + P(`M-38 -24L${-41 - 4 * g} ${-48 - 12 * g}L-20 -40Z`, '#ffa8a8', NS)) + (g > 0.6 ? both(P('M-40 -4l-24 6l14 10l-16 12l22 2l-6 16l26 -10z', c.l)) : ''),
      face: E(0, 0, 50, 46, c.m) + P('M-7 -44l7 20l7 -20z M-26 -38l8 14l4 -18z M26 -38l-8 14l-4 -18z', c.a, NS) + E(-11, 22, 15, 12, c.l, NS) + E(11, 22, 15, 12, c.l, NS) + P('M-6 12h12l-6 8z', '#e64980', 'stroke-width="2"') + P('M0 20q-6 10 -13 5M0 20q6 10 13 5M-30 18l-26 -5M-30 24l-26 5M30 18l26 -5M30 24l26 5', 'none', 'stroke-width="3"'),
    }),
    dog: (c, g) => ({
      back: g > 0.6 ? both(P('M-38 8l-22 10l14 6l-12 16l24 -2l14 12z', c.l)) : '',
      face: E(0, 0, 49, 47, c.m) + E(22, -8, 18, 22, c.a, NS) + both(P(`M-34 -38C-66 -44 -70 ${4 + 12 * g} -56 ${22 + 12 * g}C-42 ${24 + 10 * g} -38 -4 -24 -38Z`, c.a)) + E(0, 22, 25, 18, c.l, NS) + E(0, 12, 10, 7, INK) + P('M0 19v6q-8 10 -15 2M0 25q8 10 15 2', 'none', 'stroke-width="3"') + P('M-6 31q6 14 12 0z', '#ff8787', 'stroke-width="2"'),
    }),
    bird: (c, g) => ({
      back: P(`M-14 -40Q-30 ${-66 - 18 * g} -18 ${-72 - 24 * g}Q-4 -62 0 -44Z`, c.a) + P(`M14 -40Q30 ${-66 - 18 * g} 18 ${-72 - 24 * g}Q4 -62 0 -44Z`, c.a) + P(`M-10 -42Q-6 ${-78 - 24 * g} 0 ${-84 - 26 * g}Q6 ${-78 - 24 * g} 10 -42Z`, c.m),
      face: E(0, 0, 48, 47, c.m) + E(-18, 2, 21, 25, c.l, NS) + E(18, 2, 21, 25, c.l, NS) + P(`M-15 12Q0 2 15 12Q8 ${26 + 8 * g} 0 ${32 + 8 * g}Q-8 ${26 + 8 * g} -15 12Z`, '#ff922b') + P('M-14 14Q0 20 14 14', 'none', 'stroke-width="3"'),
    }),
    dino: (c, g) => ({
      back: [-34, -18, 0, 18, 34].map(x => P(`M${x - 11} ${-36 + Math.abs(x) * 0.4}L${x * 1.25} ${-60 - 22 * g + Math.abs(x) * 0.7}L${x + 11} ${-36 + Math.abs(x) * 0.4}Z`, c.a)).join(''),
      face: E(0, -4, 46, 44, c.m) + E(0, 20, 46, 25, c.m) + E(0, 26, 38, 16, c.l, NS) + both(E(-10, 10, 3, 4, INK, NS)) + P('M-36 24Q0 40 36 24', 'none', 'stroke-width="3"') + both(P('M-26 29l5 10l5 -8z', '#fff', 'stroke-width="2"') + P('M-11 32l4 8l4 -8z', '#fff', 'stroke-width="2"')),
    }),
    sea: (c, g) => ({
      back: P(`M-14 -38Q-6 ${-72 - 20 * g} ${26 + 8 * g} ${-70 - 20 * g}Q12 -56 20 -36Z`, c.a) + both(P(`M-42 4Q${-70 - 10 * g} 0 ${-74 - 10 * g} 26Q-56 26 -40 22Z`, c.a)),
      face: E(0, 0, 49, 45, c.m) + P('M-46 12Q0 -6 46 12Q36 45 0 45Q-36 45 -46 12Z', c.l, NS) + E(0, 20, 24, 14, c.m) + P('M-22 23Q0 34 22 23', 'none', 'stroke-width="3"') + E(0, 0, 49, 45, 'none'),
    }),
    plant: (c, g) => ({
      back: g < 0.5 ? P(`M0 -42Q-8 -70 -38 ${-74 - 10 * g}Q-34 -48 0 -42Z`, c.m) + P(`M0 -42Q8 -70 38 ${-74 - 10 * g}Q34 -48 0 -42Z`, c.m) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<g transform="rotate(${k * 36})">${P(`M-16 -34Q-22 ${-62 - 14 * g} 0 ${-68 - 14 * g}Q22 ${-62 - 14 * g} 16 -34Z`, k % 2 ? c.a : mix(c.a, '#ffffff', 0.35))}</g>`).join(''),
      face: E(0, 0, 45, 43, g < 0.5 ? c.m : c.l) + P('M-12 18Q0 30 12 18', 'none', 'stroke-width="3"'),
    }),
    bug: (c, g) => ({
      back: both(P(`M-14 -36Q-20 ${-66 - 14 * g} ${-40 - 8 * g} ${-70 - 16 * g}`, 'none', 'stroke-width="5"') + E(-40 - 8 * g, -70 - 16 * g, 8 + 3 * g, 8 + 3 * g, c.a)),
      face: E(0, 0, 47, 45, c.m) + P('M-30 -34Q0 -20 30 -34L22 -42Q0 -50 -22 -42Z', c.a, NS) + E(0, 18, 24, 15, c.l, NS) + P('M-11 18Q0 28 11 18', 'none', 'stroke-width="3"') + E(0, 0, 47, 45, 'none'),
    }),
    frog: (c, g) => ({
      back: '',
      face: both(E(-26, -36, 21, 21, c.m)) + E(0, 2, 54, 42, c.m) + both(E(-26, -32, 18, 16, c.m, NS)) + E(0, 22, 42, 18, c.l, NS) + P('M-38 14Q0 38 38 14', 'none', 'stroke-width="4"') + (g > 0.4 ? both(E(-12, -14, 4, 3, c.a, NS) + E(-40, -4, 5, 4, c.a, NS)) : ''),
    }),
    horse: (c, g) => ({
      back: P(`M-10 -48Q${-60 - 14 * g} -50 ${-56 - 14 * g} ${10 + 30 * g}Q${-64 - 12 * g} ${40 + 24 * g} ${-40 - 12 * g} ${50 + 26 * g}Q-24 20 -18 -20Z`, c.a) + P(`M10 -48Q${56 + 12 * g} -50 ${54 + 12 * g} 8Q${60 + 10 * g} ${30 + 20 * g} ${40 + 10 * g} ${40 + 20 * g}Q24 20 18 -20Z`, mix(c.a, '#74c0fc', 0.5)) + both(P(`M-36 -26L${-38 - 4 * g} ${-62 - 8 * g}L-14 -42Z`, c.m)),
      face: E(0, -4, 42, 44, c.m) + E(0, 24, 30, 20, c.l) + both(E(-11, 22, 3, 4, INK, NS)) + P('M-12 33Q0 40 12 33', 'none', 'stroke-width="3"') + P('M-28 -36Q-12 -56 14 -46Q30 -40 24 -22Q8 -36 -8 -30Q-20 -26 -28 -36Z', c.a),
      horn: g > 0.4 ? P(`M-9 -40L0 ${-74 - 26 * g}L9 -40Z`, '#ffe066') + P(`M-6 -50l13 -5M-4 ${-60 - 4 * g}l9 -4`, 'none', 'stroke-width="3"') : '',
    }),
  };
  const EYES = { frog: [26, -36], horse: [22, -6], sea: [27, -8], dino: [22, -12], plant: [18, -2], bug: [22, -2] };

  // 눈: 어릴 때는 동그랗고, 자라면 눈썹이 생기고, 전사부터는 눈매가 또렷해진다
  function eyes(kind, i, glow) {
    const [x, y] = EYES[kind] || [20, -4], r = i < 4 ? 11 : 9.5;
    if (i < 9) return both(E(-x, y, r * 0.85, r, INK, NS) + E(-x - 2.5, y - 4, 3.6, 4, '#fff', NS) + (i < 4 ? E(-x - 8, y + 18, 8, 5, '#ff8787', NS + ' opacity=".7"') : '') + (i >= 5 ? P(`M${-x - 11} ${y - 18}L${-x + 9} ${y - 14}`, 'none', 'stroke-width="5"') : ''));
    return both(P(`M${-x - 14} ${y - 8}Q${-x} ${y - 12} ${-x + 12} ${y + 2}Q${-x + 2} ${y + 11} ${-x - 9} ${y + 8}Z`, '#fff', 'stroke-width="3"') + E(-x, y + 1, 5.5, 7, glow, NS) + E(-x, y + 1, 2.6, 5, INK, NS) + P(`M${-x - 16} ${y - 14}L${-x + 11} ${y - 5}`, 'none', 'stroke-width="6"'));
  }

  // ---------- 꼬리 ----------
  function tail(kind, c, b, g) {
    const [, , bw, bh, by] = b, x = 150 + bw * 0.6, y = by + bh * 0.45, k = 0.6 + g * 0.6;
    const t = {
      cat: () => { const d = `M${x} ${y}q${50 * k} 14 ${48 * k} ${-34 * k}q-2 ${-20 * k} ${16 * k} ${-28 * k}`; return P(d, 'none', 'stroke-width="24"') + `<path d="${d}" fill="none" stroke="${c.m}" stroke-width="16"/>`; },
      dog: () => P(`M${x} ${y}q${20 * k} ${-60 * k} ${62 * k} ${-58 * k}q${14 * k} ${24 * k} ${-8 * k} ${48 * k}q${-20 * k} ${24 * k} ${-54 * k} ${18 * k}z`, c.a),
      dino: () => P(`M${x - 14} ${y - 12}Q${x + 50 * k} ${y - 4} ${x + 78 * k} ${y - 44 * k}Q${x + 76 * k} ${y + 30} ${x - 10} ${y + 18}Z`, c.m) + P(`M${x + 22 * k} ${y - 9}l8 ${-18 * k}l10 ${12 * k}zM${x + 46 * k} ${y - 17}l8 ${-20 * k}l8 ${12 * k}z`, c.a),
      sea: () => P(`M${x - 12} ${y - 8}Q${x + 36 * k} ${y + 10} ${x + 44 * k} ${y - 22 * k}Q${x + 34 * k} ${y - 50 * k} ${x + 66 * k} ${y - 52 * k}Q${x + 62 * k} ${y - 34 * k} ${x + 88 * k} ${y - 22 * k}Q${x + 70 * k} ${y - 8 * k} ${x + 56 * k} ${y - 14 * k}Q${x + 40 * k} ${y + 34} ${x - 10} ${y + 16}Z`, c.m),
      horse: () => P(`M${x} ${y - 8}q${56 * k} ${-28 * k} ${60 * k} ${14 * k}q${4 * k} ${26 * k} ${-6 * k} ${44 * k}q${-10 * k} ${-8 * k} ${-18 * k} ${-4 * k}q${4 * k} ${-28 * k} ${-36 * k} ${-28 * k}z`, c.a),
      bird: () => both([0, 1, 2].map(n => `<g transform="rotate(${-18 - n * 22} 150 ${y})">${P(`M144 ${y}Q134 ${y + 34 * k} 150 ${y + 56 * k}Q166 ${y + 34 * k} 156 ${y}Z`, n % 2 ? c.m : c.a)}</g>`).join(''), 150),
      plant: () => P(`M${x} ${y}q${30 * k} 8 ${34 * k} ${-26 * k}`, 'none', 'stroke-width="6"') + P(`M${x + 34 * k} ${y - 24 * k}q${-12 * k} ${-28 * k} ${14 * k} ${-44 * k}q${22 * k} ${26 * k} ${-14 * k} ${44 * k}z`, c.m),
    }[kind];
    return t ? t() : '';
  }

  // ---------- 날개 (왼쪽 하나를 그려 양쪽에 쓴다). 어깨 위치 x, y ----------
  const feather = (x, y, n, len, a0, step, f1, f2, w = 15) => Array.from({ length: n }, (_, k) => { const L = len * (1 - k * 0.09); return `<g transform="rotate(${a0 - k * step} ${x} ${y})">${P(`M${x - w * 0.5} ${y}Q${x - w} ${y - L * 0.6} ${x} ${y - L}Q${x + w} ${y - L * 0.6} ${x + w * 0.5} ${y}Z`, k % 2 ? f1 : f2)}</g>`; }).reverse().join('');
  const pair = s => `<g class="pa-wing l">${s}</g><g transform="translate(300 0) scale(-1 1)"><g class="pa-wing l">${s}</g></g>`;
  const WING = [
    '',
    (x, y, t) => P(`M${x} ${y + 16}Q${x - 44} ${y - 70} ${x - 92} ${y - 62}Q${x - 80} ${y - 38} ${x - 100} ${y - 18}Q${x - 76} ${y - 8} ${x - 84} ${y + 22}Q${x - 50} ${y + 14} ${x} ${y + 30}Z`, t[2]) + P(`M${x - 6} ${y + 16}L${x - 80} ${y - 52}M${x - 6} ${y + 20}L${x - 86} ${y - 16}M${x - 6} ${y + 24}L${x - 72} ${y + 12}`, 'none', `stroke="${t[1]}" stroke-width="3"`),
    (x, y, t) => feather(x, y + 12, 4, 84, -34, 22, '#fff4e6', t[2]),
    (x, y, t) => P(`M${x} ${y + 14}L${x - 26} ${y - 30}L${x - 46} ${y - 18}L${x - 104} ${y - 82}L${x - 84} ${y - 28}L${x - 108} ${y - 20}L${x - 68} ${y + 8}L${x - 80} ${y + 34}L${x} ${y + 28}Z`, '#ffd43b') + P(`M${x - 12} ${y + 14}L${x - 34} ${y - 8}L${x - 48} ${y}L${x - 78} ${y - 42}`, 'none', 'stroke="#fff" stroke-width="4"'),
    (x, y) => P(`M${x} ${y + 22}Q${x - 30} ${y - 18} ${x - 36} ${y - 76}Q${x - 58} ${y - 60} ${x - 60} ${y - 44}Q${x - 76} ${y - 66} ${x - 104} ${y - 92}Q${x - 102} ${y - 56} ${x - 90} ${y - 32}Q${x - 106} ${y - 34} ${x - 116} ${y - 26}Q${x - 84} ${y - 2} ${x - 92} ${y + 34}Q${x - 50} ${y + 22} ${x} ${y + 36}Z`, '#f03e3e') + P(`M${x - 4} ${y + 24}Q${x - 36} ${y - 4} ${x - 42} ${y - 42}Q${x - 56} ${y - 22} ${x - 56} ${y - 14}Q${x - 72} ${y - 34} ${x - 88} ${y - 54}Q${x - 86} ${y - 22} ${x - 74} ${y + 14}Q${x - 40} ${y + 16} ${x - 4} ${y + 28}Z`, '#ffd43b', NS),
    '',
    (x, y, t) => P(`M${x} ${y + 12}Q${x - 24} ${y - 76} ${x - 112} ${y - 96}Q${x - 102} ${y - 30} ${x - 66} ${y}Q${x - 30} ${y + 18} ${x} ${y + 20}Z`, t[0]) + P(`M${x} ${y + 20}Q${x - 56} ${y + 2} ${x - 102} ${y + 28}Q${x - 94} ${y + 72} ${x - 48} ${y + 66}Q${x - 16} ${y + 56} ${x} ${y + 30}Z`, '#5f3dc4') + star(x - 78, y - 58, 10, '#fff', NS) + star(x - 48, y - 30, 7, '#ffe066', NS) + star(x - 66, y + 40, 8, '#fff', NS),
    (x, y) => feather(x, y + 34, 4, 78, -96, 17, '#fff3bf', '#ffc9c9') + feather(x, y + 16, 5, 118, -32, 16, '#ffffff', '#ffe066', 17),
  ];

  // ---------- 등 뒤 (망토, 후광, 달) ----------
  function behind(i, t, b) {
    const [hr, hy, bw, bh, by] = b, T = i - 6, sy = by - bh * 0.62;
    const cape = (f, w, bottom, x = '') => P(`M${150 - bw * 0.7} ${sy}Q${150 - w} ${by} ${150 - w - 4} ${bottom}Q${150 - w / 2} ${bottom - 12} 150 ${bottom}Q${150 + w / 2} ${bottom - 12} ${150 + w + 4} ${bottom}Q${150 + w} ${by} ${150 + bw * 0.7} ${sy}Z`, f, x);
    let s = '';
    if (i === 5) s += cape('#4dabf7', 54, 244);
    if (T === 0) s += P(`M${150 - bw * 0.7} ${sy}L62 188L80 198L56 220L82 224L68 250L102 244L112 260L150 248L188 260L198 244L232 250L218 224L244 220L220 198L238 188L${150 + bw * 0.7} ${sy}Z`, t[0]) + P('M150 170V244M100 190L84 240M200 190L216 240', 'none', `stroke="${t[1]}" stroke-width="4"`);
    if (T === 2) s += cape(t[1], 74, 254);
    if (T === 4) s += cape('#5c0f0f', 66, 262);
    if (T === 5) s += P(`M190 ${hy - 98}A112 112 0 1 0 250 ${hy + 60}A92 92 0 1 1 190 ${hy - 98}Z`, '#fff3bf') + cape(t[1], 92, 268) + [[78, 232], [222, 226], [96, 204], [210, 250]].map(([x, y]) => star(x, y, 7, '#ffe066', NS)).join('');
    if (T === 6) s += `<ellipse cx="150" cy="${by - 4}" rx="132" ry="34" fill="none" stroke="#eebefa" stroke-width="9" transform="rotate(-14 150 ${by})"/>`;
    if (T === 7) s += `<g class="pa-halo">${Array.from({ length: 16 }, (_, k) => `<g transform="rotate(${k * 22.5} 150 ${hy})">${P(`M141 ${hy - 72}L150 ${hy - (k % 2 ? 94 : 112)}L159 ${hy - 72}Z`, k % 2 ? '#ffe066' : '#ff922b')}</g>`).join('')}<circle cx="150" cy="${hy}" r="76" fill="#fff9db"/></g>` + cape('#c2255c', 84, 268);
    const w = WING[T];
    return s + (w ? pair(w(150 - bw * 0.6, sy + 8, t)) : '');
  }

  // ---------- 몸에 입는 것 ----------
  function outfit(i, t, b) {
    const [, , bw, bh, by] = b, T = i - 6, top = by - bh, L = 150 - bw, Rr = 150 + bw, sy = by - bh * 0.62;
    const scarf = f => P(`M${150 - bw * 0.8} ${sy - 6}Q150 ${sy + 16} ${150 + bw * 0.8} ${sy - 6}L${150 + bw * 0.74} ${sy + 12}Q150 ${sy + 34} ${150 - bw * 0.74} ${sy + 12}Z`, f) + P(`M${150 + bw * 0.3} ${sy + 18}l24 34l-20 4l-14 -32z`, f);
    const plate = (f, f2) => P(`M${L + 4} ${sy + 2}Q150 ${sy - 12} ${Rr - 4} ${sy + 2}L${Rr - 2} ${by + 14}Q150 ${by + 44} ${L + 2} ${by + 14}Z`, f) + P(`M150 ${sy - 4}V${by + 30}M${L + 4} ${by + 4}Q150 ${by + 26} ${Rr - 4} ${by + 4}`, 'none', `stroke="${f2}" stroke-width="4"`);
    const shoulder = (f, spike) => both((spike ? P(`M${L - 20} ${sy - 4}L${L - 30} ${sy - 36}L${L + 4} ${sy - 12}Z`, t[2]) : '') + E(L + 2, sy + 4, 23, 17, f), 150);
    if (i === 4) return scarf('#fa5252');
    if (i === 5) return scarf('#339af0') + P(`M${L + 2} ${by + 16}Q150 ${by + 34} ${Rr - 2} ${by + 16}L${Rr - 5} ${by + 28}Q150 ${by + 46} ${L + 5} ${by + 28}Z`, '#8d5524') + E(150, by + 33, 9, 8, '#ffd43b');
    return [
      () => Array.from({ length: 7 }, (_, k) => { const x = 150 + (k - 3) * bw * 0.27; return P(`M${x - 11} ${sy + 4}Q${x - 14} ${sy + 24} ${x} ${sy + 36 - Math.abs(k - 3) * 2}Q${x + 14} ${sy + 24} ${x + 11} ${sy + 4}Z`, k % 2 ? t[2] : t[0]); }).join('') + P(`M${L + 2} ${by + 16}Q150 ${by + 36} ${Rr - 2} ${by + 16}`, 'none', 'stroke="#8d5524" stroke-width="9"') + E(150, by + 27, 8, 8, '#ff8787'),
      () => P(`M${L + 2} ${sy + 2}L${Rr - 14} ${by + 30}L${Rr - 2} ${by + 16}L${L + 22} ${sy - 8}Z`, t[1]) + P(`M150 ${by + 18}Q122 ${by + 4} 126 ${by - 18}Q150 ${by - 38} 174 ${by - 18}Q178 ${by + 4} 150 ${by + 18}Z`, '#ffc9c9') + P(`M150 ${by + 14}V${by - 24}M150 ${by + 14}L136 ${by - 20}M150 ${by + 14}L164 ${by - 20}`, 'none', 'stroke-width="3"'),
      () => both(P(`M${L + 2} ${sy}L136 ${sy + 4}L132 ${by + 34}L${L + 2} ${by + 24}Z`, '#8d5524'), 150) + P(`M${L + 2} ${by + 12}Q150 ${by + 28} ${Rr - 2} ${by + 12}V${by + 24}Q150 ${by + 42} ${L + 2} ${by + 24}Z`, '#5c3a1e') + `<rect x="140" y="${by + 20}" width="20" height="17" rx="4" fill="#ffd43b"/>` + scarf('#ffd43b'),
      () => plate('#495057', '#ffd43b') + bolt(150, by - 4, 1.2, '#ffd43b') + shoulder('#fcc419', false),
      () => plate('#e03131', '#ffd43b') + P(`M150 ${by + 14}Q128 ${by} 142 ${by - 26}Q146 ${by - 14} 152 ${by - 32}Q172 ${by - 4} 150 ${by + 14}Z`, '#ffd43b') + shoulder('#c92a2a', true),
      () => P(`M${L + 6} ${sy}Q150 ${sy - 10} ${Rr - 6} ${sy}L${Rr + 24} 266Q150 278 ${L - 24} 266Z`, '#4263eb') + P(`M138 ${sy}L130 270H170L162 ${sy}Z`, t[1]) + [[118, 232], [184, 222], [112, 254], [190, 252]].map(([x, y]) => star(x, y, 7, '#ffe066', NS)).join('') + P(`M${L + 2} ${sy - 6}L150 ${sy + 26}L${Rr - 2} ${sy - 6}L${Rr - 14} ${sy - 16}L150 ${sy + 4}L${L + 14} ${sy - 16}Z`, '#ffd43b'),
      () => plate('#5f3dc4', '#eebefa') + star(150, by - 4, 20, '#fff3bf') + shoulder('#ae3ec9', true) + P(`M${L + 4} ${by + 22}L${L - 8} 254L${L + 26} 242L150 262L${Rr - 26} 242L${Rr + 8} 254L${Rr - 4} ${by + 22}Q150 ${by + 46} ${L + 4} ${by + 22}Z`, '#3b1a78'),
      () => plate('#ffd43b', '#e8590c') + P(`M${L + 4} ${by + 20}L${L - 10} 256L150 246L${Rr + 10} 256L${Rr - 4} ${by + 20}Q150 ${by + 46} ${L + 4} ${by + 20}Z`, '#f59f00') + shoulder('#ffe066', true) + P(`M${L - 8} ${sy - 8}Q150 ${sy + 32} ${Rr + 8} ${sy - 8}L${Rr + 4} ${sy + 12}Q150 ${sy + 48} ${L - 4} ${sy + 12}Z`, '#fff') + [-34, -14, 14, 34].map(x => E(150 + x, sy + 22 - Math.abs(x) * 0.28, 3, 5, INK, NS)).join('') + P(`M150 ${by - 16}l15 14l-15 18l-15 -18z`, '#e64980'),
    ][T]?.() || '';
  }

  // ---------- 머리에 쓰는 것 (머리 기준 좌표) ----------
  const GEAR = [
    t => both(P('M-24 -42Q-34 -70 -54 -84M-34 -62Q-44 -62 -58 -60M-40 -72Q-38 -86 -34 -92', 'none', 'stroke-width="13"') + P('M-24 -42Q-34 -70 -54 -84M-34 -62Q-44 -62 -58 -60M-40 -72Q-38 -86 -34 -92', 'none', 'stroke="#a0703c" stroke-width="6"')) + [-40, -20, 0, 20, 40].map((x, k) => `<g transform="translate(${x} ${-46 + x * x * 0.012}) rotate(${x})">${P('M0 12Q-14 -2 0 -18Q14 -2 0 12Z', k % 2 ? t[0] : t[2])}</g>`).join(''),
    t => P('M-44 -26Q0 -56 44 -26L42 -38Q0 -68 -42 -38Z', t[1]) + both(P('M-30 -44Q-46 -56 -42 -78Q-34 -70 -32 -64Q-28 -76 -18 -82Q-20 -62 -18 -50Z', '#ff8787')) + P('M0 -84Q-18 -60 0 -46Q18 -60 0 -84Z', '#66d9e8'),
    t => E(0, -38, 66, 15, '#8d5524') + P('M-38 -42Q-42 -86 -12 -82Q0 -74 12 -82Q42 -86 38 -42Q0 -30 -38 -42Z', '#b5743c') + P('M-39 -50Q0 -36 39 -50V-40Q0 -27 -39 -40Z', '#ffd43b') + P('M30 -50Q42 -98 72 -102Q72 -70 38 -46Z', t[0]),
    () => both(P('M-20 -38L-30 -66L-44 -60L-60 -108L-58 -74L-72 -76L-46 -30Z', '#ffd43b')) + P('M-46 -22Q0 -52 46 -22L43 -38Q0 -64 -43 -38Z', '#343a40') + bolt(0, -42, 0.9, '#ffd43b'),
    () => P('M0 -54Q-30 -70 -14 -112Q-4 -98 0 -92Q4 -112 20 -124Q18 -100 30 -92Q36 -70 8 -52Z', '#ff922b') + P('M0 -56Q-12 -72 0 -92Q16 -80 6 -54Z', '#ffe066', NS) + P('M-52 8L-54 -18Q-44 -60 0 -60Q44 -60 54 -18L52 8L40 -2L36 -26Q0 -42 -36 -26L-40 -2Z', '#ced4da') + P('M-6 -60h12v34q-6 -3 -12 0z', '#e03131'),
    t => E(0, -34, 64, 14, t[1]) + P('M-40 -38Q-20 -80 -8 -120Q20 -136 44 -112Q20 -112 18 -100Q28 -70 40 -38Q0 -24 -40 -38Z', '#4263eb') + P('M-39 -46Q0 -32 39 -46V-36Q0 -22 -39 -36Z', '#ffd43b') + P('M8 -92A17 17 0 1 0 12 -62A13 13 0 1 1 8 -92Z', '#ffe066', 'stroke-width="3"'),
    () => both(P('M-28 -36L-62 -106L-10 -48Z', '#eebefa') + P('M-30 -44L-56 -94', 'none', 'stroke="#fff" stroke-width="4"')) + P('M-40 -30L-38 -54L-20 -44L0 -70L20 -44L38 -54L40 -30Q0 -46 -40 -30Z', '#5f3dc4') + star(0, -92, 17, '#ffe066') + star(0, -46, 8, '#fff', NS),
    () => P('M-46 -28L-58 -84L-28 -60L0 -106L28 -60L58 -84L46 -28Q0 -44 -46 -28Z', '#ffd43b') + P('M-45 -36Q0 -52 45 -36L46 -26Q0 -42 -46 -26Z', '#f08c00') + both(E(-58, -86, 8, 8, '#4dabf7') + E(-26, -42, 5, 6, '#51cf66', 'stroke-width="3"')) + E(0, -108, 10, 10, '#fa5252') + P('M0 -84l12 15l-12 16l-12 -16z', '#e64980'),
  ];

  // ---------- 손에 든 것: 오른손 x, y / 왼손 x2 ----------
  const pole = (x, y1, y2, f) => limb(x, y1, x, y2, 6, f);
  const ITEM = [
    (x, y, x2, t) => pole(x, y - 72, 262, '#a0703c') + P(`M${x} ${y - 66}Q${x - 30} ${y - 84} ${x - 8} ${y - 116}Q${x + 30} ${y - 100} ${x} ${y - 66}Z`, t[2]),
    (x, y) => pole(x, y - 78, 262, '#ffd43b') + P(`M${x - 4} ${y - 70}H${x - 24}L${x - 28} ${y - 108}L${x - 14} ${y - 86}H${x - 6}L${x} ${y - 120}L${x + 6} ${y - 86}H${x + 14}L${x + 28} ${y - 108}L${x + 24} ${y - 70}Z`, '#99e9f2'),
    (x, y) => pole(x, y - 106, 262, '#a0703c') + P(`M${x} ${y - 108}Q${x + 20} ${y - 118} ${x + 46} ${y - 102}L${x + 36} ${y - 84}L${x + 46} ${y - 62}Q${x + 20} ${y - 76} ${x} ${y - 64}Z`, '#ff6b6b') + star(x + 18, y - 90, 10, '#ffe066', NS),
    (x, y) => P(`M${x + 14} ${y - 128}L${x - 18} ${y - 58}H${x - 2}L${x - 14} ${y - 4}H${x - 2}L${x - 12} ${y + 56}L${x + 22} ${y - 24}H${x + 6}L${x + 24} ${y - 78}H${x + 4}Z`, '#ffe066'),
    (x, y, x2) => P(`M${x - 11} ${y - 20}Q${x - 32} ${y - 64} ${x - 10} ${y - 90}Q${x - 8} ${y - 112} ${x + 6} ${y - 134}Q${x + 8} ${y - 112} ${x + 20} ${y - 96}Q${x + 30} ${y - 60} ${x + 11} ${y - 20}Z`, '#ff922b') + P(`M${x - 7} ${y - 20}L${x - 8} ${y - 84}L${x} ${y - 108}L${x + 8} ${y - 84}L${x + 7} ${y - 20}Z`, '#fff3bf') + P(`M${x - 26} ${y - 22}h52v12h-52zM${x - 5} ${y - 10}h10v26h-10z`, '#ffd43b') + P(`M${x2 - 34} ${y - 34}Q${x2} ${y - 46} ${x2 + 34} ${y - 34}Q${x2 + 34} ${y + 18} ${x2} ${y + 42}Q${x2 - 34} ${y + 18} ${x2 - 34} ${y - 34}Z`, '#c92a2a') + P(`M${x2} ${y + 22}Q${x2 - 24} ${y + 4} ${x2 - 8} ${y - 24}Q${x2 - 4} ${y - 10} ${x2 + 4} ${y - 30}Q${x2 + 24} ${y} ${x2} ${y + 22}Z`, '#ffd43b'),
    (x, y, x2) => pole(x, y - 84, 264, '#8d5524') + P(`M${x + 14} ${y - 126}A27 27 0 1 0 ${x + 22} ${y - 82}A21 21 0 1 1 ${x + 14} ${y - 126}Z`, '#ffe066') + star(x + 8, y - 104, 9, '#fff', 'stroke-width="3"') + star(x2 - 6, y - 24, 12, '#ffe066') + star(x2 - 22, y - 48, 7, '#fff', 'stroke-width="3"'),
    (x, y, x2) => pole(x, y - 90, 262, '#eebefa') + star(x, y - 108, 30, '#ffe066') + `<circle cx="${x2 - 8}" cy="${y - 24}" r="22" fill="#9775fa"/><ellipse cx="${x2 - 8}" cy="${y - 24}" rx="34" ry="9" fill="none" stroke="#ffe066" stroke-width="5" transform="rotate(-18 ${x2 - 8} ${y - 24})"/>`,
    (x, y, x2) => P(`M${x - 13} ${y - 26}L${x - 15} ${y - 110}L${x} ${y - 140}L${x + 15} ${y - 110}L${x + 13} ${y - 26}Z`, '#e7f5ff') + P(`M${x} ${y - 34}V${y - 118}`, 'none', 'stroke="#74c0fc" stroke-width="5"') + P(`M${x - 34} ${y - 34}L${x} ${y - 24}L${x + 34} ${y - 34}V${y - 14}H${x - 34}ZM${x - 6} ${y - 14}h12v34h-12z`, '#ffd43b') + E(x, y - 22, 7, 7, '#e64980') + P(`M${x2} ${y - 56}L${x2 + 38} ${y - 38}Q${x2 + 36} ${y + 20} ${x2} ${y + 48}Q${x2 - 36} ${y + 20} ${x2 - 38} ${y - 38}Z`, '#ffd43b') + P(`M${x2} ${y - 40}L${x2 + 25} ${y - 28}Q${x2 + 24} ${y + 12} ${x2} ${y + 32}Q${x2 - 24} ${y + 12} ${x2 - 25} ${y - 28}Z`, '#1c7ed6', 'stroke-width="3"') + star(x2, y - 6, 17, '#fff3bf', 'stroke-width="3"'),
  ];

  function headSvg(kind, c, i, b, gearT, t) {
    const [hr, hy] = b, g = Math.max(0, Math.min(1, (i - 2) / 3)), h = HEAD[kind](c, g), up = kind === 'frog' ? -20 : 0;
    const gear = gearT >= 0 ? `<g transform="translate(0 ${up})">${GEAR[gearT](t)}</g>` : i === 5 ? P(kind === 'frog' ? 'M-44 -46Q-26 -64 -8 -44Q0 -34 8 -44Q26 -64 44 -46Q40 -84 0 -84Q-40 -84 -44 -46Z' : 'M-46 -20Q0 -46 46 -20L44 -32Q0 -58 -44 -32Z', '#339af0') : '';
    return `<g transform="translate(150 ${hy}) scale(${hr / 50})">${h.back}${h.face}${kind === 'frog' ? both(E(-26, -36, 13, 14, '#fff', 'stroke-width="2"')) : ''}${eyes(kind, i, gearT >= 0 ? t[1] : INK)}${gear}${h.horn || ''}</g>`;
  }

  // 알과 깨어난 알 (식물은 씨앗)
  function egg(kind, c, cracked) {
    const shell = kind === 'plant' ? '#b5743c' : mix(c.l, c.m, 0.35), spot = kind === 'plant' ? '#8d5524' : c.a;
    const spots = E(118, 226, 13, 15, spot, NS) + E(180, 216, 11, 13, spot, NS) + E(152, 248, 12, 8, spot, NS);
    if (!cracked) return P('M150 108C196 108 222 178 222 212C222 246 192 264 150 264C108 264 78 246 78 212C78 178 104 108 150 108Z', shell) + spots + E(146, 166, 12, 14, spot, NS) + P('M104 190Q108 154 128 134', 'none', 'stroke="#fff" stroke-width="8" opacity=".8"');
    return headSvg(kind, c, 2, [50, 166], -1) + P('M80 196L104 214L126 192L150 216L174 192L196 214L220 196Q226 264 150 264Q74 264 80 196Z', shell) + spots;
  }

  // 캐릭터 한 장. kind: 종류, i: 단계(0~13), grow: 그 단계 안에서 자란 정도(0~1)
  MT.petArt = (kind, i, grow = 0) => {
    const sp = SP[kind] || SP.bird, K = SP[kind] ? kind : 'bird', T = i - 6, t = T >= 0 ? TH[T] : null;
    const c = t ? { m: mix(sp[0], t[0], 0.86), l: mix(sp[1], t[2], 0.35), a: mix(sp[2], t[2], 0.2) } : { m: sp[0], l: sp[1], a: sp[2] };
    let s;
    if (i < 2) s = egg(K, c, i === 1);
    else {
      const b = FORM[i], [, , bw, bh, by] = b, g = Math.max(0, Math.min(1, (i - 2) / 3)), w = 14 + g * 8;
      const sy = by - bh * 0.4, hx = bw + 10 + 16 * g, handY = by + (i < 6 ? 12 : 2), rx = 150 + hx, lx = 150 - hx, armC = K === 'bird' ? c.a : c.m;
      const bugWing = K === 'bug' && i >= 3 && !(T >= 0 && WING[T]) ? pair(P(`M144 ${by - 16}Q${96 - 12 * g} ${by - 92 - 20 * g} ${62 - 20 * g} ${by - 62 - 20 * g}Q${50 - 12 * g} ${by - 10} 144 ${by}Z`, c.a) + P(`M144 ${by}Q${74 - 14 * g} ${by - 4} ${80 - 14 * g} ${by + 34}Q${112 - 6 * g} ${by + 50} 146 ${by + 12}Z`, mix(c.a, '#ffffff', 0.4)) + E(84 - 14 * g, by - 46 - 10 * g, 9, 10, c.l, NS)) : '';
      const legs = both(limb(150 - bw * 0.45, by + bh * 0.5, 150 - bw * 0.5, 254, w, c.m) + E(150 - bw * 0.58, 259, w * 0.85 + (K === 'frog' ? 6 : 0), 9, T === 4 || T === 7 ? t[1] : K === 'bird' ? '#ff922b' : c.a), 150);
      const arms = both(limb(150 - bw * 0.8, sy, lx, handY, w, armC) + E(lx, handY, w * 0.66, w * 0.62, T === 3 || T === 4 || T === 6 || T === 7 ? t[1] : c.l), 150);
      const stripes = K === 'bug' ? P(`M${150 - bw * 0.93} ${by + 4}Q150 ${by + 18} ${150 + bw * 0.93} ${by + 4}L${150 + bw * 0.84} ${by + 18}Q150 ${by + 32} ${150 - bw * 0.84} ${by + 18}Z`, c.a, NS) : '';
      const body = E(150, by, bw, bh, c.m) + E(150, by + bh * 0.16, bw * 0.64, bh * 0.68, c.l, NS) + stripes;
      s = behind(i, t, b) + bugWing + tail(K, c, b, g) + legs + (T >= 0 ? `<g class="pa-item">${ITEM[T](rx, handY, lx, t)}</g>` : '') + body + outfit(i, t, b) + arms
        + headSvg(K, c, i, b, T, t);
      // 방패는 팔 앞에 보이도록 아이템의 손 부분을 다시 덮는다
      if (T === 4 || T === 7) s = s.replace(arms, '') .replace(body, arms + body);
    }
    const base = [0.72, 0.76, 0.68, 0.82, 0.88, 0.93][i] || 0.96, k = base + 0.05 * Math.min(1, Math.max(0, grow));
    return `<svg class="petart" viewBox="-10 -24 320 304" aria-hidden="true"><g transform="translate(150 270) scale(${k.toFixed(3)}) translate(-150 -270)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${E(150, 268, 74, 9, '#000', NS + ' opacity=".18"')}${s}</g></svg>`;
  };
})();
