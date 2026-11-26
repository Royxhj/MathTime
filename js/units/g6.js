// 6학년 단원
(() => {
  const { R, pick, j, f, big, tip, row, fmt } = MT, D = MT.D, C = D.C;

  // ===================== 비와 비율 (6-1) =====================
  const marbles = (r, b) => D.dots([...Array(r).fill(C.red), ...Array(b).fill(C.blue)]);

  MT.unit('g6-ratio', {
    intro: '두 양을 나눗셈으로 비교하는 비와 비율, 그리고 백분율(%)을 그림으로 알아봐요.',
    learn: [
      {
        title: '비: 두 수를 나눗셈으로 비교하기',
        body: `<p>빨간 구슬이 <b>3개</b>, 파란 구슬이 <b>5개</b> 있어요.</p>
          ${marbles(3, 5)}
          <p>빨간 구슬 수와 파란 구슬 수를 비교할 때 기호 <b>:</b> 를 써서 나타내요.</p>
          ${big('3 : 5')}
          <p>“3 대 5”라고 읽어요. 기호 :의 <b>오른쪽</b>에 있는 5가 비교의 기준이 되는 <b>기준량</b>, 왼쪽 3은 <b>비교하는 양</b>이에요.</p>
          ${tip('3 : 5와 5 : 3은 서로 다른 비예요. 순서가 중요해요!')}`,
      },
      {
        title: '비율',
        body: `<p>기준량에 대한 비교하는 양의 크기를 <b>비율</b>이라고 해요.</p>
          ${big('비율 = 비교하는 양 ÷ 기준량')}
          <p>3 : 5의 비율은 3 ÷ 5 예요.</p>
          ${big(`3 : 5 → ${f(3, 5)} = 0.6`)}
          ${D.fracBar(5, D.fill(5, 3, C.red), { w: 360, caption: '기준량 5를 1로 볼 때 3은 0.6만큼' })}`,
      },
      {
        title: '백분율 (%)',
        body: `<p>기준량을 <b>100</b>으로 볼 때의 비율을 <b>백분율</b>이라고 하고, 기호 <b>%</b> (퍼센트)를 써요.</p>
          ${D.hundredGrid(60, C.red)}
          <p>100칸 중 60칸 → 60%</p>
          ${big(`${f(3, 5)} = ${f(60, 100)} = 60%`)}
          ${tip('비율 × 100 = 백분율. 0.6 × 100 = 60%')}`,
      },
      {
        title: '생활 속 백분율: 할인',
        body: `<p>10000원짜리 장난감을 <b>20%</b> 할인해요. 🧸</p>
          ${D.fracBar(10, D.fill(10, 2, C.red), { w: 400, caption: '10칸 중 2칸 = 20% 만큼 깎아 줘요' })}
          <p>할인 금액: 10000 × ${f(20, 100)} = <b>2000원</b></p>
          <p>내야 할 돈: 10000 − 2000 = <b>8000원</b></p>
          ${tip('20% 할인하면 원래 가격의 80%만 내면 돼요.')}`,
      },
    ],
    problem(lvl) {
      if (lvl <= 1) {
        let r, b;
        do { r = R(1, 6); b = R(2, 7); } while (r === b);
        const total = lvl === 1;
        const base = total ? r + b : b;
        return {
          q: total ? '<b>전체 구슬 수</b>에 대한 <b>빨간 구슬 수</b>의 비율을 분수로 나타내 보세요.'
            : '(빨간 구슬 수) : (파란 구슬 수)의 비율을 분수로 나타내 보세요.',
          pic: marbles(r, b), type: 'fraction', answer: [r, base],
          hint: total ? '기준량은 “~에 대한” 앞에 있는 전체 구슬 수예요. 비율 = 비교하는 양 ÷ 기준량'
            : '기호 : 의 오른쪽이 기준량이에요. 비율 = 비교하는 양 ÷ 기준량',
          steps: [
            `빨간 구슬 <b>${r}개</b>, 파란 구슬 <b>${b}개</b>${total ? `, 전체 <b>${r + b}개</b>` : ''}`,
            `비: ${r} : ${base} → 기준량은 <b>${base}</b>, 비교하는 양은 <b>${r}</b>`,
            `비율 = ${r} ÷ ${base} = <b>${f(r, base)}</b>`,
          ],
        };
      }
      if (lvl === 2) {
        const total = pick([10, 20, 25, 50]), k = R(1, total - 1);
        const pct = (k * 100) / total;
        if (!Number.isInteger(pct)) return this.problem(2);
        return {
          q: `구슬 ${total}개 중에서 빨간 구슬은 ${k}개예요.<br>빨간 구슬은 전체의 몇 %일까요?`,
          pic: D.dots([...Array(k).fill(C.red), ...Array(total - k).fill('#fff')], { r: 11 }), type: 'number', answer: pct, unit: '%',
          hint: `기준량을 100으로 바꿔 봐요. ${total} × ${100 / total} = 100 이니까 ${k}에도 ${100 / total}을 곱해요.`,
          steps: [
            `비율 = ${k} ÷ ${total} = ${f(k, total)}`,
            `분모를 100으로 만들어요: ${f(k, total)} = ${f(`${k} × ${100 / total}`, `${total} × ${100 / total}`)} = ${f(pct, 100)}`,
            `100칸 중 ${pct}칸이니까 <b>${pct}%</b>${D.hundredGrid(pct, C.red)}`,
          ],
        };
      }
      if (lvl === 3) {
        const pct = R(1, 19) * 5, dec = pct / 100;
        return {
          q: `비율 <b>${dec}</b>${MT.p(dec, '을/를')} 백분율로 나타내면 몇 %일까요?`,
          type: 'number', answer: pct, unit: '%',
          hint: '비율에 100을 곱하면 백분율이 돼요.',
          steps: [
            `백분율 = 비율 × 100`,
            `${dec} × 100 = <b>${pct}</b>`,
            `100칸 중 ${pct}칸을 색칠한 것과 같아요: <b>${pct}%</b>${D.hundredGrid(pct, C.green)}`,
          ],
        };
      }
      const price = pick([5000, 8000, 10000, 12000, 20000]), p = pick([10, 20, 25, 30, 50]);
      const off = (price * p) / 100;
      if (!Number.isInteger(off)) return this.problem(4);
      return {
        q: `${fmt(price)}원짜리 장난감을 <b>${p}%</b> 할인해서 팔아요.<br>할인된 가격(내야 하는 돈)은 얼마일까요?`,
        pic: D.fracBar(100 / MT.gcd(100, p), D.fill(100 / MT.gcd(100, p), p / MT.gcd(100, p), C.red), { w: 420, caption: `빨간 부분 = 할인되는 ${p}%` }),
        type: 'number', answer: price - off, unit: '원',
        hint: `먼저 할인 금액을 구해요: ${fmt(price)} × ${f(p, 100)}`,
        steps: [
          `할인 금액 = ${fmt(price)} × ${f(p, 100)} = <b>${fmt(off)}원</b>`,
          `내야 할 돈 = ${fmt(price)} − ${fmt(off)} = <b>${fmt(price - off)}원</b>`,
          `다른 방법: ${100 - p}%만 내면 되니까 ${fmt(price)} × ${f(100 - p, 100)} = ${fmt(price - off)}원`,
        ],
      };
    },
  });

  // ===================== 원의 넓이 (6-2) =====================
  // 반지름(또는 지름)이 표시된 원
  const circlePic = (label, o = {}) => {
    const r = 80, cx = 100, cy = 100;
    let s;
    if (o.half) {
      s = `<path d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy} Z" fill="#d0ebff" stroke="${C.ink}" stroke-width="3"/>`;
      s += D.line(cx, cy, cx + r, cy, { color: C.red, sw: 3 }) + D.text(cx + r / 2, cy + 16, label, { color: C.red, size: 17 });
      return D.svg(200, 125, s);
    }
    s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#d0ebff" stroke="${C.ink}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>`;
    if (o.diam) s += D.line(cx - r, cy, cx + r, cy, { color: C.red, sw: 3 }) + D.text(cx, cy - 16, label, { color: C.red, size: 17, halo: true });
    else s += D.line(cx, cy, cx + r, cy, { color: C.red, sw: 3 }) + D.text(cx + r / 2, cy - 16, label, { color: C.red, size: 17, halo: true });
    return D.svg(200, 200, s);
  };
  // 원을 조각내어 번갈아 붙인 그림
  const slicePics = (n = 12) => {
    const r = 70, th = 360 / n;
    let a = '';
    for (let i = 0; i < n; i++) {
      const a0 = D.rad(i * th - 90), a1 = D.rad((i + 1) * th - 90);
      const col = i < n / 2 ? C.orange : C.blue;
      a += `<path d="M80 80 L${80 + r * Math.cos(a0)} ${80 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${80 + r * Math.cos(a1)} ${80 + r * Math.sin(a1)} Z" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    }
    const circle = D.svg(160, 160, a);
    const half = D.rad(th / 2), w = 2 * r * Math.sin(half), h = r * Math.cos(half), y0 = 20;
    let b = '';
    for (let k = 0; k < n / 2; k++) {
      const x = 10 + k * w;
      // 위가 뾰족한 조각
      b += `<path d="M${x + w / 2} ${y0} L${x} ${y0 + h} A${r} ${r} 0 0 0 ${x + w} ${y0 + h} Z" fill="${C.orange}" stroke="#fff" stroke-width="2"/>`;
      // 아래가 뾰족한 조각
      const ax = x + w;
      b += `<path d="M${ax} ${y0 + r} L${ax - w / 2} ${y0 + r - h} A${r} ${r} 0 0 1 ${ax + w / 2} ${y0 + r - h} Z" fill="${C.blue}" stroke="#fff" stroke-width="2"/>`;
    }
    const W = 10 + (n / 2) * w + w / 2 + 10;
    b += D.text(W / 2, y0 + r + 22, '원주의 절반 = 반지름 × 3.14', { size: 15, color: C.red });
    b += D.text(W + 8, y0 + r / 2, '반지름', { size: 15, color: C.red, anchor: 'start' });
    return [circle, D.svg(W + 70, y0 + r + 40, b)];
  };
  const unrollPic = () => {
    const d = 60, L = 3.14 * d, x0 = 20;
    let s = `<circle cx="${x0 + d / 2}" cy="${40}" r="${d / 2}" fill="#d0ebff" stroke="${C.ink}" stroke-width="3"/>`;
    s += D.line(x0, 40, x0 + d, 40, { color: C.red, sw: 3 }) + D.text(x0 + d / 2, 26, '지름', { size: 14, color: C.red, halo: true });
    s += D.line(x0, 100, x0 + L, 100, { color: C.blue, sw: 6 });
    for (let k = 0; k <= 3; k++) s += D.line(x0 + k * d, 92, x0 + k * d, 108, { sw: 2 });
    for (let k = 0; k < 3; k++) s += D.text(x0 + k * d + d / 2, 122, `지름 ${k + 1}`, { size: 13 });
    s += D.text(x0 + 3 * d + 6, 122, '+조금', { size: 12, anchor: 'start' });
    s += D.text(x0 + L / 2, 145, '원 둘레를 쭉 펴면 지름의 약 3.14배', { size: 15, color: C.blue });
    return D.svg(x0 + L + 50, 160, s);
  };
  const r2 = x => MT.round(x, 3);

  MT.unit('g6-circle', {
    intro: '원을 잘게 잘라 다시 붙이면 직사각형이 돼요! 원주율과 원의 넓이를 알아봐요.',
    learn: [
      {
        title: '원주와 원주율',
        body: `<p>원의 둘레를 <b>원주</b>라고 해요. 원주를 쭉 펴서 지름과 비교해 볼까요? 🧵</p>
          ${unrollPic()}
          <p>어떤 원이든 원주는 지름의 <b>약 3.14배</b>예요. 이 값을 <b>원주율</b>이라고 해요.</p>
          ${big('원주율 = 원주 ÷ 지름 ≈ 3.14')}`,
      },
      {
        title: '원주 구하기',
        body: `${circlePic('지름 10 cm', { diam: true })}
          ${big('원주 = 지름 × 3.14')}
          <p>지름이 10 cm이면 원주는 10 × 3.14 = <b>31.4 cm</b></p>
          ${tip('반지름만 알면? 지름 = 반지름 × 2 로 먼저 바꿔요.')}`,
      },
      {
        title: '원을 잘라서 붙여 보기',
        body: `<p>원을 피자처럼 잘게 잘라서 위아래로 번갈아 붙여 봐요. 🍕</p>
          ${row(...slicePics(12))}
          <p>조각을 더 잘게 자를수록 거의 <b>직사각형</b>이 돼요!</p>
          <p>• 가로 = 원주의 절반 = 지름 × 3.14 ÷ 2 = <b>반지름 × 3.14</b><br>• 세로 = <b>반지름</b></p>`,
      },
      {
        title: '원의 넓이',
        body: `<p>직사각형의 넓이 = 가로 × 세로 이니까</p>
          ${big('원의 넓이 = 반지름 × 반지름 × 3.14')}
          ${circlePic('5 cm')}
          <p>반지름이 5 cm이면 5 × 5 × 3.14 = <b>78.5 cm²</b></p>
          ${tip('지름이 주어지면 꼭 반으로 나눠서 반지름부터 구해요!')}`,
      },
    ],
    problem(lvl) {
      if (lvl <= 1) {
        const r = lvl === 0 ? R(2, 6) : R(5, 12), ans = r2(r * r * 3.14);
        return {
          q: '원의 넓이를 구해 보세요. (원주율: 3.14)', pic: circlePic(`${r} cm`),
          type: 'number', answer: ans, unit: 'cm²',
          hint: '원의 넓이 = 반지름 × 반지름 × 3.14',
          steps: [
            `반지름은 <b>${r} cm</b>예요.`,
            `원의 넓이 = 반지름 × 반지름 × 3.14`,
            `${r} × ${r} × 3.14 = ${r * r} × 3.14 = <b>${fmt(ans)} cm²</b>`,
          ],
        };
      }
      if (lvl === 2) {
        const r = R(2, 10), d = r * 2, ans = r2(r * r * 3.14);
        return {
          q: '원의 넓이를 구해 보세요. (원주율: 3.14)', pic: circlePic(`지름 ${d} cm`, { diam: true }),
          type: 'number', answer: ans, unit: 'cm²',
          hint: '조심! 주어진 것은 지름이에요. 반지름 = 지름 ÷ 2',
          steps: [
            `반지름 = 지름 ÷ 2 = ${d} ÷ 2 = <b>${r} cm</b>`,
            `원의 넓이 = 반지름 × 반지름 × 3.14`,
            `${r} × ${r} × 3.14 = ${r * r} × 3.14 = <b>${fmt(ans)} cm²</b>`,
          ],
        };
      }
      if (lvl === 3) {
        const d = R(3, 15), ans = r2(d * 3.14);
        return {
          q: '원의 <b>둘레(원주)</b>를 구해 보세요. (원주율: 3.14)', pic: circlePic(`지름 ${d} cm`, { diam: true }),
          type: 'number', answer: ans, unit: 'cm',
          hint: '원주 = 지름 × 3.14',
          steps: [
            `원주는 지름의 3.14배예요.`,
            `원주 = 지름 × 3.14`,
            `${d} × 3.14 = <b>${fmt(ans)} cm</b>`,
          ],
        };
      }
      const r = R(2, 10), ans = r2((r * r * 3.14) / 2);
      return {
        q: '반원의 넓이를 구해 보세요. (원주율: 3.14)', pic: circlePic(`${r} cm`, { half: true }),
        type: 'number', answer: ans, unit: 'cm²',
        hint: '반원은 원의 절반이에요. 원의 넓이를 구한 다음 2로 나눠요.',
        steps: [
          `원 전체의 넓이: ${r} × ${r} × 3.14 = ${fmt(r2(r * r * 3.14))} cm²`,
          `반원은 그 절반이에요.`,
          `${fmt(r2(r * r * 3.14))} ÷ 2 = <b>${fmt(ans)} cm²</b>`,
        ],
      };
    },
  });
})();
