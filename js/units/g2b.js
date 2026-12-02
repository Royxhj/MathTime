// 2학년 나머지 단원
(() => {
  const { R, pick, j, p, f, big, tip, row, choice, distinct, fmt } = MT, D = MT.D, C = D.C;
  const PL3 = ['백의 자리', '십의 자리', '일의 자리'];
  const PL4 = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
  const digitAt = (n, k) => Math.floor(n / 10 ** k) % 10; // k: 0=일, 1=십 …

  // ===================== 세 자리 수 (2-1) =====================
  MT.unit('g2-num3', {
    intro: '100이 무엇인지 알고, 수 모형으로 세 자리 수를 읽고 써요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl === 0) {
        const n = R(1, 3) * 100 + R(0, 9) * 10 + R(0, 9);
        return { q: '수 모형이 나타내는 수를 써 보세요.', pic: D.blocksPic([{ n, color: C.blue }]), type: 'number', answer: n,
          hint: '백 모형, 십 모형, 일 모형이 각각 몇 개인지 세어 봐요.',
          steps: [`백 모형 ${Math.floor(n / 100)}개 → ${Math.floor(n / 100) * 100}`, `십 모형 ${digitAt(n, 1)}개 → ${digitAt(n, 1) * 10}, 일 모형 ${digitAt(n, 0)}개 → ${digitAt(n, 0)}`, `합치면 <b>${n}</b>`] };
      }
      if (lvl === 1) {
        const n = R(100, 999), k = R(0, 2), name = ['일', '십', '백'][k];
        return { q: `${j(n, '에서/에서')} <b>${name}의 자리</b> 숫자는 무엇일까요?`, type: 'number', answer: digitAt(n, k),
          hint: '왼쪽부터 백의 자리, 십의 자리, 일의 자리예요.',
          steps: [`자릿값 표에 써 봐요.${D.place(n, PL3)}`, `${name}의 자리 숫자는 <b>${digitAt(n, k)}</b>`] };
      }
      if (lvl === 2) {
        const a = R(1, 9), b = R(0, 9), c = R(0, 9), n = a * 100 + b * 10 + c;
        return { q: `100이 ${a}개, 10이 ${b}개, 1이 ${c}개인 수는 얼마일까요?`, type: 'number', answer: n,
          hint: '백의 자리, 십의 자리, 일의 자리에 차례로 숫자를 써요.',
          steps: [`${a * 100} + ${b * 10} + ${c}`, `${D.place(n, PL3)}`, `답: <b>${n}</b>`] };
      }
      if (lvl === 3) {
        const step = pick([1, 10, 100]), times = R(2, 4), start = R(100, 999 - step * times);
        const seq = Array.from({ length: times + 1 }, (_, k) => start + step * k);
        return { q: `${j(start, '에서/에서')} <b>${step}씩</b> ${times}번 뛰어 센 수는 얼마일까요?`, type: 'number', answer: seq[times],
          hint: `${step}씩 뛰어 세면 ${step === 100 ? '백' : step === 10 ? '십' : '일'}의 자리 숫자가 1씩 커져요.`,
          steps: [`${seq.join(' → ')}`, `답: <b>${seq[times]}</b>`] };
      }
      const h = R(1, 9);
      let a, b;
      do { a = h * 100 + R(0, 99); b = h * 100 + R(0, 99); } while (a === b);
      return { q: '더 큰 수를 골라 보세요.', ...choice(Math.max(a, b), [Math.min(a, b)]),
        hint: '백의 자리 숫자가 같으면 십의 자리, 그다음 일의 자리를 비교해요.',
        steps: [`백의 자리 숫자는 둘 다 ${h}로 같아요.`, `${D.place(a, PL3)}${D.place(b, PL3)}`, `더 큰 수는 <b>${Math.max(a, b)}</b>`] };
    },
  });

  // ===================== 여러 가지 도형 (2-1) =====================
  const SH = { 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형' };
  const shapePic = (n, o = {}) => {
    if (n === 0) return D.svg(150, 130, `<circle cx="75" cy="65" r="50" fill="${o.fill || '#e7f5ff'}" stroke="${C.ink}" stroke-width="2.5"/>`, o.maxW || 140);
    const rot = R(-100, -80), P = D.regPts(n, 1, 0, 0, rot).map(([x, y]) => { const k = o.exact ? 1 : 0.85 + Math.random() * 0.25; return [x * k, y * k]; });
    return D.shape(P, { w: 150, h: 130, m: 24, dots: o.dots, maxW: o.maxW || 140, fill: o.fill });
  };

  MT.unit('g2-shape', {
    intro: '삼각형, 사각형, 원… 주변의 도형을 변과 꼭짓점으로 알아봐요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl === 0) {
        const target = pick([3, 4, 5, 6]), opts = MT.shuffle([0, 3, 4, 5, 6].filter(x => x !== target)).slice(0, 3);
        const all = MT.shuffle([target, ...opts]);
        return { q: `다음 중 <b>${SH[target]}</b>을 골라 보세요.`, type: 'choice', choices: all.map(n => shapePic(n)), answer: all.indexOf(target),
          hint: `${SH[target]}은 변(곧은 선)이 ${target}개예요. 변을 세어 봐요.`,
          steps: [`${SH[target]}은 곧은 선 ${target}개로 둘러싸인 도형이에요.`, `변을 하나씩 세어서 ${target}개인 도형을 찾아요.`, `${shapePic(target, { dots: true })}`] };
      }
      if (lvl <= 2) {
        const n = R(3, 6), what = lvl === 1 ? '꼭짓점' : '변';
        return { q: `이 도형의 <b>${what}</b>은 몇 개일까요?`, pic: shapePic(n, { maxW: 200 }), type: 'number', answer: n, unit: '개',
          hint: what === '꼭짓점' ? '두 변이 만나는 뾰족한 점을 세어 봐요.' : '곧은 선을 하나씩 세어 봐요.',
          steps: [`${what}을 세어 봐요.${shapePic(n, { dots: true, maxW: 200 })}`, `${SH[n]}이므로 ${what}은 <b>${n}개</b>예요.`] };
      }
      if (lvl === 3) {
        const [a, b] = distinct(3, 6, 2);
        return { q: `${SH[a]}과 ${SH[b]}의 꼭짓점은 모두 몇 개일까요?`, pic: row(shapePic(a), shapePic(b)), type: 'number', answer: a + b, unit: '개',
          hint: '각 도형의 꼭짓점을 따로 세고 더해요.',
          steps: [`${SH[a]}: 꼭짓점 ${a}개`, `${SH[b]}: 꼭짓점 ${b}개`, `${a} + ${b} = <b>${a + b}개</b>`] };
      }
      return { q: '<b>원</b>에 대한 설명으로 옳은 것을 골라 보세요.', ...choice('꼭짓점이 없어요', ['변이 4개예요', '곧은 선으로 둘러싸여 있어요', '뾰족한 곳이 3군데 있어요']),
        hint: '원은 둥근 선으로만 이루어져 있어요.', steps: [`${shapePic(0)}원은 곧은 선이 없어요.`, '그래서 변도 꼭짓점도 없어요.', '정답: <b>꼭짓점이 없어요</b>'] };
    },
  });

  // ===================== 길이 재기 cm (2-1) =====================
  const OBJ = [['✏️', '연필'], ['🖍️', '크레파스'], ['🔑', '열쇠'], ['🥢', '젓가락'], ['🪥', '칫솔']];
  MT.unit('g2-cm', {
    intro: '자를 바르게 대고 cm 단위로 길이를 재요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      const [ic, nm] = pick(OBJ);
      if (lvl <= 1) {
        const len = R(2, 9), start = lvl === 1 ? R(1, 4) : 0;
        return { q: `${nm}의 길이는 몇 cm일까요?`, pic: D.ruler(Math.max(10, start + len + 1), len, { start, icon: ic }), type: 'number', answer: len, unit: 'cm',
          hint: start ? `${start}부터 ${start + len}까지 1 cm가 몇 번 들어가는지 세어 봐요.` : '물건의 끝이 가리키는 눈금을 읽어요.',
          steps: start ? [`시작: ${start}, 끝: ${start + len}`, `${start + len} − ${start} = <b>${len} cm</b>`] : [`0에서 시작해서 ${len}에서 끝나요.`, `길이는 <b>${len} cm</b>`] };
      }
      if (lvl === 2) {
        const k = R(3, 8), frac = pick([0.2, 0.3, 0.7, 0.8]), len = k + frac, ans = Math.round(len);
        return { q: `${nm}의 길이는 <b>약</b> 몇 cm일까요?`, pic: D.ruler(10, len, { icon: ic, mm: true }), type: 'number', answer: ans, unit: 'cm',
          hint: '끝이 어느 눈금에 더 가까운지 봐요.',
          steps: [`끝이 ${k}와 ${k + 1} 사이에 있어요.`, `${ans}에 더 가까워요.`, `약 <b>${ans} cm</b>`] };
      }
      const a = R(5, 15), b = R(2, a - 1);
      if (lvl === 3) return { q: `빨간 끈은 ${a} cm, 파란 끈은 ${b} cm예요.<br>빨간 끈은 파란 끈보다 몇 cm 더 길까요?`, type: 'number', answer: a - b, unit: 'cm',
        pic: D.svg(Math.max(a, b) * 30 + 20, 70, `<rect x="10" y="10" width="${a * 30}" height="18" rx="9" fill="${C.red}"/><rect x="10" y="42" width="${b * 30}" height="18" rx="9" fill="${C.blue}"/>`),
        hint: '긴 길이에서 짧은 길이를 빼요.', steps: [`${a} − ${b} = <b>${a - b} cm</b>`] };
      return { q: `${a} cm짜리 막대와 ${b} cm짜리 막대를 겹치지 않게 이었어요.<br>전체 길이는 몇 cm일까요?`, type: 'number', answer: a + b, unit: 'cm',
        pic: D.svg((a + b) * 24 + 20, 40, `<rect x="10" y="10" width="${a * 24}" height="20" fill="${C.orange}" stroke="${C.ink}"/><rect x="${10 + a * 24}" y="10" width="${b * 24}" height="20" fill="${C.green}" stroke="${C.ink}"/>`),
        hint: '두 길이를 더해요.', steps: [`${a} + ${b} = <b>${a + b} cm</b>`] };
    },
  });

  // ===================== 분류하기 (2-1) =====================
  const COLS = [['빨간색', C.red], ['파란색', C.blue], ['노란색', C.yellow]];
  const KINDS = ['동그라미', '세모', '네모'];
  const makeItems = () => Array.from({ length: R(9, 14) }, () => [R(0, 2), R(0, 2)]); // [색, 모양]
  const itemsPic = list => {
    let s = '';
    list.forEach(([c, k], i) => {
      const x = 30 + (i % 7) * 60, y = 30 + Math.floor(i / 7) * 60, col = COLS[c][1];
      if (k === 0) s += `<circle cx="${x}" cy="${y}" r="20" fill="${col}" stroke="${C.ink}" stroke-width="2"/>`;
      if (k === 1) s += D.poly([[x, y - 22], [x + 22, y + 18], [x - 22, y + 18]], { fill: col, sw: 2 });
      if (k === 2) s += D.rect(x - 19, y - 19, 38, 38, { fill: col, sw: 2 });
    });
    return D.svg(420, Math.ceil(list.length / 7) * 60, s);
  };
  MT.unit('g2-classify', {
    intro: '기준을 정해서 물건을 나누고, 그 수를 세어요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      let list;
      const cnt = (fc, fk) => list.filter(([c, k]) => (fc == null || c === fc) && (fk == null || k === fk)).length;
      do { list = makeItems(); } while ([0, 1, 2].some(c => cnt(c) === 0));
      const pic = itemsPic(list);
      if (lvl <= 2) {
        const c = lvl === 1 ? null : R(0, 2), k = lvl === 0 ? null : R(0, 2);
        const name = `${c != null ? COLS[c][0] + ' ' : ''}${k != null ? KINDS[k] : '도형'}`;
        const ans = cnt(c, k);
        if (ans === 0) return this.problem(lvl);
        return { q: `<b>${name}</b>${MT.p(name, '은/는')} 몇 개일까요?`, pic, type: 'number', answer: ans, unit: '개',
          hint: '세면서 표시를 하면 두 번 세거나 빠뜨리지 않아요.',
          steps: [`${c != null ? COLS[c][0] : ''}${c != null && k != null ? '이면서 ' : ''}${k != null ? KINDS[k] + ' 모양' : ''}인 것만 골라 세요.`, `모두 <b>${ans}개</b>`] };
      }
      if (lvl === 3) {
        const counts = [0, 1, 2].map(c => cnt(c));
        const mx = Math.max(...counts);
        if (counts.filter(x => x === mx).length > 1) return this.problem(3);
        const best = counts.indexOf(mx);
        return { q: '색깔별로 분류했을 때 <b>가장 많은</b> 색깔은?', pic, ...choice(COLS[best][0], COLS.map(c => c[0])),
          hint: '색깔별로 표를 만들어 세어 봐요.',
          steps: [D.table(['색깔', ...COLS.map(c => c[0])], [['개수', ...counts]]), `가장 많은 색깔은 <b>${COLS[best][0]}</b>`] };
      }
      const std = pick(['색깔', '모양', '다리의 수']);
      return { q: '분류 기준으로 <b>알맞은 것</b>을 골라 보세요.', ...choice(std, ['예쁜 것과 예쁘지 않은 것', '좋아하는 것과 싫어하는 것', '멋진 것과 멋지지 않은 것']),
        hint: '누가 분류해도 결과가 똑같아야 해요.', steps: ['예쁜지, 좋은지, 멋진지는 사람마다 생각이 달라요.', `누가 분류해도 결과가 같은 기준은 <b>${std}</b>${MT.p(std, '이에요/예요')}.`] };
    },
  });

  // ===================== 곱셈 (2-1) =====================
  MT.unit('g2-mulintro', {
    intro: '묶어 세기와 몇 배를 알아보고 곱셈식으로 나타내요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      const a = R(2, 5), b = R(2, 5);
      const e = pick(['🍓', '🐟', '⭐', '🍪', '🌷']);
      if (lvl === 0) return { q: `${a}개씩 묶었어요. 모두 몇 개일까요?`, pic: D.groups(b, a, e), type: 'number', answer: a * b, unit: '개',
        hint: `0에서 시작해서 ${a}씩 ${b}번 뛰어 세어 봐요.`, steps: [`${a}개씩 ${b}묶음`, `${Array(b).fill(a).join(' + ')} = <b>${a * b}</b>`] };
      if (lvl === 1) return { q: `${a}의 ${b}배는 얼마일까요?`, type: 'number', answer: a * b,
        hint: `${j(a, '을/를')} ${b}번 더해요.`, steps: [`${D.groups(b, a, '🔵', { size: 22 })}`, `${Array(b).fill(a).join(' + ')} = <b>${a * b}</b>`, `곱셈식: ${a} × ${b} = ${a * b}`] };
      if (lvl === 2) {
        const k = R(2, 4), n = R(2, 3);
        return { q: '빨간 구슬 수는 파란 구슬 수의 몇 배일까요?', pic: `${D.dots(Array(n).fill(C.blue))}${D.dots(Array(n * k).fill(C.red))}`, type: 'number', answer: k, unit: '배',
          hint: `파란 구슬 ${n}개씩 빨간 구슬을 묶어 봐요.`, steps: [`빨간 구슬 ${n * k}개를 ${n}개씩 묶으면 ${k}묶음`, `그래서 <b>${k}배</b>예요. (${n} × ${k} = ${n * k})`] };
      }
      if (lvl === 3) return { q: `덧셈식을 곱셈식으로 나타내 보세요.<br><span class="hl-b">${Array(b + 1).fill(a).join(' + ')} = ${a} × □</span>`, type: 'number', answer: b + 1,
        hint: `${a}이 몇 번 더해졌는지 세어 봐요.`, steps: [`${j(a, '이/가')} <b>${b + 1}번</b> 더해졌어요.`, `${a} × ${b + 1} = ${a * (b + 1)}`] };
      return { q: `세발자전거 ${b}대의 바퀴는 모두 몇 개일까요?`, pic: D.groups(b, 3, '⚫', { size: 22 }), type: 'number', answer: 3 * b, unit: '개',
        hint: '세발자전거 한 대에 바퀴가 3개예요.', steps: [`3개씩 ${b}묶음 → 3의 ${b}배`, `3 × ${b} = <b>${3 * b}</b>`] };
    },
  });

  // ===================== 네 자리 수 (2-2) =====================
  const moneyPic = n => {
    let s = '', x = 10;
    const th = Math.floor(n / 1000), h = digitAt(n, 2), t = digitAt(n, 1), o = digitAt(n, 0);
    for (let i = 0; i < th; i++) { s += D.rect(x, 20, 90, 44, { rx: 6, fill: '#b2f2bb' }) + D.text(x + 45, 42, '1000원', { size: 15 }); x += 98; }
    const coin = (cnt, r, fill, lb) => { for (let i = 0; i < cnt; i++) { s += `<circle cx="${x + r}" cy="42" r="${r}" fill="${fill}" stroke="${C.ink}" stroke-width="2"/>` + D.text(x + r, 42, lb, { size: r > 18 ? 13 : 11 }); x += r * 2 + 4; } x += 8; };
    coin(h, 22, '#dee2e6', '100'); coin(t, 18, '#ffc078', '10'); coin(o, 13, '#ced4da', '1');
    return D.svg(Math.max(x, 100), 84, s);
  };
  MT.unit('g2-num4', {
    intro: '1000을 알고, 돈 그림으로 네 자리 수를 읽고 써요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl === 0) {
        const n = R(1, 3) * 1000 + R(0, 4) * 100 + R(0, 4) * 10 + R(0, 5);
        return { q: '모두 얼마일까요?', pic: moneyPic(n), type: 'number', answer: n, unit: '원',
          hint: '지폐와 동전을 종류별로 세어 봐요.', steps: [`1000원 ${Math.floor(n / 1000)}장, 100원 ${digitAt(n, 2)}개, 10원 ${digitAt(n, 1)}개, 1원 ${digitAt(n, 0)}개`, `${D.place(n, PL4)}`, `<b>${fmt(n)}원</b>`] };
      }
      if (lvl === 1) {
        const n = R(1000, 9999), k = R(0, 3), name = ['일', '십', '백', '천'][k];
        return { q: `${n}에서 <b>${name}의 자리</b> 숫자가 나타내는 값은 얼마일까요?`, type: 'number', answer: digitAt(n, k) * 10 ** k,
          hint: `자릿값 표를 그려 봐요. ${name}의 자리 숫자는 ${['1이', '10이', '100이', '1000이'][k]} 몇 개인지를 나타내요.`,
          steps: [D.place(n, PL4), `${name}의 자리 숫자는 ${digitAt(n, k)} → <b>${digitAt(n, k) * 10 ** k}</b>`] };
      }
      if (lvl === 2) {
        const d = [R(1, 9), R(0, 9), R(0, 9), R(0, 9)], n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
        return { q: `1000이 ${d[0]}개, 100이 ${d[1]}개, 10이 ${d[2]}개, 1이 ${d[3]}개인 수는?`, type: 'number', answer: n,
          hint: '천, 백, 십, 일의 자리에 차례로 써요.', steps: [D.place(n, PL4), `답: <b>${n}</b>`] };
      }
      if (lvl === 3) {
        const step = pick([10, 100, 1000]), times = R(2, 4), start = R(1000, 9999 - step * times);
        const seq = Array.from({ length: times + 1 }, (_, k) => start + step * k);
        return { q: `${j(start, '에서/에서')} ${step}씩 ${times}번 뛰어 센 수는?`, type: 'number', answer: seq[times],
          hint: `${step}씩 커져요.`, steps: [seq.join(' → '), `답: <b>${seq[times]}</b>`] };
      }
      const th = R(1, 9);
      let a, b;
      do { a = th * 1000 + R(0, 999); b = th * 1000 + R(0, 999); } while (a === b);
      return { q: '더 큰 수를 골라 보세요.', ...choice(Math.max(a, b), [Math.min(a, b)]),
        hint: '천의 자리부터 차례로 비교해요.', steps: [D.place(a, PL4) + D.place(b, PL4), `더 큰 수: <b>${Math.max(a, b)}</b>`] };
    },
  });

  // ===================== 길이 재기 m (2-2) =====================
  const mcm = (m, c) => `${m ? m + ' m ' : ''}${c ? c + ' cm' : m ? '' : '0 cm'}`.trim();
  MT.unit('g2-meter', {
    intro: '100 cm = 1 m! 긴 길이를 m와 cm로 나타내고 더하고 빼요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl === 0) {
        const m = R(1, 5), c = R(1, 99);
        return { q: `${m} m ${c} cm는 몇 cm일까요?`, type: 'number', answer: m * 100 + c, unit: 'cm',
          hint: '1 m = 100 cm예요.', steps: [`${m} m = ${m * 100} cm`, `${m * 100} + ${c} = <b>${m * 100 + c} cm</b>`] };
      }
      if (lvl === 1) {
        const n = R(1, 5) * 100 + R(1, 99);
        return { q: `${n} cm는 몇 m 몇 cm일까요?`, type: 'multi', fields: ['m', 'cm'], answer: [Math.floor(n / 100), n % 100],
          hint: '100 cm씩 묶으면 1 m예요.', steps: [`${n} cm = ${Math.floor(n / 100) * 100} cm + ${n % 100} cm`, `= <b>${mcm(Math.floor(n / 100), n % 100)}</b>`] };
      }
      const m1 = R(2, 6), c1 = R(20, 90), m2 = R(1, m1 - 1), c2 = R(5, c1 - 5);
      if (lvl === 2) {
        const c2a = R(5, 99 - c1);
        return { q: `${m1} m ${c1} cm + ${m2} m ${c2a} cm = □ m □ cm`, type: 'multi', fields: ['m', 'cm'], answer: [m1 + m2, c1 + c2a],
          hint: 'm는 m끼리, cm는 cm끼리 더해요.', steps: [`m끼리: ${m1} + ${m2} = ${m1 + m2}`, `cm끼리: ${c1} + ${c2a} = ${c1 + c2a}`, `답: <b>${mcm(m1 + m2, c1 + c2a)}</b>`] };
      }
      if (lvl === 3) return { q: `${m1} m ${c1} cm − ${m2} m ${c2} cm = □ m □ cm`, type: 'multi', fields: ['m', 'cm'], answer: [m1 - m2, c1 - c2],
        hint: 'm는 m끼리, cm는 cm끼리 빼요.', steps: [`m끼리: ${m1} − ${m2} = ${m1 - m2}`, `cm끼리: ${c1} − ${c2} = ${c1 - c2}`, `답: <b>${mcm(m1 - m2, c1 - c2)}</b>`] };
      const [thing, ans, wr] = pick([['교실 문의 높이', '약 2 m', ['약 20 m', '약 2 cm', '약 200 m']], ['연필의 길이', '약 15 cm', ['약 15 m', '약 1 cm', '약 150 m']], ['버스의 길이', '약 10 m', ['약 10 cm', '약 1 m', '약 100 m']], ['침대의 길이', '약 2 m', ['약 2 cm', '약 20 m', '약 20 cm']]]);
      return { q: `<b>${thing}</b>로 알맞은 것을 골라 보세요.`, ...choice(ans, wr), hint: '양팔을 벌린 길이가 약 1 m예요. 비교해서 생각해 봐요.',
        steps: [`${thing}를 내 몸과 비교해 봐요.`, `알맞은 길이: <b>${ans}</b>`] };
    },
  });

  // ===================== 시각과 시간 (2-2) =====================
  MT.unit('g2-time', {
    intro: '시계를 보고 몇 시 몇 분인지 읽고, 시간의 단위를 알아봐요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl <= 1) {
        const h = R(1, 12), m = lvl === 0 ? R(0, 11) * 5 : R(1, 59);
        return { q: '시계가 나타내는 시각을 써 보세요.', pic: D.clock(h, m), type: 'multi', fields: ['시', '분'], answer: [h, m],
          hint: '짧은바늘 → 시, 긴바늘(빨강) → 분. 숫자 한 칸은 5분, 작은 눈금 한 칸은 1분이에요.',
          steps: [`짧은바늘은 ${h}와 ${h % 12 + 1} 사이 → <b>${h}시</b>`, `긴바늘: ${Math.floor(m / 5)}칸(${Math.floor(m / 5) * 5}분)${m % 5 ? ` + 작은 눈금 ${m % 5}칸` : ''} → <b>${m}분</b>`, `<b>${h}시 ${m}분</b>`] };
      }
      if (lvl === 2) {
        if (Math.random() < 0.5) {
          const h = R(1, 3), m = R(1, 59);
          return { q: `${h}시간 ${m}분은 몇 분일까요?`, type: 'number', answer: h * 60 + m, unit: '분',
            hint: '1시간 = 60분이에요.', steps: [`${h}시간 = ${h * 60}분`, `${h * 60} + ${m} = <b>${h * 60 + m}분</b>`] };
        }
        const n = R(61, 200);
        return { q: `${n}분은 몇 시간 몇 분일까요?`, type: 'multi', fields: ['시간', '분'], answer: [Math.floor(n / 60), n % 60],
          hint: '60분씩 묶으면 1시간이에요.', steps: [`${n} = ${Math.floor(n / 60) * 60} + ${n % 60}`, `<b>${Math.floor(n / 60)}시간 ${n % 60}분</b>`] };
      }
      if (lvl === 3) {
        const h = R(1, 10), m = R(0, 11) * 5, add = R(2, 9) * 5;
        const t = h * 60 + m + add, h2 = Math.floor(t / 60), m2 = t % 60;
        return { q: `지금 시각에서 <b>${add}분 후</b>는 몇 시 몇 분일까요?`, pic: D.clock(h, m), type: 'multi', fields: ['시', '분'], answer: [h2 > 12 ? h2 - 12 : h2, m2],
          hint: '60분이 넘으면 1시간이 지난 거예요.', steps: [`지금: ${h}시 ${m}분`, `${m} + ${add} = ${m + add}분${m + add >= 60 ? ` → 60분 = 1시간이므로 ${h + 1}시 ${m + add - 60}분` : ''}`, `${D.clock(h2, m2)}<b>${h2 > 12 ? h2 - 12 : h2}시 ${m2}분</b>`] };
      }
      const w = R(1, 4), d = R(1, 6);
      return { q: `${w}주일 ${d}일은 모두 며칠일까요?`, type: 'number', answer: w * 7 + d, unit: '일',
        hint: '1주일 = 7일이에요.', steps: [`${w}주일 = 7 × ${w} = ${w * 7}일`, `${w * 7} + ${d} = <b>${w * 7 + d}일</b>`] };
    },
  });

  // ===================== 표와 그래프 (2-2) =====================
  const FR = [['사과', '🍎'], ['바나나', '🍌'], ['포도', '🍇'], ['딸기', '🍓']];
  const votes = () => { let v; do { v = FR.map(() => R(1, 6)); } while (new Set(v).size < 4); return v; };
  MT.unit('g2-table', {
    intro: '조사한 자료를 표와 ○ 그래프로 나타내고 읽어요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      const v = votes(), labels = FR.map(x => x[0]);
      if (lvl === 0) {
        const list = MT.shuffle(FR.flatMap(([, e], i) => Array(v[i]).fill(e))), k = R(0, 3);
        return { q: `<b>${FR[k][0]}</b>를 좋아하는 학생은 몇 명일까요?`, pic: D.items(list.length, list), type: 'number', answer: v[k], unit: '명',
          hint: `${FR[k][1]} 모양만 세어 봐요.`, steps: [`${FR[k][1]}를 하나씩 세요.`, `<b>${v[k]}명</b>`] };
      }
      if (lvl === 1) return { q: '조사한 학생은 모두 몇 명일까요?', pic: D.table(['과일', ...labels], [['학생 수(명)', ...v]]), type: 'number', answer: v.reduce((a, b) => a + b), unit: '명',
        hint: '표의 수를 모두 더해요.', steps: [`${v.join(' + ')} = <b>${v.reduce((a, b) => a + b)}명</b>`] };
      const pic = D.oGraph(labels, v);
      if (lvl === 2 || lvl === 4) {
        const most = lvl === 2, val = most ? Math.max(...v) : Math.min(...v), k = v.indexOf(val);
        return { q: `가장 <b>${most ? '많은' : '적은'}</b> 학생이 좋아하는 과일은?`, pic, ...choice(labels[k], labels),
          hint: `○가 가장 ${most ? '높은' : '낮은'} 과일을 찾아요.`, steps: [`○의 수: ${labels.map((l, i) => `${l} ${v[i]}`).join(', ')}`, `가장 ${most ? '많은' : '적은'} 것: <b>${labels[k]}</b>`] };
      }
      const [a, b] = distinct(0, 3, 2), big1 = v[a] > v[b] ? a : b, sm = big1 === a ? b : a;
      return { q: `${labels[big1]}를 좋아하는 학생은 ${labels[sm]}를 좋아하는 학생보다 몇 명 더 많을까요?`, pic, type: 'number', answer: v[big1] - v[sm], unit: '명',
        hint: '○의 수를 각각 세고 빼요.', steps: [`${labels[big1]}: ${v[big1]}명, ${labels[sm]}: ${v[sm]}명`, `${v[big1]} − ${v[sm]} = <b>${v[big1] - v[sm]}명</b>`] };
    },
  });

  // ===================== 규칙 찾기 (2-2) =====================
  const addTable = (rs, cs, hide) => `<table class="dtable"><tr><th>+</th>${cs.map(c => `<th>${c}</th>`).join('')}</tr>${rs.map((r, i) => `<tr><th>${r}</th>${cs.map((c, k) => `<td>${hide && hide[0] === i && hide[1] === k ? '<b class="hl">?</b>' : r + c}</td>`).join('')}</tr>`).join('')}</table>`;
  const mulTable = (rs, cs, hide) => addTable(rs, cs, hide).replace('<th>+</th>', '<th>×</th>').replace(/<td>(\d+)<\/td>/g, '<td>$1</td>');
  MT.unit('g2-pattern', {
    intro: '무늬, 수, 표, 달력에서 되풀이되는 규칙을 찾아요.',
    // 개념 설명: js/lessons/g2.js
    problem(lvl) {
      if (lvl === 0) {
        const pool = MT.shuffle(['🔴', '🔵', '🟡', '🟢', '⭐', '🍎']), unit = pick([[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2]]).map(k => pool[k]);
        const shown = Array.from({ length: unit.length * 2 + R(0, unit.length - 1) }, (_, i) => unit[i % unit.length]);
        const next = unit[shown.length % unit.length];
        return { q: '규칙에 따라 다음에 올 것을 골라 보세요.', pic: D.items(shown.length + 1, [...shown, '❓']), ...choice(next, pool.slice(0, 4)),
          hint: '반복되는 부분을 찾아 묶어 봐요.', steps: [`반복되는 부분: ${unit.join('')}`, `다음은 <b>${next}</b>`] };
      }
      if (lvl === 1) {
        const a = R(1, 20), d = R(2, 9), seq = Array.from({ length: 5 }, (_, k) => a + d * k);
        return { q: `규칙을 찾아 다음 수를 써 보세요.<br><span class="hl-b">${seq.slice(0, 4).join(', ')}, □</span>`, type: 'number', answer: seq[4],
          hint: '이웃한 두 수의 차이를 구해 봐요.', steps: [`${seq[1]} − ${seq[0]} = ${d} → <b>${d}씩</b> 커져요.`, `${seq[3]} + ${d} = <b>${seq[4]}</b>`] };
      }
      if (lvl <= 3) {
        const rs = distinct(2, 9, 4).sort((x, y) => x - y), cs = distinct(1, 9, 4).sort((x, y) => x - y), hi = [R(0, 3), R(0, 3)];
        const add = lvl === 2, ans = add ? rs[hi[0]] + cs[hi[1]] : rs[hi[0]] * cs[hi[1]];
        return { q: `${add ? '덧셈표' : '곱셈표'}에서 <b>?</b>에 알맞은 수를 써 보세요.`, pic: add ? addTable(rs, cs, hi) : mulTable(rs, cs, hi), type: 'number', answer: ans,
          hint: `? 칸의 왼쪽 수와 위쪽 수를 ${add ? '더해요' : '곱해요'}.`, steps: [`왼쪽 수 ${rs[hi[0]]}, 위쪽 수 ${cs[hi[1]]}`, `${rs[hi[0]]} ${add ? '+' : '×'} ${cs[hi[1]]} = <b>${ans}</b>`] };
      }
      const d0 = R(1, 7), days = ['일', '월', '화', '수', '목', '금', '토'], wd = pick(days), k = R(3, 4);
      return { q: `어느 달의 ${d0}일은 ${wd}요일이에요. 같은 달에서 ${wd}요일인 날 중 <b>${k}번째</b> 날은 며칠일까요?`, type: 'number', answer: d0 + 7 * (k - 1), unit: '일',
        hint: '같은 요일은 7일마다 돌아와요.', steps: [`${Array.from({ length: k }, (_, i) => `${d0 + 7 * i}일`).join(' → ')}`, `${k}번째: <b>${d0 + 7 * (k - 1)}일</b>`] };
    },
  });
  MT.H = MT.H || {};
  MT.H.g2 = { PL3, PL4, shapePic, itemsPic, moneyPic, addTable, mulTable, digitAt };
})();
