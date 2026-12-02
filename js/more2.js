// 기본 5단계의 문제 유형 늘리기. 원래 문제도 그대로 나온다. more.js 다음, top/pics.js 앞에서 불러온다
(() => {
  const { R, pick, shuffle, f, round, gcd, lcm } = MT, D = MT.D, J = MT.j;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const V = (q, fields, answer, hint, steps, pic) => ({ q, type: 'multi', fields, answer, hint, steps, pic });
  const CH = (q, right, wrongs, hint, steps, pic) => ({ q, ...MT.choice(right, shuffle(wrongs.slice())), hint, steps, pic });
  const range = (a, b, ok = () => true) => { const o = []; for (let x = a; x <= b; x++) if (ok(x)) o.push(x); return o; };
  const some = (a, n) => shuffle(a.slice()).slice(0, n);
  const sum = a => a.reduce((x, y) => x + y, 0);
  // gens는 단계를 받아 문제를 만든다. 조건에 맞지 않으면 null을 돌려주고 다시 만든다
  const mix = (id, lvls, rate, ...gens) => {
    const def = MT.units[id], orig = def.problem;
    def.problem = function (lvl) {
      if (lvls.includes(lvl) && Math.random() < rate) for (let k = 0; k < 40; k++) { const p = pick(gens)(lvl); if (p) return p; }
      return orig.call(this, lvl);
    };
  };

  // ======================================================================
  // 식 하나를 계산하는 단계: 원래 문제의 식을 가져와 다른 모양의 문제로 바꾼다
  // ======================================================================
  const TAG = '<span class="frac"><span class="fn">';
  const val = p => (p.type === 'number' ? p.answer : p.type === 'fraction' ? p.answer[0] / p.answer[1] : p.answer[0] + p.answer[1] / p.answer[2]);
  const show = p => (p.type === 'number' ? String(p.answer) : p.type === 'fraction' ? f(...p.answer) : MT.mf(...p.answer));
  // 실수로 나올 만한 틀린 답
  const slip = p => {
    if (p.type === 'fraction') { const [n, d] = p.answer, m = R(0, 1) && n > 1 ? n - 1 : n + 1; return m >= d ? (n > 1 ? f(n - 1, d) : null) : f(m, d); }
    if (p.type === 'mixed') { const [w, n, d] = p.answer; return R(0, 1) || n < 2 ? MT.mf(w + 1, n, d) : MT.mf(w, n - 1, d); }
    const a = p.answer, dot = (String(a).split('.')[1] || '').length, u = 10 ** -dot;
    const x = round(a + pick(dot ? [u, -u, u * 10, -u * 10] : a > 99 ? [10, -10, 100, 1] : a > 20 ? [1, -1, 10, -10] : [1, -1, 2]), 6);
    return x > 0 ? String(x) : null;
  };
  // 단원의 원래 문제에서 '식 = □' 모양을 뽑는다. 풀이는 원래 풀이를 그대로 쓴다
  const source = (orig, lvl) => {
    for (let k = 0; k < 60; k++) {
      const p = orig(lvl), q = p.q.replace(/^계산해 보세요\.<br>/, '').replace(/^<span class="hl-b">([\s\S]*)<\/span>$/, '$1');
      if (!/ = □$/.test(q) || /□[\s\S]*□|[가-힣]/.test(q) || !['number', 'fraction', 'mixed'].includes(p.type)) continue;
      return { p, s: q.replace(/ = □$/, ''), v: val(p), a: show(p) };
    }
    return null;
  };
  const many = (orig, lvl, n) => { const o = []; for (let k = 0; k < 40 && o.length < n; k++) { const e = source(orig, lvl); if (!e) return null; if (o.every(x => Math.abs(x.v - e.v) > 1e-9 && x.s !== e.s)) o.push(e); } return o.length === n ? o : null; };
  const line = e => `${e.s} = ${e.a}`;
  const CALC = [
    (o, l) => { const e = many(o, l, 3); if (!e) return null; const big = R(0, 1), t = e.slice().sort((a, b) => (big ? b.v - a.v : a.v - b.v))[0]; return CH(`계산 결과가 <b>가장 ${big ? '큰' : '작은'}</b> 것을 골라 보세요.`, t.s, e.filter(x => x !== t).map(x => x.s), '식을 하나씩 계산해서 결과를 비교해요.', ['세 식을 차례로 계산해요.', ...e.map(line), `가장 ${big ? '큰' : '작은'} 것: <b>${t.s}</b>`]); },
    (o, l) => { const e = many(o, l, 4); if (!e) return null; const k = R(0, 3), w = slip(e[k].p); if (!w || w === e[k].a) return null; const t = e.map((x, i) => `${x.s} = ${i === k ? w : x.a}`); return CH('계산이 <b>틀린</b> 것을 골라 보세요.', t[k], t.filter((_, i) => i !== k), '식을 하나씩 다시 계산해서 적힌 답과 비교해 봐요.', ['네 식을 차례로 다시 계산해요.', ...e[k].p.steps.filter(s => !/<table|<svg/.test(s)), `틀린 식: <b>${t[k]}</b>, 바르게 계산하면 ${line(e[k])}`]); },
    (o, l) => { const e = source(o, l); if (!e) return null; const k = R(0, 2), w = k === 1 ? e.a : slip(e.p); if (!w) return null; const wv = k === 1 ? e.v : num(w); if (wv === null || (k !== 1 && Math.abs(wv - e.v) < 1e-9)) return null; const sg = k === 1 ? '=' : e.v > wv ? '&gt;' : '&lt;'; return CH(`○ 안에 알맞은 것을 골라 보세요.<br><span class="hl-b">${e.s} ○ ${w}</span>`, sg, ['&gt;', '=', '&lt;'].filter(x => x !== sg), '먼저 왼쪽 식을 계산한 다음, 오른쪽 수와 크기를 비교해요.', [...e.p.steps.filter(s => !/<table|<svg/.test(s)), `${line(e)}이므로 알맞은 것은 <b>${sg}</b>`]); },
    (o, l) => { const e = many(o, l, 3); if (!e) return null; const t = e[0]; return CH(`계산 결과가 <b>${t.a}</b>인 식을 골라 보세요.`, t.s, e.slice(1).map(x => x.s), '어림해 보고, 가까운 식부터 정확하게 계산해 봐요.', ['세 식을 차례로 계산해요.', ...e.map(line), `<b>${t.s}</b>`]); },
    (o, l) => { const e = many(o, l, 2); if (!e || e.some(x => x.p.type !== 'number')) return null; const [a, b] = e.sort((x, y) => y.v - x.v), dv = round(a.v - b.v, 6); if (dv > 9999 || String(dv).length > 7) return null; return N(`두 식을 계산한 결과의 <b>차</b>를 구해 보세요.<br><span class="hl-b">${a.s}</span><br><span class="hl-b">${b.s}</span>`, dv, '', '두 식을 각각 계산한 다음, 큰 수에서 작은 수를 빼요.', [line(a), line(b), `${a.a} − ${b.a} = <b>${dv}</b>`]); },
  ];
  // 화면에 적은 수를 다시 값으로
  const num = h => { if (!h.includes(TAG)) return +h; const m = h.match(/^(\d*)<span class="frac"><span class="fn">(\d+)<\/span><span class="fd">(\d+)<\/span><\/span>$/); return m ? +(m[1] || 0) + m[2] / m[3] : null; };

  const WHO = ['지호', '서연', '하준', '수아', '민서', '도윤'];
  // 자연수 식 하나를 생활 속 문제로 바꾼다: [알맞은 수인지, 문제 글, 단위]
  const INT = {
    '+': [
      (a, b) => ['', `도서관에 동화책이 ${a}권, 과학책이 ${b}권 있어요. 책은 모두 몇 권일까요?`, '권'],
      (a, b) => ['', `${J(pick(WHO), '은/는')} 줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 이틀 동안 줄넘기를 모두 몇 번 했을까요?`, '번'],
      (a, b) => ['', `빨간 구슬이 ${a}개 있고, 파란 구슬은 빨간 구슬보다 ${b}개 더 많아요. 파란 구슬은 몇 개일까요?`, '개'],
      (a, b) => ['', `붙임딱지를 친구에게 ${a}장 주었더니 ${b}장이 남았어요. 처음에 있던 붙임딱지는 몇 장일까요?`, '장'],
      (a, b) => ['', `어떤 수에서 ${a}를 뺐더니 ${b}가 되었어요. 어떤 수는 얼마일까요?`, ''],
    ],
    '−': [
      (a, b) => ['', `색종이 ${a}장 중에서 ${b}장을 썼어요. 남은 색종이는 몇 장일까요?`, '장'],
      (a, b) => ['', `과수원에 사과가 ${a}개, 배가 ${b}개 있어요. 사과는 배보다 몇 개 더 많을까요?`, '개'],
      (a, b) => ['', `도토리를 모두 ${a}개 모으려고 해요. 지금까지 ${b}개를 모았어요. 앞으로 몇 개를 더 모아야 할까요?`, '개'],
      (a, b) => ['', `빨간 구슬이 ${a}개 있고, 파란 구슬은 빨간 구슬보다 ${b}개 더 적어요. 파란 구슬은 몇 개일까요?`, '개'],
      (a, b) => ['', `어떤 수에 ${b}를 더했더니 ${a}가 되었어요. 어떤 수는 얼마일까요?`, ''],
    ],
    '×': [
      (a, b) => [a < 400, `달걀이 한 상자에 ${a}개씩 ${b}상자 있어요. 달걀은 모두 몇 개일까요?`, '개'],
      (a, b) => [a < 400 && b < 100, `${J(pick(WHO), '은/는')} 줄넘기를 하루에 ${a}번씩 ${b}일 동안 했어요. 줄넘기를 모두 몇 번 했을까요?`, '번'],
      (a, b) => [a < 60, `버스 한 대에 ${a}명씩 탔어요. 버스 ${b}대에 탄 사람은 모두 몇 명일까요?`, '명'],
      (a, b) => [a > 9 && a < 400 && b < 100, `공책 한 권은 ${a}쪽이에요. 공책 ${b}권은 모두 몇 쪽일까요?`, '쪽'],
      (a, b) => [a < 100, `강당에 의자를 한 줄에 ${a}개씩 ${b}줄로 놓았어요. 의자는 모두 몇 개일까요?`, '개'],
    ],
    '÷': [
      (a, b) => ['', `색종이 ${a}장을 ${b}명이 똑같이 나누어 가지면 한 명이 몇 장씩 가질까요?`, '장'],
      (a, b) => ['', `구슬 ${a}개를 한 주머니에 ${b}개씩 담으면 주머니는 몇 개 필요할까요?`, '개'],
      (a, b) => ['', `${a}쪽짜리 책을 매일 ${b}쪽씩 읽으면 모두 읽는 데 며칠이 걸릴까요?`, '일'],
      (a, b) => ['', `길이가 ${a} cm인 리본을 ${b} cm씩 자르면 몇 도막이 될까요?`, '도막'],
      (a, b) => ['', `어떤 수에 ${b}를 곱했더니 ${a}가 되었어요. 어떤 수는 얼마일까요?`, ''],
    ],
  };
  // 분수와 소수의 식: A, B는 화면에 적을 수, a와 b는 자연수인지
  const REAL = {
    '+': [
      (A, B) => [true, `주스가 ${A} L, 우유가 ${B} L 있어요. 모두 몇 L일까요?`, 'L'],
      (A, B) => [true, `길이가 ${A} m인 끈과 ${B} m인 끈을 겹치지 않게 이었어요. 이은 끈의 길이는 몇 m일까요?`, 'm'],
      (A, B) => [true, `감자를 ${A} kg, 고구마를 ${B} kg 캤어요. 캔 감자와 고구마는 모두 몇 kg일까요?`, 'kg'],
      (A, B) => [true, `집에서 학교까지는 ${A} km, 학교에서 공원까지는 ${B} km예요. 집에서 학교를 지나 공원까지 가는 거리는 몇 km일까요?`, 'km'],
    ],
    '−': [
      (A, B) => [true, `물이 ${A} L 있었는데 ${B} L를 마셨어요. 남은 물은 몇 L일까요?`, 'L'],
      (A, B) => [true, `길이가 ${A} m인 리본에서 ${B} m를 잘라 썼어요. 남은 리본은 몇 m일까요?`, 'm'],
      (A, B) => [true, `수박은 ${A} kg이고 멜론은 ${B} kg이에요. 수박은 멜론보다 몇 kg 더 무거울까요?`, 'kg'],
      (A, B) => [true, `산책길은 모두 ${A} km예요. 지금까지 ${B} km를 걸었다면 남은 길은 몇 km일까요?`, 'km'],
      (A, B) => [true, `들이가 ${A} L인 물통에 물이 ${B} L 들어 있어요. 물을 몇 L 더 부으면 가득 찰까요?`, 'L'],
    ],
    '×': [
      (A, B, a, b) => [b, `주스가 한 병에 ${A} L씩 들어 있어요. 주스 ${B}병은 모두 몇 L일까요?`, 'L'],
      (A, B, a, b) => [b, `리본을 한 사람에게 ${A} m씩 나누어 주려고 해요. ${B}명에게 나누어 주려면 리본은 모두 몇 m 필요할까요?`, 'm'],
      (A, B, a, b) => [b, `길이가 ${A} cm인 막대가 ${B}개 있어요. 막대를 겹치지 않게 모두 이으면 몇 cm일까요?`, 'cm'],
      (A, B, a) => [!a, `1 m의 무게가 ${A} kg인 막대가 있어요. 이 막대 ${B} m의 무게는 몇 kg일까요?`, 'kg'],
      (A, B, a, b) => [!a && !b, `가로가 ${A} m, 세로가 ${B} m인 직사각형 모양 천의 넓이는 몇 m²일까요?`, 'm²'],
      (A, B, a, b) => [a && !b, `쌀이 ${A} kg 있어요. 콩의 무게는 쌀의 무게의 ${B}배예요. 콩의 무게는 몇 kg일까요?`, 'kg'],
      (A, B) => [true, `1분에 물이 ${A} L씩 나오는 수도가 있어요. 이 수도로 ${B}분 동안 물을 받으면 모두 몇 L일까요?`, 'L'],
    ],
    '÷': [
      (A, B, a, b) => [b, `물 ${A} L를 ${B}명이 똑같이 나누어 마셨어요. 한 명이 마신 물은 몇 L일까요?`, 'L'],
      (A, B, a, b) => [b, `길이가 ${A} m인 철사를 똑같이 ${B}도막으로 잘랐어요. 한 도막은 몇 m일까요?`, 'm'],
      (A, B, a, b) => [b, `똑같은 책 ${B}권의 무게가 ${A} kg이에요. 책 한 권의 무게는 몇 kg일까요?`, 'kg'],
      (A, B) => [true, `넓이가 ${A} m²인 직사각형의 가로가 ${B} m예요. 세로는 몇 m일까요?`, 'm'],
      (A, B, a, b) => [!b, `막대 ${B} m의 무게가 ${A} kg이에요. 이 막대 1 m의 무게는 몇 kg일까요?`, 'kg'],
      (A, B, a, b) => [!b, `벽 ${B} m²를 칠하는 데 페인트 ${A} L가 들어요. 벽 1 m²를 칠하는 데 드는 페인트는 몇 L일까요?`, 'L'],
    ],
  };
  const story = (orig, lvl) => {
    const e = source(orig, lvl), m = e && e.s.match(/^(\S(?:[^+−×÷]*\S)?) ([+−×÷]) (\S(?:[^+−×÷]*\S)?)$/);
    if (!m || /[()]/.test(e.s)) return null;
    const [, A, op, B] = m, a = /^\d+$/.test(A), b = /^\d+$/.test(B);
    if (a && b && Number.isInteger(e.v)) {
      const [ok, q, unit] = pick(INT[op])(+A, +B);
      return ok === false ? null : told(e, op, q, unit, '');
    }
    const [ok, q, unit] = pick(REAL[op])(A, B, a, b);
    return ok ? told(e, op, q, unit, unit && ' ') : null;
  };
  const told = (e, op, q, unit, gap) => ({ ...e.p, q, unit, pic: undefined, hint: `구하는 것을 식으로 나타내면 ${{ '+': '덧셈식', '−': '뺄셈식', '×': '곱셈식', '÷': '나눗셈식' }[op]}이에요.`,
    steps: [`식: ${e.s}`, ...e.p.steps.filter(s => !/<svg|^답:/.test(s)), `답: <b>${e.a}${gap}${unit}</b>`] });
  // 단원의 lvls 단계에 새 유형을 섞는다. from은 식을 가져올 단계(없으면 같은 단계)
  const calcMix = (id, lvls, rate, from = {}) => {
    const def = MT.units[id], first = def.problem;
    // 소수 단원에서 5 × 2처럼 소수가 하나도 없는 식이 나오면 다시 만든다
    if (/decmul|decdiv/.test(id)) def.problem = function (lvl) { for (let k = 0; ; k++) { const p = first.call(this, lvl); if (k > 20 || !/^\d+ [×÷] \d+ = □$/.test(p.q) || !Number.isInteger(p.answer)) return p; } };
    // 원래 문제가 자기 자신을 다시 부를 때에도 새 유형이 섞이지 않게 한다
    const raw = Object.assign(Object.create(def), { problem: def.problem }), orig = l => raw.problem(l);
    mix(id, lvls, rate, ...CALC.map(g => l => g(orig, from[l] ?? l)), ...Array(4).fill(l => story(orig, from[l] ?? l)));
  };
  calcMix('g2-addsub', [0, 2, 3], 0.5);
  calcMix('g3-addsub3', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g3-mul1', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g3-mul2', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g3-divrem', [2], 0.65);
  calcMix('g4-muldiv', [0, 1, 2], 0.65);
  calcMix('g4-fracadd', [0, 1, 2, 3, 4], 0.65, { 4: 2 });
  calcMix('g4-decimal', [2, 3, 4], 0.6, { 4: 3 });
  calcMix('g5-mixed', [0, 1, 2, 3, 4], 0.6);
  calcMix('g5-fracadd2', [0, 1, 2, 3, 4], 0.65);
  calcMix('g5-fracmul', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g5-decmul', [0, 1, 2, 3, 4], 0.65);
  calcMix('g6-fracdiv1', [2, 3, 4], 0.65);
  calcMix('g6-decdiv1', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g6-fracdiv2', [0, 1, 2, 3, 4], 0.65, { 4: 3 });
  calcMix('g6-decdiv2', [0, 1, 2], 0.65);

  // ======================================================================
  // 자리 값과 큰 수 (2학년, 4학년)
  // ======================================================================
  const PN = ['일', '십', '백', '천', '만', '십만', '백만', '천만'];
  // 자리 수가 n인 수, 그중 lo자리부터 hi자리까지를 바꾸는 문제
  const placeGens = n => {
    const rnd = () => R(10 ** (n - 1), 10 ** n - 1), dg = (x, k) => Math.floor(x / 10 ** k) % 10;
    return [
      () => { const x = rnd(), k = R(1, n - 2), p = 10 ** k, up = R(0, 1), y = up ? x + p : x - p; if (y < 10 ** (n - 1) || y >= 10 ** n) return null; return N(`${x}보다 ${p} ${up ? '큰' : '작은'} 수는 얼마일까요?`, y, '', `${PN[k]}의 자리 숫자가 어떻게 바뀌는지 생각해요.`, [`${PN[k]}의 자리 숫자가 1만큼 ${up ? '커져요' : '작아져요'}.${dg(x, k) === (up ? 9 : 0) ? ` ${PN[k + 1]}의 자리 숫자도 함께 바뀌어요.` : ''}`, `${x} ${up ? '+' : '−'} ${p} = <b>${y}</b>`]); },
      () => { const k = R(1, n - 2), p = 10 ** k * (n > 4 ? R(1, 3) : 1), a = rnd(), h = R(1, 3); if (a + 4 * p >= 10 ** n) return null; const s = range(0, 4).map(i => (i === h ? '□' : a + i * p)); return N(`규칙에 따라 뛰어 세었어요. □에 알맞은 수를 써 보세요.<br><span class="hl-b">${s.join(' – ')}</span>`, a + h * p, '', '이웃한 두 수를 비교해서 얼마씩 커지는지 찾아요.', [`${p}씩 커져요.`, `${a + (h - 1) * p} + ${p} = <b>${a + h * p}</b>`]); },
      () => { const k = R(1, n - 2), p = 10 ** k * (n > 4 ? R(1, 5) : 1), a = rnd(); if (a + 3 * p >= 10 ** n) return null; return N(`얼마씩 뛰어 세었는지 써 보세요.<br><span class="hl-b">${range(0, 3).map(i => a + i * p).join(' – ')}</span>`, p, '', '이웃한 두 수의 차를 구해요.', [`${a + p} − ${a} = ${p}`, `<b>${p}</b>씩 뛰어 세었어요.`]); },
      () => { const d = R(1, 9), ks = some(range(0, n - 1), 3); const xs = ks.map(k => { for (let t = 0; t < 200; t++) { const c = range(0, n - 1).map(i => (i === k ? d : R(i === n - 1 ? 1 : 0, 9))); if (c.filter(v => v === d).length === 1) return +c.reverse().join(''); } return 0; }); if (xs.includes(0)) return null; const top = Math.max(...ks), r = xs[ks.indexOf(top)]; return CH(`숫자 <b>${d}</b>${MT.p(d, '이/가')} 나타내는 값이 가장 큰 수를 골라 보세요.`, String(r), xs.filter(x => x !== r).map(String), `숫자 ${J(d, '이/가')} 어느 자리에 있는지 찾아요. 왼쪽에 있는 자리일수록 나타내는 값이 커요.`, [...xs.map((x, i) => `${x}: ${PN[ks[i]]}의 자리 → ${d * 10 ** ks[i]}`), `<b>${r}</b>`]); },
      () => { const a = rnd(), k = R(0, n - 2), set = [...new Set([a, a + 10 ** k, a - 10 ** k, a + 10 ** Math.min(n - 1, k + 1)])].filter(x => x >= 10 ** (n - 1) && x < 10 ** n).slice(0, 3); if (set.length < 3) return null; const s = set.slice().sort((x, y) => x - y); return CH('세 수 중에서 <b>둘째로 큰</b> 수를 골라 보세요.', String(s[1]), [String(s[0]), String(s[2])], '높은 자리 숫자부터 차례로 비교해요.', [`작은 수부터 쓰면 ${s.join(', ')}`, `둘째로 큰 수: <b>${s[1]}</b>`]); },
      () => { const a = rnd(), k = R(0, n - 2), b = pick([a + 10 ** k, a - 10 ** k, a]); if (b < 10 ** (n - 1) || b >= 10 ** n) return null; const sg = a === b ? '=' : a > b ? '&gt;' : '&lt;'; return CH(`○ 안에 알맞은 것을 골라 보세요.<br><span class="hl-b">${a} ○ ${b}</span>`, sg, ['&gt;', '=', '&lt;'].filter(x => x !== sg), '높은 자리 숫자부터 차례로 비교해요. 같으면 다음 자리를 봐요.', [a === b ? '모든 자리의 숫자가 같아요.' : `높은 자리부터 비교하면 ${Math.max(a, b)}이 더 커요.`, `<b>${sg}</b>`]); },
    ];
  };
  mix('g2-num3', [2, 3, 4], 0.65, ...placeGens(3));
  mix('g2-num4', [2, 3, 4], 0.65, ...placeGens(4));
  mix('g4-bignum', [2], 0.6, ...placeGens(6));
  mix('g4-bignum', [4], 0.6, ...placeGens(7));
  mix('g4-bignum', [0], 0.6,
    () => { const a = R(1, 9), b = R(1, 9) * 100 + R(0, 99); return N(`만이 ${a * 10 + b % 10}개, 일이 ${b}개인 수를 써 보세요.`, (a * 10 + (b % 10)) * 10000 + b, '', '만이 몇 개인지 먼저 쓰고, 나머지 네 자리를 써요. 빈 자리에는 0을 써요.', [`만이 ${a * 10 + b % 10}개 → ${a * 10 + b % 10}0000`, `${a * 10 + b % 10}0000 + ${b} = <b>${(a * 10 + (b % 10)) * 10000 + b}</b>`]); },
    () => { const p = pick([1, 10, 100, 1000]), k = 10000 / p; return N(`10000은 ${p}${MT.p(p, '이/가')} 몇 개인 수일까요?`, k, '개', '10000에는 0이 4개 있어요.', [`${p} × ${k} = 10000`, `<b>${k}개</b>`]); },
    () => { const p = pick([1, 10, 100, 1000, 2000, 3000]); return N(`10000은 ${10000 - p}보다 얼마나 더 큰 수일까요?`, p, '', `${10000 - p}에서 얼마를 더하면 10000이 되는지 생각해요.`, [`10000 − ${10000 - p} = <b>${p}</b>`]); },
    () => { const a = R(2, 9), b = R(0, 9), c = R(1, 9), d = R(0, 9); const v = a * 10000 + b * 1000 + c * 100 + d * 10; return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${v} = ${a * 10000} + ${b * 1000} + □ + ${d * 10}</span>`, c * 100, '', '각 자리 숫자가 나타내는 값의 합으로 나타낸 식이에요.', [`백의 자리 숫자는 ${c}예요.`, `${c}가 나타내는 값: <b>${c * 100}</b>`]); },
  );

  // ======================================================================
  // 2학년
  // ======================================================================
  const THING = [['연필', '✏️'], ['칫솔', '🪥'], ['열쇠', '🔑'], ['크레파스', '🖍️']];
  mix('g2-cm', [0, 1], 0.6,
    () => { const a = R(1, 6), n = R(2, 8), [t] = pick(THING); return N(`${t}의 한쪽 끝이 자의 눈금 ${a}에, 다른 쪽 끝이 눈금 ${a + n}에 있어요. ${t}의 길이는 몇 cm일까요?`, n, 'cm', `눈금 ${a}부터 눈금 ${a + n}까지 1 cm가 몇 번 들어가는지 세어요.`, [`${a + n} − ${a} = <b>${n} cm</b>`]); },
    () => { const n = R(2, 9); return N(`1 cm가 ${n}번 들어가는 길이는 몇 cm일까요?`, n, 'cm', '1 cm가 1번이면 1 cm, 2번이면 2 cm예요.', [`1 cm가 ${n}번 → <b>${n} cm</b>`]); },
    () => { const x = some(range(2, 12), 3), w = ['빨간 끈', '노란 끈', '파란 끈'], big = R(0, 1), k = x.indexOf(big ? Math.max(...x) : Math.min(...x)); return CH(`빨간 끈은 ${x[0]} cm, 노란 끈은 ${x[1]} cm, 파란 끈은 ${x[2]} cm예요. 가장 <b>${big ? '긴' : '짧은'}</b> 끈을 골라 보세요.`, w[k], w.filter((_, i) => i !== k), 'cm 앞의 수를 비교해요.', [`${x.slice().sort((a, b) => a - b).join(' < ').replace(/</g, '&lt;')}`, `<b>${w[k]}</b>`]); });
  mix('g2-cm', [2, 3, 4], 0.6,
    () => { const a = R(2, 9), n = R(2, 5), t = pick(['블록', '나무 막대', '리본 조각']); return N(`길이가 ${a} cm인 ${t} ${n}개를 겹치지 않게 한 줄로 이었어요. 이은 길이는 몇 cm일까요?`, a * n, 'cm', `${a}를 ${n}번 더해요.`, [`${Array(n).fill(a).join(' + ')} = <b>${a * n} cm</b>`]); },
    () => { const r = R(10, 40), d = R(1, 5), up = R(0, 1); return N(`실제 길이가 ${r} cm인 리본을 약 ${up ? r + d : r - d} cm로 어림했어요. 어림한 길이와 실제 길이의 차는 몇 cm일까요?`, d, 'cm', '더 긴 길이에서 더 짧은 길이를 빼요.', [`${up ? r + d : r} − ${up ? r : r - d} = <b>${d} cm</b>`]); },
    () => { const a = R(20, 60), b = R(5, 19); return N(`길이가 ${a} cm인 색 테이프를 두 도막으로 잘랐어요. 한 도막이 ${b} cm라면 다른 도막은 몇 cm일까요?`, a - b, 'cm', '전체 길이에서 한 도막의 길이를 빼요.', [`${a} − ${b} = <b>${a - b} cm</b>`]); },
    () => { const a = R(10, 40), b = R(3, 20), up = R(0, 1); if (!up && a <= b) return null; return N(`지팡이는 ${a + 40} cm이고, 우산은 지팡이보다 ${b} cm 더 ${up ? '길어요' : '짧아요'}. 우산은 몇 cm일까요?`, a + 40 + (up ? b : -b), 'cm', up ? '더 길다고 했으니 더해요.' : '더 짧다고 했으니 빼요.', [`${a + 40} ${up ? '+' : '−'} ${b} = <b>${a + 40 + (up ? b : -b)} cm</b>`]); });
  const cmT = (m, c) => `${m} m ${c} cm`, sgn = (a, b) => (a === b ? '=' : a > b ? '&gt;' : '&lt;');
  // 두 양을 비교하는 문제. A와 B는 화면에 적을 말, a와 b는 값
  const cmp = (A, B, a, b, hint, steps) => { const s = sgn(a, b); return CH(`○ 안에 알맞은 것을 골라 보세요.<br><span class="hl-b">${A} ○ ${B}</span>`, s, ['&gt;', '=', '&lt;'].filter(x => x !== s), hint, [...steps, `<b>${s}</b>`]); };
  mix('g2-meter', [0, 1], 0.6,
    () => { const m = R(1, 8), c = R(1, 99); return N(`${m} m보다 ${c} cm 더 긴 길이는 몇 cm일까요?`, m * 100 + c, 'cm', '1 m는 100 cm예요.', [`${m} m = ${m * 100} cm`, `${m * 100} + ${c} = <b>${m * 100 + c} cm</b>`]); },
    () => { const m = R(1, 8), c = R(1, 9) * 10 + R(1, 9), b = pick([m * 100 + c, m * 100 + (c % 10) * 10 + Math.floor(c / 10), m * 100 + c + 10]); return cmp(cmT(m, c), `${b} cm`, m * 100 + c, b, '왼쪽 길이를 cm로 바꾸어 비교해요.', [`${cmT(m, c)} = ${m * 100 + c} cm`, `${m * 100 + c} cm와 ${b} cm를 비교해요.`]); },
    () => { const n = R(2, 9); return N(`10 cm가 ${n * 10}번이면 몇 m일까요?`, n, 'm', '10 cm가 10번이면 100 cm = 1 m예요.', [`10 cm가 ${n * 10}번 → ${n * 100} cm`, `${n * 100} cm = <b>${n} m</b>`]); },
    () => { const c = R(101, 899), k = R(1, 99); if ((c % 100) + k >= 100) return null; return V(`${c} cm보다 ${k} cm 더 긴 길이는 몇 m 몇 cm일까요?`, ['m', 'cm'], [Math.floor((c + k) / 100), (c + k) % 100], '먼저 더한 다음 100 cm를 1 m로 바꾸어요.', [`${c} + ${k} = ${c + k} cm`, `<b>${cmT(Math.floor((c + k) / 100), (c + k) % 100)}</b>`]); });
  mix('g2-meter', [2, 3], 0.6,
    l => { const a = R(2, 6), b = R(10, 50), c = R(1, a - 1), d = R(5, l === 2 ? 45 : b - 1); if (d < 5) return null; const up = l === 2, x = a * 100 + b + (up ? 1 : -1) * (c * 100 + d); const [q, h] = up ? pick([[`길이가 ${cmT(a, b)}인 끈과 ${cmT(c, d)}인 끈을 겹치지 않게 이었어요. 이은 끈의 길이는 몇 m 몇 cm일까요?`, 'm는 m끼리, cm는 cm끼리 더해요.'], [`빨간 리본은 ${cmT(a, b)}이고, 파란 리본은 빨간 리본보다 ${cmT(c, d)} 더 길어요. 파란 리본은 몇 m 몇 cm일까요?`, 'm는 m끼리, cm는 cm끼리 더해요.']]) : pick([[`길이가 ${cmT(a, b)}인 끈에서 ${cmT(c, d)}를 잘라 썼어요. 남은 끈은 몇 m 몇 cm일까요?`, 'm는 m끼리, cm는 cm끼리 빼요.'], [`칠판의 긴 쪽은 ${cmT(a, b)}이고 짧은 쪽은 ${cmT(c, d)}예요. 긴 쪽은 짧은 쪽보다 몇 m 몇 cm 더 길까요?`, 'm는 m끼리, cm는 cm끼리 빼요.']]);
      return V(q, ['m', 'cm'], [Math.floor(x / 100), x % 100], h, [`cm끼리: ${b} ${up ? '+' : '−'} ${d} = ${up ? b + d : b - d}`, `m끼리: ${a} ${up ? '+' : '−'} ${c} = ${up ? a + c : a - c}`, `<b>${cmT(Math.floor(x / 100), x % 100)}</b>`]); });
  mix('g2-time', [0, 1], 0.55,
    l => { const step = l === 0 ? 5 : 1, t = some(range(0, 143), 4).map(k => [R(1, 12), (k * step) % 60]); if (new Set(t.map(x => x.join())).size < 4) return null; const [h, m] = t[0], c = t.map(x => D.clock(...x, { maxW: 130 })); return CH(`<b>${h}시${m ? ` ${m}분` : ''}</b>${m ? '을' : '를'} 나타내는 시계를 골라 보세요.`, c[0], c.slice(1), '짧은바늘로 몇 시인지, 긴바늘로 몇 분인지 읽어요.', [m ? `긴바늘이 ${m}분을 가리키고, 짧은바늘은 ${h}과 ${h % 12 + 1} 사이에 있는 시계예요.` : `긴바늘이 12를, 짧은바늘이 ${h}를 가리키는 시계예요.`, `${c[0]}`, `<b>${h}시${m ? ` ${m}분` : ''}</b>`]); },
    l => { const k = R(2, 11), s = l === 0 ? 0 : R(1, 4); return N(s ? `시계의 긴바늘이 숫자 ${k}에서 작은 눈금으로 ${s}칸 더 간 곳을 가리켜요. 몇 분을 나타낼까요?` : `시계의 긴바늘이 숫자 ${k}를 가리키면 몇 분을 나타낼까요?`, k * 5 + s, '분', '긴바늘이 숫자 1을 가리키면 5분, 작은 눈금 한 칸은 1분이에요.', [`숫자 ${k} → ${k} × 5 = ${k * 5}분`, s ? `${k * 5} + ${s} = <b>${k * 5 + s}분</b>` : `<b>${k * 5}분</b>`]); },
    () => { const h = R(2, 12), b = pick([5, 10, 15]); return V(`${h}시 ${b}분 전은 몇 시 몇 분일까요?`, ['시', '분'], [h - 1, 60 - b], `${h}시가 되려면 ${b}분이 더 지나야 해요.`, [`${h}시에서 ${b}분을 거꾸로 세어요.`, `<b>${h - 1}시 ${60 - b}분</b>`]); });
  mix('g2-mulintro', [0, 1], 0.55,
    () => { const a = R(2, 6), b = R(2, 6); return N(`${a}씩 ${b}묶음은 모두 얼마일까요?`, a * b, '', `${J(a, '을/를')} ${b}번 더해요.`, [`${Array(b).fill(a).join(' + ')} = <b>${a * b}</b>`]); },
    () => { const a = R(2, 6), b = R(2, 5); return N(`${a * b}${MT.p(a * b, '은/는')} ${a}의 몇 배일까요?`, b, '배', `${a * b}를 ${a}씩 묶으면 몇 묶음인지 세어요.`, [`${Array(b).fill(a).join(' + ')} = ${a * b}`, `<b>${b}배</b>`]); },
    () => { const a = R(2, 6), b = R(2, 5), k = R(2, 5); if (a * b % k || k === a || a * b / k < 2) return null; return N(`사탕을 ${a}개씩 묶으면 ${b}묶음이 돼요. 같은 사탕을 ${k}개씩 묶으면 몇 묶음이 될까요?`, (a * b) / k, '묶음', '먼저 사탕이 모두 몇 개인지 구해요.', [`사탕은 ${a} × ${b} = ${a * b}개`, `${k}씩 ${(a * b) / k}묶음이 ${a * b}개 → <b>${(a * b) / k}묶음</b>`]); });
  mix('g2-mul', [2, 3, 4], 0.55,
    () => { const a = R(2, 9), b = R(1, 8); return N(`${a} × ${b + 1}${MT.p(b + 1, '은/는')} ${a} × ${b}보다 얼마나 더 클까요?`, a, '', `${a}단에서는 곱하는 수가 1씩 커지면 곱은 얼마씩 커지나요?`, [`${a} × ${b} = ${a * b}, ${a} × ${b + 1} = ${a * (b + 1)}`, `${a * (b + 1)} − ${a * b} = <b>${a}</b>`]); },
    () => { const a = R(2, 9), b = R(2, 9); if (a === b) return null; const w = some(range(2, 9).flatMap(x => range(2, 9).filter(y => x * y !== a * b).map(y => `${x} × ${y}`)), 3); return CH(`${a} × ${b}와 곱이 같은 것을 골라 보세요.`, `${b} × ${a}`, w, '곱하는 두 수의 순서를 바꾸어도 곱은 같아요.', [`${a} × ${b} = ${a * b}`, `${b} × ${a} = ${a * b}`, `<b>${b} × ${a}</b>`]); },
    () => { const a = R(2, 9), b = R(2, 8); return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a} × ${b} + ${a} = ${a} × □</span>`, b + 1, '', `${a}씩 ${b}묶음에 한 묶음을 더했어요.`, [`${a}씩 ${b}묶음 + ${a}씩 1묶음 = ${a}씩 ${b + 1}묶음`, `<b>${b + 1}</b>`]); },
    () => { const a = R(2, 9), b = R(2, 9), [q, u] = pick([[`꽃 한 송이에 꽃잎이 ${a}장씩 있어요. 꽃 ${b}송이의 꽃잎은 모두 몇 장일까요?`, '장'], [`한 모둠에 ${a}명씩 ${b}모둠이 있어요. 모두 몇 명일까요?`, '명'], [`책을 하루에 ${a}쪽씩 ${b}일 동안 읽었어요. 모두 몇 쪽을 읽었을까요?`, '쪽'], [`지호는 ${a}살이에요. 할머니의 나이는 지호 나이의 ${b}배예요. 할머니는 몇 살일까요?`, '살']]); if (u === '살' && (a * b < 50 || a * b > 90 || a < 7)) return null; return N(q, a * b, u, '몇씩 몇 묶음인지 생각하고 곱셈식을 써요.', [`${a} × ${b} = <b>${a * b}${u}</b>`]); });
  mix('g2-pattern', [1], 0.6,
    () => { const d = R(2, 6), a = R(30, 60); return N(`규칙을 찾아 다음 수를 써 보세요.<br><span class="hl-b">${range(0, 3).map(k => a - k * d).join(', ')}, □</span>`, a - 4 * d, '', '이번에는 수가 작아지고 있어요. 얼마씩 작아지나요?', [`${d}씩 작아져요.`, `${a - 3 * d} − ${d} = <b>${a - 4 * d}</b>`]); },
    () => { const d = R(2, 6), a = R(1, 20), k = R(1, 3); return N(`규칙을 찾아 □에 알맞은 수를 써 보세요.<br><span class="hl-b">${range(0, 4).map(i => (i === k ? '□' : a + i * d)).join(' – ')}</span>`, a + k * d, '', '이웃한 두 수를 보고 얼마씩 커지는지 찾아요.', [`${d}씩 커져요.`, `${a + (k - 1) * d} + ${d} = <b>${a + k * d}</b>`]); },
    () => { const c = some(range(1, 9), R(2, 3)), n = R(6, 8), s = range(0, n).map(i => c[i % c.length]); return N(`되풀이되는 규칙을 찾아 다음 수를 써 보세요.<br><span class="hl-b">${s.slice(0, n).join(', ')}, □</span>`, s[n], '', '어떤 수들이 되풀이되는지 묶어 봐요.', [`${c.join(', ')}${MT.p(c[c.length - 1], '이/가')} 되풀이돼요.`, `<b>${s[n]}</b>`]); });
  mix('g2-pattern', [2, 3], 0.5,
    l => { const a = R(2, 9); return l === 3 ? N(`곱셈표에서 ${a}단의 수는 오른쪽으로 갈수록 몇씩 커질까요?`, a, '', `${a}단의 수를 차례로 써 봐요.`, [`${range(1, 4).map(k => a * k).join(', ')}, …`, `<b>${a}</b>씩 커져요.`]) : null; },
    l => { const a = R(5, 14), n = range(1, 9).filter(x => a - x >= 1 && a - x <= 9).length; return l === 2 ? N(`1부터 9까지의 수로 만든 덧셈표에서 ${a}${MT.p(a, '은/는')} 모두 몇 번 나올까요?`, n, '번', `더해서 ${J(a, '이/가')} 되는 두 수를 모두 찾아요. 순서가 다르면 다른 칸이에요.`, [range(1, 9).filter(x => a - x >= 1 && a - x <= 9).map(x => `${x} + ${a - x}`).join(', '), `<b>${n}번</b>`]) : null; },
    l => { const mul = l === 3, a = some(range(2, 9), 3).sort((x, y) => x - y), b = some(range(2, 9), 3).sort((x, y) => x - y), r = R(0, 2), c = R(0, 2), op = (x, y) => (mul ? x * y : x + y); return N(`${mul ? '곱셈' : '덧셈'}표에서 <b>?</b>에 알맞은 수를 써 보세요.`, op(b[r], a[c]), '', `왼쪽 수와 위쪽 수를 ${mul ? '곱해요' : '더해요'}.`, [`${b[r]} ${mul ? '×' : '+'} ${a[c]} = <b>${op(b[r], a[c])}</b>`], D.table([mul ? '×' : '+', ...a], b.map((y, i) => [y, ...a.map((x, k) => (i === r && k === c ? '<b class="hl">?</b>' : op(y, x)))]))); });

  // ======================================================================
  // 그래프와 표: 같은 그림에서 여러 가지를 묻는다
  // ======================================================================
  // o: { what: '학생 수', kind: '과일', many: '가지', unit: '명', ask: '무엇' }
  const graphQ = (make, o) => {
    const start = l => { const d = make(l); return { ...d, list: d.names.map((n, i) => `${n} ${d.v[i]}${o.unit}`).join(', ') }; }, w = J(o.what, '이/가'), read = d => `그래프나 표에서 읽은 수: ${d.list}`;
    return [
      l => { const d = start(l), k = R(0, d.v.length - 1); if (d.v.filter(x => x === d.v[k]).length > 1) return null; return CH(`${w} ${d.v[k]}${o.unit}인 ${J(o.kind, '은/는')} ${o.ask}일까요?`, d.names[k], d.names.filter((_, i) => i !== k), `${o.kind}마다 ${J(o.what, '을/를')} 읽어 봐요.`, [read(d), `<b>${d.names[k]}</b>`], d.pic); },
      l => { const d = start(l), [a, b] = some(range(0, d.v.length - 1), 2); return N(`${J(d.names[a], '과/와')} ${d.names[b]}의 ${J(o.what, '을/를')} 더하면 몇 ${o.unit}일까요?`, d.v[a] + d.v[b], o.unit, '두 수를 각각 읽고 더해요.', [`${d.names[a]}: ${d.v[a]}${o.unit}, ${d.names[b]}: ${d.v[b]}${o.unit}`, `${d.v[a]} + ${d.v[b]} = <b>${d.v[a] + d.v[b]}${o.unit}</b>`], d.pic); },
      l => { const d = start(l), x = pick(d.v), n = d.v.filter(y => y > x).length; if (!n) return null; return N(`${w} ${x}${o.unit}보다 많은 ${J(o.kind, '은/는')} 모두 몇 ${o.many}일까요?`, n, o.many, `${x}${o.unit}보다 많은 것에 표시하면서 세어요. ${x}${o.unit}인 것은 넣지 않아요.`, [read(d), `${d.names.filter((_, i) => d.v[i] > x).join(', ')} → <b>${n}${o.many}</b>`], d.pic); },
      l => { const d = start(l), hi = Math.max(...d.v), lo = Math.min(...d.v); if (hi === lo) return null; return N(`${w} 가장 많은 ${J(o.kind, '과/와')} 가장 적은 ${o.kind}의 ${J(o.what, '은/는')} 몇 ${o.unit} 차이 날까요?`, hi - lo, o.unit, '가장 큰 수와 가장 작은 수를 찾아 빼요.', [read(d), `${hi} − ${lo} = <b>${hi - lo}${o.unit}</b>`], d.pic); },
      l => { const d = start(l), s = [...new Set(d.v)].sort((a, b) => b - a); if (d.v.filter(x => x === s[1]).length > 1 || d.v.filter(x => x === s[0]).length > 1) return null; const k = d.v.indexOf(s[1]); return CH(`${w} <b>둘째로 많은</b> ${J(o.kind, '은/는')} ${o.ask}일까요?`, d.names[k], d.names.filter((_, i) => i !== k), '많은 것부터 차례로 써 봐요.', [read(d), `많은 것부터: ${d.names.slice().sort((a, b) => d.v[d.names.indexOf(b)] - d.v[d.names.indexOf(a)]).join(', ')}`, `<b>${d.names[k]}</b>`], d.pic); },
    ];
  };
  const differ4 = (a, b, k = 1) => some(range(a, b), 4).map(x => x * k);
  const FRUIT = ['사과', '바나나', '포도', '딸기'], SPORT = ['축구', '야구', '농구', '수영'], TOWN = ['가 마을', '나 마을', '다 마을', '라 마을'];
  mix('g2-table', [1], 0.65, ...graphQ(() => { const v = differ4(1, 9); return { names: FRUIT, v, pic: D.table(['과일', ...FRUIT], [['학생 수(명)', ...v]]) }; }, { what: '학생 수', kind: '과일', many: '가지', unit: '명', ask: '무엇' }));
  mix('g2-table', [2, 3, 4], 0.65, ...graphQ(() => { const v = differ4(1, 6); return { names: FRUIT, v, pic: D.oGraph(FRUIT, v) }; }, { what: '학생 수', kind: '과일', many: '가지', unit: '명', ask: '무엇' }));
  mix('g3-data', [1, 2, 3, 4], 0.65, ...graphQ(() => { const v = differ4(11, 45); return { names: TOWN, v, pic: D.pictureGraph(TOWN.map((t, i) => [t, v[i]]), { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' }) }; }, { what: '사과 수', kind: '마을', many: '곳', unit: '상자', ask: '어디' }));
  mix('g4-bar', [0, 1, 2, 3, 4], 0.6, ...graphQ(l => { const k = l >= 3 ? 2 : 1, v = differ4(1, 10, k); return { names: SPORT, v, pic: D.barGraph(SPORT, v, { unit: '명', step: k }) }; }, { what: '학생 수', kind: '운동', many: '가지', unit: '명', ask: '무엇' }));
  const HOUR = ['9시', '10시', '11시', '12시', '1시', '2시'];
  const temp = () => { for (;;) { const v = [R(5, 12)]; for (let k = 1; k < 6; k++) v.push(Math.min(22, Math.max(2, v[k - 1] + R(-3, 5)))); if (new Set(v).size >= 5) return { v, pic: D.lineGraph(HOUR, v, { unit: '°C', step: 2 }), list: HOUR.map((h, i) => `${h} ${v[i]}°C`).join(', ') }; } };
  mix('g4-line', [0, 1, 2, 3, 4], 0.6,
    () => { const d = temp(), k = R(0, 5); if (d.v.filter(x => x === d.v[k]).length > 1) return null; return CH(`기온이 ${d.v[k]}°C인 시각을 골라 보세요.`, HOUR[k], HOUR.filter((_, i) => i !== k), '세로 눈금에서 기온을 찾고, 같은 높이에 있는 점을 찾아요.', [`읽은 기온: ${d.list}`, `<b>${HOUR[k]}</b>`], d.pic); },
    () => { const d = temp(), hi = Math.max(...d.v), lo = Math.min(...d.v); return N('가장 높은 기온과 가장 낮은 기온의 차는 몇 °C일까요?', hi - lo, '°C', '가장 높은 점과 가장 낮은 점의 기온을 읽어요.', [`가장 높은 기온 ${hi}°C, 가장 낮은 기온 ${lo}°C`, `${hi} − ${lo} = <b>${hi - lo}°C</b>`], d.pic); },
    () => { const d = temp(), up = R(0, 1), n = d.v.slice(1).filter((x, i) => (up ? x > d.v[i] : x < d.v[i])).length; if (!n) return null; return N(`그래프에서 1시간 동안 기온이 <b>${up ? '올라간' : '내려간'}</b> 곳은 모두 몇 군데일까요?`, n, '군데', `선분이 오른쪽 ${up ? '위로' : '아래로'} 기울어진 곳을 세어요.`, [`읽은 기온: ${d.list}`, `${d.v.slice(1).map((x, i) => [x, i]).filter(([x, i]) => (up ? x > d.v[i] : x < d.v[i])).map(([, i]) => `${HOUR[i]}~${HOUR[i + 1]}`).join(', ')} → <b>${n}군데</b>`], d.pic); },
    () => { const d = temp(), x = pick(d.v), n = d.v.filter(y => y > x).length; if (!n) return null; return N(`기온이 ${x}°C보다 높았던 때는 잰 시각 중에서 모두 몇 번일까요?`, n, '번', `${x}°C보다 높은 곳에 있는 점을 세어요. ${x}°C인 점은 넣지 않아요.`, [`읽은 기온: ${d.list}`, `<b>${n}번</b>`], d.pic); });
  const ACT = ['게임', '운동', '독서', '음악'];
  const parts = () => { for (;;) { const a = some([10, 15, 20, 25, 30, 35, 40, 45], 4); if (sum(a) === 100) return a; } };
  mix('g6-graphs', [0, 1, 2, 3], 0.5,
    l => { const v = parts(), [a, b] = some([0, 1, 2, 3], 2), band = l % 2 === 0; return N(`${J(ACT[a], '과/와')} ${J(ACT[b], '이/가')} 차지하는 비율을 더하면 몇 %일까요?`, v[a] + v[b], '%', '두 항목의 백분율을 읽고 더해요.', [`${ACT[a]} ${v[a]}%, ${ACT[b]} ${v[b]}%`, `${v[a]} + ${v[b]} = <b>${v[a] + v[b]}%</b>`], band ? D.bandGraph(ACT.map((x, i) => [x, v[i]])) : D.circleGraph(ACT.map((x, i) => [x, v[i]]))); },
    l => { const v = parts(), s = v.slice().sort((x, y) => y - x), k = v.indexOf(s[1]), band = l % 2 === 0; return CH('차지하는 비율이 <b>둘째로 큰</b> 항목은 무엇일까요?', ACT[k], ACT.filter((_, i) => i !== k), '백분율이 큰 것부터 차례로 써 봐요.', [`큰 것부터: ${s.map(x => `${ACT[v.indexOf(x)]} ${x}%`).join(', ')}`, `<b>${ACT[k]}</b>`], band ? D.bandGraph(ACT.map((x, i) => [x, v[i]])) : D.circleGraph(ACT.map((x, i) => [x, v[i]]))); },
    l => { if (l < 2) return null; const v = parts(), [a, b] = some([0, 1, 2, 3], 2).sort((x, y) => v[y] - v[x]), n = R(1, 6) * 100; return N(`학생 ${n}명이 좋아하는 활동을 조사한 원그래프예요. ${J(ACT[a], '을/를')} 좋아하는 학생은 ${J(ACT[b], '을/를')} 좋아하는 학생보다 몇 명 더 많을까요?`, (n * (v[a] - v[b])) / 100, '명', '두 비율의 차가 몇 %인지 구하고, 전체 학생 수에 곱해요.', [`비율의 차: ${v[a]} − ${v[b]} = ${v[a] - v[b]}%`, `${n} × ${f(v[a] - v[b], 100)} = <b>${(n * (v[a] - v[b])) / 100}명</b>`], D.circleGraph(ACT.map((x, i) => [x, v[i]]))); });

  // 수를 우리말로 읽기: 305 → 삼백오
  const KD = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const say = n => [3, 2, 1, 0].map(k => { const d = Math.floor(n / 10 ** k) % 10; return d ? (d === 1 && k ? '' : KD[d]) + ['', '십', '백', '천'][k] : ''; }).join('');
  for (const [id, lo, hi] of [['g2-num3', 101, 999], ['g2-num4', 1001, 9999]]) mix(id, [0], 0.6,
    () => { const n = R(lo, hi); return N(`다음을 수로 써 보세요.<br><span class="hl-b">${say(n)}</span>`, n, '', '읽지 않은 자리에는 0을 써요.', [`${say(n)} → 천, 백, 십, 일의 자리에 맞추어 써요.`, `<b>${n}</b>`]); },
    () => { const n = R(lo, hi), s = String(n), w = [...new Set([say(+(s[0] + [...s.slice(1)].reverse().join(''))), say(n + 10), say(n - 100 > lo ? n - 100 : n + 100)])].filter(x => x !== say(n)); if (w.length < 2) return null; return CH(`<b>${n}</b>${MT.p(n, '을/를')} 바르게 읽은 것을 골라 보세요.`, say(n), w, '높은 자리부터 차례로 읽어요. 숫자가 0인 자리는 읽지 않고, 1은 자리만 읽어요. 단, 일의 자리의 1은 일로 읽어요.', [`${n}의 숫자를 높은 자리부터 차례로 읽어요.`, `<b>${say(n)}</b>`]); },
    () => { const n = R(lo, hi), d = [...String(n)].map(Number), u = d.map((_, i) => 10 ** (d.length - 1 - i)); return N(`다음이 나타내는 수를 써 보세요.<br><span class="hl-b">${d.map((x, i) => `${u[i]}이 ${x}개`).join(', ')}</span>`, n, '', '0개인 자리에는 0을 써요.', [d.map((x, i) => x * u[i]).join(' + '), `<b>${n}</b>`]); });
  mix('g2-table', [0], 0.5, ...graphQ(() => { const v = differ4(1, 9); return { names: FRUIT, v, pic: D.table(['과일', ...FRUIT], [['학생 수(명)', ...v]]) }; }, { what: '학생 수', kind: '과일', many: '가지', unit: '명', ask: '무엇' }).slice(0, 2));
  mix('g2-classify', [3], 0.6,
    () => { const kinds = some([['사과', '🍎'], ['바나나', '🍌'], ['포도', '🍇'], ['귤', '🍊']], 3), n = some(range(2, 7), 3), big = R(0, 1), k = n.indexOf(big ? Math.max(...n) : Math.min(...n)); return CH(`과일을 종류별로 분류했을 때 가장 <b>${big ? '많은' : '적은'}</b> 과일을 골라 보세요.<br>${shuffle(kinds.flatMap(([, e], i) => Array(n[i]).fill(e))).join(' ')}`, kinds[k][0], kinds.filter((_, i) => i !== k).map(x => x[0]), '종류마다 세어서 수를 비교해요.', [kinds.map((x, i) => `${x[0]} ${n[i]}개`).join(', '), `<b>${kinds[k][0]}</b>`]); },
    () => { const c = some(['빨간색', '노란색', '파란색', '초록색'], 3), n = [R(2, 9), R(2, 9), R(2, 9)], all = sum(n), k = R(0, 2); return N(`단추 ${all}개를 색깔별로 분류했어요. ${c.filter((_, i) => i !== k).map(x => `${x} 단추가 ${n[c.indexOf(x)]}개`).join(', ')}이고 나머지는 모두 ${c[k]} 단추예요. ${c[k]} 단추는 몇 개일까요?`, n[k], '개', '전체 단추 수에서 나머지 두 색깔의 단추 수를 빼요.', [`${all} − ${n.filter((_, i) => i !== k).join(' − ')} = <b>${n[k]}개</b>`]); });

  // ======================================================================
  // 3학년
  // ======================================================================
  mix('g3-frac', [0], 0.5,
    () => { const d = R(3, 10), n = R(1, d - 1); return { q: `전체를 똑같이 ${d}로 나눈 것 중의 ${J(n, '을/를')} 분수로 써 보세요.`, type: 'fraction', answer: [n, d], hint: '똑같이 나눈 수는 분모에, 그중 몇인지는 분자에 써요.', steps: [`분모: ${d}, 분자: ${n}`, `<b>${f(n, d)}</b>`] }; },
    () => { const d = R(4, 10), n = R(3, d - 1); return N(`${f(n, d)}${MT.p(n, '은/는')} ${f(1, d)}이 몇 개인 수일까요?`, n, '개', `${f(1, d)}이 2개이면 ${f(2, d)}예요.`, [`${f(n, d)} = ${f(1, d)}이 ${n}개`, `<b>${n}개</b>`]); },
    () => { const d = R(3, 10), n = R(2, d - 1); return N(`피자를 똑같이 ${d}조각으로 나누었어요. 전체의 ${f(n, d)}만큼 먹으려면 몇 조각을 먹어야 할까요?`, n, '조각', `전체의 ${f(1, d)}은 1조각이에요.`, [`${f(n, d)}은 ${d}조각 중의 ${n}조각`, `<b>${n}조각</b>`]); });
  mix('g3-plane', [3], 0.6,
    () => { const a = R(3, 25); return N(`한 변이 ${a} cm인 정사각형의 네 변의 길이의 합은 몇 cm일까요?`, 4 * a, 'cm', '정사각형은 네 변의 길이가 모두 같아요.', [`${a} + ${a} + ${a} + ${a} = <b>${4 * a} cm</b>`]); },
    () => { const a = R(8, 25), b = R(2, 6); return N(`직사각형의 가로는 ${a} cm이고, 세로는 가로보다 ${b} cm 더 짧아요. 이 직사각형의 네 변의 길이의 합은 몇 cm일까요?`, 2 * (2 * a - b), 'cm', '세로의 길이를 먼저 구해요.', [`세로: ${a} − ${b} = ${a - b} cm`, `${a} + ${a - b} + ${a} + ${a - b} = <b>${2 * (2 * a - b)} cm</b>`]); },
    () => { const a = R(5, 20), b = R(3, 15); if (a === b) return null; return N(`직사각형 ㄱㄴㄷㄹ에서 변 ㄱㄴ은 ${b} cm, 변 ㄴㄷ은 ${a} cm예요. 변 ㄷㄹ과 변 ㄱㄹ의 길이의 합은 몇 cm일까요?`, a + b, 'cm', '직사각형은 마주 보는 두 변의 길이가 같아요.', [`변 ㄷㄹ = 변 ㄱㄴ = ${b} cm, 변 ㄱㄹ = 변 ㄴㄷ = ${a} cm`, `${b} + ${a} = <b>${a + b} cm</b>`]); });
  mix('g3-div', [0, 1, 2, 3, 4], 0.6,
    l => { const b = R(2, l < 2 ? 5 : 9), q = R(2, l < 2 ? 6 : 9), a = b * q; if (b === q) return null; return CH(`곱셈식 ${b} × ${q} = ${a}${MT.p(a, '을/를')} 나눗셈식으로 바르게 나타낸 것을 골라 보세요.`, `${a} ÷ ${b} = ${q}`, [`${a} ÷ ${b} = ${q + 1}`, `${b} ÷ ${q} = ${a}`, `${q} ÷ ${b} = ${a}`], '곱셈식의 곱이 나눗셈식에서는 나누어지는 수가 돼요.', [`${b} × ${q} = ${a} → ${a} ÷ ${b} = ${q}, ${a} ÷ ${q} = ${b}`, `<b>${a} ÷ ${b} = ${q}</b>`]); },
    l => { const b = R(2, l < 2 ? 5 : 9), q = R(2, l < 2 ? 6 : 9); return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${b * q} ÷ □ = ${q}</span>`, b, '', `${q}에 어떤 수를 곱하면 ${b * q}이 되는지 생각해요.`, [`□ × ${q} = ${b * q}`, `<b>${b}</b>`]); },
    l => { const b = R(2, l < 2 ? 5 : 9), q = R(2, l < 2 ? 6 : 9), a = b * q; const [t, u] = pick([[`귤 ${a}개를 한 봉지에 ${b}개씩 담으면 몇 봉지가 될까요?`, '봉지'], [`학생 ${a}명이 ${b}줄로 똑같이 서면 한 줄에 몇 명씩 서게 될까요?`, '명'], [`길이가 ${a} cm인 끈을 ${b} cm씩 자르면 몇 도막이 될까요?`, '도막'], [`색종이 ${a}장을 ${b}명이 똑같이 나누어 가지면 한 명이 몇 장씩 가질까요?`, '장']]); return N(t, q, u, `${b}단 곱셈구구에서 ${a}이 되는 것을 찾아요.`, [`${a} ÷ ${b} = □ → ${b} × □ = ${a}`, `<b>${q}${u}</b>`]); },
    l => { const e = range(0, 2).map(() => { const b = R(2, 9), q = R(2, 9); return [`${b * q} ÷ ${b}`, q]; }); if (new Set(e.map(x => x[1])).size < 3 || l < 1) return null; const big = R(0, 1), t = e.slice().sort((x, y) => (big ? y[1] - x[1] : x[1] - y[1]))[0]; return CH(`계산 결과가 <b>가장 ${big ? '큰' : '작은'}</b> 것을 골라 보세요.`, t[0], e.filter(x => x !== t).map(x => x[0]), '나눗셈을 하나씩 계산해서 몫을 비교해요.', ['세 나눗셈의 몫을 차례로 구해요.', ...e.map(x => `${x[0]} = ${x[1]}`), `<b>${t[0]}</b>`]); },
    l => { const b = R(2, 5), q = R(2, 5); if (l > 2) return null; return N(`${b * q}에서 ${b}씩 몇 번 빼면 0이 될까요?`, q, '번', `${b * q}에서 ${b}를 차례로 빼 봐요.`, [`${b * q}${` − ${b}`.repeat(q)} = 0`, `<b>${q}번</b> → ${b * q} ÷ ${b} = ${q}`]); });
  mix('g3-divrem', [1, 3, 4], 0.6,
    () => { const d = R(3, 9); return CH(`어떤 수를 ${d}${MT.p(d, '으로/로')} 나누었을 때 <b>나머지가 될 수 없는</b> 수를 골라 보세요.`, String(d), some(range(0, d - 1), 3).map(String), '나머지는 나누는 수보다 항상 작아요.', [`나머지가 될 수 있는 수: 0부터 ${d - 1}까지`, `<b>${d}</b>`]); },
    l => { const e = range(0, 2).map(() => { const b = R(3, 9), q = R(l === 1 ? 2 : 11, l === 1 ? 9 : 99 / b), r = R(0, b - 1); return [`${b * q + r} ÷ ${b}`, r, q]; }); if (new Set(e.map(x => x[1])).size < 3 || e.some(x => x[2] < 2)) return null; const t = e.slice().sort((x, y) => y[1] - x[1])[0]; return CH('<b>나머지가 가장 큰</b> 나눗셈을 골라 보세요.', t[0], e.filter(x => x !== t).map(x => x[0]), '나눗셈을 하나씩 계산해서 나머지를 비교해요.', ['세 나눗셈의 나머지를 차례로 구해요.', ...e.map(x => `${x[0]} = ${x[2]} … ${x[1]}`), `<b>${t[0]}</b>`]); },
    l => { const b = R(3, 9), q = R(l === 1 ? 3 : 8, l === 1 ? 9 : 12), w = some(range(1, b - 1), 2).map(r => String(b * (q + R(-1, 1)) + r)); const x = String(b * q); if (new Set([x, ...w]).size < 3) return null; return CH(`${b}${MT.p(b, '으로/로')} <b>나누어떨어지는</b> 수를 골라 보세요.`, x, w, '나머지가 0이면 나누어떨어진다고 해요.', [`${x} ÷ ${b} = ${q}`, ...w.map(y => `${y} ÷ ${b} = ${Math.floor(y / b)} … ${y % b}`), `<b>${x}</b>`]); },
    l => { const b = R(3, 9), q = R(l === 1 ? 2 : 10, l === 1 ? 9 : 20), r = R(1, b - 1), a = b * q + r, [t, F] = pick([[`쿠키 ${a}개를 ${b}명이 똑같이 나누어 먹으려고 해요. 한 명이 몇 개씩 먹을 수 있고, 몇 개가 남을까요?`, ['개씩', '개 남음']], [`길이가 ${a} cm인 철사를 ${b} cm씩 잘랐어요. 몇 도막이 되고, 몇 cm가 남을까요?`, ['도막', 'cm 남음']], [`학생 ${a}명이 ${b}명씩 한 모둠을 만들려고 해요. 몇 모둠이 되고, 몇 명이 남을까요?`, ['모둠', '명 남음']]]); return V(t, F, [q, r], '나눗셈의 몫과 나머지를 구해요.', [`${a} ÷ ${b} = ${q} … ${r}`, `<b>${q}</b>${F[0]}, <b>${r}</b>${F[1]}`]); });
  mix('g3-lentime', [0], 0.6,
    () => { const a = R(1, 15), b = R(1, 9); return N(`${a} cm ${b} mm는 몇 mm일까요?`, a * 10 + b, 'mm', '1 cm = 10 mm예요.', [`${a} cm = ${a * 10} mm`, `${a * 10} + ${b} = <b>${a * 10 + b} mm</b>`]); },
    () => { const x = R(11, 149); if (x % 10 === 0) return null; return V(`${x} mm는 몇 cm 몇 mm일까요?`, ['cm', 'mm'], [Math.floor(x / 10), x % 10], '10 mm가 모이면 1 cm예요.', [`${x} mm = ${x - x % 10} mm + ${x % 10} mm`, `<b>${Math.floor(x / 10)} cm ${x % 10} mm</b>`]); },
    () => { const a = R(2, 9), b = R(1, 9), y = pick([a * 10 + b, a * 10 + b + R(1, 9), b * 10 + a]); return cmp(`${a} cm ${b} mm`, `${y} mm`, a * 10 + b, y, '왼쪽 길이를 mm로 바꾸어 비교해요.', [`${a} cm ${b} mm = ${a * 10 + b} mm`]); });
  mix('g3-lentime', [1, 2, 4], 0.55,
    l => { if (l !== 1) return null; const a = R(1, 8), b = R(10, 990), y = pick([a * 1000 + b, a * 1000 + b + R(1, 90), a * 100 + b]); return cmp(`${a} km ${b} m`, `${y} m`, a * 1000 + b, y, '1 km = 1000 m예요.', [`${a} km ${b} m = ${a * 1000 + b} m`]); },
    l => { if (l !== 2) return null; const a = R(1, 9), b = R(1, 59), y = pick([a * 60 + b, a * 60 + b + R(1, 9), a * 100 + b]); return cmp(`${a}분 ${b}초`, `${y}초`, a * 60 + b, y, '1분 = 60초예요. 100초가 아니에요!', [`${a}분 ${b}초 = ${a * 60} + ${b} = ${a * 60 + b}초`]); },
    l => { if (l !== 2) return null; const x = R(61, 599); if (x % 60 === 0) return null; return V(`${x}초는 몇 분 몇 초일까요?`, ['분', '초'], [Math.floor(x / 60), x % 60], '60초가 모이면 1분이에요.', [`${x} = 60 × ${Math.floor(x / 60)} + ${x % 60}`, `<b>${Math.floor(x / 60)}분 ${x % 60}초</b>`]); },
    l => { if (l !== 1) return null; const a = R(1, 5), b = R(100, 900), c = R(1, a), d = R(10, b - 10), x = (a - c) * 1000 + b - d; if (c === a) return null; return V(`집에서 서점까지는 ${a} km ${b} m이고, 집에서 우체국까지는 ${c} km ${d} m예요. 서점은 우체국보다 집에서 몇 km 몇 m 더 멀까요?`, ['km', 'm'], [Math.floor(x / 1000), x % 1000], 'km는 km끼리, m는 m끼리 빼요.', [`${b} − ${d} = ${b - d}, ${a} − ${c} = ${a - c}`, `<b>${a - c} km ${b - d} m</b>`]); },
    l => { if (l !== 4) return null; const h = R(1, 8), m = R(0, 11) * 5, dh = R(1, 3), dm = R(1, 11) * 5, e = h * 60 + m + dh * 60 + dm; if (Math.floor(e / 60) > 12) return null; return V(`등산을 오후 ${h}시${m ? ` ${m}분` : ''}에 시작해서 ${dh}시간 ${dm}분 동안 했어요. 등산을 끝낸 시각은 오후 몇 시 몇 분일까요?`, ['시', '분'], [Math.floor(e / 60), e % 60], '시는 시끼리, 분은 분끼리 더해요. 60분은 1시간으로 바꾸어요.', [`분: ${m} + ${dm} = ${m + dm}분${m + dm >= 60 ? ` → 1시간 ${m + dm - 60}분` : ''}`, `<b>${Math.floor(e / 60)}시 ${e % 60}분</b>`]); },
    l => { if (l !== 4) return null; const h = R(4, 11), m = R(0, 11) * 5, dh = R(1, 2), dm = R(1, 11) * 5, s = h * 60 + m - dh * 60 - dm; if (s < 60) return null; return V(`연극이 오후 ${h}시${m ? ` ${m}분` : ''}에 끝났어요. 연극을 ${dh}시간 ${dm}분 동안 했다면 시작한 시각은 오후 몇 시 몇 분일까요?`, ['시', '분'], [Math.floor(s / 60), s % 60], '끝난 시각에서 걸린 시간을 빼요.', [`${h}시 ${m}분 − ${dh}시간 ${dm}분`, `<b>${Math.floor(s / 60)}시 ${s % 60}분</b>`]); });
  mix('g3-circle', [2, 3], 0.6,
    () => { const r = R(2, 12); return N(`정사각형 안에 반지름이 ${r} cm인 원을 꼭 맞게 그렸어요. 정사각형의 네 변의 길이의 합은 몇 cm일까요?`, 8 * r, 'cm', '정사각형의 한 변은 원의 지름과 길이가 같아요.', [`한 변: ${r} × 2 = ${2 * r} cm`, `${2 * r} × 4 = <b>${8 * r} cm</b>`]); },
    () => { const r = R(2, 12), n = R(2, 5); return N(`반지름이 ${r} cm인 원 ${n}개를 맞닿게 한 줄로 놓았어요. 양 끝에 있는 원의 중심 사이의 거리는 몇 cm일까요?`, 2 * r * (n - 1), 'cm', '이웃한 두 원의 중심 사이의 거리는 지름과 같아요.', [`중심 사이의 간격은 ${n - 1}개, 간격 하나는 ${2 * r} cm`, `${2 * r} × ${n - 1} = <b>${2 * r * (n - 1)} cm</b>`]); },
    () => { const a = R(3, 12), b = R(2, 9); if (a === b) return null; return N(`반지름이 ${a} cm인 원과 반지름이 ${b} cm인 원이 맞닿아 있어요. 두 원의 중심을 이은 선분의 길이는 몇 cm일까요? (한 원은 다른 원의 바깥에 있어요)`, a + b, 'cm', '선분은 두 반지름을 이은 것과 같아요.', [`${a} + ${b} = <b>${a + b} cm</b>`]); });
  mix('g3-frac2', [0, 1], 0.5,
    l => { const d = R(2, 6), n = l === 0 ? 1 : R(2, d - 1), k = R(2, 6); if (n >= d) return null; const [q, u] = pick([[`사탕 ${d * k}개 중에서 ${f(n, d)}을 동생에게 주었어요. 동생에게 준 사탕은 몇 개일까요?`, '개'], [`길이가 ${d * k} cm인 리본의 ${f(n, d)}을 사용했어요. 사용한 리본은 몇 cm일까요?`, 'cm'], [`책 ${d * k}쪽의 ${f(n, d)}을 읽었어요. 읽은 쪽수는 몇 쪽일까요?`, '쪽']]); return N(q, n * k, u, `전체를 똑같이 ${d}로 나눈 것 중의 ${n}이에요.`, [`${d * k}의 ${f(1, d)}: ${d * k} ÷ ${d} = ${k}`, n > 1 ? `${d * k}의 ${f(n, d)}: ${k} × ${n} = <b>${n * k}${u}</b>` : `<b>${k}${u}</b>`]); },
    l => { const d = pick([2, 3, 4, 5, 6, 10, 12]), n = l === 0 ? 1 : R(1, d - 1), hour = R(0, 1); if (!hour && 24 % d) return null; const all = hour ? 60 : 24; return N(hour ? `1시간의 ${f(n, d)}${MT.p(n, '은/는')} 몇 분일까요?` : `하루의 ${f(n, d)}${MT.p(n, '은/는')} 몇 시간일까요?`, (all / d) * n, hour ? '분' : '시간', hour ? '1시간은 60분이에요.' : '하루는 24시간이에요.', [`${all} ÷ ${d} = ${all / d}`, n > 1 ? `${all / d} × ${n} = <b>${(all / d) * n}${hour ? '분' : '시간'}</b>` : `<b>${all / d}${hour ? '분' : '시간'}</b>`]); });
  mix('g3-frac2', [2, 3, 4], 0.45,
    () => { const d = R(3, 12); return N(`분모가 ${d}인 진분수는 모두 몇 개일까요?`, d - 1, '개', '진분수는 분자가 분모보다 작은 분수예요. 분자는 1부터 쓸 수 있어요.', [`${f(1, d)}부터 ${f(d - 1, d)}까지`, `<b>${d - 1}개</b>`]); },
    () => { const d = R(2, 9), w = R(2, 5); return N(`자연수 ${J(w, '을/를')} 분모가 ${d}인 가분수로 나타내면 분자는 얼마일까요?`, w * d, '', `1은 ${f(d, d)}와 같아요.`, [`${w}는 ${f(1, d)}이 ${w} × ${d} = ${w * d}개`, `<b>${w * d}</b>`]); },
    () => { const d = R(4, 9), a = f(R(1, d - 1), d), b = f(d + R(0, 8), d), c = MT.mf(R(1, 4), R(1, d - 1), d), k = R(0, 2), nm = ['진분수', '가분수', '대분수'][k], all = [a, b, c]; return CH(`<b>${nm}</b>를 골라 보세요.`, all[k], all.filter((_, i) => i !== k), '진분수는 분자가 분모보다 작고, 가분수는 분자가 분모와 같거나 커요. 대분수는 자연수와 진분수로 이루어져요.', [`진분수 ${a}, 가분수 ${b}, 대분수 ${c}`, `${nm}: <b>${all[k]}</b>`]); });
  const VW = [['L', 'mL'], ['kg', 'g']];
  mix('g3-volwt', [1, 2, 3, 4], 0.6,
    l => { const [B, S] = pick(VW), a = R(1, 8), b = R(1, 9) * 100, y = pick([a * 1000 + b, a * 1000 + b + 100, a * 1000 + b / 10]); if (l === 4) return null; return cmp(`${a} ${B} ${b} ${S}`, `${y} ${S}`, a * 1000 + b, y, `1 ${B} = 1000 ${S === 'g' ? 'g이에요' : 'mL예요'}.`, [`${a} ${B} ${b} ${S} = ${a * 1000 + b} ${S}`]); },
    l => { const [B, S] = pick(VW), a = R(2, 6), b = R(5, 9) * 100, c = R(1, a - 1), d = R(1, 4) * 100, up = R(0, 1); if (l < 3 || (up && b + d >= 1000)) return null; const x = a * 1000 + b + (up ? 1 : -1) * (c * 1000 + d); const q = B === 'L' ? (up ? `물이 ${a} L ${b} mL 들어 있는 수조에 물을 ${c} L ${d} mL 더 부었어요. 수조의 물은 모두 몇 L 몇 mL일까요?` : `물통에 물이 ${a} L ${b} mL 있었는데 ${c} L ${d} mL를 썼어요. 남은 물은 몇 L 몇 mL일까요?`) : up ? `강아지의 무게는 ${a} kg ${b} g이고, 고양이는 강아지보다 ${c} kg ${d} g 더 무거워요. 고양이의 무게는 몇 kg 몇 g일까요?` : `호박은 ${a} kg ${b} g이고, 무는 호박보다 ${c} kg ${d} g 더 가벼워요. 무의 무게는 몇 kg 몇 g일까요?`; return V(q, [B, S], [Math.floor(x / 1000), x % 1000], B === 'L' ? 'L는 L끼리, mL는 mL끼리 계산해요.' : 'kg은 kg끼리, g은 g끼리 계산해요.', [`${b} ${up ? '+' : '−'} ${d} = ${up ? b + d : b - d}, ${a} ${up ? '+' : '−'} ${c} = ${up ? a + c : a - c}`, `<b>${Math.floor(x / 1000)} ${B} ${x % 1000} ${S}</b>`]); },
    l => { if (l === 2) return null; const n = R(2, 9); return R(0, 1) ? N(`${n} t은 몇 kg일까요?`, n * 1000, 'kg', '1 t = 1000 kg이에요.', [`1 t = 1000 kg`, `<b>${n * 1000} kg</b>`]) : N(`${n * 1000} mL는 몇 L일까요?`, n, 'L', '1 L = 1000 mL예요.', [`1000 mL = 1 L`, `<b>${n} L</b>`]); },
    l => { const c = pick([100, 200, 250, 500]), t = pick([1, 2, 3]); return l === 2 ? null : N(`들이가 ${t} L인 빈 물통을 들이가 ${c} mL인 컵으로 가득 채우려고 해요. 컵으로 물을 몇 번 부어야 할까요?`, (t * 1000) / c, '번', `${t} L를 mL로 바꾸어요.`, [`${t} L = ${t * 1000} mL`, `${c} mL씩 ${(t * 1000) / c}번이면 ${t * 1000} mL → <b>${(t * 1000) / c}번</b>`]); });

  // ======================================================================
  // 4학년
  // ======================================================================
  const ANG = a => (a < 90 ? '예각' : a === 90 ? '직각' : '둔각');
  mix('g4-angle', [1, 2, 3, 4], 0.55,
    () => { const a = some(range(2, 17).map(x => x * 10), 2), up = R(0, 1), [x, y] = a.sort((p, q) => q - p); if (up && x + y > 360) return null; return N(`두 각도의 ${up ? '합을' : '차를'} 구해 보세요.<br><span class="hl-b">${x}°, ${y}°</span>`, up ? x + y : x - y, '°', '각도도 자연수처럼 더하고 빼요.', [`${x} ${up ? '+' : '−'} ${y} = <b>${up ? x + y : x - y}°</b>`]); },
    () => { const k = R(0, 1), want = ['예각', '둔각'][k], pool = range(2, 35).map(x => x * 5).filter(x => x !== 90), r = pick(pool.filter(x => ANG(x) === want)), w = [90, ...some(pool.filter(x => ANG(x) !== want), 2)]; return CH(`<b>${want}</b>을 골라 보세요.`, `${r}°`, w.map(x => `${x}°`), '예각은 0°보다 크고 90°보다 작은 각, 둔각은 90°보다 크고 180°보다 작은 각이에요.', [...[r, ...w].map(x => `${x}° → ${ANG(x)}`), `<b>${r}°</b>`]); },
    l => { if (l < 2) return null; const n = pick([2, 3, 5, 6, 9, 10]), all = pick([90, 180]); return N(`${all === 90 ? '직각을' : '일직선이 이루는 각 180°를'} 크기가 같은 각 ${n}개로 나누었어요. 작은 각 한 개의 크기는 몇 도일까요?`, all / n, '°', `${all}°를 ${n}으로 나누어요.`, [`${all} ÷ ${n} = <b>${all / n}°</b>`]); },
    l => { if (l < 2) return null; const a = R(6, 20) * 5, b = R(4, 14) * 5, c = 180 - a - b; if (c < 20) return null; return N(`삼각형의 세 각 중에서 두 각의 크기가 ${a}°, ${b}°예요. 나머지 한 각의 크기는 몇 도일까요?`, c, '°', '삼각형의 세 각의 크기의 합은 180°예요.', [`${a} + ${b} = ${a + b}`, `180 − ${a + b} = <b>${c}°</b>`]); },
    l => { if (l < 3) return null; const a = R(10, 25) * 5, b = R(10, 22) * 5, s = a + b; if (360 - s < 100) return null; return N(`사각형의 네 각 중에서 두 각의 크기가 ${a}°, ${b}°예요. 나머지 두 각의 크기의 합은 몇 도일까요?`, 360 - s, '°', '사각형의 네 각의 크기의 합은 360°예요.', [`${a} + ${b} = ${s}`, `360 − ${s} = <b>${360 - s}°</b>`]); });
  mix('g4-muldiv', [3, 4], 0.6,
    () => { const b = R(12, 49), q = R(3, 19), r = R(1, b - 1), a = b * q + r; if (a > 999) return null; const [t, F] = pick([[`사과 ${a}개를 한 상자에 ${b}개씩 담으려고 해요. 몇 상자가 되고, 몇 개가 남을까요?`, ['상자', '개 남음']], [`길이가 ${a} cm인 끈을 ${b} cm씩 자르려고 해요. 몇 도막이 되고, 몇 cm가 남을까요?`, ['도막', 'cm 남음']], [`학생 ${a}명이 버스 한 대에 ${b}명씩 탔어요. 가득 찬 버스는 몇 대이고, 남은 학생은 몇 명일까요?`, ['대', '명 남음']]]); return V(t, F, [q, r], '나눗셈의 몫과 나머지를 구해요.', [`${a} ÷ ${b} = ${q} … ${r}`, `<b>${q}</b>${F[0]}, <b>${r}</b>${F[1]}`]); },
    () => { const e = range(0, 2).map(() => { const b = R(12, 45), q = R(2, 9), r = R(0, b - 1); return [`${b * q + r} ÷ ${b}`, r, q]; }); if (new Set(e.map(x => x[1])).size < 3) return null; const t = e.slice().sort((x, y) => y[1] - x[1])[0]; return CH('<b>나머지가 가장 큰</b> 나눗셈을 골라 보세요.', t[0], e.filter(x => x !== t).map(x => x[0]), '나눗셈을 하나씩 계산해서 나머지를 비교해요.', ['세 나눗셈의 나머지를 차례로 구해요.', ...e.map(x => `${x[0]} = ${x[2]} … ${x[1]}`), `<b>${t[0]}</b>`]); },
    () => { const d = R(11, 60); return N(`어떤 수를 ${d}${MT.p(d, '으로/로')} 나눌 때 나올 수 있는 가장 큰 나머지는 얼마일까요?`, d - 1, '', '나머지는 나누는 수보다 항상 작아요.', [`${d}보다 작은 가장 큰 수`, `<b>${d - 1}</b>`]); },
    () => { const b = R(12, 49), q = R(3, 19), r = R(1, b - 1); return N(`어떤 수를 ${b}${MT.p(b, '으로/로')} 나누었더니 몫이 ${q}, 나머지가 ${r}이었어요. 어떤 수는 얼마일까요?`, b * q + r, '', '(나누는 수) × (몫) + (나머지)를 계산해요.', [`${b} × ${q} = ${b * q}`, `${b * q} + ${r} = <b>${b * q + r}</b>`]); });
  mix('g4-pattern', [0, 1, 4], 0.55,
    l => { if (l !== 0) return null; const r = pick([2, 3, 5]), a = R(1, 4), k = r === 2 ? 5 : 4; return N(`규칙을 찾아 □에 알맞은 수를 써 보세요.<br><span class="hl-b">${range(0, k - 1).map(i => a * r ** (k - i)).join(', ')}, □</span>`, a, '', '앞의 수를 어떤 수로 나누면 다음 수가 되나요?', [`${r}로 나누는 규칙이에요.`, `${a * r} ÷ ${r} = <b>${a}</b>`]); },
    l => { if (l !== 0) return null; const d = R(11, 99), a = R(900, 999); return N(`규칙을 찾아 □에 알맞은 수를 써 보세요.<br><span class="hl-b">${range(0, 3).map(i => a - i * d).join(', ')}, □</span>`, a - 4 * d, '', '얼마씩 작아지는지 찾아요.', [`${d}씩 작아져요.`, `${a - 3 * d} − ${d} = <b>${a - 4 * d}</b>`]); },
    l => { if (l !== 1) return null; const r = pick([10, 100, 110, 101]), c = pick([2, 5, 20, 1000]), a = R(1, 9) * 100 + 1; return R(0, 1) ? N('수 배열표의 가로줄에서 오른쪽으로 갈수록 몇씩 커질까요?', c, '', '가로줄에 있는 이웃한 두 수의 차를 구해요.', [`${a + c} − ${a} = <b>${c}</b>`], D.table(['', '가', '나', '다'], range(0, 2).map(i => [i + 1, ...range(0, 2).map(k => a + i * r + k * c)]))) : N('수 배열표의 세로줄에서 아래쪽으로 갈수록 몇씩 커질까요?', r, '', '세로줄에 있는 이웃한 두 수의 차를 구해요.', [`${a + r} − ${a} = <b>${r}</b>`], D.table(['', '가', '나', '다'], range(0, 2).map(i => [i + 1, ...range(0, 2).map(k => a + i * r + k * c)]))); },
    l => { if (l !== 4) return null; const a = R(41, 70), b = R(11, 40), c = R(1, 9), t = R(0, 2); return t === 0 ? N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a + c} − ${b} = ${a} − □</span>`, b - c, '', '왼쪽과 오른쪽의 계산 결과가 같아야 해요.', [`${a + c} − ${b} = ${a + c - b}`, `${a} − □ = ${a + c - b} → <b>${b - c}</b>`]) : t === 1 ? N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${c + 1} × ${2 * b} = □ × ${b}</span>`, 2 * (c + 1), '', '한쪽을 반으로 나누면 다른 쪽은 2배가 되어야 곱이 같아요.', [`${2 * b}${MT.p(2 * b, '은/는')} ${b}의 2배`, `${c + 1} × 2 = <b>${2 * (c + 1)}</b>`]) : N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a} + ${b} = □ + ${a}</span>`, b, '', '두 수를 바꾸어 더해도 합은 같아요.', [`${a} + ${b} = ${b} + ${a}`, `<b>${b}</b>`]); });
  mix('g4-tri', [0, 1, 3, 4], 0.55,
    l => { if (l > 1) return null; const a = R(3, 20); return N(`한 변이 ${a} cm인 정삼각형의 세 변의 길이의 합은 몇 cm일까요?`, 3 * a, 'cm', '정삼각형은 세 변의 길이가 모두 같아요.', [`${a} × 3 = <b>${3 * a} cm</b>`]); },
    l => { if (l > 1) return null; const a = R(5, 15), b = R(5, 15); if (a === b || b >= 2 * a) return null; const iso = `${a} cm, ${b} cm, ${a} cm`, w = [[a, a + 1, a + 2], [b, b + 2, b + 3], [a + 1, b + 5, a + 3]].filter(x => new Set(x).size === 3 && x[0] + x[1] > x[2] && x[0] + x[2] > x[1] && x[1] + x[2] > x[0]).map(x => `${x.join(' cm, ')} cm`); if (w.length < 2) return null; return CH('세 변의 길이가 다음과 같을 때, <b>이등변삼각형</b>을 골라 보세요.', iso, w, '길이가 같은 두 변이 있는지 찾아요.', [`${a} cm인 변이 2개 있어요.`, `<b>${iso}</b>`]); },
    l => { if (l < 1) return null; const b = R(5, 16) * 5; return N(`이등변삼각형의 길이가 같은 두 변 사이의 각이 ${180 - 2 * b}°예요. 나머지 두 각 중에서 한 각의 크기는 몇 도일까요?`, b, '°', '이등변삼각형은 두 각의 크기가 같아요.', [`두 각의 합: 180 − ${180 - 2 * b} = ${2 * b}`, `${2 * b} ÷ 2 = <b>${b}°</b>`]); },
    l => { if (l < 3) return null; const t = [[30, 60, 90], [45, 45, 90], [20, 70, 90], [25, 35, 120], [40, 40, 100], [30, 40, 110], [60, 60, 60], [50, 60, 70], [80, 55, 45], [65, 75, 40], [15, 65, 100], [10, 80, 90]], nm = x => (Math.max(...x) > 90 ? '둔각삼각형' : Math.max(...x) === 90 ? '직각삼각형' : '예각삼각형'), want = pick(['예각삼각형', '직각삼각형', '둔각삼각형']), r = pick(t.filter(x => nm(x) === want)), w = some(t.filter(x => nm(x) !== want), 3), s = x => shuffle(x.slice()).map(y => `${y}°`).join(', '), R0 = s(r); return CH(`세 각의 크기가 다음과 같을 때, <b>${want}</b>을 골라 보세요.`, R0, w.map(s), '예각삼각형은 세 각이 모두 예각이에요. 둔각삼각형과 직각삼각형은 한 각만 보면 알 수 있어요.', ['가장 큰 각이 90°보다 작은지, 같은지, 큰지 봐요.', `<b>${R0}</b>`]); });
  mix('g4-quad', [0, 1, 4], 0.55,
    l => { if (l !== 0 && l !== 4) return null; const a = R(8, 26) * 5; if (a === 90) return null; const rh = l === 4, nm = rh ? '마름모' : '평행사변형', opp = R(0, 1); return N(`${nm}의 한 각의 크기가 ${a}°예요. 이 각과 <b>${opp ? '마주 보는' : '이웃한'}</b> 각의 크기는 몇 도일까요?`, opp ? a : 180 - a, '°', opp ? `${nm}${MT.p(nm, '은/는')} 마주 보는 두 각의 크기가 같아요.` : `${nm}에서 이웃한 두 각의 크기의 합은 180°예요.`, [opp ? '마주 보는 각은 크기가 같아요.' : `180 − ${a} = ${180 - a}`, `<b>${opp ? a : 180 - a}°</b>`]); },
    l => { if (l !== 1) return null; const a = R(4, 15), b = R(4, 15); if (a === b) return null; return N(`평행사변형의 이웃한 두 변의 길이가 ${a} cm, ${b} cm예요. 마주 보는 두 변의 길이가 같다는 것을 이용해 네 변의 길이의 합을 구하면 몇 cm일까요?`, 2 * (a + b), 'cm', '길이가 같은 변이 2개씩 있어요.', [`(${a} + ${b}) × 2 = <b>${2 * (a + b)} cm</b>`]); },
    l => { if (l !== 1) return null; const a = R(4, 20); return N(`네 변의 길이의 합이 ${4 * a} cm인 마름모의 한 변은 몇 cm일까요?`, a, 'cm', '마름모는 네 변의 길이가 모두 같아요.', [`${4 * a} ÷ 4 = <b>${a} cm</b>`]); },
    l => { if (l !== 4) return null; const a = R(3, 12), b = R(3, 12); if (a === b) return null; return N(`마름모의 두 대각선의 길이가 ${2 * a} cm, ${2 * b} cm예요. 두 대각선이 만나는 점에서 네 꼭짓점까지의 거리를 모두 더하면 몇 cm일까요?`, 2 * (a + b), 'cm', '마름모의 두 대각선은 서로를 똑같이 둘로 나누어요.', [`거리: ${a} cm가 2개, ${b} cm가 2개`, `${2 * a} + ${2 * b} = <b>${2 * (a + b)} cm</b>`]); },
    l => { if (l !== 0) return null; const a = R(4, 20), b = R(4, 20); if (a === b) return null; return N(`평행사변형 ㄱㄴㄷㄹ에서 변 ㄱㄴ은 ${a} cm, 변 ㄴㄷ은 ${b} cm예요. 변 ㄷㄹ은 몇 cm일까요?`, a, 'cm', '변 ㄷㄹ과 마주 보는 변을 찾아요.', ['변 ㄷㄹ과 마주 보는 변은 변 ㄱㄴ이에요.', `<b>${a} cm</b>`]); });
  const POLY = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형' };
  mix('g4-polygon', [0, 2], 0.6,
    l => { const n = R(3, 8), a = R(3, 12), r = R(1, 9); return l === 0 ? N(`철사로 한 변이 ${a} cm인 ${J(POLY[n], '을/를')} 만들었더니 철사가 ${r} cm 남았어요. 처음에 있던 철사는 몇 cm일까요?`, n * a + r, 'cm', '도형의 모든 변의 길이의 합에 남은 길이를 더해요.', [`모든 변의 길이의 합: ${a} × ${n} = ${n * a} cm`, `${n * a} + ${r} = <b>${n * a + r} cm</b>`]) : N(`길이가 ${n * a + r} cm인 철사로 ${POLY[n]} 한 개를 만들고 ${r} cm가 남았어요. 이 ${POLY[n]}의 한 변은 몇 cm일까요?`, a, 'cm', '도형을 만드는 데 사용한 철사의 길이를 먼저 구해요.', [`사용한 철사: ${n * a + r} − ${r} = ${n * a} cm`, `${n * a} ÷ ${n} = <b>${a} cm</b>`]); },
    l => { if (l !== 2) return null; const n = R(3, 8), a = R(3, 15); return N(`한 변이 ${a} cm이고 모든 변의 길이의 합이 ${n * a} cm인 정다각형이 있어요. 이 정다각형의 변은 몇 개일까요?`, n, '개', '정다각형은 모든 변의 길이가 같아요.', [`${n * a} ÷ ${a} = <b>${n}개</b>`]); },
    l => { if (l !== 0) return null; const [n, m] = some([3, 4, 5, 6, 7, 8], 2), a = R(3, 12); return N(`한 변이 ${a} cm인 ${J(POLY[n], '과/와')} 한 변이 ${a} cm인 ${POLY[m]}의 모든 변의 길이의 합은 몇 cm 차이 날까요?`, Math.abs(n - m) * a, 'cm', '두 도형의 변의 수가 얼마나 다른지 생각해요.', [`${POLY[n]}: ${a} × ${n} = ${n * a} cm, ${POLY[m]}: ${a} × ${m} = ${m * a} cm`, `${Math.max(n, m) * a} − ${Math.min(n, m) * a} = <b>${Math.abs(n - m) * a} cm</b>`]); });
  mix('g4-decimal', [0, 1], 0.6,
    () => { const x = R(101, 999), k = R(0, 2), s = (x / 100).toFixed(2), nm = ['일의 자리', '소수 첫째 자리', '소수 둘째 자리'][k]; return N(`${s}에서 ${nm} 숫자는 무엇일까요?`, +String(x)[k], '', '소수점 오른쪽 첫 번째 숫자가 소수 첫째 자리 숫자예요.', [`${s} → 일의 자리 ${String(x)[0]}, 소수 첫째 자리 ${String(x)[1]}, 소수 둘째 자리 ${String(x)[2]}`, `<b>${String(x)[k]}</b>`]); },
    () => { const x = R(2, 98), p = pick([10, 100]), mul = R(0, 1), a = mul ? x / 100 : x, v = round(mul ? a * p : a / p, 4); return N(`${a}의 ${mul ? `${p}배는` : `${f(1, p)}은`} 얼마일까요?`, v, '', mul ? '10배 하면 소수점이 오른쪽으로 한 자리 옮겨져요.' : `${f(1, 10)}을 하면 소수점이 왼쪽으로 한 자리 옮겨져요.`, [`소수점을 ${mul ? '오른쪽' : '왼쪽'}으로 ${p === 10 ? '한' : '두'} 자리 옮겨요.`, `<b>${v}</b>`]); },
    () => { const x = R(101, 998), y = x + pick([1, -1, 10, -10, 0]); return cmp((x / 100).toFixed(2), (y / 100).toFixed(2), x, y, '일의 자리부터 차례로 비교해요. 같으면 소수 첫째 자리, 둘째 자리를 비교해요.', ['높은 자리 숫자부터 차례로 비교해요.']); },
    () => { const x = R(11, 99) * 10 + R(1, 9); return N(`${x / 100}${MT.p(x / 100, '은/는')} 0.01이 몇 개인 수일까요?`, x, '개', '0.01이 100개이면 1이에요.', [`${x / 100} = 0.01이 ${x}개`, `<b>${x}개</b>`]); });

  // ======================================================================
  // 5학년
  // ======================================================================
  mix('g5-cuboid', [0], 0.6,
    () => { const a = R(3, 12), b = R(3, 12), c = R(3, 12); return N(`직육면체에서 한 꼭짓점과 만나는 세 모서리의 길이가 ${a} cm, ${b} cm, ${c} cm예요. 이 직육면체의 모든 모서리의 길이의 합은 몇 cm일까요?`, 4 * (a + b + c), 'cm', '길이가 같은 모서리가 4개씩 있어요.', [`${a} + ${b} + ${c} = ${a + b + c}`, `${a + b + c} × 4 = <b>${4 * (a + b + c)} cm</b>`]); },
    () => { const [x, y] = some([['면', 6], ['모서리', 12], ['꼭짓점', 8]], 2); return N(`직육면체의 ${x[0]}의 수와 ${y[0]}의 수를 더하면 얼마일까요?`, x[1] + y[1], '', '직육면체의 면, 모서리, 꼭짓점의 수를 떠올려요.', [`${x[0]} ${x[1]}개, ${y[0]} ${y[1]}개`, `${x[1]} + ${y[1]} = <b>${x[1] + y[1]}</b>`]); },
    () => { const a = R(3, 6), b = R(3, 6), c = R(3, 6), w = pick([['가로', a], ['세로', b], ['높이', c]]), n = [a, b, c].filter(x => x === w[1]).length; if (n > 2) return null; return N(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체가 있어요. 이 직육면체에서 길이가 ${w[1]} cm인 모서리는 모두 몇 개일까요?`, 4 * n, '개', '가로와 길이가 같은 모서리는 몇 개인지 세어 봐요. 세로와 높이도 마찬가지예요.', ['가로, 세로, 높이와 길이가 같은 모서리는 각각 4개씩 있어요.', `가로, 세로, 높이 중에서 ${w[1]} cm인 것은 ${n}가지예요.`, `4 × ${n} = <b>${4 * n}개</b>`]); });
  const divs = n => range(1, n, d => n % d === 0);
  mix('g5-divisor', [1, 2, 3], 0.6,
    l => { if (l !== 1) return null; const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48]), d = divs(n), t = R(0, 1); return t ? N(`${n}의 약수를 작은 수부터 차례로 쓸 때, 4번째로 쓰는 수는 무엇일까요?`, d[3], '', `${n}${MT.p(n, '을/를')} 나누어떨어지게 하는 수를 1부터 찾아요.`, [`약수: ${d.join(', ')}`, `<b>${d[3]}</b>`]) : N(`${n}의 약수 중에서 짝수는 모두 몇 개일까요?`, d.filter(x => x % 2 === 0).length, '개', '약수를 모두 쓴 다음 짝수에 표시해요.', [`약수: ${d.join(', ')}`, `짝수: <b>${d.filter(x => x % 2 === 0).length}개</b>`]); },
    l => { if (l !== 1) return null; const a = R(3, 9), k = R(2, 8), r = `${a * k}과 ${a}`, w = range(1, 3).map(i => `${a * k + i}과 ${a}`).filter((_, i) => (a * k + i + 1) % a !== 0).slice(0, 2); if (w.length < 2) return null; return CH('두 수가 <b>약수와 배수의 관계</b>인 것을 골라 보세요.', r, w, '큰 수를 작은 수로 나누었을 때 나누어떨어지는지 봐요.', [`${a * k} ÷ ${a} = ${k}로 나누어떨어져요.`, `<b>${r}</b>`]); },
    l => { if (l !== 2) return null; const a = R(4, 12), hi = pick([50, 100]); return R(0, 1) ? N(`1부터 ${hi}까지의 자연수 중에서 ${a}의 배수는 모두 몇 개일까요?`, Math.floor(hi / a), '개', `${hi}${MT.p(hi, '을/를')} ${a}${MT.p(a, '으로/로')} 나눈 몫을 생각해요.`, [`${hi} ÷ ${a} = ${Math.floor(hi / a)}${hi % a ? ` … ${hi % a}` : ''}`, `<b>${Math.floor(hi / a)}개</b>`]) : N(`${a}의 배수 중에서 ${hi}보다 작은 가장 큰 수는 얼마일까요?`, a * Math.floor((hi - 1) / a), '', `${hi}에 가까운 ${a}의 배수를 찾아요.`, [`${a} × ${Math.floor((hi - 1) / a)} = ${a * Math.floor((hi - 1) / a)}`, `<b>${a * Math.floor((hi - 1) / a)}</b>`]); },
    l => { if (l !== 3) return null; const g = R(2, 9), [x, y] = some([2, 3, 4, 5, 7], 2); if (gcd(x, y) > 1) return null; const a = g * x, b = g * y, t = R(0, 2); return t === 0 ? N(`${a}${MT.p(a, '과/와')} ${b}의 최소공배수를 구해 보세요.`, lcm(a, b), '', '두 수를 최대공약수로 나눈 몫을 이용해요.', [`최대공약수는 ${g}, ${a} = ${g} × ${x}, ${b} = ${g} × ${y}`, `${g} × ${x} × ${y} = <b>${lcm(a, b)}</b>`]) : t === 1 ? N(`${a}${MT.p(a, '과/와')} ${b}의 공약수는 모두 몇 개일까요?`, divs(g).length, '개', '공약수는 최대공약수의 약수와 같아요.', [`최대공약수는 ${g}`, `${g}의 약수: ${divs(g).join(', ')} → <b>${divs(g).length}개</b>`]) : N(`${a}${MT.p(a, '과/와')} ${b}의 공배수 중에서 둘째로 작은 수는 얼마일까요?`, 2 * lcm(a, b), '', '공배수는 최소공배수의 배수와 같아요.', [`최소공배수는 ${lcm(a, b)}`, `${lcm(a, b)} × 2 = <b>${2 * lcm(a, b)}</b>`]); });
  const REL = [k => [`자동차 한 대에 바퀴가 4개 있어요. 자동차가 ${k}대이면 바퀴는 모두 몇 개일까요?`, '개', 4 * k, `(바퀴 수) = (자동차 수) × 4`, `${k} × 4`], k => [`올해 형은 15살, 동생은 11살이에요. 동생이 ${k + 12}살일 때 형은 몇 살일까요?`, '살', k + 16, '(형의 나이) = (동생의 나이) + 4', `${k + 12} + 4`], k => [`한 시간에 70 km를 가는 자동차가 ${k}시간 동안 가면 몇 km를 갈까요?`, 'km', 70 * k, '(간 거리) = (시간) × 70', `${k} × 70`], k => [`서울이 오전 9시일 때 방콕은 오전 7시예요. 서울이 오후 ${(k % 8) + 3}시일 때 방콕은 오후 몇 시일까요?`, '시', (k % 8) + 1, '(방콕의 시각) = (서울의 시각) − 2', `${(k % 8) + 3} − 2`], k => [`달걀이 한 판에 30개 들어 있어요. 달걀 ${k * 30}개는 모두 몇 판일까요?`, '판', k, '(판의 수) = (달걀의 수) ÷ 30', `${k * 30} ÷ 30`]];
  mix('g5-corr', [0, 1, 2, 3], 0.55,
    l => { if (l === 2) return null; const [q, u, v, h, e] = pick(REL)(R(3, 12)); return N(q, v, u, `두 양 사이의 대응 관계를 식으로 나타내 봐요.`, [h, `${e} = <b>${v}${u}</b>`]); },
    l => { if (l !== 2) return null; const [q, r, w] = pick([['문어의 수를 □, 문어 다리의 수를 △라고 할 때', '△ = □ × 8', ['△ = □ + 8', '□ = △ × 8', '△ = □ ÷ 8']], ['오리의 수를 □, 오리 다리의 수를 △라고 할 때', '△ = □ × 2', ['△ = □ + 2', '□ = △ × 2', '△ = □ ÷ 2']], ['언니의 나이를 △, 나의 나이를 □라고 할 때, 언니가 나보다 3살 많으면', '△ = □ + 3', ['△ = □ − 3', '△ = □ × 3', '□ = △ + 3']], ['한 묶음에 10장인 색종이의 묶음 수를 □, 색종이의 수를 △라고 할 때', '△ = □ × 10', ['△ = □ + 10', '□ = △ × 10', '△ = □ ÷ 10']], ['리본 20 cm에서 사용한 길이를 □ cm, 남은 길이를 △ cm라고 할 때', '△ = 20 − □', ['△ = □ − 20', '△ = 20 + □', '□ = △ − 20']]]); return CH(`${q} □와 △ 사이의 대응 관계를 바르게 나타낸 식을 골라 보세요.`, r, w, '□에 쉬운 수를 하나 넣어 보고, 어느 식이 맞는지 확인해요.', ['□에 2를 넣었을 때 △가 얼마인지 생각해요.', `<b>${r}</b>`]); },
    l => { if (l === 2) return null; const add = R(0, 1), k = R(2, 9), x = some(range(2, 9), 4).sort((a, b) => a - b), g = a => (add ? a + k : a * k), h = R(1, 3); return N('표에서 <b>?</b>에 알맞은 수를 써 보세요.', g(x[h]), '', '□와 △ 사이의 규칙을 다른 칸에서 찾아요.', [`△ = □ ${add ? '+' : '×'} ${k}`, `${x[h]} ${add ? '+' : '×'} ${k} = <b>${g(x[h])}</b>`], D.table(['□', ...x], [['△', ...x.map((a, i) => (i === h ? '<b class="hl">?</b>' : g(a)))]])); });
  mix('g5-avg', [0, 1, 2], 0.6,
    () => { const n = R(4, 6), m = R(5, 30); return N(`${n}일 동안 하루에 평균 ${m}쪽씩 책을 읽었어요. ${n}일 동안 읽은 책은 모두 몇 쪽일까요?`, n * m, '쪽', '(자료의 합) = (평균) × (자료의 수)', [`${m} × ${n} = <b>${n * m}쪽</b>`]); },
    () => { const m = R(10, 40), d = R(1, 5), a = [m - d, m + d, m, m + 2 * d, m - 2 * d].slice(0, pick([3, 5])); if (Math.min(...a) < 1) return null; const av = sum(a) / a.length; return N(`${shuffle(a).join(', ')} 중에서 평균보다 큰 수는 모두 몇 개일까요?`, a.filter(x => x > av).length, '개', '먼저 평균을 구한 다음, 평균보다 큰 수를 찾아요.', [`평균: ${sum(a)} ÷ ${a.length} = ${av}`, `<b>${a.filter(x => x > av).length}개</b>`]); },
    () => { const n = R(3, 5), m = R(10, 30), k = R(1, 6); return N(`수 ${n}개의 평균은 ${m}이에요. 각 수에 ${k}를 더한 다음 평균을 구하면 얼마일까요?`, m + k, '', `모든 수가 ${k}씩 커지면 합은 얼마나 커지는지 생각해요.`, [`합은 ${k} × ${n} = ${k * n}만큼 커져요.`, `평균은 ${k * n} ÷ ${n} = ${k}만큼 커지므로 ${m} + ${k} = <b>${m + k}</b>`]); },
    () => { const a = [R(10, 30), R(10, 30), R(10, 30)], b = [R(10, 30), R(10, 30), R(10, 30), R(10, 30)]; if (sum(a) % 3 || sum(b) % 4 || sum(a) / 3 === sum(b) / 4) return null; const x = sum(a) / 3, y = sum(b) / 4, r = x > y ? '가 모둠' : '나 모둠'; return CH(`가 모둠의 줄넘기 기록은 ${a.join('번, ')}번이고, 나 모둠의 기록은 ${b.join('번, ')}번이에요. 기록의 평균이 더 높은 모둠을 골라 보세요.`, r, [r === '가 모둠' ? '나 모둠' : '가 모둠'], '사람 수가 다르므로 합이 아니라 평균을 비교해요.', [`가 모둠: ${sum(a)} ÷ 3 = ${x}번, 나 모둠: ${sum(b)} ÷ 4 = ${y}번`, `<b>${r}</b>`]); });
  mix('g5-congsym', [0, 1], 0.55,
    () => { const a = [R(4, 12), R(4, 12), R(4, 12)].sort((x, y) => x - y); if (a[0] + a[1] <= a[2] || new Set(a).size < 3) return null; const k = R(0, 2), [p, q] = [['ㄱㄴ', 'ㄹㅁ'], ['ㄴㄷ', 'ㅁㅂ'], ['ㄷㄱ', 'ㅂㄹ']][k]; return N(`삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이고, 점 ㄱ, ㄴ, ㄷ의 대응점은 차례로 점 ㄹ, ㅁ, ㅂ이에요. 변 ㄱㄴ이 ${a[0]} cm, 변 ㄴㄷ이 ${a[1]} cm, 변 ㄷㄱ이 ${a[2]} cm일 때, 변 ${q}의 길이는 몇 cm일까요?`, a[k], 'cm', '합동인 도형에서 대응변의 길이는 서로 같아요.', [`변 ${q}의 대응변은 변 ${p}이에요.`, `<b>${a[k]} cm</b>`]); },
    () => { const a = R(7, 16) * 5, b = R(5, 14) * 5, c = 180 - a - b; if (c < 20) return null; return N(`삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이고, 점 ㄱ, ㄴ, ㄷ의 대응점은 차례로 점 ㄹ, ㅁ, ㅂ이에요. 각 ㄱㄴㄷ이 ${a}°, 각 ㄴㄷㄱ이 ${b}°일 때, 각 ㅁㄹㅂ은 몇 도일까요?`, c, '°', '각 ㅁㄹㅂ의 대응각을 먼저 찾아요.', ['각 ㅁㄹㅂ의 대응각은 각 ㄴㄱㄷ이에요.', `180 − ${a} − ${b} = <b>${c}°</b>`]); },
    () => { const a = R(4, 12), b = R(4, 12); return N(`둘레가 ${2 * (a + b)} cm인 직사각형과 합동인 직사각형이 있어요. 이 직사각형의 가로가 ${a} cm라면 세로는 몇 cm일까요?`, b, 'cm', '합동인 두 도형은 둘레도 같아요.', [`가로와 세로의 합: ${2 * (a + b)} ÷ 2 = ${a + b}`, `${a + b} − ${a} = <b>${b} cm</b>`]); });
  mix('g5-reduce', [0], 0.6,
    () => { const d = R(2, 9), n = R(1, d - 1), k = R(2, 6); return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${f(n, d)} = ${f(n * k, '□')}</span>`, d * k, '', '분자에 얼마를 곱했는지 찾고, 분모에도 같은 수를 곱해요.', [`${n} × ${k} = ${n * k}이므로 분모에도 ${k}를 곱해요.`, `${d} × ${k} = <b>${d * k}</b>`]); },
    () => { const d = R(3, 9), n = R(1, d - 1); if (gcd(n, d) > 1) return null; const k = R(2, 5), w = [f(n + 1, d + 1), f(n * k, d * (k + 1)), f(n * k + 1, d * k)].filter((x, i) => [(n + 1) * d !== n * (d + 1), true, true][i]); return CH(`${f(n, d)}${MT.p(n, '과/와')} 크기가 같은 분수를 골라 보세요.`, f(n * k, d * k), w, '분모와 분자에 0이 아닌 같은 수를 곱하면 크기가 같은 분수가 돼요.', [`${f(`${n} × ${k}`, `${d} × ${k}`)} = ${f(n * k, d * k)}`, `<b>${f(n * k, d * k)}</b>`]); },
    () => { const d = R(3, 9), n = R(1, d - 1), k = R(2, 6); return N(`${f(n, d)}의 분모에 ${k}를 곱했어요. 크기가 같은 분수를 만들려면 분자에는 얼마를 곱해야 할까요?`, k, '', '분모와 분자에 같은 수를 곱해야 크기가 변하지 않아요.', [`분자에도 <b>${k}</b>를 곱해요.`, `${f(n, d)} = ${f(n * k, d * k)}`]); });
  mix('g5-range', [1], 0.6,
    () => { const a = R(10, 50), n = R(4, 9), [A, B] = [pick(['이상', '초과']), pick(['이하', '미만'])], xs = range(a + (A === '초과' ? 1 : 0), a + n - (B === '미만' ? 1 : 0)), big = R(0, 1); return N(`${a} ${A} ${a + n} ${B}인 자연수 중에서 가장 ${big ? '큰' : '작은'} 수는 무엇일까요?`, big ? xs[xs.length - 1] : xs[0], '', '이상과 이하는 그 수를 포함하고, 초과와 미만은 포함하지 않아요.', [`자연수: ${xs.join(', ')}`, `<b>${big ? xs[xs.length - 1] : xs[0]}</b>`]); },
    () => { const w = pick(['이상', '이하', '초과', '미만']), a = R(20, 60), ok = x => ({ 이상: x >= a, 이하: x <= a, 초과: x > a, 미만: x < a }[w]), all = shuffle([...new Set([a, a + R(1, 4), a - R(1, 4), a + R(5, 9), a - R(5, 9)])]); return N(`다음 중에서 ${a} ${w}인 수는 모두 몇 개일까요?<br><span class="hl-b">${all.join(', ')}</span>`, all.filter(ok).length, '개', `${a}가 들어가는지 안 들어가는지 먼저 생각해요.`, [`${a} ${w}인 수: ${all.filter(ok).join(', ')}`, `<b>${all.filter(ok).length}개</b>`]); });

  // ======================================================================
  // 6학년
  // ======================================================================
  const fa = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? { type: 'number', answer: n } : n > d ? { type: 'mixed', answer: [Math.floor(n / d), n % d, d] } : { type: 'fraction', answer: [n, d] }; };
  const FR = (q, n, d, unit, hint, steps, pic) => ({ q, ...fa(n, d), unit, hint, steps: [...steps, `답: <b>${d / gcd(n, d) === 1 ? n / d : n > d ? MT.mf(Math.floor(n / d), (n % d) / gcd(n, d), d / gcd(n, d)) : f(n / gcd(n, d), d / gcd(n, d))}${unit ? ` ${unit}` : ''}</b>`], pic });
  mix('g6-fracdiv1', [0, 1], 0.6,
    l => { let a = R(1, 9), b = R(2, 9); if (a === b) return null; if (l === 0 && a > b) [a, b] = [b, a]; if (l === 1 && a < b) [a, b] = [b, a]; if (b < 2 || a % b === 0) return null; const [q, u] = pick([[`주스 ${a} L를 ${b}명이 똑같이 나누어 마셨어요. 한 명이 마신 주스는 몇 L일까요?`, 'L'], [`길이가 ${a} m인 리본을 똑같이 ${b}도막으로 잘랐어요. 한 도막은 몇 m일까요?`, 'm'], [`찰흙 ${a} kg을 ${b}모둠이 똑같이 나누어 가졌어요. 한 모둠이 가진 찰흙은 몇 kg일까요?`, 'kg'], [`넓이가 ${a} m²인 꽃밭을 똑같이 ${b}부분으로 나누었어요. 한 부분의 넓이는 몇 m²일까요?`, 'm²']]); return FR(q, a, b, u, `▲ ÷ ●는 분수 ${f('▲', '●')}로 나타낼 수 있어요.`, [`${a} ÷ ${b} = ${f(a, b)}`]); },
    l => { let a = R(1, 9), b = R(2, 9); if (a === b) return null; if (l === 0 && a > b) [a, b] = [b, a]; if (l === 1 && a < b) [a, b] = [b, a]; if (b < 2 || a % b === 0) return null; return CH(`${a} ÷ ${b}의 몫을 나타낸 분수를 골라 보세요.`, f(a, b), [f(b, a), f(a, a + b), f(1, a * b)].filter(x => x !== f(a, b)), '나누어지는 수는 분자, 나누는 수는 분모가 돼요.', [`${a} ÷ ${b} = <b>${f(a, b)}</b>`]); },
    l => { const n = R(1, 8), d = R(2, 9); if (l !== 0 || n >= d) return null; return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${f(n, d)} = ${n} ÷ □</span>`, d, '', '분모가 나누는 수예요.', [`${n} ÷ ${d} = ${f(n, d)}`, `<b>${d}</b>`]); });
  mix('g6-decdiv2', [3, 4], 0.6,
    l => { if (l !== 3) return null; const a = R(2, 30), b = pick([3, 6, 7, 9, 11]), k = R(1, 2); if (a % b === 0) return null; const u = 10 ** k, v = Math.floor((2 * a * u + b) / (2 * b)) / u, x = Math.floor((a * u * 10) / b) % 10; return N(`${a} ÷ ${b}의 몫을 반올림하여 <b>${k === 1 ? '소수 첫째' : '소수 둘째'} 자리까지</b> 나타내 보세요.`, v, '', `구하려는 자리보다 한 자리 아래까지 나누어 봐요.`, [`${a} ÷ ${b} = ${Math.floor((a * 10000) / b) / 10000}…`, `소수 ${k === 1 ? '둘째' : '셋째'} 자리 숫자가 ${x}이므로 ${x >= 5 ? '올려요' : '버려요'}.`, `<b>${v}</b>`]); },
    l => { if (l !== 4) return null; const e = pick([0.3, 0.4, 0.6, 0.7, 0.8]), n = R(3, 9), r = R(1, e * 10 - 1) / 10, t = round(e * n + r, 1), [q, F] = pick([[`우유 ${t} L를 한 컵에 ${e} L씩 담으려고 해요. 가득 찬 컵은 몇 개이고, 남는 우유는 몇 L일까요?`, ['개', 'L 남음']], [`철사 ${t} m를 ${e} m씩 잘라 고리를 만들려고 해요. 고리는 몇 개이고, 남는 철사는 몇 m일까요?`, ['개', 'm 남음']]]); return V(q, F, [n, r], '몫을 자연수까지만 구하고, 나머지의 소수점 위치에 주의해요.', [`${t} ÷ ${e}의 몫을 자연수까지 구하면 ${n}`, `${t} − ${e} × ${n} = ${r}`, `<b>${n}</b>${F[0]}, <b>${r}</b> ${F[1]}`]); });
  mix('g6-ratio', [0, 1], 0.6,
    () => { const a = R(2, 9), b = R(2, 9); if (a === b) return null; const [q, x, y] = pick([`${a} : ${b}`, `${a}의 ${b}에 대한 비`, `${b}에 대한 ${a}의 비`, `${J(a, '과/와')} ${b}의 비`].map(s => [`다음 비의 비율을 분수로 나타내 보세요.<br><span class="hl-b">${s}</span>`, a, b])); return FR(q, x, y, '', '(비율) = (비교하는 양) ÷ (기준량)이에요. 기준량을 먼저 찾아요.', [`기준량은 ${y}, 비교하는 양은 ${x}`, `비율: ${f(x, y)}`]); },
    () => { const b = R(3, 12), a = R(1, b - 1), t = pick(['지우개', '색연필', '가위']), r = `${a} : ${b}`; return CH(`필통에 학용품이 ${b}개 있고, 그중 ${J(t, '은/는')} ${a}개예요. 전체 학용품 수에 대한 ${t} 수의 비를 골라 보세요.`, r, [`${b} : ${a}`, `${a} : ${a + b}`, `${b - a} : ${b}`].filter(x => x !== r), '‘~에 대한’이 붙은 수가 기준량이고, 비에서 기호 : 의 오른쪽에 써요.', [`기준량: 전체 ${b}개, 비교하는 양: ${t} ${a}개`, `<b>${r}</b>`]); });
  mix('g6-ratio', [2, 3, 4], 0.6,
    l => { if (l !== 3) return null; const p = R(1, 99); return R(0, 1) ? N(`${p}%를 소수로 나타내 보세요.`, p / 100, '', '백분율을 100으로 나누어요.', [`${p} ÷ 100 = <b>${p / 100}</b>`]) : N(`비율 ${f(p, 100)}${MT.p(p, '을/를')} 백분율로 나타내면 몇 %일까요?`, p, '%', '비율에 100을 곱하고 기호 %를 붙여요.', [`${f(p, 100)} × 100 = <b>${p}%</b>`]); },
    l => { if (l !== 2) return null; const b = pick([20, 25, 40, 50]), a = R(Math.ceil(b / 2), b - 1), v = (a * 100) / b; if (!Number.isInteger(v)) return null; const [q, u] = pick([[`문제 ${b}개 중에서 ${a}개를 맞혔어요. 정답률은 몇 %일까요?`, '맞힌 문제'], [`학생 ${b}명 중에서 ${a}명이 안경을 썼어요. 안경을 쓴 학생은 전체의 몇 %일까요?`, '안경을 쓴 학생'], [`씨앗 ${b}개를 심었더니 ${a}개에서 싹이 났어요. 싹이 난 씨앗은 전체의 몇 %일까요?`, '싹이 난 씨앗']]); return N(q, v, '%', `전체에 대한 ${u}의 비율을 구한 다음 100을 곱해요.`, [`비율: ${f(a, b)}`, `${f(a, b)} × 100 = <b>${v}%</b>`]); },
    l => { if (l !== 4) return null; const p = R(1, 9) * 10, c = R(2, 20) * 1000, up = R(0, 1); if (up && p > 50) return null; return up ? N(`원래 ${c}원인 물건의 값이 ${p}% 올랐어요. 오른 값은 얼마일까요?`, c + (c * p) / 100, '원', '먼저 얼마가 올랐는지 구해요.', [`오른 금액: ${c} × ${f(p, 100)} = ${(c * p) / 100}원`, `${c} + ${(c * p) / 100} = <b>${c + (c * p) / 100}원</b>`]) : N(`${c}원짜리 신발을 할인하여 ${c - (c * p) / 100}원에 팔아요. 할인율은 몇 %일까요?`, p, '%', '할인한 금액이 원래 가격의 몇 %인지 구해요.', [`할인한 금액: ${c} − ${c - (c * p) / 100} = ${(c * p) / 100}원`, `${f((c * p) / 100, c)} × 100 = <b>${p}%</b>`]); });
  mix('g6-volume', [0, 1, 3], 0.55,
    l => { if (l === 3) return null; const a = R(2, 9), b = R(2, 9), c = R(2, 9); return N(`한 모서리가 1 cm인 쌓기나무를 가로에 ${a}개, 세로에 ${b}개씩 ${c}층으로 쌓았어요. 쌓은 직육면체의 부피는 몇 cm³일까요?`, a * b * c, 'cm³', '쌓기나무 한 개의 부피는 1 cm³예요.', [`쌓기나무의 수: ${a} × ${b} × ${c} = ${a * b * c}개`, `<b>${a * b * c} cm³</b>`]); },
    l => { if (l !== 1) return null; const s = R(2, 30) * 2, h = R(2, 12); return N(`밑면의 넓이가 ${s} cm²이고 높이가 ${h} cm인 직육면체의 부피는 몇 cm³일까요?`, s * h, 'cm³', '(직육면체의 부피) = (밑면의 넓이) × (높이)', [`${s} × ${h} = <b>${s * h} cm³</b>`]); },
    l => { if (l !== 1) return null; const a = R(2, 8), b = R(2, 8), c = R(2, 8), k = R(2, 3); return N(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체가 있어요. 이 직육면체의 높이만 ${k}배로 늘이면 부피는 몇 cm³가 될까요?`, a * b * c * k, 'cm³', `높이가 ${k}배가 되면 부피도 ${k}배가 돼요.`, [`처음 부피: ${a * b * c} cm³`, `${a * b * c} × ${k} = <b>${a * b * c * k} cm³</b>`]); },
    l => { if (l !== 3) return null; const a = R(2, 8), b = R(2, 8), c = R(2, 8), s = [a * b, b * c, a * c]; return N(`직육면체에서 한 꼭짓점에서 만나는 세 면의 넓이가 ${s.join(' cm², ')} cm²예요. 이 직육면체의 겉넓이는 몇 cm²일까요?`, 2 * sum(s), 'cm²', '합동인 면이 2개씩 3쌍 있어요.', [`${s.join(' + ')} = ${sum(s)}`, `${sum(s)} × 2 = <b>${2 * sum(s)} cm²</b>`]); },
    l => { if (l !== 3) return null; const a = R(2, 9), b = R(2, 9), c = R(2, 9); return N(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체 모양 상자의 겉면을 모두 포장지로 겹치지 않게 감싸려고 해요. 포장지는 적어도 몇 cm² 필요할까요?`, 2 * (a * b + b * c + c * a), 'cm²', '상자의 겉넓이만큼 필요해요.', [`(${a * b} + ${b * c} + ${c * a}) × 2`, `<b>${2 * (a * b + b * c + c * a)} cm²</b>`]); });
  mix('g6-proportion', [0, 1, 2, 4], 0.5,
    l => { if (l > 1) return null; const a = R(2, 9), b = R(2, 9), k = R(2, 9); if (gcd(a, b) > 1) return null; return l === 0 ? CH(`${a} : ${b}${MT.p(b, '과/와')} 비율이 같은 비를 골라 보세요.`, `${a * k} : ${b * k}`, [`${a + k} : ${b + k}`, `${a * k} : ${b * k + b}`, `${b * k} : ${a * k}`], '비의 앞의 수와 뒤의 수에 0이 아닌 같은 수를 곱하면 비율이 같아요.', [`${a} × ${k} = ${a * k}, ${b} × ${k} = ${b * k}`, `<b>${a * k} : ${b * k}</b>`]) : V(`가장 간단한 자연수의 비로 나타내 보세요.<br><span class="hl-b">${a * k / 10} : ${b * k / 10}</span>`, [':', ''], [a, b], '먼저 10을 곱해 자연수의 비로 바꾼 다음, 최대공약수로 나누어요.', [`10을 곱하면 ${a * k} : ${b * k}`, `${k}로 나누면 <b>${a} : ${b}</b>`]); },
    l => { if (l !== 2) return null; const a = R(2, 7), b = R(2, 7), k = R(2, 8); if (a === b) return null; return CH('비례식을 바르게 쓴 것을 골라 보세요.', `${a} : ${b} = ${a * k} : ${b * k}`, [`${a} : ${b} = ${b * k} : ${a * k}`, `${a} : ${b} = ${a + k} : ${b + k}`, `${a} : ${b} = ${a * k} : ${b * k + 1}`], '바깥쪽 두 수의 곱과 안쪽 두 수의 곱이 같은지 확인해요.', [`${a} × ${b * k} = ${a * b * k}, ${b} × ${a * k} = ${a * b * k}`, `<b>${a} : ${b} = ${a * k} : ${b * k}</b>`]); },
    l => { if (l !== 4) return null; const a = R(2, 6), b = R(2, 9) * 100, k = R(2, 6); return R(0, 1) ? N(`공책 ${a}권의 값이 ${a * b}원이에요. 같은 공책 ${a * k}권의 값은 얼마일까요?`, a * b * k, '원', '공책의 수와 값 사이의 비례식을 세워요.', [`${a} : ${a * b} = ${a * k} : □`, `□ = ${a * b} × ${k} = <b>${a * b * k}원</b>`]) : N(`일정한 빠르기로 ${a}시간에 ${a * 60} km를 가는 자동차가 있어요. 이 자동차가 ${60 * k * a} km를 가려면 몇 시간이 걸릴까요?`, a * k, '시간', '시간과 거리 사이의 비례식을 세워요.', [`${a} : ${a * 60} = □ : ${60 * k * a}`, `□ = ${a} × ${k} = <b>${a * k}시간</b>`]); });
  const topHs = () => [[R(1, 3), R(1, 3), R(0, 3)], [R(1, 3), R(1, 3), R(1, 3)], [R(0, 2), R(1, 3), R(0, 2)]];
  mix('g6-space', [0, 1, 4], 0.55,
    () => { const hs = topHs(), k = R(1, 3), n = hs.flat().filter(x => x === k).length; if (!n) return null; return N(`위에서 본 모양에 쌓인 개수를 썼어요. 쌓기나무가 꼭 <b>${k}개</b> 쌓인 자리는 모두 몇 칸일까요?`, n, '칸', `숫자 ${J(k, '이/가')} 적힌 칸을 세어요.`, [`${k}라고 적힌 칸: <b>${n}칸</b>`], D.topShape(hs, { nums: true, a: 44 })); },
    () => { const hs = topHs(), n = hs.flat().filter(Boolean).length; return N('위에서 본 모양에 쌓인 개수를 썼어요. <b>1층</b>에 쌓인 쌓기나무는 몇 개일까요?', n, '개', '1층의 쌓기나무 수는 위에서 본 모양의 칸 수와 같아요.', [`숫자가 적힌 칸을 세면 <b>${n}개</b>`], D.topShape(hs, { nums: true, a: 44 })); },
    l => { if (l !== 4) return null; const hs = topHs(), k = R(1, 3); const a = hs.flat().filter(x => x >= k).length, b = hs.flat().filter(x => x >= k + 1).length; if (!b) return null; return N(`위에서 본 모양에 쌓인 개수를 썼어요. <b>${k}층</b>에 쌓인 쌓기나무는 <b>${k + 1}층</b>에 쌓인 쌓기나무보다 몇 개 더 많을까요?`, a - b, '개', `${k}층의 개수는 ${k} 이상인 칸의 수와 같아요.`, [`${k}층: ${a}개, ${k + 1}층: ${b}개`, `${a} − ${b} = <b>${a - b}개</b>`], D.topShape(hs, { nums: true, a: 44 })); });
  mix('g6-space', [2, 3], 0.6,
    l => { const hs = topHs(), side = l === 3, k = R(0, 2), line = side ? hs[2 - k] : hs.map(r => r[k]); if (hs.some(r => !Math.max(...r)) || range(0, 2).some(c => !Math.max(...hs.map(r => r[c])))) return null; return N(`위에서 본 모양에 쌓인 개수를 썼어요. 이 쌓기나무를 <b>${side ? '오른쪽 옆' : '앞'}</b>에서 보면 왼쪽에서 ${k + 1}번째 줄은 몇 층으로 보일까요? (그림의 아래쪽이 앞이에요)`, Math.max(...line), '층', `그 줄에 있는 수 중에서 가장 큰 수만큼 보여요.${side ? ' 오른쪽 옆에서 보면 아래쪽(앞쪽) 줄이 왼쪽에 보여요.' : ''}`, [`그 줄에 쌓인 개수: ${line.filter(Boolean).join(', ')}`, `가장 큰 수: <b>${Math.max(...line)}층</b>`], D.topShape(hs, { nums: true, a: 44 })); },
    l => { const hs = topHs(), side = l === 3, v = side ? hs.map(r => Math.max(...r)) : range(0, 2).map(c => Math.max(...hs.map(r => r[c]))); if (v.includes(0)) return null; return N(`위에서 본 모양에 쌓인 개수를 썼어요. 이 쌓기나무를 <b>${side ? '오른쪽 옆' : '앞'}</b>에서 보면 정사각형이 모두 몇 개 보일까요? (그림의 아래쪽이 앞이에요)`, sum(v), '개', '줄마다 가장 높은 층수만큼 정사각형이 보여요.', [`줄마다 가장 높은 층: ${v.join(', ')}`, `${v.join(' + ')} = <b>${sum(v)}개</b>`], D.topShape(hs, { nums: true, a: 44 })); });
  mix('g6-solids', [0, 1], 0.5,
    l => { const p = pick([3, 3.1, 3.14]), r = R(2, 10), h = R(3, 15); return l === 0 ? N(`원기둥의 전개도에서 옆면의 가로가 ${round(2 * r * p, 2)} cm예요. 밑면의 반지름은 몇 cm일까요? (원주율: ${p})`, r, 'cm', '옆면의 가로는 밑면의 둘레와 같아요.', [`지름: ${round(2 * r * p, 2)} ÷ ${p} = ${2 * r} cm`, `반지름: <b>${r} cm</b>`]) : N(`밑면의 지름이 ${2 * r} cm, 높이가 ${h} cm인 원기둥의 전개도에서 옆면의 넓이는 몇 cm²일까요? (원주율: ${p})`, round(2 * r * p * h, 2), 'cm²', '옆면은 직사각형이고, 가로는 밑면의 둘레와 같아요.', [`가로: ${2 * r} × ${p} = ${round(2 * r * p, 2)} cm, 세로: ${h} cm`, `${round(2 * r * p, 2)} × ${h} = <b>${round(2 * r * p * h, 2)} cm²</b>`]); },
    l => { const p = pick([3, 3.1, 3.14]), r = R(2, 9); if (l !== 0) return null; return N(`밑면의 지름이 ${2 * r} cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? (원주율: ${p})`, round(2 * r * p, 2), 'cm', '옆면의 가로는 밑면의 둘레와 같아요.', [`${2 * r} × ${p} = <b>${round(2 * r * p, 2)} cm</b>`]); });

  // ======================================================================
  // 심화: 틀이 3개이던 단원에 넷째 틀을 더한다
  // ======================================================================
  const rt = gen => () => { for (let k = 0; k < 3000; k++) { const p = gen(); if (p) return p; } throw new Error('문제를 만들지 못했어요'); };
  const H4 = (id, gen) => MT.hard[id].push(rt(gen));
  H4('g2-classify', () => { const a = R(3, 9), b = R(3, 9), c = R(3, 9), d = R(1, 4); return N(`단추를 색깔별로 분류했더니 빨간색 ${a}개, 노란색 ${b}개, 파란색 ${c}개였어요. 여기에 노란색 단추 ${d}개를 더 넣고 빨간색 단추 2개를 뺐어요. 지금 단추는 모두 몇 개일까요?`, a + b + c + d - 2, '개', '처음 단추 수를 모두 더한 다음, 넣은 수는 더하고 뺀 수는 빼요.', [`처음: ${a} + ${b} + ${c} = ${a + b + c}개`, `${a + b + c} + ${d} − 2 = <b>${a + b + c + d - 2}개</b>`]); });
  H4('g2-table', () => { const v = differ4(2, 9), [a, b] = some([0, 1, 2, 3], 2), all = sum(v); return N(`학생들이 좋아하는 과일을 표로 나타냈어요. ${J(FRUIT[a], '과/와')} ${J(FRUIT[b], '을/를')} 좋아하는 학생 수의 합과 나머지 두 과일을 좋아하는 학생 수의 합은 몇 명 차이 날까요?`, Math.abs(2 * (v[a] + v[b]) - all), '명', '과일을 두 개씩 묶어 학생 수를 각각 더해요.', [`${FRUIT[a]}, ${FRUIT[b]}: ${v[a] + v[b]}명, 나머지: ${all - v[a] - v[b]}명`, `차: <b>${Math.abs(2 * (v[a] + v[b]) - all)}명</b>`], D.table(['과일', ...FRUIT], [['학생 수(명)', ...v]])); });
  H4('g3-plane', () => { const a = R(3, 12), n = R(3, 6); return N(`한 변이 ${a} cm인 정사각형 ${n}개를 한 줄로 겹치지 않게 이어 붙여 직사각형을 만들었어요. 이 직사각형의 네 변의 길이의 합은 정사각형 한 개의 네 변의 길이의 합보다 몇 cm 더 길까요?`, 2 * a * (n + 1) - 4 * a, 'cm', '이어 붙인 직사각형의 가로와 세로를 먼저 구해요.', [`직사각형: 가로 ${a * n} cm, 세로 ${a} cm → 네 변의 합 ${2 * a * (n + 1)} cm`, `정사각형의 네 변의 합: ${4 * a} cm`, `${2 * a * (n + 1)} − ${4 * a} = <b>${2 * a * (n + 1) - 4 * a} cm</b>`]); });
  H4('g3-div', () => { const a = R(2, 9), q = R(2, 9), b = R(2, 9), s = a * q - b; if (b === a || s < 4) return null; const d = pick(range(2, 9).filter(x => s % x === 0 && s / x < 10)); return d ? N(`사탕이 한 봉지에 ${a}개씩 ${q}봉지 있어요. 이 중에서 ${b}개를 먹고, 남은 사탕을 ${d}명이 똑같이 나누어 가지면 한 명이 몇 개씩 가질까요?`, s / d, '개', '전체 사탕 수 → 남은 사탕 수 → 한 명이 가지는 수를 차례로 구해요.', [`전체: ${a} × ${q} = ${a * q}개`, `남은 사탕: ${a * q} − ${b} = ${s}개`, `${s} ÷ ${d} = <b>${s / d}개</b>`]) : null; });
  H4('g3-mul1', () => { const a = R(12, 48), b = R(3, 8), c = R(12, 48), d = R(3, 8), x = a * b, y = c * d; if (x <= y || x - y > 300) return null; return N(`귤이 한 상자에 ${a}개씩 ${b}상자, 사과가 한 상자에 ${c}개씩 ${d}상자 있어요. 귤은 사과보다 몇 개 더 많을까요?`, x - y, '개', '귤의 수와 사과의 수를 각각 곱셈으로 구해요.', [`귤: ${a} × ${b} = ${x}개, 사과: ${c} × ${d} = ${y}개`, `${x} − ${y} = <b>${x - y}개</b>`]); });
  H4('g3-frac', () => { const d = R(5, 12), [a, b] = some(range(1, d - 1), 2), lo = Math.min(a, b), hi = Math.max(a, b); if (hi - lo < 3) return null; return N(`${f(lo, d)}보다 크고 ${f(hi, d)}보다 작은 분수 중에서 분모가 ${d}인 분수는 모두 몇 개일까요?`, hi - lo - 1, '개', '분모가 같은 분수는 분자가 클수록 커요.', [`분자가 ${lo}보다 크고 ${hi}보다 작은 수: ${range(lo + 1, hi - 1).join(', ')}`, `<b>${hi - lo - 1}개</b>`]); });
  H4('g3-frac2', () => { const d = R(3, 8), n = R(2, d - 1), k = R(2, 6), w = pick(['학생', '구슬', '색종이']), u = { 학생: '명', 구슬: '개', 색종이: '장' }[w]; return w === '학생' ? N(`학생 ${d * k}명 중에서 ${f(n, d)}은 운동장에 있고, 나머지는 교실에 있어요. 교실에 있는 학생은 몇 명일까요?`, (d - n) * k, u, '운동장에 있는 학생 수를 먼저 구하거나, 교실에 있는 학생이 전체의 몇 분의 몇인지 생각해요.', [`운동장: ${d * k}의 ${f(n, d)} → ${n * k}명`, `${d * k} − ${n * k} = <b>${(d - n) * k}명</b>`]) : N(`${J(w, '이/가')} ${d * k}${u} 있었어요. 전체의 ${f(n, d)}을 ${w === '구슬' ? '친구에게 주고' : '쓰고'} ${k}${MT.j(u, '을/를')} 새로 샀어요. 지금 있는 ${J(w, '은/는')} 몇 ${u}일까요?`, (d - n + 1) * k, u, '쓰거나 준 수를 빼고, 새로 산 수를 더해요.', [`전체의 ${f(n, d)}: ${n * k}${u}`, `${d * k} − ${n * k} + ${k} = <b>${(d - n + 1) * k}${u}</b>`]); });
  H4('g4-bignum', () => { const a = R(11, 49), b = R(2, 9), c = R(2, 9); return N(`만 원짜리 지폐 ${a}장, 천 원짜리 지폐 ${b + 10}장, 백 원짜리 동전 ${c + 10}개가 있어요. 모두 얼마일까요?`, a * 10000 + (b + 10) * 1000 + (c + 10) * 100, '원', '천 원짜리 10장은 10000원, 백 원짜리 10개는 1000원이에요.', [`만 원짜리: ${a * 10000}원`, `천 원짜리: ${(b + 10) * 1000}원, 백 원짜리: ${(c + 10) * 100}원`, `모두 <b>${a * 10000 + (b + 10) * 1000 + (c + 10) * 100}원</b>`]); });
  H4('g4-angle', () => { const a = R(5, 14) * 5, b = R(8, 17) * 5, c = R(8, 17) * 5, t = 180 - a - b, x = 360 - t - c - 90; if (t < 25 || x < 40 || x > 160) return null; return N(`삼각형의 두 각은 ${a}°, ${b}°이고, 사각형의 세 각은 ${c}°, 90°와 삼각형의 나머지 한 각과 크기가 같은 각이에요. 사각형의 나머지 한 각은 몇 도일까요?`, x, '°', '삼각형의 나머지 한 각을 먼저 구해요.', [`삼각형의 나머지 한 각: 180 − ${a} − ${b} = ${t}°`, `360 − ${c} − 90 − ${t} = <b>${x}°</b>`]); });
  H4('g4-muldiv', () => { const a = R(112, 289), b = R(12, 39), d = R(12, 45), q = Math.floor((a * b) / d), r = (a * b) % d; if (!r || q > 400) return null; return V(`색종이가 한 묶음에 ${a}장씩 ${b}묶음 있어요. 이 색종이를 한 명에게 ${d}장씩 나누어 주면 몇 명에게 줄 수 있고, 몇 장이 남을까요?`, ['명', '장 남음'], [q, r], '전체 색종이 수를 먼저 구해요.', [`${a} × ${b} = ${a * b}장`, `${a * b} ÷ ${d} = ${q} … ${r}`, `<b>${q}</b>명, <b>${r}</b>장 남음`]); });
  H4('g4-move', () => { const a = R(1, 3), b = R(1, 3), back = R(0, 1), t = ((a + b) * 90) % 360; if (!t) return null; const v = back ? t : 360 - t; return N(`도형을 시계 방향으로 ${a * 90}° 돌린 다음, 다시 시계 방향으로 ${b * 90}° 돌렸어요. 이 도형을 처음 모양으로 되돌리려면 시계 ${back ? '반대 ' : ''}방향으로 몇 도 돌려야 할까요? (0°보다 크고 360°보다 작은 각도로 답해요)`, v, '°', '모두 몇 도 돌렸는지 먼저 구해요. 360° 돌리면 처음 모양이 돼요.', [`시계 방향으로 모두 ${a * 90} + ${b * 90} = ${(a + b) * 90}°${(a + b) * 90 > 360 ? ` → ${t}° 돌린 것과 같아요.` : ' 돌렸어요.'}`, back ? `거꾸로 <b>${v}°</b> 돌려요.` : `360 − ${t} = <b>${v}°</b> 더 돌려요.`]); });
  H4('g4-bar', () => { const v = differ4(3, 10, 2), k = R(0, 3), hi = Math.max(...v); if (v[k] === hi) return null; return N(`막대그래프에서 ${J(SPORT[k], '을/를')} 좋아하는 학생이 몇 명 더 있으면 가장 많은 학생이 좋아하는 운동과 학생 수가 같아질까요?`, hi - v[k], '명', '가장 긴 막대의 학생 수를 먼저 읽어요.', [`가장 많은 운동: ${SPORT[v.indexOf(hi)]} ${hi}명, ${SPORT[k]}: ${v[k]}명`, `${hi} − ${v[k]} = <b>${hi - v[k]}명</b>`], D.barGraph(SPORT, v, { unit: '명', step: 2 })); });
  H4('g4-pattern', () => { const a = R(3, 9), d = R(2, 6), n = R(8, 15); return N(`의자를 첫째 줄에 ${a}개, 둘째 줄에 ${a + d}개, 셋째 줄에 ${a + 2 * d}개처럼 한 줄에 ${d}개씩 늘려 가며 놓아요. ${n}째 줄에 놓는 의자는 첫째 줄보다 몇 개 더 많을까요?`, d * (n - 1), '개', `첫째 줄에서 ${n}째 줄까지 ${d}개씩 몇 번 늘어나는지 세어요.`, [`${n - 1}번 늘어나요.`, `${d} × ${n - 1} = <b>${d * (n - 1)}개</b>`]); });
  H4('g4-fracadd', () => { const d = R(5, 12), a = R(2, d - 1), b = R(1, d - 1), n = a + a + b; if (n <= d || n % d === 0) return null; return { q: `지호는 물을 오전에 ${f(a, d)} L 마셨고, 오후에는 오전보다 ${f(b, d)} L 더 많이 마셨어요. 지호가 오전과 오후에 마신 물은 모두 몇 L일까요?`, type: 'mixed', answer: [Math.floor(n / d), n % d, d], unit: 'L', hint: '오후에 마신 물의 양을 먼저 구해요.', steps: [`오후: ${f(a, d)} + ${f(b, d)} = ${f(a + b, d)} L`, `${f(a, d)} + ${f(a + b, d)} = ${f(n, d)}`, `<b>${MT.mf(Math.floor(n / d), n % d, d)} L</b>`] }; });
  H4('g4-quad', () => { const a = R(5, 15), b = R(5, 15), s = a + b; if (a === b || s % 2) return null; return N(`이웃한 두 변의 길이가 ${a} cm, ${b} cm인 평행사변형과 둘레가 같은 마름모가 있어요. 마름모의 한 변은 몇 cm일까요?`, s / 2, 'cm', '평행사변형의 둘레를 먼저 구해요.', [`평행사변형의 둘레: (${a} + ${b}) × 2 = ${2 * s} cm`, `${2 * s} ÷ 4 = <b>${s / 2} cm</b>`]); });
  H4('g4-polygon', () => { const K = ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구', '십'], n = R(6, 10), m = R(3, 5); return N(`${K[n]}각형의 모든 각의 크기의 합은 ${K[m]}각형의 모든 각의 크기의 합보다 몇 도 더 클까요?`, (n - m) * 180, '°', '한 꼭짓점에서 대각선을 그어 삼각형으로 나누어 봐요.', [`${K[n]}각형: 180 × ${n - 2} = ${(n - 2) * 180}°, ${K[m]}각형: 180 × ${m - 2} = ${(m - 2) * 180}°`, `${(n - 2) * 180} − ${(m - 2) * 180} = <b>${(n - m) * 180}°</b>`]); });
  H4('g5-mixed', () => { const a = R(3, 9), b = R(2, 6), c = R(2, 9), d = R(2, 5), v = a * b + c, all = v * d; return N(`어떤 수를 ${d}${MT.p(d, '으로/로')} 나눈 다음 ${c}를 빼고, 그 수를 ${b}${MT.p(b, '으로/로')} 나누었더니 ${a}가 되었어요. 어떤 수는 얼마일까요?`, all, '', '마지막 계산부터 거꾸로 생각해요.', [`${a} × ${b} = ${a * b}`, `${a * b} + ${c} = ${v}`, `${v} × ${d} = <b>${all}</b>`]); });
  H4('g5-divisor', () => { const g = R(4, 12), [x, y] = some([2, 3, 4, 5, 7], 2); if (gcd(x, y) > 1) return null; return N(`가로 ${g * x} cm, 세로 ${g * y} cm인 직사각형 종이를 크기가 같은 정사각형으로 남김없이 자르려고 해요. 정사각형을 가장 크게 만들면 정사각형은 모두 몇 장이 될까요?`, x * y, '장', '가장 큰 정사각형의 한 변은 가로와 세로의 최대공약수예요.', [`${J(g * x, '과/와')} ${g * y}의 최대공약수: ${g}`, `가로로 ${x}장, 세로로 ${y}장 → ${x} × ${y} = <b>${x * y}장</b>`]); });
  H4('g5-corr', () => { const a = R(5, 20), b = R(2, 6), n = R(5, 12); return N(`물이 ${a} L 들어 있는 수조에 1분에 ${b} L씩 물을 넣고 있어요. 수조의 물이 ${a + b * n} L가 되는 것은 물을 넣기 시작한 지 몇 분 뒤일까요?`, n, '분', '늘어난 물의 양을 먼저 구해요.', [`늘어난 물: ${a + b * n} − ${a} = ${b * n} L`, `${b * n} ÷ ${b} = <b>${n}분</b>`]); });
  H4('g5-reduce', () => { const d = R(3, 9), n = R(1, d - 1), k = R(3, 8); if (gcd(n, d) > 1) return null; return N(`${f(n, d)}${MT.p(n, '과/와')} 크기가 같은 분수 중에서 분모와 분자의 차가 ${(d - n) * k}인 분수의 분모는 얼마일까요?`, d * k, '', `분모와 분자에 같은 수를 곱하면 차도 같은 배가 돼요.`, [`${f(n, d)}의 분모와 분자의 차: ${d - n}`, `${(d - n) * k} ÷ ${d - n} = ${k}배`, `분모: ${d} × ${k} = <b>${d * k}</b>`]); });
  H4('g5-fracadd2', () => { const [b, d] = some([2, 3, 4, 5, 6, 8], 2), a = R(1, b - 1), c = R(1, d - 1), L = lcm(b, d), x = (a * L) / b, y = (c * L) / d, rest = L - x - y; if (gcd(a, b) > 1 || gcd(c, d) > 1 || rest <= 0) return null; return { ...FR(`밭 전체의 ${f(a, b)}에는 고추를, ${f(c, d)}에는 배추를 심었어요. 아무것도 심지 않은 부분은 밭 전체의 몇 분의 몇인지 기약분수로 나타내 보세요.`, rest, L, '', '밭 전체를 1로 생각하고, 심은 부분을 빼요.', [`심은 부분: ${f(x, L)} + ${f(y, L)} = ${f(x + y, L)}`, `1 − ${f(x + y, L)} = ${f(rest, L)}`]), lowest: true }; });
  H4('g5-area', () => { const b = R(4, 12), h = R(3, 10) * 2, k = R(2, 3); return N(`밑변이 ${b} cm, 높이가 ${h} cm인 삼각형이 있어요. 이 삼각형의 밑변만 ${k}배로 늘인 삼각형의 넓이는 처음 삼각형의 넓이보다 몇 cm² 더 넓을까요?`, ((k - 1) * b * h) / 2, 'cm²', '두 삼각형의 넓이를 각각 구해서 빼요.', [`처음: ${b} × ${h} ÷ 2 = ${(b * h) / 2} cm²`, `늘인 삼각형: ${b * k} × ${h} ÷ 2 = ${(b * k * h) / 2} cm²`, `차: <b>${((k - 1) * b * h) / 2} cm²</b>`]); });
  H4('g5-range', () => { const u = pick([10, 100]), x = R(1001, 8999); if (x % u === 0) return null; const a = Math.ceil(x / u) * u, b = Math.floor(x / u) * u, r = Math.floor((x + u / 2) / u) * u, nm = u === 10 ? '십' : '백'; return N(`${J(x, '을/를')} 올림, 버림, 반올림하여 각각 ${nm}의 자리까지 나타내었어요. 나타낸 세 수의 합은 얼마일까요?`, a + b + r, '', '올림, 버림, 반올림한 수를 하나씩 구해요.', [`올림 ${a}, 버림 ${b}, 반올림 ${r}`, `${a} + ${b} + ${r} = <b>${a + b + r}</b>`]); });
  H4('g5-fracmul', () => { const [b, d] = some([2, 3, 4, 5], 2), a = R(1, b - 1), c = R(1, d - 1), k = R(2, 6), all = b * d * k; if (gcd(a, b) > 1 || gcd(c, d) > 1) return null; return N(`구슬 ${all}개 중에서 ${f(a, b)}은 빨간색이고, 빨간색 구슬 중에서 ${f(c, d)}은 유리로 만든 것이에요. 유리로 만들지 않은 빨간색 구슬은 몇 개일까요?`, (all * a * (d - c)) / (b * d), '개', '빨간색 구슬의 수를 먼저 구해요.', [`빨간색 구슬: ${all} × ${f(a, b)} = ${(all * a) / b}개`, `유리 구슬: ${(all * a) / b} × ${f(c, d)} = ${(all * a * c) / (b * d)}개`, `<b>${(all * a * (d - c)) / (b * d)}개</b>`]); });
  H4('g5-cuboid', () => { const a = R(3, 10), b = R(3, 10), c = R(3, 10), s = a + b + c; if (s % 3 || new Set([a, b, c]).size < 2) return null; return N(`철사로 가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 모든 모서리를 만들었어요. 같은 길이의 철사로 가장 큰 정육면체를 만들 때, 정육면체의 한 모서리는 몇 cm일까요?`, s / 3, 'cm', '사용한 철사의 길이를 먼저 구해요.', [`철사: (${a} + ${b} + ${c}) × 4 = ${4 * s} cm`, `${4 * s} ÷ 12 = <b>${s / 3} cm</b>`]); });
  H4('g5-avg', () => { const n = R(3, 5), m = R(70, 85), up = R(1, 4), x = m + up * (n + 1); if (x > 100) return null; return N(`지금까지 본 시험 ${n}번의 평균은 ${m}점이에요. 다음 시험에서 ${x}점을 받으면 ${n + 1}번의 평균은 몇 점이 될까요?`, m + up, '점', `지금까지의 점수를 모두 더한 값은 (평균) × (시험의 수)예요.`, [`${n}번의 합: ${m} × ${n} = ${m * n}점`, `(${m * n} + ${x}) ÷ ${n + 1} = <b>${m + up}점</b>`]); });
  H4('g6-fracdiv1', () => { const b = R(3, 9), a = R(1, b - 1), n = R(2, 5), k = R(3, 5); if (gcd(a, b) > 1 || k === n) return null; return FR(`길이가 ${f(a, b)} m인 철사를 똑같이 ${n}도막으로 잘라, 그중 한 도막으로 정${{ 3: '삼각', 4: '사각', 5: '오각' }[k]}형을 만들었어요. 이 도형의 한 변은 몇 m일까요?`, a, b * n * k, 'm', '한 도막의 길이를 먼저 구하고, 변의 수로 나누어요.', [`한 도막: ${f(a, b)} ÷ ${n} = ${f(a, b * n)} m`, `${f(a, b * n)} ÷ ${k} = ${f(a, b * n * k)}`]); });
  H4('g6-prism', () => { const n = R(3, 12); return N(`밑면의 모양이 같은 각기둥과 각뿔이 있어요. 각기둥의 꼭짓점이 ${2 * n}개일 때, 각기둥의 모서리는 각뿔의 모서리보다 몇 개 더 많을까요?`, n, '개', '밑면의 변의 수를 먼저 구해요.', [`밑면의 변의 수: ${2 * n} ÷ 2 = ${n}개`, `각기둥의 모서리 ${3 * n}개, 각뿔의 모서리 ${2 * n}개`, `${3 * n} − ${2 * n} = <b>${n}개</b>`]); });
  H4('g6-decdiv1', () => { const k = R(3, 8), x = R(11, 49) / 10, m = R(2, 9), t = round(x * k, 1); return N(`똑같은 통조림 ${k}개의 무게가 ${t} kg이에요. 이 통조림 ${k + m}개의 무게는 몇 kg일까요?`, round(x * (k + m), 1), 'kg', '통조림 한 개의 무게를 먼저 구해요.', [`한 개: ${t} ÷ ${k} = ${x} kg`, `${x} × ${k + m} = <b>${round(x * (k + m), 1)} kg</b>`]); });
  H4('g6-ratio', () => { const p = R(1, 4) * 10, q = R(1, 3) * 10, c = R(2, 9) * 10000; if (p === q) return null; return N(`한 벌에 ${c}원인 옷을 가 가게에서는 ${p}% 할인하고, 나 가게에서는 ${q}% 할인해서 팔아요. 두 가게에서 파는 값의 차는 얼마일까요?`, (c * Math.abs(p - q)) / 100, '원', '두 가게에서 파는 값을 각각 구하거나, 할인율의 차를 이용해요.', [`가 가게: ${c - (c * p) / 100}원, 나 가게: ${c - (c * q) / 100}원`, `차: <b>${(c * Math.abs(p - q)) / 100}원</b>`]); });
  H4('g6-volume', () => { const a = R(2, 5), x = R(2, 6), y = R(2, 6), z = R(2, 6); return N(`안쪽의 가로가 ${a * x} cm, 세로가 ${a * y} cm, 높이가 ${a * z} cm인 직육면체 모양 상자를 한 모서리가 ${a} cm인 정육면체 블록으로 빈틈없이 채우려고 해요. 블록은 모두 몇 개 필요할까요?`, x * y * z, '개', '가로, 세로, 높이에 블록이 각각 몇 개씩 들어가는지 구해요.', [`가로 ${x}개, 세로 ${y}개, 높이 ${z}개`, `${x} × ${y} × ${z} = <b>${x * y * z}개</b>`]); });
  H4('g6-fracdiv2', () => { const b = R(3, 8), a = R(1, b - 1), d = R(2, 6), c = R(1, d - 1), n = R(2, 6); if (gcd(a, b) > 1 || gcd(c, d) > 1 || b === d) return null; return FR(`막대 ${f(a, b)} m의 무게가 ${f(c, d)} kg이에요. 굵기가 일정한 이 막대 ${n} m의 무게는 몇 kg일까요?`, c * b * n, d * a, 'kg', '막대 1 m의 무게를 먼저 구해요.', [`1 m의 무게: ${f(c, d)} ÷ ${f(a, b)} = ${f(c * b, d * a)} kg`, `${f(c * b, d * a)} × ${n} = ${f(c * b * n, d * a)}`]); });
  H4('g6-decdiv2', () => { const e = pick([0.4, 0.6, 0.8, 1.2, 1.5]), n = R(5, 15), w = R(2, 5), t = round(e * n, 1); return N(`들이가 ${t} L인 통에 가득 찬 우유를 ${e} L짜리 병에 나누어 담아 한 병에 ${w * 1000}원씩 모두 팔았어요. 우유를 판 돈은 모두 얼마일까요?`, n * w * 1000, '원', '우유를 몇 병에 담았는지 먼저 구해요.', [`병의 수: ${t} ÷ ${e} = ${n}병`, `${n} × ${w * 1000} = <b>${n * w * 1000}원</b>`]); });
  H4('g6-space', () => { const hs = topHs(), k = R(2, 3), n = hs.flat().reduce((a, h) => a + Math.min(h, k - 1), 0), all = sum(hs.flat()); if (n === all) return null; return N(`위에서 본 모양에 쌓인 개수를 썼어요. ${k}층부터 위에 있는 쌓기나무를 모두 빼면 남는 쌓기나무는 몇 개일까요?`, n, '개', `칸마다 ${k - 1}층까지만 남아요.`, [`칸마다 남는 개수: ${hs.flat().filter(Boolean).map(h => Math.min(h, k - 1)).join(' + ')}`, `<b>${n}개</b>`], D.topShape(hs, { nums: true, a: 44 })); });
  H4('g6-proportion', () => { const [a, b] = some([2, 3, 4, 5, 7], 2), k = R(2, 9) * 2; if (gcd(a, b) > 1 || a < b) return null; return N(`형과 동생이 가진 돈의 비는 ${a} : ${b}이고, 형은 동생보다 ${(a - b) * k * 100}원 더 많이 가지고 있어요. 형이 가진 돈은 얼마일까요?`, a * k * 100, '원', `형과 동생이 가진 돈의 차는 비의 ${a} − ${b} = ${a - b}만큼이에요.`, [`비의 1에 해당하는 돈: ${(a - b) * k * 100} ÷ ${a - b} = ${k * 100}원`, `${k * 100} × ${a} = <b>${a * k * 100}원</b>`]); });
  H4('g6-circle', () => { const p = pick([3, 3.1, 3.14]), r = R(10, 35), n = pick([10, 20, 50, 100]); return N(`바퀴의 반지름이 ${r} cm인 굴렁쇠를 ${n}바퀴 굴렸어요. 굴렁쇠가 굴러간 거리는 몇 cm일까요? (원주율: ${p})`, round(2 * r * p * n, 2), 'cm', '바퀴가 한 바퀴 구르면 원주만큼 움직여요.', [`원주: ${r} × 2 × ${p} = ${round(2 * r * p, 2)} cm`, `${round(2 * r * p, 2)} × ${n} = <b>${round(2 * r * p * n, 2)} cm</b>`]); });
  H4('g6-solids', () => { const a = R(3, 12), b = R(3, 12); if (a === b) return null; return N(`가로 ${a} cm, 세로 ${b} cm인 직사각형을 세로를 축으로 하여 한 바퀴 돌려 원기둥을 만들었어요. 이 원기둥을 앞에서 본 모양의 넓이는 몇 cm²일까요?`, 2 * a * b, 'cm²', '원기둥을 앞에서 보면 직사각형이에요. 가로는 밑면의 지름과 같아요.', [`앞에서 본 모양: 가로 ${2 * a} cm, 세로 ${b} cm`, `${2 * a} × ${b} = <b>${2 * a * b} cm²</b>`]); });

  // 최상위에서 다른 틀과 비슷하던 문제에 새 문제를 섞는다
  const blend = (id, k, gen) => { const old = MT.top[id][k], g = rt(gen); MT.top[id][k] = () => (R(0, 1) ? old() : g()); };
  blend('g4-decimal', 1, () => { const a = R(2, 9), b = R(1, a - 1), d = 9 * (a - b), s = 11 * (a + b); return N(`일의 자리와 소수 첫째 자리까지 있는 소수 □.□가 있어요. 이 소수의 일의 자리 숫자와 소수 첫째 자리 숫자를 바꾸면 처음 수보다 ${d / 10}만큼 작아지고, 처음 수와 바꾼 수의 합은 ${s / 10}이에요. 처음 소수는 얼마일까요?`, a + b / 10, '', '두 수의 합과 차를 알면 큰 수를 구할 수 있어요.', [`큰 수의 2배: ${s / 10} + ${d / 10} = ${(s + d) / 10}`, `처음 소수는 ${(s + d) / 10}의 반인 <b>${a + b / 10}</b>`]); });
  blend('g5-fracmul', 1, () => { const [a, b] = some([2, 3, 4, 5, 6], 2), u = R(2, 6), k = u * a * b, rest = u * (a - 1) * (b - 1); if (gcd(a, b) > 1 || k > 120) return null; return N(`물통에 들어 있던 물의 ${f(1, a)}을 쓰고, 남은 물의 ${f(1, b)}을 더 썼더니 ${rest} L가 남았어요. 처음 물통에 있던 물은 몇 L일까요?`, k, 'L', '마지막에 남은 물이 처음 물의 몇 분의 몇인지 구해요.', [`남은 물: 처음의 ${f(a - 1, a)} × ${f(b - 1, b)} = ${f((a - 1) * (b - 1), a * b)}`, `처음 물의 ${f((a - 1) * (b - 1), a * b)}이 ${rest} L이므로, 처음 물의 ${f(1, a * b)}은 ${u} L`, `처음 물: ${u} × ${a * b} = <b>${k} L</b>`]); });
  blend('g5-congsym', 0, () => { const [x, y, z] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = R(1, 3), [a, b] = R(0, 1) ? [x * k, y * k] : [y * k, x * k], c = z * k; return N(`직각을 낀 두 변이 ${a} cm, ${b} cm이고 나머지 한 변이 ${c} cm인 직각삼각형이 있어요. 길이가 ${b} cm인 변을 대칭축으로 하는 선대칭도형을 완성했을 때, 완성한 도형의 둘레와 넓이를 나타내는 두 수의 합은 얼마일까요?`, 2 * (a + c) + a * b, '', '대칭축으로 쓴 변은 완성한 도형의 안쪽에 있어서 둘레에 들어가지 않아요.', [`둘레: (${a} + ${c}) × 2 = ${2 * (a + c)} cm`, `넓이: 직각삼각형 2개 → ${a} × ${b} ÷ 2 × 2 = ${a * b} cm²`, `${2 * (a + c)} + ${a * b} = <b>${2 * (a + c) + a * b}</b>`]); });
})();
