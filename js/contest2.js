// 경시·추론 문제 더하기: 새 유형과 그림. 추리 문제는 모든 경우를 따져 답이 하나뿐일 때만 낸다
(() => {
  const { R, pick, shuffle } = MT, D = MT.D, C = D.C, INK = C.ink, RED = '#e03131', BLUE = '#1971c2';
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const CH = (q, right, wrongs, hint, steps, pic) => ({ q, ...MT.choice(right, shuffle(wrongs.slice())), hint, steps, pic });
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
  const retry = (gen, tries = 300) => () => { for (let t = 0; t < tries; t++) { const p = gen(); if (p) return p; } return null; };
  const add = (cat, bands, gen) => MT.contest.BANK.push({ cat, bands, gen });
  const LO = ['lo'], HI = ['hi'], BOTH = ['lo', 'hi'];
  // 그림 도구
  const fig = (x0, y0, w, h, inner, max) => D.svg(w, h, `<g transform="translate(${-x0} ${-y0})">${inner}</g>`, max || Math.min(w, 300));
  const box = (x, y, w, h, s, o = {}) => D.rect(x, y, w, h, { fill: o.fill || '#fff', rx: o.rx ?? 6, sw: 2.5 }) + (s === '' ? '' : D.text(x + w / 2, y + h / 2 + 1, s, { size: o.size || 20, color: s === '★' || s === '?' ? RED : INK }));
  const line = (x1, y1, x2, y2, o = {}) => D.line(x1, y1, x2, y2, { sw: 3, ...o });
  const ci = (x, y, r, fill, sw = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
  const NM = ['가은', '나래', '다온', '라희', '마루'];

  // ---------- 논리 추론 ----------
  // 비밀번호: 세 자리, 숫자는 모두 다르다. 단서마다 자리까지 맞은 수와 숫자만 맞은 수를 알려 준다
  const CODES = [];
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) if (a !== b && b !== c && a !== c) CODES.push([a, b, c]);
  const judge = (code, g) => { const hit = g.filter((x, i) => x === code[i]).length; return [hit, g.filter(x => code.includes(x)).length - hit]; };
  add('논리 추론', BOTH, retry(() => {
    const code = pick(CODES.filter(x => x[0] > 0)), clues = [];
    let left = CODES.filter(x => x[0] > 0);
    for (let t = 0; t < 40 && left.length > 1 && clues.length < 5; t++) { const g = pick(CODES), [h, n] = judge(code, g); if (h === 3 || (!h && !n && clues.some(c => !c.h && !c.n))) continue; const next = left.filter(x => { const [a, b] = judge(x, g); return a === h && b === n; }); if (next.length < left.length * 0.7) { clues.push({ g, h, n }); left = next; } }
    if (left.length !== 1 || clues.length < 3 || clues.some(c => c.h + c.n === 3)) return null;
    const say = c => (!c.h && !c.n ? '맞는 숫자가 없어요' : [c.h ? `자리까지 맞은 숫자 ${c.h}개` : '', c.n ? `숫자는 맞지만 자리가 틀린 것 ${c.n}개` : ''].filter(Boolean).join(', '));
    const gone = clues.find(c => !c.h && !c.n);
    return N(`서로 다른 숫자 3개로 된 세 자리 비밀번호가 있어요. 첫 번째 숫자는 0이 아니에요. 다음 단서를 보고 비밀번호를 구하세요.<br>${clues.map(c => `· <b>${c.g.join(' ')}</b> → ${say(c)}`).join('<br>')}<br>비밀번호는 무엇일까요?`, +code.join(''), '', gone ? `${gone.g.join(', ')}는 비밀번호에 없는 숫자예요. 이 숫자부터 지우고 생각해요.` : '맞은 숫자가 적은 단서부터 살펴보고, 가능한 자리를 표로 정리해 봐요.',
      ['가능한 숫자와 자리를 하나씩 정해 보고, 단서와 맞지 않으면 지워요.', `모든 단서에 맞는 비밀번호는 하나뿐이에요: <b>${code.join('')}</b>`]);
  }));

  // 4×4 스도쿠
  const solve = (g, lim = 2) => { let n = 0; const go = () => { if (n >= lim) return; let r = -1, c = -1, best = null; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!g[i][j]) { const can = [1, 2, 3, 4].filter(v => ok(i, j, v)); if (!best || can.length < best.length) { best = can; r = i; c = j; } } if (!best) { n++; return; } for (const v of best) { g[r][c] = v; go(); g[r][c] = 0; } };
    const ok = (i, j, v) => { for (let k = 0; k < 4; k++) if (g[i][k] === v || g[k][j] === v) return false; const a = i - (i % 2), b = j - (j % 2); return g[a][b] !== v && g[a][b + 1] !== v && g[a + 1][b] !== v && g[a + 1][b + 1] !== v; }; go(); return n; };
  const sudoku = (g, star) => fig(-4, -4, 188, 188, g.map((r, i) => r.map((v, j) => D.rect(j * 45, i * 45, 45, 45, { fill: star[0] === i && star[1] === j ? '#fff3bf' : '#fff', sw: 1.5 }) + (star[0] === i && star[1] === j ? D.text(j * 45 + 22, i * 45 + 24, '★', { color: RED, size: 22 }) : v ? D.text(j * 45 + 22, i * 45 + 24, v, { size: 22 }) : '')).join('')).join('') + [0, 90, 180].map(k => line(k, 0, k, 180, { sw: 4 }) + line(0, k, 180, k, { sw: 4 })).join(''), 190);
  add('논리 추론', BOTH, retry(() => {
    const m = shuffle([1, 2, 3, 4]), base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]], rows = [...shuffle([0, 1]), ...shuffle([2, 3])], cols = [...shuffle([0, 1]), ...shuffle([2, 3])];
    const full = rows.map(r => cols.map(c => m[base[r][c]])), g = full.map(r => r.slice()), cells = shuffle(range(0, 15)), blank = [];
    for (const k of cells) { const i = k >> 2, j = k & 3, v = g[i][j]; g[i][j] = 0; if (solve(g.map(r => r.slice())) !== 1) g[i][j] = v; else blank.push([i, j]); if (blank.length >= 10) break; }
    if (blank.length < 8) return null;
    const star = blank[0], ans = full[star[0]][star[1]];
    return N('가로줄, 세로줄, 굵은 선으로 나눈 2×2칸마다 1부터 4까지의 수가 한 번씩 들어가요. ★에 알맞은 수는 얼마일까요?', ans, '', '수가 많이 적힌 줄이나 칸부터 채워요. 한 칸에 들어갈 수 있는 수를 작게 적어 놓으면 쉬워요.',
      [`모두 채우면: ${full.map(r => r.join(' ')).join(' / ')}`, `★은 ${star[0] + 1}번째 가로줄의 ${star[1] + 1}번째 칸이므로 <b>${ans}</b>`], sudoku(g, star));
  }));

  // 양팔저울로 무게 순서 정하기
  const FR = ['🍎', '🍌', '🍇', '🍓', '🍊'];
  // a가 더 무겁다. flip이면 a를 오른쪽에 놓는다
  const scale = (x, a, b, flip) => { const X = v => (flip ? 110 - v : v); return `<g transform="translate(${x} 0)">${line(X(12), 52, X(98), 28)}${line(55, 40, 55, 88)}${line(34, 88, 76, 88)}${line(X(-2), 56, X(30), 56, { color: BLUE })}${line(X(80), 32, X(112), 32, { color: BLUE })}${D.emoji(X(14), 40, a, 24)}${D.emoji(X(96), 15, b, 24)}</g>`; };
  add('논리 추론', LO, retry(() => {
    const it = shuffle(FR).slice(0, 4), ord = shuffle(range(0, 3)), rank = []; ord.forEach((p, k) => (rank[p] = k)); // rank 0이 가장 무겁다
    const all = perms(range(0, 3)).map(o => { const r = []; o.forEach((p, k) => (r[p] = k)); return r; });
    let left = all; const cl = [];
    for (const [a, b] of shuffle([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]])) { const [h, l] = rank[a] < rank[b] ? [a, b] : [b, a], next = left.filter(r => r[h] < r[l]); if (next.length < left.length) { cl.push([h, l]); left = next; } if (left.length === 1) break; }
    if (left.length !== 1 || cl.length > 4) return null;
    const k = R(1, 2);
    return CH(`과일의 무게를 양팔저울로 비교했어요. 아래로 내려간 쪽이 더 무거워요. <b>${k === 1 ? '둘째로' : '셋째로'} 무거운</b> 과일을 골라 보세요.`, it[ord[k]], it.filter((_, i) => i !== ord[k]), '저울마다 어느 과일이 더 무거운지 쓰고, 한 줄로 이어 봐요.',
      [`저울에서 알 수 있는 것: ${cl.map(([h, l]) => `${it[h]} > ${it[l]}`).join(', ')}`, `무거운 순서: ${ord.map(i => it[i]).join(' > ')}`, `<b>${it[ord[k]]}</b>`], fig(-10, -8, cl.length > 2 ? 260 : cl.length * 130 + 4, cl.length > 2 ? 212 : 108, cl.map(([h, l], i) => `<g transform="translate(0 ${i > 1 ? 104 : 0})">${scale((i % 2) * 130, it[h], it[l], R(0, 1))}</g>`).join('')));
  }));

  // ---------- 수 퍼즐 ----------
  // 숫자 피라미드: 이웃한 두 수의 합을 위 칸에 쓴다
  const pyramid = (n, at) => fig(-4, -4, n * 56 + 8, n * 42 + 8, range(0, n - 1).map(r => range(0, r).map(c => box((n - 1 - r) * 28 + c * 56, r * 42, 56, 42, at(r, c), { rx: 0, fill: at(r, c) === '★' ? '#fff3bf' : '#fff' })).join('')).join(''));
  add('수 퍼즐', LO, () => { const x = R(2, 15), s = R(2, 15), z = R(2, 15), t = x + 2 * s + z; return N('이웃한 두 칸의 수를 더해서 바로 위 칸에 쓰는 숫자 피라미드예요. ★에 알맞은 수는 얼마일까요?', s, '', '맨 위의 수에는 ★이 두 번 더해져요.', [`맨 위의 수: ${x} + ★ + ★ + ${z} = ${t}`, `★ + ★ = ${t} − ${x} − ${z} = ${2 * s}`, `★ = <b>${s}</b>`], pyramid(3, (r, c) => (r === 0 ? t : r === 2 ? [x, '★', z][c] : ''))); });
  add('수 퍼즐', HI, () => { const [a, b, s, d] = [R(2, 20), R(2, 20), R(2, 20), R(2, 20)], t = a + 3 * b + 3 * s + d; return N('이웃한 두 칸의 수를 더해서 바로 위 칸에 쓰는 숫자 피라미드예요. ★에 알맞은 수는 얼마일까요?', s, '', '맨 아래 칸의 수들이 맨 위의 수에 각각 몇 번씩 더해지는지 알아봐요.', [`맨 위의 수: ${a} + ${b} × 3 + ★ × 3 + ${d} = ${t}`, `★ × 3 = ${t} − ${a} − ${3 * b} − ${d} = ${3 * s}`, `★ = <b>${s}</b>`], pyramid(4, (r, c) => (r === 0 ? t : r === 3 ? [a, b, '★', d][c] : ''))); });

  // 삼각형 속 숫자 규칙. 보여 준 세 개에 맞는 규칙이 하나뿐일 때만 낸다
  const RULES = [['왼쪽 수와 오른쪽 수를 더하고 위의 수를 빼요', (u, l, r) => l + r - u], ['세 수를 모두 더해요', (u, l, r) => u + l + r], ['왼쪽 수와 오른쪽 수를 곱하고 위의 수를 더해요', (u, l, r) => l * r + u], ['왼쪽 수와 오른쪽 수를 곱하고 위의 수를 빼요', (u, l, r) => l * r - u], ['왼쪽 수와 오른쪽 수의 합에 위의 수를 곱해요', (u, l, r) => (l + r) * u], ['위의 수와 왼쪽 수를 곱하고 오른쪽 수를 더해요', (u, l, r) => u * l + r]];
  add('규칙 찾기', BOTH, retry(() => {
    const [why, fn] = pick(RULES), t = range(1, 4).map(() => [R(1, 6), R(2, 9), R(2, 9)]), v = t.map(x => fn(...x));
    if (v.some(x => x < 1 || x > 99) || RULES.some(([, g]) => g !== fn && t.slice(0, 3).every((x, i) => g(...x) === v[i]))) return null;
    const tri = (i, x, y) => { const [u, l, r] = t[i]; return `<g transform="translate(${x} ${y})"><polygon points="60,24 14,100 106,100" fill="${i === 3 ? '#fff3bf' : '#e7f5ff'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${D.text(60, 10, u)}${D.text(6, 112, l)}${D.text(114, 112, r)}${D.text(60, 78, i === 3 ? '?' : v[i], { size: 22, color: i === 3 ? RED : BLUE })}</g>`; };
    return N('삼각형마다 바깥의 세 수로 안쪽의 수를 구하는 규칙이 같아요. 규칙을 찾아 ?에 알맞은 수를 구하세요.', v[3], '', '안쪽의 수가 크면 곱셈이 들어 있는지 생각해 봐요. 찾은 규칙은 세 삼각형에서 모두 확인해요.',
      [`규칙: ${why}.`, `위 ${t[3][0]}, 왼쪽 ${t[3][1]}, 오른쪽 ${t[3][2]}에 규칙을 쓰면`, `<b>${v[3]}</b>`], fig(-8, -8, 276, 262, tri(0, 0, 0) + tri(1, 136, 0) + tri(2, 0, 130) + tri(3, 136, 130)));
  }));

  // 과일 식
  add('수 퍼즐', BOTH, () => { const [a, b, c] = shuffle(FR), [x, y, z] = [R(2, 12), R(2, 12), R(2, 12)]; return N(`같은 그림은 같은 수를 나타내요. 마지막 식의 답은 얼마일까요?<br><span class="hl-b">${a} + ${a} + ${b} = ${2 * x + y}</span><br><span class="hl-b">${b} + ${b} = ${2 * y}</span><br><span class="hl-b">${c} + ${a} + ${b} = ${x + y + z}</span><br><span class="hl-b">${a} + ${c} + ${c} = □</span>`, x + 2 * z, '', '한 가지 그림만 있는 식부터 풀어요.', [`${b} = ${y}`, `${a} + ${a} = ${2 * x + y} − ${y} = ${2 * x} → ${a} = ${x}`, `${c} = ${x + y + z} − ${x} − ${y} = ${z}`, `${x} + ${z} + ${z} = <b>${x + 2 * z}</b>`]); });

  // 넓이 퍼즐
  add('도형 세기', HI, retry(() => { const [p, q] = [R(2, 9), R(2, 9)], [m, n] = [R(2, 9), R(2, 9)]; if (p === q || m === n) return null; const A = [p * m, q * m, p * n, q * n], W = 200, H = 150, x = Math.round((W * p) / (p + q)), y = Math.round((H * m) / (m + n));
    return N('큰 직사각형을 가로, 세로로 곧게 한 번씩 나누어 작은 직사각형 4개를 만들었어요. 그림에 쓴 수는 작은 직사각형의 넓이(cm²)예요. ?인 직사각형의 넓이는 몇 cm²일까요?', A[3], 'cm²', '위쪽의 두 직사각형은 세로가 같으므로, 넓이가 몇 배인지 보면 가로가 몇 배인지 알 수 있어요. 아래쪽도 똑같아요.',
      [`위쪽: 오른쪽의 넓이는 왼쪽의 ${MT.f(A[1], A[0])}배`, `아래쪽도 같으므로 ${A[2]} × ${MT.f(A[1], A[0])}`, `= <b>${A[3]} cm²</b>`], fig(-4, -4, W + 8, H + 8, D.rect(0, 0, x, y, { fill: '#e7f5ff' }) + D.rect(x, 0, W - x, y, { fill: '#fff3bf' }) + D.rect(0, y, x, H - y, { fill: '#d3f9d8' }) + D.rect(x, y, W - x, H - y, { fill: '#ffe3e3' }) + D.text(x / 2, y / 2, A[0]) + D.text((x + W) / 2, y / 2, A[1]) + D.text(x / 2, (y + H) / 2, A[2]) + D.text((x + W) / 2, (y + H) / 2, '?', { color: RED, size: 22 }))); }));

  // ---------- 경우의 수 ----------
  // 막힌 교차로를 피해 가는 가장 짧은 길
  add('경우의 수', LO, retry(() => {
    const a = R(2, 4), b = R(2, 3), bx = R(0, a), by = R(0, b); if ((!bx && !by) || (bx === a && by === b)) return null;
    const w = range(0, a).map(() => Array(b + 1).fill(0)); for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) w[x][y] = x === bx && y === by ? 0 : !x && !y ? 1 : (x ? w[x - 1][y] : 0) + (y ? w[x][y - 1] : 0);
    const v = w[a][b]; if (v < 3) return null; const s = 52, Y = y => (b - y) * s;
    return N('초록 점에서 파란 점까지 오른쪽과 위쪽으로만 가려고 해요. 🚧가 있는 곳은 지나갈 수 없어요. 갈 수 있는 길은 모두 몇 가지일까요?', v, '가지', '길이 만나는 곳마다 그곳까지 가는 방법의 수를 적어요. 왼쪽과 아래쪽에서 오는 방법의 수를 더하면 돼요. 🚧가 있는 곳은 0이에요.',
      [`파란 점의 왼쪽까지 ${w[a - 1][b]}가지, 아래쪽까지 ${w[a][b - 1]}가지`, `${w[a - 1][b]} + ${w[a][b - 1]} = <b>${v}가지</b>`], fig(-18, -18, a * s + 36, b * s + 36, range(0, b).map(y => line(0, Y(y), a * s, Y(y), { color: '#868e96' })).join('') + range(0, a).map(x => line(x * s, 0, x * s, b * s, { color: '#868e96' })).join('') + ci(0, Y(0), 8, C.green, 2) + ci(a * s, Y(b), 8, C.blue, 2) + D.emoji(bx * s, Y(by), '🚧', 24)));
  }));
  add('경우의 수', BOTH, () => { const n = R(9, 40), third = R(0, 1); return N(`씨름 대회에 ${n}명이 나왔어요. 두 명씩 겨루어 이긴 사람만 다음 경기에 나가고, 진 사람은 탈락해요. 겨룰 사람이 없으면 그 경기는 쉬고 다음 경기에 나가요. 비기는 경기는 없어요. 우승자 1명이 정해질 때까지 열리는 경기는 ${third ? '3위를 정하는 경기 1번까지 더해서 ' : ''}모두 몇 번일까요?`, n - 1 + third, '번', '한 경기가 끝날 때마다 몇 명이 탈락하는지 생각해요.', [`한 경기마다 1명이 탈락하고, 우승자를 뺀 ${n - 1}명이 탈락해야 해요.`, third ? `${n - 1} + 1 = <b>${n}번</b>` : `<b>${n - 1}번</b>`]); });

  // ---------- 생활 추론 ----------
  add('생활 추론', LO, () => { const a = R(3, 12), b = R(3, 12), c = R(2, 9), [x, y] = shuffle(NM); return N(`학생들이 한 줄로 서 있어요. ${MT.j(x, '은/는')} 앞에서 ${a}번째, ${MT.j(y, '은/는')} 뒤에서 ${b}번째에 있어요. ${MT.j(x, '이/가')} ${y}보다 앞에 있고, 두 사람 사이에 ${c}명이 있어요. 줄을 선 학생은 모두 몇 명일까요?`, a + b + c, '명', '앞쪽, 가운데, 뒤쪽으로 나누어 빠뜨리거나 두 번 세지 않게 세어요.', [`${x}까지 ${a}명, 두 사람 사이에 ${c}명, ${y}부터 뒤까지 ${b}명`, `${a} + ${c} + ${b} = <b>${a + b + c}명</b>`], fig(-6, -26, 292, 78, ci(84, 20, 12, '#ffa8a8') + ci(204, 20, 12, '#74c0fc') + D.text(84, -10, x, { size: 14 }) + D.text(204, -10, y, { size: 14 }) + D.text(38, 20, '…') + D.text(144, 20, `${c}명`, { size: 15, color: RED }) + D.text(248, 20, '…') + D.text(12, 20, '앞', { size: 14 }) + D.text(274, 20, '뒤', { size: 14 }) + D.text(48, 44, `앞에서 ${a}번째`, { size: 13, color: BLUE }) + D.text(234, 44, `뒤에서 ${b}번째`, { size: 13, color: BLUE }))); });
  add('거꾸로 풀기', BOTH, retry(() => { const k = R(12, 30), x = R(3, 9), y = R(3, 9), z = R(3, 9), [a, b, c] = NM, A = k + x - z, B = k + y - x, G = k + z - y; if (Math.min(A, B, G) < 4 || new Set([A, B, G]).size < 3) return null; const who = R(0, 2), v = [A, B, G][who];
    return N(`${a}, ${b}, ${MT.j(c, '이/가')} 구슬을 가지고 있어요. ${MT.j(a, '은/는')} ${b}에게 ${x}개, ${MT.j(b, '은/는')} ${c}에게 ${y}개, ${MT.j(c, '은/는')} ${a}에게 ${z}개를 주었더니 세 사람의 구슬이 모두 ${k}개씩이 되었어요. 처음에 ${MT.j([a, b, c][who], '이/가')} 가지고 있던 구슬은 몇 개일까요?`, v, '개', '준 구슬은 다시 더하고, 받은 구슬은 다시 빼요.', [`${[a, b, c][who]}: 준 구슬 ${[x, y, z][who]}개, 받은 구슬 ${[z, x, y][who]}개`, `${k} + ${[x, y, z][who]} − ${[z, x, y][who]} = <b>${v}개</b>`]); }));
  add('생활 추론', BOTH, retry(() => { const m = R(2, 5), n = R(m + 4, 25), go = Math.ceil((n - 1) / (m - 1)), v = 2 * go - 1; return N(`${n}명이 한 번에 ${m}명까지 탈 수 있는 배 한 척으로 강을 건너려고 해요. 배를 다시 가져오려면 매번 한 명이 배를 타고 돌아와야 해요. 모두 건너려면 배가 강을 적어도 몇 번 건너야 할까요? (가는 것과 돌아오는 것을 각각 1번으로 세요)`, v, '번', `${m}명이 건너가고 한 명이 돌아오면 ${m - 1}명이 건넌 셈이에요. 마지막에는 돌아오지 않아도 돼요.`, [`갈 때마다 ${m}명씩 타면, 한 번 갔다 올 때마다 ${m - 1}명이 줄어요. 마지막에는 ${m}명까지 한꺼번에 건너요.`, `가는 횟수는 ${go}번, 돌아오는 횟수는 ${go - 1}번`, `${go} + ${go - 1} = <b>${v}번</b>`]); }));
  add('생활 추론', HI, () => { const k = R(2, 4), n = R(3 ** (k - 1) + 1, 3 ** k); return N(`똑같이 생긴 금화 ${n}개 중 1개는 가벼운 가짜예요. 진짜 금화의 무게는 모두 같아요. 추 없이 양팔저울만 써서 가짜를 반드시 찾으려면, 운이 가장 나쁠 때 저울을 적어도 몇 번 써야 할까요?`, k, '번', '금화를 세 묶음으로 나누고 두 묶음을 비교하면, 가짜가 들어 있는 묶음을 한 번에 알 수 있어요.', [`저울을 1번 쓰면 3개까지, 2번 쓰면 9개까지, 3번 쓰면 27개까지${k > 3 ? ', 4번 쓰면 81개까지' : ''} 찾을 수 있어요.`, `${n}개는 ${3 ** (k - 1)}개보다 많고 ${3 ** k}개 이하이므로 <b>${k}번</b>`]); });
  add('생활 추론', BOTH, retry(() => { const s = R(2, 6), a = R(3, 8), b = R(a + 2, 20); return N(`일정한 빠르기로 움직이는 엘리베이터가 있어요. 1층에서 ${a}층까지 쉬지 않고 올라가는 데 ${s * (a - 1)}초가 걸려요. 1층에서 ${b}층까지 쉬지 않고 올라가는 데는 몇 초가 걸릴까요?`, s * (b - 1), '초', `1층에서 ${a}층까지는 ${a}층이 아니라 ${a - 1}층만큼 올라가요.`, [`한 층을 올라가는 데 ${s * (a - 1)} ÷ ${a - 1} = ${s}초`, `1층에서 ${b}층까지는 ${b - 1}층만큼 올라가요: ${s} × ${b - 1} = <b>${s * (b - 1)}초</b>`], fig(-8, -8, 150, 128, range(0, 3).map(k => D.rect(0, k * 28, 60, 28, { fill: k === 3 ? '#fff3bf' : '#fff' }) + D.text(30, k * 28 + 15, `${4 - k}층`, { size: 14 })).join('') + D.arrow(82, 98, 82, 14, { color: RED }) + D.text(112, 56, '3층만큼', { size: 14, color: RED }))); }));

  // ---------- 처음에 만든 유형에 그림 넣기 (문제 글에 나온 숫자로만 그린다) ----------
  const PICS = [
    [/정사각형 모눈에서 찾을 수 있는/, ([n]) => { const s = Math.min(34, 190 / n); return fig(-4, -4, n * s + 8, n * s + 8, range(0, n - 1).map(i => range(0, n - 1).map(j => D.rect(i * s, j * s, s, s, { fill: '#e7f5ff' })).join('')).join('')); }],
    [/성냥개비로 작은 정사각형을/, () => fig(-40, -8, 180, 76, range(0, 1).map(i => D.rect(i * 44 + 6, 0, 44, 44, { fill: '#fff9db', stroke: '#e8590c', sw: 4 })).join('') + D.text(50, 58, '예) 가로 2개, 세로 1줄', { size: 13, color: '#868e96' }))],
    [/원 위에 점 \d+개가/, ([n]) => fig(-92, -92, 184, 184, ci(0, 0, 78, 'none', 2) + range(0, n - 1).map(k => ci(Math.round(78 * Math.cos((2 * Math.PI * k) / n - Math.PI / 2) * 10) / 10, Math.round(78 * Math.sin((2 * Math.PI * k) / n - Math.PI / 2) * 10) / 10, 6, C.red, 2)).join(''))],
    [/우물 바닥에 달팽이가/, ([h, u, d]) => fig(-70, -12, 190, 164, line(0, 0, 0, 140) + line(60, 0, 60, 140) + line(0, 140, 60, 140) + D.emoji(30, 126, '🐌', 24) + D.arrow(18, 106, 18, 30, { color: RED }) + D.arrow(44, 40, 44, 76, { color: BLUE }) + D.text(-32, 70, `${h}m`, {}) + D.text(92, 34, `낮 ${u}m`, { size: 13, color: RED }) + D.text(92, 76, `밤 ${d}m`, { size: 13, color: BLUE }))],
    [/계단을 한 번에 1칸 또는 2칸/, () => fig(-34, -14, 232, 128, `<polyline points="0,100 36,100 36,76 72,76 72,52 108,52 108,28 144,28" fill="none" stroke="${INK}" stroke-width="4"/>` + D.arrow(14, 88, 48, 62, { color: RED }) + D.arrow(58, 60, 122, 14, { color: BLUE }) + D.text(8, 56, '1칸', { size: 14, color: RED }) + D.text(68, 18, '2칸', { size: 14, color: BLUE }) + D.text(168, 28, '…', {}))],
    [/마주 보고 달려와요/, (n) => fig(-6, -26, 292, 78, D.rect(0, 0, 100, 26, { fill: '#ffc9c9', rx: 6 }) + D.rect(180, 0, 100, 26, { fill: '#a5d8ff', rx: 6 }) + D.arrow(104, 13, 134, 13, { color: RED }) + D.arrow(176, 13, 146, 13, { color: BLUE }) + D.text(50, -12, `${n[0]}m`, { size: 14 }) + D.text(230, -12, `${n[3]}m`, { size: 14 }) + D.text(50, 42, `1초에 ${n[2]}m`, { size: 13, color: RED }) + D.text(230, 42, `1초에 ${n[5]}m`, { size: 13, color: BLUE }))],
    [/연못 둘레에/, ([, d]) => fig(-112, -84, 224, 176, `<ellipse cx="0" cy="4" rx="66" ry="46" fill="#a5d8ff" stroke="${INK}" stroke-width="3"/>` + range(5, 8).map(k => D.emoji(Math.round(90 * Math.cos((Math.PI * k) / 4)), Math.round(4 + 66 * Math.sin((Math.PI * k) / 4)), '🌳', 22)).join('') + D.text(-88, 4, '⋮', {}) + D.text(62, 56, '⋰', {}) + D.text(0, 4, `${d}m 간격`, { size: 14, color: RED }))],
    [/저울이 평평할 때/, ([a, , b, , c]) => fig(-8, -10, 250, 118, [['●', a, '▲'], ['▲', b, '■'], ['■', c, '★']].map(([x, n, y], k) => { const Y = k * 36; return line(0, Y + 26, 100, Y + 26, { color: BLUE }) + line(134, Y + 26, 234, Y + 26, { color: BLUE }) + D.text(50, Y + 10, range(1, n).map(() => x).join(' '), { size: 19 }) + D.text(117, Y + 14, '=', { size: 20 }) + D.text(184, Y + 10, y, { size: 22, color: RED }); }).join(''))],
  ];
  const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  for (const b of MT.contest.BANK) {
    const gen = b.gen;
    b.gen = () => {
      const p = gen();
      if (!p || p.pic || /<svg|<table/.test(p.q)) return p;
      const t = plain(p.q), e = PICS.find(x => x[0].test(t));
      if (!e) return p;
      try { const s = e[1]((t.match(/\d+(?:\.\d+)?/g) || []).map(Number)); if (!/NaN|undefined/.test(s)) p.pic = s; } catch { /* 그림 없이도 풀 수 있다 */ }
      return p;
    };
  }
  MT.contest.PICS = PICS;
})();
