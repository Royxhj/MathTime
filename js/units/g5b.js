// 5학년 나머지 단원
(() => {
  const { R, pick, j, p, f, mf, big, tip, row, choice, distinct, fmt, round, gcd, lcm } = MT, D = MT.D, C = D.C;
  // 분수 → 대분수 표시 (약분해서)
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const showMixed = (n, d) => { [n, d] = simp(n, d); const w = Math.floor(n / d), r = n % d; return r ? mf(w, r, d) : String(w); };
  const toMixedAns = (n, d) => { [n, d] = simp(n, d); return [Math.floor(n / d), n % d, d]; };

  // ===================== 자연수의 혼합 계산 (5-1) =====================
  const evalSteps = (tokens) => {
    // tokens: 수와 연산자 배열, 괄호는 '(' ')' — 단계별로 계산한 과정을 돌려준다
    const steps = [];
    let t = tokens.slice();
    const show = arr => arr.join(' ');
    const once = () => {
      const lp = t.lastIndexOf('(');
      if (lp >= 0) {
        const rp = t.indexOf(')', lp);
        const inner = t.slice(lp + 1, rp);
        const v = calcFlat(inner, true);
        steps.push(`괄호 안을 먼저: ${show(inner)} = <b>${v}</b>`);
        t = [...t.slice(0, lp), v, ...t.slice(rp + 1)];
        return true;
      }
      let k = t.findIndex(x => x === '×' || x === '÷');
      if (k < 0) k = t.findIndex(x => x === '+' || x === '−');
      if (k < 0) return false;
      const a = t[k - 1], b = t[k + 1], op = t[k];
      const v = op === '×' ? a * b : op === '÷' ? a / b : op === '+' ? a + b : a - b;
      steps.push(`${op === '×' || op === '÷' ? '곱셈·나눗셈 먼저' : '덧셈·뺄셈'}: ${a} ${op} ${b} = <b>${v}</b>`);
      t = [...t.slice(0, k - 1), v, ...t.slice(k + 2)];
      return true;
    };
    function calcFlat(arr) {
      let a = arr.slice();
      for (const ops of [['×', '÷'], ['+', '−']]) {
        let k;
        while ((k = a.findIndex(x => ops.includes(x))) >= 0) {
          const x = a[k - 1], y = a[k + 1], op = a[k];
          a = [...a.slice(0, k - 1), op === '×' ? x * y : op === '÷' ? x / y : op === '+' ? x + y : x - y, ...a.slice(k + 2)];
        }
      }
      return a[0];
    }
    while (once()) { /* 계속 */ }
    return { steps, value: t[0] };
  };
  const genExpr = lvl => {
    for (;;) {
      let tk;
      if (lvl === 0) tk = [R(20, 60), '+', R(5, 30), '−', R(5, 30)];
      else if (lvl === 1) { const c = R(2, 9), b = R(2, 9) * 1; tk = [R(2, 9) * c, '×', b, '÷', c]; }
      else if (lvl === 2) tk = [R(5, 40), pick(['+', '−']), R(2, 9), '×', R(2, 9)];
      else if (lvl === 3) tk = pick([[R(30, 80), '−', '(', R(5, 20), '+', R(5, 20), ')'], ['(', R(3, 15), '+', R(3, 15), ')', '×', R(2, 6)]]);
      else { const e = R(2, 6); tk = [R(10, 40), '+', R(2, 9), '×', R(2, 9), '−', R(2, 9) * e, '÷', e]; }
      const r = evalSteps(tk);
      if (Number.isInteger(r.value) && r.value >= 0 && r.steps.every(s => !/<b>-/.test(s))) return { tk, ...r };
    }
  };
  MT.unit('g5-mixed', {
    intro: '덧셈, 뺄셈, 곱셈, 나눗셈, 괄호가 섞인 식을 순서대로 계산해요.',
    learn: [
      { title: '덧셈과 뺄셈이 섞인 식', body: `<p><b>앞에서부터</b> 차례로 계산해요.</p>${big('45 − 12 + 8 = 33 + 8 = 41')}` },
      { title: '곱셈과 나눗셈이 섞인 식', body: `<p>이것도 <b>앞에서부터</b> 차례로!</p>${big('24 ÷ 4 × 3 = 6 × 3 = 18')}` },
      { title: '곱셈이 먼저', body: `<p>덧셈·뺄셈과 곱셈·나눗셈이 섞여 있으면 <b>곱셈·나눗셈을 먼저</b> 해요.</p>${big('5 + 3 × 4 = 5 + 12 = 17')}
        ${tip('5 + 3을 먼저 하면 8 × 4 = 32가 되어 틀려요!')}` },
      { title: '괄호가 가장 먼저', body: `${big('(5 + 3) × 4 = 8 × 4 = 32')}<p>( ) 안을 <b>가장 먼저</b> 계산해요.</p>` },
      { title: '계산 순서 정리', body: `${big('① ( ) &nbsp;→&nbsp; ② × ÷ &nbsp;→&nbsp; ③ + −')}<p>같은 단계끼리는 앞에서부터 계산해요.</p>` },
    ],
    problem(lvl) {
      const { tk, steps, value } = genExpr(lvl);
      return { q: `계산해 보세요.<br><span class="hl-b">${tk.join(' ').replace(/\( /g, '(').replace(/ \)/g, ')')} = □</span>`, type: 'number', answer: value,
        hint: '( ) → × ÷ → + − 순서예요. 같은 단계는 앞에서부터!', steps: [...steps, `답: <b>${value}</b>`] };
    },
  });

  // ===================== 규칙과 대응 (5-1) =====================
  const chairs = k => D.groups(k, 4, '🪑', { size: 20, labels: Array.from({ length: k }, (_, i) => `${i + 1}개`) });
  const sticks = n => {
    let s = '';
    const b = m => [20 + 40 * m, 70], t = m => [40 + 40 * m, 20];
    for (let i = 0; i < n; i++) { const m = Math.floor(i / 2); s += D.poly(i % 2 === 0 ? [b(m), b(m + 1), t(m)] : [t(m), t(m + 1), b(m + 1)], { fill: '#ffe066' }); }
    return D.svg(40 * Math.ceil((n + 1) / 2) + 40, 90, s);
  };
  MT.unit('g5-corr', {
    intro: '두 양이 어떻게 함께 변하는지 찾고 □, △를 사용한 식으로 나타내요.',
    learn: [
      { title: '대응 관계', body: `${chairs(3)}${D.table(['의자 수(개)', 1, 2, 3, 4], [['다리 수(개)', 4, 8, 12, 16]])}<p>의자가 1개 늘 때마다 다리는 4개씩 늘어나요. 다리 수는 의자 수의 <b>4배</b>예요.</p>` },
      { title: '식으로 나타내기', body: `<p>의자 수를 □, 다리 수를 △라고 하면</p>${big('△ = □ × 4 &nbsp; 또는 &nbsp; □ = △ ÷ 4')}${tip('두 양 사이의 대응 관계를 식으로 쓰면 아무리 큰 수라도 바로 구할 수 있어요.')}` },
      { title: '생활 속 대응', body: `${D.table(['내 나이(살)', 11, 12, 13, 14], [['동생 나이(살)', 8, 9, 10, 11]])}${big('△ = □ − 3')}<p>나이 차이는 언제나 3살이에요.</p>` },
    ],
    problem(lvl) {
      if (lvl <= 1 || lvl === 3) {
        const mul = lvl !== 1, k = mul ? R(2, 9) : R(3, 15), fn = x => (mul ? x * k : x + k), n = R(8, 30);
        const tbl = D.table(['□', 1, 2, 3, 4], [['△', fn(1), fn(2), fn(3), fn(4)]]);
        if (lvl === 3) return { q: `표를 보고 △가 ${fn(n)}일 때 □를 구해 보세요.`, pic: tbl, type: 'number', answer: n,
          hint: '먼저 □와 △ 사이의 대응 관계를 찾아요.', steps: [`대응 관계: △ = □ × ${k}`, `□ = △ ÷ ${k} = ${fn(n)} ÷ ${k} = <b>${n}</b>`] };
        return { q: `표를 보고 □가 ${n}일 때 △를 구해 보세요.`, pic: tbl, type: 'number', answer: fn(n),
          hint: '□가 1씩 커질 때 △는 어떻게 변하나요?', steps: [`대응 관계: △ = □ ${mul ? '×' : '+'} ${k}`, `△ = ${n} ${mul ? '×' : '+'} ${k} = <b>${fn(n)}</b>`] };
      }
      if (lvl === 2) {
        const k = R(2, 9), add = Math.random() < 0.5, fn = x => (add ? x + k : x * k);
        const right = add ? `△ = □ + ${k}` : `△ = □ × ${k}`;
        return { q: '□와 △ 사이의 대응 관계를 바르게 나타낸 식은?', pic: D.table(['□', 2, 3, 4, 5], [['△', fn(2), fn(3), fn(4), fn(5)]]),
          ...choice(right, [add ? `△ = □ × ${k}` : `△ = □ + ${k}`, `△ = □ − ${k}`, `□ = △ × ${k}`, `△ = □ ÷ ${k}`]),
          hint: '표의 모든 칸에서 맞는지 확인해 봐요.', steps: [`□가 2일 때 △는 ${fn(2)}, □가 3일 때 △는 ${fn(3)}`, `<b>${right}</b>`] };
      }
      const n = R(8, 20);
      return { q: '성냥개비로 삼각형을 이어 만들고 있어요. 삼각형을 <b>' + n + '개</b> 만들려면 성냥개비는 몇 개 필요할까요?', pic: sticks(3), type: 'number', answer: 2 * n + 1, unit: '개',
        hint: '삼각형이 1개, 2개, 3개일 때 성냥개비 수를 표로 정리해 봐요.',
        steps: [D.table(['삼각형(개)', 1, 2, 3, 4], [['성냥개비(개)', 3, 5, 7, 9]]), '삼각형이 하나 늘 때마다 성냥개비는 2개씩 늘어요 → △ = □ × 2 + 1', `${n} × 2 + 1 = <b>${2 * n + 1}개</b>`] };
    },
  });

  // ===================== 약분과 통분 (5-1) =====================
  MT.unit('g5-reduce', {
    intro: '크기가 같은 분수를 만들고, 약분과 통분을 해요.',
    learn: [
      { title: '크기가 같은 분수', body: `${D.fracBar(2, D.fill(2, 1, C.blue), { w: 360, h: 36, caption: '2분의 1' })}${D.fracBar(4, D.fill(4, 2, C.blue), { w: 360, h: 36, caption: '4분의 2' })}${D.fracBar(6, D.fill(6, 3, C.blue), { w: 360, h: 36, caption: '6분의 3' })}
        ${big(`${f(1, 2)} = ${f(2, 4)} = ${f(3, 6)}`)}` },
      { title: '크기가 같은 분수 만들기', body: `<p>분모와 분자에 <b>0이 아닌 같은 수</b>를 곱하거나 나누어요.</p>${big(`${f(2, 3)} = ${f('2 × 4', '3 × 4')} = ${f(8, 12)}`)}` },
      { title: '약분과 기약분수', body: `<p>분모와 분자를 공약수로 나누어 간단히 하는 것을 <b>약분</b>이라고 해요.</p>${big(`${f(12, 18)} = ${f('12 ÷ 6', '18 ÷ 6')} = ${f(2, 3)}`)}
        <p>더 이상 약분할 수 없는 분수를 <b>기약분수</b>라고 해요. 최대공약수로 나누면 한 번에 기약분수가 돼요!</p>` },
      { title: '통분', body: `<p>분모가 다른 분수의 분모를 같게 만드는 것을 <b>통분</b>이라고 해요.</p>
        ${big(`${f(1, 4)}, ${f(1, 6)} → ${f(3, 12)}, ${f(2, 12)}`)}<p>4와 6의 최소공배수 12를 공통분모로 하면 수가 작아서 편해요.</p>` },
      { title: '분수의 크기 비교', body: `<p>통분해서 분자를 비교해요.</p>${big(`${f(3, 4)} ? ${f(5, 6)} → ${f(9, 12)} &lt; ${f(10, 12)}`)}` },
    ],
    problem(lvl) {
      if (lvl === 0) { const d = R(2, 9), n = R(1, d - 1), k = R(2, 6); return { q: `□에 알맞은 수를 써 보세요.<br><span class="hl-b">${f(n, d)} = ${f('□', d * k)}</span>`, type: 'number', answer: n * k,
        hint: `분모가 ${d}에서 ${d * k}로 몇 배가 되었나요?`, steps: [`${d} × ${k} = ${d * k} → 분모에 ${k}를 곱했어요.`, `분자에도 ${k}를 곱해요: ${n} × ${k} = <b>${n * k}</b>`] }; }
      if (lvl === 1 || lvl === 2) {
        let n, d, g;
        do { d = R(2, 9); n = R(1, d - 1); } while (gcd(n, d) !== 1);
        g = R(2, 6);
        if (lvl === 1) return { q: `${MT.fj(n * g, d * g, '을/를')} <b>기약분수</b>로 나타내 보세요.`, type: 'fraction', answer: [n, d], lowest: true,
          hint: `${n * g}와 ${d * g}의 최대공약수로 분모와 분자를 나눠요.`, steps: [`최대공약수: ${g}`, `${f(`${n * g} ÷ ${g}`, `${d * g} ÷ ${g}`)} = <b>${f(n, d)}</b>`] };
        const N = n * g, Dd = d * g, cds = MT.divisors(gcd(N, Dd)).filter(x => x > 1 && x < g);
        if (!cds.length) return this.problem(1);
        const c = pick(cds);
        return { q: `${f(N, Dd)}의 분모와 분자를 <b>${c}</b>로 나누어 약분해 보세요.`, type: 'fraction', answer: [N / c, Dd / c], exact: true,
          hint: `분모와 분자를 모두 ${c}로 나눠요.`, steps: [`${f(`${N} ÷ ${c}`, `${Dd} ÷ ${c}`)} = <b>${f(N / c, Dd / c)}</b>`] };
      }
      const [a, b] = pick([[2, 3], [3, 4], [4, 6], [6, 8], [3, 5], [4, 10], [6, 9], [5, 6], [8, 12], [6, 10]]);
      const x = R(1, a - 1), y = R(1, b - 1), L = lcm(a, b);
      if (lvl === 3) return { q: `${MT.fj(x, a, '과/와')} ${MT.fj(y, b, '을/를')} 분모의 최소공배수를 공통분모로 하여 통분하면 공통분모는?`, type: 'number', answer: L,
        hint: `${a}와 ${b}의 최소공배수를 구해요.`, steps: [`${a}의 배수: ${Array.from({ length: L / a }, (_, k) => a * (k + 1)).join(', ')}`, `${b}의 배수: ${Array.from({ length: L / b }, (_, k) => b * (k + 1)).join(', ')}`, `최소공배수 <b>${L}</b> → ${f(x * L / a, L)}, ${f(y * L / b, L)}`] };
      if (x * L / a === y * L / b) return this.problem(4);
      const A = f(x, a), B = f(y, b), bigger = x * L / a > y * L / b ? A : B;
      return { q: '더 큰 분수를 골라 보세요.', ...choice(bigger, [bigger === A ? B : A]),
        hint: '통분해서 분자를 비교해요.', steps: [`통분: ${f(x * L / a, L)}, ${f(y * L / b, L)}`, `더 큰 분수: <b>${bigger}</b>`] };
    },
  });

  // ===================== 분수의 덧셈과 뺄셈 (5-1) =====================
  const twoBars = (x, a, y, b) => { const L = lcm(a, b); return `${D.fracBar(a, D.fill(a, x, C.orange), { w: 360, h: 34, caption: `${a}분의 ${x}` })}${D.fracBar(b, D.fill(b, y, C.blue), { w: 360, h: 34, caption: `${b}분의 ${y}` })}
    ${D.fracBar(L, Array.from({ length: L }, (_, i) => (i < x * L / a ? C.orange : i < x * L / a + y * L / b ? C.blue : null)), { w: 360, h: 34, caption: `${L}칸으로 나누어 모으기` })}`; };
  MT.unit('g5-fracadd2', {
    intro: '분모가 다른 분수는 통분해서 더하고 빼요.',
    learn: [
      { title: '분모가 다른 분수의 덧셈', body: `${twoBars(1, 2, 1, 3)}${big(`${f(1, 2)} + ${f(1, 3)} = ${f(3, 6)} + ${f(2, 6)} = ${f(5, 6)}`)}
        ${tip('칸의 크기(분모)를 같게 만들어야 더할 수 있어요. 그래서 먼저 통분해요!')}` },
      { title: '합이 1보다 클 때', body: `${big(`${f(3, 4)} + ${f(2, 3)} = ${f(9, 12)} + ${f(8, 12)} = ${f(17, 12)} = 1${f(5, 12)}`)}<p>가분수는 대분수로 바꿔요.</p>` },
      { title: '대분수의 덧셈', body: `<p><b>자연수끼리, 분수끼리</b> 더해요.</p>${big(`1${f(1, 2)} + 2${f(1, 3)} = 3 + ${f(5, 6)} = 3${f(5, 6)}`)}` },
      { title: '분수의 뺄셈', body: `${big(`${f(5, 6)} − ${f(1, 4)} = ${f(10, 12)} − ${f(3, 12)} = ${f(7, 12)}`)}
        <p>대분수에서 분수끼리 뺄 수 없으면 자연수 1을 분수로 바꿔요.</p>${big(`3${f(1, 4)} − 1${f(1, 2)} = 2${f(5, 4)} − 1${f(2, 4)} = 1${f(3, 4)}`)}` },
    ],
    problem(lvl) {
      let a, b, x, y;
      const pickFr = () => { const [p1, p2] = pick([[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [4, 5], [5, 6], [6, 8], [3, 8], [4, 10], [6, 9]]); a = p1; b = p2; x = R(1, a - 1); y = R(1, b - 1); };
      if (lvl === 0) { do { pickFr(); } while (x / a + y / b >= 1); }
      else if (lvl === 1) { do { pickFr(); } while (x / a + y / b <= 1); }
      else if (lvl === 2) { do { pickFr(); } while (x / a === y / b); if (x / a < y / b) { [a, b] = [b, a]; [x, y] = [y, x]; } }
      else pickFr();
      const L = lcm(a, b), X = x * L / a, Y = y * L / b;
      if (lvl <= 2) {
        const add = lvl < 2, n = add ? X + Y : X - Y;
        return { q: `${f(x, a)} ${add ? '+' : '−'} ${f(y, b)} = □`, pic: lvl === 0 ? twoBars(x, a, y, b) : '', type: add && lvl === 1 ? 'mixed' : 'fraction', answer: add && lvl === 1 ? toMixedAns(n, L) : simp(n, L),
          hint: `${a}와 ${b}의 최소공배수 ${L}로 통분해요.`, steps: [`통분: ${f(X, L)} ${add ? '+' : '−'} ${f(Y, L)}`, `분자끼리: ${X} ${add ? '+' : '−'} ${Y} = ${n} → ${f(n, L)}`, `답: <b>${showMixed(n, L)}</b>`] };
      }
      const w1 = R(2, 5), w2 = R(1, w1 - 1), add = lvl === 3;
      if (!add && X >= Y) { if (x / a === y / b) return this.problem(4); [a, b, x, y] = [b, a, y, x]; }
      const L2 = lcm(a, b), X2 = x * L2 / a, Y2 = y * L2 / b;
      const tot = add ? (w1 * L2 + X2) + (w2 * L2 + Y2) : (w1 * L2 + X2) - (w2 * L2 + Y2);
      if (tot <= 0) return this.problem(lvl);
      const steps = add ? [`통분: ${w1}${f(X2, L2)} + ${w2}${f(Y2, L2)}`, `자연수끼리 ${w1 + w2}, 분수끼리 ${f(X2 + Y2, L2)}`, `답: <b>${showMixed(tot, L2)}</b>`]
        : [`통분: ${w1}${f(X2, L2)} − ${w2}${f(Y2, L2)}`, X2 < Y2 ? `${X2} − ${Y2}를 할 수 없어서 1을 빌려와요: ${w1 - 1}${f(X2 + L2, L2)} − ${w2}${f(Y2, L2)}` : `자연수끼리, 분수끼리 빼요.`, `답: <b>${showMixed(tot, L2)}</b>`];
      return { q: `${w1}${f(x, a)} ${add ? '+' : '−'} ${w2}${f(y, b)} = □`, type: 'mixed', answer: toMixedAns(tot, L2),
        hint: '통분한 다음 자연수끼리, 분수끼리 계산해요.', steps };
    },
  });

  // ===================== 수의 범위와 어림하기 (5-2) =====================
  const RANGE = {
    '이상': [true, 'a'], '이하': [true, 'b'], '초과': [false, 'a'], '미만': [false, 'b'],
  };
  const roundTo = (n, u, mode) => mode === '올림' ? Math.ceil(n / u) * u : mode === '버림' ? Math.floor(n / u) * u : Math.round(n / u) * u;
  MT.unit('g5-range', {
    intro: '이상·이하·초과·미만으로 수의 범위를 나타내고 올림·버림·반올림을 해요.',
    learn: [
      { title: '이상과 이하', body: `${D.line2(10, 20, 1, { range: { a: 13, b: null, aIn: true } })}<p><b>13 이상</b>: 13과 같거나 큰 수 (● 포함)</p>
        ${D.line2(10, 20, 1, { range: { a: null, b: 17, bIn: true } })}<p><b>17 이하</b>: 17과 같거나 작은 수</p>` },
      { title: '초과와 미만', body: `${D.line2(10, 20, 1, { range: { a: 13, b: null, aIn: false } })}<p><b>13 초과</b>: 13보다 큰 수 (○ 13은 빠져요)</p>
        ${D.line2(10, 20, 1, { range: { a: null, b: 17, bIn: false } })}<p><b>17 미만</b>: 17보다 작은 수</p>` },
      { title: '범위를 함께 쓰기', body: `${D.line2(10, 20, 1, { range: { a: 12, b: 16, aIn: true, bIn: false } })}<p><b>12 이상 16 미만</b>인 자연수: 12, 13, 14, 15</p>` },
      { title: '올림과 버림', body: `<p><b>올림</b>: 구하려는 자리 아래 수를 올려서 나타내요. 342 → (백의 자리까지) <b>400</b></p>
        <p><b>버림</b>: 구하려는 자리 아래 수를 버려요. 342 → (백의 자리까지) <b>300</b></p>` },
      { title: '반올림', body: `<p>구하려는 자리 바로 아래 숫자가 <b>0~4면 버리고, 5~9면 올려요</b>.</p>${big('3<b class="hl">4</b>2 → 300 &nbsp;&nbsp; 3<b class="hl">5</b>2 → 400')}` },
    ],
    problem(lvl) {
      if (lvl === 0) {
        const a = R(10, 40), b = a + R(4, 9), [la, lb] = [pick(['이상', '초과']), pick(['이하', '미만'])];
        const lo = la === '이상' ? a : a + 1, hi = lb === '이하' ? b : b - 1;
        return { q: `${a} ${la} ${b} ${lb}인 자연수는 모두 몇 개일까요?`, pic: D.line2(a - 2, b + 2, 1, { range: { a, b, aIn: la === '이상', bIn: lb === '이하' } }), type: 'number', answer: hi - lo + 1, unit: '개',
          hint: '이상·이하는 그 수를 포함하고, 초과·미만은 포함하지 않아요.', steps: [`가장 작은 수: ${lo}, 가장 큰 수: ${hi}`, `${lo}부터 ${hi}까지: ${hi} − ${lo} + 1 = <b>${hi - lo + 1}개</b>`] };
      }
      if (lvl === 1) {
        const a = R(20, 50), b = a + R(5, 10);
        const inside = R(a + 1, b - 1), outs = [a, b, a - R(1, 5), b + R(1, 5)];
        return { q: `${a} 초과 ${b} 미만인 수를 골라 보세요.`, ...choice(inside, outs),
          hint: '초과와 미만은 경계의 수를 포함하지 않아요.', steps: [`${a}와 ${b}는 포함되지 않아요.`, `${a}보다 크고 ${b}보다 작은 수: <b>${inside}</b>`] };
      }
      const mode = ['올림', '버림', '반올림'][lvl - 2];
      const u = pick([10, 100, 1000]), n = R(u + 1, u * 99) + (u === 10 ? 0 : 0);
      if (n % u === 0) return this.problem(lvl);
      const ans = roundTo(n, u, mode), uname = { 10: '십', 100: '백', 1000: '천' }[u];
      const below = Math.floor((n % u) / (u / 10));
      return { q: `${j(n, '을/를')} <b>${mode}</b>하여 ${uname}의 자리까지 나타내 보세요.`, type: 'number', answer: ans,
        hint: mode === '반올림' ? `${uname}의 자리 바로 아래 숫자를 봐요. 5 이상이면 올려요.` : mode === '올림' ? `${uname}의 자리 아래 수를 올려요.` : `${uname}의 자리 아래 수를 버려요.`,
        steps: [mode === '반올림' ? `${uname}의 자리 바로 아래 숫자: ${below} → ${below >= 5 ? '5 이상이라 올려요' : '5보다 작아서 버려요'}` : `${uname}의 자리 아래 수: ${n % u}`, `${n} → <b>${ans}</b>`] };
    },
  });

  // ===================== 분수의 곱셈 (5-2) =====================
  const areaMul = (n1, d1, n2, d2) => {
    const S = 200, cw = S / d1, rh = S / d2;
    let s = '';
    for (let c = 0; c < d1; c++) for (let r = 0; r < d2; r++) {
      const inC = c < n1, inR = r < n2;
      s += D.rect(10 + c * cw, 10 + r * rh, cw, rh, { fill: inC && inR ? C.purple : inC ? '#a5d8ff' : inR ? '#ffd8a8' : '#fff', sw: 1 });
    }
    s += D.rect(10, 10, S, S, { sw: 2.5 });
    return D.svg(S + 20, S + 20, s, 220);
  };
  MT.unit('g5-fracmul', {
    intro: '분수의 곱셈을 막대와 넓이 그림으로 이해해요.',
    learn: [
      { title: '(분수) × (자연수)', body: `${D.fracBar(5, D.fill(5, 2, C.blue), { w: 260, h: 34 })}${D.fracBar(5, D.fill(5, 2, C.blue), { w: 260, h: 34 })}${D.fracBar(5, D.fill(5, 2, C.blue), { w: 260, h: 34 })}
        ${big(`${f(2, 5)} × 3 = ${f('2 × 3', 5)} = ${f(6, 5)} = 1${f(1, 5)}`)}<p>분자에 자연수를 곱해요.</p>` },
      { title: '(자연수) × (분수)', body: `${D.groups(3, 2, '🍪')}<p>6의 ${f(2, 3)} → 6개를 3묶음으로 나눈 것 중 2묶음 = 4개</p>${big(`6 × ${f(2, 3)} = ${f('6 × 2', 3)} = 4`)}` },
      { title: '(분수) × (분수)', body: `${areaMul(2, 3, 3, 4)}<p>가로 ${f(2, 3)}(파랑) × 세로 ${f(3, 4)}(주황) = 겹친 보라색 부분</p>${big(`${f(2, 3)} × ${f(3, 4)} = ${f('2 × 3', '3 × 4')} = ${f(6, 12)} = ${f(1, 2)}`)}
        ${tip('분자는 분자끼리, 분모는 분모끼리 곱해요.')}` },
      { title: '약분을 먼저 하면 편해요', body: `${big(`${f(4, 9)} × ${f(3, 8)} = ${f('4 × 3', '9 × 8')}`)}<p>4와 8, 3과 9를 먼저 약분하면 ${f(1, 3)} × ${f(1, 2)} = <b>${f(1, 6)}</b></p>` },
      { title: '대분수의 곱셈', body: `<p>대분수는 <b>가분수로 바꾼 다음</b> 곱해요.</p>${big(`1${f(1, 2)} × ${f(2, 3)} = ${f(3, 2)} × ${f(2, 3)} = 1`)}` },
    ],
    problem(lvl) {
      let n1, d1, n2, d2, q;
      if (lvl === 0) { d1 = R(3, 9); n1 = R(1, d1 - 1); const k = R(2, 6); n2 = k; d2 = 1; q = `${f(n1, d1)} × ${k} = □`; }
      else if (lvl === 1) { d2 = R(2, 6); n2 = R(1, d2 - 1); const k = d2 * R(1, 4); n1 = k; d1 = 1; q = `${k} × ${f(n2, d2)} = □`; }
      else if (lvl === 2) { d1 = R(2, 7); n1 = R(1, d1 - 1); d2 = R(2, 7); n2 = R(1, d2 - 1); q = `${f(n1, d1)} × ${f(n2, d2)} = □`; }
      else if (lvl === 3) { d1 = R(2, 5); const w = R(1, 3), nn = R(1, d1 - 1); n1 = w * d1 + nn; d2 = R(2, 6); n2 = R(1, d2 - 1); q = `${w}${f(nn, d1)} × ${f(n2, d2)} = □`; }
      else { d1 = R(2, 6); n1 = R(1, d1 - 1); d2 = R(2, 6); n2 = R(1, d2 - 1); q = `가로가 ${f(n1, d1)} m, 세로가 ${f(n2, d2)} m인 직사각형 모양 꽃밭의 넓이는 몇 m²일까요?`; }
      const N = n1 * n2, Dd = d1 * d2, [sn, sd] = simp(N, Dd);
      const steps = [];
      if (lvl === 3) steps.push(`대분수를 가분수로: ${f(n1, d1)}`);
      steps.push(`${f(`${n1} × ${n2}`, `${d1} × ${d2}`)} = ${f(N, Dd)}`.replace(/× 1<\/span><\/span>/, '</span></span>'));
      steps.push(`약분해서 나타내면 <b>${showMixed(N, Dd)}</b>`);
      if (lvl === 2 || lvl === 4) steps.unshift(`넓이 그림으로 보면 보라색 부분이에요.${areaMul(n1, d1, n2, d2)}`);
      const type = sd === 1 ? 'number' : sn > sd ? 'mixed' : 'fraction';
      return { q, type, answer: type === 'number' ? sn : type === 'mixed' ? toMixedAns(N, Dd) : [sn, sd], unit: lvl === 4 ? 'm²' : '',
        hint: '분자는 분자끼리, 분모는 분모끼리 곱해요. 자연수는 분모가 1인 분수로 생각해요.', steps };
    },
  });

  // ===================== 합동과 대칭 (5-2) =====================
  const POLY = { T: [[0, 0], [1, 0], [2, 0], [1, 1]], U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], X: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], S5: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] };
  const cpic = k => D.cells(POLY[k].map(([x, y]) => [x, y]), { n: 3, a: 26, color: C.green });
  MT.unit('g5-congsym', {
    intro: '포개었을 때 꼭 맞는 합동, 접거나 돌렸을 때 겹치는 대칭을 알아봐요.',
    learn: [
      { title: '합동', body: `${row(D.shape([[0, 2], [3, 2], [1, 0]], { w: 180, h: 140, vlab: ['ㄱ', 'ㄴ', 'ㄷ'] }), D.shape([[3, 0], [0, 0], [2, 2]], { w: 180, h: 140, vlab: ['ㄹ', 'ㅁ', 'ㅂ'] }))}
        <p>모양과 크기가 같아서 포개었을 때 <b>완전히 겹치는</b> 두 도형을 서로 <b>합동</b>이라고 해요.</p>` },
      { title: '대응점, 대응변, 대응각', body: `<p>합동인 두 도형을 포개었을 때 겹치는 점, 변, 각을 대응점, 대응변, 대응각이라고 해요.</p>
        ${tip('합동인 도형에서 대응변의 길이와 대응각의 크기는 서로 같아요.')}` },
      { title: '선대칭도형', body: `${row(D.cells(POLY.T, { n: 3, a: 30, axis: 'v', color: C.green }), D.cells(POLY.U, { n: 3, a: 30, axis: 'v', color: C.green }))}
        <p>한 직선을 따라 접었을 때 완전히 겹치는 도형이에요. 그 직선이 <b>대칭축</b>이에요.</p>` },
      { title: '점대칭도형', body: `${row(cpic('Z'), cpic('S5'))}<p>한 점을 중심으로 <b>180° 돌렸을 때</b> 처음 도형과 완전히 겹치는 도형이에요. 그 점이 <b>대칭의 중심</b>이에요.</p>` },
      { title: '정다각형의 대칭축', body: `${row(D.shape(D.regPts(3, 1), { w: 120, h: 110 }), D.shape(D.regPts(4, 1, 0, 0, 45), { w: 120, h: 110 }), D.shape(D.regPts(5, 1), { w: 120, h: 110 }), D.shape(D.regPts(6, 1), { w: 120, h: 110 }))}
        <p>정삼각형 3개, 정사각형 4개, 정오각형 5개, 정육각형 6개 → 정□각형의 대칭축은 <b>□개</b>!</p>` },
    ],
    problem(lvl) {
      if (lvl <= 1) {
        const a = R(4, 12), b = R(4, 12), angle = R(40, 100);
        const A = D.shape([[0, 2], [3, 2], [1, 0]], { w: 200, h: 150, vlab: ['ㄱ', 'ㄴ', 'ㄷ'], side: [`${a} cm`, `${b} cm`, ''] });
        const B = D.shape([[3, 0], [0, 0], [2, 2]], { w: 200, h: 150, vlab: ['ㄹ', 'ㅁ', 'ㅂ'] });
        if (lvl === 0) return { q: '두 삼각형은 서로 합동이에요. 변 ㄹㅁ의 길이는 몇 cm일까요?', pic: row(A, B), type: 'number', answer: a, unit: 'cm',
          hint: '점 ㄱ ↔ ㄹ, ㄴ ↔ ㅁ, ㄷ ↔ ㅂ이 대응점이에요.', steps: ['변 ㄹㅁ의 대응변은 변 ㄱㄴ이에요.', `대응변의 길이는 같아요 → <b>${a} cm</b>`] };
        return { q: `두 삼각형은 서로 합동이에요. 각 ㄱㄴㄷ이 ${angle}°일 때 각 ㄹㅁㅂ은 몇 도일까요?`, pic: row(A, B), type: 'number', answer: angle, unit: '°',
          hint: '합동인 도형에서 대응각의 크기는 같아요.', steps: ['각 ㄹㅁㅂ의 대응각은 각 ㄱㄴㄷ이에요.', `<b>${angle}°</b>`] };
      }
      if (lvl === 2) { const n = R(3, 8); const nm = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 7: '정칠각형', 8: '정팔각형' }[n];
        return { q: `${nm}의 대칭축은 모두 몇 개일까요?`, pic: D.shape(D.regPts(n, 1), { w: 180, h: 170 }), type: 'number', answer: n, unit: '개',
          hint: '꼭짓점과 마주 보는 변(또는 꼭짓점)을 잇는 선을 생각해 봐요.', steps: [`정다각형의 대칭축 수 = 변의 수`, `<b>${n}개</b>`] }; }
      const good = lvl === 3 ? pick(['T', 'U', 'X']) : pick(['Z', 'S5']);
      const bad = MT.shuffle(lvl === 3 ? ['L', 'F', 'P', 'Z'] : ['L', 'F', 'P', 'T']).slice(0, 3);
      const all = MT.shuffle([good, ...bad]);
      return { q: lvl === 3 ? '<b>선대칭도형</b>을 골라 보세요.' : '<b>점대칭도형</b>을 골라 보세요.', type: 'choice', choices: all.map(cpic), answer: all.indexOf(good),
        hint: lvl === 3 ? '반으로 접었을 때 완전히 겹치는 도형을 찾아요.' : '180° 돌렸을 때 처음 모양과 같은 도형을 찾아요.', steps: [`${lvl === 3 ? D.cells(POLY[good], { n: 3, a: 30, axis: 'v', color: C.green }) : cpic(good)}`, lvl === 3 ? '빨간 선을 따라 접으면 완전히 겹쳐요.' : '가운데 점을 중심으로 180° 돌리면 똑같아요.'] };
    },
  });

  // ===================== 소수의 곱셈 (5-2) =====================
  const dp = x => (String(x).split('.')[1] || '').length;
  MT.unit('g5-decmul', {
    intro: '소수의 곱셈을 자연수의 곱셈처럼 하고 소수점의 위치를 찾아요.',
    learn: [
      { title: '(소수) × (자연수)', body: `<p>0.3 × 4 = 0.1이 3 × 4 = 12개 → <b>1.2</b></p>${D.fracBar(10, D.fill(10, 3, C.blue), { w: 260, h: 30 })}${D.fracBar(10, D.fill(10, 3, C.blue), { w: 260, h: 30 })}${D.fracBar(10, D.fill(10, 3, C.blue), { w: 260, h: 30 })}${D.fracBar(10, D.fill(10, 3, C.blue), { w: 260, h: 30 })}` },
      { title: '(소수) × (소수)', body: `${D.hundredGrid(28, C.purple)}<p>0.4 × 0.7: 4 × 7 = 28, 소수점 아래 자리 수가 1 + 1 = 2개 → <b>0.28</b></p>` },
      { title: '소수점의 위치', body: `${big('2.6 × 1.3 → 26 × 13 = 338 → 3.38')}<p>곱하는 두 수의 소수점 아래 자리 수를 <b>더한 만큼</b> 곱의 소수점을 찍어요.</p>` },
      { title: '10, 100, 0.1을 곱하면', body: `${big('3.14 × 10 = 31.4 &nbsp; 3.14 × 100 = 314')}${big('52 × 0.1 = 5.2 &nbsp; 52 × 0.01 = 0.52')}
        ${tip('10을 곱하면 소수점이 오른쪽으로 한 칸, 0.1을 곱하면 왼쪽으로 한 칸 옮겨져요.')}` },
    ],
    problem(lvl) {
      let a, b;
      if (lvl === 0) { a = R(1, 9) / 10; b = R(2, 9); }
      else if (lvl === 1) { a = R(2, 9); b = R(11, 59) / 10; }
      else if (lvl === 2) { a = R(1, 9) / 10; b = R(1, 9) / 10; }
      else if (lvl === 3) { a = R(11, 49) / 10; b = R(11, 39) / 10; }
      else { a = R(101, 999) / 100; b = pick([10, 100, 1000, 0.1, 0.01]); }
      const ans = round(a * b, 4), ia = Math.round(a * 10 ** dp(a)), ib = Math.round(b * 10 ** dp(b)), places = dp(a) + dp(b);
      return { q: `${a} × ${b} = □`, pic: lvl === 2 ? D.hundredGrid(Math.round(a * b * 100), C.purple) : '', type: 'number', answer: ans,
        hint: lvl === 4 ? '10, 100을 곱하면 소수점이 오른쪽으로, 0.1, 0.01을 곱하면 왼쪽으로 옮겨져요.' : '소수점을 빼고 자연수처럼 곱한 다음, 소수점 아래 자리 수를 더한 만큼 소수점을 찍어요.',
        steps: lvl === 4 ? [`${b >= 1 ? `${b}를 곱하면 소수점이 오른쪽으로 ${String(b).length - 1}칸` : `${b}를 곱하면 소수점이 왼쪽으로 ${dp(b)}칸`} 옮겨져요.`, `<b>${ans}</b>`]
          : [`자연수처럼: ${ia} × ${ib} = ${ia * ib}`, `소수점 아래 자리 수: ${dp(a)} + ${dp(b)} = ${places}`, `<b>${ans}</b>`] };
    },
  });

  // ===================== 직육면체 (5-2) =====================
  MT.unit('g5-cuboid', {
    intro: '직육면체와 정육면체의 면, 모서리, 꼭짓점을 알고 겨냥도와 전개도를 봐요.',
    learn: [
      { title: '직육면체', body: `${D.cuboid(4, 2.5, 3)}<p>직사각형 <b>6개</b>로 둘러싸인 도형이에요.</p>${big('면 6개, 모서리 12개, 꼭짓점 8개')}` },
      { title: '정육면체', body: `${D.cuboid(3, 3, 3, { color: C.orange })}<p>정사각형 6개로 둘러싸인 도형이에요. 모서리 12개의 길이가 모두 같아요. 🎲</p>` },
      { title: '겨냥도', body: `${D.cuboid(4, 2.5, 3)}<p>보이는 모서리는 실선(9개), 보이지 않는 모서리는 <b>점선(3개)</b>으로 그려요.</p><p>보이는 면 3개, 보이는 꼭짓점 7개!</p>` },
      { title: '직육면체의 성질', body: `<p>마주 보는 면은 서로 <b>평행</b>해요 (3쌍). 한 면과 만나는 면은 <b>수직</b>이에요 (4개).</p>${tip('주사위의 마주 보는 면의 눈의 합은 7이에요. 1 ↔ 6, 2 ↔ 5, 3 ↔ 4')}` },
      { title: '전개도', body: `${D.gridShape(4, 3, [{ pts: [[1, 0], [2, 0], [2, 3], [1, 3]], fill: C.blue }, { pts: [[0, 1], [4, 1], [4, 2], [0, 2]], fill: C.blue }], { cell: 40 })}
        <p>모서리를 잘라 펼친 그림이에요. 접으면 정육면체가 돼요.</p>` },
    ],
    problem(lvl) {
      if (lvl === 0) { const a = R(3, 12), b = R(2, 10), c = R(2, 8); return { q: '직육면체의 모든 모서리 길이의 합은 몇 cm일까요?', pic: D.cuboid(a, c, b, { labels: [`${a} cm`, `${c} cm`, `${b} cm`] }),
        type: 'number', answer: 4 * (a + b + c), unit: 'cm', hint: '길이가 같은 모서리가 4개씩 3묶음 있어요.', steps: [`(${a} + ${b} + ${c}) × 4`, `= ${a + b + c} × 4 = <b>${4 * (a + b + c)} cm</b>`] }; }
      if (lvl === 1) { const a = R(2, 12); return { q: `한 모서리가 ${a} cm인 정육면체의 모든 모서리 길이의 합은?`, pic: D.cuboid(a, a, a, { color: C.orange, labels: [`${a} cm`] }), type: 'number', answer: 12 * a, unit: 'cm',
        hint: '정육면체는 모서리 12개의 길이가 모두 같아요.', steps: [`${a} × 12 = <b>${12 * a} cm</b>`] }; }
      if (lvl === 2) { const [qq, ans] = pick([['보이지 않는 모서리', 3], ['보이는 모서리', 9], ['보이는 꼭짓점', 7], ['보이는 면', 3]]);
        return { q: `직육면체의 겨냥도에서 <b>${qq}</b>는 몇 개일까요?`, pic: D.cuboid(4, 2.5, 3), type: 'number', answer: ans, unit: '개',
          hint: '실선은 보이는 모서리, 점선은 보이지 않는 모서리예요.', steps: [`${qq}를 세어 봐요.`, `<b>${ans}개</b>`] }; }
      if (lvl === 3) { const a = R(2, 12); return { q: `모든 모서리 길이의 합이 ${12 * a} cm인 정육면체의 한 모서리는 몇 cm일까요?`, type: 'number', answer: a, unit: 'cm',
        hint: '정육면체의 모서리는 12개예요.', steps: [`${12 * a} ÷ 12 = <b>${a} cm</b>`] }; }
      const [qq, ans, u] = pick([['직육면체에서 한 면과 <b>수직인 면</b>은 몇 개일까요?', 4, '개'], ['직육면체에서 한 면과 <b>평행한 면</b>은 몇 개일까요?', 1, '개'], ['직육면체에서 서로 <b>평행한 면</b>은 모두 몇 쌍일까요?', 3, '쌍']]);
      return { q: qq, pic: D.cuboid(4, 2.5, 3), type: 'number', answer: ans, unit: u,
        hint: '마주 보는 면은 평행하고, 이웃한 면은 수직이에요.', steps: ['마주 보는 면끼리 평행(3쌍), 한 면과 만나는 면 4개는 수직이에요.', `<b>${ans}${u}</b>`] };
    },
  });

  // ===================== 평균과 가능성 (5-2) =====================
  const spinner = (k, n) => D.pie(n, Array.from({ length: n }, (_, i) => (i < k ? C.red : C.blue)), { r: 70 });
  MT.unit('g5-avg', {
    intro: '자료를 고르게 하는 평균을 구하고, 일이 일어날 가능성을 말과 수로 나타내요.',
    learn: [
      { title: '평균이란?', body: `${D.barGraph(['가', '나', '다', '라'], [6, 2, 5, 3], { unit: '개', w: 360 })}<p>많은 것에서 적은 것으로 옮겨 <b>고르게</b> 하면 모두 4개가 돼요. 이 값을 <b>평균</b>이라고 해요.</p>` },
      { title: '평균 구하기', body: `${big('평균 = (자료 값의 합) ÷ (자료의 수)')}<p>(6 + 2 + 5 + 3) ÷ 4 = 16 ÷ 4 = <b>4</b></p>` },
      { title: '평균으로 모르는 값 구하기', body: `<p>네 번 시험의 평균이 80점이면 합계는 80 × 4 = <b>320점</b>이에요.</p><p>세 번의 점수가 75, 85, 70이면 나머지 하나는 320 − 230 = <b>90점</b></p>` },
      { title: '가능성', body: `${row(spinner(0, 4), spinner(2, 4), spinner(4, 4))}<p>빨간색에 멈출 가능성: <b>불가능하다(0)</b> · <b>반반이다(${f(1, 2)})</b> · <b>확실하다(1)</b></p>
        ${tip('가능성은 0부터 1까지의 수로 나타낼 수 있어요.')}` },
    ],
    problem(lvl) {
      if (lvl <= 1) {
        const n = lvl === 0 ? 4 : 5, avg = R(lvl === 0 ? 5 : 70, lvl === 0 ? 20 : 95), vals = Array(n).fill(avg);
        for (let k = 0; k < 6; k++) { const i = R(0, n - 1), jj = R(0, n - 1), d = R(1, 5); if (vals[jj] - d > 0 && vals[i] + d <= 100) { vals[i] += d; vals[jj] -= d; } }
        const sum = vals.reduce((a, b) => a + b);
        return { q: lvl === 0 ? `${vals.join(', ')}의 평균을 구해 보세요.` : `수학 점수가 ${vals.map(v => v + '점').join(', ')}이에요. 평균은 몇 점일까요?`, pic: lvl === 0 ? D.barGraph(vals.map((_, i) => String(i + 1)), vals, { w: 360 }) : '',
          type: 'number', answer: avg, unit: lvl === 1 ? '점' : '', hint: '모두 더한 다음 자료의 수로 나눠요.', steps: [`합: ${vals.join(' + ')} = ${sum}`, `${sum} ÷ ${n} = <b>${avg}</b>`] };
      }
      if (lvl === 2) {
        const avg = R(70, 90), known = [R(60, 100), R(60, 100), R(60, 100)], miss = avg * 4 - known.reduce((a, b) => a + b);
        if (miss < 40 || miss > 100) return this.problem(2);
        return { q: `네 번 본 시험의 평균이 ${avg}점이에요. 세 번의 점수가 ${known.join('점, ')}점일 때, 나머지 한 번의 점수는?`, type: 'number', answer: miss, unit: '점',
          hint: '평균 × 횟수 = 전체 합계예요.', steps: [`합계: ${avg} × 4 = ${avg * 4}`, `세 번의 합: ${known.reduce((a, b) => a + b)}`, `${avg * 4} − ${known.reduce((a, b) => a + b)} = <b>${miss}점</b>`] };
      }
      if (lvl === 3) {
        const [qq, a] = pick([['주사위를 던질 때 7의 눈이 나올 가능성', 0], ['동전을 던질 때 그림 면이 나올 가능성', 1], ['주사위를 던질 때 6 이하의 눈이 나올 가능성', 2], ['주사위를 던질 때 짝수의 눈이 나올 가능성', 1], ['흰 바둑돌만 든 주머니에서 흰 바둑돌을 꺼낼 가능성', 2]]);
        const opts = ['0', f(1, 2), '1'];
        return { q: `<b>${qq}</b>을 수로 나타내면?`, type: 'choice', choices: opts, answer: a,
          hint: '불가능하면 0, 반반이면 2분의 1, 확실하면 1이에요.', steps: [`${['일어날 수 없어요 → 불가능하다', '일어날 경우가 반반이에요', '반드시 일어나요 → 확실하다'][a]}`, `<b>${opts[a]}</b>`] };
      }
      const k = pick([0, 2, 4]), words = ['불가능하다', '반반이다', '확실하다'], idx = k / 2;
      return { q: '회전판을 돌릴 때 화살이 <b>빨간색</b>에 멈출 가능성을 말로 나타내면?', pic: spinner(k, 4), ...choice(words[idx], words),
        hint: '빨간색이 차지하는 부분을 봐요.', steps: [`빨간색 ${k}칸 / 전체 4칸`, `<b>${words[idx]}</b>`] };
    },
  });
})();
