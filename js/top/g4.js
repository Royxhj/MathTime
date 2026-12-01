// 최상위 문제 은행: 4학년
(() => {
  const { R, pick, fmt, f, mf, round } = MT;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const T = (id, ...gens) => { MT.top = MT.top || {}; (MT.top[id] = MT.top[id] || []).push(...gens); };

  T('g4-bignum',
    () => { const k = pick([7, 8, 9]), digs = MT.distinct(0, 9, k);
      const nz = digs.filter(x => x).sort((a, b) => a - b), rest = digs.slice().sort((a, b) => a - b);
      rest.splice(rest.indexOf(nz[0]), 1);
      const s = String(nz[0]) + rest.join(''), n = Number(s);
      return N(`숫자 카드 ${MT.shuffle(digs.slice()).join(', ')}를 한 번씩 모두 써서 만들 수 있는 가장 작은 ${k}자리 수를 쓰세요.`, n, '', '맨 앞에는 0이 아닌 가장 작은 숫자를, 그 다음은 작은 숫자부터 차례로 놓아요.', [`맨 앞: ${nz[0]}`, `나머지: ${rest.join(', ')}`, `<b>${fmt(n)}</b>`]); },
    () => { const a = R(2, 8), x = a * 1e8 + R(1, 9) * 1e7, y = x + R(2, 6) * 1e7, n = (y - x) / 1e6 - 1;
      return N(`${fmt(x)}과 ${fmt(y)} 사이에 있는 수 중에서 백만 자리 아래가 모두 0인 수(예: ${fmt(x + 1e6)})는 몇 개일까요?`, n, '개', '100만씩 뛰어 세어 몇 번 만에 도착하는지 봐요.', [`두 수의 차: ${fmt(y - x)} = 100만 × ${(y - x) / 1e6}`, `사이에 있는 수: ${(y - x) / 1e6} − 1 = <b>${n}개</b>`]); },
  );

  T('g4-angle',
    () => { let h, m; do { h = R(1, 11); m = 2 * R(1, 29); } while (m === 30);
      const hr = 30 * h + m / 2, mn = 6 * m, ang = Math.abs(hr - mn), small = Math.min(ang, 360 - ang);
      return N(`시계가 ${h}시 ${m}분을 가리키고 있어요. 긴바늘과 짧은바늘이 이루는 작은 쪽의 각도는 몇 도일까요?`, small, '°', '긴바늘은 1분에 6°, 짧은바늘은 1시간에 30°이니 1분에 0.5°씩 움직여요.', [`짧은바늘: 12에서 ${30 * h} + ${m / 2} = ${hr}°`, `긴바늘: 12에서 6 × ${m} = ${mn}°`, `차: ${ang}°${ang > 180 ? ` → 작은 쪽 360 − ${ang}` : ''} = <b>${small}°</b>`]); },
    () => { const n = pick([5, 6, 8]), sum = (n - 2) * 180, known = Array.from({ length: n - 1 }, () => 5 * R(18, 30));
      const last = sum - known.reduce((a, b) => a + b, 0);
      if (last < 60 || last > 170) return MT.top['g4-angle'][1]();
      return N(`${n}각형의 각 ${n - 1}개의 크기가 ${known.join('°, ')}°예요. 나머지 한 각은 몇 도일까요?`, last, '°', `${n}각형은 삼각형 ${n - 2}개로 나눌 수 있어요.`, [`각의 합: 180 × ${n - 2} = ${sum}°`, `${sum} − ${known.reduce((a, b) => a + b, 0)} = <b>${last}°</b>`]); },
  );

  T('g4-muldiv',
    () => { const d = R(13, 39), q = R(15, 40), r = R(1, d - 1), n = d * q + r;
      return N(`어떤 수를 ${d}로 나누었더니 몫이 ${q}, 나머지가 ${r}이었어요. 어떤 수를 ${d + 1}로 나누면 몫과 나머지의 합은 얼마일까요?`, Math.floor(n / (d + 1)) + (n % (d + 1)), '', '먼저 어떤 수를 구해요.', [`어떤 수: ${d} × ${q} + ${r} = ${n}`, `${n} ÷ ${d + 1} = ${Math.floor(n / (d + 1))} … ${n % (d + 1)}`, `${Math.floor(n / (d + 1))} + ${n % (d + 1)} = <b>${Math.floor(n / (d + 1)) + (n % (d + 1))}</b>`]); },
    () => { const d = R(15, 45), lo = R(200, 400), hi = lo + R(200, 400), cnt = Math.floor(hi / d) - Math.floor(lo / d);
      return N(`${lo}보다 크고 ${hi} 이하인 수 중에서 ${d}로 나누어떨어지는 수는 몇 개일까요?`, cnt, '개', `${hi}까지의 ${d}의 배수 개수에서 ${lo}까지의 개수를 빼요.`, [`${hi} ÷ ${d} = ${Math.floor(hi / d)} …`, `${lo} ÷ ${d} = ${Math.floor(lo / d)} …`, `${Math.floor(hi / d)} − ${Math.floor(lo / d)} = <b>${cnt}개</b>`]); },
  );

  T('g4-move',
    () => { const k = R(5, 23), deg = (90 * k) % 360;
      return N(`도형을 시계 방향으로 90°씩 ${k}번 돌렸어요. 처음 모양에서 시계 방향으로 몇 도 돌린 것과 같을까요? (0° 이상 360° 미만으로 답해요)`, deg, '°', '360° 돌리면 처음 모양이 돼요.', [`90 × ${k} = ${90 * k}°`, `${90 * k} ÷ 360 = ${Math.floor(90 * k / 360)} … ${deg}`, `<b>${deg}°</b>`]); },
    () => { const a = R(3, 15), b = R(1, 12), deg = (((a - b) * 90) % 360 + 360) % 360;
      return N(`도형을 시계 방향으로 90°씩 ${a}번 돌린 다음, 시계 반대 방향으로 90°씩 ${b}번 돌렸어요. 처음 도형을 시계 방향으로 몇 도 돌린 것과 같을까요? (0° 이상 360° 미만)`, deg, '°', '반대 방향은 빼고, 360°마다 처음 모양이 돼요.', a >= b ? [`시계 방향으로 ${a} − ${b} = ${a - b}번 돌린 것과 같아요.`, `90°씩 4번 돌리면 처음 모양이 되므로 ${a - b} ÷ 4의 나머지 ${(a - b) % 4}번만 생각해요.`, `90 × ${(a - b) % 4} = <b>${deg}°</b>`] : [`시계 반대 방향으로 ${b} − ${a} = ${b - a}번 돌린 것과 같아요.`, `90°씩 4번 돌리면 처음 모양이 되므로 시계 반대 방향으로 ${(b - a) % 4}번, ${90 * ((b - a) % 4)}° 돌린 것과 같아요.`, `시계 방향으로 바꾸면 ${deg ? `360 − ${360 - deg} = ` : ''}<b>${deg}°</b>`]); },
  );

  T('g4-bar',
    () => { const unit = pick([2, 5, 10]), v = [R(3, 12), R(3, 12), R(3, 12), R(3, 12)], tot = v.reduce((a, b) => a + b, 0), hi = Math.max(...v), lo = Math.min(...v);
      if (hi === lo) return MT.top['g4-bar'][0]();
      return N(`막대그래프의 세로 눈금 한 칸이 ${unit}명을 나타내요. 네 반의 막대가 각각 ${v.join('칸, ')}칸이에요. 가장 많은 반과 가장 적은 반의 학생 수의 차에 네 반 전체 학생 수를 더하면 얼마일까요?`, (hi - lo + tot) * unit, '', '칸 수로 먼저 계산한 다음 한 칸이 나타내는 수를 곱해도 돼요.', [`차: ${hi} − ${lo} = ${hi - lo}칸 → ${hi - lo} × ${unit} = ${(hi - lo) * unit}명`, `전체: ${v.join(' + ')} = ${tot}칸 → ${tot} × ${unit} = ${tot * unit}명`, `${(hi - lo) * unit} + ${tot * unit} = <b>${(hi - lo + tot) * unit}</b>`]); },
    () => { const unit = pick([5, 10]), a = R(4, 12) * unit, b = R(4, 12) * unit, c = R(4, 12) * unit, tot = a + b + c + R(4, 12) * unit, d = tot - a - b - c;
      return N(`네 가게의 판매량을 막대그래프로 나타내려고 해요. 가 ${a}개, 나 ${b}개, 다 ${c}개이고 네 가게의 합은 ${tot}개예요. 세로 눈금 한 칸을 ${unit}개로 하면 라 가게의 막대는 몇 칸일까요?`, d / unit, '칸', '라 가게의 판매량부터 구해요.', [`라: ${tot} − ${a} − ${b} − ${c} = ${d}개`, `${d} ÷ ${unit} = <b>${d / unit}칸</b>`]); },
  );

  T('g4-pattern',
    () => { const n = R(10, 30);
      return N(`바둑돌을 1개, 3개, 5개, 7개, … 처럼 2개씩 늘어나게 늘어놓아요. 첫째부터 ${n}째까지 늘어놓은 바둑돌은 모두 몇 개일까요?`, n * n, '개', '1, 1+3, 1+3+5, … 의 결과를 살펴보면 규칙이 보여요.', [`1 = 1×1, 1+3 = 2×2, 1+3+5 = 3×3`, `${n}째까지: ${n} × ${n} = <b>${n * n}개</b>`]); },
    () => { const a = R(2, 5), d = R(3, 7), n = R(15, 30), t = a + d * (n - 1);
      const k = Math.floor((t - a) / d) + 1;
      return N(`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … 처럼 커지는 수 배열에서 ${t}는 몇째 수일까요?`, n, '째', `${a}에서 ${d}씩 몇 번 커졌는지 봐요.`, [`${t} − ${a} = ${t - a}`, `${t - a} ÷ ${d} = ${n - 1}번 커짐`, `<b>${n}째</b>`]); },
  );

  T('g4-fracadd',
    () => { const d = pick([5, 6, 7, 8, 9]), a = R(2, 4), an = R(1, d - 1), bn = R(1, d - 1);
      const x = a * d + an, y = d + bn, tot = x + y, r = x - y, sh = n => (n % d ? mf(Math.floor(n / d), n % d, d) : String(n / d));
      const ans = r % d === 0 ? { type: 'number', answer: r / d } : r > d ? { type: 'mixed', answer: [Math.floor(r / d), r % d, d] } : { type: 'fraction', answer: [r, d] };
      return { q: `어떤 수에서 ${mf(1, bn, d)}를 빼야 할 것을 잘못하여 더했더니 ${sh(tot)}가 되었어요. 바르게 계산한 값은 얼마일까요?`, ...ans, hint: '잘못 더한 것을 거꾸로 빼서 어떤 수를 먼저 구해요.', steps: [`어떤 수: ${sh(tot)} − ${mf(1, bn, d)} = ${sh(x)}`, `바른 계산: ${sh(x)} − ${mf(1, bn, d)} = <b>${sh(r)}</b>`] }; },
    () => { const d = pick([6, 7, 8, 9, 10, 11, 12]), tot = d + R(2, d - 1), pairs = [];
      for (let a = 1; a < tot; a++) { const b = tot - a; if (a < d && b < d && a <= b) pairs.push([a, b]); }
      return N(`분모가 ${d}인 두 진분수의 합이 ${mf(1, tot - d, d)}예요. 두 진분수의 짝은 모두 몇 가지일까요? (순서만 바꾼 것은 같은 것으로 봐요)`, pairs.length, '가지', `두 분자의 합이 ${tot}이고, 분자는 ${d}보다 작아야 해요.`, [pairs.map(([a, b]) => `${a}+${b}`).join(', '), `<b>${pairs.length}가지</b>`]); },
  );

  T('g4-tri',
    () => { const top = 5 * R(4, 28);
      return N(`이등변삼각형의 꼭짓각(같은 두 변 사이의 각)이 ${top}°예요. 밑각 한 개는 몇 도일까요?`, (180 - top) / 2, '°', '두 밑각의 크기는 같아요.', [`두 밑각의 합: 180 − ${top} = ${180 - top}°`, `${180 - top} ÷ 2 = <b>${(180 - top) / 2}°</b>`]); },
    () => { const p = R(30, 70), side = R(8, 20), base = p - 2 * side;
      if (base <= 0 || base >= 2 * side) return MT.top['g4-tri'][0]();
      return N(`정삼각형과 이등변삼각형이 한 변을 함께 쓰고 있어요. 정삼각형의 둘레는 ${3 * base}cm이고, 이등변삼각형의 둘레는 ${p}cm예요. 함께 쓰는 변이 이등변삼각형의 밑변일 때, 이등변삼각형의 길이가 같은 한 변은 몇 cm일까요?`, side, 'cm', '정삼각형의 한 변이 이등변삼각형의 밑변이에요.', [`정삼각형 한 변: ${3 * base} ÷ 3 = ${base}cm`, `같은 두 변의 합: ${p} − ${base} = ${p - base}cm`, `${p - base} ÷ 2 = <b>${side}cm</b>`]); },
  );

  T('g4-decimal',
    () => { const x = R(200, 900) / 100, a = R(100, 500) / 100, wrong = round(x - a, 2);
      if (wrong <= 0) return MT.top['g4-decimal'][1]();
      return N(`어떤 수에 ${a}를 더해야 할 것을 잘못하여 뺐더니 ${wrong}가 되었어요. 바르게 계산한 값은 얼마일까요?`, round(x + a, 2), '', '어떤 수를 먼저 구해요.', [`어떤 수: ${wrong} + ${a} = ${round(x, 2)}`, `${round(x, 2)} + ${a} = <b>${round(x + a, 2)}</b>`]); },
    () => { const ds = MT.distinct(1, 9, 4), big = ds.slice().sort((a, b) => b - a), sm = ds.slice().sort((a, b) => a - b);
      const mx = (big[0] * 100 + big[1] * 10 + big[2] * 1 + big[3] * 0) / 100 * 1, mxv = round(big[0] + big[1] / 10 + big[2] / 100, 2), mnv = round(sm[0] + sm[1] / 10 + sm[2] / 100, 2);
      return N(`숫자 카드 ${MT.shuffle(ds.slice()).join(', ')} 중 3장을 골라 □.□□ 모양의 소수를 만들어요. 가장 큰 수와 가장 작은 수의 합은 얼마일까요?`, round(mxv + mnv, 2), '', '자연수 자리부터 큰 숫자(작은 숫자)를 놓아요.', [`가장 큰 수: ${mxv}`, `가장 작은 수: ${mnv}`, `${mxv} + ${mnv} = <b>${round(mxv + mnv, 2)}</b>`]); },
  );

  T('g4-quad',
    () => { const d = 10 * R(1, 8), big = (180 + d) / 2;
      return N(`평행사변형에서 이웃한 두 각의 크기의 차가 ${d}°예요. 큰 각은 몇 도일까요?`, big, '°', '평행사변형의 이웃한 두 각의 합은 180°예요.', [`큰 각 + 작은 각 = 180°, 큰 각 − 작은 각 = ${d}°`, `큰 각: (180 + ${d}) ÷ 2 = <b>${big}°</b>`]); },
    () => { const s = R(5, 15), p = 4 * s, a = 5 * R(8, 16);
      return N(`둘레가 ${p}cm인 마름모가 있어요. 한 각이 ${a}°일 때, 한 변의 길이와 이 각의 이웃한 각의 크기를 더한 수는 얼마일까요?`, s + 180 - a, '', '마름모는 네 변의 길이가 같고, 이웃한 두 각의 합은 180°예요.', [`한 변: ${p} ÷ 4 = ${s}cm`, `이웃한 각: 180 − ${a} = ${180 - a}°`, `${s} + ${180 - a} = <b>${s + 180 - a}</b>`]); },
  );

  T('g4-line',
    () => { const t = [R(10, 18), 0, 0, 0, 0]; for (let i = 1; i < 5; i++) t[i] = t[i - 1] + R(-3, 5);
      const ch = t.slice(1).map((x, i) => x - t[i]), mx = Math.max(...ch.map(Math.abs)), at = ch.findIndex(c => Math.abs(c) === mx);
      return N(`9시부터 1시간마다 잰 기온이 ${t.join('°, ')}°예요. 꺾은선그래프에서 선이 가장 많이 기울어진 때, 기온은 몇 도 변했을까요?`, mx, '°', '이웃한 두 값의 차가 가장 큰 곳을 찾아요.', [`차례로 ${ch.map(c => (c > 0 ? `${c}° 오름` : c < 0 ? `${-c}° 내림` : '그대로')).join(', ')}`, `가장 큰 변화: <b>${mx}°</b>`]); },
    () => { const a = R(10, 30) * 2, b = a + R(2, 10) * 2;
      return N(`일정한 빠르기로 물을 넣는 수조의 물 높이를 꺾은선그래프로 나타냈어요. 오전 10시의 물 높이는 ${a}cm, 오후 2시의 물 높이는 ${b}cm였어요. 낮 12시의 물 높이는 몇 cm였을까요?`, (a + b) / 2, 'cm', '10시와 2시의 한가운데가 12시예요.', [`(${a} + ${b}) ÷ 2 = <b>${(a + b) / 2}cm</b>`]); },
  );

  T('g4-polygon',
    () => { const n = R(5, 12);
      return N(`${n}각형의 대각선은 모두 몇 개일까요?`, (n * (n - 3)) / 2, '개', '한 꼭짓점에서 그을 수 있는 대각선은 (꼭짓점 수 − 3)개이고, 두 번씩 세어져요.', [`한 꼭짓점에서: ${n} − 3 = ${n - 3}개`, `${n} × ${n - 3} ÷ 2 = <b>${(n * (n - 3)) / 2}개</b>`]); },
    () => { const n = pick([5, 6, 8, 9, 10, 12]), sum = (n - 2) * 180;
      return N(`모든 변의 길이와 모든 각의 크기가 같은 ${n}각형에서 한 각의 크기는 몇 도일까요?`, sum / n, '°', `${n}각형은 삼각형 ${n - 2}개로 나눌 수 있어요.`, [`각의 합: 180 × ${n - 2} = ${sum}°`, `${sum} ÷ ${n} = <b>${sum / n}°</b>`]); },
  );
})();
