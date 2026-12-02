// 어려운 문제 은행: 6학년
(() => {
  const { R, pick, f, mf, choice, distinct, fmt, round, gcd, lcm } = MT, D = MT.D, C = D.C;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const H = (id, ...gens) => { MT.hard = MT.hard || {}; (MT.hard[id] = MT.hard[id] || []).push(...gens); };
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const show = (n, d) => { [n, d] = simp(n, d); const w = Math.floor(n / d), r = n % d; return r ? (w ? mf(w, r, d) : f(r, d)) : String(w); };
  const fracAns = (n, d) => { [n, d] = simp(n, d); return d === 1 ? { type: 'number', answer: n } : n > d ? { type: 'mixed', answer: [Math.floor(n / d), n % d, d] } : { type: 'fraction', answer: [n, d] }; };

  H('g6-fracdiv1',
    () => { const d = R(2, 9), n = R(d + 1, 3 * d), k = R(2, 5);
      return { q: `넓이가 ${show(n, d)} m²인 직사각형의 가로가 ${k} m예요. 세로는 몇 m일까요?`, ...fracAns(n, d * k), unit: 'm', hint: '세로 = 넓이 ÷ 가로', steps: [`${f(n, d)} ÷ ${k} = ${f(n, d)} × ${f(1, k)}`, `= ${f(n, d * k)}`, `= <b>${show(n, d * k)} m</b>`] }; },
    () => { const d = R(2, 5), w = R(2, 4), r = R(1, d - 1), k = R(3, 6), n = w * d + r;
      return { q: `페인트 ${w}${f(r, d)} L로 벽 ${k} m²를 칠했어요. 1 m²를 칠하는 데 쓴 페인트는 몇 L일까요?`, ...fracAns(n, d * k), unit: 'L', hint: '대분수를 가분수로 바꾼 다음 나눠요.', steps: [`${w}${f(r, d)} = ${f(n, d)}`, `${f(n, d)} ÷ ${k} = ${f(n, d * k)}`, `<b>${show(n, d * k)} L</b>`] }; },
    () => { const d = R(3, 9), n = R(1, d - 1), k = R(2, 5), m = R(2, 4);
      return { q: `어떤 분수에 ${k}를 곱했더니 ${show(n * k, d)}이 되었어요. 어떤 분수를 ${m}로 나누면 얼마일까요?`, ...fracAns(n, d * m), hint: '먼저 어떤 분수를 구해요.', steps: [`어떤 분수 = ${f(n * k, d)} ÷ ${k} = ${f(n, d)}`, `${f(n, d)} ÷ ${m} = ${f(n, d * m)}`, `<b>${show(n, d * m)}</b>`] }; },
  );

  H('g6-prism',
    () => { const n = R(3, 9), kind = pick(['각기둥', '각뿔']), F = kind === '각기둥' ? n + 2 : n + 1, E = kind === '각기둥' ? 3 * n : 2 * n, V = kind === '각기둥' ? 2 * n : n + 1;
      const NM = ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구'][n];
      return N(`${NM}${kind}의 면, 모서리, 꼭짓점의 수를 모두 더하면?`, F + E + V, '', '밑면의 변의 수를 이용해 각각 구해요.', [`면 ${F}개, 모서리 ${E}개, 꼭짓점 ${V}개`, `${F} + ${E} + ${V} = <b>${F + E + V}</b>`]); },
    () => { const n = R(4, 10);
      return N(`어떤 각뿔의 모서리 수는 ${2 * n}개예요. 이 각뿔과 밑면의 모양이 같은 각기둥의 꼭짓점은 몇 개일까요?`, 2 * n, '개', '각뿔의 모서리 수 = 밑면의 변의 수 × 2', [`밑면의 변의 수: ${2 * n} ÷ 2 = ${n}`, `각기둥의 꼭짓점: ${n} × 2 = <b>${2 * n}개</b>`]); },
    () => { const n = R(3, 6), s = R(3, 9), h = R(5, 15), NM = ['', '', '', '정삼', '정사', '정오', '정육'][n];
      return N(`밑면이 한 변 ${s} cm인 ${NM}각형이고 높이가 ${h} cm인 각기둥의 모든 모서리 길이의 합은?`, 2 * n * s + n * h, 'cm', '밑면 2개의 변과 옆 모서리(높이)를 나누어 세요.', [`밑면 모서리: ${s} × ${n} × 2 = ${2 * n * s}`, `옆 모서리: ${h} × ${n} = ${n * h}`, `${2 * n * s} + ${n * h} = <b>${2 * n * s + n * h} cm</b>`]); },
  );

  H('g6-decdiv1',
    () => { const n = R(3, 8), s = R(11, 45) / 10, P = round(n * s, 2), NM = ['', '', '', '정삼각형', '정사각형', '정오각형', '정육각형', '정칠각형', '정팔각형'][n];
      return N(`둘레가 ${P} cm인 ${NM}의 한 변은 몇 cm일까요?`, s, 'cm', `${NM}은 변이 ${n}개이고 모두 같아요.`, [`${P} ÷ ${n}`, `= <b>${s} cm</b>`]); },
    () => { const v = [R(130, 160) / 10, R(130, 160) / 10, R(130, 160) / 10, R(130, 160) / 10], s = round(v.reduce((a, b) => a + b), 2), avg = round(s / 4, 3);
      return N(`4명의 공 던지기 기록이 ${v.join(' m, ')} m예요. 평균은 몇 m일까요?`, avg, 'm', '모두 더한 다음 4로 나눠요.', [`합: ${s}`, `${s} ÷ 4 = <b>${avg} m</b>`]); },
    () => { const k = R(3, 8), per = R(21, 99) / 100, tot = round(per * k, 2), w = R(1, Math.round(per * 100) - 10) / 100, used = round(per - w, 2);
      return N(`밀가루 ${tot} kg을 ${k}봉지에 똑같이 나누어 담았어요. 한 봉지로 빵을 만들고 ${w} kg이 남았다면 빵에 쓴 밀가루는 몇 kg일까요?`, used, 'kg', '먼저 한 봉지의 무게를 구해요.', [`한 봉지: ${tot} ÷ ${k} = ${per} kg`, `${per} − ${w} = <b>${used} kg</b>`]); },
  );

  H('g6-ratio',
    () => { const p = pick([10, 20, 25, 30, 40]), orig = pick([5000, 8000, 10000, 12000, 20000, 16000]), sale = (orig * (100 - p)) / 100;
      if (!Number.isInteger(sale)) return MT.hard['g6-ratio'][0]();
      return N(`${p}% 할인해서 ${fmt(sale)}원에 산 물건의 원래 가격은 얼마일까요?`, orig, '원', `할인한 가격은 원래 가격의 ${100 - p}%예요.`, [`${fmt(sale)}원 = 원래 가격의 ${100 - p}%`, `1%: ${fmt(sale)} ÷ ${100 - p} = ${fmt(sale / (100 - p))}원`, `100%: <b>${fmt(orig)}원</b>`]); },
    () => { const n = pick([20, 25, 40, 50]), h = R(2, n - 2), p = (h * 100) / n;
      if (!Number.isInteger(p)) return MT.hard['g6-ratio'][1]();
      return N(`야구 선수가 ${n}번 타석에 들어서 안타를 ${h}개 쳤어요. 타율을 백분율로 나타내면 몇 %일까요?`, p, '%', '안타 수 ÷ 타석 수 × 100', [`${f(h, n)} × 100`, `= <b>${p}%</b>`]); },
    () => { let a, b, c, d; do { b = pick([20, 25, 30, 40]); a = R(5, b - 5); d = pick([20, 25, 30, 40]); c = R(5, d - 5); } while (a * d === c * b);
      const win = a / b > c / d ? '가 반' : '나 반';
      return { q: `가 반은 ${b}명 중 ${a}명, 나 반은 ${d}명 중 ${c}명이 안경을 썼어요. 안경 쓴 학생의 <b>비율</b>이 더 높은 반은?`, ...choice(win, ['가 반', '나 반']), hint: '사람 수가 아니라 비율(전체에 대한 비)로 비교해요.', steps: [[a, b, '가'], [c, d, '나']].map(([x, y, n]) => `${n} 반: ${x} ÷ ${y} × 100 = ${(x * 1000) % y ? `약 ${Math.floor((x * 1000) / y + 0.5) / 10}` : (x * 100) / y}%`).concat(`비율이 더 높은 반은 <b>${win}</b>이에요.`) }; },
  );

  H('g6-graphs',
    () => { const a = pick([15, 20, 25, 30, 35]), b = pick([10, 15, 20]), N0 = pick([200, 300, 400, 500]);
      return N(`학생 ${N0}명을 조사했더니 축구가 ${a}%, 야구가 ${b}%였어요. 축구나 야구를 좋아하는 학생은 모두 몇 명일까요?`, (N0 * (a + b)) / 100, '명', '두 비율을 더한 다음 전체에 곱해요.', [`${a} + ${b} = ${a + b}%`, `${N0} × ${f(a + b, 100)} = <b>${(N0 * (a + b)) / 100}명</b>`]); },
    () => { const L = pick([10, 20, 25]), p = pick([20, 30, 40, 60]), cm = (L * p) / 100;
      return N(`길이가 ${L} cm인 띠그래프에서 ${p}%를 차지하는 부분의 길이는 몇 cm일까요?`, cm, 'cm', '띠 전체 길이 × 백분율', [`${L} × ${f(p, 100)}`, `= <b>${cm} cm</b>`]); },
    () => { const p = pick([10, 20, 25, 40]), x = pick([30, 40, 60, 80, 100]), tot = (x * 100) / p;
      return N(`원그래프에서 독서가 전체의 ${p}%이고 ${x}명이에요. 조사한 학생은 모두 몇 명일까요?`, tot, '명', `${p}%가 ${x}명이면 1%는 몇 명일까요?`, [`1%: ${x} ÷ ${p} = ${x / p}명`, `100%: ${x / p} × 100 = <b>${tot}명</b>`]); },
  );

  H('g6-volume',
    () => { const a = R(6, 12), b = R(5, 10), c = R(4, 8), x = R(2, a - 2), y = R(2, b - 2), z = R(2, c - 1);
      return N(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체 나무토막에서 가로 ${x} cm, 세로 ${y} cm, 높이 ${z} cm인 직육면체 모양을 잘라 냈어요. 남은 부분의 부피는?`, a * b * c - x * y * z, 'cm³', '큰 부피에서 잘라 낸 부피를 빼요.', [`큰 부피: ${a} × ${b} × ${c} = ${a * b * c}`, `잘라 낸 부피: ${x} × ${y} × ${z} = ${x * y * z}`, `<b>${a * b * c - x * y * z} cm³</b>`]); },
    () => { const s = R(4, 10), a = pick(MT.divisors(s ** 3).filter(v => v > 1 && v <= 20)), b = pick(MT.divisors(s ** 3 / a).filter(v => v > 1 && v <= 20)) || 1, c = s ** 3 / a / b;
      if (!Number.isInteger(c) || c < 1 || b === 1) return MT.hard['g6-volume'][1]();
      return N(`한 모서리가 ${s} cm인 정육면체와 부피가 같은 직육면체가 있어요. 직육면체의 가로가 ${a} cm, 세로가 ${b} cm라면 높이는 몇 cm일까요?`, c, 'cm', '먼저 정육면체의 부피를 구해요.', [`정육면체 부피: ${s} × ${s} × ${s} = ${s ** 3}`, `높이: ${s ** 3} ÷ (${a} × ${b}) = <b>${c} cm</b>`]); },
    () => { const a = R(3, 8), b = R(3, 8), c = R(2, 6), cubes = a * b * c;
      return N(`안쪽의 가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 상자에 한 모서리가 1 cm인 쌓기나무를 빈틈없이 채우려고 해요. 쌓기나무는 몇 개 필요할까요?`, cubes, '개', '한 층에 몇 개, 몇 층인지 생각해요.', [`한 층: ${a} × ${b} = ${a * b}개`, `${c}층: ${a * b} × ${c} = <b>${cubes}개</b>`]); },
  );

  H('g6-fracdiv2',
    () => { const b = R(2, 9), a = R(b + 1, 3 * b), d = R(2, 9), c = R(1, d - 1);
      return { q: `넓이가 ${show(a, b)} m²인 직사각형의 세로가 ${f(c, d)} m예요. 가로는 몇 m일까요?`, ...fracAns(a * d, b * c), unit: 'm', hint: '가로 = 넓이 ÷ 세로. 나누는 분수를 뒤집어 곱해요.', steps: [`${f(a, b)} ÷ ${f(c, d)} = ${f(a, b)} × ${f(d, c)}`, `= ${f(a * d, b * c)}`, `= <b>${show(a * d, b * c)} m</b>`] }; },
    () => { const b = R(2, 9), a = R(1, 2 * b), d = R(2, 9), c = R(1, d - 1);
      return { q: `${show(a, b)}는 ${f(c, d)}의 몇 배일까요?`, ...fracAns(a * d, b * c), unit: '배', hint: '몇 배인지는 나눗셈으로 구해요.', steps: [`${f(a, b)} ÷ ${f(c, d)}`, `= ${f(a * d, b * c)}`, `= <b>${show(a * d, b * c)}배</b>`] }; },
    () => { const b = R(2, 7), a = R(1, b - 1), d = R(2, 7), c = R(1, d - 1), xN = a * d, xD = b * c;
      return { q: `어떤 분수에 ${f(c, d)}을 곱했더니 ${show(a, b)}가 되었어요. 어떤 분수를 ${f(c, d)}로 나누면 얼마일까요?`, ...fracAns(xN * d, xD * c), hint: '먼저 어떤 분수 = 결과 ÷ 곱한 수', steps: [`어떤 분수 = ${f(a, b)} ÷ ${f(c, d)} = ${show(xN, xD)}`, `${show(xN, xD)} ÷ ${f(c, d)} = ${f(xN * d, xD * c)}`, `<b>${show(xN * d, xD * c)}</b>`] }; },
  );

  H('g6-decdiv2',
    // 자연수로 바꾸어 반올림한다 (소수로 계산하면 5.25가 5.2로 반올림될 수 있다)
    () => { const A = R(100, 600), B = R(30, 90), km = A / 10, L = B / 10, v = Math.floor((20 * A + B) / (2 * B)) / 10;
      return N(`자동차가 휘발유 ${L} L로 ${km} km를 갔어요. 휘발유 1 L로 간 거리를 반올림하여 소수 첫째 자리까지 나타내면?`, v, 'km', '거리 ÷ 휘발유 양을 소수 둘째 자리까지 구해서 반올림해요.', [`${km} ÷ ${L} = ${(A * 100) % B ? `${Math.floor((A * 1000) / B) / 1000}…` : round(A / B, 2)}`, `소수 둘째 자리에서 반올림 → <b>${v} km</b>`]); },
    () => { const m = pick([1.5, 2.5, 0.4, 0.6, 1.2, 0.8]), x = R(11, 60) / 10, p = round(m * x, 3);
      return N(`□에 알맞은 수를 써 보세요.<br><span class="hl-b">□ × ${m} = ${p}</span>`, x, '', '곱셈을 나눗셈으로 바꿔요.', [`□ = ${p} ÷ ${m}`, `= <b>${x}</b>`]); },
    () => { const each = pick([0.3, 0.4, 0.6, 0.8, 1.2, 1.5]), n = R(5, 12), rem = round(R(1, Math.round(each * 10) - 1) / 10, 1), tot = round(each * n + rem, 2);
      return N(`주스 ${tot} L를 한 컵에 ${each} L씩 담아요. 주스를 남김없이 모두 담으려면 컵이 적어도 몇 개 필요할까요?`, n + 1, '개', '먼저 몫(자연수)과 나머지를 구해요.', [`${tot} ÷ ${each} = ${n} … ${rem}`, `남은 ${rem} L도 컵이 필요해요: ${n} + 1 = <b>${n + 1}개</b>`]); },
  );

  H('g6-space',
    () => { const hs = [[R(1, 3), R(1, 3), R(0, 3)], [R(1, 3), R(1, 3), R(1, 3)], [R(0, 2), R(1, 3), R(0, 2)]], t = hs.flat().reduce((a, b) => a + b), up = hs.flat().reduce((a, h) => a + Math.max(0, h - 1), 0);
      return N('위에서 본 모양에 쌓인 개수를 썼어요. <b>2층 이상</b>에 있는 쌓기나무는 모두 몇 개일까요?', up, '개', '칸마다 1층을 빼고 남은 개수를 더해요.', [`칸마다 (개수 − 1): ${hs.flat().filter(Boolean).map(h => h - 1).join(' + ')}`, `<b>${up}개</b> (전체 ${t}개)`], D.topShape(hs, { nums: true, a: 44 })); },
    () => { const hs = [[R(1, 3), R(1, 3)], [R(1, 3), R(1, 3)]], t = hs.flat().reduce((a, b) => a + b), k = Math.ceil(Math.cbrt(t + 1)) < 3 ? 3 : Math.ceil(Math.cbrt(t));
      const need = k ** 3 - t;
      if (need < 1) return MT.hard['g6-space'][1]();
      return N(`이 쌓기나무에 쌓기나무를 더 쌓아서 한 모서리가 쌓기나무 ${k}개인 정육면체를 만들려고 해요. 쌓기나무는 몇 개 더 필요할까요?`, need, '개', `정육면체에 필요한 쌓기나무는 ${k} × ${k} × ${k}개예요.`, [`정육면체: ${k ** 3}개, 지금: ${t}개`, `${k ** 3} − ${t} = <b>${need}개</b>`], D.topShape(hs, { nums: true, a: 44 })); },
    () => { const hs = [[R(0, 3), R(1, 3), R(0, 2)], [R(1, 3), R(1, 3), R(1, 3)]], front = hs[0].map((_, c) => Math.max(...hs.map(r => r[c]))), cnt = front.reduce((a, b) => a + b);
      return N('위에서 본 모양에 쌓인 개수를 썼어요. <b>앞에서</b> 보았을 때 보이는 정사각형은 모두 몇 개일까요?', cnt, '개', '앞에서 보면 세로줄마다 가장 높은 층만큼 보여요.', [`세로줄마다 가장 높은 층: ${front.join(', ')}`, `${front.join(' + ')} = <b>${cnt}개</b>`, D.viewShape(front)], D.topShape(hs, { nums: true, a: 44 })); },
  );

  H('g6-proportion',
    () => { const s = pick([10000, 20000, 25000, 50000]), cm = R(2, 12), km = (s * cm) / 100000;
      return N(`축척이 1 : ${fmt(s)}인 지도에서 두 곳 사이의 거리가 ${cm} cm예요. 실제 거리는 몇 km일까요?`, km, 'km', '지도의 1 cm = 실제 ' + fmt(s) + ' cm', [`1 : ${fmt(s)} = ${cm} : □ → □ = ${fmt(s * cm)} cm`, `${fmt(s * cm)} cm = ${fmt((s * cm) / 100)} m = <b>${km} km</b>`]); },
    () => { let a, b; do { a = R(2, 7); b = R(2, 7); } while (a === b || gcd(a, b) !== 1); const k = R(3, 15), S = (a + b) * k;
      return N(`두 수의 합이 ${S}이고, 두 수의 비가 ${a} : ${b}예요. 두 수의 차는 얼마일까요?`, Math.abs(a - b) * k, '', '비례배분으로 두 수를 각각 구해요.', [`${S} × ${f(a, a + b)} = ${a * k}, ${S} × ${f(b, a + b)} = ${b * k}`, `차: <b>${Math.abs(a - b) * k}</b>`]); },
    () => { let a, b; do { a = R(2, 5); b = R(1, 4); } while (a === b || gcd(a, b) !== 1); const k = R(2, 6), P = 2 * (a + b) * k;
      return N(`가로와 세로의 비가 ${a} : ${b}인 직사각형의 둘레가 ${P} cm예요. 이 직사각형의 넓이는?`, a * k * b * k, 'cm²', '둘레의 절반이 가로 + 세로예요.', [`가로 + 세로 = ${P} ÷ 2 = ${(a + b) * k}`, `가로: ${a * k} cm, 세로: ${b * k} cm`, `${a * k} × ${b * k} = <b>${a * k * b * k} cm²</b>`]); },
  );

  H('g6-circle',
    () => { const r = R(2, 10), P = round(r * 2 * 3.14 / 2 + 2 * r, 3);
      return N(`반지름이 ${r} cm인 반원의 둘레(곡선 + 지름)는 몇 cm일까요? (원주율 3.14)`, P, 'cm', '반원의 둘레 = 원주의 절반 + 지름', [`원주의 절반: ${2 * r} × 3.14 ÷ 2 = ${round(r * 3.14, 3)}`, `${round(r * 3.14, 3)} + ${2 * r} = <b>${P} cm</b>`]); },
    () => { const r = R(2, 10), Cc = round(2 * r * 3.14, 3), A = round(r * r * 3.14, 3);
      return N(`원주가 ${Cc} cm인 원의 넓이는 몇 cm²일까요? (원주율 3.14)`, A, 'cm²', '원주로 지름, 반지름을 먼저 구해요.', [`지름: ${Cc} ÷ 3.14 = ${2 * r} cm → 반지름 ${r} cm`, `${r} × ${r} × 3.14 = <b>${A} cm²</b>`]); },
    () => { const s = 2 * R(2, 8), A = round(s * s - (s / 2) ** 2 * 3.14, 3);
      return N(`한 변이 ${s} cm인 정사각형 안에 꼭 맞게 원을 그렸어요. 정사각형에서 원을 뺀 나머지 넓이는 몇 cm²일까요? (원주율 3.14)`, A, 'cm²', '원의 지름은 정사각형의 한 변과 같아요.', [`정사각형: ${s} × ${s} = ${s * s}`, `원: ${s / 2} × ${s / 2} × 3.14 = ${round((s / 2) ** 2 * 3.14, 3)}`, `<b>${A} cm²</b>`],
        D.svg(160, 160, `<rect x="10" y="10" width="140" height="140" fill="#ffd8a8" stroke="${C.ink}" stroke-width="2"/><circle cx="80" cy="80" r="70" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`, 160)); },
  );

  H('g6-solids',
    () => { const r = R(2, 6), h = R(4, 12), S = round(2 * r * 3.14 * h, 3);
      return N(`밑면의 반지름이 ${r} cm인 원기둥의 옆면 넓이가 ${S} cm²예요. 높이는 몇 cm일까요? (원주율 3.14)`, h, 'cm', '옆면은 가로가 밑면의 둘레인 직사각형이에요.', [`옆면의 가로: ${2 * r} × 3.14 = ${round(2 * r * 3.14, 3)}`, `높이: ${S} ÷ ${round(2 * r * 3.14, 3)} = <b>${h} cm</b>`]); },
    () => { const d = R(4, 14), h = R(5, 15);
      return N(`밑면의 지름이 ${d} cm, 높이가 ${h} cm인 원기둥을 앞에서 본 모양은 직사각형이에요. 이 직사각형의 넓이는?`, d * h, 'cm²', '앞에서 보면 가로는 지름, 세로는 높이예요.', [`가로 ${d} cm, 세로 ${h} cm`, `${d} × ${h} = <b>${d * h} cm²</b>`]); },
    () => { const r = R(2, 10);
      return N(`반지름이 ${r} cm인 구를 중심을 지나도록 반으로 잘랐어요. 잘린 면(원)의 넓이는? (원주율 3.14)`, round(r * r * 3.14, 3), 'cm²', '중심을 지나게 자르면 반지름이 구의 반지름과 같은 원이 나와요.', [`반지름 ${r} cm인 원`, `${r} × ${r} × 3.14 = <b>${round(r * r * 3.14, 3)} cm²</b>`]); },
  );
})();
