const { calc, near, vals, range, only, find, cnt, sum, perms, gcd, lcm, KG, sides, texts, shapes, points, table, read, value } = require('./tool');
const { hue, times } = require('./g2');
const { cells, key } = require('./g4');
const divs = n => range(1, n, d => n % d === 0);
// 이웃한 두 자리의 일정한 규칙(곱하고 더하기)을 표에서 찾아 확인한다
const rule = p => {
  const r = table(p.pic), x = r[0].slice(1).map(Number), y = r[1].slice(1).map(Number), k = (y[1] - y[0]) / (x[1] - x[0]), b = y[0] - k * x[0];
  if (x.some((a, i) => Number.isFinite(a) && Number.isFinite(y[i]) && !near(k * a + b, y[i]))) throw new Error('표의 규칙이 일정하지 않아요');
  return { x, y, f: a => k * a + b, g: a => (a - b) / k };
};
const num = p => texts(p.pic).map(a => parseFloat((a.t.match(/[\d.]+/) || [])[0])).filter(Number.isFinite);
const steps = (a, n) => { const d = only(a.slice(1).map((x, i) => x - a[i])); return a[0] + (n - 1) * d; };
const PLACE = { 일: 1, 십: 10, 백: 100, 천: 1000, 만: 10000 };
const round = (n, u, how) => (how === '올림' ? Math.ceil(n / u) : how === '버림' ? Math.floor(n / u) : Math.floor(n / u + 0.5)) * u;
const inR = (n, a, A, b, B) => (A === '이상' ? n >= a : n > a) && (B === '이하' ? n <= b : n < b);
// 기약분수인 짝만 센다
const coprime = (a, b) => gcd(a, b) === 1;
const BOX = t => { const m = t.match(/가로 (\d+) ?cm, 세로 (\d+) ?cm(?:, 높이 (\d+) ?cm)?/); return { 가로: +m[1], 세로: +m[2], 높이: +m[3] }; };
// 대칭축이 있는 글자와 반 바퀴 돌려도 같은 글자
const AXIS = 'ABCDEHIKMOTUVWXY', POINT = 'HINOSXZ';
const symmetric = pic => { // 칸으로 그린 도형을 뒤집거나 반 바퀴 돌려 처음과 같은지 본다
  const q = cells(pic), has = f => key(q.map(f)) === key(q);
  return [[([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [y, x], ([x, y]) => [-y, -x]].some(has), has(([x, y]) => [-x, -y])];
};
const AX = { 정사각형: 4, 직사각형: 2, 마름모: 2, 이등변삼각형: 1, 평행사변형: 0 };

const units = {
  'g5-mixed': [
    [/계산 결과가 (\d+)[이가] 되도록/, (v, t, p, m) => x => near(calc(x), +m[1])],
    [/^계산해 보세요\. \/ ([^가-힣□]+)$/, (v, t, p, m) => calc(m[1])],
    ['하나의 식으로 생각해', (v, t) => (/거스름돈/.test(t) ? v[4] - v[0] * v[1] - v[2] * v[3] : undefined)], ['모둠이 똑같이 샀다면', v => (v[0] * v[1] + v[2] * v[3]) * v[4]],
    ['괄호를 지운', (v, t) => { const m = t.match(/^(.+?)[을를] 계산하세요\. 그리고 괄호를 지운 (.+?)[과와]의 차/); if (m[1].replace(/[()]/g, '') !== m[2]) throw new Error('괄호만 다른 식이 아니에요'); return Math.abs(calc(m[1]) - calc(m[2])); }],
    ['똑같이 돈을 냈어요', v => (v[0] * v[1] + v[2] * v[3]) / v[4]],
    [/^가 ★ 나 = ([^라]+)라고 약속해요.*\/ (.+)$/, (v, t, p, m) => { const f = (a, b) => calc(m[1].replace(/가/g, a).replace(/나/g, b)); let e = m[2]; const re = /\((\d+) ★ (\d+)\)/; while (re.test(e)) e = e.replace(re, (_, a, b) => f(a, b)); const z = e.match(/^(\d+) ★ (\d+)$/); return f(z[1], z[2]); }],
    ['( )를 한 번만 넣어', (v, t) => { const e = t.split('/').pop().trim().split(' '), out = []; for (let i = 0; i < e.length; i += 2) for (let j = i + 2; j < e.length; j += 2) { const r = calc([...e.slice(0, i), '(', ...e.slice(i, j + 1), ')', ...e.slice(j + 1)].join(' ')); out.push(r); } return Math.max(...out) - Math.min(...out); }],
    [/^□에 알맞은 수를 구하세요\. \/ (.+?) \/ /, (v, t, p, m) => { const [l, r] = m[1].split(' = '); return find(0, 2000, x => near(calc(l, x), calc(r, x))); }],
  ],
  'g5-divisor': [
    [/약수(?:는|가) 모두 몇 개/, v => divs(v[0]).length], [/약수가 아닌 수/, v => x => v[0] % +x !== 0], [/약수를 큰 수부터 차례로 쓸 때, (.)째/, (v, t, p, m) => divs(v[0]).reverse()[{ 둘: 1, 셋: 2, 넷: 3 }[m[1]]]],
    ['배수를 작은 수부터', v => range(1, 2000, x => x % v[0] === 0)[v[1] - 1]], ['최대공약수를 구해', v => Math.max(...range(1, v[0], d => v[0] % d === 0 && v[1] % d === 0))],
    [/초마다|일마다|분마다/, (v, t) => { if (/2시간 동안|시간 동안/.test(t)) { const m = t.match(/(\d+)시간 동안/); return cnt(1, m[1] * 60, x => x % v[0] === 0 && x % v[1] === 0); } return range(1, v[0] * v[1], x => x % v[0] === 0 && x % v[1] === 0)[0]; }],
    ['가장 작은 정사각형', v => range(1, v[0] * v[1], x => x % v[0] === 0 && x % v[1] === 0)[0]], ['최대 몇 명에게', v => Math.max(...range(1, v[0], d => v[0] % d === 0 && v[1] % d === 0))],
    [/^어떤 수로 (\d+)[을를] 나누면/, v => Math.max(...range(1, 200, d => v[0] % d === v[1] && v[2] % d === v[3]))],
    ['의 배수이면서', v => cnt(v[0], v[1], x => x % v[2] === 0 && x % v[3] === 0)], ['약수를 모두 더하면', v => sum(divs(v[0]))],
    ['남김없이 최대한 많은', v => { const g = gcd(v[0], v[1]); return v[0] / g + v[1] / g; }], ['약수가 꼭', v => cnt(v[0], v[1], x => divs(x).length === v[2])],
    ['톱니바퀴 세 개', v => { const L = range(1, 50000, x => x % v[0] === 0 && x % v[1] === 0 && x % v[2] === 0)[0]; return L / v[0] + L / v[1] + L / v[2]; }],
    ['최대공약수는', (v, t) => find(1, v[1], x => gcd(x, v[2]) === v[0] && lcm(x, v[2]) === v[1])],
  ],
  'g5-corr': [
    [/□가 (\d+)일 때 △/, (v, t, p, m) => { if (!p.pic) return undefined; return rule(p).f(+m[1]); }], [/△가 (\d+)일 때 □/, (v, t, p, m) => (p.pic ? rule(p).g(+m[1]) : undefined)],
    ['대응 관계를 바르게', (v, t, p) => { const { x, y } = rule(p); return c => x.every((a, i) => { const [l, r] = c.split(' = ').map(e => e.replace(/□/g, a).replace(/△/g, y[i])); return near(calc(l), calc(r)); }); }],
    [/^△ = □ (.+?)의 관계가 있어요\. △가 (\d+)일 때 □/, (v, t, p, m) => find(0, 999, x => calc(`${x} ${m[1]}`) === +m[2])],
    [/탁자 2개를 붙이면/, v => find(1, 99, n => steps([v[1], v[3], v[5]], n) === v[6])],
    ['성냥개비로 삼각형을 이어 만들고', v => 3 + 2 * (v[0] - 1)],
    [/성냥개비 (\d+)개로(?:는)? /, (v, t, p, m) => { const a = [...t.split(/성냥개비 \d+개로/)[0].matchAll(/(\d)개[를에]?(?: 만드는 데)? (\d+)개/g)].map(x => +x[2]), d = a[1] - a[0]; return find(1, 200, n => a[0] + (n - 1) * d === +m[1]); }],
    [/2개를 만드는 데 \d+개가 필요해요\. \S+ (\d+)개를 만들려면/, (v, t, p, m) => v[1] + (m[1] - 1) * (v[3] - v[1])],
    ['탁자 하나에 의자를', (v, t) => { const n = v[1]; return sum(range(1, n).map(() => v[0])) - 2 * (n - 1); }],
    [/^탁자 1개에 \d+명, 2개를/, v => find(1, 99, n => steps([v[1], v[3], v[5]], n) === v[6])],
    ['번 잘라야', (v, t) => { const a = [...t.matchAll(/(\d+)도막/g)].map(m => +m[1]); return find(1, 99, n => a[0] + (n - 1) * (a[1] - a[0]) === a[2]); }],
    ['어느 도시의 시각은', (v, t) => { const at = times(t)[0] + v[2] * 60 + (v[3] === 12 && !/시간 \d+분 뒤/.test(t) ? 0 : v[3]) - v[0] * 60; return 24 * 60 - at; }],
    ['일정한 수를 곱하고', v => { const k = (v[3] - v[1]) / (v[2] - v[0]); return v[1] + (v[4] - v[0]) * k; }],
  ],
  'g5-reduce': [
    [/\{(\d+)\/(\d+)\} = \{□\/(\d+)\}/, (v, t, p, m) => find(0, 999, x => x * m[2] === m[1] * m[3])],
    [/기약분수로 나타내 보세요/, (v, t, p) => { if (!coprime(p.answer[0], p.answer[1])) throw new Error('기약분수가 아니에요'); return v[0]; }], ['를 소수로 나타내', v => v[0]],
    ['로 나누어 약분해', (v, t, p) => { const m = t.match(/\{(\d+)\/(\d+)\}/), k = v[1]; if (p.answer[0] !== m[1] / k || p.answer[1] !== m[2] / k) return NaN; return v[0]; }],
    ['공통분모는', (v, t) => { const [a, b] = [...t.matchAll(/\/(\d+)\}/g)].map(m => +m[1]); return range(1, a * b, x => x % a === 0 && x % b === 0)[0]; }],
    [/기약분수로 나타내면 \{(\d+)\/(\d+)\}[^.]*, 분모와 분자의 합이/, (v, t, p, m) => { const s = v[1], a = find(1, s, x => x * m[2] === (s - x) * m[1]); return a / (s - a); }],
    [/기약분수로 나타내면 \{(\d+)\/(\d+)\}.*분모와 분자의 합이/, (v, t, p, m) => { const s = v[1], a = find(1, s, x => x * m[2] === (s - x) * m[1]); return /분모는/.test(t) ? s - a : a; }],
    [/^분모가 \d+인 기약분수 중에서 \S+보다 (작은|큰)/, (v, t, p, m) => cnt(1, v[0] - 1, a => coprime(a, v[0]) && (m[1] === '작은' ? a / v[0] < v[1] - 1e-9 : a / v[0] > v[1] + 1e-9))],
    ['두 분자의 합은', (v, t) => { const [a, b] = [...t.matchAll(/\/(\d+)\}/g)].map(m => +m[1]), L = lcm(a, b); return Math.round(v[0] * L + v[1] * L); }],
    [/^분모가 \d+인 진분수 중에서 더 이상 약분할 수 없는/, v => cnt(1, v[0] - 1, a => coprime(a, v[0]))],
    [/기약분수로 나타내면 분모가 \d+보다 작아지는/, v => cnt(1, v[0] - 1, a => !coprime(a, v[0]))],
    [/보다 크고 \S+보다 작은 분수 중에서/, (v, t) => cnt(1, v[2], a => a / v[2] > v[0] + 1e-9 && a / v[2] < v[1] - 1e-9 && (!/기약분수는/.test(t) || coprime(a, v[2])))],
    ['어떤 진분수가 있어요', (v, t) => find(1, v[0] - 1, x => near((x - v[1]) / v[0], v[2]))],
  ],
  'g5-fracadd2': [
    ['이은 부분이', v => v[0] + v[1] - v[2]], ['지금 물은 전체의', v => v[0] - v[1] + v[2]],
    ['똑같이 나누어 채운다면', v => (1 - v[0] - v[1]) / v[2]], ['남은 끈은', v => v[0] - v[1] - v[2]],
    ['임을 이용하여', (v, t) => sum([...t.split('/ ').pop().split('나타내세요.').pop().matchAll(/\{1\/(\d+) × (\d+)\}/g)].map(m => 1 / (m[1] * m[2])))],
    ['서로 다른 두 단위분수', v => { const n = Math.floor(1 / v[0] + 1e-9) + 1, b = 1 / (v[0] - 1 / n); return Math.abs(b - Math.round(b)) < 1e-6 ? Math.round(b) : NaN; }],
    ['두 분수의 합은', (v, t) => (/큰 분수를/.test(t) ? (v[0] + v[1]) / 2 : (v[0] - v[1]) / 2)],
  ],
  'g5-area': [
    [/^(직사각형|평행사변형)의 넓이를/, (v, t, p) => { const n = num(p); return n[0] * n[1]; }], ['정사각형의 넓이를', (v, t, p) => num(p)[0] ** 2], ['직사각형의 둘레는 몇', (v, t, p) => { const n = num(p); return 2 * (n[0] + n[1]); }],
    ['마름모의 넓이는', (v, t, p) => { const n = num(p); return (n[0] * n[1]) / 2; }], ['삼각형의 넓이를', (v, t, p) => { const n = num(p); return (n[0] * n[1]) / 2; }],
    ['사다리꼴의 넓이를', (v, t, p) => { // 그려진 모양의 넓이를 좌표로 구해 실제 길이에 맞춘다
      const q = points(shapes(p.pic, 'polygon')[0].points), g = shapes(p.pic, 'line').filter(l => l.x1 === l.x2).map(l => +l.x1).sort((a, b) => a - b), u = g[1] - g[0]; return Math.round(Math.abs(sum(q.map((a, i) => { const b = q[(i + 1) % q.length]; return a[0] * b[1] - b[0] * a[1]; }))) / 2 / u / u * 2) / 2; }],
    [/^한 변이 \d+ cm인 정(\S+)의 둘레/, (v, t) => v[0] * sides(t)], [/^(\d+) (km²|m²|cm²)[은는] 몇 (km²|m²|cm²)/, (v, t, p, m) => { const L = { 'km²': 100000, 'm²': 100, 'cm²': 1 }; return (v[0] * L[m[2]] ** 2) / L[m[3]] ** 2; }],
    ['네 변의 길이의 합이', v => (v[0] / 2 - v[1]) * v[1]], [/직사각형에서 가로 .*잘라 냈어요\. 남은 부분의 넓이/, v => v[0] * v[1] - v[2] * v[3]],
    [/사다리꼴의 윗변이/, v => find(1, 99, h => ((v[1] + v[2]) * h) / 2 === v[0])], ['삼각형의 높이는', v => find(1, 99, h => (v[0] * h) / 2 === v[1])],
    ['넓이와 둘레를 더한', v => v[0] * v[1] - v[2] * v[3] + 2 * (v[0] + v[1])],
    [/아랫변이 윗변보다 \d+cm 길어요/, v => find(1, 99, a => ((a + a + v[2]) * v[1]) / 2 === v[0])],
    ['폭이', (v, t) => { const [w, h, , ] = v, m = t.match(/세로 방향의 곧은 길은 (\d+)개, 가로 방향의 곧은 길은 (\d+)개/), d = v[2]; return (w - d * m[1]) * (h - d * m[2]); }],
    ['의 넓이의 차는', v => { const u = v[0] / (v[1] + v[2]); return Math.abs(u * v[1] - u * v[2]); }],
    [/가로와 세로를 각각 \d+cm씩 줄이면/, v => { const b = find(1, 99, x => 2 * (x + x + v[1]) === v[0]), a = b + v[1]; return a * b - (a - v[2]) * (b - v[2]); }],
  ],
  'g5-range': [
    [/^(\d+) (이상|초과) (\d+) (이하|미만)인 자연수는 모두/, (v, t, p, m) => cnt(0, 2000, n => inR(n, v[0], m[2], v[1], m[4]))], [/^(\d+) (이상|초과) (\d+) (이하|미만)인 수를 골라/, (v, t, p, m) => x => inR(+x, v[0], m[2], v[1], m[4])],
    [/^\d+[을를] (올림|버림|반올림)하여 (.)의 자리까지/, (v, t, p, m) => round(v[0], PLACE[m[2]], m[1])],
    [/^어떤 자연수를 (올림|버림|반올림)하여 (.)의 자리까지 나타내(?:었더니|면) (\d+)[이가]?.*가장 (큰|작은)/, (v, t, p, m) => { const a = range(Math.max(0, v[0] - 2000), v[0] + 2000, n => round(n, PLACE[m[2]], m[1]) === v[0]); return m[4] === '큰' ? a[a.length - 1] : a[0]; }],
    [/^놀이공원 요금표예요\. (\d+)살인/, (v, t) => c => { const m = [...c.matchAll(/(\d+)세 (이상|이하|초과|미만)/g)]; return m.every(x => ({ 이상: v[0] >= +x[1], 이하: v[0] <= +x[1], 초과: v[0] > +x[1], 미만: v[0] < +x[1] }[x[2]])); }],
    ['지폐로만 사려고 해요. 지폐는 적어도', (v) => { let n = 0; while (n * v[2] < v[0] * v[1]) n++; return n; }],
    ['꽉 차게 담아', v => Math.ceil(v[0] / v[1]) + Math.floor(v[0] / v[1])],
    [/^반올림하여 (.)의 자리까지 나타내면 \d+[이가] 되는 자연수 중에서 \d+의 배수/, (v, t, p, m) => cnt(0, v[0] * 2, n => round(n, PLACE[m[1]], '반올림') === v[0] && n % v[1] === 0)],
    ['인승 버스로는', v => cnt(1, 9999, n => Math.ceil(n / v[0]) === v[1] && Math.ceil(n / v[2]) === v[3])],
    [/^어떤 자연수를 올림하여 (.)의 자리까지 나타내면 \d+이고, 반올림하여/, (v, t, p, m) => cnt(0, 99999, n => round(n, PLACE[m[1]], '올림') === v[0] && round(n, PLACE[m[1]], '반올림') === v[1] && n % v[2] === 0)],
    ['거스름돈을 모두', v => { let n = 0; while (n * v[2] < v[0] * v[1]) n++; return (n * v[2] - v[0] * v[1]) / v[3]; }],
  ],
  'g5-fracmul': [
    ['인 직사각형 모양', v => v[0] * v[1]], ['둘째 날 읽은 쪽수', v => (v[0] - v[0] * v[1]) * v[2]], ['남은 쪽수는 몇', v => v[0] * (1 - v[1]) * (1 - v[2])], ['세 번째로 튀어 오른', v => v[1] * v[0] ** 3], [/^\d+시간의 \S+ 몇 분/, v => v[0] * 60 * v[1]],
    [/^(\d+)의 \S+의 \S+[은는] 얼마/, v => v[0] * v[1] * v[2]], ['한 시간의', v => 60 * v[0] * v[1]],
    ['안경을 쓴 여학생이', (v, t) => { const all = find(1, 5000, n => near(n * v[1] * v[2], v[3])); return /남학생은 몇/.test(t) ? Math.round(all - all * v[1]) : /여학생은 몇/.test(t) ? Math.round(all * v[1]) : all; }],
    [/× … ×/, (v, t) => { const d = [...t.matchAll(/\{1\/(\d+)\}/g)].map(m => +m[1]), a = d[0], b = d[d.length - 1], plus = /1 \+/.test(t); return range(a, b).reduce((x, k) => x * (plus ? 1 + 1 / k : 1 - 1 / k), 1); }],
    ['처음 길이의', v => v[0] * v[0] - v[0] * (1 + v[1]) * v[0] * (1 - v[2])],
  ],
  'g5-congsym': [
    [/두 삼각형은 서로 합동이에요\. 변 (.)(.)의 길이/, (v, t, p, m) => { // 두 그림의 꼭짓점을 변의 길이로 짝지어, 대응변 옆에 적힌 길이를 찾는다
      const [A, B] = p.pic.split('<svg').slice(1).map(s => { const q = points(shapes(s, 'polygon')[0].points), T = texts(s); return { q, T, n: w => { const a = T.find(x => x.t === w); return q.map((c, i) => [Math.hypot(c[0] - a.x, c[1] - a.y), i]).sort((x, y) => x[0] - y[0])[0][1]; } }; });
      const L = (g, i, j) => Math.hypot(g.q[i][0] - g.q[j][0], g.q[i][1] - g.q[j][1]), want = L(B, B.n(m[1]), B.n(m[2])), e = [[0, 1], [1, 2], [2, 0]].filter(([i, j]) => Math.abs(L(A, i, j) - want) < 1.5);
      const [i, j] = only(e.map(x => x.join())).split(','), mx = (A.q[i][0] + A.q[j][0]) / 2, my = (A.q[i][1] + A.q[j][1]) / 2;
      return parseInt(A.T.filter(x => /cm/.test(x.t)).sort((x, y) => Math.hypot(x.x - mx, x.y - my) - Math.hypot(y.x - mx, y.y - my))[0].t, 10); }],
    [/각 ㄱㄴㄷ이 (\d+)°일 때 각 ㄹㅁㅂ/, v => v[0]],
    [/^정(\S+)의 대칭축은 모두/, (v, t) => (/정사각형/.test(t) ? 4 : sides(t))],
    ['대칭축의 수를 더하면', (v, t) => sum([...t.matchAll(/· ([^/]+)/g)].map(m => { const w = m[1]; const k = Object.keys(AX).find(x => w.includes(x) && !w.startsWith('정삼각형이 아닌') ) ; if (/이등변삼각형/.test(w)) return 1; if (/정사각형이 아닌 (직사각형|마름모)/.test(w)) return 2; if (/정[삼오육칠팔구십]/.test(w)) return sides(w); if (k) return AX[k]; throw new Error('도형 ' + w); }))],
    [/^선대칭도형이면서 점대칭도형도 되는 글자/, () => x => AXIS.includes(x) && POINT.includes(x)], ['선대칭도형이 아닌 글자', () => x => !AXIS.includes(x)], ['선대칭도형인 글자', () => x => AXIS.includes(x)], ['점대칭도형인 글자', () => x => POINT.includes(x)],
    [/^(선|점)대칭도형을 골라/, (v, t, p, m) => (x, i) => symmetric(p.choices[i])[m[1] === '선' ? 0 : 1]],
    ['대칭축이 밑변을 둘로', v => 2 * v[0] + 2 * v[1]], ['세 변의 길이가', v => 2 * sum(v.slice(0, 3))], ['대각선의 한 끝까지', v => v[0] / 2], ['대응각인 각 ㅂ', v => 180 - v[0] - v[1]], ['각 ㅂ은 몇 도', v => 180 - v[0] - v[1]],
    ['대칭축이 지나는 변의 길이가', (v, t) => { const c = [...t.matchAll(/(\d+)cm/g)].map(m => +m[1]); return 2 * (c[0] + c[1]) + c[2]; }],
    ['대각선 ㄴㄹ을 따라 접었더니', (v, t) => (/각 ㄱㄴㅁ은/.test(t) ? 90 - 2 * v[0] : undefined)],
    ['점대칭도형인 육각형', (v, t) => { const L = {}, c = [...t.matchAll(/변 (.)(.)은 (\d+)cm/g)], all = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄹ', 'ㄹㅁ', 'ㅁㅂ', 'ㅂㄱ'], opp = k => all[(all.indexOf(k) + 3) % 6]; c.forEach(m => { L[m[1] + m[2]] = L[opp(m[1] + m[2])] = +m[3]; }); const rest = all.filter(k => !L[k]); rest.forEach(k => { L[k] = (v[0] - 2 * c.reduce((a, m) => a + +m[3], 0)) / 2; }); const q = t.match(/변 (..)[과와] 변 (..)의 길이의 합/); return q ? L[q[1]] + L[q[2]] : undefined; }],
    ['십자(+) 모양', v => { const [a, b] = v; return 2 * a * b - a * a + 2 * (4 * b - 4 * a) / 2 + 4 * a; }],
    ['대각선 ㄱㄷ을 대칭축으로', v => (v[0] * v[1]) / 2],
  ],
  'g5-decmul': [
    ['철근이 있어요', v => v[1] * v[2]], ['인 직사각형 모양 꽃밭', v => v[0] * v[1]], ['가는 자동차가 있어요', v => v[1] * v[2]], ['페인트', v => v[0] * v[1] * v[3]], ['휘발유값은', v => v[1] * v[2] * v[4]],
    ['한 자리 잘못 옮겨', v => v[0] / 9], ['튀어 오르는 공이', (v, t) => { const n = { 두: 2, 세: 3, 네: 4 }[t.match(/(두|세|네) 번째로 닿/)[1]]; let h = v[1], s = h; for (let k = 1; k < n; k++) { h *= v[0]; s += 2 * h; } return s; }],
    ['서로를 향해', (v, t) => { const m = t.match(/(\d+)시간(?: (\d+)분)? 뒤에 두/), h = +m[1] + (m[2] || 0) / 60; const s = [...t.matchAll(/한 시간에 ([\d.]+)km/g)].map(x => +x[1]); return v[0] - (s[0] + (s[1] || +t.match(/다른 자동차는 한 시간에 ([\d.]+)/)[1])) * h; }],
    ['× □.□를 만들어요', (v, t) => { const a = perms(v.slice(0, 4)).map(x => ((x[0] * 10 + x[1]) * (x[2] * 10 + x[3])) / 100), hi = Math.max(...a), lo = Math.min(...a); return /곱의 차/.test(t) ? hi - lo : /가장 큰/.test(t) ? hi : lo; }],
  ],
  'g5-cuboid': [
    [/^직육면체의 모든 모서리 길이의 합/, (v, t, p) => 4 * sum(num(p).slice(0, 3))], ['인 정육면체의 모든 모서리 길이의 합은', v => 12 * v[0]], [/인 직육면체의 모든 모서리의 길이의 합/, (v, t) => { const b = BOX(t); return 4 * (b.가로 + b.세로 + b.높이); }],
    [/겨냥도에서 .*의 수를 더하면/, (v, t) => sum([...t.matchAll(/(보이는|보이지 않는) (면|모서리|꼭짓점)의 수/g)].map(m => ({ 면: [3, 3], 모서리: [9, 3], 꼭짓점: [7, 1] }[m[2]][m[1] === '보이는' ? 0 : 1])))],
    [/직육면체에서 (서로 평행한 면은|한 면과 수직인 면은|한 면과 평행한 면은)/, (v, t, p, m) => (m[1].startsWith('서로') ? 3 : m[1].includes('수직') ? 4 : 1)],
    ['마주 보는 면의 눈의 수는', v => v[0] - v[1]], ['보이지 않는 세 면의 눈', v => sum(v.slice(1, 4).map(x => 7 - x))],
    [/겨냥도에서 (보이는|보이지 않는) (\S+?)(?:의 수)?[은는] (?:모두 )?몇 개/, (v, t, p, m) => ({ 면: [3, 3], 모서리: [9, 3], 꼭짓점: [7, 1] }[m[2]][m[1] === '보이는' ? 0 : 1])],
    ['가로, 세로, 높이를 더하면', v => v[0] / 4], [/모든 모서리(?:의)? 길이의 합이 \d+ ?cm인 정육면체/, v => v[0] / 12], [/^가로 \d+ cm, 세로 \d+ cm, 높이 .*(가로|세로)와 (세로|높이)를 두 변으로 하는 면과/, (v, t, p, m) => { const b = BOX(t); return 2 * (b[m[1]] + b[m[2]]); }],
    ['합이 같은 정육면체', (v, t) => { const b = BOX(t); return (b.가로 + b.세로 + b.높이) / 3; }],
    ['를 위로 쌓았어요', (v, t) => 7 * v[1] - v[2]],
    [/모든 모서리(?:의)? 길이의 합이 \d+ ?cm(?:인 직육면체가 있어요|예요)/, (v, t) => { const all = +t.match(/합이 (\d+)/)[1], w = [...t.matchAll(/(?:가로|세로)[가]? (\d+)/g)].map(m => +m[1]); return all / 4 - w[0] - w[1]; }],
    ['보이지 않는 모서리의 길이의 합', (v, t) => { const b = BOX(t); return b.가로 + b.세로 + b.높이; }],
    ['바닥면과 뒤쪽 면', v => 7 - v[1] + 7 - v[2]],
    ['끈으로 묶었어요', (v, t) => { const b = BOX(t); return 2 * b.가로 + 2 * b.세로 + 4 * b.높이 + v[v.length - 1]; }],
    ['한 줄로 이어 붙였어요', (v) => { // 주사위마다 이어 붙인 방향의 두 면만 가려지고, 양 끝은 한 면씩 보인다
      let best = 0; for (const pair of [1, 2, 3]) best = Math.max(best, v[1] * (21 - 7) + 2 * Math.max(pair, 7 - pair)); return best; }],
    ['한 면만 색칠된', v => { const c = [0, 0, 0, 0]; for (let x = 0; x < v[0]; x++) for (let y = 0; y < v[1]; y++) for (let z = 0; z < v[2]; z++) c[(x === 0 || x === v[0] - 1) + (y === 0 || y === v[1] - 1) + (z === 0 || z === v[2] - 1)]++; return c[1] - c[0]; }],
  ],
  'g5-avg': [
    [/^[\d, ]+의 평균을/, v => sum(v) / v.length], ['수학 점수가', v => sum(v) / v.length], ['네 번 본 시험의 평균이', v => v[0] * 4 - v[1] - v[2] - v[3]],
    [/카드 중에서 1장을 뽑을 때, (.+?)[이가] 나올 가능성/, (v, t, p, m) => { const all = range(v[0], v[1]), w = m[1], n = parseInt(w, 10), ok = all.filter(x => (/짝수/.test(w) ? x % 2 === 0 : /홀수/.test(w) ? x % 2 === 1 : /이하/.test(w) ? x <= n : /이상/.test(w) ? x >= n : /초과|보다 큰/.test(w) ? x > n : /미만|보다 작은/.test(w) ? x < n : x === n)); return x => near(vals(x)[0], ok.length / all.length); }],
    [/주사위를 (?:던질|굴릴) 때 (.+?)[이가] 나올 가능성/, (v, t, p, m) => { const w = m[1], n = parseInt(w, 10), ok = range(1, 6, x => (/짝수/.test(w) ? x % 2 === 0 : /홀수/.test(w) ? x % 2 : /이하/.test(w) ? x <= n : /이상/.test(w) ? x >= n : /초과|보다 큰/.test(w) ? x > n : /미만|보다 작은/.test(w) ? x < n : x === n)); return x => near(vals(x)[0], ok.length / 6); }],
    [/들어 있는 주머니에서 구슬 1개를 꺼낼 때, (\S+) 구슬이 나올 가능성을 수로/, (v, t, p, m) => { const c = [...t.matchAll(/(\S+) 구슬(?:만)? (\d+)개/g)].filter(x => +x[2] !== 1 || x.index < t.indexOf('주머니')), all = sum(c.map(x => x[2])), r = sum(c.filter(x => x[1] === m[1]).map(x => x[2])) / all; return x => near(vals(x)[0], r); }],
    ['흰 바둑돌만 든', () => x => x === '1'], ['동전을 던질 때', () => x => near(vals(x)[0], 1 / 2)],
    [/회전판을 돌릴 때/, (v, t, p) => { const a = shapes(p.pic, 'path').map(x => hue(x.fill)), r = a.filter(x => x === '빨간').length / a.length; return r === 1 ? '확실하다' : r === 0 ? '불가능하다' : r === 0.5 ? '반반이다' : r > 0.5 ? '~일 것 같다' : '~아닐 것 같다'; }],
    [/들어 있는 주머니에서 구슬 1개를 꺼내요\. (\S+) 구슬이/, (v, t, p, m) => { const c = Object.fromEntries([...t.matchAll(/(\S+) 구슬 (\d+)개(?:와|가)/g)].map(x => [x[1], +x[2]])), r = (c[m[1]] || 0) / sum(Object.values(c)); return r === 1 ? '확실하다' : r === 0 ? '불가능하다' : r === 0.5 ? '반반이다' : r > 0.5 ? '~일 것 같다' : '~아닐 것 같다'; }],
    ['명의 평균이', v => v[3] * v[4] - v[0] * v[1]],
    ['적어도 몇 점을', v => find(0, 100, x => x + v[0] + v[1] + v[2] >= 4 * v[3] && x - 1 + v[0] + v[1] + v[2] < 4 * v[3])],
    ['두 모둠 전체의 평균', v => (v[0] * v[1] + v[2] * v[3]) / (v[0] + v[2])],
    [/가능성이 가장 (큰|작은) 주머니/, (v, t, p, m) => { const f = x => { const m = x.match(/빨간 구슬 (\d+)개, 파란 구슬 (\d+)개/); return m[1] / (+m[1] + +m[2]); }, b = Math[m[1] === '큰' ? 'max' : 'min'](...p.choices.map(x => f(read(x)))); return x => near(f(x), b); }],
    ['다음 시험까지', v => v[2] * v[3] - v[0] * v[1]], [/새로 온 학생(들)?의 키/, v => (v[3] * (v[0] + v[2]) - v[0] * v[1]) / v[2]],
    ['여학생의 평균은', v => (v[2] * v[3] - v[0] * v[1]) / (v[2] - v[0])], ['잘못 보고 계산했어요', v => v[1] + (v[2] - v[3]) / v[0]],
    ['심사 위원', (v) => v[0] * v[1] - (v[0] - 2) * v[2] - v[3]],
  ],
};
module.exports = { units, rule, num, symmetric, round };
