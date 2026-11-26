// 4학년 단원
(() => {
  const { R, pick, j, p, f, big, tip, row } = MT, D = MT.D, C = D.C;

  // ===================== 각도 (4-1) =====================
  const oneAngle = (deg, label, color = C.blue) => {
    const V = { x: 60, y: 150 }, L = 150, rad = D.rad(deg);
    const s = D.wedge(V.x, V.y, 0, deg, 38, color, { label, ld: 24 }) +
      D.line(V.x, V.y, V.x + L, V.y, { sw: 3 }) +
      D.line(V.x, V.y, V.x + L * Math.cos(rad), V.y - L * Math.sin(rad), { sw: 3 });
    const minX = Math.min(0, V.x + L * Math.cos(rad) - 10);
    return D.svg(230 - minX, 175, `<g transform="translate(${-minX},0)">${s}</g>`, 230 - minX);
  };
  // 삼각형의 세 각을 일직선에 모은 그림
  const gatherPic = (A, B) => {
    const V = { x: 200, y: 150 }, cols = [C.red, C.blue, C.green];
    let s = D.line(30, V.y, 370, V.y, { sw: 3 });
    s += D.wedge(V.x, V.y, 0, A, 70, cols[0], { label: '가', ld: -36 });
    s += D.wedge(V.x, V.y, A, A + B, 70, cols[1], { label: '나', ld: -36 });
    s += D.wedge(V.x, V.y, A + B, 180, 70, cols[2], { label: '다', ld: -36 });
    s += D.text(V.x, V.y + 22, '일직선 = 180°', { size: 16 });
    return D.svg(400, 185, s);
  };

  MT.unit('g4-angle', {
    intro: '각의 크기를 알아보고, 삼각형과 사각형의 각을 모두 더하면 얼마인지 그림으로 확인해요.',
    learn: [
      {
        title: '각의 크기와 직각',
        body: `<p>두 변이 <b>벌어진 정도</b>를 각의 크기라고 해요. 단위는 <b>도(°)</b>예요.</p>
          ${oneAngle(90, '90°', C.red)}
          <p>네모 반듯한 모서리 각을 <b>직각</b>이라고 하고, 직각은 <b>90°</b>예요. 📐</p>
          ${tip('책상 모서리, 공책 모서리가 직각이에요. 찾아볼까요?')}`,
      },
      {
        title: '예각과 둔각',
        body: `${row(oneAngle(45, '예각', C.green), oneAngle(130, '둔각', C.orange))}
          <p><b>예각</b>: 0°보다 크고 직각(90°)보다 <b>작은</b> 각 — 뾰족해요!</p>
          <p><b>둔각</b>: 직각(90°)보다 <b>크고</b> 180°보다 작은 각 — 넓게 벌어졌어요!</p>
          ${tip('“예”리한 칼은 뾰족, “둔”한 칼은 뭉툭! 이렇게 기억해요.')}`,
      },
      {
        title: '삼각형 세 각의 합은 180°',
        body: `<p>종이 삼각형의 세 꼭짓점을 찢어서 한 점에 모아 볼까요? ✂️</p>
          ${D.polyAngles([50, 70, 60], { labels: ['가', '나', '다'], colors: [C.red, C.blue, C.green] })}
          ${gatherPic(50, 70)}
          <p>세 각이 딱 맞게 <b>일직선</b>이 돼요! 일직선은 180°예요.</p>
          ${big('가 + 나 + 다 = 180°')}
          ${tip('어떤 모양의 삼각형이든 세 각을 더하면 항상 180°예요.')}`,
      },
      {
        title: '사각형 네 각의 합은 360°',
        body: `${D.polyAngles([80, 110, 70, 100], { labels: ['', '', '', ''] })}
          <p>사각형에 대각선을 하나 그으면 <b>삼각형 2개</b>로 나누어져요.</p>
          <p>삼각형 하나의 세 각의 합이 180°이니까</p>
          ${big('180° + 180° = 360°')}
          ${tip('사각형 네 각을 더하면 항상 360°예요.')}`,
      },
      {
        title: '모르는 각 구하기',
        body: `${D.polyAngles([70, 50, 60], { labels: ['70°', '50°', '?'] })}
          <p>세 각의 합은 180°이니까, 아는 두 각을 먼저 더해요.</p>
          ${big('70° + 50° = 120°')}
          <p>180°에서 빼면 모르는 각이 나와요.</p>
          ${big('180° − 120° = 60°')}`,
      },
    ],
    problem(lvl) {
      if (lvl <= 2) {
        let A, B, Cc;
        do { A = 5 * R(6, 18); B = 5 * R(6, 24); Cc = 180 - A - B; } while (Cc < 30);
        const angs = [A, B, Cc], k = R(0, 2);
        const labels = angs.map((a, i) => (i === k ? '?' : `${a}°`));
        const known = angs.filter((_, i) => i !== k), sum = known[0] + known[1];
        return {
          q: '삼각형에서 <b>?</b>로 표시한 각의 크기를 구해 보세요.',
          pic: D.polyAngles(angs, { labels }), type: 'number', answer: angs[k], unit: '°',
          hint: '삼각형의 세 각을 모두 더하면 항상 180°예요.',
          steps: [
            `삼각형 세 각의 합은 <b>180°</b>예요.`,
            `아는 두 각을 더해요: ${known[0]}° + ${known[1]}° = <b>${sum}°</b>`,
            `180° − ${sum}° = <b>${angs[k]}°</b>`,
          ],
        };
      }
      if (lvl === 3) {
        const x = 5 * R(5, 31);
        return {
          q: '일직선 위에 선을 하나 그었어요. <b>?</b>의 각도를 구해 보세요.',
          pic: D.lineAngle(x, [`${x}°`, '?']), type: 'number', answer: 180 - x, unit: '°',
          hint: '일직선이 만드는 각은 180°예요.',
          steps: [
            `일직선은 <b>180°</b>예요.${D.lineAngle(x, [`${x}°`, `${180 - x}°`])}`,
            `두 각을 더하면 180°: ${x}° + ? = 180°`,
            `180° − ${x}° = <b>${180 - x}°</b>`,
          ],
        };
      }
      let a;
      do { a = [5 * R(12, 26), 5 * R(12, 26), 5 * R(12, 26)]; } while (360 - a[0] - a[1] - a[2] < 55 || 360 - a[0] - a[1] - a[2] > 150);
      const angs = [...a, 360 - a[0] - a[1] - a[2]], sum = a[0] + a[1] + a[2];
      return {
        q: '사각형에서 <b>?</b>로 표시한 각의 크기를 구해 보세요.',
        pic: D.polyAngles(angs, { labels: [`${a[0]}°`, `${a[1]}°`, `${a[2]}°`, '?'] }), type: 'number', answer: angs[3], unit: '°',
        hint: '사각형의 네 각을 모두 더하면 360°예요. (삼각형 2개!)',
        steps: [
          `사각형 네 각의 합은 <b>360°</b>예요.`,
          `아는 세 각을 더해요: ${a[0]}° + ${a[1]}° + ${a[2]}° = <b>${sum}°</b>`,
          `360° − ${sum}° = <b>${angs[3]}°</b>`,
        ],
      };
    },
  });

  // ===================== 분수의 덧셈과 뺄셈 (4-2) =====================
  const c1 = C.orange, c2 = C.blue;

  MT.unit('g4-fracadd', {
    intro: '분모가 같은 분수끼리 더하고 빼는 방법을 막대 그림으로 알아봐요.',
    learn: [
      {
        title: `${f(3, 5)}은 ${f(1, 5)}이 몇 개?`,
        body: `${D.fracBar(5, D.fill(5, 3, c1), { w: 400, caption: '5분의 1이 3개' })}
          <p>막대를 똑같이 5칸으로 나눈 것 중 한 칸이 ${f(1, 5)}이에요.</p>
          ${big(`${f(3, 5)} = ${f(1, 5)}이 3개`)}
          ${tip('분자는 “한 칸짜리가 몇 개인지”를 알려 줘요.')}`,
      },
      {
        title: '분모가 같은 분수의 덧셈',
        body: `<p>${f(2, 5)} + ${f(1, 5)}을 막대로 알아봐요.</p>
          ${D.fracBar(5, [c1, c1, c2, null, null], { w: 400, caption: '주황 2칸 + 파랑 1칸 = 3칸' })}
          <p>${f(1, 5)}이 (2 + 1)개 = 3개 → ${f(3, 5)}</p>
          ${big(`${f(2, 5)} + ${f(1, 5)} = ${f('2 + 1', 5)} = ${f(3, 5)}`)}
          ${tip('분모는 그대로! <b>분자끼리만</b> 더해요.')}`,
      },
      {
        title: '분모끼리 더하면 안 돼요!',
        body: `<p>${f(2, 5)} + ${f(1, 5)} = ${f(3, 10)} 일까요? 🤔</p>
          ${D.fracBar(5, [c1, c1, c2, null, null], { w: 400, h: 40, caption: `진짜 답: 5분의 3` })}
          ${D.fracBar(10, D.fill(10, 3, C.red), { w: 400, h: 40, caption: `10분의 3` })}
          <p>${f(3, 10)}은 진짜 답보다 훨씬 작아요. 더했는데 오히려 작아지면 이상하죠?</p>
          ${tip('칸의 크기(분모)는 그대로이고, 칸의 수(분자)만 늘어나요.')}`,
      },
      {
        title: '분모가 같은 분수의 뺄셈',
        body: `<p>${f(4, 6)} − ${f(1, 6)}을 알아봐요.</p>
          ${D.fracBar(6, D.fill(6, 4, c1), { w: 400, cross: [3], caption: '4칸 중 1칸을 지워요 → 3칸' })}
          ${big(`${f(4, 6)} − ${f(1, 6)} = ${f('4 − 1', 6)} = ${f(3, 6)}`)}
          ${tip('뺄셈도 분모는 그대로, <b>분자끼리만</b> 빼요.')}`,
      },
      {
        title: '1은 분수로 어떻게 쓸까요?',
        body: `${D.fracBar(4, D.fill(4, 4, c1), { w: 400, caption: '4칸을 모두 칠하면 막대 1개 전체' })}
          ${big(`1 = ${f(4, 4)} = ${f(5, 5)} = ${f(6, 6)}`)}
          <p>그래서 <b>1 − ${f(1, 4)}</b>은 ${f(4, 4)} − ${f(1, 4)} = ${f(3, 4)}이에요.</p>
          ${D.fracBar(4, D.fill(4, 4, c1), { w: 400, cross: [3] })}
          ${tip('분자와 분모가 같으면 1이에요!')}`,
      },
    ],
    problem(lvl) {
      let n, a, b, add, q, unit = '';
      if (lvl <= 1) { add = true; n = R(4, 9); a = R(1, n - 2); b = R(1, (lvl === 0 ? n - 1 : n) - a); }
      else if (lvl <= 3) { add = false; n = R(4, 10); a = lvl === 3 ? n : R(3, n - 1); b = R(1, a - 1); }
      else { add = Math.random() < 0.5; n = R(5, 9); a = R(2, n - 1); b = add ? R(1, n - a) : R(1, a - 1); }
      const ans = add ? a + b : a - b;
      const A = lvl === 3 ? '1' : f(a, n);
      q = `${A} ${add ? '+' : '−'} ${f(b, n)} = □`;
      if (lvl === 4) {
        unit = add ? 'L' : 'm';
        q = add ? `주스를 오전에 ${f(a, n)} L, 오후에 ${f(b, n)} L 마셨어요.<br>모두 몇 L를 마셨을까요?`
          : `끈 ${f(a, n)} m 중에서 ${f(b, n)} m를 사용했어요.<br>남은 끈은 몇 m일까요?`;
      }
      const pic = add ? D.fracBar(n, Array.from({ length: n }, (_, i) => (i < a ? c1 : i < a + b ? c2 : null)), { w: 420 })
        : D.fracBar(n, D.fill(n, a, c1), { w: 420 });
      const steps = [];
      if (lvl === 3) steps.push(`1을 분모가 ${n}인 분수로 바꿔요: 1 = ${f(n, n)}`);
      if (add) {
        steps.push(`${f(a, n)}은 ${f(1, n)}이 ${a}개, ${f(b, n)}은 ${f(1, n)}이 ${b}개예요.`.replace(`${f(a, n)}은`, MT.fj(a, n, '은/는')).replace(`${f(b, n)}은`, MT.fj(b, n, '은/는')));
        steps.push(`분모는 그대로 두고 분자끼리 더해요: ${f(`${a} + ${b}`, n)} = ${f(ans, n)}`);
      } else {
        steps.push(`색칠한 ${a}칸 중에서 ${b}칸을 지워요.${D.fracBar(n, D.fill(n, a, c1), { w: 420, cross: Array.from({ length: b }, (_, k) => a - 1 - k) })}`);
        steps.push(`분모는 그대로 두고 분자끼리 빼요: ${f(`${a} − ${b}`, n)} = ${f(ans, n)}`);
      }
      steps.push(`답: <b>${f(ans, n)}</b>${ans === n ? ' (= 1)' : ''}${unit ? ' ' + unit : ''}`);
      return {
        q, pic, type: 'fraction', answer: [ans, n], unit,
        hint: `분모 ${j(n, '은/는')} 그대로! 분자끼리만 ${add ? '더해요' : '빼요'}.${lvl === 3 ? ` 1 = ${f(n, n)} 임을 이용해 봐요.` : ''}`,
        steps,
      };
    },
  });
})();
