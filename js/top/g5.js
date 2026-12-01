// 최상위 문제 은행: 5학년
(() => {
  const { R, pick, fmt, f, mf, round, gcd, lcm } = MT;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const T = (id, ...gens) => { MT.top = MT.top || {}; (MT.top[id] = MT.top[id] || []).push(...gens); };
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const sh = (n, d) => { [n, d] = simp(n, d); return d === 1 ? String(n) : n > d ? mf(Math.floor(n / d), n % d, d) : f(n, d); };
  const fa = (n, d) => { [n, d] = simp(n, d); return d === 1 ? { type: 'number', answer: n } : n > d ? { type: 'mixed', answer: [Math.floor(n / d), n % d, d] } : { type: 'fraction', answer: [n, d] }; };

  T('g5-mixed',
    () => { const a = R(3, 9), b = R(2, 6), c = R(2, 5), d = R(10, 40), ans = d + a * b - c * (a - 1); if (d + a * b - c * a < 1) return MT.top['g5-mixed'][0]();
      return N(`${d} + ${a} × ${b} − ${c} × (${a} − 1)를 계산하세요. 그리고 괄호를 지운 ${d} + ${a} × ${b} − ${c} × ${a} − 1과의 차를 구하세요.`, Math.abs(ans - (d + a * b - c * a - 1)), '', '곱셈과 괄호를 먼저 계산해요.', [`괄호 있음: ${d} + ${a * b} − ${c * (a - 1)} = ${ans}`, `괄호 없음: ${d} + ${a * b} − ${c * a} − 1 = ${d + a * b - c * a - 1}`, `차: <b>${Math.abs(ans - (d + a * b - c * a - 1))}</b>`]); },
    () => { const p = R(8, 15) * 100, q = R(3, 6), r = R(5, 12) * 100, s = R(2, 4), k = R(3, 5), total = p * q + r * s, each = total / k;
      if (total % k) return MT.top['g5-mixed'][0]();
      return N(`한 개에 ${fmt(p)}원인 빵 ${q}개와 한 개에 ${fmt(r)}원인 우유 ${s}개를 사서 ${k}명이 똑같이 돈을 냈어요. 한 명이 낸 돈은 얼마일까요? (하나의 식으로 세워 계산해요)`, each, '원', '(빵값 + 우유값) ÷ 사람 수', [`(${fmt(p)} × ${q} + ${fmt(r)} × ${s}) ÷ ${k}`, `= ${fmt(total)} ÷ ${k}`, `= <b>${fmt(each)}원</b>`]); },
  );

  T('g5-divisor',
    () => { const a = pick([6, 8, 9, 10, 12, 15]), b = pick([4, 6, 8, 9, 10]), L = lcm(a, b), h = R(9, 10), m = 0;
      const k = Math.floor(120 / L);
      return N(`버스 가는 ${a}분마다, 버스 나는 ${b}분마다 출발해요. 오전 ${h}시에 두 버스가 함께 출발했다면, 그 뒤 2시간 동안(오전 ${h}시는 빼고) 두 버스가 함께 출발하는 것은 몇 번일까요?`, k, '번', '두 간격의 최소공배수마다 함께 출발해요.', [`최소공배수: ${L}분`, `120 ÷ ${L} = ${Math.floor(120 / L)} …`, `<b>${k}번</b>`]); },
    () => { const g = R(4, 12), a = g * R(2, 6), b = g * R(2, 6);
      if (gcd(a, b) !== g || a === b) return MT.top['g5-divisor'][1]();
      return N(`사과 ${a}개와 귤 ${b}개를 남김없이 최대한 많은 친구에게 똑같이 나누어 주려고 해요. 한 친구가 받는 사과와 귤은 모두 몇 개일까요?`, a / g + b / g, '개', '최대공약수만큼의 친구에게 나누어 줄 수 있어요.', [`${a}와 ${b}의 최대공약수: ${g}명`, `사과 ${a / g}개, 귤 ${b / g}개`, `<b>${a / g + b / g}개</b>`]); },
  );

  T('g5-corr',
    () => { const n = R(10, 30);
      return N(`성냥개비로 정사각형을 옆으로 이어 붙여 만들어요. 정사각형 1개에 4개, 2개에 7개, 3개에 10개가 필요해요. 성냥개비 ${3 * n + 1}개로는 정사각형을 몇 개 만들 수 있을까요?`, n, '개', '정사각형 수와 성냥개비 수 사이의 대응 관계를 식으로 나타내요.', [`성냥개비 = 정사각형 × 3 + 1`, `${3 * n + 1} − 1 = ${3 * n}`, `${3 * n} ÷ 3 = <b>${n}개</b>`]); },
    () => { const k = R(4, 9), t = R(20, 60);
      return N(`탁자 1개에 6명, 탁자 2개를 붙이면 ${6 + 4}명, 3개를 붙이면 ${6 + 8}명이 앉을 수 있어요. 이런 규칙으로 탁자를 한 줄로 붙여 ${4 * k + 2}명이 앉으려면 탁자가 몇 개 필요할까요?`, k, '개', '탁자가 1개 늘 때마다 4명씩 늘어요.', [`사람 수 = 탁자 수 × 4 + 2`, `(${4 * k + 2} − 2) ÷ 4 = <b>${k}개</b>`]); },
  );

  T('g5-reduce',
    () => { const d = pick([12, 18, 20, 24, 30, 36]), n = Array.from({ length: d - 1 }, (_, i) => i + 1).filter(x => gcd(x, d) === 1).length;
      return N(`분모가 ${d}인 진분수 중에서 더 이상 약분할 수 없는 기약분수는 모두 몇 개일까요?`, n, '개', `분자가 ${d}와 공약수를 1만 가져야 해요.`, [`${d}의 약수: ${Array.from({ length: d }, (_, i) => i + 1).filter(x => d % x === 0).join(', ')}`, `${d}와 1 말고는 공약수가 없는 분자를 세요.`, `<b>${n}개</b>`]); },
    () => { const a = pick([[1, 3], [2, 5], [3, 7], [1, 4]]), b = pick([[1, 2], [3, 5], [2, 3], [4, 7]]);
      if (a[0] / a[1] >= b[0] / b[1]) return MT.top['g5-reduce'][1]();
      const den = 60, xs = []; for (let n = 1; n < den; n++) if (n / den > a[0] / a[1] && n / den < b[0] / b[1]) xs.push(n);
      return N(`${f(a[0], a[1])}보다 크고 ${f(b[0], b[1])}보다 작은 분수 중에서 분모가 ${den}인 분수는 모두 몇 개일까요?`, xs.length, '개', `두 분수를 분모가 ${den}인 분수로 통분해요.`, [`${f(a[0], a[1])} = ${f(a[0] * den / a[1], den)}, ${f(b[0], b[1])} = ${f(b[0] * den / b[1], den)}`, `분자가 ${a[0] * den / a[1] + 1}부터 ${b[0] * den / b[1] - 1}까지`, `<b>${xs.length}개</b>`]); },
  );

  T('g5-fracadd2',
    () => { const [a, b, c] = pick([[2, 3, 6], [3, 4, 12], [4, 6, 12], [2, 5, 10], [3, 5, 15], [4, 5, 20]]), used = c / a + c / b, rest = c - used, k = R(2, 3);
      return { q: `물통의 ${f(1, a)}를 채우고, 다시 전체의 ${f(1, b)}를 더 채웠어요. 남은 부분을 ${k}번에 똑같이 나누어 채운다면 한 번에 전체의 얼마를 채워야 할까요?`, ...fa(rest, c * k), hint: '1에서 채운 양을 빼고, 그것을 똑같이 나누어요.', steps: [`채운 양: ${f(1, a)} + ${f(1, b)} = ${sh(used, c)}`, `남은 양: 1 − ${sh(used, c)} = ${sh(rest, c)}`, `${sh(rest, c)}를 ${k}번에 나누면 <b>${sh(rest, c * k)}</b>`] }; },
    () => { const d1 = pick([3, 4, 6]), d2 = pick([5, 8, 9]), w = R(3, 6), n1 = R(1, d1 - 1), n2 = R(1, d2 - 1), L = lcm(d1, d2);
      const tot = w * L, x = n1 * L / d1, y = n2 * L / d2, left = tot - x - y - R(1, 2) * L;
      return { q: `끈 ${w}m에서 ${f(n1, d1)}m를 잘라 쓰고, 다시 ${f(n2, d2)}m를 잘라 썼어요. 남은 끈은 몇 m일까요?`, ...fa(tot - x - y, L), hint: `분모를 ${L}로 통분해서 빼요.`, steps: [`쓴 끈: ${f(n1, d1)} + ${f(n2, d2)} = ${sh(x + y, L)}m`, `${w} − ${sh(x + y, L)} = <b>${sh(tot - x - y, L)}m</b>`] }; },
  );

  T('g5-area',
    () => { const a = R(8, 16), b = R(6, 12), c = R(2, a - 3), d = R(2, b - 3);
      return N(`가로 ${a}cm, 세로 ${b}cm인 직사각형의 한 모서리에서 가로 ${c}cm, 세로 ${d}cm인 직사각형을 잘라 냈어요. 남은 도형의 넓이와 둘레를 더한 수는 얼마일까요?`, a * b - c * d + 2 * (a + b), '', '모서리를 잘라 내도 둘레는 처음 직사각형과 같아요.', [`넓이: ${a} × ${b} − ${c} × ${d} = ${a * b - c * d}cm²`, `둘레: (${a} + ${b}) × 2 = ${2 * (a + b)}cm`, `${a * b - c * d} + ${2 * (a + b)} = <b>${a * b - c * d + 2 * (a + b)}</b>`]); },
    () => { const top = R(4, 10), bot = top + R(2, 8), h = R(4, 10), area = (top + bot) * h / 2;
      if (area % 1) return MT.top['g5-area'][1]();
      return N(`넓이가 ${area}cm²인 사다리꼴의 높이가 ${h}cm이고, 아랫변이 윗변보다 ${bot - top}cm 길어요. 윗변은 몇 cm일까요?`, top, 'cm', '(윗변 + 아랫변) × 높이 ÷ 2 = 넓이', [`윗변 + 아랫변 = ${area} × 2 ÷ ${h} = ${top + bot}cm`, `윗변 × 2 + ${bot - top} = ${top + bot}`, `윗변: (${top + bot} − ${bot - top}) ÷ 2 = <b>${top}cm</b>`]); },
  );

  T('g5-range',
    () => { const n = R(5, 30) * 10 + R(1, 9), d = R(15, 40), boxes = Math.ceil(n / d), trips = Math.floor(n / d);
      return N(`사과 ${n}개를 한 상자에 ${d}개씩 담으려고 해요. 모두 담으려면 상자가 적어도 몇 개 필요하고, 상자에 꽉 차게 담아 팔 수 있는 상자는 몇 개일까요? 두 수의 합을 쓰세요.`, boxes + trips, '', '모두 담을 때는 올림, 꽉 찬 상자는 버림이에요.', [`${n} ÷ ${d} = ${Math.floor(n / d)} … ${n % d}`, `필요한 상자(올림): ${boxes}개, 꽉 찬 상자(버림): ${trips}개`, `${boxes} + ${trips} = <b>${boxes + trips}</b>`]); },
    () => { const r = pick([10, 100]), x = R(2, 8) * r * 10 + R(1, 9) * r, lo = x - r / 2, hi = x + r / 2 - 1, k = R(3, r === 10 ? 4 : 15);
      const cnt = Math.floor(hi / k) - Math.floor((lo - 1) / k);
      return N(`반올림하여 ${r === 10 ? '십' : '백'}의 자리까지 나타내면 ${fmt(x)}이 되는 자연수 중에서 ${k}의 배수는 모두 몇 개일까요?`, cnt, '개', `먼저 반올림해서 ${fmt(x)}이 되는 수의 범위를 구해요.`, [`범위: ${fmt(lo)} 이상 ${fmt(hi)} 이하`, `${fmt(hi)}까지 ${k}의 배수 ${Math.floor(hi / k)}개 − ${fmt(lo - 1)}까지 ${Math.floor((lo - 1) / k)}개`, `<b>${cnt}개</b>`]); },
  );

  T('g5-fracmul',
    () => { const tot = pick([60, 72, 84, 90, 120]), a = pick([[1, 3], [1, 4], [2, 5], [1, 6]]), b = pick([[1, 2], [2, 3], [3, 4], [1, 3]]);
      const x = tot * a[0] / a[1]; if (x % 1 || (tot - x) * b[0] % b[1]) return MT.top['g5-fracmul'][1]();
      const y = (tot - x) * b[0] / b[1], left = tot - x - y;
      return N(`${tot}쪽짜리 책을 첫날 전체의 ${f(a[0], a[1])}를 읽고, 둘째 날 남은 쪽수의 ${f(b[0], b[1])}를 읽었어요. 남은 쪽수는 몇 쪽일까요?`, left, '쪽', '둘째 날은 "남은 쪽수"의 몇 분의 몇이에요.', [`첫날: ${tot} × ${f(a[0], a[1])} = ${x}쪽, 남은 쪽 ${tot - x}쪽`, `둘째 날: ${tot - x} × ${f(b[0], b[1])} = ${y}쪽`, `<b>${left}쪽</b>`]); },
    () => { const h = pick([120, 150, 180, 200, 240]), [n, d] = pick([[2, 3], [3, 4], [3, 5], [1, 2]]), k = 3;
      if (h * n ** k % d ** k) return MT.top['g5-fracmul'][0]();
      return N(`떨어진 높이의 ${f(n, d)}만큼 다시 튀어 오르는 공이 있어요. ${h}cm 높이에서 공을 떨어뜨리면 세 번째로 튀어 오른 높이는 몇 cm일까요?`, h * n ** k / d ** k, 'cm', `한 번 튈 때마다 × ${f(n, d)}`, [`첫째: ${h} × ${f(n, d)} = ${h * n / d}cm`, `둘째: ${round(h * n * n / d / d, 3)}cm`, `셋째: <b>${h * n ** k / d ** k}cm</b>`]); },
  );

  T('g5-congsym',
    () => { const a = R(5, 12), b = R(4, 10);
      return N(`선대칭도형인 오각형에서 대칭축 위에 있지 않은 변 4개 중 두 변이 ${a}cm, ${b}cm이고, 대칭축이 지나는 변의 길이가 ${a + b - 3}cm예요. 이 오각형의 둘레는 몇 cm일까요? (대칭축은 한 꼭짓점과 마주 보는 변의 가운데를 지나요)`, 2 * (a + b) + a + b - 3, 'cm', '대칭축을 기준으로 양쪽의 변이 짝을 이루어 길이가 같아요.', [`짝을 이루는 변: ${a}cm 2개, ${b}cm 2개`, `둘레: ${a} × 2 + ${b} × 2 + ${a + b - 3} = <b>${2 * (a + b) + a + b - 3}cm</b>`]); },
    () => { const a = 5 * R(10, 22), b = 5 * R(8, 20);
      if (a + b >= 175) return MT.top['g5-congsym'][0]();
      return N(`서로 합동인 두 삼각형 ㄱㄴㄷ과 ㄹㅁㅂ이 있어요. 각 ㄱ이 ${a}°, 각 ㄴ이 ${b}°이고 각 ㄱ과 각 ㄹ, 각 ㄴ과 각 ㅁ이 대응각이에요. 각 ㅂ은 몇 도일까요?`, 180 - a - b, '°', '합동인 도형에서 대응각의 크기는 같아요.', [`각 ㄷ: 180 − ${a} − ${b} = ${180 - a - b}°`, `각 ㅂ은 각 ㄷ의 대응각: <b>${180 - a - b}°</b>`]); },
  );

  T('g5-decmul',
    () => { const per = R(12, 35) / 10, km = R(15, 60), price = R(15, 19) * 100;
      const use = round(km * per / 10, 2);
      return N(`1km를 가는 데 휘발유 ${round(per / 10, 3)}L가 드는 자동차로 ${km}km를 갔어요. 휘발유 1L가 ${fmt(price)}원이라면 휘발유값은 얼마일까요?`, round(use * price, 1), '원', '먼저 쓴 휘발유 양을 구해요.', [`휘발유: ${round(per / 10, 3)} × ${km} = ${use}L`, `${use} × ${fmt(price)} = <b>${fmt(round(use * price, 1))}원</b>`]); },
    () => { const a = R(11, 49) / 10, b = R(11, 49) / 10, c = R(2, 9) / 10;
      return N(`가로 ${a}m, 세로 ${b}m인 직사각형 모양의 벽에 1m²마다 페인트 ${c}L를 칠해요. 필요한 페인트는 몇 L일까요?`, round(a * b * c, 3), 'L', '벽의 넓이부터 구해요.', [`넓이: ${a} × ${b} = ${round(a * b, 2)}m²`, `${round(a * b, 2)} × ${c} = <b>${round(a * b * c, 3)}L</b>`]); },
  );

  T('g5-cuboid',
    () => { const a = R(3, 12), b = R(3, 12), c = R(3, 12), S = 4 * (a + b + c);
      return N(`모든 모서리의 길이의 합이 ${S}cm인 직육면체가 있어요. 가로가 ${a}cm, 세로가 ${b}cm라면 높이는 몇 cm일까요?`, c, 'cm', '직육면체에는 가로, 세로, 높이와 길이가 같은 모서리가 4개씩 있어요.', [`(가로 + 세로 + 높이) × 4 = ${S}`, `가로 + 세로 + 높이 = ${S / 4}`, `높이: ${S / 4} − ${a} − ${b} = <b>${c}cm</b>`]); },
    () => { const opp = { 1: 6, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 }, top = R(1, 6), front = pick([1, 2, 3, 4, 5, 6].filter(x => x !== top && x !== opp[top]));
      const hidden = 21 - top - front - opp[front] - 0;
      return N(`마주 보는 두 면의 눈의 수의 합이 7인 주사위를 바닥에 놓았어요. 위쪽 면의 눈은 ${top}이고, 앞쪽 면의 눈은 ${front}예요. 바닥면과 뒤쪽 면의 눈의 수의 합은 얼마일까요?`, opp[top] + opp[front], '', '마주 보는 면끼리 합이 7이에요.', [`바닥: 7 − ${top} = ${opp[top]}`, `뒤쪽: 7 − ${front} = ${opp[front]}`, `${opp[top]} + ${opp[front]} = <b>${opp[top] + opp[front]}</b>`]); },
  );

  T('g5-avg',
    () => { const n = R(4, 6), avg = R(80, 90), want = avg + R(1, 3), need = want * (n + 1) - avg * n;
      if (need > 100) return MT.top['g5-avg'][1]();
      return N(`수학 시험 ${n}번의 평균이 ${avg}점이에요. 다음 시험까지 ${n + 1}번의 평균이 ${want}점이 되려면 다음 시험에서 몇 점을 받아야 할까요?`, need, '점', '평균 × 횟수 = 총점', [`지금까지 총점: ${avg} × ${n} = ${avg * n}점`, `필요한 총점: ${want} × ${n + 1} = ${want * (n + 1)}점`, `${want * (n + 1)} − ${avg * n} = <b>${need}점</b>`]); },
    () => { const n = R(5, 8), avg = R(140, 150), newA = avg + R(1, 2), newk = R(1, 2);
      const add = newA * (n + newk) - avg * n;
      if (newk === 2 && add % 2) return MT.top['g5-avg'][0]();
      return N(`모둠 학생 ${n}명의 키 평균이 ${avg}cm예요. 새로운 학생 ${newk}명이 들어와서 평균이 ${newA}cm가 되었어요. 새로 온 학생${newk > 1 ? '들의 키의 평균은' : '의 키는'} 몇 cm일까요?`, add / newk, 'cm', '키의 합이 얼마나 늘었는지 구해요.', [`처음 합: ${avg} × ${n} = ${avg * n}cm`, `나중 합: ${newA} × ${n + newk} = ${newA * (n + newk)}cm`, `늘어난 합: ${add}cm${newk > 1 ? ` → ${add} ÷ ${newk}` : ''} = <b>${add / newk}cm</b>`]); },
  );
})();
