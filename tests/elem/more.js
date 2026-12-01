// js/more2.js에서 늘린 유형을 다시 푸는 방법. 단원의 방법보다 먼저 찾아본다
const { calc, near, vals, range, only, find, cnt, sum, gcd, PL, digit, sides, texts, shapes, table, read } = require('./tool');
const { hands, clock, step } = require('./g2');
const { two } = require('./g3');
const { bars, dots } = require('./g4');
const SIGN = (a, b) => (near(a, b) ? '=' : a > b ? '>' : '<');
// 길이, 시간, 들이, 무게를 가장 작은 단위로: "3 m 5 cm" → 305
const BASE = { km: ['len', 1e6], m: ['len', 1000], cm: ['len', 10], mm: ['len', 1], L: ['vol', 1000], mL: ['vol', 1], t: ['wt', 1e6], kg: ['wt', 1000], g: ['wt', 1], 시간: ['time', 3600], 분: ['time', 60], 초: ['time', 1] };
const amount = s => { const m = [...s.matchAll(/([\d.]+) ?(km|cm|mm|mL|kg|시간|m|L|t|g|분|초)(?![a-zA-Z])/g)]; if (!m.length || new Set(m.map(x => BASE[x[2]][0])).size > 1) throw new Error('단위를 읽지 못했어요 ' + s); return sum(m.map(x => x[1] * BASE[x[2]][1])); };
const amounts = t => [...t.matchAll(/\d+(?:\.\d+)? ?(?:km|m|L|kg|시간)(?![a-zA-Z²³])(?: \d+ ?(?:cm|m|mL|g|분)(?![a-zA-Z²³]))?|\d+ ?(?:cm|mm|mL|g)(?![a-zA-Z²³])/g)].map(m => amount(m[0]));
// 그래프와 표를 모두 { 이름: 수 }로 읽는다
const graph = p => {
  if (/pg-/.test(p.pic)) return Object.fromEntries([...p.pic.split('legend')[0].matchAll(/<tr><th>([^<]+)<\/th><td>(.*?)<\/td>/g)].map(m => [m[1], sum([...m[2].matchAll(/pg-(big|small)">([^<]*)</g)].map(x => [...x[2]].length * (x[1] === 'big' ? 10 : 1)))]));
  if (/<rect/.test(p.pic)) return bars(p);
  const r = table(p.pic); if (/○/.test(p.pic)) return Object.fromEntries(r[r.length - 1].slice(1).map((n, i) => [n, r.filter(x => x[i + 1] === '○').length]));
  return Object.fromEntries(r[0].slice(1).map((n, i) => [n, +r[1][i + 1]]));
};
const share = p => { const T = texts(p.pic), pc = T.filter(a => /%/.test(a.t)); return Object.fromEntries(T.filter(a => /^(게임|운동|독서|음악)$/.test(a.t)).map(a => [a.t, parseInt(pc.filter(b => Math.abs(b.x - a.x) < 1 && b.y > a.y).sort((b, c) => b.y - c.y)[0].t, 10)])); };
const second = g => { const s = Object.values(g).sort((a, b) => b - a)[1]; return x => g[x] === s; };
const tops = p => texts(p.pic).filter(a => /^\d+$/.test(a.t)).map(a => +a.t);
const pi = t => +t.match(/원주율: ([\d.]+)/)[1];
const divs = n => range(1, n, d => n % d === 0);
const common = (a, b) => range(1, a, d => a % d === 0 && b % d === 0);
const kind = a => (a < 90 ? '예각' : a === 90 ? '직각' : '둔각');
const best = (p, big, f) => { const c = p.choices.map(x => f(read(x))), b = big ? Math.max(...c) : Math.min(...c); return x => near(f(x), b); };
const add = v => v[0] + v[1], sub = v => v[0] - v[1], mul = v => v[0] * v[1], div = v => v[0] / v[1];

// 우리말로 읽은 수를 한 글자씩 읽어 수로 바꾼다
const spoken = s => { let total = 0, d = 0; for (const c of s) { const k = '일이삼사오육칠팔구'.indexOf(c) + 1, u = { 십: 10, 백: 100, 천: 1000 }[c]; if (k) d = k; else if (u) { total += (d || 1) * u; d = 0; } else throw new Error('읽지 못했어요 ' + s); } return total + d; };
const grid = p => { const T = texts(p.pic).filter(a => /^\d+$/.test(a.t)), xs = [...new Set(T.map(a => a.x))].sort((a, b) => a - b), ys = [...new Set(T.map(a => a.y))].sort((a, b) => a - b); return { front: xs.map(x => Math.max(...T.filter(a => a.x === x).map(a => +a.t))), right: ys.reverse().map(y => Math.max(...T.filter(a => a.y === y).map(a => +a.t))) }; };
const poly = t => [...t.matchAll(/정(사각|[삼오육칠팔]각)형/g)].map(m => sides(m[1]));

module.exports = [
  [/^다음을 수로 써 보세요\. \/ (\S+)$/, (v, t, p, m) => spoken(m[1])], [/^(\d+)[을를] 바르게 읽은/, (v, t, p, m) => x => spoken(x) === +m[1]], [/^다음이 나타내는 수를 써 보세요/, (v, t) => sum([...t.matchAll(/(\d+)이 (\d+)개/g)].map(m => m[1] * m[2]))],
  [/^과일을 종류별로 분류했을 때 가장 (많은|적은)/, (v, t, p, m) => { const e = { 사과: '🍎', 바나나: '🍌', 포도: '🍇', 귤: '🍊' }, n = x => t.split(e[x]).length - 1, c = p.choices.map(n), b = m[1] === '많은' ? Math.max(...c) : Math.min(...c); return x => n(x) === b; }],
  [/^단추 \d+개를 색깔별로/, v => v[0] - v[1] - v[2]],
  [/^전체를 똑같이 \d+로 나눈 것 중의/, v => v[1] / v[0]], [/^\{\d+\/\d+\}[은는] \{1\/\d+\}이 몇 개/, v => Math.round(v[0] / v[1])], [/^피자를 똑같이 \d+조각으로 나누었어요\. 전체의/, v => v[0] * v[1]],
  [/^한 변이 \d+ cm인 정사각형의 네 변/, v => 4 * v[0]], ['세로는 가로보다', v => 2 * (v[0] + v[0] - v[1])], ['변 ㄷㄹ과 변 ㄱㄹ의', add],
  [/처음에 있던 철사는/, (v, t) => v[0] * poly(t)[0] + v[1]], [/철사로 정\S+형 한 개를 만들고/, (v, t) => (v[0] - v[1]) / poly(t)[0]], [/^한 변이 \d+ cm이고 모든 변의 길이의 합이/, v => v[1] / v[0]], [/모든 변의 길이의 합은 몇 cm 차이/, (v, t) => { const [a, b] = poly(t); return Math.abs(v[0] * a - v[1] * b); }],
  ['한 꼭짓점과 만나는 세 모서리', v => 4 * sum(v)], [/^직육면체의 (면|모서리|꼭짓점)의 수와 (면|모서리|꼭짓점)의 수/, (v, t, p, m) => sum(m.slice(1).map(x => ({ 면: 6, 모서리: 12, 꼭짓점: 8 }[x])))], [/인 모서리는 모두 몇 개일까요/, v => 4 * v.slice(0, 3).filter(x => x === v[3]).length],
  [/에서 보면 왼쪽에서 (\d)번째 줄은 몇 층/, (v, t, p, m) => grid(p)[/오른쪽 옆에서/.test(t) ? 'right' : 'front'][m[1] - 1]], [/에서 보면 정사각형이 모두 몇 개/, (v, t, p) => sum(grid(p)[/오른쪽 옆에서/.test(t) ? 'right' : 'front'])],
  // 심화의 넷째 틀과 최상위에 섞은 문제
  ['빨간색 단추 2개를 뺐어요', v => v[0] + v[1] + v[2] + v[3] - v[4]], [/^학생들이 좋아하는 과일을 표로 나타냈어요\. (.+?)[과와] (.+?)[을를] 좋아하는/, (v, t, p, m) => { const g = graph(p), x = g[m[1]] + g[m[2]]; return Math.abs(x - (sum(Object.values(g)) - x)); }],
  ['정사각형 한 개의 네 변의 길이의 합보다', v => 2 * (v[0] * v[1] + v[0]) - 4 * v[0]], [/먹고, 남은 사탕을 \d+명이/, v => (v[0] * v[1] - v[2]) / v[3]], ['귤은 사과보다 몇 개 더', v => v[0] * v[1] - v[2] * v[3]],
  [/보다 크고 \S+보다 작은 분수 중에서 분모가 \d+인 분수는/, (v, t) => (/기약/.test(t) ? undefined : cnt(1, 200, a => a / v[2] > v[0] + 1e-9 && a / v[2] < v[1] - 1e-9))],
  ['교실에 있는 학생은', v => Math.round(v[0] * (1 - v[1]))], [/(주고|쓰고) \d+(개|장)[을를] 새로 샀어요/, v => Math.round(v[0] * (1 - v[1])) + v[2]], [/^만 원짜리 지폐 \d+장, 천 원짜리/, v => v[0] * 1e4 + v[1] * 1e3 + v[2] * 100],
  ['삼각형의 두 각은', v => 360 - v[2] - v[3] - (180 - v[0] - v[1])], [/색종이가 한 묶음에 .*몇 장이 남을까요/, v => [Math.floor((v[0] * v[1]) / v[2]), (v[0] * v[1]) % v[2]]],
  [/처음 모양으로 되돌리려면 시계 (반대 )?방향/, (v, t, p, m) => find(1, 359, x => (v[0] + v[1] + (m[1] ? -x : x) + 720) % 360 === 0)],
  [/^막대그래프에서 (\S+?)[을를] 좋아하는 학생이 몇 명 더 있으면/, (v, t, p, m) => { const g = graph(p); return Math.max(...Object.values(g)) - g[m[1]]; }], [/^의자를 첫째 줄에/, v => { let x = v[0]; for (let k = 1; k < v[4]; k++) x += v[3]; return x - v[0]; }],
  ['오전과 오후에 마신 물', v => v[0] + v[0] + v[1]], ['평행사변형과 둘레가 같은 마름모', v => (2 * (v[0] + v[1])) / 4], [/^(\S+형)의 모든 각의 크기의 합은 (\S+형)의 모든 각의 크기의 합보다/, (v, t, p, m) => (sides(m[1]) - sides(m[2])) * 180],
  [/^어떤 수를 \d로 나눈 다음 \d를 빼고|^어떤 수를 \d으로 나눈 다음/, v => find(1, 2000, x => near((x / v[0] - v[1]) / v[2], v[3]))], [/정사각형으로 남김없이 자르려고/, v => { const s = Math.max(...common(v[0], v[1])); return (v[0] / s) * (v[1] / s); }],
  ['지 몇 분 뒤일까요', (v, t) => (/^물이 \d+ L 들어 있는 수조에 1분에/.test(t) ? find(1, 99, n => v[0] + v[2] * n === v[3]) : undefined)], ['분모와 분자의 차가', (v, t) => { const m = t.match(/^\{(\d+)\/(\d+)\}/); return m ? m[2] * find(1, 99, k => (m[2] - m[1]) * k === v[1]) : undefined; }],
  ['아무것도 심지 않은', v => 1 - v[0] - v[1]], [/밑변만 (\d)배로/, (v, t, p, m) => (v[0] * m[1] * v[1]) / 2 - (v[0] * v[1]) / 2],
  [/올림, 버림, 반올림하여 각각 (십|백)의 자리까지/, (v, t, p, m) => { const u = m[1] === '십' ? 10 : 100, lo = v[0] - (v[0] % u); return lo + u + lo + (v[0] % u >= u / 2 ? lo + u : lo); }], ['유리로 만들지 않은', v => v[0] * v[1] * (1 - v[2])],
  ['같은 길이의 철사로 가장 큰 정육면체', v => (4 * (v[0] + v[1] + v[2])) / 12], [/지금까지 본 시험 \d번의 평균은/, v => (v[0] * v[1] + v[2]) / (v[0] + 1)],
  [/그중 한 도막으로 정(\S+)형을/, (v, t, p, m) => v[0] / v[1] / sides(m[1])], [/각기둥의 꼭짓점이 \d+개일 때, 각기둥의 모서리는/, v => { const n = find(3, 60, k => 2 * k === v[0]); return 3 * n - 2 * n; }],
  ['똑같은 통조림', v => (v[1] / v[0]) * v[2]], ['두 가게에서 파는 값의 차', v => Math.abs(v[0] * (1 - v[1] / 100) - v[0] * (1 - v[2] / 100))], ['정육면체 블록으로 빈틈없이', v => (v[0] / v[3]) * (v[1] / v[3]) * (v[2] / v[3])],
  ['굵기가 일정한 이 막대', v => (v[1] / v[0]) * v[2]], ['우유를 판 돈은', v => Math.round(v[0] / v[1]) * v[2]], [/(\d)층부터 위에 있는 쌓기나무를 모두 빼면/, (v, t, p) => sum(tops(p).map(x => range(1, x).filter(k => k < v[0]).length))],
  ['형과 동생이 가진 돈의 비는', v => (v[2] / (v[0] - v[1])) * v[0]], ['굴렁쇠를', (v, t) => 2 * v[0] * pi(t) * v[1]], ['세로를 축으로 하여 한 바퀴 돌려 원기둥을 만들었어요. 이 원기둥을 앞에서', v => 2 * v[0] * v[1]],
  ['처음 수와 바꾼 수의 합은', v => only(range(1, 9).flatMap(a => range(0, 9).filter(b => near((a - b) * 0.9, v[0]) && near((a + b) * 1.1, v[1])).map(b => a + b / 10)))], ['처음 물통에 있던 물은', v => find(1, 500, x => near(x * (1 - v[0]) * (1 - v[1]), v[2]))],
  ['완성한 도형의 둘레와 넓이', v => 2 * v[0] + 2 * v[2] + v[0] * v[1]],
  // 식으로 만든 문제
  [/^계산 결과가 가장 (큰|작은) 것을/, (v, t, p, m) => best(p, m[1] === '큰', x => calc(x))],
  ['계산이 틀린 것을', () => x => { const [l, r] = x.split(' = '); return !near(calc(l), calc(r)); }],
  [/^계산 결과가 (.+)인 식을 골라/, (v, t, p, m) => x => near(calc(x), calc(m[1]))],
  [/^두 식을 계산한 결과의 차를 구해 보세요\. \/ (.+) \/ (.+)$/, (v, t, p, m) => Math.abs(calc(m[1]) - calc(m[2]))],
  [/^○ 안에 알맞은 것을 골라 보세요\. \/ ([^가-힣a-zA-Z]+) ○ ([^가-힣a-zA-Z]+)$/, (v, t, p, m) => SIGN(calc(m[1]), calc(m[2]))],
  [/^○ 안에 알맞은 것을 골라 보세요\. \/ (.+) ○ (.+)$/, (v, t, p, m) => SIGN(amount(m[1]), amount(m[2]))],
  // 생활 속 문제: 더하기
  ['과학책이', add], ['이틀 동안 줄넘기를', add], [/파란 구슬은 빨간 구슬보다 \d+개 더 많아요/, add], [/장 주었더니 \d+장이 남았어요/, add], [/^어떤 수에서 \d+를 뺐더니 \d+가 되었어요\. 어떤 수는/, v => find(0, 2000, x => x - v[0] === v[1])],
  [/^주스가 \S+(?: \S+)? L, 우유가 \S+(?: \S+)? L 있어요\. 모두 몇 L일까요/, add], ['이은 끈의 길이는 몇 m일까요', v => v[0] + v[1]], ['캔 감자와 고구마는', add], ['학교를 지나 공원까지 가는', add],
  // 빼기
  [/^색종이 \d+장 중에서/, sub], ['사과는 배보다 몇 개', sub], ['도토리를 모두', sub], [/파란 구슬은 빨간 구슬보다 \d+개 더 적어요/, sub], [/^어떤 수에 \d+를 더했더니 \d+가 되었어요\. 어떤 수는/, v => find(0, 2000, x => x + v[0] === v[1])],
  [/^물이 \S+(?: \S+)? L 있었는데/, sub], ['남은 리본은 몇 m일까요', sub], ['수박은 멜론보다', sub], ['산책길은 모두', sub], ['몇 L 더 부으면 가득', sub],
  // 곱하기
  ['달걀이 한 상자에', mul], ['줄넘기를 하루에', mul], ['버스 한 대에', (v, t) => (/모두 몇 명/.test(t) ? v[0] * v[1] : undefined)], ['공책 한 권은', mul], ['줄로 놓았어요. 의자는', mul],
  ['주스가 한 병에', mul], ['한 사람에게', mul], [/^길이가 \S+(?: \S+)? cm인 막대가/, mul], [/^1 m의 무게가 .* 막대가 있어요/, v => v[1] * v[2]], ['모양 천의 넓이', mul], ['콩의 무게는 쌀의', mul], ['나오는 수도가', v => v[1] * v[2]],
  // 나누기
  ['나누어 가지면 한 명이 몇 장씩', div], ['주머니는 몇 개', div], [/쪽짜리 책을 매일/, div], [/리본을 \d+ cm씩 자르면/, div], [/^어떤 수에 \d+를 곱했더니 \d+가 되었어요\. 어떤 수는/, v => find(0, 5000, x => x * v[0] === v[1])],
  ['똑같이 나누어 마셨어요. 한 명이', div], ['도막으로 잘랐어요. 한 도막은', div], ['책 한 권의 무게', v => v[1] / v[0]], [/^넓이가 \S+(?: \S+)? m²인 직사각형의 가로가/, div], ['이 막대 1 m의 무게', v => v[1] / v[0]], ['칠하는 데 드는 페인트', v => v[1] / v[0]],

  // 자리 값과 큰 수
  [/^(\d+)보다 (\d+) (큰|작은) 수는 얼마/, (v, t, p, m) => (m[3] === '큰' ? v[0] + v[1] : v[0] - v[1])],
  [/^규칙(?:에 따라 뛰어 세었어요\.|을 찾아) □에 알맞은 수를 써 보세요\. \/ ([\d□]+(?: – [\d□]+)+)$/, (v, t, p, m) => { const a = m[1].split(' – '), k = a.indexOf('□'), n = a.map(Number), i = a.findIndex((x, j) => j < a.length - 1 && x !== '□' && a[j + 1] !== '□'), d = n[i + 1] - n[i], x = n[i] + (k - i) * d; if (a.some((y, j) => j !== k && n[j] !== n[i] + (j - i) * d)) throw new Error('일정한 규칙이 아니에요'); return x; }],
  ['얼마씩 뛰어 세었는지', v => step(v)],
  [/^숫자 (\d)[이가] 나타내는 값이 가장 큰/, (v, t, p, m) => best(p, true, x => { const i = x.split('').filter(c => c === m[1]).length; if (i !== 1) throw new Error('숫자가 하나가 아니에요'); return m[1] * 10 ** (x.length - 1 - x.indexOf(m[1])); })],
  ['둘째로 큰 수를', (v, t, p) => { const s = p.choices.map(Number).sort((a, b) => b - a)[1]; return s; }],
  [/^만이 \d+개, 일이 \d+개/, v => v[0] * 10000 + v[1]], [/^10000은 (\d+)[이가] 몇 개/, v => v[0] / v[1]], [/^10000은 \d+보다 얼마나/, sub],
  // 2학년
  [/^(\S+)의 한쪽 끝이 자의 눈금/, v => v[1] - v[0]], ['번 들어가는 길이는', v => v[1]], [/^빨간 끈은 \d+ cm, 노란 끈은 .*가장 (긴|짧은) 끈을/, (v, t, p, m) => { const k = m[1] === '긴' ? Math.max(...v) : Math.min(...v); return ['빨간 끈', '노란 끈', '파란 끈'][v.indexOf(k)]; }],
  [/^길이가 \d+ cm인 (블록|나무 막대|리본 조각)/, mul], ['어림한 길이와 실제', v => Math.abs(v[0] - v[1])], ['다른 도막은 몇 cm', sub], [/우산은 지팡이보다 \d+ cm 더 (길|짧)/, (v, t, p, m) => v[0] + (m[1] === '길' ? v[1] : -v[1])],
  [/^\d+ m보다 \d+ cm 더 긴/, v => v[0] * 100 + v[1]], [/^10 cm가 \d+번이면/, v => (v[0] * v[1]) / 100], [/^\d+ cm보다 \d+ cm 더 긴 길이는 몇 m/, v => two(v[0] + v[1], 100)],
  [/(이은 끈의 길이는|파란 리본은) 몇 m 몇 cm/, (v, t) => two(sum(amounts(t)) / 10, 100)], [/(남은 끈은|짧은 쪽보다) 몇 m 몇 cm/, (v, t) => { const a = amounts(t); return two((a[0] - a[1]) / 10, 100); }],
  [/^(\d+)시(?: (\d+)분)?[을를] 나타내는 시계/, (v, t, p, m) => (x, i) => { const [h, k] = hands({ pic: p.choices[i] }); return h === +m[1] && k === +(m[2] || 0); }],
  [/긴바늘이 숫자 (\d+)/, (v, t) => v[0] * 5 + (/칸 더 간/.test(t) ? v[1] : 0)], [/^(\d+)시 (\d+)분 전은/, v => clock(v[0] * 60 - v[1])],
  [/^\d+씩 \d+묶음은/, mul], [/^\d+[은는] \d의 몇 배/, div], ['묶으면 몇 묶음이 될까요?', (v, t) => (/같은 사탕을/.test(t) ? (v[0] * v[1]) / v[2] : undefined)],
  [/^(\d) × (\d)[은는] (\d) × (\d)보다 얼마나/, v => v[0] * v[1] - v[2] * v[3]], [/^(\d) × (\d)[과와] 곱이 같은/, v => x => calc(x) === v[0] * v[1]],
  ['꽃잎이', mul], [/한 모둠에 \d+명씩 \d+모둠/, mul], ['일 동안 읽었어요. 모두 몇 쪽', (v, t) => (/평균/.test(t) ? undefined : v[0] * v[1])], ['할머니의 나이는', mul],
  ['되풀이되는 규칙을', v => { for (let L = 2; L <= 3; L++) if (v.every((x, i) => i < L || x === v[i - L])) return v[v.length - L]; throw new Error('되풀이되지 않아요'); }],
  [/곱셈표에서 (\d)단의 수는/, v => v[0]], [/덧셈표에서 \d+[은는] 모두 몇 번/, v => sum(range(v[0], v[1]).map(a => cnt(v[0], v[1], b => a + b === v[2])))],
  // 그래프와 표
  [/^(학생|사과) 수가 (\d+)(명|상자)인 \S+ (무엇|어디)/, (v, t, p, m) => { const g = graph(p); return x => g[x] === +m[2]; }],
  [/^(.+?)[과와] (.+)의 (?:학생|사과) 수를 더하면/, (v, t, p, m) => { const g = graph(p); return g[m[1]] + g[m[2]]; }],
  [/^(학생|사과) 수가 \d+(명|상자)보다 많은/, (v, t, p) => Object.values(graph(p)).filter(x => x > v[0]).length],
  [/^(학생|사과) 수가 가장 많은 .* 차이 날까요/, (v, t, p) => { const a = Object.values(graph(p)); return Math.max(...a) - Math.min(...a); }],
  [/^(학생|사과) 수가 둘째로 많은/, (v, t, p) => second(graph(p))],
  ['인 시각을 골라', (v, t, p) => { const d = Object.fromEntries(dots(p)); return x => d[x] === v[0]; }], ['가장 높은 기온과 가장 낮은 기온의 차', (v, t, p) => { const a = dots(p).map(x => x[1]); return Math.max(...a) - Math.min(...a); }],
  [/1시간 동안 기온이 (올라간|내려간) 곳/, (v, t, p, m) => { const a = dots(p).map(x => x[1]); return cnt(1, a.length - 1, i => (m[1] === '올라간' ? a[i] > a[i - 1] : a[i] < a[i - 1])); }], ['보다 높았던 때는', (v, t, p) => dots(p).filter(x => x[1] > v[0]).length],
  [/^(게임|운동|독서|음악)[과와] (게임|운동|독서|음악)[이가] 차지하는/, (v, t, p, m) => { const g = share(p); return g[m[1]] + g[m[2]]; }], ['비율이 둘째로 큰 항목', (v, t, p) => second(share(p))],
  [/조사한 원그래프예요\. (\S+?)[을를] 좋아하는 학생은 (\S+?)[을를]/, (v, t, p, m) => { const g = share(p); return (v[0] * (g[m[1]] - g[m[2]])) / 100; }],
  // 3학년
  ['나눗셈식으로 바르게', v => x => { const n = vals(x); return new Set(n).size >= 2 && near(calc(x.split(' = ')[0]), +x.split(' = ')[1]) && v.every(y => n.includes(y)); }],
  [/^귤 \d+개를 한 봉지에/, div], [/줄로 똑같이 서면/, div], [/끈을 \d+ cm씩 자르면/, div], [/^\d+에서 \d+씩 몇 번 빼면/, v => { let x = v[0], n = 0; while (x > 0) { x -= v[1]; n++; } return x === 0 ? n : NaN; }],
  ['나머지가 될 수 없는', v => x => +x >= v[0]], ['나머지가 가장 큰 나눗셈', (v, t, p) => best(p, true, x => { const [a, b] = vals(x); return a % b; })], ['나누어떨어지는 수를 골라', v => x => x % v[0] === 0],
  [/(쿠키 \d+개를 \d+명이|철사를 \d+ cm씩 잘랐|한 모둠을 만들려고|한 상자에 \d+개씩 담으려고 해요\. 몇 상자가 되고|끈을 \d+ cm씩 자르려고|버스 한 대에 \d+명씩 탔어요\. 가득)/, v => [Math.floor(v[0] / v[1]), v[0] % v[1]]],
  [/^\d+ cm \d+ mm는 몇 mm/, v => v[0] * 10 + v[1]], [/^\d+ mm는 몇 cm 몇 mm/, v => two(v[0], 10)], [/^\d+초는 몇 분/, v => two(v[0], 60)], ['서점은 우체국보다', (v, t) => { const a = amounts(t); return two((a[0] - a[1]) / 1000); }],
  [/^등산을 오후 (\d+)시(?: (\d+)분)?에 시작해서 (\d+)시간 (\d+)분/, (v, t, p, m) => clock(m[1] * 60 + +(m[2] || 0) + m[3] * 60 + +m[4])], [/^연극이 오후 (\d+)시(?: (\d+)분)?에 끝났어요\. 연극을 (\d+)시간 (\d+)분/, (v, t, p, m) => clock(m[1] * 60 + +(m[2] || 0) - m[3] * 60 - m[4])],
  ['정사각형 안에 반지름이', (v, t) => (/원을 꼭 맞게 그렸어요\. 정사각형의 네 변/.test(t) ? 4 * 2 * v[0] : undefined)], ['있는 원의 중심 사이의 거리', v => 2 * v[0] * (v[1] - 1)], ['두 원의 중심을 이은', add],
  [/^(사탕|책|길이가) .*(동생에게 준 사탕|사용한 리본|읽은 쪽수)/, mul], [/^1시간의 /, v => v[0] * 60 * v[1]], [/^하루의 /, v => 24 * v[0]],
  [/^분모가 \d+인 진분수는 모두/, v => cnt(1, 99, a => a < v[0])], [/가분수로 나타내면 분자는/, mul], [/^(진분수|가분수|대분수)를 골라/, (v, t, p, m) => x => { const q = x.match(/^(\d*)\{(\d+)\/(\d+)\}$/); return (q[1] ? '대분수' : +q[2] < +q[3] ? '진분수' : '가분수') === m[1]; }],
  [/몇 (L|kg) 몇 (mL|g)일까요/, (v, t) => { const a = amounts(t); if (a.length !== 2) return undefined; return /수조에 물을|더 무거워/.test(t) ? two(a[0] + a[1]) : /썼어요|더 가벼워/.test(t) ? two(a[0] - a[1]) : undefined; }],
  [/^\d+ t은 몇 kg/, v => v[0] * 1000], [/^\d+ mL는 몇 L일까요/, v => v[0] / 1000], ['컵으로 물을 몇 번', v => (v[0] * 1000) / v[1]],
  // 4학년
  [/^두 각도의 (합|차)/, (v, t, p, m) => (m[1] === '합' ? v[0] + v[1] : Math.abs(v[0] - v[1]))], [/^(예각|둔각)을 골라/, (v, t, p, m) => x => kind(vals(x)[0]) === m[1]],
  [/^(직각을|일직선이).* 크기가 같은 각 (\d+)개로/, (v, t, p, m) => (m[1] === '직각을' ? 90 : 180) / m[2]], ['삼각형의 세 각 중에서 두 각', v => 180 - v[0] - v[1]], ['사각형의 네 각 중에서 두 각', v => 360 - v[0] - v[1]],
  ['나올 수 있는 가장 큰 나머지', v => Math.max(...range(0, 999).map(x => x % v[0]))],
  [/^규칙을 찾아 □에 알맞은 수를 써 보세요\. \/ ([\d, ]+), □$/, v => { const d = v.slice(1).map((x, i) => x - v[i]); if (d.some(x => x >= 0)) return undefined; if (d.every(x => x === d[0])) return v[v.length - 1] + d[0]; const r = only(v.slice(1).map((x, i) => v[i] / x)); return v[v.length - 1] / r; }],
  [/수 배열표의 (가로줄|세로줄)에서/, (v, t, p, m) => { const r = table(p.pic).slice(1).map(x => x.slice(1).map(Number)); return m[1] === '가로줄' ? only(r.flatMap(x => x.slice(1).map((y, i) => y - x[i]))) : only(r.slice(1).flatMap((x, i) => x.map((y, k) => y - r[i][k]))); }],
  [/^한 변이 \d+ cm인 정삼각형의 세 변/, v => 3 * v[0]], ['세 변의 길이가 다음과 같을 때', () => x => new Set(vals(x)).size === 2], ['길이가 같은 두 변 사이의 각이', v => (180 - v[0]) / 2],
  [/^세 각의 크기가 다음과 같을 때, (\S+)을 골라/, (v, t, p, m) => x => { const a = vals(x), M = Math.max(...a); if (sum(a) !== 180) throw new Error('각의 합'); return (M > 90 ? '둔각삼각형' : M === 90 ? '직각삼각형' : '예각삼각형') === m[1]; }],
  [/의 한 각의 크기가 \d+°예요\. 이 각과 (마주 보는|이웃한) 각/, (v, t, p, m) => (m[1] === '이웃한' ? 180 - v[0] : v[0])], ['평행사변형의 이웃한 두 변의 길이가', v => 2 * (v[0] + v[1])], ['인 마름모의 한 변은', v => v[0] / 4], ['마름모의 두 대각선의 길이가', add], ['변 ㄷㄹ은 몇 cm', v => v[0]],
  [/^(\d\.\d\d)에서 (일의|소수 첫째|소수 둘째) 자리 숫자/, (v, t, p, m) => +m[1].replace('.', '')[['일의', '소수 첫째', '소수 둘째'].indexOf(m[2])]], [/^[\d.]+의 (10배|100배)는 얼마/, (v, t, p, m) => v[0] * parseInt(m[1], 10)], [/^[\d.]+의 \{1\/\d+\}은 얼마/, mul], [/^[\d.]+[은는] 0\.01이 몇 개/, v => Math.round(v[0] * 100)],
  // 5학년
  ['4번째로 쓰는 수는', v => divs(v[0])[3]], ['약수 중에서 짝수', v => divs(v[0]).filter(x => x % 2 === 0).length], ['약수와 배수의 관계인', () => x => { const [a, b] = vals(x); return a % b === 0 || b % a === 0; }],
  [/^1부터 \d+까지의 자연수 중에서 \d+의 배수는 모두/, v => cnt(v[0], v[1], x => x % v[2] === 0)], [/^\d+의 배수 중에서 \d+보다 작은 가장 큰/, v => Math.max(...range(1, v[1] - 1, x => x % v[0] === 0))],
  [/^\d+[과와] \d+의 최소공배수를/, v => range(1, v[0] * v[1], x => x % v[0] === 0 && x % v[1] === 0)[0]], [/^\d+[과와] \d+의 공약수는 모두/, v => common(v[0], v[1]).length], [/^\d+[과와] \d+의 공배수 중에서 둘째로/, v => range(1, 2 * v[0] * v[1], x => x % v[0] === 0 && x % v[1] === 0)[1]],
  ['자동차 한 대에 바퀴가 4개', (v, t) => (/자동차가 \d+대이면/.test(t) ? v[0] * v[1] : undefined)], ['올해 형은', v => v[2] + v[0] - v[1]], ['한 시간에 70 km를', mul], ['방콕은 오후 몇 시', v => v[2] - (v[0] - v[1])], ['달걀이 한 판에', v => v[1] / v[0]],
  ['사이의 대응 관계를 바르게 나타낸 식을 골라', (v, t) => {
    const f = /문어/.test(t) ? x => 8 * x : /오리/.test(t) ? x => 2 * x : /언니/.test(t) ? x => x + v[0] : /한 묶음에/.test(t) ? x => v[0] * x : /리본/.test(t) ? x => v[0] - x : undefined; if (!f) return undefined;
    return c => [2, 3, 5].every(x => { const [l, r] = c.split(' = ').map(e => calc(e.replace(/□/g, x).replace(/△/g, f(x)))); return near(l, r); });
  }],
  ['표에서 ?에 알맞은 수를 써 보세요', (v, t, p) => { if (!/□/.test(p.pic)) return undefined; const r = table(p.pic), x = r[0].slice(1).map(Number), y = r[1].slice(1), k = y.indexOf('?'), ok = [a => +y[a] - x[a], a => y[a] / x[a]].map(f => new Set(range(0, 3, a => a !== k).map(f))); if ((ok[0].size === 1) === (ok[1].size === 1)) throw new Error('규칙이 하나가 아니에요'); return ok[0].size === 1 ? x[k] + [...ok[0]][0] : x[k] * [...ok[1]][0]; }],
  ['하루에 평균', mul], ['중에서 평균보다 큰 수는', v => v.filter(x => x > sum(v) / v.length).length], ['각 수에', v => v[1] + v[2]],
  [/^가 모둠의 줄넘기 기록은 (.+?)번이고, 나 모둠의 기록은 (.+?)번이에요/, (v, t, p, m) => { const a = vals(m[1]), b = vals(m[2]); return sum(a) / a.length > sum(b) / b.length ? '가 모둠' : '나 모둠'; }],
  [/대응점은 차례로 점 ㄹ, ㅁ, ㅂ이에요\. 변 .*변 (.)(.)의 길이는/, (v, t, p, m) => { const back = { ㄹ: 'ㄱ', ㅁ: 'ㄴ', ㅂ: 'ㄷ' }, k = [back[m[1]], back[m[2]]]; return +t.match(new RegExp(`변 (?:${k.join('')}|${k.reverse().join('')})이 (\\d+) cm`))[1]; }],
  ['각 ㅁㄹㅂ은 몇 도', v => 180 - v[0] - v[1]], ['합동인 직사각형이 있어요', v => v[0] / 2 - v[1]],
  [/\{(\d+)\/(\d+)\} = \{(\d+)\/□\}/, (v, t, p, m) => find(1, 999, x => m[1] * x === m[2] * m[3])], ['크기가 같은 분수를 골라', v => x => near(vals(x)[0], v[0])], ['분자에는 얼마를 곱해야', v => v[1]],
  [/^(\d+) (이상|초과) (\d+) (이하|미만)인 자연수 중에서 가장 (큰|작은)/, (v, t, p, m) => { const a = range(0, 200, n => (m[2] === '이상' ? n >= v[0] : n > v[0]) && (m[4] === '이하' ? n <= v[1] : n < v[1])); return m[5] === '큰' ? a[a.length - 1] : a[0]; }],
  [/^다음 중에서 (\d+) (이상|이하|초과|미만)인 수는/, (v, t, p, m) => v.slice(1).filter(x => ({ 이상: x >= v[0], 이하: x <= v[0], 초과: x > v[0], 미만: x < v[0] }[m[2]])).length],
  // 6학년
  [/^찰흙/, div], ['인 꽃밭을 똑같이', div], [/^(\d+) ÷ (\d+)의 몫을 나타낸 분수를/, v => x => near(vals(x)[0], v[0] / v[1])],
  [/= (\d+) ÷ □$/, (v, t, p, m) => find(1, 99, x => near(m[1] / x, v[0]))],
  [/몫을 반올림하여 소수 (첫째|둘째) 자리까지/, (v, t, p, m) => { const u = m[1] === '첫째' ? 10 : 100, x = v[0] * u, r = x % v[1]; return ((x - r) / v[1] + (2 * r >= v[1] ? 1 : 0)) / u; }],
  [/(가득 찬 컵은|고리는) 몇 개이고/, v => { const a = Math.round(v[0] * 10), b = Math.round(v[1] * 10); return [Math.floor(a / b), (a % b) / 10]; }],
  [/^다음 비의 비율을 분수로 나타내 보세요\. \/ (.+)$/, (v, t, p, m) => { const [a, b] = v; return /^\d+에 대한/.test(m[1]) ? b / a : a / b; }],
  ['전체 학용품 수에 대한', v => `${v[1]} : ${v[0]}`], [/^\d+%를 소수로/, v => v[0] / 100], [/^비율 \{\d+\/\d+\}[을를] 백분율로/, v => v[0] * 100], [/(정답률은|안경을 쓴 학생은 전체의|싹이 난 씨앗은 전체의) 몇 %/, v => (v[1] / v[0]) * 100],
  ['올랐어요. 오른 값은', v => v[0] * (1 + v[1] / 100)], ['할인율은 몇', v => ((v[0] - v[1]) / v[0]) * 100],
  ['층으로 쌓았어요. 쌓은 직육면체', v => v[1] * v[2] * v[3]], ['밑면의 넓이가', mul], ['높이만', v => v[0] * v[1] * v[2] * v[3]], ['한 꼭짓점에서 만나는 세 면', v => 2 * sum(v)], ['포장지로', v => 2 * (v[0] * v[1] + v[1] * v[2] + v[2] * v[0])],
  [/^\d+ : \d+[과와] 비율이 같은 비/, v => x => { const [a, b] = vals(x); return a * v[1] === b * v[0]; }], [/^가장 간단한 자연수의 비로 나타내 보세요\. \/ ([\d.]+) : ([\d.]+)$/, v => { const a = v.map(x => Math.round(x * 10)), g = gcd(a[0], a[1]); return a.map(x => x / g); }],
  ['비례식을 바르게 쓴', () => x => { const [a, b, c, d] = vals(x); return a * d === b * c; }], ['같은 공책', v => (v[1] / v[0]) * v[2]], [/시간에 \d+ km를 가는 자동차가 있어요\. 이 자동차가/, v => v[2] / (v[1] / v[0])],
  [/쌓기나무가 꼭 \d개 쌓인/, (v, t, p) => tops(p).filter(x => x === v[0]).length], ['1층에 쌓인 쌓기나무는 몇 개', (v, t, p) => tops(p).length], [/^위에서 본 .* (\d)층에 쌓인 쌓기나무는 (\d)층에/, (v, t, p, m) => tops(p).filter(x => x >= +m[1]).length - tops(p).filter(x => x >= +m[2]).length],
  [/옆면의 가로가 [\d.]+ cm예요\. 밑면의 반지름은/, (v, t) => v[0] / pi(t) / 2], [/^밑면의 지름이 \d+ cm, 높이가 .*옆면의 넓이는/, (v, t) => v[0] * pi(t) * v[1]], [/^밑면의 지름이 \d+ cm인 원기둥의 전개도에서 옆면의 가로/, (v, t) => v[0] * pi(t)],
];
