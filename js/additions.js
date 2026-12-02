// 2022 개정 교육과정 성취기준 대조 후 채운 개념
// 단원마다 개념 설명 장을 더하고, 문제 풀기·평가·학습지에 새 문제가 섞여 나오게 한다
(() => {
  const { R, pick, f, big, tip, row, compare, example, chain, choice, round, gcd, fmt } = MT, D = MT.D, C = D.C;
  const num = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  // 단원에 장 넣기 (at: 위치, 생략하면 맨 끝)
  const addSlides = (id, at, slides) => { const L = MT.units[id].learn; L.splice(at == null ? L.length : Math.min(at, L.length), 0, ...slides); };
  // 단원 문제에 새 문제 섞기: lvls 단계에서 rate 확률로 gen(lvl)을 낸다
  const mix = (id, lvls, rate, gen) => {
    const def = MT.units[id], orig = def.problem;
    def.problem = function (lvl) { return lvls.includes(lvl) && Math.random() < rate ? gen.call(this, lvl) : orig.call(this, lvl); };
  };

  // ======================================================================
  // 2학년 덧셈과 뺄셈: 세 수의 계산, 덧셈과 뺄셈의 관계, □ 구하기 [2수01-07~09]
  // ======================================================================
  addSlides('g2-addsub', null, [
    { title: '세 수의 덧셈과 뺄셈', body: `<p>버스에 18명이 있었는데 5명이 내리고 9명이 탔어요. 🚌</p>${chain(['<u>18 − 5</u> + 9', '<u>13 + 9</u>', '22'])}
      <p>세 수의 계산은 <b>앞에서부터</b> 두 수씩 차례로 계산해요.</p>${tip('35 + 27 + 13처럼 덧셈만 있을 때는 계산하기 쉬운 두 수(27 + 13 = 40)를 먼저 더해도 돼요.')}` },
    { title: '덧셈과 뺄셈의 관계', body: `${D.blocksPic([{ n: 34, color: C.blue, label: '34' }, { n: 25, color: C.orange, label: '25' }], { cell: 9 })}
      ${big('34 + 25 = 59')}<p>하나의 덧셈식으로 뺄셈식 2개를 만들 수 있어요.</p>${big('59 − 25 = 34 &nbsp;&nbsp; 59 − 34 = 25')}
      ${tip('전체에서 한 부분을 빼면 나머지 부분이 남아요.')}` },
    { title: '□가 있는 식', body: `<p>사탕이 몇 개 있었는데 15개를 더 받았더니 42개가 되었어요. 처음 사탕은?</p>${big('□ + 15 = 42')}
      <p>덧셈과 뺄셈의 관계를 이용해 뺄셈식으로 바꿔요.</p>${big('□ = 42 − 15 = 27')}
      ${compare('<p>□ + 15 = 42 → □ = 42 + 15 = 57</p>', '<p>□ = 42 − 15 = 27<br>확인: 27 + 15 = 42 ✔</p>')}` },
  ]);
  mix('g2-addsub', [1, 2, 3, 4], 0.4, () => {
    const k = R(0, 2);
    if (k === 0) { const a = R(20, 60), b = R(5, 19), plus = Math.random() < 0.5, mid = plus ? a + b : a - b, c = plus ? R(5, Math.min(30, mid - 1)) : R(5, 30), ans = plus ? mid - c : mid + c;
      const q = plus ? `${a} + ${b} − ${c} = □` : `${a} − ${b} + ${c} = □`;
      return num(q, ans, '', '앞에서부터 두 수씩 차례로 계산해요.', [`${a} ${plus ? '+' : '−'} ${b} = ${mid}`, `${mid} ${plus ? '−' : '+'} ${c} = <b>${ans}</b>`]); }
    if (k === 1) { const b = R(11, 39), x = R(12, 59), c = x + b, front = Math.random() < 0.5;
      return num(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">${front ? `□ + ${b} = ${c}` : `${b} + □ = ${c}`}</span>`, x, '', '덧셈식을 뺄셈식으로 바꿔 봐요.', [`□ = ${c} − ${b}`, `= <b>${x}</b>`, `확인: ${x} + ${b} = ${c} ✔`]); }
    const b = R(11, 39), x = R(b + 12, 89), c = x - b;
    return num(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">□ − ${b} = ${c}</span>`, x, '', '빼기 전의 수는 남은 수와 뺀 수를 더하면 돼요.', [`□ = ${c} + ${b}`, `= <b>${x}</b>`, `확인: ${x} − ${b} = ${c} ✔`]);
  });

  // ======================================================================
  // 2학년 여러 가지 도형: 직육면체·원기둥·구 모양, 쌓기나무 [2수03-01~02]
  // ======================================================================
  const SOLID = [['📦', '상자', '직육면체'], ['🧊', '얼음', '직육면체'], ['🎁', '선물 상자', '직육면체'], ['🥫', '통조림', '원기둥'], ['🧻', '휴지', '원기둥'], ['🥁', '북', '원기둥'], ['⚽', '축구공', '구'], ['🏀', '농구공', '구'], ['🍊', '귤', '구']];
  addSlides('g2-shape', null, [
    { title: '상자, 둥근기둥, 공 모양', body: `${row(D.cuboid(3, 2, 2, { maxW: 150 }), D.round3('cylinder', { maxW: 130 }), D.round3('sphere', { maxW: 130 }))}
      <p><b>직육면체(상자 모양)</b> 📦: 평평한 면과 뾰족한 곳이 있어요. 잘 쌓여요.</p><p><b>원기둥(둥근기둥 모양)</b> 🥫: 평평한 면과 둥근 면이 있어요. 눕히면 굴러가요.</p><p><b>구(공 모양)</b> ⚽: 모든 곳이 둥글어서 어느 쪽으로도 잘 굴러가요.</p>` },
    { title: '쌓기나무로 모양 만들기', body: `${D.cubes([[0, 1, 0], [1, 2, 1]], { a: 34 })}<p>쌓기나무 5개로 만든 모양이에요. 위치를 말로 설명해 볼까요?</p>
      <p>“가운데에 2층으로 쌓고, 왼쪽과 오른쪽, 뒤에 1개씩 놓았어요.”</p>${tip('위, 아래, 앞, 뒤, 왼쪽, 오른쪽 같은 말로 위치를 설명해요.')}` },
  ]);
  mix('g2-shape', [1, 2, 3, 4], 0.35, () => {
    if (Math.random() < 0.55) {
      const [e, nm, kind] = pick(SOLID);
      return { q: `${e} ${MT.j(nm, '은/는')} 어떤 모양일까요?`, pic: D.svg(110, 100, D.emoji(55, 50, e, 80)), ...choice(kind, ['직육면체', '원기둥', '구']),
        hint: '평평한 면이 있는지, 둥근 면이 있는지 살펴봐요.', steps: [`${nm}의 모양을 떠올려 봐요.`, `<b>${kind}</b> 모양이에요.`] };
    }
    const hs = [[R(0, 1), R(1, 2)], [R(1, 2), R(1, 2)]], n = hs.flat().reduce((a, b) => a + b);
    return num('쌓기나무는 모두 몇 개일까요? (보이지 않는 쌓기나무는 없어요)', n, '개', '층마다 나누어 세어 봐요.', [`1층: ${hs.flat().filter(Boolean).length}개, 2층: ${hs.flat().filter(x => x >= 2).length}개`, `모두 <b>${n}개</b>`], D.cubes(hs, { a: 34 }));
  });

  // ======================================================================
  // 2학년 시각과 시간: 1개월, 1년 [2수03-09]
  // ======================================================================
  const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  addSlides('g2-time', null, [
    { title: '1개월과 1년', body: `${D.table(['월', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [['날수', ...DAYS]])}
      <p>1년은 <b>12개월</b>이에요. 한 달은 28일, 30일, 31일로 달마다 달라요. (2월은 4년마다 29일이에요)</p>${big('1년 = 12개월')}
      ${tip('주먹을 쥐고 손가락 마디를 세어 봐요. 튀어나온 곳은 31일, 들어간 곳은 30일(2월은 28일)!')}` },
  ]);
  mix('g2-time', [2, 3, 4], 0.35, () => {
    if (Math.random() < 0.5) { const y = R(1, 3), m = R(1, 11);
      return num(`${y}년 ${m}개월은 몇 개월일까요?`, y * 12 + m, '개월', '1년 = 12개월이에요.', [`${y}년 = ${y * 12}개월`, `${y * 12} + ${m} = <b>${y * 12 + m}개월</b>`]); }
    const mo = pick([1, 3, 4, 6, 7, 8, 9, 10, 11, 12]);
    return num(`${mo}월은 며칠까지 있을까요?`, DAYS[mo - 1], '일', '주먹 손가락 마디로 세어 봐요. 튀어나온 곳은 31일!', [`${D.table(['월', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [['날수', ...DAYS]])}`, `${mo}월은 <b>${DAYS[mo - 1]}일</b>까지 있어요.`]);
  });

  // ======================================================================
  // 3학년 분수와 소수: 소수 한 자리 [4수01-12]
  // ======================================================================
  addSlides('g3-frac', null, [
    { title: '0.1 알아보기', body: `${D.fracBar(10, D.fill(10, 1, C.blue), { w: 460, caption: '10칸 중 1칸' })}<p>전체를 똑같이 10으로 나눈 것 중의 1은 ${f(1, 10)}이에요. 이것을 <b>0.1</b>이라 쓰고 <b>영 점 일</b>이라고 읽어요.</p>
      ${big(`${f(1, 10)} = 0.1`)}<p>0.1과 같은 수를 <b>소수</b>, 가운데 점을 <b>소수점</b>이라고 해요.</p>` },
    { title: '소수 한 자리 수', body: `${D.fracBar(10, D.fill(10, 7, C.green), { w: 460, caption: '0.1이 7개 → 0.7' })}${big(`${f(7, 10)} = 0.7 (영 점 칠)`)}
      ${D.ruler(3, 1.3, { mm: true, color: C.orange })}<p>1 cm와 3 mm → 1 mm는 0.1 cm이니까 <b>1.3 cm</b> (일 점 삼 센티미터)</p>${tip('1과 0.3을 합한 수가 1.3이에요.')}` },
    { title: '소수의 크기 비교', body: `${D.fracBar(10, D.fill(10, 6, C.blue), { w: 360, h: 34, caption: '0.6' })}${D.fracBar(10, D.fill(10, 4, C.orange), { w: 360, h: 34, caption: '0.4' })}
      ${big('0.6 &gt; 0.4')}<p>0.1이 몇 개인지 비교해요. 0.6은 0.1이 6개, 0.4는 4개예요.</p>${big('1.2 &gt; 0.9')}<p>자연수 부분부터 비교해요: 1 &gt; 0</p>` },
  ]);
  mix('g3-frac', [1, 2, 3, 4], 0.4, lvl => {
    const k = lvl <= 2 ? R(0, 1) : R(1, 2);
    if (k === 0) { const n = R(2, 9);
      return num('색칠한 부분을 소수로 나타내 보세요.', n / 10, '', '한 칸은 0.1이에요. 색칠한 칸을 세어 봐요.', [`색칠한 칸: ${n}칸`, `0.1이 ${n}개 → <b>0.${n}</b>`], D.fracBar(10, D.fill(10, n, C.green), { w: 420 })); }
    if (k === 1) { const w = R(1, 9), d = R(1, 9), v = w + d / 10;
      return Math.random() < 0.5 ? num(`${v}는 0.1이 몇 개인 수일까요?`, w * 10 + d, '개', '1은 0.1이 10개예요.', [`${w}은 0.1이 ${w * 10}개, 0.${d}는 0.1이 ${d}개`, `${w * 10} + ${d} = <b>${w * 10 + d}개</b>`])
        : num(`${w} cm ${d} mm는 몇 cm인지 소수로 나타내 보세요.`, v, 'cm', '1 mm = 0.1 cm예요.', [`${d} mm = 0.${d} cm`, `${w} + 0.${d} = <b>${v} cm</b>`]); }
    let a, b; do { a = R(1, 29) / 10; b = R(1, 29) / 10; } while (a === b);
    return { q: '더 큰 수를 골라 보세요.', ...choice(String(Math.max(a, b)), [String(Math.min(a, b))]), hint: '자연수 부분부터, 그다음 소수 첫째 자리를 비교해요.',
      steps: [`${a}와 ${b}: 0.1이 각각 ${Math.round(a * 10)}개, ${Math.round(b * 10)}개`, `더 큰 수: <b>${Math.max(a, b)}</b>`] };
  });

  // ======================================================================
  // 3학년 길이와 시간: 초 단위 시간의 덧셈과 뺄셈 [4수03-14]
  // ======================================================================
  addSlides('g3-lentime', 7, [
    { title: '초 단위까지 시간 계산', body: `<p><b>분은 분끼리, 초는 초끼리</b> 계산해요. 60초가 넘으면 1분으로 받아올려요.</p>${chain(['2분 40초 + 1분 35초', '3분 75초', '4분 15초'])}
      <p>뺄 수 없으면 1분을 60초로 받아내려요.</p>${chain(['5분 10초 − 2분 30초', '4분 70초 − 2분 30초', '2분 40초'])}` },
  ]);
  mix('g3-lentime', [3, 4], 0.45, () => {
    const add = Math.random() < 0.5;
    if (add) { const m1 = R(1, 5), s1 = R(20, 55), m2 = R(1, 4), s2 = R(60 - s1, 59), t = (m1 + m2) * 60 + s1 + s2;
      return { q: `달리기 기록: 첫 번째 ${m1}분 ${s1}초, 두 번째 ${m2}분 ${s2}초예요. 두 기록을 더하면 몇 분 몇 초일까요?`, type: 'multi', fields: ['분', '초'], answer: [Math.floor(t / 60), t % 60],
        hint: '초끼리 더해서 60초가 넘으면 1분으로 받아올려요.', steps: [`초끼리: ${s1} + ${s2} = ${s1 + s2}초 = 1분 ${s1 + s2 - 60}초`, `분끼리: ${m1} + ${m2} + 1 = ${m1 + m2 + 1}분`, `<b>${Math.floor(t / 60)}분 ${t % 60}초</b>`] }; }
    const m1 = R(4, 9), s1 = R(0, 30), m2 = R(1, m1 - 2), s2 = R(s1 + 5, 59), t = m1 * 60 + s1 - (m2 * 60 + s2);
    return { q: `${m1}분 ${s1}초 − ${m2}분 ${s2}초 = □분 □초`, type: 'multi', fields: ['분', '초'], answer: [Math.floor(t / 60), t % 60],
      hint: '초끼리 뺄 수 없으면 1분을 60초로 바꿔요.', steps: [`${m1}분 ${s1}초 = ${m1 - 1}분 ${s1 + 60}초`, `초: ${s1 + 60} − ${s2} = ${s1 + 60 - s2}, 분: ${m1 - 1} − ${m2} = ${m1 - 1 - m2}`, `<b>${Math.floor(t / 60)}분 ${t % 60}초</b>`] };
  });

  // ======================================================================
  // 4학년 각도: 각도기로 재기 [4수03-24]
  // ======================================================================
  const protractor = (a, o = {}) => {
    const cx = 190, cy = 185, Rr = 160, rad = D.rad;
    let s = `<path d="M${cx - Rr} ${cy} A${Rr} ${Rr} 0 0 1 ${cx + Rr} ${cy} Z" fill="#fff9db" fill-opacity=".85" stroke="${C.ink}" stroke-width="2"/>`;
    for (let d = 0; d <= 180; d += 5) {
      const big = d % 10 === 0, x = Math.cos(rad(d)), y = Math.sin(rad(d));
      s += D.line(cx + Rr * x, cy - Rr * y, cx + (Rr - (big ? 14 : 7)) * x, cy - (Rr - (big ? 14 : 7)) * y, { sw: big ? 2 : 1 });
      if (big && d % 20 === 0) {
        s += D.text(cx + (Rr - 26) * x, cy - (Rr - 26) * y, d, { size: 11, color: C.red });
        s += D.text(cx + (Rr - 46) * x, cy - (Rr - 46) * y, 180 - d, { size: 10, color: C.blue });
      }
    }
    s += D.line(cx - Rr, cy, cx + Rr, cy, { sw: 2 }) + `<circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>`;
    s += D.line(cx, cy, cx + (Rr + 10), cy, { sw: 4, color: C.green }) + D.line(cx, cy, cx + (Rr + 10) * Math.cos(rad(a)), cy - (Rr + 10) * Math.sin(rad(a)), { sw: 4, color: C.green });
    if (o.show) s += D.wedge(cx, cy, 0, a, 40, C.orange, { label: `${a}°`, ld: 18 });
    return D.svg(380, 200, s);
  };
  addSlides('g4-angle', 1, [
    { title: '각도기로 각도 재기', body: `${protractor(50, { show: true })}<p>① 각도기의 <b>중심</b>을 각의 꼭짓점에 맞춰요. ② 각도기의 <b>밑금</b>을 각의 한 변에 맞춰요. ③ 다른 변이 가리키는 눈금을 읽어요.</p>
      ${tip('밑금을 맞춘 변이 0에서 시작하는 쪽 눈금을 읽어요. 이 그림은 오른쪽 변이 빨간 눈금 0에 있으니 빨간 눈금을 읽어서 50°예요.')}` },
  ]);
  mix('g4-angle', [0, 1, 2], 0.35, () => {
    const a = 5 * R(3, 33);
    return num('각도기로 잰 각의 크기는 몇 도일까요? (초록 두 변 사이의 각)', a, '°', '오른쪽 변이 0인 빨간 눈금을 읽어요.', [`오른쪽 변이 빨간 눈금 0에 맞춰져 있어요.`, `다른 변이 빨간 눈금 ${a}를 가리켜요.${protractor(a, { show: true })}`, `<b>${a}°</b>`], protractor(a));
  });

  // ======================================================================
  // 4학년 평면도형의 이동: 평면에서 점의 이동 [4수03-05]
  // ======================================================================
  const NAMES = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'];
  const pointGrid = (start, pts, o = {}) => {
    const n = 7, a = 40, P = (x, y) => [20 + x * a, 20 + y * a];
    let s = '';
    for (let i = 0; i < n; i++) s += D.line(20, 20 + i * a, 20 + (n - 1) * a, 20 + i * a, { color: '#dee2e6', sw: 1 }) + D.line(20 + i * a, 20, 20 + i * a, 20 + (n - 1) * a, { color: '#dee2e6', sw: 1 });
    if (o.path) { const [x1, y1] = P(...start), [x2, y2] = P(o.path[0], start[1]), [x3, y3] = P(...o.path); s += D.arrow(x1, y1, x2, y2, { color: C.orange, sw: 3 }) + (o.path[1] !== start[1] ? D.arrow(x2, y2, x3, y3, { color: C.orange, sw: 3 }) : ''); }
    pts.forEach(([x, y, lb]) => { const [px, py] = P(x, y); s += `<circle cx="${px}" cy="${py}" r="9" fill="${C.blue}"/>` + D.text(px + 14, py - 12, lb, { size: 15, color: C.blue, halo: true }); });
    const [sx, sy] = P(...start);
    s += `<circle cx="${sx}" cy="${sy}" r="10" fill="${C.red}"/>` + D.text(sx + 14, sy - 12, '★', { size: 15, color: C.red, halo: true });
    return D.svg(20 * 2 + (n - 1) * a, 20 * 2 + (n - 1) * a, s, 300);
  };
  addSlides('g4-move', 0, [
    { title: '점의 이동', body: `${pointGrid([1, 4], [[4, 2, 'ㄱ']], { path: [4, 2] })}<p>빨간 점 ★을 <b>오른쪽으로 3칸</b>, <b>위쪽으로 2칸</b> 옮기면 점 ㄱ에 도착해요.</p>
      ${tip('점의 이동은 “어느 방향으로 몇 칸”을 말해야 정확하게 설명할 수 있어요.')}` },
  ]);
  mix('g4-move', [0, 1, 2, 3, 4], 0.35, () => {
    const sx = R(0, 3), sy = R(2, 5), dx = R(1, 6 - sx), dy = R(-sy, 6 - sy) || 1, tx = sx + dx, ty = sy + dy;
    const dirY = dy < 0 ? `위쪽으로 ${-dy}칸` : `아래쪽으로 ${dy}칸`;
    if (Math.random() < 0.5) {
      const others = [];
      for (const [x, y] of MT.shuffle([[sx + dy, sy + dx], [tx, sy - dy], [sx - dx < 0 ? tx - 1 : sx - dx, ty], [tx + 1 > 6 ? tx - 1 : tx + 1, ty]])) if (x >= 0 && x <= 6 && y >= 0 && y <= 6 && !(x === tx && y === ty) && !(x === sx && y === sy) && !others.some(o => o[0] === x && o[1] === y)) others.push([x, y]);
      for (let y = 0; others.length < 3 && y <= 6; y++) for (let x = 0; others.length < 3 && x <= 6; x++) if (!(x === tx && y === ty) && !(x === sx && y === sy) && !others.some(o => o[0] === x && o[1] === y) && Math.abs(x - tx) + Math.abs(y - ty) <= 3) others.push([x, y]);
      const pts = MT.shuffle([[tx, ty], ...others.slice(0, 3)]).map((p, i) => [...p, NAMES[i]]);
      const right = pts.find(p => p[0] === tx && p[1] === ty)[2];
      return { q: `★을 <b>오른쪽으로 ${dx}칸, ${dirY}</b> 옮기면 어느 점에 도착할까요?`, pic: pointGrid([sx, sy], pts), ...choice(`점 ${right}`, pts.map(p => `점 ${p[2]}`)),
        hint: '먼저 오른쪽으로 옮긴 다음, 위나 아래로 옮겨요. 손가락으로 칸을 세어 봐요.', steps: [`오른쪽으로 ${dx}칸`, `${dirY}`, `${pointGrid([sx, sy], [[tx, ty, right]], { path: [tx, ty] })}<b>점 ${right}</b>`] };
    }
    return num(`★을 점 ㄱ으로 옮기려면 <b>오른쪽으로 몇 칸</b> 옮겨야 할까요? (위아래로도 옮길 수 있어요)`, dx, '칸', '가로로 몇 칸 떨어져 있는지 세어요.', [`가로로 ${dx}칸, 세로로 ${Math.abs(dy)}칸 떨어져 있어요.`, `오른쪽으로 <b>${dx}칸</b>, ${dirY}`], pointGrid([sx, sy], [[tx, ty, 'ㄱ']]));
  });

  // ======================================================================
  // 5학년 약분과 통분: 분수와 소수의 관계 [6수01-12]
  // ======================================================================
  addSlides('g5-reduce', null, [
    { title: '분수를 소수로, 소수를 분수로', body: `${D.hundredGrid(75, C.blue)}${chain([f(3, 4), f(75, 100), '0.75'])}
      <p>분모를 10, 100, 1000으로 고치면 소수로 나타낼 수 있어요.</p>${chain(['0.6', f(6, 10), f(3, 5)])}<p>소수를 분수로 바꾼 다음 약분하면 간단해져요.</p>` },
    { title: '분수와 소수의 크기 비교', body: `<p>${f(2, 5)}와 0.3 중 더 큰 수는?</p>${chain([`${f(2, 5)} = ${f(4, 10)} = 0.4`, '0.4 &gt; 0.3'])}
      <p>분수를 소수로 바꾸거나, 소수를 분수로 바꾸어 같은 모양으로 만든 다음 비교해요.</p>${tip(`자주 쓰는 수를 기억해 두면 편해요: ${f(1, 2)} = 0.5, ${f(1, 4)} = 0.25, ${f(1, 5)} = 0.2`)}` },
  ]);
  const DEC = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [3, 25], [1, 50], [9, 50]];
  mix('g5-reduce', [1, 2, 3, 4], 0.35, () => {
    const [n, d] = pick(DEC), v = round(n / d, 4), k = 100 / d;
    const k2 = Number.isInteger(k) ? k : 10 / d;
    if (Math.random() < 0.5) return num(`${f(n, d)}를 소수로 나타내 보세요.`, v, '', '분모를 10이나 100으로 만들어 봐요.', [`${f(`${n} × ${k2}`, `${d} × ${k2}`)} = ${f(n * k2, d * k2)}`, `= <b>${v}</b>`]);
    let other; do { other = R(1, 9) / 10 + (Math.random() < 0.5 ? R(0, 9) / 100 : 0); other = round(other, 2); } while (other === v);
    const F = f(n, d), choices = MT.shuffle([F, String(other)]);
    return { q: '더 큰 수를 골라 보세요.', type: 'choice', choices, answer: choices.indexOf(v > other ? F : String(other)),
      hint: '분수를 소수로 바꾸어 비교해요.', steps: [`${F} = ${v}`, `${v}와 ${other} 비교`, `더 큰 수: <b>${v > other ? F : other}</b>`] };
  });

  // ======================================================================
  // 5학년 다각형의 둘레와 넓이: 둘레, 넓이 단위, 마름모 [6수03-11, 12, 14]
  // ======================================================================
  const rhombus = (p, q, lab) => D.shape([[p / 2, 0], [p, q / 2], [p / 2, q], [0, q / 2]], { w: 260, h: 200, extra: Q => D.line(Q[0][0], Q[0][1], Q[2][0], Q[2][1], { dash: '6 4', color: C.red }) + D.line(Q[1][0], Q[1][1], Q[3][0], Q[3][1], { dash: '6 4', color: C.blue }) +
    (lab ? D.text((Q[1][0] + Q[3][0]) / 2 + 30, Q[1][1] + 14, `${p} cm`, { size: 14, color: C.blue, halo: true }) + D.text(Q[0][0] + 22, (Q[0][1] + Q[2][1]) / 2 - 24, `${q} cm`, { size: 14, color: C.red, halo: true }) : '') });
  addSlides('g5-area', 0, [
    { title: '평면도형의 둘레', body: `${D.shape([[0, 0], [5, 0], [5, 3], [0, 3]], { w: 260, h: 170, side: ['5 cm', '3 cm', '5 cm', '3 cm'] })}<p>도형을 한 바퀴 빙 둘러싼 길이를 <b>둘레</b>라고 해요.</p>
      ${chain(['직사각형의 둘레 = (가로 + 세로) × 2', '(5 + 3) × 2 = 16 cm'])}${tip('정다각형의 둘레 = 한 변 × 변의 수 (정사각형은 한 변 × 4)')}` },
  ]);
  addSlides('g5-area', 7, [
    { title: '마름모의 넓이', body: `${rhombus(6, 4, true)}<p>마름모를 둘러싸는 직사각형을 그리면, 마름모는 그 직사각형의 <b>절반</b>이에요.</p>
      ${big('마름모의 넓이 = 한 대각선 × 다른 대각선 ÷ 2')}<p>6 × 4 ÷ 2 = <b>12 cm²</b></p>` },
    { title: '넓이의 단위', body: `${D.table(['단위', '뜻', '관계'], [['1 cm²', '한 변이 1 cm인 정사각형', ''], ['1 m²', '한 변이 1 m인 정사각형', '1 m² = 10000 cm²'], ['1 km²', '한 변이 1 km인 정사각형', '1 km² = 1000000 m²']])}
      <p>1 m = 100 cm이니까 1 m² = 100 cm × 100 cm = <b>10000 cm²</b>예요.</p>${tip('교실 바닥은 m², 마을이나 도시처럼 넓은 땅은 km²로 나타내요.')}` },
  ]);
  mix('g5-area', [0, 1, 2, 3, 4], 0.4, lvl => {
    const k = lvl <= 1 ? 0 : R(0, 2);
    if (k === 0) { if (Math.random() < 0.5) { const w = R(4, 15), h = R(2, w - 1);
      return num('직사각형의 둘레는 몇 cm일까요?', 2 * (w + h), 'cm', '둘레 = (가로 + 세로) × 2', [`(${w} + ${h}) × 2`, `= ${w + h} × 2 = <b>${2 * (w + h)} cm</b>`], D.shape([[0, 0], [w, 0], [w, h], [0, h]], { w: 260, h: 170, side: [`${w} cm`, `${h} cm`, '', ''] })); }
      const n = pick([3, 5, 6, 8]), s = R(3, 12), NM = { 3: '정삼각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형' }[n];
      return num(`한 변이 ${s} cm인 ${NM}의 둘레는 몇 cm일까요?`, n * s, 'cm', '정다각형은 변의 길이가 모두 같아요.', [`변이 ${n}개`, `${s} × ${n} = <b>${n * s} cm</b>`], D.shape(D.regPts(n, 1), { w: 180, h: 160 })); }
    if (k === 1) { let p, q; do { p = R(3, 12); q = R(2, 10); } while ((p * q) % 2);
      return num('마름모의 넓이는 몇 cm²일까요?', (p * q) / 2, 'cm²', '마름모의 넓이 = 한 대각선 × 다른 대각선 ÷ 2', [`대각선: ${p} cm, ${q} cm`, `${p} × ${q} ÷ 2 = <b>${(p * q) / 2} cm²</b>`], rhombus(p, q, true)); }
    if (Math.random() < 0.5) { const m = R(2, 9); return num(`${m} m²는 몇 cm²일까요?`, m * 10000, 'cm²', '1 m² = 10000 cm²', [`1 m² = 100 cm × 100 cm = 10000 cm²`, `${m} × 10000 = <b>${fmt(m * 10000)} cm²</b>`]); }
    const k2 = R(2, 9); return num(`${k2} km²는 몇 m²일까요?`, k2 * 1000000, 'm²', '1 km² = 1000 m × 1000 m', [`1 km² = 1000000 m²`, `${k2} × 1000000 = <b>${fmt(k2 * 1000000)} m²</b>`]);
  });
})();
