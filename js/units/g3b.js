// 3학년 나머지 단원
(() => {
  const { R, pick, j, p, f, big, tip, row, choice, distinct, fmt } = MT, D = MT.D, C = D.C;
  const dig = (n, k) => Math.floor(n / 10 ** k) % 10;

  // ===================== 덧셈과 뺄셈 (3-1) =====================
  MT.unit('g3-addsub3', {
    intro: '세 자리 수의 덧셈과 뺄셈을 세로셈으로 차근차근 해요.',
    learn: [
      { title: '세 자리 수의 덧셈', body: `<p><b>일의 자리부터</b> 같은 자리끼리 더해요.</p>${MT.vertical(324, 152, '+', 476)}
        ${big('324 + 152 = 476')}` },
      { title: '받아올림이 있는 덧셈', body: `${MT.vertical(368, 275, '+', 643, MT.addCols(368, 275).top)}
        <p>일의 자리: 8 + 5 = 13 → 3을 쓰고 <span class="hl">1</span>을 십의 자리로 받아올려요.</p>
        <p>십의 자리: 6 + 7 + <span class="hl">1</span> = 14 → 4를 쓰고 1을 백의 자리로 받아올려요.</p>
        <p>백의 자리: 3 + 2 + <span class="hl">1</span> = 6</p>
        ${tip('같은 자리 수의 합이 10이거나 10보다 크면 바로 윗자리로 1을 받아올려요.')}` },
      { title: '받아내림이 있는 뺄셈', body: `${MT.vertical(523, 178, '−', 345, MT.subCols(523, 178).top)}
        <p>일의 자리: 3에서 8을 뺄 수 없어서 십의 자리에서 10을 받아내려요 → 13 − 8 = 5</p>
        <p>십의 자리: 1이 남았는데 7을 뺄 수 없어요 → 백의 자리에서 받아내려 11 − 7 = 4</p>
        <p>백의 자리: 4 − 1 = 3</p>
        ${tip('빨간 숫자는 받아내린 다음 바뀐 수예요.')}` },
      { title: '어림해서 확인하기', body: `<p>368 + 275는 약 <b>400 + 300 = 700</b>쯤이에요.</p><p>답 643이 700 근처라서 알맞아 보여요! 👍</p>
        ${tip('계산하기 전에 어림해 보면 큰 실수를 막을 수 있어요.')}` },
    ],
    problem(lvl) {
      let a, b, add = lvl <= 1 || (lvl === 4 && Math.random() < 0.5);
      do {
        a = R(150, 899); b = R(110, add ? 999 - a : a - 10);
        const nC = add ? MT.addCols(a, b).lines.filter(l => l.includes('받아올려')).length + (a + b >= 1000 ? 1 : 0)
          : MT.subCols(a, b).lines.filter(l => l.includes('받아내려요')).length;
        const want = lvl === 0 || lvl === 2 ? 1 : 2;
        if (b >= 100 && (add ? a + b < 1000 : a > b) && nC >= want && (lvl === 4 || nC <= want + (want === 2 ? 1 : 0))) break;
      } while (true);
      const ans = add ? a + b : a - b, cols = add ? MT.addCols(a, b) : MT.subCols(a, b);
      let q = `${a} ${add ? '+' : '−'} ${b} = □`, unit = '';
      if (lvl === 4) { unit = add ? '명' : '쪽'; q = add ? `놀이공원에 오전에 ${a}명, 오후에 ${b}명이 입장했어요.<br>모두 몇 명이 입장했을까요?` : `${a}쪽짜리 책을 ${b}쪽까지 읽었어요.<br>남은 쪽수는 몇 쪽일까요?`; }
      return { q, pic: MT.vertical(a, b, add ? '+' : '−', '?'), type: 'number', answer: ans, unit,
        hint: add ? '일의 자리부터 더하고, 10이 넘으면 윗자리로 1을 받아올려요.' : '일의 자리부터 빼고, 뺄 수 없으면 윗자리에서 10을 받아내려요.',
        steps: [...cols.lines, `${MT.vertical(a, b, add ? '+' : '−', ans, cols.top)}답: <b>${ans}</b>`] };
    },
  });

  // ===================== 평면도형 (3-1) =====================
  const lineKind = k => {
    const A = [60, 50], B = [260, 50];
    let s = '';
    if (k === 0) s += D.line(A[0], A[1], B[0], B[1], { sw: 3 });
    if (k === 1) s += D.arrow(A[0], A[1], B[0] + 40, B[1], { sw: 3 });
    if (k === 2) s += D.arrow(B[0], B[1], A[0] - 40, A[1], { sw: 3 }) + D.arrow(A[0], A[1], B[0] + 40, B[1], { sw: 3 });
    s += `<circle cx="${A[0]}" cy="50" r="6" fill="${C.red}"/><circle cx="${B[0]}" cy="50" r="6" fill="${C.red}"/>` + D.text(A[0], 76, 'ㄱ', { size: 16 }) + D.text(B[0], 76, 'ㄴ', { size: 16 });
    return D.svg(330, 90, s);
  };
  const NAMES = ['선분', '반직선', '직선'];
  const rightTri = () => { const a = R(2, 4), b = R(2, 4); return D.shape([[0, 0], [0, b], [a, b]], { w: 150, h: 130, m: 24, extra: Q => D.rect(Q[1][0], Q[1][1] - 12, 12, 12, { sw: 2, stroke: C.red }) }); };
  const OTHER = [[[1.5, 0], [0, 2.4], [3, 2.4]], [[3.8, 0], [0, 2.4], [2.4, 2.4]], [[0.8, 0], [0, 2.4], [3.4, 2.4]]];
  const otherTri = k => D.shape(OTHER[k - 1], { w: 150, h: 130, m: 24 });
  MT.unit('g3-plane', {
    intro: '선분, 반직선, 직선과 각, 직각을 알고 직각삼각형·직사각형·정사각형을 찾아요.',
    learn: [
      { title: '선분, 반직선, 직선', body: `${lineKind(0)}<p><b>선분 ㄱㄴ</b>: 두 점을 곧게 이은 선 (양쪽 끝이 있어요)</p>
        ${lineKind(1)}<p><b>반직선 ㄱㄴ</b>: 한 점에서 시작해 한쪽으로 끝없이 늘인 선</p>
        ${lineKind(2)}<p><b>직선 ㄱㄴ</b>: 양쪽으로 끝없이 늘인 선</p>` },
      { title: '각', body: `${D.svg(260, 170, D.wedge(60, 140, 0, 50, 40, C.blue, {}) + D.line(60, 140, 240, 140, { sw: 3 }) + D.line(60, 140, 60 + 170 * Math.cos(D.rad(50)), 140 - 170 * Math.sin(D.rad(50)), { sw: 3 }) + D.text(48, 152, '꼭짓점', { size: 14, anchor: 'end' }) + D.text(170, 156, '변', { size: 14 }) + D.text(130, 70, '변', { size: 14 }))}
        <p>한 점에서 그은 반직선 두 개로 이루어진 도형을 <b>각</b>이라고 해요.</p>` },
      { title: '직각', body: `${D.svg(220, 170, D.wedge(50, 140, 0, 90, 40, C.red) + D.line(50, 140, 200, 140, { sw: 3 }) + D.line(50, 140, 50, 10, { sw: 3 }))}
        <p>종이를 반듯하게 두 번 접었을 때 생기는 각을 <b>직각</b>이라고 해요. 📄 직각은 ┗ 표시로 나타내요.</p>` },
      { title: '직각삼각형', body: `${rightTri()}<p>한 각이 <b>직각</b>인 삼각형을 <b>직각삼각형</b>이라고 해요.</p>` },
      { title: '직사각형과 정사각형', body: `${row(D.shape([[0, 0], [4, 0], [4, 2.4], [0, 2.4]], { w: 200, h: 140 }), D.shape([[0, 0], [3, 0], [3, 3], [0, 3]], { w: 160, h: 160 }))}
        <p><b>직사각형</b>: 네 각이 모두 직각인 사각형</p><p><b>정사각형</b>: 네 각이 모두 직각이고 <b>네 변의 길이가 모두 같은</b> 사각형</p>
        ${tip('정사각형은 직사각형이라고 할 수 있어요. 하지만 직사각형이 모두 정사각형은 아니에요!')}` },
    ],
    problem(lvl) {
      if (lvl === 0) { const k = R(0, 2); return { q: '그림과 같은 도형의 이름은?', pic: lineKind(k), ...choice(NAMES[k], NAMES),
        hint: '끝이 있는지, 화살표처럼 끝없이 늘어나는지 양쪽을 봐요.', steps: ['양쪽 끝 모양을 살펴봐요.', `${['양쪽 끝이 모두 있어요', '한쪽만 끝없이 늘어나요', '양쪽 모두 끝없이 늘어나요'][k]} → <b>${NAMES[k]}</b>`] }; }
      if (lvl === 1) {
        const n = R(3, 6);
        return { q: '이 도형에서 찾을 수 있는 각은 모두 몇 개일까요?', pic: D.shape(D.regPts(n, 1), { w: 200, h: 180 }), type: 'number', answer: n, unit: '개',
          hint: '꼭짓점마다 각이 하나씩 있어요.', steps: [`꼭짓점이 ${n}개예요.${D.shape(D.regPts(n, 1), { w: 200, h: 180, dots: true })}`, `각도 <b>${n}개</b>`] };
      }
      if (lvl === 2) {
        const opts = MT.shuffle([0, 1, 2, 3]), ansK = opts.indexOf(0);
        return { q: '<b>직각삼각형</b>을 골라 보세요.', type: 'choice', choices: opts.map(k => (k === 0 ? rightTri() : otherTri(k))), answer: ansK,
          hint: '삼각자의 직각 모서리를 대어 봐요. 직각(┗)이 있는 삼각형을 찾아요.', steps: ['한 각이 직각인 삼각형이 직각삼각형이에요.', `${rightTri()} 빨간 표시가 직각이에요.`] };
      }
      if (lvl === 3) {
        const a = R(3, 12), b = R(2, a - 1);
        return { q: `가로 ${a} cm, 세로 ${b} cm인 직사각형의 네 변의 길이의 합은 몇 cm일까요?`, pic: D.shape([[0, 0], [a, 0], [a, b], [0, b]], { w: 260, h: 170, side: [`${a} cm`, `${b} cm`, `${a} cm`, `${b} cm`] }),
          type: 'number', answer: 2 * (a + b), unit: 'cm', hint: '직사각형은 마주 보는 변의 길이가 같아요.',
          steps: [`네 변: ${a}, ${b}, ${a}, ${b}`, `${a} + ${b} + ${a} + ${b} = <b>${2 * (a + b)} cm</b>`] };
      }
      const s = R(3, 15);
      return { q: `네 변의 길이의 합이 ${s * 4} cm인 정사각형이 있어요. 한 변은 몇 cm일까요?`, type: 'number', answer: s, unit: 'cm',
        hint: '정사각형은 네 변의 길이가 모두 같아요.', steps: [`네 변이 모두 같으니까 4로 나눠요.`, `${s * 4} ÷ 4 = <b>${s} cm</b>`] };
    },
  });

  // ===================== 곱셈 (3-1): 두 자리 × 한 자리 =====================
  MT.unit('g3-mul1', {
    intro: '두 자리 수에 한 자리 수를 곱하는 방법을 수 모형과 세로셈으로 알아봐요.',
    learn: [
      { title: '(몇십) × (몇)', body: `${D.blocksPic([{ n: 20, color: C.blue }, { n: 20, color: C.blue }, { n: 20, color: C.blue }])}
        <p>20을 3번 → 2 × 3 = 6에 0을 붙여요.</p>${big('20 × 3 = 60')}` },
      { title: '올림이 없는 곱셈', body: `${D.blocksPic([{ n: 23, color: C.orange }, { n: 23, color: C.orange }, { n: 23, color: C.orange }])}
        <p>일 모형: 3 × 3 = 9, 십 모형: 2 × 3 = 6 → 60</p>${big('23 × 3 = 69')}` },
      { title: '올림이 있는 곱셈', body: `${MT.vertical(26, 4, '×', 104, MT.mulCols(26, 4).top)}
        <p>일의 자리: 6 × 4 = 24 → 4를 쓰고 <span class="hl">2</span>를 올려요.</p><p>십의 자리: 2 × 4 + <span class="hl">2</span> = 10</p>${big('26 × 4 = 104')}` },
      { title: '나누어 곱하기', body: `<p>26 × 4는 <b>20 × 4</b>와 <b>6 × 4</b>를 더한 것과 같아요.</p>${big('80 + 24 = 104')}
        ${tip('어려운 곱셈은 십의 자리와 일의 자리로 나누어 생각해 봐요.')}` },
    ],
    problem(lvl) {
      let a, m;
      if (lvl === 0) { a = R(1, 9) * 10; m = R(2, 9); }
      else if (lvl === 1) { do { a = R(11, 44); m = R(2, 4); } while (dig(a, 0) * m >= 10 || dig(a, 1) * m >= 10); }
      else if (lvl === 2) { do { a = R(12, 49); m = R(2, 5); } while (dig(a, 0) * m < 10 || a * m >= 100); }
      else { do { a = R(23, 99); m = R(3, 9); } while (a * m < 100 || dig(a, 0) * m < 10); }
      const ans = a * m, cols = MT.mulCols(a, m);
      let q = `${a} × ${m} = □`, unit = '';
      if (lvl === 4) { q = `한 상자에 귤이 ${a}개씩 들어 있어요. ${m}상자에는 귤이 모두 몇 개일까요?`; unit = '개'; }
      return { q, pic: lvl <= 1 ? D.blocksPic(Array(m).fill({ n: a, color: C.orange })) : MT.vertical(a, m, '×', '?'), type: 'number', answer: ans, unit,
        hint: `일의 자리부터 곱해요: ${dig(a, 0)} × ${m}`, steps: [...cols.lines, `${MT.vertical(a, m, '×', ans, cols.top)}답: <b>${ans}</b>`] };
    },
  });

  // ===================== 길이와 시간 (3-1) =====================
  MT.unit('g3-lentime', {
    intro: 'mm와 km, 초를 알고 시간을 더하고 빼요.',
    learn: [
      { title: '1 mm', body: `${D.ruler(3, 1.4, { mm: true, color: C.green })}<p>1 cm를 똑같이 10칸으로 나눈 작은 눈금 한 칸이 <b>1 mm</b>(밀리미터)예요.</p>
        ${big('1 cm = 10 mm')}<p>초록 막대: 1 cm 4 mm = <b>14 mm</b></p>` },
      { title: '1 km', body: `<p>1000 m를 <b>1 km</b>(킬로미터)라고 해요. 걸어서 약 15분 걸리는 거리예요. 🚶</p>${big('1 km = 1000 m')}${big('2 km 300 m = 2300 m')}` },
      { title: '1초', body: `<p>초바늘이 작은 눈금 한 칸을 가는 시간이 <b>1초</b>예요. 한 바퀴 돌면 60초!</p>${big('1분 = 60초')}${big('2분 15초 = 135초')}` },
      { title: '시간의 덧셈', body: `<p><b>시는 시끼리, 분은 분끼리</b> 더해요. 60분이 넘으면 1시간으로 받아올려요.</p>
        ${big('2시 40분 + 30분 = 2시 70분 = 3시 10분')}` },
      { title: '시간의 뺄셈', body: `<p>분끼리 뺄 수 없으면 1시간을 60분으로 받아내려요.</p>${big('4시 10분 − 1시간 30분')}
        ${big('= 3시 70분 − 1시간 30분 = 2시 40분')}` },
    ],
    problem(lvl) {
      if (lvl === 0) {
        const cm = R(2, 9), mm = R(1, 9), len = cm + mm / 10;
        return { q: '막대의 길이는 몇 mm일까요?', pic: D.ruler(11, len, { mm: true }), type: 'number', answer: cm * 10 + mm, unit: 'mm',
          hint: '1 cm = 10 mm예요. 큰 눈금(cm)을 먼저 세고, 작은 눈금(mm)을 더 세요.', steps: [`${cm} cm ${mm} mm`, `${cm} cm = ${cm * 10} mm`, `${cm * 10} + ${mm} = <b>${cm * 10 + mm} mm</b>`] };
      }
      if (lvl === 1) {
        if (Math.random() < 0.5) { const k = R(1, 9), m = R(1, 999); return { q: `${k} km ${m} m는 몇 m일까요?`, type: 'number', answer: k * 1000 + m, unit: 'm',
          hint: '1 km = 1000 m', steps: [`${k} km = ${k * 1000} m`, `${k * 1000} + ${m} = <b>${fmt(k * 1000 + m)} m</b>`] }; }
        const n = R(1001, 9999);
        return { q: `${n} m는 몇 km 몇 m일까요?`, type: 'multi', fields: ['km', 'm'], answer: [Math.floor(n / 1000), n % 1000],
          hint: '1000 m씩 묶으면 1 km예요.', steps: [`${n} = ${Math.floor(n / 1000) * 1000} + ${n % 1000}`, `<b>${Math.floor(n / 1000)} km ${n % 1000} m</b>`] };
      }
      if (lvl === 2) { const mi = R(1, 5), s = R(1, 59); return { q: `${mi}분 ${s}초는 몇 초일까요?`, type: 'number', answer: mi * 60 + s, unit: '초',
        hint: '1분 = 60초', steps: [`${mi}분 = ${mi * 60}초`, `${mi * 60} + ${s} = <b>${mi * 60 + s}초</b>`] }; }
      if (lvl === 3) {
        const h = R(1, 9), m = R(20, 55), ah = R(0, 2), am = R(60 - m, 55);
        const t = (h + ah) * 60 + m + am;
        return { q: `${h}시 ${m}분에서 ${ah ? ah + '시간 ' : ''}${am}분이 지나면 몇 시 몇 분일까요?`, type: 'multi', fields: ['시', '분'], answer: [Math.floor(t / 60), t % 60],
          hint: '분끼리 더해서 60분이 넘으면 1시간으로 받아올려요.', steps: [`분끼리: ${m} + ${am} = ${m + am}분 → 60분은 1시간이므로 1시간 ${m + am - 60}분`, `시끼리: ${h} + ${ah} + 1 = ${h + ah + 1}시`, `<b>${Math.floor(t / 60)}시 ${t % 60}분</b>`] };
      }
      const h1 = R(1, 5), m1 = R(0, 40), h2 = R(h1 + 1, h1 + 3), m2 = R(0, 59);
      const t = h2 * 60 + m2 - (h1 * 60 + m1);
      return { q: `영화가 오후 ${h1}시 ${m1}분에 시작해서 오후 ${h2}시 ${m2}분에 끝났어요.<br>영화 상영 시간은 몇 시간 몇 분일까요?`, type: 'multi', fields: ['시간', '분'], answer: [Math.floor(t / 60), t % 60],
        hint: '끝난 시각에서 시작한 시각을 빼요. 분끼리 뺄 수 없으면 1시간을 60분으로 바꿔요.',
        steps: [m2 < m1 ? `${m2}분에서 ${m1}분을 뺄 수 없어서 ${h2}시 ${m2}분 = ${h2 - 1}시 ${m2 + 60}분으로 바꿔요.` : `분끼리: ${m2} − ${m1} = ${m2 - m1}`, `시간: ${Math.floor(t / 60)}시간, 분: ${t % 60}분`, `<b>${Math.floor(t / 60)}시간 ${t % 60}분</b>`] };
    },
  });

  // ===================== 곱셈 (3-2) =====================
  const areaModel = (a, b) => {
    const at = Math.floor(a / 10) * 10, ao = a % 10, bt = Math.floor(b / 10) * 10, bo = b % 10;
    const sc = Math.min(4, 360 / a, 220 / b), W = a * sc, H = b * sc, x0 = 40, y0 = 30;
    let s = '';
    const box = (x, y, w, h, col, lb) => { if (w <= 0 || h <= 0) return; s += D.rect(x0 + x, y0 + y, w, h, { fill: col, sw: 2 }); s += D.text(x0 + x + w / 2, y0 + y + h / 2, lb, { size: 14, halo: true }); };
    box(0, 0, at * sc, bt * sc, '#a5d8ff', `${at}×${bt}=${at * bt}`);
    box(at * sc, 0, ao * sc, bt * sc, '#ffd8a8', ao ? `${ao * bt}` : '');
    box(0, bt * sc, at * sc, bo * sc, '#b2f2bb', bo ? `${at * bo}` : '');
    box(at * sc, bt * sc, ao * sc, bo * sc, '#fcc2d7', ao && bo ? `${ao * bo}` : '');
    s += D.text(x0 + (at * sc) / 2, 16, at, { size: 14 }) + (ao ? D.text(x0 + at * sc + (ao * sc) / 2, 16, ao, { size: 14 }) : '');
    s += D.text(24, y0 + (bt * sc) / 2, bt, { size: 14 }) + (bo ? D.text(24, y0 + bt * sc + (bo * sc) / 2, bo, { size: 14 }) : '');
    return D.svg(x0 + W + 10, y0 + H + 10, s);
  };
  MT.unit('g3-mul2', {
    intro: '세 자리 수 × 한 자리 수, 두 자리 수 × 두 자리 수를 넓이 그림으로 이해해요.',
    learn: [
      { title: '세 자리 수 × 한 자리 수', body: `${MT.vertical(312, 3, '×', 936)}<p>일 → 십 → 백의 자리 순서로 곱해요. 2×3=6, 1×3=3, 3×3=9</p>${big('312 × 3 = 936')}` },
      { title: '(몇십) × (몇십)', body: `<p>30 × 40은 3 × 4 = 12에 0을 <b>2개</b> 붙여요.</p>${big('30 × 40 = 1200')}` },
      { title: '두 자리 × 두 자리: 넓이 그림', body: `${areaModel(23, 14)}<p>23 × 14를 네 조각으로 나누어 곱하고 더해요.</p>
        ${big('200 + 30 + 80 + 12 = 322')}` },
      { title: '세로셈으로 하기', body: `<p>23 × 14 = 23 × <b>4</b> + 23 × <b>10</b></p>${big('92 + 230 = 322')}
        ${tip('곱하는 수를 일의 자리와 십의 자리로 나누어 곱한 다음 더해요.')}` },
    ],
    problem(lvl) {
      let a, b;
      if (lvl === 0) { a = R(101, 329); b = R(2, 3); }
      else if (lvl === 1) { a = R(2, 9) * 10; b = R(2, 9) * 10; }
      else if (lvl === 2) { a = R(12, 49); b = R(2, 9) * 10; }
      else { a = R(12, 49); b = R(11, 29); }
      const ans = a * b;
      let q = `${a} × ${b} = □`, unit = '';
      if (lvl === 4) { q = `한 봉지에 사탕이 ${a}개씩 들어 있어요. ${b}봉지에 들어 있는 사탕은 모두 몇 개일까요?`; unit = '개'; }
      const steps = lvl === 0 ? [...MT.mulCols(a, b).lines, `${MT.vertical(a, b, '×', ans, MT.mulCols(a, b).top)}답: <b>${ans}</b>`]
        : lvl === 1 ? [`${a / 10} × ${b / 10} = ${(a * b) / 100}`, `0을 2개 붙여요 → <b>${ans}</b>`]
          : [`${areaModel(a, b)}`, `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - (b % 10)} = ${a * (b - (b % 10))}`, `${a * (b % 10)} + ${a * (b - (b % 10))} = <b>${ans}</b>`];
      return { q, type: 'number', answer: ans, unit, hint: lvl === 1 ? '0을 뺀 수끼리 곱하고, 0의 개수만큼 0을 붙여요.' : '곱하는 수를 십의 자리와 일의 자리로 나누어 곱한 다음 더해요.', steps };
    },
  });

  // ===================== 나눗셈 (3-2): 나머지 =====================
  MT.unit('g3-divrem', {
    intro: '나누어떨어지지 않는 나눗셈에서 몫과 나머지를 구해요.',
    learn: [
      { title: '(몇십) ÷ (몇)', body: `<p>60 ÷ 3은 6 ÷ 3 = 2에 0을 붙여요.</p>${big('60 ÷ 3 = 20')}` },
      { title: '나머지가 있는 나눗셈', body: `<p>쿠키 <b>13개</b>를 <b>4개씩</b> 묶어요.</p>${D.groups(3, 4, '🍪')}${D.items(1, '🍪')}
        <p>4개씩 3묶음, 그리고 <b>1개가 남아요</b>.</p>${big('13 ÷ 4 = 3 … 1')}<p>3은 <b>몫</b>, 1은 <b>나머지</b>예요.</p>` },
      { title: '맞게 계산했는지 확인하기', body: `${big('4 × 3 + 1 = 13 ✔')}<p>(나누는 수) × (몫) + (나머지) = (나누어지는 수)</p>
        ${tip('나머지는 항상 나누는 수보다 작아야 해요! 나머지가 더 크면 한 묶음을 더 만들 수 있어요.')}` },
      { title: '두 자리 수 ÷ 한 자리 수', body: `<p>75 ÷ 3: <b>십의 자리부터</b> 나눠요.</p><p>70 ÷ 3 → 20씩 나누고 15가 남아요. 15 ÷ 3 = 5</p>${big('75 ÷ 3 = 25')}` },
    ],
    problem(lvl) {
      if (lvl === 0) { const b = R(2, 4), qq = R(1, Math.floor(9 / b)) * 10; return { q: `${b * qq} ÷ ${b} = □`, type: 'number', answer: qq,
        hint: '0을 떼고 나눈 다음 0을 붙여요.', steps: [`${(b * qq) / 10} ÷ ${b} = ${qq / 10}`, `0을 붙여요 → <b>${qq}</b>`] }; }
      if (lvl === 2) { const b = R(2, 6), qq = R(12, Math.floor(99 / b)); return { q: `${b * qq} ÷ ${b} = □`, type: 'number', answer: qq,
        hint: '십의 자리부터 나누어요.', steps: [`${b} × ${qq} = ${b * qq}인지 확인해요.`, `${b * qq} ÷ ${b} = <b>${qq}</b>`] }; }
      const b = lvl === 1 ? R(3, 5) : R(3, 9), qq = lvl === 1 ? R(2, 4) : R(3, 12), r = R(1, b - 1), n = b * qq + r;
      const steps = [`${b}단에서 ${n}보다 크지 않은 가장 큰 수: ${b} × ${qq} = ${b * qq}`, `남는 수: ${n} − ${b * qq} = ${r}`, `${n} ÷ ${b} = <b>${qq} … ${r}</b> &nbsp; 확인: ${b} × ${qq} + ${r} = ${n}`];
      if (lvl === 1) steps.unshift(`${b}개씩 묶어 봐요.${D.groups(qq, b, '🍬', { size: 22 })}${D.items(r, '🍬', { size: 22 })}`);
      const q = lvl === 4 ? `사탕 ${n}개를 한 봉지에 ${b}개씩 담으려고 해요.<br>몇 봉지가 되고, 몇 개가 남을까요?` : `${n} ÷ ${b}의 몫과 나머지를 구해 보세요.`;
      return { q, pic: lvl === 1 ? D.items(n, '🍬', { size: 24 }) : '', type: 'multi', fields: lvl === 4 ? ['봉지', '개 남음'] : ['(몫)', '(나머지)'], answer: [qq, r],
        hint: `${b}단을 외워서 ${n}에 가장 가까운(넘지 않는) 수를 찾아요. 나머지는 ${b}보다 작아야 해요.`, steps };
    },
  });

  // ===================== 원 (3-2) =====================
  const circleR = (r, lab, o = {}) => {
    const R0 = 80, c = 100;
    let s = `<circle cx="${c}" cy="${c}" r="${R0}" fill="#fff4e6" stroke="${C.ink}" stroke-width="3"/><circle cx="${c}" cy="${c}" r="4" fill="${C.ink}"/>`;
    if (o.diam) s += D.line(c - R0, c, c + R0, c, { color: C.blue, sw: 3 }) + D.text(c, c - 14, lab, { size: 15, color: C.blue, halo: true });
    else s += D.line(c, c, c + R0 * Math.cos(-0.6), c + R0 * Math.sin(-0.6), { color: C.red, sw: 3 }) + D.text(c + 44, c - 2, lab, { size: 15, color: C.red, halo: true });
    return D.svg(200, 200, s, 180);
  };
  const circleRow = (k, lab) => {
    const r = 30;
    let s = D.rect(10, 10, k * 2 * r, 2 * r, { sw: 2.5 });
    for (let i = 0; i < k; i++) s += `<circle cx="${10 + r + i * 2 * r}" cy="${10 + r}" r="${r}" fill="#fff4e6" stroke="${C.orange}" stroke-width="2.5"/>`;
    s += D.line(10 + r, 10 + r, 10 + 2 * r, 10 + r, { color: C.red, sw: 2.5 }) + D.text(10 + 1.5 * r, 10 + r - 10, lab, { size: 13, color: C.red, halo: true });
    return D.svg(k * 2 * r + 20, 2 * r + 20, s);
  };
  MT.unit('g3-circle', {
    intro: '원의 중심, 반지름, 지름의 관계를 알아봐요.',
    learn: [
      { title: '원의 중심과 반지름', body: `${circleR(0, '반지름')}<p>원 한가운데 점을 <b>원의 중심</b>이라고 해요. 중심에서 원 위의 한 점까지 이은 선분이 <b>반지름</b>이에요.</p>
        ${tip('한 원에서 반지름은 모두 길이가 같아요. 그래서 원이 동그래요!')}` },
      { title: '지름', body: `${circleR(0, '지름', { diam: true })}<p>원 위의 두 점을 이은 선분 중 <b>원의 중심을 지나는</b> 선분이 <b>지름</b>이에요.</p>
        ${big('지름 = 반지름 × 2')}${tip('지름은 원 안에 그을 수 있는 가장 긴 선분이에요.')}` },
      { title: '컴퍼스로 원 그리기', body: `<p>① 컴퍼스를 반지름만큼 벌려요. ② 침을 중심에 꽂아요. ③ 한 바퀴 돌려요. ✏️</p>
        ${circleRow(3, '반지름')}<p>반지름이 같은 원을 이어 그리면 직사각형의 가로는 <b>지름 × 원의 개수</b>예요.</p>` },
    ],
    problem(lvl) {
      const r = R(2, 12);
      if (lvl === 0) return { q: '원의 지름은 몇 cm일까요?', pic: circleR(r, `${r} cm`), type: 'number', answer: 2 * r, unit: 'cm',
        hint: '지름 = 반지름 × 2', steps: [`반지름: ${r} cm`, `${r} × 2 = <b>${2 * r} cm</b>`] };
      if (lvl === 1) return { q: '원의 반지름은 몇 cm일까요?', pic: circleR(r, `${2 * r} cm`, { diam: true }), type: 'number', answer: r, unit: 'cm',
        hint: '반지름 = 지름 ÷ 2', steps: [`지름: ${2 * r} cm`, `${2 * r} ÷ 2 = <b>${r} cm</b>`] };
      if (lvl === 2 || lvl === 3) {
        const k = R(2, 5);
        return { q: `반지름이 ${r} cm인 원 ${k}개를 이어 붙이고 직사각형으로 둘러쌌어요. 직사각형의 <b>가로</b>는 몇 cm일까요?`, pic: circleRow(k, `${r} cm`),
          type: 'number', answer: 2 * r * k, unit: 'cm', hint: '가로에는 지름이 몇 개 들어가나요?',
          steps: [`지름 = ${r} × 2 = ${2 * r} cm`, `가로에 지름이 ${k}개 → ${2 * r} × ${k} = <b>${2 * r * k} cm</b>`] };
      }
      return { q: '원에 대한 설명으로 옳은 것을 골라 보세요.', ...choice('지름은 반지름의 2배예요', ['반지름은 지름의 2배예요', '한 원에서 반지름의 길이는 모두 달라요', '지름은 원의 중심을 지나지 않아요']),
        hint: '반지름 두 개를 이으면 지름이 돼요.', steps: [`${circleR(0, '지름', { diam: true })}`, '지름 = 반지름 + 반지름 = 반지름 × 2'] };
    },
  });

  // ===================== 분수 (3-2) =====================
  MT.unit('g3-frac2', {
    intro: '전체의 분수만큼이 얼마인지 알고, 진분수·가분수·대분수를 바꿔 봐요.',
    learn: [
      { title: '전체의 분수만큼', body: `<p>사과 12개의 ${f(1, 3)}은 몇 개일까요?</p>${D.groups(3, 4, '🍎')}
        <p>12개를 똑같이 <b>3묶음</b>으로 나누면 한 묶음은 <b>4개</b> → 12의 ${f(1, 3)}은 4</p><p>12의 ${f(2, 3)}은 2묶음 → <b>8</b></p>` },
      { title: '진분수와 가분수', body: `${D.fracBar(4, D.fill(4, 3, C.orange), { w: 300, h: 40, caption: '진분수 4분의 3' })}
        ${D.fracBar(4, D.fill(4, 4, C.orange), { w: 300, h: 40 })}${D.fracBar(4, D.fill(4, 1, C.orange), { w: 300, h: 40, caption: '가분수 4분의 5' })}
        <p><b>진분수</b>: 분자 &lt; 분모 &nbsp; <b>가분수</b>: 분자 ≥ 분모</p>` },
      { title: '대분수', body: `<p>${f(5, 4)}는 1과 ${f(1, 4)}이에요. 이것을 <b>1${f(1, 4)}</b>로 쓰고 “1과 4분의 1”이라고 읽어요.</p>
        ${big(`${f(5, 4)} = 1${f(1, 4)}`)}<p>자연수와 진분수로 된 분수를 <b>대분수</b>라고 해요.</p>` },
      { title: '가분수 ↔ 대분수', body: `<p>${f(11, 3)} → 11 ÷ 3 = 3 … 2 → <b>3${f(2, 3)}</b></p><p>2${f(3, 5)} → 5 × 2 + 3 = 13 → <b>${f(13, 5)}</b></p>
        ${tip('가분수 → 대분수: 분자를 분모로 나눠요. 몫은 자연수, 나머지는 분자!')}` },
    ],
    problem(lvl) {
      const d = R(2, 6);
      if (lvl <= 1) {
        const g = R(2, 5), n = d * g, k = lvl === 0 ? 1 : R(2, d - 1 || 1);
        if (lvl === 1 && d === 2) return this.problem(1);
        return { q: `${n}의 ${f(k, d)}은 얼마일까요?`.replace('은 얼마', `${p(k, '은/는')} 얼마`), pic: D.items(n, '🍓', { size: 24 }), type: 'number', answer: g * k,
          hint: `${n}개를 똑같이 ${d}묶음으로 나눠 봐요.`, steps: [`${n} ÷ ${d} = ${g} → 한 묶음은 ${g}개${D.groups(d, g, '🍓', { size: 20 })}`, `${k}묶음 → ${g} × ${k} = <b>${g * k}</b>`] };
      }
      if (lvl === 2) {
        const dd = R(2, 7), w = R(1, 4), nn = R(1, dd - 1), top = w * dd + nn;
        return { q: `가분수 ${MT.fj(top, dd, '을/를')} 대분수로 나타내 보세요.`, type: 'mixed', answer: [w, nn, dd], proper: true,
          hint: `${top} ÷ ${dd}의 몫은 자연수 부분, 나머지는 분자가 돼요.`, steps: [`${top} ÷ ${dd} = ${w} … ${nn}`, `몫 ${w} → 자연수, 나머지 ${nn} → 분자`, `<b>${w}${f(nn, dd)}</b>`] };
      }
      if (lvl === 3) {
        const dd = R(2, 7), w = R(1, 4), nn = R(1, dd - 1), top = w * dd + nn;
        return { q: `대분수 ${w}${MT.fj(nn, dd, '을/를')} 가분수로 나타내 보세요.`, type: 'fraction', answer: [top, dd],
          hint: `자연수 ${j(w, '은/는')} ${MT.fj(w * dd, dd, '과/와')} 같아요.`, steps: [`${w} = ${f(w * dd, dd)}`, `${dd} × ${w} + ${nn} = ${top}`, `<b>${f(top, dd)}</b>`] };
      }
      const dd = R(3, 7), w = R(1, 3), nn = R(1, dd - 1), mixedV = w * dd + nn, other = mixedV + pick([-2, -1, 1, 2]);
      const A = `${w}${f(nn, dd)}`, B = f(other, dd);
      return { q: '더 큰 분수를 골라 보세요.', ...choice(mixedV > other ? A : B, [mixedV > other ? B : A]),
        hint: '대분수를 가분수로 바꾸면 분자끼리 비교할 수 있어요.', steps: [`${A} = ${f(mixedV, dd)}`, `${MT.fj(mixedV, dd, '과/와')} ${f(other, dd)}: 분자 ${mixedV}와 ${other} 비교`, `더 큰 것: <b>${mixedV > other ? A : B}</b>`] };
    },
  });

  // ===================== 들이와 무게 (3-2) =====================
  MT.unit('g3-volwt', {
    intro: 'L와 mL, kg과 g의 관계를 알고 들이와 무게를 재요.',
    learn: [
      { title: '들이: L와 mL', body: `${D.beaker(600, 1000, { step: 100, allLabels: true })}<p>그릇 안에 담을 수 있는 양을 <b>들이</b>라고 해요.</p>${big('1 L = 1000 mL')}
        <p>물의 양: <b>600 mL</b></p>` },
      { title: 'L와 mL로 나타내기', body: `${big('1 L 300 mL = 1300 mL')}${big('2500 mL = 2 L 500 mL')}${tip('1000 mL씩 묶으면 1 L예요.')}` },
      { title: '무게: kg과 g', body: `${D.scaleDial(700, 1000, { unit: 'g' })}<p>바늘이 700을 가리켜요 → <b>700 g</b></p>${big('1 kg = 1000 g')}${big('1 t = 1000 kg')}` },
      { title: '들이와 무게의 계산', body: `<p><b>L는 L끼리, mL는 mL끼리</b> 계산해요. kg과 g도 마찬가지!</p>${big('1 L 400 mL + 2 L 300 mL = 3 L 700 mL')}` },
    ],
    problem(lvl) {
      if (lvl === 0) { const v = R(1, 9) * 100; return { q: '물의 양은 몇 mL일까요?', pic: D.beaker(v, 1000, { step: 100, allLabels: true }), type: 'number', answer: v, unit: 'mL',
        hint: '작은 눈금 한 칸은 100 mL예요.', steps: [`물의 높이가 가리키는 눈금을 읽어요.`, `<b>${v} mL</b>`] }; }
      if (lvl === 1) { const l = R(1, 5), m = R(1, 9) * 100 + R(0, 1) * 50; return { q: `${l} L ${m} mL는 몇 mL일까요?`, type: 'number', answer: l * 1000 + m, unit: 'mL',
        hint: '1 L = 1000 mL', steps: [`${l} L = ${l * 1000} mL`, `${l * 1000} + ${m} = <b>${l * 1000 + m} mL</b>`] }; }
      if (lvl === 2) { const v = R(1, 49) * 20; return { q: '저울이 가리키는 무게는 몇 g일까요?', pic: D.scaleDial(v, 1000, { unit: 'g' }), type: 'number', answer: v, unit: 'g',
        hint: '큰 눈금 한 칸은 100 g, 작은 눈금 한 칸은 20 g이에요.', steps: [`바늘이 ${Math.floor(v / 100) * 100}에서 작은 눈금 ${(v % 100) / 20}칸 더 갔어요.`, `${Math.floor(v / 100) * 100} + ${v % 100} = <b>${v} g</b>`] }; }
      if (lvl === 3) { const n = R(1001, 5999); return { q: `${n} g은 몇 kg 몇 g일까요?`, type: 'multi', fields: ['kg', 'g'], answer: [Math.floor(n / 1000), n % 1000],
        hint: '1000 g = 1 kg', steps: [`${n} = ${Math.floor(n / 1000) * 1000} + ${n % 1000}`, `<b>${Math.floor(n / 1000)} kg ${n % 1000} g</b>`] }; }
      const l1 = R(1, 4), m1 = R(1, 6) * 100, l2 = R(1, 4), m2 = R(1, 9 - m1 / 100) * 100;
      return { q: `주스가 ${l1} L ${m1} mL, 우유가 ${l2} L ${m2} mL 있어요. 모두 몇 L 몇 mL일까요?`, type: 'multi', fields: ['L', 'mL'], answer: [l1 + l2, m1 + m2],
        hint: 'L는 L끼리, mL는 mL끼리 더해요.', steps: [`L끼리: ${l1} + ${l2} = ${l1 + l2}`, `mL끼리: ${m1} + ${m2} = ${m1 + m2}`, `<b>${l1 + l2} L ${m1 + m2} mL</b>`] };
    },
  });

  // ===================== 자료의 정리 (3-2) =====================
  const TOWNS = ['가', '나', '다', '라'];
  MT.unit('g3-data', {
    intro: '조사한 자료를 표와 그림그래프로 나타내고 읽어요.',
    learn: [
      { title: '그림그래프', body: `${D.pictureGraph([['가 마을', 32], ['나 마을', 25], ['다 마을', 41]], { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' })}
        <p>큰 그림은 <b>10상자</b>, 작은 그림은 <b>1상자</b>예요. 그림의 크기로 수를 나타낸 그래프를 <b>그림그래프</b>라고 해요.</p>` },
      { title: '그림그래프 읽기', body: `<p>가 마을: 큰 그림 3개 + 작은 그림 2개 = 30 + 2 = <b>32상자</b></p>
        <p>큰 그림이 가장 많은 <b>다 마을</b>이 사과를 가장 많이 땄어요.</p>${tip('큰 그림부터 비교하면 많고 적음을 빨리 알 수 있어요.')}` },
      { title: '그림그래프로 나타내기', body: `<p>27상자 → 큰 그림 <b>2개</b>(20), 작은 그림 <b>7개</b>(7)</p>${D.pictureGraph([['27', 27]], { icon: '🍎', head: '수', headV: '그림', unit: '상자' })}` },
    ],
    problem(lvl) {
      let v;
      do { v = TOWNS.map(() => R(11, 48)); } while (new Set(v).size < 4);
      const pic = D.pictureGraph(TOWNS.map((t, i) => [`${t} 마을`, v[i]]), { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' });
      if (lvl === 0) { const k = R(0, 3); return { q: `${TOWNS[k]} 마을에서 딴 사과는 몇 상자일까요?`, pic, type: 'number', answer: v[k], unit: '상자',
        hint: '큰 그림 = 10상자, 작은 그림 = 1상자', steps: [`큰 그림 ${Math.floor(v[k] / 10)}개 → ${Math.floor(v[k] / 10) * 10}, 작은 그림 ${v[k] % 10}개 → ${v[k] % 10}`, `<b>${v[k]}상자</b>`] }; }
      if (lvl === 1) return { q: '네 마을에서 딴 사과는 모두 몇 상자일까요?', pic, type: 'number', answer: v.reduce((a, b) => a + b), unit: '상자',
        hint: '마을마다 수를 읽고 모두 더해요.', steps: [`${v.join(' + ')}`, `= <b>${v.reduce((a, b) => a + b)}상자</b>`] };
      if (lvl === 2) { const k = v.indexOf(Math.max(...v)); return { q: '사과를 가장 많이 딴 마을은?', pic, ...choice(`${TOWNS[k]} 마을`, TOWNS.map(t => `${t} 마을`)),
        hint: '큰 그림이 많은 마을부터 비교해요.', steps: [`${TOWNS.map((t, i) => `${t}: ${v[i]}`).join(', ')}`, `가장 많은 마을: <b>${TOWNS[k]} 마을</b>`] }; }
      if (lvl === 3) { const [a, b] = distinct(0, 3, 2), hi = v[a] > v[b] ? a : b, lo = hi === a ? b : a;
        return { q: `${TOWNS[hi]} 마을은 ${TOWNS[lo]} 마을보다 사과를 몇 상자 더 땄을까요?`, pic, type: 'number', answer: v[hi] - v[lo], unit: '상자',
          hint: '두 마을의 수를 읽고 빼요.', steps: [`${TOWNS[hi]}: ${v[hi]}, ${TOWNS[lo]}: ${v[lo]}`, `${v[hi]} − ${v[lo]} = <b>${v[hi] - v[lo]}상자</b>`] }; }
      const n = R(11, 49);
      return { q: `${n}상자를 그림그래프로 나타내려면 큰 그림(10상자)과 작은 그림(1상자)이 각각 몇 개 필요할까요?`, type: 'multi', fields: ['개(큰 그림)', '개(작은 그림)'], answer: [Math.floor(n / 10), n % 10],
        hint: '10상자씩 묶으면 큰 그림 하나예요.', steps: [`${n} = ${Math.floor(n / 10) * 10} + ${n % 10}`, `큰 그림 <b>${Math.floor(n / 10)}개</b>, 작은 그림 <b>${n % 10}개</b>`] };
    },
  });
})();
