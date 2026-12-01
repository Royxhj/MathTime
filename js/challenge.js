// 도전 단계 문제: 단원마다 여러 단계를 거쳐 푸는 생활 응용 문제
(() => {
  const { R, pick, j, f, mf, choice, distinct, fmt, round, gcd, lcm, chain } = MT, D = MT.D, C = D.C;
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const show = (n, d) => { [n, d] = simp(n, d); if (d === 1) return String(n); const w = Math.floor(n / d); return w ? mf(w, n % d, d) : f(n, d); };
  const fracAns = (n, d) => { [n, d] = simp(n, d); if (d === 1) return { type: 'number', answer: n }; if (n > d) return { type: 'mixed', answer: [Math.floor(n / d), n % d, d] }; return { type: 'fraction', answer: [n, d] }; };
  const num = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });

  MT.challenge = {
    // ---------------- 2학년 ----------------
    'g2-addsub': () => { const a = R(30, 60), b = R(12, a - 10), c = R(11, 39);
      return num(`버스에 ${a}명이 타고 있었어요. 정류장에서 ${b}명이 내리고 ${c}명이 탔어요. 지금 버스에는 몇 명이 있을까요?`, a - b + c, '명', '내린 사람은 빼고, 탄 사람은 더해요. 앞에서부터 차례로!',
        [`내린 뒤: ${a} − ${b} = ${a - b}명`, `탄 뒤: ${a - b} + ${c} = <b>${a - b + c}명</b>`]); },
    'g2-mul': () => { const a = R(3, 9), b = R(3, 9), c = R(2, a * b - 5);
      return num(`초콜릿이 한 줄에 ${a}개씩 ${b}줄 있어요. 그중 ${c}개를 먹었다면 남은 초콜릿은 몇 개일까요?`, a * b - c, '개', '먼저 처음에 있던 초콜릿 수를 곱셈으로 구해요.',
        [`처음: ${a} × ${b} = ${a * b}개`, `남은 것: ${a * b} − ${c} = <b>${a * b - c}개</b>`], D.groups(b, a, '🍫', { size: 18 })); },
    'g2-num3': () => { const a = R(1, 7), b = R(10, 19), c = R(0, 9), n = a * 100 + b * 10 + c;
      return num(`100이 ${a}개, 10이 ${b}개, 1이 ${c}개인 수는 얼마일까요?`, n, '', '10이 10개면 100이에요. 10이 ' + b + '개를 먼저 나누어 봐요.',
        [`10이 ${b}개 = ${b * 10} = 100이 1개, 10이 ${b - 10}개`, `100이 ${a + 1}개, 10이 ${b - 10}개, 1이 ${c}개`, `<b>${n}</b>`]); },
    'g2-shape': () => { const a = R(2, 6), b = R(2, 6);
      return num(`삼각형 ${a}개와 사각형 ${b}개가 있어요. 꼭짓점은 모두 몇 개일까요?`, 3 * a + 4 * b, '개', '삼각형은 꼭짓점이 3개, 사각형은 4개예요.',
        [`삼각형: 3 × ${a} = ${3 * a}`, `사각형: 4 × ${b} = ${4 * b}`, `${3 * a} + ${4 * b} = <b>${3 * a + 4 * b}개</b>`]); },
    'g2-cm': () => { const a = R(40, 90), b = R(10, 25), c = R(5, a - b - 5);
      return num(`${a} cm인 끈에서 ${b} cm와 ${c} cm를 잘라 썼어요. 남은 끈은 몇 cm일까요?`, a - b - c, 'cm', '잘라 쓴 길이를 차례로 빼요.',
        [`${a} − ${b} = ${a - b}`, `${a - b} − ${c} = <b>${a - b - c} cm</b>`]); },
    'g2-classify': () => { const r = R(4, 9), b = R(1, r - 1), y = R(1, 6);
      return num(`빨간 구슬 ${r}개, 파란 구슬 ${b}개, 노란 구슬 ${y}개가 있어요. 빨간 구슬은 파란 구슬보다 몇 개 더 많을까요?`, r - b, '개', '빨간 구슬 수에서 파란 구슬 수를 빼요. 노란 구슬은 필요 없어요!',
        [`빨간 ${r}개, 파란 ${b}개`, `${r} − ${b} = <b>${r - b}개</b>`], D.dots([...Array(r).fill(C.red), ...Array(b).fill(C.blue), ...Array(y).fill(C.yellow)])); },
    'g2-mulintro': () => { const a = R(2, 5), b = R(2, 5), c = R(2, 9);
      return num(`${a}의 ${b}배보다 ${c} 큰 수는 얼마일까요?`, a * b + c, '', '먼저 몇 배를 구하고, 그다음 더해요.', [`${a}의 ${b}배: ${a} × ${b} = ${a * b}`, `${a * b} + ${c} = <b>${a * b + c}</b>`]); },
    'g2-num4': () => { const a = R(1, 6), b = R(10, 15), c = R(1, 9);
      return num(`1000원짜리 지폐 ${a}장, 100원짜리 동전 ${b}개, 10원짜리 동전 ${c}개가 있어요. 모두 얼마일까요?`, a * 1000 + b * 100 + c * 10, '원', '100원 10개는 1000원이에요.',
        [`100원 ${b}개 = ${b * 100}원`, `${a * 1000} + ${b * 100} + ${c * 10}`, `= <b>${fmt(a * 1000 + b * 100 + c * 10)}원</b>`]); },
    'g2-meter': () => { const c = R(10, 60), k = R(2, 4);
      return num(`1 m ${c} cm인 막대 ${k}개를 겹치지 않게 이었어요. 전체 길이는 몇 cm일까요?`, (100 + c) * k, 'cm', '1 m ' + c + ' cm를 먼저 cm로 바꿔요.', [`1 m ${c} cm = ${100 + c} cm`, `${100 + c} × ${k} = <b>${(100 + c) * k} cm</b>`]); },
    'g2-time': () => { const h = R(1, 9), m = R(3, 10) * 5, add = R(4, 9) * 10, t = h * 60 + m + add;
      return { q: `${h}시 ${m}분부터 ${add}분 동안 공부했어요. 공부를 끝낸 시각은 몇 시 몇 분일까요?`, type: 'multi', fields: ['시', '분'], answer: [Math.floor(t / 60), t % 60], pic: D.clock(h, m),
        hint: '60분이 넘으면 1시간이 지난 거예요.', steps: [`${m} + ${add} = ${m + add}분`, m + add >= 60 ? `${m + add}분 = ${Math.floor((m + add) / 60)}시간 ${(m + add) % 60}분` : '60분이 넘지 않아요.', `<b>${Math.floor(t / 60)}시 ${t % 60}분</b>`] }; },
    'g2-table': () => { let v; do { v = [R(1, 7), R(1, 7), R(1, 7), R(1, 7)]; } while (new Set(v).size < 4); const L = ['사과', '바나나', '포도', '딸기'];
      return num('가장 많은 학생이 좋아하는 과일과 가장 적은 학생이 좋아하는 과일의 학생 수 차이는 몇 명일까요?', Math.max(...v) - Math.min(...v), '명', '가장 높은 ○와 가장 낮은 ○를 찾아요.',
        [`가장 많은 것: ${L[v.indexOf(Math.max(...v))]} ${Math.max(...v)}명`, `가장 적은 것: ${L[v.indexOf(Math.min(...v))]} ${Math.min(...v)}명`, `${Math.max(...v)} − ${Math.min(...v)} = <b>${Math.max(...v) - Math.min(...v)}명</b>`], D.oGraph(L, v)); },
    'g2-pattern': () => { const a = R(2, 9), d = R(2, 6);
      return num(`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … 처럼 커지는 규칙이에요. <b>10번째</b> 수는 얼마일까요?`, a + 9 * d, '', `${d}씩 커지는 규칙이에요. 1번째에서 10번째까지는 ${d}를 몇 번 더할까요?`,
        [`${d}씩 커져요.`, `10번째 = 1번째 수 + ${d} × 9`, `${a} + ${d * 9} = <b>${a + 9 * d}</b>`]); },
    // ---------------- 3학년 ----------------
    'g3-addsub3': () => { const a = R(300, 600), b = R(150, 399), c = R(100, a + b - 100);
      return num(`과수원에서 사과를 오전에 ${a}개, 오후에 ${b}개 땄어요. 그중 ${c}개를 팔았다면 남은 사과는 몇 개일까요?`, a + b - c, '개', '딴 사과를 먼저 모두 더한 다음 판 것을 빼요.', [`${a} + ${b} = ${a + b}`, `${a + b} − ${c} = <b>${a + b - c}개</b>`]); },
    'g3-div': () => { const b = R(3, 6), q = R(3, 8), k = R(2, 4);
      return num(`구슬 ${b * q}개를 ${b}명이 똑같이 나누어 가졌어요. 민지는 자기가 받은 구슬의 ${k}배만큼 더 사고 싶어요. 민지가 더 사야 하는 구슬은 몇 개일까요?`, q * k, '개', '먼저 한 명이 받은 구슬 수를 구해요.', [`한 명: ${b * q} ÷ ${b} = ${q}개`, `${q}의 ${k}배: ${q} × ${k} = <b>${q * k}개</b>`]); },
    'g3-frac': () => { const d = pick([6, 8, 10, 12]), a = R(1, d / 2 - 1), b = R(1, d - a - 1);
      return { q: `피자를 똑같이 ${d}조각으로 나누었어요. 형이 ${a}조각, 동생이 ${b}조각 먹었어요. 남은 피자는 전체의 얼마인지 분수로 나타내 보세요.`, type: 'fraction', answer: [d - a - b, d], pic: D.pie(d, Array.from({ length: d }, (_, i) => (i < a ? C.blue : i < a + b ? C.orange : null)), { r: 70 }),
        hint: '먹은 조각을 모두 빼면 남은 조각 수를 알 수 있어요.', steps: [`먹은 조각: ${a} + ${b} = ${a + b}`, `남은 조각: ${d} − ${a + b} = ${d - a - b}`, `<b>${f(d - a - b, d)}</b>`] }; },
    'g3-plane': () => { const s = R(3, 12);
      return num(`한 변이 ${s} cm인 정사각형 2개를 이어 붙여 직사각형을 만들었어요. 직사각형의 네 변의 길이의 합은 몇 cm일까요?`, 6 * s, 'cm', '직사각형의 가로는 정사각형 한 변의 2배예요.',
        [`가로 ${2 * s} cm, 세로 ${s} cm`, `(${2 * s} + ${s}) × 2 = <b>${6 * s} cm</b>`], D.shape([[0, 0], [2, 0], [2, 1], [0, 1]], { w: 240, h: 140, extra: Q => D.line((Q[0][0] + Q[1][0]) / 2, Q[0][1], (Q[2][0] + Q[3][0]) / 2, Q[2][1], { dash: '5 4' }) })); },
    'g3-mul1': () => { const a = R(12, 35), b = R(3, 6), c = R(12, 35), d = R(2, 5);
      return num(`지우개는 한 상자에 ${a}개씩 ${b}상자, 자는 한 묶음에 ${c}개씩 ${d}묶음 있어요. 지우개와 자는 모두 몇 개일까요?`, a * b + c * d, '개', '지우개 수와 자 수를 각각 곱셈으로 구해서 더해요.',
        [`지우개: ${a} × ${b} = ${a * b}`, `자: ${c} × ${d} = ${c * d}`, `${a * b} + ${c * d} = <b>${a * b + c * d}개</b>`]); },
    'g3-lentime': () => { const a = R(600, 1400), b = R(500, 1500), t = a + b;
      return { q: `집에서 학교까지 ${a} m, 학교에서 도서관까지 ${b} m예요. 집에서 학교를 거쳐 도서관까지 가는 거리는 몇 km 몇 m일까요?`, type: 'multi', fields: ['km', 'm'], answer: [Math.floor(t / 1000), t % 1000],
        hint: '두 거리를 더한 다음 1000 m를 1 km로 바꿔요.', steps: [`${a} + ${b} = ${t} m`, `${t} m = <b>${Math.floor(t / 1000)} km ${t % 1000} m</b>`] }; },
    'g3-mul2': () => { const a = R(12, 45), b = R(12, 30), c = R(10, a * b - 10);
      return num(`한 상자에 귤이 ${a}개씩 ${b}상자 있어요. 그중 ${c}개를 팔았다면 남은 귤은 몇 개일까요?`, a * b - c, '개', '처음 귤의 수를 곱셈으로 구해요.', [`${a} × ${b} = ${a * b}`, `${a * b} − ${c} = <b>${a * b - c}개</b>`]); },
    'g3-divrem': () => { const b = R(4, 8), q = R(4, 9), r = R(1, b - 1), n = b * q + r;
      return num(`학생 ${n}명이 보트를 타려고 해요. 보트 한 척에 ${b}명씩 탈 수 있다면, 모두 타려면 보트는 적어도 몇 척 필요할까요?`, q + 1, '척', '나머지 학생들도 보트가 필요해요!', [`${n} ÷ ${b} = ${q} … ${r}`, `${q}척에 다 타고 ${r}명이 남아요. 남은 학생도 타야 하니 1척 더!`, `${q} + 1 = <b>${q + 1}척</b>`]); },
    'g3-circle': () => { const r = R(2, 9);
      return num(`큰 원 안에 반지름이 ${r} cm인 작은 원 2개가 꼭 맞게 들어 있어요. 큰 원의 지름은 몇 cm일까요?`, 4 * r, 'cm', '큰 원의 지름에는 작은 원의 지름이 2개 들어가요.',
        [`작은 원의 지름: ${r} × 2 = ${2 * r} cm`, `큰 원의 지름: ${2 * r} × 2 = <b>${4 * r} cm</b>`], D.svg(200, 200, `<circle cx="100" cy="100" r="90" fill="#fff4e6" stroke="${C.ink}" stroke-width="3"/><circle cx="55" cy="100" r="45" fill="#d0ebff" stroke="${C.ink}" stroke-width="2"/><circle cx="145" cy="100" r="45" fill="#d0ebff" stroke="${C.ink}" stroke-width="2"/>`, 180)); },
    'g3-frac2': () => { const n = pick([12, 18, 24]), a = pick([2, 3]), m = pick([10, 15, 20]), b = 5;
      const x = (n / a) * (a - 1), y = (m / b) * 2;
      return num(`${n}의 ${f(a - 1, a)}와 ${m}의 ${f(2, b)}를 더하면 얼마일까요?`, x + y, '', '각각 분수만큼을 구한 다음 더해요.', [`${n}의 ${f(a - 1, a)}: ${n} ÷ ${a} × ${a - 1} = ${x}`, `${m}의 ${f(2, b)}: ${m} ÷ ${b} × 2 = ${y}`, `${x} + ${y} = <b>${x + y}</b>`]); },
    'g3-volwt': () => { const l = R(1, 3), m = R(1, 9) * 100, drink = R(2, 8) * 100, add = R(1, 6) * 100, t = l * 1000 + m - drink + add;
      return num(`물통에 물이 ${l} L ${m} mL 있었어요. ${drink} mL를 마시고 ${add} mL를 더 부었어요. 지금 물은 몇 mL일까요?`, t, 'mL', '먼저 L를 mL로 바꾸면 계산하기 쉬워요.', [`${l} L ${m} mL = ${l * 1000 + m} mL`, `${l * 1000 + m} − ${drink} + ${add}`, `= <b>${t} mL</b>`]); },
    'g3-data': () => { let v; do { v = [R(11, 48), R(11, 48), R(11, 48), R(11, 48)]; } while (new Set(v).size < 4); const T = ['가', '나', '다', '라'];
      return num('사과를 가장 많이 딴 마을과 가장 적게 딴 마을의 차이는 몇 상자일까요?', Math.max(...v) - Math.min(...v), '상자', '큰 그림(10상자)부터 비교해서 가장 많은 곳과 적은 곳을 찾아요.',
        [`가장 많은 곳: ${Math.max(...v)}상자, 가장 적은 곳: ${Math.min(...v)}상자`, `${Math.max(...v)} − ${Math.min(...v)} = <b>${Math.max(...v) - Math.min(...v)}상자</b>`], D.pictureGraph(T.map((t, i) => [`${t} 마을`, v[i]]), { icon: '🍎', head: '마을', headV: '사과 수', unit: '상자' })); },
    // ---------------- 4학년 ----------------
    'g4-angle': () => { const h = R(1, 5);
      return num(`시계가 ${h}시를 가리킬 때, 긴바늘과 짧은바늘이 이루는 작은 쪽의 각도는 몇 도일까요?`, h * 30, '°', '시계 한 바퀴는 360°, 숫자는 12개예요. 숫자 한 칸은 몇 도일까요?', [`숫자 한 칸: 360° ÷ 12 = 30°`, `${h}시: 두 바늘 사이에 ${h}칸`, `30° × ${h} = <b>${h * 30}°</b>`], D.clock(h, 0)); },
    'g4-fracadd': () => { const n = R(6, 12), a = R(2, n - 2), b = R(1, n - a), c = R(1, a + b - 1);
      return { q: `물통에 물이 ${f(a, n)} L 있었어요. ${f(b, n)} L를 더 붓고 ${f(c, n)} L를 마셨어요. 남은 물은 몇 L일까요?`, ...fracAns(a + b - c, n), unit: 'L', hint: '분모가 같으니 분자끼리 차례로 더하고 빼요.',
        steps: [`${f(a, n)} + ${f(b, n)} = ${f(a + b, n)}`, `${f(a + b, n)} − ${f(c, n)} = ${f(a + b - c, n)}`, `<b>${show(a + b - c, n)} L</b>`] }; },
    'g4-bignum': () => { const x = R(100000, 899999), k = R(3, 6), y = x + k * 10000;
      return num(`어떤 수에서 10000씩 ${k}번 뛰어 세었더니 ${y}가 되었어요. 어떤 수는 얼마일까요?`, x, '', '거꾸로 생각해요. 10000씩 ' + k + '번 거꾸로 뛰어 세요.', [`10000씩 ${k}번 = ${k * 10000}`, `${y} − ${k * 10000} = <b>${x}</b>`]); },
    'g4-muldiv': () => { const price = R(120, 480), n = R(12, 25), pay = Math.ceil((price * n) / 10000) * 10000;
      return num(`한 개에 ${price}원인 공책을 ${n}권 사고 ${fmt(pay)}원을 냈어요. 거스름돈은 얼마일까요?`, pay - price * n, '원', '먼저 공책값을 곱셈으로 구해요.', [`공책값: ${price} × ${n} = ${fmt(price * n)}원`, `${fmt(pay)} − ${fmt(price * n)} = <b>${fmt(pay - price * n)}원</b>`]); },
    'g4-move': () => {
      const H = MT.H.g4, sh = pick(H.SHAPES), key = cs => JSON.stringify(cs.map(c => c.slice(0, 2)).sort());
      const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
      const target = norm(H.T.flipH(H.T.rot90(sh)));
      const pool = [H.T.rot90(sh), H.T.rot180(sh), H.T.flipH(sh), H.T.flipV(sh), H.T.rot270(sh), sh].map(norm);
      const opts = [target];
      for (const c of MT.shuffle(pool)) if (!opts.some(o => key(o) === key(c)) && opts.length < 4) opts.push(c);
      const all = MT.shuffle(opts);
      return { q: '왼쪽 도형을 <b>시계 방향으로 90° 돌린 다음, 오른쪽으로 뒤집은</b> 모양을 골라 보세요.', pic: H.pic(sh), type: 'choice', choices: all.map(c => H.pic(c, C.orange)), answer: all.findIndex(c => key(c) === key(target)),
        hint: '한 번에 하나씩! 먼저 돌린 모양을 떠올리고, 그다음 좌우를 바꿔요.', steps: [`90° 돌리기: ${H.pic(H.T.rot90(sh), C.green)}`, `오른쪽으로 뒤집기: ${H.pic(target, C.orange)}`] }; },
    'g4-bar': () => { let v; do { v = [R(2, 9), R(2, 9), R(2, 9), R(2, 9)]; } while (new Set(v).size < 4); const L = ['축구', '야구', '농구', '수영'], k = R(0, 3), tot = v.reduce((a, b) => a + b);
      return num(`조사한 학생은 모두 ${tot}명이에요. 그래프에서 ${L[k]} 막대가 지워졌어요. ${MT.j(L[k], '을/를')} 좋아하는 학생은 몇 명일까요?`, v[k], '명', '전체에서 보이는 막대의 수를 모두 빼요.',
        [`보이는 막대의 합: ${v.filter((_, i) => i !== k).join(' + ')} = ${tot - v[k]}`, `${tot} − ${tot - v[k]} = <b>${v[k]}명</b>`], D.barGraph(L, v.map((x, i) => (i === k ? 0 : x)), { unit: '명', max: 10 })); },
    'g4-pattern': () => { const n = R(6, 12);
      return num(`첫째 모양은 사각형 1개, 둘째 모양은 4개, 셋째 모양은 9개예요. 같은 규칙으로 사각형이 <b>${n * n}개</b>인 모양은 몇째 모양일까요?`, n, '째', '□째 모양의 사각형 수 = □ × □예요.', [`□ × □ = ${n * n}`, `${n} × ${n} = ${n * n}`, `<b>${n}째</b>`], MT.row(MT.H.g4.sqFig(1, 'sq'), MT.H.g4.sqFig(2, 'sq'), MT.H.g4.sqFig(3, 'sq'))); },
    'g4-tri': () => { let a, b; do { a = R(5, 15); b = R(3, 2 * a - 1); } while (a === b || (2 * a + b) % 3);
      return num(`두 변이 ${a} cm, 나머지 한 변이 ${b} cm인 이등변삼각형이 있어요. 이 삼각형과 세 변의 길이의 합이 같은 정삼각형의 한 변은 몇 cm일까요?`, (2 * a + b) / 3, 'cm', '먼저 이등변삼각형의 둘레를 구해요.', [`둘레: ${a} + ${a} + ${b} = ${2 * a + b} cm`, `정삼각형 한 변: ${2 * a + b} ÷ 3 = <b>${(2 * a + b) / 3} cm</b>`]); },
    'g4-decimal': () => { const a = R(150, 499) / 100, b = R(11, 49) / 10, c = R(50, 199) / 100, ans = round(a + b - c, 2);
      return num(`주스가 ${a} L 있었어요. ${b} L를 더 사 오고 ${c} L를 마셨어요. 남은 주스는 몇 L일까요?`, ans, 'L', '소수점을 맞추어 차례로 더하고 빼요.', [`${a} + ${b} = ${round(a + b, 2)}`, `${round(a + b, 2)} − ${c} = <b>${ans}</b>`]); },
    'g4-quad': () => { const x = 5 * R(10, 26);
      return num(`평행사변형의 한 각이 ${x}°예요. 나머지 세 각의 크기의 합은 몇 도일까요?`, 360 - x, '°', '사각형 네 각의 합은 360°예요.', [`네 각의 합: 360°`, `360° − ${x}° = <b>${360 - x}°</b>`], D.polyAngles([x, 180 - x, x, 180 - x], { labels: [`${x}°`, '', '', ''] })); },
    'g4-line': () => { let v; do { v = [R(10, 20)]; for (let k = 1; k < 6; k++) v.push(Math.max(2, v[k - 1] + R(-5, 3))); } while (new Set(v.slice(1).map((x, k) => x - v[k])).size < 4 || Math.min(...v.slice(1).map((x, k) => x - v[k])) >= 0 || v.slice(1).map((x, k) => x - v[k]).filter(x => x === Math.min(...v.slice(1).map((y, i) => y - v[i]))).length > 1);
      const H = ['9시', '10시', '11시', '12시', '1시', '2시'], diffs = v.slice(1).map((x, k) => x - v[k]), mn = Math.min(...diffs), k = diffs.indexOf(mn);
      return num('기온이 가장 많이 내려간 때는 한 시간 동안 몇 °C 내려갔을까요?', -mn, '°C', '선이 가장 가파르게 내려간 곳을 찾아요.', [`${H[k]} ${v[k]}°C → ${H[k + 1]} ${v[k + 1]}°C`, `${v[k]} − ${v[k + 1]} = <b>${-mn}°C</b>`], D.lineGraph(H, v, { unit: '°C', step: 2 })); },
    'g4-polygon': () => { const n = pick([5, 6, 8, 9, 10, 12]), a = (180 * (n - 2)) / n;
      return num(`한 각의 크기가 ${a}°인 정다각형이 있어요. 이 정다각형의 변은 몇 개일까요?`, n, '개', '정□각형의 한 각 = 180° × (□ − 2) ÷ □. 하나씩 넣어 봐요.', [`정${n}각형: 180° × ${n - 2} ÷ ${n} = ${a}°`, `변은 <b>${n}개</b>`]); },
    // ---------------- 5학년 ----------------
    'g5-mixed': () => { const a = R(5, 12) * 100, b = R(2, 5), c = R(2, 6) * 100, d = R(2, 6), pay = Math.ceil((a * b + c * d) / 5000) * 5000;
      return num(`${a}원짜리 공책 ${b}권과 ${c}원짜리 연필 ${d}자루를 사고 ${fmt(pay)}원을 냈어요. 거스름돈은 얼마일까요? (하나의 식으로 생각해 봐요)`, pay - (a * b + c * d), '원', `${fmt(pay)} − (${a} × ${b} + ${c} × ${d})`, [`식: ${fmt(pay)} − (${a} × ${b} + ${c} × ${d})`, `괄호 안: ${a * b} + ${c * d} = ${a * b + c * d}`, `${fmt(pay)} − ${a * b + c * d} = <b>${fmt(pay - (a * b + c * d))}원</b>`]); },
    'g5-divisor': () => { const g = R(3, 9); let x, y; do { x = R(2, 7); y = R(2, 7); } while (gcd(x, y) !== 1 || x === y);
      return num(`사과 ${g * x}개와 배 ${g * y}개를 남김없이 똑같이 나누어 주려고 해요. 최대 몇 명에게 나누어 줄 수 있을까요?`, g, '명', '두 수를 모두 나누어떨어지게 하는 가장 큰 수 → 최대공약수!', [`${g * x}와 ${g * y}의 최대공약수를 구해요.`, `공약수 중 가장 큰 수: <b>${g}</b> → ${g}명`, `한 명은 사과 ${x}개, 배 ${y}개를 받아요.`]); },
    'g5-corr': () => { const k = R(2, 6), c = R(1, 5), n = R(10, 30);
      return num(`□와 △ 사이의 대응 관계를 찾아, □가 ${n}일 때 △를 구해 보세요.`, k * n + c, '', '□가 1 커질 때 △는 얼마씩 커지나요? 그다음 남는 수를 찾아요.',
        [`□가 1 커질 때 △는 ${k}씩 커져요.`, `△ = □ × ${k} + ${c}`, `${n} × ${k} + ${c} = <b>${k * n + c}</b>`], D.table(['□', 1, 2, 3, 4], [['△', k + c, 2 * k + c, 3 * k + c, 4 * k + c]])); },
    'g5-reduce': () => { let a, b; do { b = R(3, 9); a = R(1, b - 1); } while (gcd(a, b) !== 1); const k = R(3, 8), S = (a + b) * k;
      return { q: `기약분수로 나타내면 ${f(a, b)}이고, 분모와 분자의 합이 ${S}인 분수를 구해 보세요.`, type: 'fraction', answer: [a * k, b * k], exact: true,
        hint: `${f(a, b)}와 크기가 같은 분수는 분모와 분자에 같은 수를 곱해 만들어요.`, steps: [`${f(a, b)}의 분모와 분자의 합: ${a + b}`, `${S} ÷ ${a + b} = ${k} → ${k}를 곱해요.`, `<b>${f(a * k, b * k)}</b>`] }; },
    'g5-fracadd2': () => { const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [5, 6]]), x = R(1, a - 1), y = R(1, b - 1), w1 = R(2, 4), w2 = R(1, 2);
      const L = lcm(a, b), tot = (w1 * L + (x * L) / a) + (w2 * L + (y * L) / b) - L;
      return { q: `${w1}${f(x, a)} m인 끈과 ${w2}${f(y, b)} m인 끈을 이었더니 이은 부분이 1 m 겹쳤어요. 이은 끈의 전체 길이는 몇 m일까요?`, ...fracAns(tot, L), unit: 'm', hint: '두 끈의 길이를 더한 다음, 겹친 1 m를 빼요.',
        steps: [`${w1}${f(x, a)} + ${w2}${f(y, b)} = ${show(tot + L, L)}`, `${show(tot + L, L)} − 1 = <b>${show(tot, L)} m</b>`] }; },
    'g5-area': () => { const w = R(4, 12), P = 2 * (w + R(3, 10)), h = P / 2 - w;
      return num(`네 변의 길이의 합이 ${P} cm이고 가로가 ${w} cm인 직사각형의 넓이는 몇 cm²일까요?`, w * h, 'cm²', '먼저 세로를 구해요. (가로 + 세로) × 2 = 둘레', [`가로 + 세로 = ${P} ÷ 2 = ${P / 2}`, `세로 = ${P / 2} − ${w} = ${h}`, `넓이: ${w} × ${h} = <b>${w * h} cm²</b>`]); },
    'g5-range': () => { const h = R(2, 9) * 100;
      return num(`어떤 자연수를 반올림하여 백의 자리까지 나타내면 ${h}이에요. 어떤 자연수 중에서 <b>가장 큰 수</b>는 무엇일까요?`, h + 49, '', '십의 자리 숫자가 5 이상이면 올림, 4 이하면 버림이에요.', [`반올림해서 ${h}이 되는 수: ${h - 50} 이상 ${h + 50} 미만`, `가장 큰 자연수: <b>${h + 49}</b>`]); },
    'g5-fracmul': () => { const b = pick([3, 4, 5]), d = pick([2, 3, 4]), n = b * d * R(2, 6), a = R(1, b - 1), c = R(1, d - 1);
      const read1 = (n * a) / b, rest = n - read1, read2 = (rest * c) / d;
      return num(`${n}쪽짜리 책이 있어요. 첫날 전체의 ${f(a, b)}를 읽고, 둘째 날에는 남은 쪽수의 ${f(c, d)}를 읽었어요. 둘째 날 읽은 쪽수는 몇 쪽일까요?`, read2, '쪽', '둘째 날은 “남은 쪽수”의 분수만큼이에요.', [`첫날: ${n} × ${f(a, b)} = ${read1}쪽`, `남은 쪽수: ${n} − ${read1} = ${rest}쪽`, `둘째 날: ${rest} × ${f(c, d)} = <b>${read2}쪽</b>`]); },
    'g5-congsym': () => { const a = R(3, 9), s = R(5, 12);
      return num(`선대칭도형인 이등변삼각형에서 대칭축이 밑변을 둘로 나누었어요. 나누어진 한쪽이 ${a} cm, 길이가 같은 두 변이 각각 ${s} cm일 때 세 변의 길이의 합은 몇 cm일까요?`, 2 * a + 2 * s, 'cm', '대칭축은 밑변을 똑같이 둘로 나누어요.', [`밑변: ${a} × 2 = ${2 * a} cm`, `${2 * a} + ${s} + ${s} = <b>${2 * a + 2 * s} cm</b>`]); },
    'g5-decmul': () => { const a = R(12, 39) / 10, b = R(15, 45) / 10, ans = round(a * b, 3);
      return num(`1 m의 무게가 ${a} kg인 철근이 있어요. 이 철근 ${b} m의 무게는 몇 kg일까요?`, ans, 'kg', '1 m의 무게 × 길이', [`${a} × ${b}`, `자연수처럼: ${Math.round(a * 10)} × ${Math.round(b * 10)} = ${Math.round(a * 10) * Math.round(b * 10)}`, `소수점 아래 2자리 → <b>${ans} kg</b>`]); },
    'g5-cuboid': () => { let a, b, c; do { a = R(3, 12); b = R(2, 10); c = R(2, 9); } while ((a + b + c) % 3);
      return num(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체와 모든 모서리 길이의 합이 같은 정육면체가 있어요. 정육면체의 한 모서리는 몇 cm일까요?`, (a + b + c) / 3, 'cm', '직육면체 모서리 길이의 합을 먼저 구하고, 정육면체 모서리 12개로 나눠요.', [`직육면체: (${a} + ${b} + ${c}) × 4 = ${4 * (a + b + c)} cm`, `정육면체 한 모서리: ${4 * (a + b + c)} ÷ 12 = <b>${(a + b + c) / 3} cm</b>`]); },
    'g5-avg': () => { const a = R(70, 85), b = a + R(1, 3), x = 5 * b - 4 * a;
      return num(`4명의 수학 점수 평균은 ${a}점이에요. 1명이 더 들어와서 5명의 평균이 ${b}점이 되었어요. 새로 들어온 학생의 점수는 몇 점일까요?`, x, '점', '평균 × 사람 수 = 합계예요. 합계가 얼마나 늘었는지 봐요.', [`4명 합계: ${a} × 4 = ${4 * a}`, `5명 합계: ${b} × 5 = ${5 * b}`, `${5 * b} − ${4 * a} = <b>${x}점</b>`]); },
    // ---------------- 6학년 ----------------
    'g6-fracdiv1': () => { const b = pick([2, 3, 4, 5]), a = R(1, b - 1) + b, k = R(2, 4), m = R(2, 3);
      return { q: `주스 ${show(a, b)} L를 ${k}명이 똑같이 나누었어요. 한 사람이 받은 주스를 다시 컵 ${m}개에 똑같이 나누어 담으면 한 컵에 몇 L일까요?`, ...fracAns(a, b * k * m), unit: 'L', hint: `÷ ${k}를 하고 다시 ÷ ${m}을 해요.`,
        steps: [`한 사람: ${f(a, b)} ÷ ${k} = ${f(a, b * k)}`, `한 컵: ${f(a, b * k)} ÷ ${m} = ${f(a, b * k * m)}`, `<b>${show(a, b * k * m)} L</b>`] }; },
    'g6-prism': () => { const n = R(4, 10);
      return num(`꼭짓점이 ${2 * n}개인 각기둥이 있어요. 이 각기둥의 모서리는 몇 개일까요?`, 3 * n, '개', '각기둥의 꼭짓점 = (밑면의 변의 수) × 2', [`밑면의 변의 수: ${2 * n} ÷ 2 = ${n}`, `모서리: ${n} × 3 = <b>${3 * n}개</b>`]); },
    'g6-decdiv1': () => { const k = R(3, 6), q = R(11, 49) / 10, a = round(q * k, 2), m = [2, 4, 5][R(0, 2)];
      return num(`길이가 ${a} m인 리본을 ${k}명이 똑같이 나누었어요. 민수는 자기 리본으로 꽃을 만들려고 ${m}등분했어요. 한 도막은 몇 m일까요?`, round(q / m, 4), 'm', `÷ ${k} 한 다음 다시 ÷ ${m}`, [`한 사람: ${a} ÷ ${k} = ${q} m`, `한 도막: ${q} ÷ ${m} = <b>${round(q / m, 4)} m</b>`]); },
    'g6-ratio': () => { const salt = pick([10, 20, 25, 30, 40, 50]), water = pick([150, 175, 200, 225, 250]) - salt;
      const tot = salt + water; if ((salt * 100) % tot) return MT.challenge['g6-ratio']();
      return num(`소금 ${salt} g을 물 ${water} g에 녹여 소금물을 만들었어요. 소금물에 대한 소금의 비율은 몇 %일까요?`, (salt * 100) / tot, '%', '기준량은 물이 아니라 “소금물 전체”예요!', [`소금물: ${salt} + ${water} = ${tot} g`, `${f(salt, tot)} × 100 = <b>${(salt * 100) / tot}%</b>`]); },
    'g6-graphs': () => { const p = pick([10, 15, 20, 25, 30, 40]), n = p * R(2, 8);
      return num(`띠그래프에서 운동을 좋아하는 학생은 전체의 ${p}%이고, 그 수는 ${n}명이에요. 조사한 학생은 모두 몇 명일까요?`, (n * 100) / p, '명', `${p}%가 ${n}명이면 1%는 몇 명일까요?`, [`1%: ${n} ÷ ${p} = ${n / p}명`, `100%: ${n / p} × 100 = <b>${(n * 100) / p}명</b>`]); },
    'g6-volume': () => { const a = R(2, 10);
      return num(`부피가 ${a ** 3} cm³인 정육면체의 겉넓이는 몇 cm²일까요?`, 6 * a * a, 'cm²', '같은 수를 세 번 곱해서 ' + a ** 3 + '이 되는 수를 찾아요.', [`${a} × ${a} × ${a} = ${a ** 3} → 한 모서리 ${a} cm`, `겉넓이: ${a} × ${a} × 6 = <b>${6 * a * a} cm²</b>`]); },
    'g6-fracdiv2': () => { const b = R(2, 9), a = R(1, b - 1), d = R(2, 9), c = R(1, d - 1), e = R(2, 5);
      return { q: `${f(a, b)} ÷ ${f(c, d)} × ${e} = □`, ...fracAns(a * d * e, b * c), hint: '앞에서부터 차례로! 나눗셈은 나누는 분수를 뒤집어 곱해요.', steps: [`${f(a, b)} × ${f(d, c)} = ${f(a * d, b * c)}`, `${f(a * d, b * c)} × ${e} = ${f(a * d * e, b * c)}`, `<b>${show(a * d * e, b * c)}</b>`] }; },
    'g6-decdiv2': () => { const b = R(12, 35) / 10, q = R(3, 9), r = R(1, Math.round(b * 10) - 1) / 10, a = round(b * q + r, 2);
      return { q: `${a} kg인 쌀을 한 봉지에 ${b} kg씩 담으려고 해요. 몇 봉지가 되고, 몇 kg이 남을까요?`, type: 'multi', fields: ['봉지', 'kg 남음'], answer: [q, r], hint: '몫은 자연수까지만 구해요. 나머지는 원래 소수점 위치를 지켜요.',
        steps: [`${b} × ${q} = ${round(b * q, 2)}`, `남은 쌀: ${a} − ${round(b * q, 2)} = ${r}`, `<b>${q}봉지, ${r} kg</b>`] }; },
    'g6-space': () => { const hs = [[R(1, 3), R(0, 2)], [R(1, 3), R(1, 2)]], t = hs.flat().reduce((x, y) => x + y);
      return num('위에서 본 모양에 쌓인 개수를 썼어요. 이 모양과 똑같은 모양을 <b>2개</b> 만들려면 쌓기나무는 모두 몇 개 필요할까요?', t * 2, '개', '먼저 한 모양에 필요한 개수를 구해요.', [`한 모양: ${hs.flat().filter(Boolean).join(' + ')} = ${t}개`, `2개: ${t} × 2 = <b>${t * 2}개</b>`], D.topShape(hs, { nums: true, a: 44 })); },
    'g6-proportion': () => { let a, b; do { a = R(2, 7); b = R(2, 7); } while (a === b || gcd(a, b) !== 1); const k = R(3, 12), big1 = Math.max(a, b);
      return num(`색종이를 형과 동생이 ${a} : ${b}로 나누었더니 ${a > b ? '형' : '동생'}이 ${big1 * k}장을 가졌어요. 색종이는 모두 몇 장이었을까요?`, (a + b) * k, '장', '비례식을 세워요: (가진 쪽의 비) : (전체의 비) = (가진 장수) : □', [`${big1} : ${a + b} = ${big1 * k} : □`, `${big1} × □ = ${a + b} × ${big1 * k}`, `□ = <b>${(a + b) * k}장</b>`]); },
    'g6-circle': () => { const r = R(2, 5), Rr = r + R(2, 5), ans = round((Rr * Rr - r * r) * 3.14, 3);
      return num(`반지름이 ${Rr} cm인 원 안에서 반지름이 ${r} cm인 원을 오려 냈어요. 남은 고리 모양의 넓이는 몇 cm²일까요? (원주율: 3.14)`, ans, 'cm²', '큰 원의 넓이 − 작은 원의 넓이', [`큰 원: ${Rr} × ${Rr} × 3.14 = ${round(Rr * Rr * 3.14, 3)}`, `작은 원: ${r} × ${r} × 3.14 = ${round(r * r * 3.14, 3)}`, `<b>${ans} cm²</b>`],
        D.svg(200, 200, `<circle cx="100" cy="100" r="90" fill="#ffd8a8" stroke="${C.ink}" stroke-width="3"/><circle cx="100" cy="100" r="${Math.round((90 * r) / Rr)}" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`, 180)); },
    'g6-solids': () => { const r = R(2, 6), h = R(5, 12), side = round(2 * r * 3.14, 3), P = round(2 * side + 2 * h, 3);
      return num(`밑면의 반지름이 ${r} cm, 높이가 ${h} cm인 원기둥의 전개도에서 옆면(직사각형)의 둘레는 몇 cm일까요? (원주율: 3.14)`, P, 'cm', '옆면의 가로 = 밑면의 둘레, 세로 = 높이', [`가로: ${2 * r} × 3.14 = ${side}`, `둘레: (${side} + ${h}) × 2 = <b>${P} cm</b>`], MT.H.g6.cylNet(`${r} cm`, `${h} cm`)); },
  };
})();
