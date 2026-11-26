// 3학년 단원
(() => {
  const { R, pick, j, f, big, tip, row } = MT, D = MT.D, C = D.C;

  // ===================== 나눗셈 (3-1) =====================
  const FOODS = [{ e: '🍪', n: '쿠키' }, { e: '🍓', n: '딸기' }, { e: '🍬', n: '사탕' }, { e: '🍩', n: '도넛' }];

  MT.unit('g3-div', {
    intro: '똑같이 나누기와 묶어 덜어내기를 그림으로 보고, 곱셈으로 몫을 찾아요.',
    learn: [
      {
        title: '똑같이 나누어 보기',
        body: `<p>쿠키 <b>12개</b>를 접시 <b>3개</b>에 <b>똑같이</b> 나누어 담아요.</p>
          ${D.items(12, '🍪')}
          <p>접시에 하나씩 차례로 놓아요. 쿠키가 다 없어질 때까지! 🍽️</p>
          ${D.groups(3, 4, '🍪', { plate: true, labels: ['4개', '4개', '4개'] })}
          <p>접시 하나에 <b>4개</b>씩 담을 수 있어요.</p>`,
      },
      {
        title: '나눗셈식 읽고 쓰기',
        body: `${D.groups(3, 4, '🍪', { plate: true })}
          ${big('12 ÷ 3 = 4')}
          <p>“12 나누기 3은 4와 같습니다”라고 읽어요.</p>
          <p>12는 <b>나누어지는 수</b>, 3은 <b>나누는 수</b>, 4는 <b>몫</b>이라고 해요.</p>
          ${tip('똑같이 나누지 않으면 나눗셈이 아니에요. 모두 같은 개수여야 해요!')}`,
      },
      {
        title: '몇 묶음이 될까요?',
        body: `<p>쿠키 <b>12개</b>를 <b>4개씩</b> 봉지에 담으면 몇 봉지가 될까요?</p>
          ${D.groups(3, 4, '🍪', { labels: ['1봉지', '2봉지', '3봉지'] })}
          <p>4개씩 덜어 내면 <b>3번</b> 만에 다 없어져요.</p>
          ${big('12 ÷ 4 = 3')}
          ${tip('“몇 개씩 나누어 주나요?”와 “몇 묶음이 되나요?” 둘 다 나눗셈으로 풀어요.')}`,
      },
      {
        title: '곱셈으로 몫 찾기',
        body: `<p>나눗셈과 곱셈은 친구예요. 🤝</p>
          ${D.groups(3, 4, '🍪', { plate: true })}
          ${big('3 × 4 = 12 &nbsp;↔&nbsp; 12 ÷ 3 = 4')}
          <p><b>24 ÷ 6</b>은? → 6단에서 24를 찾아요: 6, 12, 18, <b>24</b> → 6 × <b>4</b> = 24</p>
          ${big('24 ÷ 6 = 4')}
          ${tip('나눗셈이 어려우면 “나누는 수 × □ = 나누어지는 수”를 생각해 봐요.')}`,
      },
    ],
    problem(lvl) {
      const t = pick(FOODS);
      let b, qn, q, pic, unit = '개', steps, hint;
      if (lvl <= 1 || lvl === 4) {
        b = lvl === 0 ? pick([2, 3]) : lvl === 1 ? R(3, 5) : R(4, 7);
        qn = lvl === 0 ? R(2, 4) : lvl === 1 ? R(2, 5) : R(3, 6);
        const n = b * qn;
        if (lvl === 4) {
          q = `연필 ${n}자루를 친구 ${b}명에게 똑같이 나누어 주려고 해요.<br>한 명에게 몇 자루씩 줄 수 있을까요?`;
          pic = D.items(n, '✏️', { size: 24 });
          unit = '자루';
        } else {
          q = `${t.n} ${n}개를 접시 ${b}개에 똑같이 나누어 담으려고 해요.<br>접시 하나에 몇 개씩 담을 수 있을까요?`;
          pic = D.items(n, t.e);
        }
        hint = `하나씩 차례로 ${b}곳에 나누어 놓아 봐요. 또는 ${b} × □ = ${n}에서 □를 찾아요.`;
        steps = [
          `${n}개를 ${b}곳에 하나씩 차례로 나누어 놓아요.${D.groups(b, qn, lvl === 4 ? '✏️' : t.e, { plate: true, size: 24 })}`,
          `한 곳에 <b>${qn}${unit}</b>씩 놓였어요. → ${n} ÷ ${b} = <b>${qn}</b>`,
          `확인: ${b} × ${qn} = ${n} ✔️`,
        ];
      } else if (lvl === 2) {
        b = R(2, 5); qn = R(3, 6);
        const n = b * qn;
        q = `구슬 ${n}개를 ${b}개씩 묶으면 몇 묶음이 될까요?`;
        pic = D.items(n, '🔵', { size: 24 });
        unit = '묶음';
        hint = `${b}개씩 동그라미로 묶어 봐요. ${b}씩 뛰어 세어도 돼요: ${b}, ${b * 2}, ${b * 3} …`;
        steps = [
          `${b}개씩 묶어요.${D.groups(qn, b, '🔵', { size: 22, labels: Array.from({ length: qn }, (_, k) => `${k + 1}`) })}`,
          `모두 <b>${qn}묶음</b>이 되었어요. → ${n} ÷ ${b} = <b>${qn}</b>`,
          `확인: ${b} × ${qn} = ${n} ✔️`,
        ];
      } else {
        b = R(2, 9); qn = R(2, 9);
        const n = b * qn;
        q = `□에 알맞은 수를 써 보세요.<br><span class="hl-b">${n} ÷ ${b} = □</span>`;
        unit = '';
        hint = `${b} × □ = ${j(n, '을/를')} 생각해 봐요. ${b}단을 외워 볼까요?`;
        steps = [
          `나눗셈을 곱셈으로 바꿔요: ${b} × □ = ${n}`,
          `${b}단을 외워요: ${Array.from({ length: qn }, (_, k) => (k + 1 === qn ? `<b class="hl">${b}×${k + 1}=${b * (k + 1)}</b>` : `${b}×${k + 1}=${b * (k + 1)}`)).join(', ')}`,
          `${b} × ${qn} = ${n} 이므로 ${n} ÷ ${b} = <b>${qn}</b>`,
        ];
      }
      return { q, pic, type: 'number', answer: qn, unit, hint, steps };
    },
  });

  // ===================== 분수 (3-1 분수와 소수) =====================
  const P = C.orange;

  MT.unit('g3-frac', {
    intro: '피자와 막대를 똑같이 나누면서 분수가 무엇인지 알아봐요.',
    learn: [
      {
        title: '똑같이 나누기',
        body: `<p>피자 한 판을 친구 4명이 나누어 먹으려고 해요. 🍕</p>
          ${row(D.pie(4, [], { r: 70, caption: '똑같이 4조각 ⭕' }), D.pie(1, [], { r: 70, caption: '' }).replace('</svg>', `${D.line(4, 74, 144, 74)}${D.line(74, 74, 74, 144)}</svg>`))}
          <p class="caption">왼쪽: 4조각 크기가 모두 같아요 ⭕ &nbsp; 오른쪽: 크기가 달라요 ❌</p>
          ${tip('분수는 전체를 <b>똑같이</b> 나눈 것만 쓸 수 있어요.')}`,
      },
      {
        title: '분수 읽고 쓰기',
        body: `${D.pie(4, D.fill(4, 1, P), { r: 70 })}
          <p>전체를 똑같이 <b>4</b>로 나눈 것 중의 <b>1</b>을</p>
          ${big(`${f(1, 4)} &nbsp;(4분의 1)`)}
          <p>이라고 써요. 아래 수 <b>4</b>는 <b>분모</b> (전체를 몇 조각으로 나눴는지), 위의 수 <b>1</b>은 <b>분자</b> (그중 몇 조각인지)예요.</p>
          ${tip('분모는 아래(“모”는 엄마! 받쳐 주는 수), 분자는 위(“자”는 아이)라고 기억해요.')}`,
      },
      {
        title: '여러 조각을 분수로',
        body: `<p>피자 4조각 중 <b>3조각</b>을 먹었어요.</p>
          ${D.pie(4, D.fill(4, 3, P), { r: 70 })}
          ${big(`${f(3, 4)} &nbsp;(4분의 3)`)}
          <p>막대로 그려도 똑같아요.</p>
          ${D.fracBar(4, D.fill(4, 3, P), { w: 360, caption: '4칸 중 3칸 → 4분의 3' })}`,
      },
      {
        title: '단위분수의 크기 비교',
        body: `<p>분자가 1인 분수를 <b>단위분수</b>라고 해요. 누가 더 클까요?</p>
          ${D.fracBar(2, D.fill(2, 1, C.red), { w: 360, h: 42, caption: `2분의 1` })}
          ${D.fracBar(3, D.fill(3, 1, C.blue), { w: 360, h: 42, caption: `3분의 1` })}
          ${D.fracBar(4, D.fill(4, 1, C.green), { w: 360, h: 42, caption: `4분의 1` })}
          ${big(`${f(1, 2)} &gt; ${f(1, 3)} &gt; ${f(1, 4)}`)}
          ${tip('똑같이 나누는 사람이 많을수록 한 조각은 작아져요. 그래서 분모가 클수록 단위분수는 작아요!')}`,
      },
    ],
    problem(lvl) {
      if (lvl === 4) {
        let A, B, choices, ans, steps, hint;
        if (Math.random() < 0.5) {
          const [a, b] = MT.shuffle([2, 3, 4, 5, 6, 8].slice()).slice(0, 2);
          choices = [f(1, a), f(1, b)];
          ans = a < b ? 0 : 1;
          hint = '분모가 작을수록 한 조각이 커요. 그림을 떠올려 봐요!';
          steps = [
            `${D.fracBar(a, D.fill(a, 1, C.red), { w: 340, h: 40, caption: `${a}분의 1` })}${D.fracBar(b, D.fill(b, 1, C.blue), { w: 340, h: 40, caption: `${b}분의 1` })}`,
            `똑같이 나눈 조각 수가 적을수록 한 조각이 커요.`,
            `그래서 <b>${choices[ans]}</b>${MT.p(1, '이/가')} 더 커요.`,
          ];
        } else {
          const n = R(4, 9);
          let [a, b] = MT.shuffle(Array.from({ length: n - 1 }, (_, k) => k + 1)).slice(0, 2);
          choices = [f(a, n), f(b, n)];
          ans = a > b ? 0 : 1;
          hint = '분모가 같으면, 색칠한 조각이 많을수록 커요. 분자를 비교해요!';
          steps = [
            `${D.fracBar(n, D.fill(n, a, C.red), { w: 340, h: 40, caption: `${n}분의 ${a}` })}${D.fracBar(n, D.fill(n, b, C.blue), { w: 340, h: 40, caption: `${n}분의 ${b}` })}`,
            `두 분수의 분모가 같아요. 조각 크기가 같으니까 조각 수(분자)만 비교해요.`,
            `${Math.max(a, b)} &gt; ${Math.min(a, b)} 이므로 <b>${choices[ans]}</b>${MT.p(Math.max(a, b), '이/가')} 더 커요.`,
          ];
        }
        return { q: '두 분수 중 <b>더 큰 분수</b>를 골라 보세요.', type: 'choice', choices, answer: ans, hint, steps };
      }
      const n = lvl === 0 ? pick([2, 3, 4, 6, 8]) : R(3, 10);
      const k = R(1, n - 1);
      const usePie = lvl === 0 || (lvl === 2 && Math.random() < 0.5);
      const colors = D.fill(n, k, P);
      const pic = usePie ? D.pie(n, colors, { r: 80 }) : D.fracBar(n, colors, { w: 420 });
      const unshaded = lvl === 3;
      const ans = unshaded ? n - k : k;
      const q = unshaded ? '색칠하지 <b>않은</b> 부분은 전체의 얼마인지 분수로 써 보세요.' : '색칠한 부분은 전체의 얼마인지 분수로 써 보세요.';
      return {
        q, pic, type: 'fraction', answer: [ans, n],
        hint: `먼저 전체가 몇 조각인지 세어 봐요 (→ 분모). 그다음 ${unshaded ? '색칠하지 않은' : '색칠한'} 조각을 세어요 (→ 분자).`,
        steps: [
          `전체를 똑같이 <b>${n}조각</b>으로 나누었어요. → 분모는 <b>${n}</b>`,
          `${unshaded ? '색칠하지 않은' : '색칠한'} 조각은 <b>${ans}개</b>예요. → 분자는 <b>${ans}</b>`,
          `답: ${f(ans, n)} (${n}분의 ${ans})`,
        ],
      };
    },
  });
})();
