// 3학년 개념 설명 (그림 + 예제 + 실수 주의)
(() => {
  const { f, mf, big, tip, row, compare, example, chain } = MT, D = MT.D, C = D.C, H = MT.H.g3;
  const arrow = '<span class="arrow-t">➡️</span>';
  const vadd = (a, b) => MT.vertical(a, b, '+', a + b, MT.addCols(a, b).top);
  const vsub = (a, b) => MT.vertical(a, b, '−', a - b, MT.subCols(a, b).top);
  const vmul = (a, m) => MT.vertical(a, m, '×', a * m, MT.mulCols(a, m).top);
  // 두 자리 × 두 자리 세로셈 (부분곱 두 줄)
  const vmul2 = (a, b) => {
    const p1 = a * (b % 10), p2 = a * (b - (b % 10)), res = a * b, n = String(res).length + 1;
    const cells = (s, first = '') => `<tr><td class="op">${first}</td>${String(s).padStart(n - 1, ' ').split('').map(c => `<td>${c.trim()}</td>`).join('')}</tr>`;
    return `<table class="vcalc">${cells(a)}${cells(b, '×')}<tr class="res">${'<td></td>'.repeat(n)}</tr>${cells(p1).replace('<tr>', '<tr style="color:#e8590c">')}${cells(p2).replace('<tr>', '<tr style="color:#2f9e44">')}<tr class="res"><td class="op"></td>${String(res).padStart(n - 1, ' ').split('').map(c => `<td>${c.trim()}</td>`).join('')}</tr></table>`;
  };
  // (두 자리 수) × (한 자리 수) 넓이 그림
  const area1 = (a, m) => {
    const t = Math.floor(a / 10) * 10, o = a % 10, sc = Math.min(5, 380 / a), h = 26 * m;
    let s = D.rect(10, 20, t * sc, h, { fill: '#a5d8ff', sw: 2 }) + D.text(10 + (t * sc) / 2, 20 + h / 2, `${t} × ${m} = ${t * m}`, { size: 15, halo: true });
    if (o) s += D.rect(10 + t * sc, 20, o * sc, h, { fill: '#ffd8a8', sw: 2 }) + D.text(10 + t * sc + (o * sc) / 2, 20 + h + 16, `${o} × ${m} = ${o * m}`, { size: 14, color: C.orange });
    s += D.text(10 + (t * sc) / 2, 10, t, { size: 13 }) + (o ? D.text(10 + t * sc + (o * sc) / 2, 10, o, { size: 13 }) : '');
    return D.svg(a * sc + 30, h + 46, s);
  };

  // ---------- 덧셈과 뺄셈 (세 자리) ----------
  MT.lesson('g3-addsub3', [
    { title: '세 자리 수의 덧셈', body: `<p>도서관에 동화책 324권, 과학책 152권이 있어요. 모두 몇 권일까요? 📚</p>
      ${D.blocksPic([{ n: 324, color: C.blue, label: '324' }, { n: 152, color: C.orange, label: '152' }], { cell: 9 })}
      <p>같은 모형끼리 모아요: 백 모형 3 + 1 = 4, 십 모형 2 + 5 = 7, 일 모형 4 + 2 = 6</p>${vadd(324, 152)}` },
    { title: '받아올림이 한 번 있는 덧셈', body: `${vadd(257, 138)}<p>일의 자리: 7 + 8 = 15 → 5를 쓰고 <span class="hl">1</span>을 십의 자리로 받아올려요.</p>
      <p>십의 자리: 5 + 3 + <span class="hl">1</span> = 9, 백의 자리: 2 + 1 = 3 → <b>395</b></p>${tip('받아올린 1을 작게 써 두면 잊지 않아요.')}` },
    { title: '받아올림이 두 번 있는 덧셈', body: `${vadd(368, 275)}<ol class="steps">${MT.addCols(368, 275).lines.map(l => `<li>${l}</li>`).join('')}</ol>` },
    { title: '받아내림이 있는 뺄셈', body: `${D.blocksPic([{ n: 452, color: C.blue, label: '452' }], { cell: 9 })}<p>452 − 127: 일 모형 2개에서 7개를 뺄 수 없어요. 십 모형 1개를 일 모형 10개로 바꿔요.</p>
      ${vsub(452, 127)}<ol class="steps">${MT.subCols(452, 127).lines.map(l => `<li>${l}</li>`).join('')}</ol>` },
    { title: '받아내림이 두 번 있는 뺄셈', body: `${vsub(523, 178)}<ol class="steps">${MT.subCols(523, 178).lines.map(l => `<li>${l}</li>`).join('')}</ol>${tip('빨간 숫자는 받아내린 다음 바뀐 수예요.')}` },
    { title: '0이 있는 수에서 빼기', body: `<p>500 − 123: 일의 자리 0에서 3을 뺄 수 없는데, 십의 자리도 0이에요!</p>
      ${vsub(500, 123)}<p>백의 자리에서 1을 빌려 십의 자리를 10으로, 다시 십의 자리에서 1을 빌려 일의 자리를 10으로 만들어요 → 십의 자리는 <b>9</b>, 일의 자리는 <b>10</b></p>${big('500 − 123 = 377')}` },
    { title: '어림해서 확인하기', body: `${D.line2(300, 700, 100, { points: [[368, '368', C.blue], [643, '643', C.red]], w: 560 })}<p>368은 약 400, 275는 약 300 → 합은 약 <b>700</b></p>
      <p>계산한 답 643이 700 근처라서 알맞아요. 만약 533이 나왔다면 어딘가 틀린 거예요!</p>` },
    { title: '자주 하는 실수', body: compare(`${MT.vertical(368, 275, '+', 533)}<p>받아올린 1을 더하지 않았어요.</p>`, `${vadd(368, 275)}<p>받아올린 수를 꼭 윗자리에 더해요.</p>`) },
  ]);

  // ---------- 평면도형 ----------
  const angleNamed = D.svg(260, 180, D.wedge(60, 150, 0, 50, 40, C.blue) + D.line(60, 150, 240, 150, { sw: 3 }) + D.line(60, 150, 60 + 170 * Math.cos(D.rad(50)), 150 - 170 * Math.sin(D.rad(50)), { sw: 3 }) +
    D.text(48, 162, 'ㄴ', { size: 16 }) + D.text(240, 166, 'ㄷ', { size: 16 }) + D.text(60 + 170 * Math.cos(D.rad(50)) + 10, 150 - 170 * Math.sin(D.rad(50)), 'ㄱ', { size: 16 }) + D.text(150, 168, '변 ㄴㄷ', { size: 13, color: C.blue }) + D.text(150, 80, '변 ㄴㄱ', { size: 13, color: C.blue }));
  const fold = D.svg(300, 150, D.rect(10, 10, 120, 120, { fill: '#fff3bf' }) + D.line(70, 10, 70, 130, { dash: '6 4' }) + D.text(70, 142, '한 번 접기', { size: 13 }) +
    D.poly([[170, 10], [290, 10], [290, 130]], { fill: '#fff3bf' }) + D.rect(170, 70, 60, 60, { fill: '#ffe066' }) + D.wedge(170, 130, 0, 90, 22, C.red) + D.text(230, 142, '두 번 접으면 직각', { size: 13 }));
  MT.lesson('g3-plane', [
    { title: '곧은 선의 종류', body: `${H.lineKind(0)}<p><b>선분 ㄱㄴ</b>: 두 점을 곧게 이은 선. 양쪽 끝이 있어서 길이를 잴 수 있어요.</p>
      ${H.lineKind(1)}<p><b>반직선 ㄱㄴ</b>: 점 ㄱ에서 시작해서 점 ㄴ 쪽으로 끝없이 늘인 선</p>${H.lineKind(2)}<p><b>직선 ㄱㄴ</b>: 양쪽으로 끝없이 늘인 선</p>` },
    { title: '반직선은 시작점이 중요해요', body: `${H.lineKind(1)}<p>위 그림은 ㄱ에서 시작하니까 <b>반직선 ㄱㄴ</b>이에요.</p>
      ${compare('<p>ㄱ에서 시작하는 반직선을 “반직선 ㄴㄱ”이라고 읽었어요.</p>', '<p>반직선은 <b>시작하는 점을 먼저</b> 읽어요. 반직선 ㄱㄴ과 반직선 ㄴㄱ은 서로 다른 반직선이에요.</p>')}` },
    { title: '각', body: `${angleNamed}<p>한 점에서 그은 두 반직선으로 이루어진 도형을 <b>각</b>이라고 해요. 점 ㄴ이 <b>꼭짓점</b>, 반직선이 <b>변</b>이에요.</p>
      <p>이 각을 <b>각 ㄱㄴㄷ</b> 또는 각 ㄷㄴㄱ이라고 읽어요. 꼭짓점 ㄴ이 <b>가운데</b> 와요!</p>` },
    { title: '직각', body: `${fold}<p>종이를 반듯하게 두 번 접었을 때 생기는 각을 <b>직각</b>이라고 해요. 직각은 ┗ 표시로 나타내요.</p>
      ${tip('책 모서리, 창문 모서리, 삼각자의 한 각이 직각이에요. 직각인지 궁금하면 삼각자의 직각 부분을 대어 봐요.')}` },
    { title: '직각삼각형', body: `${row(H.rightTri(), H.rightTri())}<p>한 각이 <b>직각</b>인 삼각형을 <b>직각삼각형</b>이라고 해요. 크기나 방향이 달라도 직각이 하나 있으면 돼요.</p>
      ${compare(`${H.otherTri(1)}<p>직각이 없어요.</p>`, `${H.rightTri()}<p>빨간 표시가 직각이에요.</p>`)}` },
    { title: '직사각형', body: `${D.shape([[0, 0], [4, 0], [4, 2.4], [0, 2.4]], { w: 280, h: 180, side: ['5 cm', '3 cm', '5 cm', '3 cm'], extra: Q => Q.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${C.red}"/>`).join('') })}
      <p><b>네 각이 모두 직각</b>인 사각형이에요. 마주 보는 두 변의 길이가 서로 같아요.</p>` },
    { title: '정사각형', body: `${D.shape([[0, 0], [3, 0], [3, 3], [0, 3]], { w: 200, h: 200, side: ['4 cm', '4 cm', '4 cm', '4 cm'] })}
      <p><b>네 각이 모두 직각</b>이고 <b>네 변의 길이가 모두 같은</b> 사각형이에요.</p>
      ${tip('정사각형은 네 각이 모두 직각이니까 직사각형이라고 할 수 있어요. 하지만 직사각형은 네 변이 같지 않을 수 있어서 정사각형이 아닐 수 있어요.')}` },
  ]);

  // ---------- 곱셈 (두 자리 × 한 자리) ----------
  MT.lesson('g3-mul1', [
    { title: '(몇십) × (몇)', body: `<p>한 상자에 귤이 20개씩, 3상자 있어요. 🍊</p>${D.blocksPic([{ n: 20, color: C.orange }, { n: 20, color: C.orange }, { n: 20, color: C.orange }])}
      <p>십 모형이 2 × 3 = 6개 → <b>60</b></p>${chain(['20 × 3', '2 × 3에 0을 붙여요', '60'])}` },
    { title: '올림이 없는 곱셈', body: `${D.blocksPic([{ n: 23, color: C.blue }, { n: 23, color: C.blue }, { n: 23, color: C.blue }])}
      <p>일 모형: 3 × 3 = <b>9</b>, 십 모형: 2 × 3 = 6 → <b>60</b></p>${vmul(23, 3)}${big('23 × 3 = 69')}` },
    { title: '일의 자리에서 올림', body: `${D.blocksPic([{ n: 26, color: C.green }, { n: 26, color: C.green }, { n: 26, color: C.green }])}
      <p>일 모형이 6 × 3 = <b>18개</b> → 10개를 십 모형 1개로 바꿔 올려요.</p>${vmul(26, 3)}<ol class="steps">${MT.mulCols(26, 3).lines.map(l => `<li>${l}</li>`).join('')}</ol>` },
    { title: '십의 자리에서 올림', body: `${vmul(52, 4)}<p>십의 자리: 5 × 4 = 20 → 십 모형 20개 = 백 모형 2개 → 200</p><p>일의 자리: 2 × 4 = 8</p>${big('52 × 4 = 208')}` },
    { title: '넓이 그림으로 이해하기', body: `${area1(38, 6)}<p>38 × 6은 <b>30 × 6</b>과 <b>8 × 6</b>을 더한 것과 같아요.</p>${chain(['30 × 6 + 8 × 6', '180 + 48', '228'])}
      ${vmul(38, 6)}` },
    { title: '자주 하는 실수', body: compare(`${MT.vertical(26, 4, '×', 84)}<p>일의 자리 24에서 올린 2를 더하지 않았어요.</p>`, `${vmul(26, 4)}<p>십의 자리: 2 × 4 = 8에 올린 2를 더해 10</p>`) },
  ]);

  // ---------- 길이와 시간 ----------
  MT.lesson('g3-lentime', [
    { title: '1 mm', body: `${D.ruler(3, 1, { mm: true, color: C.red })}<p>1 cm를 똑같이 <b>10칸</b>으로 나눈 작은 눈금 한 칸이 <b>1 mm</b>(1 밀리미터)예요.</p>${big('1 cm = 10 mm')}
      ${tip('개미 몸길이, 연필심 굵기처럼 아주 짧은 길이를 잴 때 mm를 써요. 🐜')}` },
    { title: 'mm로 길이 재기', body: `${D.ruler(8, 4.7, { mm: true })}<p>큰 눈금 4개 → <b>4 cm</b>, 작은 눈금 7칸 더 → <b>7 mm</b></p>${chain(['4 cm 7 mm', '40 mm + 7 mm', '47 mm'])}` },
    { title: '1 km', body: `${D.line2(0, 2000, 250, { every: 4, points: [[1000, '1 km'], [2000, '2 km']], w: 560 })}<p>1000 m를 <b>1 km</b>(1 킬로미터)라고 해요. 어른 걸음으로 약 15분 걸리는 거리예요. 🚶</p>${big('1 km = 1000 m')}` },
    { title: 'km와 m 바꾸기', body: `${big('2 km 300 m = 2000 m + 300 m = 2300 m')}
      ${compare('<p>3050 m = 3 km 5 m</p>', '<p>3050 m = 3000 m + 50 m<br>= <b>3 km 50 m</b></p>')}` },
    { title: '1초', body: `${D.clock(10, 10)}<p>초바늘이 작은 눈금 한 칸을 가는 동안 <b>1초</b>가 지나요. 초바늘이 한 바퀴 돌면 60초 = <b>1분</b>이에요.</p>
      ${big('1분 = 60초')}${big('2분 15초 = 120초 + 15초 = 135초')}${tip('“하나, 둘” 천천히 세는 동안이 약 1초예요.')}` },
    { title: '시간의 덧셈', body: `${row(D.clock(2, 40, { maxW: 150 }), '<span class="arrow-t">+30분</span>', D.clock(3, 10, { maxW: 150 }))}
      <p><b>분은 분끼리</b> 더해요: 40 + 30 = 70분 → 60분은 1시간이므로 1시간 10분</p>${chain(['2시 40분 + 30분', '2시 70분', '3시 10분'])}` },
    { title: '시간의 뺄셈', body: `${chain(['4시 10분 − 1시간 30분', '3시 70분 − 1시간 30분', '2시 40분'])}<p>10분에서 30분을 뺄 수 없어서 <b>1시간을 60분으로</b> 바꿔 받아내렸어요.</p>
      ${row(D.clock(4, 10, { maxW: 150 }), '<span class="arrow-t">−1시간 30분</span>', D.clock(2, 40, { maxW: 150 }))}` },
    { title: '자주 하는 실수', body: compare('<p>1시간 = 100분이라고 생각해서<br>2시 40분 + 30분 = 2시 70분</p>', '<p>1시간 = <b>60분</b>!<br>70분 = 1시간 10분 → <b>3시 10분</b></p>') },
  ]);

  // ---------- 곱셈 (3-2) ----------
  MT.lesson('g3-mul2', [
    { title: '(세 자리 수) × (한 자리 수)', body: `${D.blocksPic([{ n: 213, color: C.blue }, { n: 213, color: C.blue }, { n: 213, color: C.blue }], { cell: 7 })}<p>213을 3번 → 백 모형 6개, 십 모형 3개, 일 모형 9개</p>${vmul(213, 3)}` },
    { title: '올림이 있는 (세 자리) × (한 자리)', body: `${vmul(247, 3)}<ol class="steps">${MT.mulCols(247, 3).lines.map(l => `<li>${l}</li>`).join('')}</ol>` },
    { title: '(몇십) × (몇십)', body: `<p>30 × 40은 3 × 4 = 12에 0을 <b>2개</b> 붙여요.</p>${chain(['30 × 40', '3 × 4 × 10 × 10', '12 × 100', '1200'])}${tip('곱하는 두 수의 0의 개수를 모두 더한 만큼 0을 붙여요.')}` },
    { title: '(두 자리 수) × (몇십)', body: `${chain(['23 × 30', '23 × 3 × 10', '69 × 10', '690'])}<p>먼저 23 × 3을 하고 0을 하나 붙여요.</p>` },
    { title: '(두 자리) × (두 자리): 넓이 그림', body: `${H.areaModel(23, 14)}<p>23 × 14를 네 조각으로 나누어 곱하고 모두 더해요.</p>${chain(['200 + 30 + 80 + 12', '322'])}` },
    { title: '(두 자리) × (두 자리): 세로셈', body: `${vmul2(23, 14)}<p><span style="color:#e8590c"><b>23 × 4 = 92</b></span>, <span style="color:#2f9e44"><b>23 × 10 = 230</b></span>을 구해서 더해요.</p>${big('92 + 230 = 322')}` },
    { title: '예제로 풀어 보기', body: example('한 봉지에 사탕이 26개씩 들어 있어요. 15봉지에는 모두 몇 개일까요?', [
      `26 × 15를 계산해요.${vmul2(26, 15)}`, '26 × 5 = 130, 26 × 10 = 260', '130 + 260 = <b>390개</b>',
    ]) },
  ]);

  // ---------- 나눗셈 (3-2) ----------
  MT.lesson('g3-divrem', [
    { title: '남는 것이 있을 때', body: `<p>쿠키 <b>13개</b>를 한 봉지에 <b>4개씩</b> 담아요.</p>${D.items(13, '🍪')}${D.groups(3, 4, '🍪', { labels: ['1봉지', '2봉지', '3봉지'] })}${D.items(1, '🍪')}
      <p>3봉지에 담고 <b>1개가 남아요</b>.</p>` },
    { title: '몫과 나머지', body: `${big('13 ÷ 4 = 3 … 1')}<p>3을 <b>몫</b>, 1을 <b>나머지</b>라고 해요. 나머지가 0이면 “나누어떨어진다”고 해요.</p>${MT.longDiv(13, 4)}
      ${tip('세로셈에서 몫은 위에, 나머지는 맨 아래에 나와요.')}` },
    { title: '맞게 계산했는지 확인하기', body: `${D.groups(3, 4, '🍪', { size: 22 })}${D.items(1, '🍪', { size: 22 })}${big('4 × 3 + 1 = 13 ✔')}
      <p>(나누는 수) × (몫) + (나머지) = (나누어지는 수)가 되면 맞게 계산한 거예요.</p>` },
    { title: '나머지는 나누는 수보다 작아요', body: compare(`${D.groups(2, 4, '🍪', { size: 20 })}${D.items(5, '🍪', { size: 20 })}<p>13 ÷ 4 = 2 … 5</p>`, `<p>남은 5개로 한 봉지를 더 만들 수 있어요!</p>${big('13 ÷ 4 = 3 … 1')}<p>나머지는 항상 나누는 수(4)보다 작아야 해요.</p>`) },
    { title: '(몇십) ÷ (몇)', body: `${D.blocksPic([{ n: 60, color: C.blue, label: '60' }])}<p>십 모형 6개를 3묶음으로 나누면 한 묶음에 2개 → 20</p>${chain(['60 ÷ 3', '6 ÷ 3에 0을 붙여요', '20'])}` },
    { title: '(두 자리) ÷ (한 자리)', body: `${D.blocksPic([{ n: 75, color: C.green, label: '75를 3묶음으로' }])}
      <p>① 십 모형 7개를 3묶음 → 2개씩, 1개 남음 ② 남은 십 모형 1개 = 일 모형 10개 → 10 + 5 = 15 ③ 15 ÷ 3 = 5</p>${MT.longDiv(75, 3)}${big('75 ÷ 3 = 25')}` },
    { title: '예제로 풀어 보기', body: example('47 ÷ 3의 몫과 나머지를 구해 보세요.', [
      `${MT.longDiv(47, 3)}`, '십의 자리: 4 ÷ 3 = 1 … 1 → 남은 1과 7을 합쳐 17', '17 ÷ 3 = 5 … 2', '몫 <b>15</b>, 나머지 <b>2</b> (확인: 3 × 15 + 2 = 47)',
    ]) },
  ]);

  // ---------- 원 ----------
  const pinPic = D.svg(220, 200, `<circle cx="110" cy="100" r="80" fill="none" stroke="${C.blue}" stroke-width="3" stroke-dasharray="6 5"/>` + D.rect(110, 94, 80, 12, { rx: 4, fill: '#fff3bf' }) + `<circle cx="110" cy="100" r="6" fill="${C.red}"/>` + D.emoji(194, 100, '✏️', 20) + D.text(110, 126, '누름 못', { size: 13, color: C.red }));
  const radii = D.svg(220, 200, `<circle cx="110" cy="100" r="80" fill="#fff4e6" stroke="${C.ink}" stroke-width="3"/>` + [0, 50, 110, 170, 230, 300].map(a => D.line(110, 100, 110 + 80 * Math.cos(D.rad(a)), 100 - 80 * Math.sin(D.rad(a)), { color: C.red, sw: 2.5 })).join('') + `<circle cx="110" cy="100" r="5" fill="${C.ink}"/>`);
  const chords = D.svg(220, 200, `<circle cx="110" cy="100" r="80" fill="#fff4e6" stroke="${C.ink}" stroke-width="3"/>` + D.line(30, 100, 190, 100, { color: C.blue, sw: 3.5 }) + D.line(45, 55, 175, 55, { color: C.gray, sw: 2.5 }) + D.line(60, 155, 160, 155, { color: C.gray, sw: 2.5 }) + `<circle cx="110" cy="100" r="5" fill="${C.ink}"/>` + D.text(110, 118, '지름 (가장 길어요)', { size: 13, color: C.blue }));
  MT.lesson('g3-circle', [
    { title: '원 그려 보기', body: `${pinPic}<p>띠 종이의 한쪽을 누름 못으로 고정하고 연필을 꽂아 한 바퀴 돌리면 원이 그려져요.</p>
      <p>누름 못이 꽂힌 점을 <b>원의 중심</b>이라고 해요. 원 위의 모든 점은 중심에서 <b>같은 거리</b>에 있어요.</p>` },
    { title: '반지름', body: `${radii}<p>원의 중심과 원 위의 한 점을 이은 선분을 <b>반지름</b>이라고 해요.</p>${tip('한 원에서 반지름은 셀 수 없이 많이 그을 수 있고, 길이는 모두 같아요.')}` },
    { title: '지름', body: `${chords}<p>원 위의 두 점을 이은 선분 중에서 <b>원의 중심을 지나는</b> 선분이 <b>지름</b>이에요. 지름은 원 안에 그을 수 있는 가장 긴 선분이에요.</p>
      ${big('지름 = 반지름 × 2')}${H.circleR(0, '지름', { diam: true })}` },
    { title: '컴퍼스로 원 그리기', body: `${H.circleR(0, '3 cm')}<p>① 컴퍼스를 원하는 <b>반지름</b>만큼 벌려요. ② 침을 원의 중심에 꽂아요. ③ 손잡이를 잡고 한 바퀴 돌려요.</p>${tip('반지름이 3 cm인 원을 그리려면 컴퍼스를 3 cm 벌려요. 지름 6 cm가 아니에요!')}` },
    { title: '원을 이어 그린 모양', body: `${H.circleRow(4, '2 cm')}<p>반지름이 2 cm인 원 4개를 이어 그렸어요. 가로에는 <b>지름이 4개</b> 들어가요.</p>${chain(['지름 = 2 × 2 = 4 cm', '가로 = 4 × 4 = 16 cm'])}` },
  ]);

  // ---------- 분수 (3-2) ----------
  const pies = (whole, n, d) => row(...Array.from({ length: whole }, () => D.pie(d, D.fill(d, d, C.orange), { r: 40 })), ...(n ? [D.pie(d, D.fill(d, n, C.orange), { r: 40 })] : []));
  MT.lesson('g3-frac2', [
    { title: '전체의 분수만큼', body: `<p>사과 12개의 ${f(1, 3)}은 몇 개일까요? 🍎</p>${D.groups(3, 4, '🍎')}
      <p>12개를 똑같이 <b>3묶음</b>으로 나누면 한 묶음은 <b>4개</b>예요.</p>${big(`12의 ${f(1, 3)} = 4`)}` },
    { title: '전체의 분수만큼 (여러 묶음)', body: `${D.groups(3, 4, '🍎', { labels: ['✔', '✔', ''] })}<p>12의 ${f(2, 3)}은 3묶음 중 <b>2묶음</b> → 4 × 2 = <b>8</b></p>
      ${chain([`12의 ${f(2, 3)}`, '(12 ÷ 3) × 2', '8'])}` },
    { title: '길이의 분수만큼', body: `${D.fracBar(4, D.fill(4, 1, C.blue), { w: 480, caption: '1 m = 100 cm를 4칸으로 → 한 칸 25 cm' })}
      <p>1 m의 ${f(1, 4)}은 100 ÷ 4 = <b>25 cm</b>, 1 m의 ${f(3, 4)}은 25 × 3 = <b>75 cm</b></p>` },
    { title: '진분수와 가분수', body: `${D.fracBar(4, D.fill(4, 3, C.orange), { w: 300, h: 36, caption: '4분의 3 (진분수)' })}${row(D.fracBar(4, D.fill(4, 4, C.orange), { w: 220, h: 36 }), D.fracBar(4, D.fill(4, 1, C.orange), { w: 220, h: 36 }))}<p class="caption">4분의 5 (가분수)</p>
      <p><b>진분수</b>: 분자가 분모보다 작은 분수 (1보다 작아요)</p><p><b>가분수</b>: 분자가 분모와 같거나 큰 분수 (1과 같거나 커요)</p>` },
    { title: '대분수', body: `${pies(1, 1, 4)}<p>피자 1판과 ${f(1, 4)}판 → <b>1${f(1, 4)}</b> (1과 4분의 1)</p><p>자연수와 진분수로 이루어진 분수를 <b>대분수</b>라고 해요.</p>${big(`${f(5, 4)} = 1${f(1, 4)}`)}` },
    { title: '가분수를 대분수로', body: `${pies(3, 2, 3)}<p>${f(11, 3)}은 ${f(1, 3)}이 11개 → 3개씩 묶으면 <b>3판</b>, 조각 <b>2개</b>가 남아요.</p>${chain([f(11, 3), '11 ÷ 3 = 3 … 2', mf(3, 2, 3)])}` },
    { title: '대분수를 가분수로', body: `${pies(2, 3, 5)}<p>2${f(3, 5)}에서 자연수 2는 ${f(10, 5)}이에요. 조각을 모두 세면 10 + 3 = <b>13조각</b></p>${chain([mf(2, 3, 5), f('5 × 2 + 3', 5), f(13, 5)])}` },
    { title: '분수의 크기 비교', body: `<p>2${f(1, 4)}과 ${f(7, 4)} 중 더 큰 것은?</p>${chain([`2${f(1, 4)} = ${f(9, 4)}`, `${f(9, 4)} &gt; ${f(7, 4)}`])}${tip('대분수와 가분수를 비교할 때는 한 가지 모양으로 바꾼 다음 비교해요.')}` },
  ]);

  // ---------- 들이와 무게 ----------
  MT.lesson('g3-volwt', [
    { title: '들이 비교하기', body: `<p>물병과 주전자에 물을 가득 채운 뒤 같은 컵에 옮겨 담았어요.</p>${row('<b>물병</b>', D.items(4, '🥛'), '<b>주전자</b>', D.items(7, '🥛'))}
      <p>주전자가 컵 3개만큼 더 많이 담을 수 있어요. 그릇에 담을 수 있는 양을 <b>들이</b>라고 해요.</p>` },
    { title: 'L와 mL', body: `${row(D.beaker(1000, 1000, { step: 100, allLabels: true }), D.beaker(600, 1000, { step: 100, allLabels: true }))}
      <p>들이의 단위에는 <b>L</b>(리터)와 <b>mL</b>(밀리리터)가 있어요.</p>${big('1 L = 1000 mL')}<p>오른쪽 비커의 물: <b>600 mL</b></p>` },
    { title: 'L와 mL로 나타내기', body: `${D.beaker(1300, 2000, { step: 100 })}${chain(['1300 mL', '1000 mL + 300 mL', '1 L 300 mL'])}
      ${compare('<p>1 L 50 mL = 150 mL</p>', '<p>1 L 50 mL = 1000 + 50 = <b>1050 mL</b></p>')}` },
    { title: '무게: kg과 g', body: `${D.scaleDial(700, 1000, { unit: 'g' })}<p>물건의 무거운 정도를 <b>무게</b>라고 해요. 저울 바늘이 700을 가리키니까 <b>700 g</b></p>${big('1 kg = 1000 g')}` },
    { title: 'kg과 g으로 나타내기', body: `${D.scaleDial(1500, 2000, { unit: 'g' })}<p>바늘이 1500 g을 가리켜요.</p>${chain(['1500 g', '1000 g + 500 g', '1 kg 500 g'])}` },
    { title: '1 t', body: `${row(D.svg(100, 90, D.emoji(50, 45, '🚚', 70)), D.svg(100, 90, D.emoji(50, 45, '🐘', 70)))}<p>트럭이나 코끼리처럼 아주 무거운 것은 <b>t</b>(톤)으로 나타내요.</p>${big('1 t = 1000 kg')}` },
    { title: '들이와 무게의 계산', body: `<p><b>L는 L끼리, mL는 mL끼리</b> 계산해요. 1000 mL가 넘으면 1 L로 받아올려요.</p>
      ${chain(['1 L 700 mL + 2 L 500 mL', '3 L 1200 mL', '4 L 200 mL'])}${tip('무게도 똑같아요. kg은 kg끼리, g은 g끼리! 1000 g = 1 kg')}` },
  ]);

  // ---------- 자료의 정리 ----------
  const pg = D.pictureGraph([['가 마을', 32], ['나 마을', 25], ['다 마을', 41], ['라 마을', 14]], { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' });
  MT.lesson('g3-data', [
    { title: '자료를 표로 정리하기', body: `<p>마을별로 딴 사과 상자 수를 조사했어요.</p>${D.table(['마을', '가', '나', '다', '라', '합계'], [['사과(상자)', 32, 25, 41, 14, 112]])}
      <p>표로 정리하면 수를 정확히 알 수 있어요. 하지만 어느 마을이 많은지 한눈에 보려면 그림이 좋아요!</p>` },
    { title: '그림그래프', body: `${pg}<p>알려고 하는 수(사과 상자 수)를 <b>그림</b>으로 나타낸 그래프를 <b>그림그래프</b>라고 해요.</p>` },
    { title: '큰 그림과 작은 그림', body: `<p>큰 그림 하나는 <b>10상자</b>, 작은 그림 하나는 <b>1상자</b>예요.</p>${D.pictureGraph([['32상자', 32]], { icon: '🍎', head: '수', headV: '그림', unit: '상자' })}
      <p>32 → 큰 그림 <b>3개</b>(30) + 작은 그림 <b>2개</b>(2)</p>${tip('큰 그림과 작은 그림을 쓰면 그림 수가 적어져서 그리기도 보기도 쉬워요.')}` },
    { title: '그림그래프 그리는 순서', body: `<p>① 그림을 무엇으로 할지 정해요 (🍎).</p><p>② 큰 그림과 작은 그림이 나타낼 수를 정해요 (10상자, 1상자).</p><p>③ 마을마다 큰 그림, 작은 그림을 그려요.</p><p>④ 제목을 붙여요.</p>
      ${D.pictureGraph([['라 마을', 14]], { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' })}` },
    { title: '그림그래프 읽기', body: `${pg}<p>큰 그림이 가장 많은 <b>다 마을</b>(41상자)이 가장 많이 땄어요.</p><p>가 마을은 라 마을보다 32 − 14 = <b>18상자</b> 더 많이 땄어요.</p>
      ${tip('큰 그림 수를 먼저 비교하고, 같으면 작은 그림 수를 비교해요.')}` },
  ]);
})();
