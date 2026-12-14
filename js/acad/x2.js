// 학원 심화 더하기(더 어려운 문제): 2학년. 4~6단계로 풀거나 모든 경우를 빠짐없이 따져야 하는 문제 (단원마다 2가지)
(() => {
  const { R, pick, shuffle } = MT;
  const { N, rt, range, perms, list } = MT.topx;
  // 더 어려운 학원 심화 문제 은행. x3~x6에서도 쓴다
  const B = (MT.acadx.B = (id, ...gens) => { MT.acad2 = MT.acad2 || {}; (MT.acad2[id] = MT.acad2[id] || []).push(...gens.map(rt)); });
  const DAY = ['일', '월', '화', '수', '목', '금', '토'];

  B('g2-num3',
    () => { const a = R(1, 3), b = R(1, 3), c = R(2, 6), P = R(10, 35) * 10, ways = [];
      for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) for (let k = 0; k <= c; k++) if (i * 100 + j * 50 + k * 10 === P) ways.push([i, j, k]);
      if (ways.length < 2) return null;
      return N(`100원짜리 동전 ${a}개, 50원짜리 동전 ${b}개, 10원짜리 동전 ${c}개가 있어요. 이 중에서 몇 개를 골라 ${P}원을 만드는 방법은 모두 몇 가지일까요? (쓰지 않는 동전이 있어도 돼요)`, ways.length, '가지', '100원짜리를 많이 쓰는 경우부터 차례로 정하고, 남은 돈을 50원짜리와 10원짜리로 만들 수 있는지 따져요.', [...ways.map(([i, j, k]) => `100원 ${i}개, 50원 ${j}개, 10원 ${k}개`), `<b>${ways.length}가지</b>`]); },
    () => { const k = pick([2, 3, 4]), lo = R(1, 5) * 100, T = R(5, 9), ok = range(lo + 1, 999, x => { const [h, t, u] = String(x).split('').map(Number); return h === k * u && h !== t && t !== u && h !== u && t < T; });
      if (ok.length < 2 || ok.length > 12) return null;
      return N(`다음 조건을 모두 만족하는 세 자리 수는 모두 몇 개일까요?<br>· ${lo}보다 큽니다.<br>· 백의 자리 숫자는 일의 자리 숫자의 ${k}배입니다.<br>· 십의 자리 숫자는 ${T}보다 작습니다.<br>· 세 숫자는 모두 다릅니다.`, ok.length, '개', '먼저 백의 자리와 일의 자리에 올 수 있는 숫자 짝을 찾고, 그다음 십의 자리 숫자를 정해요.', [`(백, 일) 짝: ${range(1, 4).filter(u => k * u <= 9).map(u => `(${k * u}, ${u})`).join(', ')}`, `${lo}보다 크고 십의 자리가 ${T}보다 작으며 세 숫자가 다른 수: ${list(ok)}`, `<b>${ok.length}개</b>`]); },
  );

  B('g2-shape',
    () => { const n = R(2, 6), m = R(0, 2), parts = range(1, n + 1).map(s => n + 2 - s), one = parts.reduce((a, b) => a + b, 0), tot = one * (m + 1);
      return N(`삼각형의 한 꼭짓점에서 마주 보는 변까지 선분을 ${n}개 그었어요.${m ? ` 그리고 밑변과 나란한 선분을 ${m}개 더 그었어요.` : ''} 그림에서 찾을 수 있는 크고 작은 삼각형은 모두 몇 개일까요?`, tot, '개', `먼저 밑변 위에 있는 삼각형만 세어요. 작은 삼각형 1개짜리, 2개를 합친 것, 3개를 합친 것…으로 나누어 세요.${m ? ' 밑변과 나란한 선분마다 같은 개수의 삼각형이 또 생겨요.' : ''}`, [...parts.map((c, i) => `밑변 위, 작은 삼각형 ${i + 1}개로 된 삼각형: ${c}개`), `밑변 위: ${parts.join(' + ')} = ${one}개`, m ? `밑변과 나란한 선분 ${m}개 위에도 ${one}개씩: ${one} × ${m + 1} = <b>${tot}개</b>` : `<b>${tot}개</b>`]); },
    () => { const t = R(1, 6), d = R(1, 4), q = t + d, p = R(1, 5), n = t + q + p, S = 3 * t + 4 * q + 5 * p, ok = [];
      for (let a = 0; a <= n; a++) { const b = a + d, e = n - a - b; if (e >= 0 && 3 * a + 4 * b + 5 * e === S) ok.push([a, b, e]); }
      if (ok.length !== 1) return null;
      return N(`삼각형, 사각형, 오각형이 모두 ${n}개 있어요. 사각형은 삼각형보다 ${d}개 많고, 도형들의 변을 모두 세었더니 ${S}개예요. 오각형은 몇 개일까요?`, p, '개', '삼각형의 수를 하나씩 정해 보고, 사각형과 오각형의 수와 변의 수를 차례로 구해 표로 만들어 봐요.', [`삼각형이 ${t}개이면 사각형은 ${t} + ${d} = ${q}개, 오각형은 ${n} − ${t} − ${q} = ${p}개`, `변의 수: 3 × ${t} + 4 × ${q} + 5 × ${p} = ${S}개 → 맞아요.`, `오각형: <b>${p}개</b>`]); },
  );

  B('g2-addsub',
    () => { const ds = shuffle(range(1, 9)).slice(0, 4); let best = null;
      for (const p of perms(ds)) { const x = p[0] * 10 + p[1], y = p[2] * 10 + p[3]; if (x > y && (!best || x - y < best[0] - best[1])) best = [x, y]; }
      return N(`숫자 카드 ${ds.join(', ')}를 한 번씩 모두 써서 두 자리 수 2개를 만들어요. 두 수의 차가 가장 작을 때, 그 차는 얼마일까요?`, best[0] - best[1], '', '십의 자리 숫자의 차가 가장 작게 놓고, 큰 수의 일의 자리는 작게, 작은 수의 일의 자리는 크게 만들어요.', [`십의 자리에 차가 가장 작은 두 숫자를 놓고 비교해요.`, `차가 가장 작은 두 수: ${best[0]}, ${best[1]}`, `${best[0]} − ${best[1]} = <b>${best[0] - best[1]}</b>`]); },
    () => { const x = R(12, 25), a = R(3, 9), b = R(2, 7), c = R(2, 6), ga = x + a, da = ga - b, T = x + ga + da, n2 = x - c, d2 = da + c; if (b >= a) return null;
      return N(`가, 나, 다가 가진 구슬은 모두 ${T}개예요. 가는 나보다 ${a}개 많고, 다는 가보다 ${b}개 적어요. 나가 다에게 구슬 ${c}개를 주면, 다는 나보다 구슬이 몇 개 더 많아질까요?`, d2 - n2, '개', '나의 구슬 수를 □라고 하고 가와 다의 구슬 수를 □로 나타내 봐요.', [`나: □개, 가: □ + ${a}개, 다: □ + ${a - b}개`, `□ 세 개의 합: ${T} − ${a} − ${a - b} = ${3 * x} → □ = ${x}`, `나 ${x}개, 다 ${da}개 → 준 뒤: 나 ${x} − ${c} = ${n2}개, 다 ${da} + ${c} = ${d2}개`, `${d2} − ${n2} = <b>${d2 - n2}개</b>`]); },
  );

  B('g2-cm',
    () => { const [p, q] = pick([[3, 5], [2, 5], [3, 4], [4, 7], [3, 7]]), L = R(20, 45), ways = range(0, Math.floor(L / p)).filter(i => (L - p * i) % q === 0).map(i => [i, (L - p * i) / q]); if (ways.length < 2) return null;
      return N(`길이가 ${p}cm인 막대와 ${q}cm인 막대가 아주 많이 있어요. 막대를 겹치지 않게 한 줄로 이어 붙여 ${L}cm를 만드는 방법은 모두 몇 가지일까요? (어떤 막대를 몇 개 쓰는지만 생각해요)`, ways.length, '가지', `${q}cm 막대를 0개, 1개, 2개…로 늘려 가며 남은 길이를 ${p}cm 막대로 꼭 맞게 채울 수 있는지 따져요.`, [...ways.map(([i, j]) => `${p}cm ${i}개 + ${q}cm ${j}개`), `<b>${ways.length}가지</b>`]); },
    () => { const a = R(12, 25), b = R(2, 5), n = R(4, 7), L = a + (a - b) * (n - 1);
      return N(`길이가 ${a}cm인 색 테이프 여러 장을 ${b}cm씩 겹치게 한 줄로 이어 붙였더니 전체 길이가 ${L}cm가 되었어요. 색 테이프를 몇 장 이어 붙였을까요?`, n, '장', '첫 번째 테이프 다음부터는 한 장을 붙일 때마다 (테이프 길이 − 겹친 길이)만큼씩 길어져요.', [`한 장 더 붙일 때마다 늘어나는 길이: ${a} − ${b} = ${a - b}cm`, `첫 장을 빼면: ${L} − ${a} = ${L - a}cm`, `${a - b}cm가 ${n - 1}번이면 ${L - a}cm → 더 붙인 테이프 ${n - 1}장`, `첫 장까지: ${n - 1} + 1 = <b>${n}장</b>`]); },
  );

  B('g2-classify',
    () => { const m = R(10, 16), w = R(10, 16), g = R(6, 12), k = R(2, g - 2), nw = w - (g - k); if (k > m || g - k > w || nw < 1) return null;
      return N(`우리 반은 남학생이 ${m}명, 여학생이 ${w}명이에요. 안경을 쓴 학생은 모두 ${g}명이고, 그중 남학생은 ${k}명이에요. 안경을 쓰지 않은 여학생은 몇 명일까요?`, nw, '명', '남학생·여학생과 안경을 쓴 학생·쓰지 않은 학생으로 나누어 표를 그려 봐요.', [`안경을 쓴 여학생: ${g} − ${k} = ${g - k}명`, `안경을 쓰지 않은 여학생: ${w} − ${g - k} = <b>${nw}명</b>`]); },
    () => { const S = ['동그라미', '세모', '네모'], C = ['빨간', '파란', '노란'], cards = Array.from({ length: R(11, 14) }, () => [pick(C), pick(S)]);
      const c0 = pick(C), s0 = pick(S), nc = cards.filter(x => x[0] === c0).length, ns = cards.filter(x => x[1] === s0).length, both = cards.filter(x => x[0] === c0 && x[1] === s0).length, ans = cards.length - (nc + ns - both);
      if (!both || ans < 2) return null;
      return N(`카드가 ${cards.length}장 있어요.<br>${cards.map(x => x.join(' ')).join(', ')}<br>${c0}색도 아니고 ${s0}도 아닌 카드는 몇 장일까요?`, ans, '장', `${c0}색이거나 ${s0}인 카드를 먼저 세고, 전체에서 빼요.`, [`${c0}색: ${nc}장, ${s0}: ${ns}장, ${c0} ${s0}: ${both}장`, `${c0}색이거나 ${s0}인 카드: ${nc} + ${ns} − ${both} = ${nc + ns - both}장`, `${cards.length} − ${nc + ns - both} = <b>${ans}장</b>`]); },
  );

  B('g2-mulintro',
    () => { const p = R(4, 9), a = R(2, 5), b = R(1, p - 1), c = p - b, s = a * p + b; if (c < 1) return null;
      return N(`사탕을 한 명에게 ${a}개씩 나누어 주면 ${b}개가 남고, ${a + 1}개씩 나누어 주면 ${c}개가 모자라요. 사탕은 모두 몇 개일까요?`, s, '개', `한 명에게 1개씩 더 줄 때 필요한 사탕은 (남은 사탕 + 모자란 사탕)만큼이에요. 이것으로 사람 수를 먼저 구해요.`, [`한 명에게 1개씩 더 주려면 ${b} + ${c} = ${p}개가 더 필요해요.`, `사람 수: ${p}명`, `사탕: ${a} × ${p} + ${b} = <b>${s}개</b>`]); },
    () => { const n = R(5, 9), k = R(1, n - 1), L = 2 * n + 2 * k;
      return N(`닭과 토끼가 모두 ${n}마리 있어요. 다리를 세어 보니 모두 ${L}개였어요. 토끼는 몇 마리일까요?`, k, '마리', '모두 닭이라고 생각하고 다리의 수를 먼저 구해 봐요. 닭을 토끼로 바꾸면 다리가 몇 개씩 늘어날까요?', [`모두 닭이라면 다리는 2 × ${n} = ${2 * n}개`, `${L} − ${2 * n} = ${2 * k}개가 더 많아요.`, `닭 한 마리를 토끼로 바꿀 때마다 다리가 2개씩 늘어나요: 2 × ${k} = ${2 * k}`, `토끼: <b>${k}마리</b>`]); },
  );

  B('g2-num4',
    () => { const ds = shuffle(range(0, 9)).slice(0, 4); if (!ds.includes(0)) ds[R(0, 3)] = 0; const nums = perms(ds).filter(p => p[0]).map(p => +p.join('')).sort((a, b) => a - b);
      const lo = R(2, 6) * 1000 + R(0, 9) * 100, hi = lo + R(15, 40) * 100, ok = nums.filter(x => x > lo && x < hi); if (ok.length < 3 || ok.length > 12) return null;
      return N(`숫자 카드 ${ds.join(', ')}를 한 번씩 모두 써서 네 자리 수를 만들어요. ${lo}보다 크고 ${hi}보다 작은 수는 모두 몇 개일까요?`, ok.length, '개', '0은 천의 자리에 올 수 없어요. 천의 자리 숫자를 먼저 정하고 차례로 늘어놓아 세어요.', [`천의 자리에 올 수 있는 숫자: ${[...new Set(ok.map(x => Math.floor(x / 1000)))].join(', ')}`, `조건에 맞는 수: ${list(ok)}`, `<b>${ok.length}개</b>`]); },
    () => { const a = R(2, 5), b = R(5, 15), P = R(15, 60) * 100, ways = range(0, a).filter(i => P - 1000 * i >= 0 && (P - 1000 * i) / 100 <= b); if (ways.length < 2) return null;
      return N(`1000원짜리 지폐 ${a}장과 100원짜리 동전 ${b}개가 있어요. 이것으로 ${P}원을 꼭 맞게 내는 방법은 모두 몇 가지일까요?`, ways.length, '가지', '1000원짜리 지폐를 몇 장 쓸지 정하면 100원짜리 동전의 수가 정해져요. 동전이 모자라지 않은지 확인해요.', [...ways.map(i => `1000원 ${i}장 + 100원 ${(P - 1000 * i) / 100}개`), `<b>${ways.length}가지</b>`]); },
  );

  B('g2-mul',
    () => { const P = pick([4, 6, 8, 9, 12, 16, 18, 24, 36]), ask = R(0, 2), pairs = range(1, 9).filter(x => P % x === 0 && P / x <= 9 && x <= P / x).map(x => [x, P / x]); if (pairs.length < 2) return null;
      const sums = pairs.map(([x, y]) => x + y), d = Math.max(...sums) - Math.min(...sums);
      const what = ['가장 큰 합과 가장 작은 합의 차', '가장 큰 합', '가장 작은 합'][ask], ans = [d, Math.max(...sums), Math.min(...sums)][ask];
      return N(`1부터 9까지의 수 중에서 두 수를 골라 곱했더니 ${P}가 되었어요. 이런 두 수의 합 중에서 ${what}는 얼마일까요? (같은 수를 두 번 골라도 돼요)`, ans, '', `곱셈구구에서 곱이 ${P}인 것을 모두 찾아요.`, [`곱이 ${P}인 두 수: ${pairs.map(([x, y]) => `${x} × ${y}`).join(', ')}`, `합: ${pairs.map(([x, y]) => `${x} + ${y} = ${x + y}`).join(', ')}`, ask ? `${what}: <b>${ans}</b>` : `${Math.max(...sums)} − ${Math.min(...sums)} = <b>${d}</b>`]); },
    () => { const lo = R(10, 40), hi = lo + R(8, 20), cells = []; for (let i = 1; i <= 9; i++) for (let j = 1; j <= 9; j++) if (i * j > lo && i * j < hi) cells.push([i, j]); if (cells.length < 4 || cells.length > 16) return null;
      const vals = [...new Set(cells.map(([i, j]) => i * j))].sort((a, b) => a - b);
      return N(`곱셈표(1 × 1부터 9 × 9까지 81칸)에서 ${lo}보다 크고 ${hi}보다 작은 수가 적힌 칸은 모두 몇 칸일까요?`, cells.length, '칸', '조건에 맞는 수를 먼저 찾고, 각 수가 곱셈표에 몇 번 나오는지 세어요. 3 × 4와 4 × 3은 서로 다른 칸이에요.', [`${lo}보다 크고 ${hi}보다 작은 곱셈구구의 값: ${vals.join(', ')}`, ...vals.map(v => `${v}: ${cells.filter(([i, j]) => i * j === v).map(([i, j]) => `${i} × ${j}`).join(', ')}`), `<b>${cells.length}칸</b>`]); },
  );

  B('g2-meter',
    () => { const a = R(30, 60), b = R(10, a - 15), n = a - b, H = R(150, 300), d = Math.ceil((H - a) / n) + 1, before = n * (d - 1); if (d < 3 || d > 9) return null;
      return N(`깊이가 ${Math.floor(H / 100)} m ${H % 100} cm인 우물 바닥에 달팽이가 있어요. 달팽이는 낮에 ${a}cm 올라가고 밤에 ${b}cm 미끄러져 내려와요. 달팽이가 우물 밖으로 나오는 것은 며칠째 낮일까요?`, d, '일째', '하루에 실제로 올라가는 높이를 구해요. 마지막 날에는 낮에 올라가자마자 밖으로 나오므로 미끄러지지 않아요.', [`우물 깊이: ${H} cm, 하루에 ${a} − ${b} = ${n} cm씩 올라가요.`, `${d - 1}일째 밤까지: ${n} × ${d - 1} = ${before} cm`, `${d}일째 낮: ${before} + ${a} = ${before + a} cm로 ${H} cm 이상 → 밖으로 나와요.`, `(${d - 1}일째 낮에는 ${before - n} + ${a} = ${before - n + a} cm라서 아직 못 나와요.)`, `<b>${d}일째</b>`]); },
    () => { const s = R(40, 70), d = R(5, 20), T = 3 * s + 3 * d, mid = s + d, big = s + 2 * d;
      return N(`막대 가, 나, 다의 길이를 모두 더하면 ${Math.floor(T / 100)} m ${T % 100} cm예요. 가는 나보다 ${d}cm 길고, 나는 다보다 ${d}cm 길어요. 가장 긴 막대는 몇 cm일까요?`, big, 'cm', '가장 짧은 다의 길이를 □라 하고, 나와 가를 □로 나타내 봐요.', [`다: □, 나: □ + ${d}, 가: □ + ${2 * d}`, `${T} − ${d} − ${2 * d} = ${3 * s} → 3 × □ = ${3 * s}, □ = ${s}`, `가: ${s} + ${2 * d} = <b>${big}cm</b>`]); },
  );

  B('g2-time',
    () => { const a = R(2, 9), w0 = 1, w1 = R(3, 6), days = w1 - w0, m = a * days;
      return N(`하루가 지날 때마다 ${a}분씩 앞서 가는 시계가 있어요. 이 시계를 ${DAY[w0]}요일 오전 9시에 정확히 맞추었어요. 같은 주 ${DAY[w1]}요일 오전 9시에 이 시계는 9시 몇 분을 가리킬까요?`, m, '분', '며칠이 지났는지 먼저 세요. 하루가 지날 때마다 시계가 빨라져요.', [`${DAY[w0]}요일 오전 9시부터 ${DAY[w1]}요일 오전 9시까지 ${days}일`, `빨라진 시간: ${a} × ${days} = ${m}분`, `시계는 9시 <b>${m}분</b>을 가리켜요.`]); },
    () => { const DAYS = { 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31 }, m = R(3, 10), w = R(0, 6), want = R(0, 6), k = pick([2, 3]), last = (w + DAYS[m] - 1) % 7, w2 = (last + 1) % 7, first = 1 + ((want - w2 + 7) % 7), day = first + 7 * (k - 1), name = ['', '첫째', '둘째', '셋째'][k];
      return N(`어느 해 ${m}월 1일은 ${DAY[w]}요일이에요. 이해 ${m + 1}월의 ${name} ${DAY[want]}요일은 며칠일까요?`, day, '일', `${m}월은 며칠까지 있는지 생각하고, ${m}월의 마지막 날이 무슨 요일인지 구해요. 같은 요일은 7일마다 돌아와요.`, [`${m}월은 ${DAYS[m]}일까지 있어요. 1일, 8일, 15일, 22일, 29일이 ${DAY[w]}요일`, `${m}월 ${DAYS[m]}일은 ${DAY[last]}요일 → ${m + 1}월 1일은 ${DAY[w2]}요일`, `${m + 1}월 첫째 ${DAY[want]}요일: ${first}일`, `${name} ${DAY[want]}요일: <b>${day}일</b>`]); },
  );

  B('g2-table',
    () => { const w = R(2, 6), sp = R(4, 9), b = R(1, 3), su = 2 * w, fa = sp - b, n = sp + su + fa + w;
      return N(`우리 반 학생 ${n}명이 좋아하는 계절을 조사했어요. 봄을 좋아하는 학생은 ${sp}명이고, 여름은 겨울의 2배, 가을은 봄보다 ${b}명 적어요. 여름을 좋아하는 학생은 몇 명일까요?`, su, '명', '겨울을 좋아하는 학생 수를 □라 하면 여름은 □가 2개예요.', [`가을: ${sp} − ${b} = ${fa}명`, `여름과 겨울의 합: ${n} − ${sp} − ${fa} = ${3 * w}명`, `□ 3개가 ${3 * w} → 3 × □ = ${3 * w}, □ = ${w}`, `여름: 2 × ${w} = <b>${su}명</b>`]); },
    () => { const v = shuffle(range(3, 12)).slice(0, 4), names = ['사과', '배', '포도', '귤'], i = R(0, 3), c = R(2, 4), T = v.reduce((a, b) => a + b, 0) + c, real = v.slice(), shown = v.slice(); shown[i] += c;
      const mx = Math.max(...real), mn = Math.min(...real), ok = real.filter(x => x === mx).length === 1 && real.filter(x => x === mn).length === 1; if (!ok) return null;
      return N(`좋아하는 과일을 조사하여 표로 나타냈어요.<br>${names.map((n, k) => `${n} ${shown[k]}명`).join(', ')} (합계 ${T}명)<br>그런데 ${names[i]}를 좋아하는 학생을 ${c}명 더 세었다는 것을 알았어요. 바르게 고친 표에서 가장 많은 학생이 좋아하는 과일과 가장 적은 학생이 좋아하는 과일의 학생 수의 차는 몇 명일까요?`, mx - mn, '명', `${names[i]}의 학생 수를 먼저 바르게 고친 다음 비교해요.`, [`바른 ${names[i]}: ${shown[i]} − ${c} = ${real[i]}명`, `바른 표: ${names.map((n, k) => `${n} ${real[k]}명`).join(', ')}`, `${mx} − ${mn} = <b>${mx - mn}명</b>`]); },
  );

  B('g2-pattern',
    () => { const [a, d] = [R(1, 4), pick([3, 4, 5])], [b, e] = [R(1, 4), pick([2, 3, 4, 6])], top = R(40, 80); if (d === e) return null;
      const s1 = range(0, 40).map(i => a + d * i).filter(x => x < top), s2 = range(0, 40).map(i => b + e * i).filter(x => x < top), both = s1.filter(x => s2.includes(x)); if (both.length < 2) return null;
      return N(`두 수 배열이 있어요.<br>가: ${s1.slice(0, 4).join(', ')}, …(${d}씩 커져요)<br>나: ${s2.slice(0, 4).join(', ')}, …(${e}씩 커져요)<br>${top}보다 작은 수 중에서 가와 나에 모두 나오는 수는 몇 개일까요?`, both.length, '개', '두 배열에 모두 나오는 첫 번째 수를 찾은 다음, 그다음 수가 얼마만큼씩 커지는지 살펴봐요.', [`가: ${list(s1)}`, `나: ${list(s2)}`, `모두 나오는 수: ${both.join(', ')}`, `<b>${both.length}개</b>`]); },
    () => { const c = R(9, 23), S = 5 * c;
      return N(`달력에서 가운데 날짜와 그 위, 아래, 왼쪽, 오른쪽 날짜 5개를 십자 모양으로 묶었어요. 5개 날짜의 합이 ${S}일 때, 가장 늦은 날짜는 며칠일까요?`, c + 7, '일', '달력에서 위아래로 이웃한 날짜는 7씩, 옆으로 이웃한 날짜는 1씩 차이 나요. 가운데 날짜를 □라 하고 나머지 날짜를 나타내요.', ['위: □ − 7, 아래: □ + 7, 왼쪽: □ − 1, 오른쪽: □ + 1', `빼고 더한 수가 서로 없어지므로 5 × □ = ${S}, □ = ${c}`, `가장 늦은 날짜(아래): ${c} + 7 = <b>${c + 7}일</b>`]); },
  );
})();
