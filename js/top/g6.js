// 최상위 문제 은행: 6학년
(() => {
  const { R, pick, fmt, f, mf, round, gcd, lcm } = MT;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const T = (id, ...gens) => { MT.top = MT.top || {}; (MT.top[id] = MT.top[id] || []).push(...gens); };
  const simp = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
  const sh = (n, d) => { [n, d] = simp(n, d); return d === 1 ? String(n) : n > d ? mf(Math.floor(n / d), n % d, d) : f(n, d); };
  const fa = (n, d) => { [n, d] = simp(n, d); return d === 1 ? { type: 'number', answer: n } : n > d ? { type: 'mixed', answer: [Math.floor(n / d), n % d, d] } : { type: 'fraction', answer: [n, d] }; };

  T('g6-fracdiv1',
    () => { const d = pick([3, 4, 5, 6, 7]), n = R(1, d - 1), k = R(2, 5), x = R(2, 6);
      // 어떤 수 ÷ k 를 잘못하여 × k
      const wrongN = n * k * k;
      return { q: `어떤 분수를 ${k}로 나누어야 할 것을 잘못하여 ${k}를 곱했더니 ${sh(wrongN, d)}가 되었어요. 바르게 계산한 값은 얼마일까요?`, ...fa(n, d), hint: '잘못 곱한 것을 거꾸로 나누어 어떤 분수를 먼저 구해요.', steps: [`어떤 분수: ${sh(wrongN, d)} ÷ ${k} = ${sh(n * k, d)}`, `바른 계산: ${sh(n * k, d)} ÷ ${k} = <b>${sh(n, d)}</b>`] }; },
    () => { const d = pick([5, 7, 9]), n = R(2, d - 1), k = R(3, 6);
      return { q: `똑같은 컵 ${k}개에 주스 ${sh(n, d)}L를 똑같이 나누어 담은 다음, 그중 2개를 마셨어요. 남은 주스는 몇 L일까요?`, ...fa(n * (k - 2), d * k), hint: '컵 하나에 담긴 양부터 구해요.', steps: [`컵 하나: ${sh(n, d)} ÷ ${k} = ${sh(n, d * k)}L`, `남은 컵 ${k - 2}개: ${sh(n, d * k)} × ${k - 2} = <b>${sh(n * (k - 2), d * k)}L</b>`] }; },
  );

  T('g6-prism',
    () => { const n = R(5, 12), kind = pick(['기둥', '뿔']);
      const v = kind === '기둥' ? 2 * n : n + 1, e = kind === '기둥' ? 3 * n : 2 * n, fc = kind === '기둥' ? n + 2 : n + 1;
      return N(`모서리가 ${e}개인 각${kind}이 있어요. 이 각${kind}의 꼭짓점의 수와 면의 수의 합은 얼마일까요?`, v + fc, '', `먼저 밑면이 몇각형인지 구해요. 각${kind}의 모서리 수는 (밑면의 변의 수) × ${kind === '기둥' ? 3 : 2}예요.`, [`밑면: ${e} ÷ ${kind === '기둥' ? 3 : 2} = ${n} → ${n}각${kind}`, `꼭짓점 ${v}개, 면 ${fc}개`, `${v} + ${fc} = <b>${v + fc}</b>`]); },
    () => { const n = R(4, 9), s = R(3, 8), h = R(5, 12);
      return N(`밑면이 한 변 ${s}cm인 정${n}각형이고 높이가 ${h}cm인 각기둥이 있어요. 모든 모서리의 길이의 합은 몇 cm일까요?`, 2 * n * s + n * h, 'cm', '밑면의 모서리 2묶음과 옆 모서리(높이)를 더해요.', [`밑면 두 개: ${s} × ${n} × 2 = ${2 * n * s}cm`, `높이: ${h} × ${n} = ${n * h}cm`, `<b>${2 * n * s + n * h}cm</b>`]); },
  );

  T('g6-decdiv1',
    () => { const k = R(3, 8), each = R(12, 48) / 10, tot = round(each * k, 2), cut = R(2, 4);
      return N(`길이가 ${tot}m인 철사를 똑같이 ${k}도막으로 나눈 다음, 한 도막을 다시 똑같이 ${cut}도막으로 나누었어요. 가장 짧은 도막의 길이는 몇 m일까요?`, round(each / cut, 4), 'm', '차례로 나누어요.', [`${tot} ÷ ${k} = ${each}m`, `${each} ÷ ${cut} = <b>${round(each / cut, 4)}m</b>`]); },
    () => { const w = R(15, 45) / 10, k = R(3, 7), wrong = round(w * k, 2);
      return N(`어떤 소수를 ${k}로 나누어야 할 것을 잘못하여 곱했더니 ${wrong}가 되었어요. 바르게 계산하면 얼마인지 소수 셋째 자리에서 반올림해서 써요.`, round(Math.round(w / k * 100) / 100, 2), '', '먼저 어떤 소수를 구해요.', [`어떤 소수: ${wrong} ÷ ${k} = ${w}`, `${w} ÷ ${k} = ${round(w / k, 5)}…`, `반올림: <b>${round(Math.round(w / k * 100) / 100, 2)}</b>`]); },
  );

  T('g6-ratio',
    () => { const p = R(10, 40) * 1000, up = pick([10, 20, 25]), down = pick([10, 20]);
      const a = p * (100 + up) / 100, b = a * (100 - down) / 100;
      return N(`${fmt(p)}원인 물건의 값을 ${up}% 올렸다가, 다시 올린 값에서 ${down}% 내렸어요. 처음 값과의 차는 몇 원일까요?`, Math.abs(b - p), '원', '내릴 때는 "올린 값"을 기준으로 계산해요.', [`올린 값: ${fmt(p)} × ${(100 + up) / 100} = ${fmt(a)}원`, `내린 값: ${fmt(a)} × ${(100 - down) / 100} = ${fmt(b)}원`, `차: <b>${fmt(Math.abs(b - p))}원</b>`]); },
    () => { const salt = R(10, 30), water = R(4, 12) * 10, tot = salt + water + R(0, 0), pct = salt / (salt + water) * 100, add = R(2, 6) * 10;
      const nt = salt + water + add, np = round(salt / nt * 100, 1);
      if ((salt * 100) % nt) return MT.top['g6-ratio'][0]();
      return N(`소금 ${salt}g을 물 ${water}g에 녹인 소금물에 물 ${add}g을 더 넣었어요. 새 소금물의 진하기는 몇 %일까요?`, salt * 100 / nt, '%', '진하기 = 소금 ÷ 소금물 전체 × 100', [`소금물 전체: ${salt} + ${water} + ${add} = ${nt}g`, `${salt} ÷ ${nt} × 100 = <b>${salt * 100 / nt}%</b>`]); },
  );

  T('g6-graphs',
    () => { const tot = pick([200, 300, 400, 500]), p = [R(20, 35), R(15, 25), R(10, 20)], last = 100 - p[0] - p[1] - p[2];
      return N(`학생 ${tot}명이 좋아하는 운동을 띠그래프로 나타냈어요. 축구 ${p[0]}%, 야구 ${p[1]}%, 농구 ${p[2]}%이고 나머지는 수영이에요. 수영을 좋아하는 학생은 농구를 좋아하는 학생보다 몇 명 더 많을까요?`, tot * (last - p[2]) / 100, '명', '먼저 수영의 비율을 구해요.', [`수영: 100 − ${p[0]} − ${p[1]} − ${p[2]} = ${last}%`, `차이: ${last - p[2]}%`, `${tot} × ${f(last - p[2], 100)} = <b>${tot * (last - p[2]) / 100}명</b>`]); },
    () => { const p = pick([10, 15, 20, 25, 30, 40]), a = 360 * p / 100, tot = pick([40, 60, 80, 120, 200]);
      return N(`원그래프에서 어떤 항목이 차지하는 중심각이 ${a}°예요. 전체가 ${tot}명이라면 이 항목은 몇 명일까요?`, tot * p / 100, '명', '원 전체 360°가 100%예요.', [`비율: ${a} ÷ 360 = ${p}%`, `${tot} × ${p / 100} = <b>${tot * p / 100}명</b>`]); },
  );

  T('g6-volume',
    () => { const a = R(3, 8), b = R(3, 8), c = R(3, 8), s = 2 * (a * b + b * c + a * c), v = a * b * c;
      return N(`겉넓이가 ${s}cm²인 직육면체의 가로가 ${a}cm, 세로가 ${b}cm예요. 이 직육면체의 부피는 몇 cm³일까요?`, v, 'cm³', '겉넓이 식에서 높이를 먼저 구해요.', [`두 밑면: ${a} × ${b} × 2 = ${2 * a * b}cm²`, `옆면: ${s} − ${2 * a * b} = ${s - 2 * a * b}cm² = (${a} + ${b}) × 2 × 높이 → 높이 ${c}cm`, `${a} × ${b} × ${c} = <b>${v}cm³</b>`]); },
    () => { const a = R(10, 20), b = R(8, 15), h = R(10, 20), w = R(4, h - 3), stone = R(2, 4);
      const rise = stone; const vol = a * b * rise;
      return N(`가로 ${a}cm, 세로 ${b}cm인 직육면체 수조에 물이 ${w}cm 높이로 들어 있어요. 돌을 완전히 잠기게 넣었더니 물의 높이가 ${w + rise}cm가 되었어요. 돌의 부피는 몇 cm³일까요?`, vol, 'cm³', '높아진 물의 부피가 돌의 부피예요.', [`높아진 높이: ${rise}cm`, `${a} × ${b} × ${rise} = <b>${vol}cm³</b>`]); },
  );

  T('g6-fracdiv2',
    () => { const [n1, d1] = pick([[3, 4], [2, 3], [5, 6], [4, 5]]), [n2, d2] = pick([[1, 6], [1, 8], [1, 9], [1, 12], [2, 15]]);
      const q = (n1 * d2) / (d1 * n2), whole = Math.floor(q), remN = n1 * d2 - whole * d1 * n2, remD = d1 * d2;
      return N(`주스 ${f(n1, d1)}L를 ${f(n2, d2)}L씩 컵에 나누어 담으려고 해요. 가득 찬 컵은 몇 개가 될까요?`, whole, '개', '÷ 분수는 × 뒤집은 분수예요. 몫의 자연수 부분만큼 가득 차요.', [`${f(n1, d1)} ÷ ${f(n2, d2)} = ${f(n1, d1)} × ${f(d2, n2)} = ${sh(n1 * d2, d1 * n2)}`, `가득 찬 컵: <b>${whole}개</b>`]); },
    () => { const [n, d] = pick([[2, 3], [3, 4], [3, 5], [4, 7], [5, 8]]), part = R(2, 9) * n;
      return N(`어떤 수의 ${f(n, d)}가 ${part}예요. 어떤 수의 ${f(1, 2)}는 얼마일까요?`, part * d / n / 2, '', `어떤 수 = ${part} ÷ ${f(n, d)}`, [`어떤 수: ${part} ÷ ${f(n, d)} = ${part} × ${f(d, n)} = ${part * d / n}`, `${part * d / n} × ${f(1, 2)} = <b>${part * d / n / 2}</b>`]); },
  );

  T('g6-decdiv2',
    () => { const per = pick([0.4, 0.6, 0.75, 1.2, 1.5]), n = R(8, 30), tot = round(per * n + R(1, 9) / 100 * 0, 2), rem = round(R(1, Math.round(per * 10) - 1) / 10, 2);
      const T2 = round(per * n + rem, 2);
      if (rem >= per || rem <= 0) return MT.top['g6-decdiv2'][1]();
      return N(`쌀 ${T2}kg을 한 봉지에 ${per}kg씩 담으려고 해요. 담을 수 있는 봉지 수와 남는 쌀의 양(kg)을 더한 수는 얼마일까요?`, round(n + rem, 2), '', '몫은 자연수까지만 구하고, 나머지는 소수점 위치에 주의해요.', [`${T2} ÷ ${per} = ${n} … ${rem}`, `${n} + ${rem} = <b>${round(n + rem, 2)}</b>`]); },
    () => { const sp = pick([1.2, 1.5, 2.4, 3.6, 4.5]), h = pick([0.5, 1.5, 2.5, 0.75]), dist = round(sp * h, 3), m = pick([2, 2.5, 3, 3.5, 4]);
      return N(`어떤 자전거는 ${dist}km를 ${h}시간 동안 갔어요. 같은 빠르기로 ${round(sp * m, 3)}km를 가려면 몇 시간이 걸릴까요?`, m, '시간', '1시간 동안 가는 거리부터 구해요.', [`1시간에: ${dist} ÷ ${h} = ${sp}km`, `${round(sp * m, 3)} ÷ ${sp} = <b>${m}시간</b>`]); },
  );

  T('g6-space',
    () => { const a = R(3, 6), b = R(3, 6), c = R(3, 5), two = 4 * ((a - 2) + (b - 2) + (c - 2));
      return N(`쌓기나무로 가로 ${a}개, 세로 ${b}개, 높이 ${c}층인 직육면체를 만든 다음 바닥을 포함한 겉면 전체에 물감을 칠했어요. 두 면에만 물감이 칠해진 쌓기나무는 몇 개일까요?`, two, '개', '두 면만 칠해진 것은 모서리 위에 있고, 꼭짓점에 있는 것은 빼요.', [`모서리마다 꼭짓점 2개를 뺀 수: 가로 ${a - 2}개, 세로 ${b - 2}개, 높이 ${c - 2}개`, `같은 모서리가 4개씩: (${a - 2} + ${b - 2} + ${c - 2}) × 4`, `<b>${two}개</b>`]); },
    () => { const v = [R(1, 3), R(1, 3), R(1, 3), R(1, 3)], s = v.reduce((x, y) => x + y, 0);
      return N(`위에서 본 모양이 2×2 정사각형이고, 각 칸에 쌓인 쌓기나무 수를 쓴 것이 ${v.join(', ')}이에요. 가장 높은 층에서 한 층을 모두 걷어 내면 남는 쌓기나무는 몇 개일까요?`, s - v.filter(x => x === Math.max(...v)).length, '개', '가장 높은 층에 있는 쌓기나무만 빠져요.', [`전체: ${v.join(' + ')} = ${s}개`, `가장 높은 층(${Math.max(...v)}층)의 쌓기나무: ${v.filter(x => x === Math.max(...v)).length}개`, `<b>${s - v.filter(x => x === Math.max(...v)).length}개</b>`]); },
  );

  T('g6-proportion',
    () => { const [a, b] = pick([[2, 3], [3, 5], [4, 5], [5, 7], [3, 4]]), k = R(10, 50), tot = (a + b) * k, give = R(1, k - 1) * 1;
      const A = a * k, B = b * k, move = (B - A) / 2;
      if (move % 1) return MT.top['g6-proportion'][1]();
      return N(`형과 동생이 구슬 ${tot}개를 ${b} : ${a}로 나누어 가졌어요. 형이 동생에게 몇 개를 주면 두 사람의 구슬 수가 같아질까요?`, move, '개', '먼저 비례배분으로 두 사람의 구슬 수를 구해요.', [`형: ${tot} × ${f(b, a + b)} = ${B}개, 동생: ${tot} × ${f(a, a + b)} = ${A}개`, `차: ${B - A}개, 그 절반을 주면 돼요.`, `<b>${move}개</b>`]); },
    () => { const [a, b] = pick([[3, 4], [2, 5], [5, 6], [4, 7]]), g1 = R(2, 6), g2 = R(2, 6);
      const x = a * g1, y = b * g1, wheelA = pick([20, 24, 30, 36]), wheelB = wheelA * a / b;
      const turnA = b * g2;
      return N(`서로 맞물려 돌아가는 톱니바퀴 가와 나의 톱니 수의 비가 ${a} : ${b}예요. 가가 ${turnA}바퀴 도는 동안 나는 몇 바퀴 돌까요?`, a * g2, '바퀴', '(톱니 수) × (회전 수)가 서로 같아요. 톱니 수와 회전 수는 반비례해요.', [`가의 톱니 ${a}k, 나의 톱니 ${b}k라 하면`, `${a}k × ${turnA} = ${b}k × □`, `□ = ${a} × ${turnA} ÷ ${b} = <b>${a * g2}바퀴</b>`]); },
  );

  T('g6-circle',
    () => { const r = R(2, 10), pi = 3.14;
      return N(`한 변이 ${2 * r}cm인 정사각형 안에 꼭 맞는 원을 그렸어요. 정사각형에서 원을 뺀 부분의 넓이는 몇 cm²일까요? (원주율 3.14)`, round(4 * r * r - pi * r * r, 2), 'cm²', '정사각형 넓이 − 원의 넓이', [`정사각형: ${2 * r} × ${2 * r} = ${4 * r * r}cm²`, `원: ${r} × ${r} × 3.14 = ${round(pi * r * r, 2)}cm²`, `<b>${round(4 * r * r - pi * r * r, 2)}cm²</b>`]); },
    () => { const r = R(2, 8) * 2, pi = 3.14;
      return N(`반지름이 ${r}cm인 반원의 둘레는 몇 cm일까요? (원주율 3.14, 지름 부분도 포함해요)`, round(2 * r * pi / 2 + 2 * r, 2), 'cm', '곡선 부분(원주의 절반)과 지름을 더해요.', [`곡선: ${2 * r} × 3.14 ÷ 2 = ${round(r * pi, 2)}cm`, `지름: ${2 * r}cm`, `<b>${round(r * pi + 2 * r, 2)}cm</b>`]); },
  );

  T('g6-solids',
    () => { const r = R(2, 6), h = R(5, 12), pi = 3.14, base = round(r * r * pi, 2), side = round(2 * r * pi * h, 2), tot = round(2 * base + side, 2);
      return N(`밑면의 반지름이 ${r}cm, 높이가 ${h}cm인 원기둥의 전개도 전체의 넓이(겉넓이)는 몇 cm²일까요? (원주율 3.14)`, tot, 'cm²', '밑면 2개와 옆면(직사각형)의 넓이를 더해요. 옆면의 가로는 밑면의 둘레예요.', [`밑면 하나: ${r} × ${r} × 3.14 = ${base}cm²`, `옆면: ${2 * r} × 3.14 × ${h} = ${side}cm²`, `${base} × 2 + ${side} = <b>${tot}cm²</b>`]); },
    () => { const w = pick([12.56, 18.84, 25.12, 31.4]), h = R(4, 10), r = round(w / 3.14 / 2, 2);
      return N(`원기둥의 전개도에서 옆면의 가로가 ${w}cm, 세로가 ${h}cm예요. 이 원기둥 밑면의 반지름과 높이의 합은 몇 cm일까요? (원주율 3.14)`, round(r + h, 2), 'cm', '옆면의 가로 = 밑면의 둘레 = 지름 × 3.14', [`지름: ${w} ÷ 3.14 = ${r * 2}cm → 반지름 ${r}cm`, `높이: ${h}cm`, `${r} + ${h} = <b>${round(r + h, 2)}cm</b>`]); },
  );
})();
