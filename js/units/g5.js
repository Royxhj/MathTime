// 5학년 단원
(() => {
  const { R, pick, j, f, big, tip, row } = MT, D = MT.D, C = D.C;
  const list = (arr, hi = []) => arr.map(x => (hi.includes(x) ? `<b class="hl">${x}</b>` : x)).join(', ');

  // ===================== 약수와 배수 (5-1) =====================
  MT.unit('g5-divisor', {
    intro: '구슬을 직사각형 모양으로 늘어놓으며 약수를 찾고, 뛰어 세기로 배수를 찾아요.',
    learn: [
      {
        title: '약수: 나누어떨어지게 하는 수',
        body: `<p>구슬 <b>12개</b>를 빈틈없이 직사각형 모양으로 늘어놓아 봐요.</p>
          ${D.arraysPic(12)}
          <p>1줄, 2줄, 3줄… 으로 만들 수 있어요. 이때 쓰인 수가 모두 12의 <b>약수</b>예요.</p>
          ${big('12의 약수: 1, 2, 3, 4, 6, 12')}
          ${tip('12 ÷ 5 처럼 나머지가 생기면 약수가 아니에요. 5줄로는 직사각형이 안 만들어져요!')}`,
      },
      {
        title: '배수: 1배, 2배, 3배 …',
        body: `<p>3을 1배, 2배, 3배 … 한 수를 3의 <b>배수</b>라고 해요. 3씩 뛰어 세면 돼요! 🐸</p>
          ${D.numberLine(24, { jump: 3, count: 8, every: 3 })}
          ${big('3의 배수: 3, 6, 9, 12, 15, …')}
          ${tip('배수는 끝없이 계속 이어져요.')}`,
      },
      {
        title: '약수와 배수의 관계',
        body: `${D.groups(3, 4, '🔵', { size: 22 })}
          ${big('3 × 4 = 12')}
          <p>12는 3과 4의 <b>배수</b>이고, 3과 4는 12의 <b>약수</b>예요.</p>
          ${tip('곱셈식 하나로 약수와 배수를 한꺼번에 알 수 있어요.')}`,
      },
      {
        title: '공약수와 최대공약수',
        body: `<p>12와 18의 약수를 각각 써 봐요.</p>
          <p>12의 약수: ${list([1, 2, 3, 4, 6, 12], [1, 2, 3, 6])}</p>
          <p>18의 약수: ${list([1, 2, 3, 6, 9, 18], [1, 2, 3, 6])}</p>
          <p>빨간 수처럼 <b>둘 다의 약수</b>인 수를 <b>공약수</b>라고 해요. 그중 가장 큰 수가 <b>최대공약수</b>예요.</p>
          ${big('12와 18의 최대공약수 = 6')}
          ${tip('사탕 12개와 젤리 18개를 남김없이 똑같이 나눠 줄 때, 최대 몇 명에게 줄 수 있을까? → 최대공약수 6명!')}`,
      },
      {
        title: '공배수와 최소공배수',
        body: `<p>파란 버스는 4분마다, 주황 버스는 6분마다 출발해요. 🚌</p>
          ${D.doubleLine(4, 6, 24, { nameA: '4분마다', nameB: '6분마다' })}
          <p>초록 점선에서 두 버스가 <b>함께</b> 출발해요: 12분, 24분 … → <b>공배수</b></p>
          ${big('4와 6의 최소공배수 = 12')}
          ${tip('공배수 중 가장 작은 수가 최소공배수예요.')}`,
      },
    ],
    problem(lvl) {
      if (lvl === 0) {
        const n = pick([6, 8, 10, 12, 14, 15, 16, 18, 20]), ds = MT.divisors(n);
        return {
          q: `${j(n, '은/는')} 약수가 모두 몇 개일까요?`,
          pic: D.items(n, '🔵', { size: 22 }), type: 'number', answer: ds.length, unit: '개',
          hint: `구슬 ${n}개를 직사각형 모양으로 늘어놓아 봐요. 1 × ${n}, 2 × ? … 짝을 지어 찾으면 쉬워요.`,
          steps: [
            `구슬 ${n}개를 직사각형으로 늘어놓아 봐요.${D.arraysPic(n)}`,
            `${n}의 약수: ${ds.join(', ')}`,
            `모두 <b>${ds.length}개</b>예요.`,
          ],
        };
      }
      if (lvl === 1) {
        const n = pick([12, 16, 18, 20, 24, 30]), ds = MT.divisors(n);
        const nonDs = Array.from({ length: n - 2 }, (_, k) => k + 2).filter(x => n % x !== 0);
        const wrong = pick(nonDs);
        const choicesN = MT.shuffle([...MT.shuffle(ds.filter(d => d > 1)).slice(0, 3), wrong]);
        return {
          q: `다음 중 <b>${n}의 약수가 아닌</b> 수를 골라 보세요.`,
          type: 'choice', choices: choicesN.map(String), answer: choicesN.indexOf(wrong),
          hint: `${j(n, '을/를')} 각 수로 나누어 봐요. 나머지가 생기면 약수가 아니에요.`,
          steps: [
            ...choicesN.map(c => (n % c === 0 ? `${n} ÷ ${c} = ${n / c} → 나누어떨어져요 ⭕` : `${n} ÷ ${c} = ${Math.floor(n / c)} … 나머지 ${n % c} → 나누어떨어지지 않아요 ❌`)),
            `그래서 <b>${wrong}</b>${MT.p(wrong, '은/는')} ${n}의 약수가 아니에요.`,
          ],
        };
      }
      if (lvl === 2) {
        const m = R(3, 9), k = R(3, 8);
        return {
          q: `${m}의 배수를 작은 수부터 차례로 쓸 때, <b>${k}번째</b> 수는 무엇일까요?`,
          type: 'number', answer: m * k,
          hint: `${m}씩 뛰어 세어 봐요: ${m}, ${m * 2} … (${m}을 1배, 2배, 3배 …한 수가 ${m}의 배수예요.)`,
          steps: [
            `${m}씩 ${k}번 뛰어 세요.${D.numberLine(m * k, { jump: m, count: k, every: m })}`,
            `${Array.from({ length: k }, (_, i) => `${i + 1}번째: ${m * (i + 1)}`).join(', ')}`,
            `${k}번째 수 = ${m} × ${k} = <b>${m * k}</b>`,
          ],
        };
      }
      if (lvl === 3) {
        let g, x, y;
        do { g = R(2, 6); [x, y] = MT.shuffle([1, 2, 3, 4, 5]).slice(0, 2); } while (MT.gcd(x, y) !== 1 || g * Math.max(x, y) > 40);
        const a = g * Math.min(x, y), b = g * Math.max(x, y);
        const da = MT.divisors(a), db = MT.divisors(b), common = da.filter(d => db.includes(d));
        return {
          q: `${j(a, '과/와')} ${b}의 <b>최대공약수</b>를 구해 보세요.`,
          type: 'number', answer: g,
          hint: `${a}의 약수와 ${b}의 약수를 모두 써 보고, 둘 다에 있는 수 중 가장 큰 수를 찾아요.`,
          steps: [
            `${a}의 약수: ${list(da, common)}`,
            `${b}의 약수: ${list(db, common)}`,
            `공약수: ${common.join(', ')} → 가장 큰 수는 <b>${g}</b>`,
          ],
        };
      }
      const [a, b] = pick([[2, 3], [3, 4], [4, 6], [6, 8], [3, 5], [4, 5], [6, 9], [4, 10], [6, 10]]);
      const l = MT.lcm(a, b);
      const ma = Array.from({ length: l / a }, (_, k) => a * (k + 1)), mb = Array.from({ length: l / b }, (_, k) => b * (k + 1));
      return {
        q: `파란 버스는 ${a}분마다, 주황 버스는 ${b}분마다 출발해요.<br>오전 9시에 두 버스가 함께 출발했다면, 다음에 <b>함께</b> 출발하는 것은 몇 분 후일까요?`,
        type: 'number', answer: l, unit: '분 후',
        hint: `${a}의 배수와 ${b}의 배수를 써 보고, 처음으로 같아지는 수를 찾아요.`,
        steps: [
          `파란 버스: ${ma.join(', ')} …<br>주황 버스: ${mb.join(', ')} …`,
          `${D.doubleLine(a, b, Math.min(l * 2, 60), { nameA: `${a}분마다`, nameB: `${b}분마다` })}처음으로 함께 출발하는 때는 <b>${l}분 후</b>예요.`,
          `${j(a, '과/와')} ${b}의 최소공배수 = <b>${l}</b>`,
        ],
      };
    },
  });

  // ===================== 다각형의 넓이 (5-1) =====================
  const B = C.blue, O = C.orange;

  MT.unit('g5-area', {
    intro: '모눈종이 위에서 도형을 자르고 옮겨서 넓이 공식이 왜 그런지 알아봐요.',
    learn: [
      {
        title: '넓이와 1 cm²',
        body: `<p>한 변이 1 cm인 정사각형의 넓이를 <b>1 cm²</b> (1 제곱센티미터)라고 해요.</p>
          ${D.gridShape(4, 3, [{ pts: [[0, 0], [4, 0], [4, 3], [0, 3]], fill: B }], { labels: [[2, 3.6, '4 cm'], [-0.7, 1.5, '3 cm']] })}
          <p>1 cm² 가 몇 개 들어가는지 세면 넓이예요. 하나, 둘 … <b>12개</b>!</p>
          ${big('넓이 = 12 cm²')}`,
      },
      {
        title: '직사각형의 넓이',
        body: `${D.gridShape(5, 3, [{ pts: [[0, 0], [5, 0], [5, 3], [0, 3]], fill: B }], { labels: [[2.5, 3.6, '가로 5 cm'], [-0.9, 1.5, '세로 3 cm']], margin: 56 })}
          <p>한 줄에 <b>5개</b>씩, <b>3줄</b>이 있어요. → 5 × 3 = 15</p>
          ${big('직사각형의 넓이 = 가로 × 세로')}
          ${tip('정사각형은 가로와 세로가 같으니까 (한 변) × (한 변)이에요.')}`,
      },
      {
        title: '평행사변형의 넓이',
        body: `${row(
          D.gridShape(6, 3, [{ pts: [[0, 3], [4, 3], [6, 0], [2, 0]], fill: B }, { pts: [[0, 3], [2, 3], [2, 0]], fill: O, op: 0.8 }], { lines: [[2, 0, 2, 3]], labels: [[2, 3.6, '밑변 4 cm'], [2.6, 1.5, '높이 3']], cell: 26 }),
          '<span class="arrow-t">➡️</span>',
          D.gridShape(6, 3, [{ pts: [[2, 3], [6, 3], [6, 0], [2, 0]], fill: B }, { pts: [[4, 3], [6, 3], [6, 0]], fill: O, op: 0.8 }], { labels: [[4, 3.6, '4 cm'], [1.4, 1.5, '3 cm']], cell: 26 }))}
          <p>왼쪽의 주황 삼각형을 잘라서 오른쪽으로 옮기면 <b>직사각형</b>이 돼요! ✂️</p>
          ${big('평행사변형의 넓이 = 밑변 × 높이')}
          <p>4 × 3 = 12 cm²</p>
          ${tip('높이는 밑변과 <b>수직</b>으로 잰 길이예요. 비스듬한 옆변의 길이가 아니에요!')}`,
      },
      {
        title: '삼각형의 넓이',
        body: `${D.gridShape(6, 3, [{ pts: [[0, 3], [4, 3], [2, 0]], fill: B }, { pts: [[4, 3], [6, 0], [2, 0]], fill: O, op: 0.6, dash: true }], { lines: [[2, 0, 2, 3]], labels: [[2, 3.6, '밑변 4 cm'], [1.4, 1.5, '높이 3']] })}
          <p>똑같은 삼각형 2개를 붙이면 <b>평행사변형</b>이 돼요. 삼각형은 그 <b>절반</b>!</p>
          ${big('삼각형의 넓이 = 밑변 × 높이 ÷ 2')}
          <p>4 × 3 ÷ 2 = 6 cm²</p>`,
      },
      {
        title: '사다리꼴의 넓이',
        body: `${D.gridShape(9, 3, [{ pts: [[0, 3], [5, 3], [4, 0], [1, 0]], fill: B }, { pts: [[5, 3], [8, 3], [9, 0], [4, 0]], fill: O, op: 0.6, dash: true }], { labels: [[2.5, 3.6, '아랫변 5'], [2.5, -0.6, '윗변 3']], cell: 28 })}
          <p>똑같은 사다리꼴을 거꾸로 붙이면 밑변이 (윗변 + 아랫변)인 <b>평행사변형</b>이 돼요.</p>
          ${big('사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2')}
          <p>(3 + 5) × 3 ÷ 2 = 12 cm²</p>`,
      },
    ],
    problem(lvl) {
      const U = 'cm²';
      if (lvl <= 1) {
        const w = lvl === 0 ? R(3, 9) : R(3, 8), h = lvl === 0 ? R(2, 6) : w;
        const name = w === h ? '정사각형' : '직사각형';
        return {
          q: `${name}의 넓이를 구해 보세요.`,
          pic: D.gridShape(w, h, [{ pts: [[0, 0], [w, 0], [w, h], [0, h]], fill: B }], { labels: [[w / 2, h + 0.6, `${w} cm`], [-0.8, h / 2, `${h} cm`]], margin: 50 }),
          type: 'number', answer: w * h, unit: U,
          hint: `한 줄에 1 cm² 가 ${w}개씩 있어요. 몇 줄인가요?`,
          steps: [
            `한 줄에 <b>${w}개</b>씩, <b>${h}줄</b>이 있어요.`,
            `${name}의 넓이 = ${w === h ? '한 변 × 한 변' : '가로 × 세로'}`,
            `${w} × ${h} = <b>${w * h} ${U}</b>`,
          ],
        };
      }
      if (lvl === 2) {
        const b = R(3, 7), h = R(2, 5), o = R(1, 3);
        return {
          q: '평행사변형의 넓이를 구해 보세요.',
          pic: D.gridShape(b + o, h, [{ pts: [[0, h], [b, h], [b + o, 0], [o, 0]], fill: B }], { lines: [[o, 0, o, h]], labels: [[b / 2, h + 0.6, `밑변 ${b} cm`], [o + 0.25, h / 2, `${h} cm`]], margin: 50 }),
          type: 'number', answer: b * h, unit: U,
          hint: '평행사변형의 한쪽 삼각형을 잘라 옮기면 직사각형이 돼요. 밑변 × 높이!',
          steps: [
            `삼각형을 잘라 옮기면 직사각형이 돼요.${D.gridShape(b + o, h, [{ pts: [[o, h], [b + o, h], [b + o, 0], [o, 0]], fill: B }], { margin: 30 })}`,
            `평행사변형의 넓이 = 밑변 × 높이`,
            `${b} × ${h} = <b>${b * h} ${U}</b>`,
          ],
        };
      }
      if (lvl === 3) {
        let b, h;
        do { b = R(3, 8); h = R(2, 6); } while ((b * h) % 2);
        const ax = R(0, b);
        return {
          q: '삼각형의 넓이를 구해 보세요.',
          pic: D.gridShape(b, h, [{ pts: [[0, h], [b, h], [ax, 0]], fill: B }], { lines: [[ax, 0, ax, h]], labels: [[b / 2, h + 0.6, `밑변 ${b} cm`], [ax + (ax > b / 2 ? -0.7 : 0.7), h / 2, `${h} cm`]], margin: 50 }),
          type: 'number', answer: (b * h) / 2, unit: U,
          hint: '똑같은 삼각형 2개를 붙이면 평행사변형이 돼요. 그러니까 밑변 × 높이 ÷ 2!',
          steps: [
            `삼각형 2개를 붙이면 평행사변형이 돼요. 삼각형은 그 절반이에요.`,
            `삼각형의 넓이 = 밑변 × 높이 ÷ 2`,
            `${b} × ${h} ÷ 2 = ${b * h} ÷ 2 = <b>${(b * h) / 2} ${U}</b>`,
          ],
        };
      }
      let t, Bt, h;
      do { t = R(2, 5); Bt = R(t + 1, 9); h = R(2, 5); } while (((t + Bt) * h) % 2);
      const o = R(0, Bt - t);
      return {
        q: '사다리꼴의 넓이를 구해 보세요.',
        pic: D.gridShape(Bt, h, [{ pts: [[0, h], [Bt, h], [o + t, 0], [o, 0]], fill: B }], { lines: [[o + t / 2, 0, o + t / 2, h]], labels: [[Bt / 2, h + 0.6, `아랫변 ${Bt} cm`], [o + t / 2, -0.6, `윗변 ${t} cm`], [o + t / 2 + 0.7, h / 2, `${h} cm`]], margin: 50 }),
        type: 'number', answer: ((t + Bt) * h) / 2, unit: U,
        hint: '사다리꼴의 넓이 = (윗변 + 아랫변) × 높이 ÷ 2',
        steps: [
          `똑같은 사다리꼴 2개를 붙이면 평행사변형이 되니까 절반을 구해요.`,
          `(윗변 + 아랫변) × 높이 ÷ 2`,
          `(${t} + ${Bt}) × ${h} ÷ 2 = ${t + Bt} × ${h} ÷ 2 = <b>${((t + Bt) * h) / 2} ${U}</b>`,
        ],
      };
    },
  });
})();
