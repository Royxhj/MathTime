// 최상위 문제 은행: 2학년. 거꾸로 생각하기, 경우의 수, 조건 맞추기처럼 깊이 생각해야 하는 문제
(() => {
  const { R, pick, fmt } = MT;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const T = (id, ...gens) => { MT.top = MT.top || {}; (MT.top[id] = MT.top[id] || []).push(...gens); };

  T('g2-num3',
    () => { const d = pick([[1, 2, 3], [2, 4, 5], [1, 5, 7], [3, 6, 8], [2, 7, 9]]), [a, b, c] = MT.shuffle(d.slice());
      const all = [];
      for (const x of d) for (const y of d) for (const z of d) if (x !== y && y !== z && x !== z) all.push(x * 100 + y * 10 + z);
      all.sort((p, q) => q - p);
      return N(`숫자 카드 ${a}, ${b}, ${c}를 한 번씩 모두 써서 세 자리 수를 만들어요. 셋째로 큰 수는 얼마일까요?`, all[2], '', '백의 자리에 큰 숫자부터 놓아 차례로 써 봐요.', [`큰 수부터: ${all.slice(0, 3).join(', ')}, …`, `셋째로 큰 수: <b>${all[2]}</b>`]); },
    () => { const h = R(2, 8), tens = R(1, 8), kind = pick(['홀수', '짝수']);
      const xs = Array.from({ length: 10 }, (_, u) => u).filter(u => u > tens && (kind === '홀수' ? u % 2 : u % 2 === 0));
      if (!xs.length) return MT.top['g2-num3'][0]();
      return N(`백의 자리 숫자가 ${h}, 십의 자리 숫자가 ${tens}인 세 자리 수 중에서 일의 자리 숫자가 십의 자리 숫자보다 큰 ${kind}는 모두 몇 개일까요?`, xs.length, '개', `일의 자리에 ${tens}보다 큰 숫자 중 ${kind}가 되는 숫자를 찾아요.`, [`${xs.map(u => h * 100 + tens * 10 + u).join(', ')}`, `<b>${xs.length}개</b>`]); },
  );

  T('g2-shape',
    () => { const n = R(3, 12);
      return N(`성냥개비로 삼각형 ${n}개를 옆으로 이어 붙여 만들려고 해요. 이웃한 삼각형은 변을 하나씩 함께 써요. 성냥개비는 모두 몇 개 필요할까요?`, 2 * n + 1, '개', '첫 삼각형은 3개, 그 뒤로는 하나 붙일 때마다 2개씩 더 필요해요.', [`첫 삼각형: 3개`, `나머지 ${n - 1}개: 2 × ${n - 1} = ${2 * (n - 1)}개`, `3 + ${2 * (n - 1)} = <b>${2 * n + 1}개</b>`]); },
    () => { const n = R(2, 7);
      return N(`정사각형 ${n}개를 한 줄로 이어 붙여 긴 사각형을 만들었어요. 이 그림에서 찾을 수 있는 사각형은 모두 몇 개일까요?`, (n * (n + 1)) / 2, '개', '작은 사각형 1칸짜리, 2칸짜리, … 로 나누어 세요.', [...Array.from({ length: n }, (_, k) => `${k + 1}칸짜리: ${n - k}개`), `모두 <b>${(n * (n + 1)) / 2}개</b>`]); },
  );

  T('g2-addsub',
    () => { const x = R(20, 60), a = R(11, 39), b = R(11, 39), wrong = x - a, ans = x + a + b; if (wrong < 1) return MT.top['g2-addsub'][0]();
      return N(`어떤 수에 ${a}를 더해야 할 것을 잘못하여 뺐더니 ${wrong}가 되었어요. 바르게 계산한 값에 ${b}를 더하면 얼마일까요?`, ans, '', '먼저 어떤 수를 거꾸로 구해요.', [`어떤 수: ${wrong} + ${a} = ${x}`, `바른 계산: ${x} + ${a} = ${x + a}`, `${x + a} + ${b} = <b>${ans}</b>`]); },
    () => { const a = R(3, 9), b = R(1, 9);
      // □3 + 2□ 꼴: 두 자리 수 [a][3] + [2][b]
      const t = R(2, 6), u = R(1, 8), x = a * 10 + u, y = t * 10 + b, s = x + y;
      return N(`두 자리 수 □${u}와 ${t}□의 합이 ${s}예요. 앞의 □에 들어갈 숫자와 뒤의 □에 들어갈 숫자의 합은 얼마일까요?`, a + b, '', '일의 자리끼리 먼저 더해 보고, 받아올림이 있는지 살펴봐요.', [`일의 자리: ${u} + □ 의 일의 자리가 ${s % 10} → 뒤의 □ = ${b}${u + b >= 10 ? ' (받아올림 1)' : ''}`, `십의 자리: □ + ${t}${u + b >= 10 ? ' + 1' : ''} = ${Math.floor(s / 10)} → 앞의 □ = ${a}`, `${a} + ${b} = <b>${a + b}</b>`]); },
  );

  T('g2-cm',
    () => { let a, b; do { a = R(4, 9); b = R(2, 6); } while (a === b);
      const L = [...new Set([a, b, a + b, a - b])].sort((x, y) => x - y);
      return N(`길이가 ${a}cm인 막대와 ${b}cm인 막대가 하나씩 있어요. 막대 하나로 재기, 두 막대를 이어서 재기, 두 막대를 겹쳐서 남는 부분으로 재기를 할 수 있어요. 잴 수 있는 길이는 모두 몇 가지일까요?`, L.length, '가지', '같은 길이가 두 번 나오면 한 가지로 세요.', [`하나씩: ${a}cm, ${b}cm`, `이어서: ${a + b}cm, 겹쳐서: ${a - b}cm`, `서로 다른 길이: ${L.join('cm, ')}cm → <b>${L.length}가지</b>`]); },
    () => { const s = R(3, 6), k = R(3, 5);
      return N(`한 변이 ${s}cm인 정사각형 ${k}개를 한 줄로 겹치지 않게 이어 붙였어요. 만든 모양의 바깥 둘레는 몇 cm일까요?`, 2 * (s * k) + 2 * s, 'cm', '긴 변 2개와 짧은 변 2개를 더해요.', [`긴 변: ${s} × ${k} = ${s * k}cm`, `${s * k} + ${s * k} + ${s} + ${s} = <b>${2 * s * k + 2 * s}cm</b>`]); },
  );

  T('g2-classify',
    () => { const tot = R(20, 30), a = R(8, 14), b = R(7, 13), both = R(3, Math.min(a, b) - 1), none = tot - (a + b - both);
      if (none < 0) return MT.top['g2-classify'][0]();
      return N(`우리 반 ${tot}명 중 사과를 좋아하는 학생은 ${a}명, 포도를 좋아하는 학생은 ${b}명, 둘 다 좋아하는 학생은 ${both}명이에요. 둘 다 좋아하지 않는 학생은 몇 명일까요?`, none, '명', '둘 다 좋아하는 학생은 두 번 세었어요.', [`사과나 포도를 좋아하는 학생: ${a} + ${b} − ${both} = ${a + b - both}명`, `${tot} − ${a + b - both} = <b>${none}명</b>`]); },
    () => { const tot = R(22, 30), boys = R(10, 15), gl = R(5, 9), bg = R(2, Math.min(boys, gl) - 1), ans = tot - boys - (gl - bg);
      return N(`우리 반 ${tot}명을 남학생·여학생, 안경을 쓴 학생·안 쓴 학생으로 나누었어요. 남학생은 ${boys}명, 안경을 쓴 학생은 ${gl}명, 그중 남학생은 ${bg}명이에요. 안경을 쓰지 않은 여학생은 몇 명일까요?`, ans, '명', '여학생 수와 안경 쓴 여학생 수를 먼저 구해요.', [`여학생: ${tot} − ${boys} = ${tot - boys}명`, `안경 쓴 여학생: ${gl} − ${bg} = ${gl - bg}명`, `${tot - boys} − ${gl - bg} = <b>${ans}명</b>`]); },
  );

  T('g2-mulintro',
    () => { const a = R(3, 6), b = R(2, 5), c = R(2, 4);
      return N(`자동차 한 대에 바퀴가 4개, 자전거 한 대에 바퀴가 2개, 세발자전거 한 대에 바퀴가 3개 있어요. 자동차 ${a}대, 자전거 ${b}대, 세발자전거 ${c}대의 바퀴는 모두 몇 개일까요?`, 4 * a + 2 * b + 3 * c, '개', '종류마다 몇의 몇 배인지 구해서 더해요.', [`자동차: 4 × ${a} = ${4 * a}`, `자전거: 2 × ${b} = ${2 * b}`, `세발자전거: 3 × ${c} = ${3 * c}`, `<b>${4 * a + 2 * b + 3 * c}개</b>`]); },
    () => { const heads = R(6, 10), rab = R(2, heads - 2), legs = 4 * rab + 2 * (heads - rab);
      return N(`닭과 토끼가 모두 ${heads}마리 있고, 다리는 모두 ${legs}개예요. 토끼는 몇 마리일까요?`, rab, '마리', '모두 닭이라고 생각하면 다리가 몇 개 모자라는지 봐요.', [`모두 닭이면 다리: 2 × ${heads} = ${2 * heads}개`, `모자란 다리: ${legs} − ${2 * heads} = ${legs - 2 * heads}개`, `토끼 한 마리는 다리가 2개 더 많아요: ${legs - 2 * heads} ÷ 2 = <b>${rab}마리</b>`]); },
  );

  T('g2-num4',
    () => { const th = R(1, 6), S = th + R(2, 6), xs = [];
      for (let x = th * 1000; x < th * 1000 + 1000; x++) if (String(x).split('').reduce((a, b) => a + Number(b), 0) === S) xs.push(x);
      return N(`천의 자리 숫자가 ${th}이고, 네 자리 숫자의 합이 ${S}인 네 자리 수는 모두 몇 개일까요?`, xs.length, '개', `백·십·일의 자리 숫자의 합이 ${S - th}가 되어야 해요. 백의 자리 숫자를 0부터 차례로 정해 세어 봐요.`, [`백 + 십 + 일 = ${S} − ${th} = ${S - th}`, xs.length <= 12 ? xs.join(', ') : `${xs.slice(0, 6).join(', ')}, …, ${xs.slice(-2).join(', ')}`, `<b>${xs.length}개</b>`]); },
    () => { const a = R(1, 4), b = R(1, 9), c = R(1, 9), x = a * 1000 + b * 100 + c * 10, step = 100, k = R(3, 7), y = x + step * k;
      return N(`어떤 수에서 100씩 ${k}번 뛰어 센 다음 1000을 더했더니 ${fmt(y + 1000)}가 되었어요. 어떤 수는 얼마일까요?`, x, '', '거꾸로 1000을 빼고, 100씩 거꾸로 뛰어 세요.', [`${fmt(y + 1000)} − 1000 = ${fmt(y)}`, `100씩 ${k}번 거꾸로: ${fmt(y)} − ${100 * k} = <b>${fmt(x)}</b>`]); },
  );

  T('g2-mul',
    () => { const a = R(2, 9), b = R(2, 9), c = R(2, 9), p = a * b;
      const pairs = []; for (let x = 1; x <= 9; x++) for (let y = x; y <= 9; y++) if (x * y === p) pairs.push(`${x}×${y}`);
      return N(`곱셈구구에서 곱이 ${p}가 되는 두 수의 짝은 몇 가지일까요? (순서만 바꾼 것은 같은 것으로 봐요, 1부터 9까지의 수)`, pairs.length, '가지', `1단부터 9단까지 ${p}가 나오는지 찾아봐요.`, [pairs.join(', '), `<b>${pairs.length}가지</b>`]); },
    () => { const a = R(3, 9), b = R(3, 9), t = a * b, give = R(2, a - 1), left = t - give * b;
      return N(`사탕이 한 봉지에 ${a}개씩 ${b}봉지 있어요. 친구 ${b}명에게 ${give}개씩 나누어 주었다면 남은 사탕은 몇 개일까요?`, left, '개', '전체 개수와 나누어 준 개수를 곱셈구구로 구해요.', [`전체: ${a} × ${b} = ${t}개`, `준 것: ${give} × ${b} = ${give * b}개`, `${t} − ${give * b} = <b>${left}개</b>`]); },
  );

  T('g2-meter',
    () => { const m = R(2, 4), cm = R(10, 80), k = R(2, 3), cut = R(20, 60), tot = (m * 100 + cm) * k - cut;
      return N(`${m}m ${cm}cm인 끈 ${k}개를 이었더니 매듭으로 모두 ${cut}cm가 줄었어요. 이은 끈은 몇 cm일까요?`, tot, 'cm', '1m = 100cm로 바꾸어 계산해요.', [`끈 하나: ${m * 100 + cm}cm`, `${k}개: ${(m * 100 + cm) * k}cm`, `${(m * 100 + cm) * k} − ${cut} = <b>${tot}cm</b>`]); },
    () => { const a = R(120, 180), b = R(110, 170), c = a + b - R(30, 60);
      return N(`길이가 ${a}cm, ${b}cm인 두 막대를 겹쳐서 이었더니 전체 길이가 ${Math.floor(c / 100)}m${c % 100 ? ` ${c % 100}cm` : ''}가 되었어요. 겹친 부분은 몇 cm일까요?`, a + b - c, 'cm', '두 막대 길이의 합에서 전체 길이를 빼요.', [`두 막대의 합: ${a} + ${b} = ${a + b}cm`, `전체: ${c}cm`, `${a + b} − ${c} = <b>${a + b - c}cm</b>`]); },
  );

  T('g2-time',
    () => { const h = R(1, 3), m = pick([0, 10, 20, 30]), dur = pick([30, 35, 40, 45]), rest = pick([5, 10]), k = 3;
      const total = dur * k + rest * (k - 1), st = h * 60 + m, en = st + total, tm = t => `${Math.floor(t / 60)}시${t % 60 ? ` ${t % 60}분` : ''}`;
      return N(`${tm(st)}에 첫 수업을 시작해서 ${tm(en)}에 셋째 수업이 끝났어요. 수업 사이에는 쉬는 시간이 ${rest}분씩 있었어요. 수업 시간이 모두 같다면 수업 한 번은 몇 분일까요?`, dur, '분', '전체 걸린 시간에서 쉬는 시간을 빼고, 수업 3번으로 나누어요.', [`전체: ${tm(st)}부터 ${tm(en)}까지 ${total}분`, `쉬는 시간 2번: ${rest * 2}분`, `${total} − ${rest * 2} = ${dur * 3}분, 3번이니까 <b>${dur}분</b>`]); },
    () => { const fast = R(2, 5), hrs = R(3, 8);
      return N(`1시간에 ${fast}분씩 빨라지는 시계가 있어요. 오늘 오전 9시에 정확히 맞추었다면, 같은 날 ${9 + hrs > 12 ? `오후 ${9 + hrs - 12}` : 9 + hrs === 12 ? '낮 12' : `오전 ${9 + hrs}`}시에 이 시계는 정확한 시각보다 몇 분 빠를까요?`, fast * hrs, '분', '몇 시간이 지났는지 먼저 구해요.', [`지난 시간: ${hrs}시간`, `${fast} × ${hrs} = <b>${fast * hrs}분</b>`]); },
  );

  T('g2-table',
    () => { const a = R(3, 8), b = R(3, 8), c = R(3, 8), tot = a + b + c + R(4, 9), d = tot - a - b - c, v = [a, b, c, d], ans = Math.max(...v) - Math.min(...v);
      return N(`좋아하는 계절을 조사했더니 봄 ${a}명, 여름 ${b}명, 가을 ${c}명이고 나머지는 겨울이에요. 모두 ${tot}명이라면 가장 많은 계절과 가장 적은 계절의 학생 수 차이는 몇 명일까요?`, ans, '명', '먼저 겨울을 좋아하는 학생 수를 구해요.', [`겨울: ${tot} − ${a} − ${b} − ${c} = ${d}명`, `가장 많은 수 ${Math.max(...v)}명, 가장 적은 수 ${Math.min(...v)}명`, `<b>${ans}명</b>`]); },
    () => { const per = 2, cols = [R(2, 6), R(2, 6), R(2, 6)], tot = cols.reduce((x, y) => x + y, 0) * per;
      return N(`그래프에서 ○ 하나가 학생 ${per}명을 나타내요. 세 반의 ○가 각각 ${cols.join('개, ')}개라면 세 반의 학생은 모두 몇 명일까요?`, tot, '명', '○의 수를 모두 더한 다음 2배 해요.', [`○: ${cols.join(' + ')} = ${tot / per}개`, `${tot / per} × ${per} = <b>${tot}명</b>`]); },
  );

  T('g2-pattern',
    () => { const a = R(1, 5), d = R(2, 4), n = R(8, 12);
      return N(`수가 ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … 처럼 일정하게 커져요. ${n}번째 수는 얼마일까요?`, a + (n - 1) * d, '', `${d}씩 커지고, ${n}번째까지는 ${n - 1}번 커져요.`, [`${d} × ${n - 1} = ${d * (n - 1)}`, `${a} + ${d * (n - 1)} = <b>${a + (n - 1) * d}</b>`]); },
    () => { const pat = pick([['●', '▲', '■'], ['🍎', '🍌', '🍇', '🍓'], ['★', '♥', '♥']]), n = R(20, 40), L = pat.length;
      const cnt = Math.floor(n / L) * pat.filter(x => x === pat[0]).length + pat.slice(0, n % L).filter(x => x === pat[0]).length;
      return N(`${pat.join(' ')} ${pat.join(' ')} … 이 규칙으로 ${n}개를 늘어놓으면 ${pat[0]}는 몇 개일까요?`, cnt, '개', `${L}개씩 묶음이 되풀이돼요.`, [`${n} = ${L} × ${Math.floor(n / L)} + ${n % L}`, `묶음 ${Math.floor(n / L)}개에 ${pat[0]} ${pat.filter(x => x === pat[0]).length}개씩, 남은 ${n % L}개에 ${pat.slice(0, n % L).filter(x => x === pat[0]).length}개`, `<b>${cnt}개</b>`]); },
  );
})();
