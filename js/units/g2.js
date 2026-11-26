// 2학년 단원
(() => {
  const { R, pick, j, big, tip, row, hl } = MT, D = MT.D, C = D.C;
  const THINGS = [
    { e: '🍎', n: '사과' }, { e: '🍬', n: '사탕' }, { e: '🍓', n: '딸기' },
    { e: '⭐', n: '별' }, { e: '🐟', n: '물고기' }, { e: '🍪', n: '쿠키' },
  ];

  // ===================== 덧셈과 뺄셈 (2-1) =====================
  // 일 모형 여러 개 중 10개를 묶어 십 모형으로 바꾸는 그림
  function carryPic(blueN, orangeN) {
    const cols = Array.from({ length: blueN + orangeN }, (_, i) => (i < blueN ? C.blue : C.orange));
    const oc = D.onesCubes(cols.length, 20, 20, cols);
    const cw = 2 * 16;
    let s = oc.s + D.rect(12, 14, cw + 6, 132, { rx: 10, stroke: C.red, dash: '6 4', sw: 2.5 }) +
      D.text(12 + cw / 2 + 3, 162, '10개', { color: C.red, size: 16 });
    const ax = 20 + oc.w + 16;
    s += D.arrow(ax, 80, ax + 60, 80, { color: C.red });
    s += D.blocks(10, ax + 80, 20, C.purple).s + D.text(ax + 86, 162, '십 모형 1개', { size: 16, color: C.purple });
    return D.svg(ax + 150, 176, s);
  }
  // 십 모형 하나를 일 모형 10개로 푼 그림 (받아내림)
  function borrowPic(a) {
    const t = Math.floor(a / 10) - 1, o = a % 10;
    const b = D.blocks(t * 10, 0, 20, C.blue);
    const ones = Array.from({ length: o + 10 }, (_, i) => (i < o ? C.blue : C.purple));
    const oc = D.onesCubes(o + 10, b.w + 10, 20, ones);
    return D.svg(b.w + oc.w + 20, 172, b.s + oc.s + D.text(b.w + 10 + oc.w / 2, 160, `일 모형 ${o + 10}개`, { size: 15, color: C.purple }));
  }

  MT.unit('g2-addsub', {
    intro: '수 모형으로 받아올림과 받아내림을 눈으로 확인해요.',
    learn: [
      {
        title: '수 모형으로 수 나타내기',
        body: `<p>긴 막대 <b>십 모형</b> 1개는 <b>10</b>이에요. 작은 정육면체 <b>일 모형</b> 1개는 <b>1</b>이에요.</p>
          ${D.blocksPic([{ n: 34, color: C.blue, label: '34는 이렇게 생겼어요' }])}
          <p>십 모형이 <b>3개</b> → 30, 일 모형이 <b>4개</b> → 4</p>
          ${big('30 + 4 = 34')}
          ${tip('일 모형이 10개 모이면 십 모형 1개와 같아요!')}`,
      },
      {
        title: '받아올림이 없는 덧셈',
        body: `<p><b>23 + 14</b>를 수 모형으로 알아봐요.</p>
          ${D.blocksPic([{ n: 23, color: C.blue, label: '23' }, { n: 14, color: C.orange, label: '14' }])}
          <p>① <b>일 모형</b>끼리 모아요: 3 + 4 = <b>7</b></p>
          <p>② <b>십 모형</b>끼리 모아요: 2 + 1 = <b>3</b> → 30</p>
          ${big('23 + 14 = 37')}
          ${tip('덧셈은 언제나 <b>일의 자리부터</b> 계산해요.')}`,
      },
      {
        title: '받아올림이 있는 덧셈',
        body: `<p><b>28 + 15</b>를 해 볼까요?</p>
          ${D.blocksPic([{ n: 28, color: C.blue, label: '28' }, { n: 15, color: C.orange, label: '15' }])}
          <p>① 일 모형끼리 모으면 8 + 5 = <b>13개</b>. 10개가 넘었어요!</p>
          ${carryPic(8, 5)}
          <p>② 일 모형 <b>10개</b>를 <b>십 모형 1개</b>로 바꿔요. 이것을 <b>받아올림</b>이라고 해요. 일 모형은 3개가 남아요.</p>
          <p>③ 십 모형: 2 + 1 + <span class="hl">1</span>(받아올린 것) = <b>4</b></p>
          ${MT.vertical(28, 15, '+', 43, { 1: '1' })}
          ${big('28 + 15 = 43')}`,
      },
      {
        title: '받아내림이 있는 뺄셈',
        body: `<p><b>42 − 17</b>을 해 볼까요?</p>
          ${D.blocksPic([{ n: 42, color: C.blue, label: '42' }])}
          <p>① 일 모형 2개에서 7개를 뺄 수 없어요. 😥</p>
          <p>② 십 모형 1개를 <b>일 모형 10개</b>로 바꿔요. 이것을 <b>받아내림</b>이라고 해요.</p>
          ${borrowPic(42)}
          <p>③ 일 모형: 12 − 7 = <b>5</b></p>
          <p>④ 십 모형: 3 − 1 = <b>2</b> (하나는 바꿔서 3개가 남았어요)</p>
          ${MT.vertical(42, 17, '−', 25, { 1: '3', 0: '10' })}
          ${big('42 − 17 = 25')}`,
      },
    ],
    problem(lvl) {
      let kind = ['add0', 'add1', 'sub0', 'sub1', pick(['add1', 'sub1'])][lvl];
      let a10, b10, a1, b1;
      if (kind === 'add0') { a10 = R(1, 7); b10 = R(1, 8 - a10); a1 = R(1, 8); b1 = R(0, 9 - a1); }
      if (kind === 'add1') { a10 = R(1, 7); b10 = R(1, 8 - a10); a1 = R(2, 9); b1 = R(10 - a1, 9); }
      if (kind === 'sub0') { a10 = R(2, 9); b10 = R(1, a10 - 1); a1 = R(1, 9); b1 = R(0, a1); }
      if (kind === 'sub1') { a10 = R(2, 9); b10 = R(1, a10 - 1); a1 = R(0, 8); b1 = R(a1 + 1, 9); }
      const a = a10 * 10 + a1, b = b10 * 10 + b1, add = kind.startsWith('add');
      const ans = add ? a + b : a - b, carry = kind.endsWith('1');
      let q = `${a} ${add ? '+' : '−'} ${b} = □`, unit = '';
      if (lvl === 4) {
        unit = add ? '장' : '개';
        q = add ? `빨간 색종이 ${a}장과 파란 색종이 ${b}장이 있어요.<br>색종이는 모두 몇 장일까요?`
          : `사탕 ${a}개 중에서 ${b}개를 친구에게 주었어요.<br>남은 사탕은 몇 개일까요?`;
      }
      const pic = add ? D.blocksPic([{ n: a, color: C.blue, label: a }, { n: b, color: C.orange, label: b }])
        : D.blocksPic([{ n: a, color: C.blue, label: `${a}에서 ${b}만큼 덜어내요` }]);
      let hint, steps;
      if (add) {
        hint = `일 모형끼리 먼저 모아요: ${a1} + ${b1} = ?` + (carry ? '<br>10개가 넘으면 10개를 십 모형 1개로 바꿔요!' : '');
        steps = [
          `일의 자리: ${a1} + ${b1} = <b>${a1 + b1}</b>` + (carry ? `<br>→ 10이 넘었어요! 일 모형 10개를 십 모형 1개로 바꾸고, 일의 자리에는 <b>${a1 + b1 - 10}</b>${j(a1 + b1 - 10, '을/를').slice(String(a1 + b1 - 10).length)} 써요.${carryPic(a1, b1)}` : ''),
          `십의 자리: ${a10} + ${b10}${carry ? ' + <span class="hl">1</span>' : ''} = <b>${a10 + b10 + (carry ? 1 : 0)}</b>`,
          `${MT.vertical(a, b, '+', ans, carry ? { 1: '1' } : {})}${a} + ${b} = <b>${ans}</b>`,
        ];
      } else {
        hint = carry ? `${j(a1, '에서/에서')} ${j(b1, '을/를')} 뺄 수 없어요. 십 모형 1개를 일 모형 10개로 바꾸면 ${a1 + 10} − ${j(b1, '이/가')} 돼요.`
          : `일 모형끼리 먼저 빼요: ${a1} − ${b1} = ?`;
        steps = [
          carry ? `일의 자리: ${j(a1, '에서/에서')} ${j(b1, '을/를')} 뺄 수 없어요. 십 모형 1개를 일 모형 10개로 바꿔요.${borrowPic(a)}${a1 + 10} − ${b1} = <b>${a1 + 10 - b1}</b>`
            : `일의 자리: ${a1} − ${b1} = <b>${a1 - b1}</b>`,
          carry ? `십의 자리: 하나를 바꿔 줬으니 ${a10 - 1}개가 남았어요. ${a10 - 1} − ${b10} = <b>${a10 - 1 - b10}</b>`
            : `십의 자리: ${a10} − ${b10} = <b>${a10 - b10}</b>`,
          `${MT.vertical(a, b, '−', ans, carry ? { 1: String(a10 - 1), 0: '10' } : {})}${a} − ${b} = <b>${ans}</b>`,
        ];
      }
      return { q, pic, type: 'number', answer: ans, unit, hint, steps };
    },
  });

  // ===================== 곱셈구구 (2-2) =====================
  const timesTable = hiA => `<table class="times"><tr><th>×</th>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => `<th>${b}</th>`).join('')}</tr>
    ${[2, 3, 4, 5, 6, 7, 8, 9].map(a => `<tr><th>${a}</th>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(b => `<td class="${a === hiA ? 'on' : ''}">${a * b}</td>`).join('')}</tr>`).join('')}</table>`;
  const arrayPic = (rows, cols, ch) => D.groups(1, rows * cols, ch, { perRow: cols, fill: '#f8f9fa', stroke: C.gray });

  MT.unit('g2-mul', {
    intro: '똑같은 묶음이 몇 개인지 세면 곱셈이 돼요. 그림으로 곱셈구구를 익혀요.',
    learn: [
      {
        title: '묶어 세기',
        body: `<p>사탕이 몇 개일까요? 하나씩 세면 힘들어요. 😵</p>
          ${D.items(12, '🍬')}
          <p><b>3개씩</b> 묶어서 세어 봐요!</p>
          ${D.groups(4, 3, '🍬', { labels: ['3', '6', '9', '12'] })}
          <p>3, 6, 9, 12 → <b>3씩 4묶음</b>은 <b>12</b>개예요.</p>`,
      },
      {
        title: '곱셈식으로 나타내기',
        body: `${D.groups(4, 3, '🍬')}
          <p>3씩 4묶음은 3을 4번 더한 것과 같아요.</p>
          ${big('3 + 3 + 3 + 3 = 12')}
          <p>이것을 짧게 <b>곱셈식</b>으로 써요.</p>
          ${big('3 × 4 = 12')}
          ${tip('“3 곱하기 4는 12와 같습니다”라고 읽어요.')}`,
      },
      {
        title: '뛰어 세기로 5단 외우기',
        body: `<p>수직선에서 <b>5씩</b> 뛰어 세어 봐요. 🐸</p>
          ${D.numberLine(30, { jump: 5, count: 6, every: 5 })}
          <p>5, 10, 15, 20, 25, 30</p>
          ${big('5 × 6 = 30')}
          ${tip('5단은 일의 자리가 5, 0, 5, 0… 으로 반복돼요!')}`,
      },
      {
        title: '순서를 바꿔도 같아요',
        body: `<p>사과를 <b>3줄</b>로, 한 줄에 <b>4개</b>씩 놓았어요.</p>
          ${arrayPic(3, 4, '🍎')}
          <p>옆으로 돌려서 보면 <b>4줄</b>에 <b>3개</b>씩이에요. 사과 수는 그대로!</p>
          ${arrayPic(4, 3, '🍎')}
          ${big('4 × 3 = 3 × 4 = 12')}
          ${tip('곱하는 두 수의 순서를 바꿔도 결과는 같아요. 모르는 단이 나오면 바꿔서 생각해 봐요.')}`,
      },
      {
        title: '곱셈구구표',
        body: `<p>2단부터 9단까지 모아 놓은 표예요. 노란 줄은 <b>7단</b>이에요.</p>
          ${timesTable(7)}
          ${tip('한 단에서 다음 수로 갈 때마다 그 단의 수만큼 커져요. 7단은 7씩 커져요: 7, 14, 21, 28 …')}`,
      },
    ],
    problem(lvl) {
      const t = pick(THINGS);
      let a, b, q, pic, type = 'number', answer, unit = '개';
      if (lvl === 0) { a = pick([2, 5]); b = R(2, 5); }
      else if (lvl === 1) { a = pick([3, 4]); b = R(3, 7); }
      else if (lvl === 2) { a = R(6, 9); b = R(3, 6); }
      else { a = R(2, 9); b = R(2, 9); }
      answer = a * b;
      const skip = Array.from({ length: b }, (_, k) => a * (k + 1)).join(', ');
      if (lvl <= 2) {
        q = `${j(t.n, '이/가')} ${a}개씩 ${b}묶음 있어요. 모두 몇 개일까요?<br><span class="hl-b">${a} × ${b} = □</span>`;
        pic = D.groups(b, a, t.e);
      } else if (lvl === 3) {
        q = `□에 알맞은 수를 써 보세요.<br><span class="hl-b">${a} × □ = ${a * b}</span>`;
        answer = b;
        unit = '';
      } else {
        q = `한 상자에 쿠키가 ${a}개씩 들어 있어요.<br>${b}상자에 들어 있는 쿠키는 모두 몇 개일까요?`;
        pic = D.groups(b, a, '🍪', { fill: '#fff4e6' });
      }
      const hint = lvl === 3
        ? `${a}단을 차례로 외워 봐요: ${Array.from({ length: 9 }, (_, k) => `${a}×${k + 1}=${a * (k + 1)}`).slice(0, Math.min(9, b + 1)).join(', ')} … 어디에서 ${j(a * b, '이/가')} 나오나요?`
        : `${a}씩 뛰어 세어 봐요: ${a}, ${a * 2}, ${a * 3} … ${b}번 세면 얼마일까요?`;
      const steps = lvl === 3 ? [
        `${a}단을 차례로 외워요.${D.numberLine(a * b, { jump: a, count: b, every: a <= 3 ? a : a })}`,
        `${a}씩 <b>${b}번</b> 뛰니까 ${j(a * b, '이/가')} 되었어요.`,
        `${a} × <b>${b}</b> = ${a * b}`,
      ] : [
        `${a}개씩 <b>${b}묶음</b>이에요.`,
        `덧셈으로 쓰면 ${Array(b).fill(a).join(' + ')} = <b>${a * b}</b>`,
        `뛰어 세기: ${skip}`,
        `곱셈식: ${a} × ${b} = <b>${a * b}</b>`,
      ];
      return { q, pic, type, answer, unit, hint, steps };
    },
  });
})();
