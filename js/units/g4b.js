// 4학년 나머지 단원
(() => {
  const { R, pick, j, p, f, big, tip, row, choice, distinct, fmt, round } = MT, D = MT.D, C = D.C;
  const PL9 = ['억의 자리', '천만의 자리', '백만의 자리', '십만의 자리', '만의 자리', '천의 자리', '백의 자리', '십의 자리', '일의 자리'];
  const PN = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억'];
  const dig = (n, k) => Math.floor(n / 10 ** k) % 10;

  // ===================== 큰 수 (4-1) =====================
  MT.unit('g4-bignum', {
    intro: '만, 억, 조처럼 큰 수를 자릿값 표로 읽고 써요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) {
        const d = [R(1, 9), R(0, 9), R(0, 9), R(0, 9), R(0, 9)], n = d.reduce((a, x) => a * 10 + x, 0);
        return { q: `10000이 ${d[0]}개, 1000이 ${d[1]}개, 100이 ${d[2]}개, 10이 ${d[3]}개, 1이 ${d[4]}개인 수는?`, type: 'number', answer: n,
          hint: '만의 자리부터 차례로 숫자를 써요.', steps: [D.place(n, PL9), `<b>${n}</b>`] };
      }
      if (lvl === 1 || lvl === 3) {
        const n = lvl === 1 ? R(100000, 999999) : R(10000000, 99999999), k = lvl === 1 ? R(3, 5) : R(4, 7);
        return { q: `${n}에서 <b>${PN[k]}의 자리</b> 숫자가 나타내는 값은 얼마일까요?`, type: 'number', answer: dig(n, k) * 10 ** k,
          hint: '오른쪽부터 일, 십, 백, 천, 만, 십만, 백만, 천만… 자리를 세어 봐요.',
          steps: [D.place(n, PL9), `${PN[k]}의 자리 숫자는 ${dig(n, k)}`, `${dig(n, k)} × ${fmt(10 ** k)} = <b>${fmt(dig(n, k) * 10 ** k)}</b>`] };
      }
      if (lvl === 2) {
        const step = pick([10000, 100000, 1000000]), t = R(2, 4), s = R(1, 50) * 10000 + R(0, 9999);
        const seq = Array.from({ length: t + 1 }, (_, k) => s + step * k);
        return { q: `${s}에서 ${fmt(step)}씩 ${t}번 뛰어 센 수는?`, type: 'number', answer: seq[t],
          hint: `${fmt(step)}씩 뛰면 ${PN[String(step).length - 1]}의 자리 숫자가 1씩 커져요.`, steps: [seq.map(fmt).join(' → '), `<b>${fmt(seq[t])}</b>`] };
      }
      let a, b;
      do { a = R(1000000, 9999999); b = a + pick([-1, 1]) * R(1, 9) * 10 ** R(3, 5); } while (a === b || b < 1000000 || b > 9999999);
      return { q: '더 큰 수를 골라 보세요.', ...choice(fmt(Math.max(a, b)), [fmt(Math.min(a, b))]),
        hint: '자리 수가 같으면 높은 자리부터 비교해요.', steps: [D.place(a, PL9) + D.place(b, PL9), `높은 자리부터 비교하면 처음으로 다른 자리에서 큰 쪽이 더 커요.`, `<b>${fmt(Math.max(a, b))}</b>`] };
    },
  });

  // ===================== 곱셈과 나눗셈 (4-1) =====================
  MT.unit('g4-muldiv', {
    intro: '(세 자리 수) × (두 자리 수), (두·세 자리 수) ÷ (두 자리 수)를 계산해요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl <= 1) {
        const a = R(102, 499), b = lvl === 0 ? R(2, 9) * 10 : R(12, 48), ans = a * b;
        const steps = lvl === 0 ? [`${a} × ${b / 10} = ${a * b / 10}`, `0을 하나 붙여요 → <b>${ans}</b>`]
          : [`${a} × ${b % 10} = ${a * (b % 10)}`, `${a} × ${b - (b % 10)} = ${a * (b - (b % 10))}`, `${a * (b % 10)} + ${a * (b - (b % 10))} = <b>${ans}</b>`];
        return { q: `${a} × ${b} = □`, type: 'number', answer: ans, hint: '곱하는 수를 몇십과 몇으로 나누어 곱하고 더해요.', steps };
      }
      if (lvl === 2) { const b = R(2, 9) * 10, q = R(2, 9); return { q: `${b * q} ÷ ${b} = □`, type: 'number', answer: q,
        hint: '두 수에서 0을 하나씩 지우고 나눠도 몫은 같아요.', steps: [`${(b * q) / 10} ÷ ${b / 10}`, `= <b>${q}</b>`] }; }
      const b = R(12, 39), q = R(2, 9), r = R(1, b - 1), n = b * q + r;
      const qq = lvl === 4 ? `색종이 ${n}장을 한 명에게 ${b}장씩 나누어 주려고 해요. 몇 명에게 줄 수 있고, 몇 장이 남을까요?` : `${n} ÷ ${b}의 몫과 나머지를 구해 보세요.`;
      return { q: qq, type: 'multi', fields: lvl === 4 ? ['명', '장 남음'] : ['(몫)', '(나머지)'], answer: [q, r],
        hint: `${b}를 약 ${Math.round(b / 10) * 10}로 어림해서 몫을 찾아봐요.`,
        steps: [`${b} × ${q} = ${b * q}, ${b} × ${q + 1} = ${b * (q + 1)} (${n}보다 커요)`, `몫 ${q}, 나머지 ${n} − ${b * q} = ${r}`, `확인: ${b} × ${q} + ${r} = ${n} ✔ → <b>${q} … ${r}</b>`] };
    },
  });

  // ===================== 평면도형의 이동 (4-1) =====================
  const SHAPES = [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [2, 1]]];
  const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
  const key = cs => JSON.stringify(norm(cs));
  const T = {
    slide: cs => cs, flipH: cs => cs.map(([x, y]) => [-x, y]), flipV: cs => cs.map(([x, y]) => [x, -y]),
    rot90: cs => cs.map(([x, y]) => [-y, x]), rot180: cs => cs.map(([x, y]) => [-x, -y]), rot270: cs => cs.map(([x, y]) => [y, -x]),
  };
  const pic = (cs, col = C.blue, extra = {}) => D.cells(norm(cs).map(([x, y]) => [x, y, col]), { n: 4, a: 24, ...extra });
  const NAMES = { slide: '오른쪽으로 밀기', flipH: '오른쪽으로 뒤집기', flipV: '아래쪽으로 뒤집기', rot90: '시계 방향으로 90° 돌리기', rot180: '시계 방향으로 180° 돌리기' };
  MT.unit('g4-move', {
    intro: '도형을 밀고, 뒤집고, 돌렸을 때 어떤 모양이 되는지 알아봐요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      const sh = pick(SHAPES), op = ['slide', 'flipH', 'flipV', 'rot90', 'rot180'][lvl];
      const target = T[op](sh), tk = key(target);
      const pool = Object.values(T).map(t => t(sh)).concat([T.flipH(T.rot90(sh)), T.flipV(T.rot90(sh))]);
      const opts = [target];
      for (const c of MT.shuffle(pool)) if (!opts.some(o => key(o) === key(c)) && opts.length < 4) opts.push(c);
      const all = MT.shuffle(opts);
      return { q: `왼쪽 도형을 <b>${NAMES[op]}</b> 한 모양을 골라 보세요.`, pic: pic(sh), type: 'choice', choices: all.map(c => pic(c, C.orange)), answer: all.findIndex(c => key(c) === tk),
        hint: { slide: '밀기는 모양이 변하지 않아요.', flipH: '왼쪽과 오른쪽이 바뀌어요.', flipV: '위쪽과 아래쪽이 바뀌어요.', rot90: '위쪽에 있던 부분이 오른쪽으로 가요.', rot180: '위쪽에 있던 부분이 아래쪽으로, 왼쪽이 오른쪽으로 가요.' }[op],
        steps: [`${row(pic(sh), '<span class="arrow-t">➡️</span>', pic(target, C.orange))}`, `${NAMES[op]}를 하면 오른쪽 모양이 돼요.`] };
    },
  });

  // ===================== 막대그래프 (4-1) =====================
  const SPORTS = ['축구', '야구', '농구', '수영', '줄넘기'];
  const data = (step) => { let v; do { v = SPORTS.slice(0, 4).map(() => R(1, 10) * step); } while (new Set(v).size < 4); return v; };
  MT.unit('g4-bar', {
    intro: '막대의 길이로 수량을 비교하는 막대그래프를 읽고 그려요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      const step = lvl >= 3 ? 2 : 1, v = data(step), lab = SPORTS.slice(0, 4), g = D.barGraph(lab, v, { unit: '명', step });
      if (lvl === 0) { const k = R(0, 3); return { q: `${MT.j(lab[k], '을/를')} 좋아하는 학생은 몇 명일까요?`, pic: g, type: 'number', answer: v[k], unit: '명',
        hint: '막대 끝과 같은 높이의 눈금을 읽어요.', steps: [`${lab[k]} 막대 끝 → 눈금 ${v[k]}`, `<b>${v[k]}명</b>`] }; }
      if (lvl === 1) { const k = v.indexOf(Math.max(...v)); return { q: '가장 많은 학생이 좋아하는 운동은?', pic: g, ...choice(lab[k], lab),
        hint: '막대가 가장 긴 것을 찾아요.', steps: [`가장 긴 막대: <b>${lab[k]}</b> (${v[k]}명)`] }; }
      if (lvl === 2 || lvl === 3) {
        const [a, b] = distinct(0, 3, 2), hi = v[a] > v[b] ? a : b, lo = hi === a ? b : a;
        return { q: `${MT.j(lab[hi], '을/를')} 좋아하는 학생은 ${MT.j(lab[lo], '을/를')} 좋아하는 학생보다 몇 명 더 많을까요?`, pic: g, type: 'number', answer: v[hi] - v[lo], unit: '명',
          hint: step > 1 ? '세로 눈금 한 칸이 몇 명인지 먼저 확인해요.' : '두 막대의 값을 읽고 빼요.', steps: [`${lab[hi]}: ${v[hi]}명, ${lab[lo]}: ${v[lo]}명`, `${v[hi]} − ${v[lo]} = <b>${v[hi] - v[lo]}명</b>`] };
      }
      return { q: '조사한 학생은 모두 몇 명일까요?', pic: g, type: 'number', answer: v.reduce((a, b) => a + b), unit: '명',
        hint: '눈금 한 칸이 2명이에요. 막대마다 읽어서 더해요.', steps: [`${v.join(' + ')}`, `= <b>${v.reduce((a, b) => a + b)}명</b>`] };
    },
  });

  // ===================== 규칙 찾기 (4-1) =====================
  const sqFig = (k, kind) => {
    const a = 16;
    let cells = [];
    if (kind === 'sq') for (let i = 0; i < k; i++) for (let jj = 0; jj < k; jj++) cells.push([i, jj]);
    if (kind === 'L') { for (let i = 0; i <= k; i++) cells.push([0, i]); for (let i = 1; i <= k; i++) cells.push([i, k]); }
    if (kind === 'line') for (let i = 0; i < 2 * k - 1; i++) cells.push([i, 0]);
    const W = Math.max(...cells.map(c => c[0])) + 1, H = Math.max(...cells.map(c => c[1])) + 1;
    return D.svg(W * a + 6, H * a + 6, cells.map(([x, y]) => D.rect(3 + x * a, 3 + y * a, a, a, { fill: C.yellow, sw: 1.5 })).join(''));
  };
  const KF = { sq: [k => k * k, k => `${k} × ${k}`], L: [k => 2 * k + 1, k => `2 × ${k} + 1`], line: [k => 2 * k - 1, k => `2 × ${k} − 1`] };
  MT.unit('g4-pattern', {
    intro: '수의 배열, 도형의 배열, 계산식에서 규칙을 찾아요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) { const a = R(1, 5), r = R(2, 4), s = Array.from({ length: 5 }, (_, k) => a * r ** k);
        return { q: `규칙을 찾아 □에 알맞은 수를 써 보세요.<br><span class="hl-b">${s.slice(0, 4).join(', ')}, □</span>`, type: 'number', answer: s[4],
          hint: '앞의 수에 얼마를 곱하면 다음 수가 되는지 봐요.', steps: [`${s[1]} ÷ ${s[0]} = ${r} → <b>${r}씩 곱하는</b> 규칙`, `${s[3]} × ${r} = <b>${s[4]}</b>`] }; }
      if (lvl === 1) {
        const base = R(1, 5) * 1000 + R(1, 9) * 10, dx = pick([10, 100]), dy = pick([1000, 10000]), r = R(0, 2), c = R(0, 2);
        const rows = [0, 1, 2].map(i => [String(i + 1), ...[0, 1, 2].map(k => (i === r && k === c ? '<b class="hl">?</b>' : base + i * dy + k * dx))]);
        return { q: '수 배열표에서 <b>?</b>에 알맞은 수는?', pic: D.table(['', '가', '나', '다'], rows), type: 'number', answer: base + r * dy + c * dx,
          hint: '오른쪽으로, 아래로 갈 때 각각 얼마씩 커지는지 찾아요.', steps: [`오른쪽으로 ${dx}씩, 아래로 ${dy}씩 커져요.`, `<b>${base + r * dy + c * dx}</b>`] };
      }
      if (lvl === 2) { const kind = pick(['sq', 'L', 'line']), nth = R(5, 7), [fn, tx] = KF[kind];
        return { q: `규칙에 따라 <b>${nth}번째</b>에 올 모양의 사각형은 몇 개일까요?`, pic: row(sqFig(1, kind), sqFig(2, kind), sqFig(3, kind)), type: 'number', answer: fn(nth), unit: '개',
          hint: `사각형 수: ${fn(1)}, ${fn(2)}, ${fn(3)} … 늘어나는 규칙을 찾아요.`, steps: [`1번째 ${fn(1)}개, 2번째 ${fn(2)}개, 3번째 ${fn(3)}개`, `□번째 = ${tx('□')}`, `${nth}번째: ${tx(nth)} = <b>${fn(nth)}개</b>`] }; }
      if (lvl === 3) { const n = R(5, 9), terms = Array.from({ length: n }, (_, k) => 2 * k + 1);
        return { q: `규칙을 이용해 계산해 보세요.<br>1 + 3 = 2 × 2, &nbsp;1 + 3 + 5 = 3 × 3<br><span class="hl-b">${terms.join(' + ')} = □</span>`, type: 'number', answer: n * n,
          hint: '더한 홀수가 몇 개인지 세어 봐요.', steps: [`홀수 ${n}개를 더했어요.`, `${n} × ${n} = <b>${n * n}</b>`] }; }
      const a = R(20, 60), b = R(5, 30), c = R(a - 10, a + 10);
      if (a + b - c <= 0 || c === a) return this.problem(4);
      return { q: `□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a} + ${b} = ${c} + □</span>`, type: 'number', answer: a + b - c,
        hint: '= 양쪽의 크기가 같아야 해요.', steps: [`왼쪽: ${a} + ${b} = ${a + b}`, `${c} + □ = ${a + b} → □ = ${a + b} − ${c} = <b>${a + b - c}</b>`] };
    },
  });

  // ===================== 삼각형 (4-2) =====================
  MT.unit('g4-tri', {
    intro: '변의 길이와 각의 크기에 따라 삼각형을 분류해요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) { const a = R(4, 12), b = R(3, 2 * a - 1); return { q: `이등변삼각형의 세 변의 길이의 합은 몇 cm일까요?`, pic: D.shape([[1.5, 0], [0, 3], [3, 3]], { w: 220, h: 200, side: [`${a} cm`, `${b} cm`, ''] }),
        type: 'number', answer: 2 * a + b, unit: 'cm', hint: '이등변삼각형은 두 변의 길이가 같아요. 비어 있는 변의 길이를 먼저 알아봐요.', steps: [`빈 변은 ${a} cm와 같아요.`, `${a} + ${a} + ${b} = <b>${2 * a + b} cm</b>`] }; }
      if (lvl === 1) { const top = 2 * R(10, 50), x = (180 - top) / 2; return { q: '이등변삼각형에서 <b>?</b>의 각도는?', pic: D.polyAngles([x, x, top], { labels: ['?', '', `${top}°`] }), type: 'number', answer: x, unit: '°',
        hint: '아래 두 각의 크기가 같아요. 세 각의 합은 180°예요.', steps: [`두 각의 합: 180° − ${top}° = ${180 - top}°`, `${180 - top}° ÷ 2 = <b>${x}°</b>`] }; }
      if (lvl === 2) { const s = R(3, 15); return { q: `세 변의 길이의 합이 ${3 * s} cm인 정삼각형의 한 변은 몇 cm일까요?`, type: 'number', answer: s, unit: 'cm',
        hint: '정삼각형은 세 변이 모두 같아요.', steps: [`${3 * s} ÷ 3 = <b>${s} cm</b>`] }; }
      if (lvl === 3) { const x = R(25, 80); return { q: '이등변삼각형에서 <b>?</b>의 각도는?', pic: D.polyAngles([x, x, 180 - 2 * x], { labels: [`${x}°`, '', '?'] }), type: 'number', answer: 180 - 2 * x, unit: '°',
        hint: '길이가 같은 변에 있는 두 각의 크기가 같아요.', steps: [`아래 두 각이 모두 ${x}°`, `180° − ${x}° − ${x}° = <b>${180 - 2 * x}°</b>`] }; }
      const kind = R(0, 2);
      let A, B;
      if (kind === 0) { do { A = R(40, 85); B = R(40, 85); } while (180 - A - B >= 90 || 180 - A - B < 20); }
      if (kind === 1) { A = 90; B = R(25, 65); }
      if (kind === 2) { A = R(95, 140); B = R(15, 180 - A - 15); }
      const angs = MT.shuffle([A, B, 180 - A - B]), names = ['예각삼각형', '직각삼각형', '둔각삼각형'];
      return { q: `세 각이 ${angs.map(x => x + '°').join(', ')}인 삼각형의 이름은?`, pic: D.polyAngles(angs, { labels: angs.map(x => x + '°') }), ...choice(names[kind], names),
        hint: '가장 큰 각이 예각인지, 직각인지, 둔각인지 봐요.', steps: [`가장 큰 각: ${Math.max(...angs)}°`, `${['90°보다 작아요 → 세 각이 모두 예각', '90° → 직각', '90°보다 커요 → 둔각'][kind]}`, `<b>${names[kind]}</b>`] };
    },
  });

  // ===================== 소수의 덧셈과 뺄셈 (4-2) =====================
  const fx = (x, d = 2) => x.toFixed(d);
  MT.unit('g4-decimal', {
    intro: '소수 두 자리, 세 자리 수를 알고 소수점을 맞추어 더하고 빼요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) { const k = R(1, 99); return { q: '색칠한 부분을 소수로 나타내 보세요.', pic: D.hundredGrid(k, C.blue), type: 'number', answer: k / 100,
        hint: '한 칸은 0.01이에요.', steps: [`색칠한 칸: ${k}칸`, `0.01이 ${k}개 → <b>${fx(k / 100)}</b>`] }; }
      if (lvl === 1) { const n = R(101, 999); return { q: `0.01이 ${n}개인 수는?`, type: 'number', answer: n / 100,
        hint: '0.01이 100개면 1이에요.', steps: [`0.01 × ${n}`, `= <b>${fx(n / 100)}</b>`] }; }
      const a = R(100, 899) / 100, b = R(100, 899) / 100;
      const add = lvl === 2 || (lvl === 4 && Math.random() < 0.5), big1 = Math.max(a, b), sm = Math.min(a, b);
      const x = add ? a : big1, y = add ? b : sm, ans = round(add ? x + y : x - y, 2);
      if (!add && x === y) return this.problem(lvl);
      let q = `${x} ${add ? '+' : '−'} ${y} = □`, unit = '';
      if (lvl === 4) { unit = 'kg'; q = add ? `감자 ${x} kg과 고구마 ${y} kg을 샀어요. 모두 몇 kg일까요?` : `쌀 ${x} kg 중에서 ${y} kg을 먹었어요. 남은 쌀은 몇 kg일까요?`; }
      return { q, pic: MT.vertical(fx(x), fx(y), add ? '+' : '−', '?'), type: 'number', answer: ans, unit,
        hint: '소수점끼리 맞추어 세로로 쓰고 계산해요.', steps: [`소수점을 맞춰 써요.`, `${MT.vertical(fx(x), fx(y), add ? '+' : '−', fx(ans))}`, `답: <b>${ans}</b>`] };
    },
  });

  // ===================== 사각형 (4-2) =====================
  MT.unit('g4-quad', {
    intro: '수직과 평행을 알고 사다리꼴, 평행사변형, 마름모를 구별해요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) { const x = 5 * R(10, 26); return { q: '평행사변형에서 <b>?</b>의 각도는?', pic: D.polyAngles([x, 180 - x, x, 180 - x], { labels: [`${x}°`, '?', '', ''] }), type: 'number', answer: 180 - x, unit: '°',
        hint: '평행사변형에서 이웃한 두 각의 합은 180°예요.', steps: [`이웃한 두 각의 합 = 180°`, `180° − ${x}° = <b>${180 - x}°</b>`] }; }
      if (lvl === 1) { const a = R(5, 15), b = R(3, a - 1); return { q: `평행사변형의 네 변의 길이의 합은 몇 cm일까요?`, pic: D.shape([[1, 0], [4.2, 0], [3.2, 2], [0, 2]], { w: 240, h: 150, side: [`${a} cm`, `${b} cm`, '', ''] }),
        type: 'number', answer: 2 * (a + b), unit: 'cm', hint: '평행사변형은 마주 보는 변의 길이가 같아요.', steps: [`(${a} + ${b}) × 2 = <b>${2 * (a + b)} cm</b>`] }; }
      if (lvl === 2) { const s = R(3, 14); return { q: `한 변이 ${s} cm인 마름모의 네 변의 길이의 합은?`, type: 'number', answer: 4 * s, unit: 'cm',
        hint: '마름모는 네 변의 길이가 모두 같아요.', steps: [`${s} × 4 = <b>${4 * s} cm</b>`] }; }
      if (lvl === 3) { const [q, a, w] = pick([['마주 보는 두 쌍의 변이 평행한 사각형', '평행사변형', ['삼각형', '원', '오각형']], ['네 변의 길이가 모두 같은 사각형', '마름모', ['삼각형', '원', '오각형']], ['평행한 변이 한 쌍이라도 있는 사각형', '사다리꼴', ['삼각형', '원', '오각형']]]);
        return { q: `<b>${q}</b>의 이름은?`, ...choice(a, w), hint: '사각형의 이름과 뜻을 떠올려 봐요.', steps: [`${q} → <b>${a}</b>`] }; }
      const x = 5 * R(10, 26);
      return { q: '마름모에서 <b>?</b>의 각도는?', pic: D.polyAngles([x, 180 - x, x, 180 - x], { labels: ['', `${180 - x}°`, '?', ''] }), type: 'number', answer: x, unit: '°',
        hint: '마름모도 평행사변형이에요. 이웃한 두 각의 합은 180°예요.', steps: [`이웃한 각과 더해서 180°`, `180° − ${180 - x}° = <b>${x}°</b>`] };
    },
  });

  // ===================== 꺾은선그래프 (4-2) =====================
  const HOURS = ['9시', '10시', '11시', '12시', '1시', '2시'];
  MT.unit('g4-line', {
    intro: '시간에 따라 변하는 양을 꺾은선그래프로 읽어요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      let v;
      do { v = [R(5, 10)]; for (let k = 1; k < 6; k++) v.push(Math.max(2, v[k - 1] + R(-2, 5))); } while (new Set(v.slice(1).map((x, k) => x - v[k])).size < 4 || Math.max(...v) > 30 || v.filter(x => x === Math.max(...v)).length > 1);
      const g = D.lineGraph(HOURS, v, { unit: '°C', step: 2 });
      if (lvl === 0) { const k = R(0, 5); return { q: `${HOURS[k]}의 기온은 몇 °C일까요?`, pic: g, type: 'number', answer: v[k], unit: '°C',
        hint: '그 시각의 점과 같은 높이의 눈금을 읽어요.', steps: [`${HOURS[k]}의 점 → <b>${v[k]}°C</b>`] }; }
      if (lvl === 1) { const [a, b] = distinct(0, 5, 2).sort((x, y) => x - y); const d = v[b] - v[a];
        if (d === 0) return this.problem(1);
        return { q: `${HOURS[a]}부터 ${HOURS[b]}까지 기온은 몇 °C ${d > 0 ? '올랐을까요' : '내렸을까요'}?`, pic: g, type: 'number', answer: Math.abs(d), unit: '°C',
          hint: '두 시각의 기온을 읽고 차를 구해요.', steps: [`${HOURS[a]}: ${v[a]}°C, ${HOURS[b]}: ${v[b]}°C`, `차: <b>${Math.abs(d)}°C</b>`] }; }
      if (lvl === 2) { const diffs = v.slice(1).map((x, k) => x - v[k]), mx = Math.max(...diffs), k = diffs.indexOf(mx);
        if (diffs.filter(x => x === mx).length > 1) return this.problem(2);
        const labels = diffs.map((_, i) => `${HOURS[i]}~${HOURS[i + 1]}`);
        return { q: '기온이 가장 많이 오른 때는?', pic: g, ...choice(labels[k], labels.filter((_, i) => i !== k)),
          hint: '선이 가장 가파르게 올라간 곳을 찾아요.', steps: [`${labels.map((l, i) => `${l}: ${diffs[i] > 0 ? '+' : ''}${diffs[i]}`).join(', ')}`, `가장 많이 오른 때: <b>${labels[k]}</b>`] }; }
      if (lvl === 3) { const k = v.indexOf(Math.max(...v)); return { q: '기온이 가장 높았던 시각은?', pic: g, ...choice(HOURS[k], HOURS),
        hint: '가장 높은 점을 찾아요.', steps: [`가장 높은 점의 기온: ${v[k]}°C`, `그 점의 아래쪽 눈금을 읽으면 <b>${HOURS[k]}</b>예요.`] }; }
      const k = R(0, 4);
      if ((v[k] + v[k + 1]) % 2) return this.problem(4);
      return { q: `${HOURS[k]} 30분의 기온은 약 몇 °C였을까요?`, pic: g, type: 'number', answer: (v[k] + v[k + 1]) / 2, unit: '°C',
        hint: '두 점을 이은 선의 한가운데를 읽어요.', steps: [`${HOURS[k]}: ${v[k]}°C, ${HOURS[k + 1]}: ${v[k + 1]}°C`, `가운데: (${v[k]} + ${v[k + 1]}) ÷ 2 = <b>${(v[k] + v[k + 1]) / 2}°C</b>`] };
    },
  });

  // ===================== 다각형 (4-2) =====================
  const PN2 = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형', 12: '십이각형' };
  MT.unit('g4-polygon', {
    intro: '다각형과 정다각형, 대각선을 알아보고 각의 크기를 구해요.',
    // 개념 설명: js/lessons/g4.js
    problem(lvl) {
      if (lvl === 0) { const n = R(3, 8), s = R(2, 12); return { q: `한 변이 ${s} cm인 정${PN2[n]}의 모든 변의 길이의 합은?`, pic: D.shape(D.regPts(n, 1), { w: 180, h: 160 }), type: 'number', answer: n * s, unit: 'cm',
        hint: `정${PN2[n]}은 변이 ${n}개이고 길이가 모두 같아요.`, steps: [`${s} × ${n} = <b>${n * s} cm</b>`] }; }
      if (lvl === 1) { const n = R(4, 7); return { q: `${PN2[n]}의 대각선은 모두 몇 개일까요?`, pic: D.shape(D.regPts(n, 1), { w: 200, h: 180 }), type: 'number', answer: (n * (n - 3)) / 2, unit: '개',
        hint: '한 꼭짓점에서 그을 수 있는 대각선 수를 생각해 봐요. 같은 대각선을 두 번 세지 않게 조심!', steps: [`${D.shape(D.regPts(n, 1), { w: 200, h: 180, diag: true })}`, `${n} × ${n - 3} ÷ 2 = <b>${(n * (n - 3)) / 2}개</b>`] }; }
      if (lvl === 2) { const n = R(5, 9), s = R(3, 11); return { q: `모든 변의 길이의 합이 ${n * s} cm인 정${PN2[n]}의 한 변은 몇 cm일까요?`, type: 'number', answer: s, unit: 'cm',
        hint: `정${PN2[n]}은 변이 ${n}개예요.`, steps: [`${n * s} ÷ ${n} = <b>${s} cm</b>`] }; }
      if (lvl === 3) { const n = R(5, 9); return { q: `${PN2[n]}의 모든 각의 크기의 합은 몇 도일까요?`, type: 'number', answer: 180 * (n - 2), unit: '°',
        hint: '한 꼭짓점에서 대각선을 그어 삼각형 몇 개로 나뉘는지 세어 봐요.', steps: [`삼각형 ${n - 2}개로 나뉘어요.`, `180° × ${n - 2} = <b>${180 * (n - 2)}°</b>`] }; }
      const n = pick([4, 5, 6, 8, 9, 10, 12]);
      return { q: `정${PN2[n]}의 한 각의 크기는 몇 도일까요?`, pic: D.shape(D.regPts(n, 1), { w: 180, h: 160 }), type: 'number', answer: (180 * (n - 2)) / n, unit: '°',
        hint: '모든 각의 합을 구한 다음 각의 수로 나눠요.', steps: [`각의 합: 180° × ${n - 2} = ${180 * (n - 2)}°`, `${180 * (n - 2)}° ÷ ${n} = <b>${(180 * (n - 2)) / n}°</b>`] };
    },
  });
  MT.H = MT.H || {};
  MT.H.g4 = { pic, SHAPES, T, sqFig, PL9 };
})();
