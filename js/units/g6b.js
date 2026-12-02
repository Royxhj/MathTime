// 6학년 나머지 단원
(() => {
  const { R, pick, j, p, f, mf, big, tip, row, choice, distinct, fmt, round, gcd, lcm } = MT, D = MT.D, C = D.C;
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const show = (n, d) => { [n, d] = simp(n, d); if (d === 1) return String(n); const w = Math.floor(n / d); return w ? mf(w, n % d, d) : f(n, d); };
  // 답의 형태 정하기: 자연수 / 진분수 / 대분수
  const ans = (n, d) => {
    [n, d] = simp(n, d);
    if (d === 1) return { type: 'number', answer: n };
    if (n > d) return { type: 'mixed', answer: [Math.floor(n / d), n % d, d] };
    return { type: 'fraction', answer: [n, d] };
  };

  // ===================== 분수의 나눗셈 (6-1) =====================
  MT.unit('g6-fracdiv1', {
    intro: '(자연수) ÷ (자연수)의 몫을 분수로 나타내고, (분수) ÷ (자연수)를 계산해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      let N, Dd, q, steps;
      if (lvl <= 1) {
        let a, b; do { a = R(1, 12); b = R(2, 9); } while (lvl === 0 ? a >= b : a <= b || a % b === 0);
        N = a; Dd = b; q = `${a} ÷ ${b}의 몫을 분수로 나타내 보세요.`;
        steps = [`${a} ÷ ${b} = ${f(a, b)}`, `답: <b>${show(a, b)}</b>`];
      } else if (lvl === 2) {
        const d = R(3, 9), k = R(2, 4), m = R(1, Math.floor((d - 1) / k)); const n = k * m;
        N = m; Dd = d; q = `${f(n, d)} ÷ ${k} = □`; steps = [`분자 ${n}을 ${k}로 나눠요.`, `${f(`${n} ÷ ${k}`, d)} = <b>${show(m, d)}</b>`];
      } else if (lvl === 3) {
        let n, d, k; do { d = R(2, 9); n = R(1, d - 1); k = R(2, 6); } while (n % k === 0);
        N = n; Dd = d * k; q = `${f(n, d)} ÷ ${k} = □`; steps = [`${f(n, d)} × ${f(1, k)}`, `${f(n, `${d} × ${k}`)} = ${f(n, d * k)}`, `답: <b>${show(n, d * k)}</b>`];
      } else {
        const d = R(2, 5), w = R(1, 3), r = R(1, d - 1), k = R(2, 5), n = w * d + r;
        N = n; Dd = d * k; q = `${w}${f(r, d)} ÷ ${k} = □`; steps = [`가분수로: ${f(n, d)}`, `${f(n, d)} × ${f(1, k)} = ${f(n, d * k)}`, `답: <b>${show(n, d * k)}</b>`];
      }
      return { q, ...ans(N, Dd), hint: lvl <= 1 ? '나누어지는 수가 분자, 나누는 수가 분모가 돼요.' : '÷ (자연수)는 × (1/자연수)로 바꿔 계산할 수 있어요.', steps };
    },
  });

  // ===================== 각기둥과 각뿔 (6-1) =====================
  const NM = { 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔', 9: '구', 10: '십' };
  MT.unit('g6-prism', {
    intro: '각기둥과 각뿔의 구성 요소를 알고 면, 모서리, 꼭짓점의 수를 구해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      const n = R(3, 8);
      if (lvl <= 2) {
        const kind = lvl === 2 ? 'pyramid' : 'prism', nm = `${NM[n]}각${kind === 'prism' ? '기둥' : '뿔'}`;
        const what = lvl === 0 ? '모서리' : pick(['면', '꼭짓점', '모서리']);
        const val = kind === 'prism' ? { 면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n }[what] : { 면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1 }[what];
        const rule = kind === 'prism' ? { 면: '(밑면의 변의 수) + 2', 모서리: '(밑면의 변의 수) × 3', 꼭짓점: '(밑면의 변의 수) × 2' }[what] : { 면: '(밑면의 변의 수) + 1', 모서리: '(밑면의 변의 수) × 2', 꼭짓점: '(밑면의 변의 수) + 1' }[what];
        return { q: `${nm}의 <b>${what}</b>${MT.p(what, '은/는')} 몇 개일까요?`, pic: D.solid(n, kind), type: 'number', answer: val, unit: '개',
          hint: `밑면이 ${NM[n]}각형이에요. 밑면의 변의 수를 이용해요.`, steps: [`밑면의 변의 수: ${n}`, `${what} = ${rule}`, `<b>${val}개</b>`] };
      }
      if (lvl === 3) {
        const kind = pick(['prism', 'pyramid']), names = [3, 4, 5, 6].map(k => `${NM[k]}각${kind === 'prism' ? '기둥' : '뿔'}`), m = R(3, 6);
        return { q: '입체도형의 이름은?', pic: D.solid(m, kind), ...choice(names[m - 3], names),
          hint: '밑면의 모양을 보고, 밑면이 2개면 각기둥, 1개면 각뿔이에요.', steps: [`밑면: ${NM[m]}각형, 밑면 ${kind === 'prism' ? '2개 → 기둥' : '1개 → 뿔'}`, `<b>${names[m - 3]}</b>`] };
      }
      const m = R(3, 9), names = [m - 1, m, m + 1, m + 2].filter(x => x >= 3 && x <= 10).map(x => `${NM[x]}각기둥`);
      return { q: `모서리가 <b>${3 * m}개</b>인 각기둥의 이름은?`, ...choice(`${NM[m]}각기둥`, names),
        hint: '각기둥의 모서리 수 = (밑면의 변의 수) × 3', steps: [`${3 * m} ÷ 3 = ${m}`, `밑면이 ${NM[m]}각형 → <b>${NM[m]}각기둥</b>`] };
    },
  });

  // ===================== 소수의 나눗셈 (6-1) =====================
  MT.unit('g6-decdiv1', {
    intro: '(소수) ÷ (자연수)를 자연수의 나눗셈을 이용해 계산해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      let k, a, qv;
      if (lvl === 0) { k = R(2, 9); qv = R(11, 99) / 10; }
      else if (lvl === 1) { k = R(3, 9); qv = R(11, 99) / 100; }
      else if (lvl === 2) { k = pick([2, 4, 5, 8]); qv = R(11, 199) / 100; if (Math.round(qv * k * 10) !== qv * k * 10) return this.problem(2); }
      else if (lvl === 3) { k = pick([2, 4, 5, 8]); const n = R(3, 30); if (n % k === 0) return this.problem(3); qv = round(n / k, 4); a = n; }
      else { k = R(3, 8); qv = R(11, 99) / 10; }
      if (a == null) a = round(qv * k, 4);
      const q = lvl === 4 ? `물 ${a} L를 병 ${k}개에 똑같이 나누어 담으면 한 병에 몇 L씩 담을까요?` : `${a} ÷ ${k} = □`;
      return { q, type: 'number', answer: qv, unit: lvl === 4 ? 'L' : '',
        hint: '소수점을 떼고 자연수처럼 나눈 다음, 나누어지는 수의 소수점 위치에 맞추어 몫의 소수점을 찍어요.',
        steps: [lvl === 3 ? `${a} = ${a}.00 으로 생각해요.` : `소수점 없이: ${Math.round(a * 10 ** ((String(a).split('.')[1] || '').length))} ÷ ${k}`, `${a} ÷ ${k} = <b>${qv}</b>`, `확인: ${qv} × ${k} = ${a}`] };
    },
  });

  // ===================== 여러 가지 그래프 (6-1) =====================
  const parts4 = () => { let p; do { p = [R(2, 9), R(2, 9), R(2, 9)].map(x => x * 5); } while (p.reduce((a, b) => a + b) >= 90); return [...p, 100 - p.reduce((a, b) => a + b)]; };
  const ITEMS = ['게임', '운동', '독서', '음악'];
  MT.unit('g6-graphs', {
    intro: '전체에 대한 부분의 비율을 띠그래프와 원그래프로 나타내고 읽어요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      const pc = parts4(), parts = ITEMS.map((x, i) => [x, pc[i]]);
      if (lvl === 0) { const k = R(0, 3); return { q: `띠그래프에서 ${j(ITEMS[k], '이/가')} 차지하는 비율은 몇 %일까요?`, pic: D.bandGraph(parts), type: 'number', answer: pc[k], unit: '%',
        hint: '띠에 적힌 백분율을 읽어요.', steps: [`${ITEMS[k]}: <b>${pc[k]}%</b>`] }; }
      if (lvl === 1) { const k = R(0, 3); return { q: `원그래프에서 <b>?</b>에 알맞은 백분율은?`, pic: D.circleGraph(parts, { hidePct: ITEMS[k] }), type: 'number', answer: pc[k], unit: '%',
        hint: '전체는 100%예요.', steps: [`나머지의 합: ${pc.filter((_, i) => i !== k).join(' + ')} = ${100 - pc[k]}`, `100 − ${100 - pc[k]} = <b>${pc[k]}%</b>`] }; }
      if (lvl === 2) {
        const pairs = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b && pc[a] % pc[b] === 0 && pc[a] > pc[b]) pairs.push([a, b]);
        if (!pairs.length) return this.problem(2);
        const [a, b] = pick(pairs);
        return { q: `${ITEMS[a]}의 비율은 ${ITEMS[b]}의 비율의 몇 배일까요?`, pic: D.circleGraph(parts), type: 'number', answer: pc[a] / pc[b], unit: '배',
          hint: '두 백분율을 나눠요.', steps: [`${pc[a]} ÷ ${pc[b]} = <b>${pc[a] / pc[b]}배</b>`] };
      }
      if (lvl === 3) { const N = pick([200, 300, 400, 500, 1000]), k = R(0, 3); return { q: `학생 ${N}명을 조사한 띠그래프예요. ${j(ITEMS[k], '을/를')} 좋아하는 학생은 몇 명일까요?`, pic: D.bandGraph(parts), type: 'number', answer: (N * pc[k]) / 100, unit: '명',
        hint: '전체 학생 수 × 백분율', steps: [`${ITEMS[k]}: ${pc[k]}%`, `${N} × ${f(pc[k], 100)} = <b>${(N * pc[k]) / 100}명</b>`] }; }
      const N = pick([20, 40, 50]), cnt = pc.map(x => (x * N) / 100);
      if (cnt.some(x => !Number.isInteger(x))) return this.problem(4);
      const k = R(0, 3);
      return { q: `좋아하는 활동을 조사한 표예요. ${j(ITEMS[k], '은/는')} 전체의 몇 %일까요?`, pic: D.table(['활동', ...ITEMS, '합계'], [['학생 수(명)', ...cnt, N]]), type: 'number', answer: pc[k], unit: '%',
        hint: '(항목의 수) ÷ (전체 수) × 100', steps: [`${f(cnt[k], N)} × 100`, `= <b>${pc[k]}%</b>`] };
    },
  });

  // ===================== 직육면체의 부피와 겉넓이 (6-1) =====================
  const box = (w, d, h) => D.cubes(Array.from({ length: d }, () => Array(w).fill(h)), { a: 22 });
  MT.unit('g6-volume', {
    intro: '쌓기나무로 부피를 이해하고 직육면체의 부피와 겉넓이를 구해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      if (lvl === 0) { const w = R(2, 4), d = R(2, 3), h = R(1, 3); return { q: '쌓기나무 한 개의 부피가 1 cm³일 때, 직육면체의 부피는?', pic: box(w, d, h), type: 'number', answer: w * d * h, unit: 'cm³',
        hint: '한 층에 몇 개인지 세고, 층수를 곱해요.', steps: [`한 층: ${w} × ${d} = ${w * d}개`, `${h}층 → ${w * d} × ${h} = <b>${w * d * h} cm³</b>`] }; }
      if (lvl === 1) { const a = R(2, 12), b = R(2, 10), c = R(2, 9); return { q: '직육면체의 부피를 구해 보세요.', pic: D.cuboid(a, c, b, { labels: [`${a} cm`, `${c} cm`, `${b} cm`] }), type: 'number', answer: a * b * c, unit: 'cm³',
        hint: '가로 × 세로 × 높이', steps: [`${a} × ${b} × ${c} = <b>${a * b * c} cm³</b>`] }; }
      if (lvl === 2) { const a = R(2, 10); return { q: `한 모서리가 ${a} cm인 정육면체의 부피는?`, pic: D.cuboid(a, a, a, { color: C.orange, labels: [`${a} cm`] }), type: 'number', answer: a ** 3, unit: 'cm³',
        hint: '한 모서리를 세 번 곱해요.', steps: [`${a} × ${a} × ${a} = <b>${a ** 3} cm³</b>`] }; }
      if (lvl === 3) { const a = R(2, 10), b = R(2, 8), c = R(2, 7); const S = 2 * (a * b + a * c + b * c);
        return { q: '직육면체의 겉넓이를 구해 보세요.', pic: D.cuboid(a, c, b, { labels: [`${a} cm`, `${c} cm`, `${b} cm`] }), type: 'number', answer: S, unit: 'cm²',
          hint: '서로 다른 세 면의 넓이를 더한 다음 2를 곱해요.', steps: [`세 면: ${a}×${b} = ${a * b}, ${a}×${c} = ${a * c}, ${b}×${c} = ${b * c}`, `(${a * b} + ${a * c} + ${b * c}) × 2 = <b>${S} cm²</b>`] }; }
      if (Math.random() < 0.5) { const a = R(2, 12); return { q: `한 모서리가 ${a} cm인 정육면체의 겉넓이는?`, type: 'number', answer: 6 * a * a, unit: 'cm²',
        hint: '정육면체는 여섯 면의 넓이가 모두 같아요.', steps: [`한 면: ${a} × ${a} = ${a * a}`, `${a * a} × 6 = <b>${6 * a * a} cm²</b>`] }; }
      const a = R(2, 10), b = R(2, 8), c = R(2, 9);
      return { q: `부피가 ${a * b * c} cm³이고 가로 ${a} cm, 세로 ${b} cm인 직육면체의 높이는?`, type: 'number', answer: c, unit: 'cm',
        hint: '부피 ÷ (가로 × 세로) = 높이', steps: [`${a} × ${b} = ${a * b}`, `${a * b * c} ÷ ${a * b} = <b>${c} cm</b>`] };
    },
  });

  // ===================== 분수의 나눗셈 (6-2) =====================
  MT.unit('g6-fracdiv2', {
    intro: '(분수) ÷ (분수)를 통분하거나 곱셈으로 바꾸어 계산해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      let N, Dd, q, steps;
      if (lvl <= 1) {
        const d = R(5, 12);
        let a, b; do { a = R(2, d - 1); b = R(1, a - 1); } while (lvl === 0 ? a % b !== 0 : a % b === 0);
        N = a; Dd = b; q = `${f(a, d)} ÷ ${f(b, d)} = □`; steps = [`분모가 같으니까 분자끼리 나눠요.`, `${a} ÷ ${b} = <b>${show(a, b)}</b>`];
      } else if (lvl === 2) {
        let a, b, c, d; do { b = R(2, 9); a = R(1, b - 1); d = R(2, 9); c = R(1, d - 1); } while (b === d);
        N = a * d; Dd = b * c; q = `${f(a, b)} ÷ ${f(c, d)} = □`; steps = [`${f(a, b)} × ${f(d, c)}`, `= ${f(a * d, b * c)}`, `답: <b>${show(a * d, b * c)}</b>`];
      } else if (lvl === 3) {
        const d = R(2, 9), c = R(1, d - 1), k = R(2, 9);
        N = k * d; Dd = c; q = `${k} ÷ ${f(c, d)} = □`; steps = [`${k} × ${f(d, c)}`, `= ${f(k * d, c)}`, `답: <b>${show(k * d, c)}</b>`];
      } else {
        const d = R(3, 10), c = R(1, 3), t = R(2, 5);
        if (c >= d || c * t >= 3 * d) return this.problem(4);
        const a = c * t;
        N = t; Dd = 1; q = `주스 ${show(a, d)} L를 한 컵에 ${f(c, d)} L씩 나누어 담으면 몇 컵이 될까요?`;
        steps = [`${show(a, d)} ÷ ${f(c, d)}`, `${f(a / gcd(a, d), d / gcd(a, d))} ÷ ${f(c, d)} = ${a} ÷ ${c} (통분하면 분자끼리)`, `<b>${t}컵</b>`];
        return { q, type: 'number', answer: t, unit: '컵', hint: '전체 양 ÷ 한 컵의 양', steps };
      }
      return { q, ...ans(N, Dd), hint: '나누는 분수의 분모와 분자를 바꾸어 곱해요.', steps };
    },
  });

  // ===================== 소수의 나눗셈 (6-2) =====================
  MT.unit('g6-decdiv2', {
    intro: '(소수) ÷ (소수)를 자연수의 나눗셈으로 바꾸어 계산하고, 몫을 반올림해요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      if (lvl <= 2) {
        let a, b, qv;
        if (lvl === 0) { b = R(2, 9) / 10; qv = R(2, 9); }
        else if (lvl === 1) { b = R(2, 9) / 10; qv = R(11, 49) / 10; }
        else { b = R(12, 45) / 10; qv = R(2, 9); }
        a = round(b * qv, 4);
        if (lvl === 2 && !Number.isInteger(a)) return this.problem(2);
        const sh = Math.max(1, (String(b).split('.')[1] || '').length), mul = 10 ** sh;
        return { q: `${a} ÷ ${b} = □`, type: 'number', answer: qv,
          hint: '나누는 수가 자연수가 되도록 두 수에 똑같이 10배(100배)를 해요.', steps: [`두 수에 ${mul}배: ${round(a * mul, 4)} ÷ ${round(b * mul, 4)}`, `= <b>${qv}</b>`] };
      }
      if (lvl === 3) { let a, b; do { a = R(2, 20); b = pick([3, 6, 7, 9, 11]); } while (a % b === 0); const v = a / b, r = Math.round(v * 10) / 10;
        return { q: `${a} ÷ ${b}의 몫을 반올림하여 <b>소수 첫째 자리까지</b> 나타내 보세요.`, type: 'number', answer: r,
          hint: '소수 둘째 자리까지 구한 다음, 둘째 자리 숫자를 보고 반올림해요.', steps: [`${a} ÷ ${b} = ${v.toFixed(3)}…`, `소수 둘째 자리 숫자 ${Math.floor(v * 100) % 10} → ${Math.floor(v * 100) % 10 >= 5 ? '올림' : '버림'}`, `<b>${r}</b>`] }; }
      const k = R(2, 5), cnt = R(2, 8), rem = R(1, k * 10 - 1) / 10, L = round(k * cnt + rem, 2);
      return { q: `끈 ${L} m를 ${k} m씩 자르려고 해요. 몇 도막이 되고 몇 m가 남을까요?`, type: 'multi', fields: ['도막', 'm 남음'], answer: [cnt, rem],
        hint: `${k} m가 몇 번 들어가는지 자연수 몫을 구해요.`, steps: [`${k} × ${cnt} = ${k * cnt}`, `남는 끈: ${L} − ${k * cnt} = ${rem}`, `<b>${cnt}도막, ${rem} m</b>`] };
    },
  });

  // ===================== 공간과 입체 (6-2) =====================
  const randHs = () => { let hs; do { const r = R(2, 3), c = R(2, 3); hs = Array.from({ length: r }, () => Array.from({ length: c }, () => R(0, 3))); } while (hs.flat().filter(Boolean).length < 3 || hs[hs.length - 1].every(x => !x) || hs.every(r => !r[0])); return hs; };
  const frontV = hs => hs[0].map((_, c) => Math.max(...hs.map(r => r[c])));
  const sideV = hs => hs.map(r => Math.max(...r)).reverse();
  MT.unit('g6-space', {
    intro: '쌓기나무로 만든 모양을 여러 방향에서 보고 개수를 세요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      const hs = randHs(), total = hs.flat().reduce((a, b) => a + b);
      if (lvl === 0) return { q: '위에서 본 모양에 쌓인 개수를 썼어요. 쌓기나무는 모두 몇 개일까요?', pic: D.topShape(hs, { nums: true, a: 40 }), type: 'number', answer: total, unit: '개',
        hint: '칸에 적힌 수를 모두 더해요.', steps: [`${hs.flat().filter(Boolean).join(' + ')}`, `= <b>${total}개</b>`] };
      if (lvl === 1) return { q: '똑같은 모양으로 쌓는 데 필요한 쌓기나무는 몇 개일까요? (뒤에 숨은 쌓기나무는 없어요)', pic: row(D.cubes(hs, { a: 30 }), D.topShape(hs, { a: 30 })), type: 'number', answer: total, unit: '개',
        hint: '위에서 본 모양의 칸마다 몇 층인지 세어 봐요.', steps: [`${D.topShape(hs, { nums: true, a: 34 })}`, `<b>${total}개</b>`] };
      if (lvl <= 3) {
        const view = lvl === 2 ? frontV(hs) : sideV(hs), k = JSON.stringify(view);
        const opts = [view];
        for (let t = 0; t < 40 && opts.length < 4; t++) { const v = view.map(x => Math.max(1, Math.min(3, x + R(-1, 1)))); if (Math.random() < 0.3) v.reverse(); if (!opts.some(o => JSON.stringify(o) === JSON.stringify(v))) opts.push(v); }
        if (opts.length < 3) return this.problem(lvl);
        const all = MT.shuffle(opts);
        return { q: `쌓기나무를 <b>${lvl === 2 ? '앞' : '오른쪽 옆'}</b>에서 본 모양을 골라 보세요.`, pic: row(D.cubes(hs, { a: 30 }), D.topShape(hs, { nums: true, a: 30 })), type: 'choice', choices: all.map(v => D.viewShape(v)), answer: all.findIndex(v => JSON.stringify(v) === k),
          hint: lvl === 2 ? '앞에서 보면 세로줄마다 가장 높은 층만큼 보여요.' : '오른쪽에서 보면 가로줄마다 가장 높은 층만큼 보여요. 앞쪽 줄이 왼쪽에 보여요.', steps: [`줄마다 가장 높은 층: ${view.join(', ')}`, D.viewShape(view)] };
      }
      const L = R(2, 3), cnt = hs.flat().filter(x => x >= L).length;
      if (!cnt) return this.problem(4);
      return { q: `<b>${L}층</b>에 쌓인 쌓기나무는 몇 개일까요?`, pic: row(D.cubes(hs, { a: 30 }), D.topShape(hs, { nums: true, a: 30 })), type: 'number', answer: cnt, unit: '개',
        hint: `칸에 적힌 수가 ${L} 이상인 칸을 세어요.`, steps: [`${L} 이상인 칸: ${hs.flat().filter(x => x >= L).join(', ')}`, `<b>${cnt}개</b>`] };
    },
  });

  // ===================== 비례식과 비례배분 (6-2) =====================
  MT.unit('g6-proportion', {
    intro: '비의 성질과 비례식을 이용해 모르는 값을 구하고, 전체를 비로 나눠요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || gcd(a, b) !== 1);
      if (lvl === 0) { const k = R(2, 8); return { q: `□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a} : ${b} = □ : ${b * k}</span>`, type: 'number', answer: a * k,
        hint: `후항이 ${b}에서 ${b * k}로 몇 배가 되었나요?`, steps: [`${b} × ${k} = ${b * k}`, `전항에도 ${k}를 곱해요: ${a} × ${k} = <b>${a * k}</b>`] }; }
      if (lvl === 1) { const k = R(2, 9); return { q: `${a * k} : ${b * k}를 가장 간단한 자연수의 비로 나타내 보세요.`, type: 'multi', fields: [':', ''], answer: [a, b],
        hint: '두 수의 최대공약수로 나눠요.', steps: [`최대공약수: ${k}`, `${a * k} ÷ ${k} : ${b * k} ÷ ${k} = <b>${a} : ${b}</b>`] }; }
      if (lvl === 2) { const k = R(2, 8), c = a * k, d = b * k, hide = R(0, 3), vals = [a, b, c, d];
        const txt = vals.map((v, i) => (i === hide ? '□' : v));
        return { q: `비례식에서 □에 알맞은 수를 구해 보세요.<br><span class="hl-b">${txt[0]} : ${txt[1]} = ${txt[2]} : ${txt[3]}</span>`, type: 'number', answer: vals[hide],
          hint: '외항의 곱과 내항의 곱은 같아요.', steps: [`외항의 곱 = 내항의 곱: ${txt[0]} × ${txt[3]} = ${txt[1]} × ${txt[2]}`, `□ = <b>${vals[hide]}</b>`] }; }
      if (lvl === 3) { const k = R(2, 10), N = (a + b) * k, who = R(0, 1);
        return { q: `구슬 ${N}개를 가와 나가 <b>${a} : ${b}</b>로 나누어 가지려고 해요. ${who ? '나' : '가'}는 몇 개를 가질까요?`, type: 'number', answer: who ? b * k : a * k, unit: '개',
          hint: `비의 두 수 ${a}와 ${b}를 더하면 전체를 몇으로 나누어야 하는지 알 수 있어요.`, steps: [`전체를 ${a} + ${b} = ${a + b}로 생각해요.`, `가: ${N} × ${f(a, a + b)} = ${a * k}`, `나: ${N} × ${f(b, a + b)} = ${b * k}`, `<b>${who ? b * k : a * k}개</b>`] }; }
      const sugar = R(2, 5), flour = R(3, 9), m = R(2, 5);
      return { q: `쿠키를 만들 때 설탕과 밀가루를 ${sugar} : ${flour}로 넣어요. 설탕을 ${sugar * m}컵 넣는다면 밀가루는 몇 컵 넣어야 할까요?`, type: 'number', answer: flour * m, unit: '컵',
        hint: '비례식을 세워요: 설탕 : 밀가루 = ' + sugar + ' : ' + flour, steps: [`${sugar} : ${flour} = ${sugar * m} : □`, `${sugar} × □ = ${flour} × ${sugar * m}`, `□ = <b>${flour * m}</b>`] };
    },
  });

  // ===================== 원기둥, 원뿔, 구 (6-2) =====================
  const cylNet = (lr, lh) => {
    let s = `<circle cx="160" cy="40" r="30" fill="#ffd8a8" stroke="${C.ink}" stroke-width="2.5"/>` + D.rect(40, 70, 240, 100, { fill: '#ffe8cc', sw: 2.5 }) + `<circle cx="160" cy="200" r="30" fill="#ffd8a8" stroke="${C.ink}" stroke-width="2.5"/>`;
    s += D.line(160, 40, 190, 40, { color: C.red, sw: 2.5 }) + D.text(175, 28, lr, { size: 13, color: C.red, halo: true });
    s += D.text(160, 185, '', {}) + D.text(160, 120, '옆면', { size: 15 }) + D.text(160, 160, '가로 = 밑면의 둘레', { size: 13, color: C.blue });
    s += D.text(296, 120, lh, { size: 13, color: C.red, anchor: 'start' });
    return D.svg(360, 240, s);
  };
  MT.unit('g6-solids', {
    intro: '원기둥, 원뿔, 구의 모양과 구성 요소, 원기둥의 전개도를 알아봐요.',
    // 개념 설명: js/lessons/g6.js
    problem(lvl) {
      const r = R(2, 10), h = R(3, 15);
      if (lvl === 0) return { q: `밑면의 반지름이 ${r} cm인 원기둥의 전개도에서 <b>옆면의 가로</b>는 몇 cm일까요? (원주율 3.14)`, pic: cylNet(`${r} cm`, `${h} cm`), type: 'number', answer: round(2 * r * 3.14, 3), unit: 'cm',
        hint: '옆면의 가로는 밑면의 둘레와 같아요.', steps: [`밑면의 둘레 = 지름 × 3.14`, `${2 * r} × 3.14 = <b>${round(2 * r * 3.14, 3)} cm</b>`] };
      if (lvl === 1) return { q: `밑면의 반지름이 ${r} cm, 높이가 ${h} cm인 원기둥의 <b>옆면의 넓이</b>는 몇 cm²일까요? (원주율 3.14)`, pic: cylNet(`${r} cm`, `${h} cm`), type: 'number', answer: round(2 * r * 3.14 * h, 3), unit: 'cm²',
        hint: '옆면은 직사각형이에요: (밑면의 둘레) × (높이)', steps: [`가로: ${2 * r} × 3.14 = ${round(2 * r * 3.14, 3)}`, `${round(2 * r * 3.14, 3)} × ${h} = <b>${round(2 * r * 3.14 * h, 3)} cm²</b>`] };
      if (lvl === 2) { const d = 2 * r; return { q: `원뿔의 밑면의 지름이 ${d} cm예요. 밑면의 <b>반지름</b>은 몇 cm일까요?`, pic: D.round3('cone', { extra: D.line(30, 190, 190, 190, { color: C.red, sw: 2.5 }) + D.text(110, 205, `${d} cm`, { size: 14, color: C.red }) }), type: 'number', answer: r, unit: 'cm',
        hint: '반지름 = 지름 ÷ 2', steps: [`${d} ÷ 2 = <b>${r} cm</b>`] }; }
      if (lvl === 3) return { q: `반지름이 ${r} cm인 반원을 지름을 축으로 한 바퀴 돌려 구를 만들었어요. 구의 <b>지름</b>은 몇 cm일까요?`, type: 'number', answer: 2 * r, unit: 'cm',
        hint: '반원의 반지름이 그대로 구의 반지름이 돼요.', steps: [`구의 반지름 = ${r} cm`, `지름 = ${r} × 2 = <b>${2 * r} cm</b>`] };
      const [t, w] = pick([['원기둥의 밑면은 2개예요', ['원뿔의 밑면은 2개예요', '구에는 꼭짓점이 있어요', '원기둥의 옆면은 평평한 면이에요']], ['원뿔에는 꼭짓점이 1개 있어요', ['원기둥에는 꼭짓점이 있어요', '구의 밑면은 1개예요', '원뿔의 밑면은 2개예요']], ['구는 어느 방향에서 보아도 원 모양이에요', ['원뿔은 위에서 보면 삼각형이에요', '원기둥의 밑면은 사각형이에요', '구에는 모선이 있어요']]]);
      return { q: '옳은 설명을 골라 보세요.', ...choice(t, w), hint: '원기둥, 원뿔, 구의 모양을 떠올려 봐요.', steps: [`${row(D.round3('cylinder', { maxW: 120 }), D.round3('cone', { maxW: 120 }), D.round3('sphere', { maxW: 120 }))}`, `옳은 설명: <b>${t}</b>`] };
    },
  });
  MT.H = MT.H || {};
  MT.H.g6 = { box, cylNet, frontV, sideV, show };
})();
