const { calc, near, vals, range, only, find, cnt, sum, perms, picks, digit, sides, texts, shapes, points, table, read } = require('./tool');
const { cards } = require('./common');
const { clock, DAY, ruler, times } = require('./g2');
// 색칠한 칸의 수와 전체 칸의 수 (흰색이 아닌 칸이 색칠한 칸)
const painted = (p, tag) => { const a = shapes(p.pic, tag || (shapes(p.pic, 'path').length ? 'path' : 'rect')); return [a.filter(x => x.fill !== '#fff').length, a.length]; };
// 세 변의 길이로 각의 종류를 알아본다: 그려진 도형의 꼭짓점마다 각의 크기를 잰다
const angles = g => g.map((q, i) => { const a = g[(i + g.length - 1) % g.length], b = g[(i + 1) % g.length], u = [a[0] - q[0], a[1] - q[1]], w = [b[0] - q[0], b[1] - q[1]]; return (Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180) / Math.PI; });
const lens = g => g.map((q, i) => Math.hypot(q[0] - g[(i + 1) % g.length][0], q[1] - g[(i + 1) % g.length][1]));
// 그림그래프: 큰 그림과 작은 그림을 세고, 아래에 적힌 값을 곱한다
const pgraph = p => {
  const unit = [...p.pic.split('legend')[1].matchAll(/pg-(big|small)">[^<]*<\/span>\s*([\d,]+)/g)], val = Object.fromEntries(unit.map(m => [m[1], +m[2].replace(/,/g, '')]));
  return Object.fromEntries([...p.pic.matchAll(/<tr><th>([^<]+)<\/th><td>(.*?)<\/td>/g)].map(m => [m[1], /pg-/.test(m[2]) ? sum([...m[2].matchAll(/pg-(big|small)">([^<]*)</g)].map(x => [...x[2]].length * val[x[1]])) : NaN]));
};
const town = (p, w) => Object.entries(pgraph(p)).find(([k]) => k.startsWith(w))[1];
const sec = (h, m, s) => h * 3600 + m * 60 + s;
// 막대와 저울: 접시 양쪽에 추를 올려 잴 수 있는 무게의 수
const weigh = w => { let s = new Set([0]); for (const x of w) s = new Set([...s].flatMap(y => [y, y + x, y - x])); return [...s].filter(x => x > 0).length; };
// 글에 나온 길이나 무게를 작은 단위로 모두 바꾼다: 2 L 400 mL → 2400
const amounts = (t, big, small, k) => [...t.matchAll(new RegExp(`(\\d+(?:\\.\\d+)?) ?${big}(?![a-zA-Z])(?: (\\d+) ?${small}(?![a-zA-Z]))?|(\\d+) ?${small}(?![a-zA-Z])`, 'g'))].map(m => (m[3] ? +m[3] : m[1] * k + +(m[2] || 0)));
const L = t => amounts(t, 'L', 'mL', 1000), KG = t => amounts(t, 'kg', 'g', 1000), KM = t => amounts(t, 'km', 'm', 1000), CM = t => amounts(t, 'cm', 'mm', 10);
const two = (x, k = 1000) => [Math.floor(x / k), x % k];

const units = {
  'g3-addsub3': [
    ['입장했어요', v => v[0] + v[1]], ['남은 쪽수는', v => v[0] - v[1]], ['과수원에서 사과를', v => v[0] + v[1] - v[2]],
    [/^숫자 카드 ([\d, ]+)을 한 번씩 써서 만든 가장 큰 세 자리 수와 가장 작은 세 자리 수의 (합|차)/, (v, t, p, m) => { const a = cards(m[1]), b = a[a.length - 1]; return m[2] === '합' ? a[0] + b : a[0] - b; }],
    ['줄넘기를 지우는', (v, t) => [...t.matchAll(/보다 (\d+)번 (적게|많이)/g)].reduce((x, m) => x + (m[2] === '많이' ? +m[1] : -m[1]), v[0])],
    [/중에서 3장을 골라 세 자리 수를/, (v, t) => { const a = picks(v.slice(0, 5), 3).filter(x => x[0]).map(x => +x.join('')), hi = Math.max(...a), lo = Math.min(...a); return /수의 차/.test(t) ? hi - lo : hi + lo; }],
    [/빼야 할 것을 잘못하여 더했더니.*바르게 계산한 값과/, v => v[1] - v[0] - v[0] + v[2]],
    ['세 자리 수 ㄱㄴㄷ', (v, t) => find(100, 999, n => { const [a, b, c] = [2, 1, 0].map(k => digit(n, k)); return c > 0 && n + c * 100 + b * 10 + a === v[0] && a - c === (/ㄱ이 ㄷ보다 \d만큼 더 크/.test(t) ? v[1] : NaN); })],
    ['가, 나, 다 세 수가', v => only(range(0, v[0]).filter(a => v[1] - (v[0] - a) === v[2] - a).map(a => a + (v[0] - a) + (v[2] - a)))],
    [/0부터 9까지의 숫자 중에서 □에.*\/ ([^/]+) ([<>]) ([^/]+)$/, (v, t, p, m) => { const f = (e, x) => calc(e.replace(/□/g, x)), ok = range(0, 9, x => (m[2] === '>' ? f(m[1], x) > f(m[3], x) : f(m[1], x) < f(m[3], x))); return /몇 개/.test(t) ? ok.length : sum(ok); }],
  ],
  'g3-plane': [
    ['그림과 같은 도형의 이름', (v, t, p) => ['선분', '반직선', '직선'][shapes(p.pic, 'polygon').length]],
    [/^다음이 설명하는 것의 이름.*\/ 점 (.)[과와] 점 (.)[을를] 곧게 이은/, (v, t, p, m) => x => x === `선분 ${m[1]}${m[2]}` || x === `선분 ${m[2]}${m[1]}`],
    [/^다음이 설명하는 것의 이름.*\/ 점 (.)에서 시작하여 점 (.)/, (v, t, p, m) => `반직선 ${m[1]}${m[2]}`],
    [/^다음이 설명하는 것의 이름.*\/ 점 (.)[과와] 점 (.)[을를] 지나 양쪽/, (v, t, p, m) => `직선 ${m[1]}${m[2]}`],
    ['이 도형에서 찾을 수 있는 각', (v, t, p) => points(shapes(p.pic, 'polygon')[0].points).length],
    [/떨어져 있어요\. 이 도형들의 각은/, (v, t) => sum([...t.matchAll(/([삼사오육]각형) (\d+)개/g)].map(m => sides(m[1]) * m[2]))],
    [/^점 (.)[이가] 꼭짓점이고, 두 변 위에 점 (.)[과와] 점 (.)/, (v, t, p, m) => x => x === `각 ${m[2]}${m[1]}${m[3]}` || x === `각 ${m[3]}${m[1]}${m[2]}`],
    [/^각 .(.).의 꼭짓점/, (v, t, p, m) => `점 ${m[1]}`],
    ['직각삼각형을 골라', (v, t, p) => (x, i) => { const g = points(shapes(p.choices[i], 'polygon')[0].points), a = angles(g); return g.length === 3 && a.some(y => Math.abs(y - 90) < 1.5); }],
    ['직각은 모두 몇 개', (v, t) => sum([...t.matchAll(/(직각삼각형|직사각형|정사각형) (\d+)개/g)].map(m => (m[1] === '직각삼각형' ? 1 : 4) * m[2]))],
    [/^가로 \d+ cm, 세로 \d+ cm인 직사각형의 네 변/, v => v[0] + v[1] + v[0] + v[1]],
    [/^네 변의 길이의 합이 \d+ cm인 정사각형/, v => find(1, 200, x => 4 * x === v[0])],
    ['이어 붙여 직사각형을 만들었어요', v => 2 * (v[0] * v[1] + v[0])],
    ['모서리에서 가로', v => sum([v[0], v[1], v[0] - v[2], v[3], v[2], v[1] - v[3]])],
    ['둘레가 같은 정사각형의 한 변', v => find(1, 99, x => 4 * x === 2 * (v[0] + v[1]))],
    ['두 점을 이어 만들 수 있는 선분', (v, t) => { const f = n => sum(range(1, n - 1)); return /점은 몇 개/.test(t) ? find(2, 99, n => f(n) === v[0]) : f(v[0]); }],
    ['크고 작은 직사각형', v => { let n = 0; for (let a = 0; a < v[0]; a++) for (let b = a; b < v[0]; b++) for (let c = 0; c < v[1]; c++) for (let d = c; d < v[1]; d++) n++; return n; }],
    [/선분(의 수)?[과와] 반직선의 수를 더하면/, (v, t) => { const f = n => picks(range(1, n), 2).length * 1.5; return /점은 몇 개/.test(t) ? find(2, 12, n => f(n) === v[0]) : f(v[0]); }],
    ['크고 작은 정사각형은', v => sum(range(1, Math.min(v[0], v[1])).map(k => cnt(0, v[0] - k, () => true) * cnt(0, v[1] - k, () => true)))],
    ['크기가 같은 정사각형', (v, t) => { if (!/빈틈없이 나누었어요/.test(t)) return undefined; const k = v[1], w = v[v.length - 1]; return 4 * find(1, 99, x => 2 * (w * x + (k / w) * x) === v[0]); }],
    ['가장 큰 정사각형을 계속', v => { let [a, b] = v, n = 0; while (a && b) { if (a > b) a -= b; else b -= a; n++; } return n; }],
    ['반직선은 직선보다', v => v[0] * (v[0] - 1) - sum(range(1, v[0] - 1))],
    ['윗변 가운데 부분에서', v => 2 * (v[0] + v[1]) + 2 * v[3]],
  ],
  'g3-div': [
    [/똑같이 나누어 (담|주)/, v => find(0, 999, x => x * v[1] === v[0])], [/^구슬 \d+개를 \d+개씩 묶으면/, v => find(0, 999, x => x * v[1] === v[0])],
    ['민지가 더 사야', v => (v[0] / v[1]) * v[2]],
    ['먹었다면 민지에게', v => v[0] / v[1] - v[2]], [/^어떤 수를 \d로 나누어야 할 것을 잘못하여 곱했더니/, v => find(0, 999, x => x * v[0] === v[1]) / v[0]],
    ['로도 나누어떨어지고', v => cnt(v[0], v[1], x => x % v[2] === 0 && x % v[3] === 0)],
    ['같은 사탕을', v => find(0, 99, x => x * v[2] === v[0] * v[1])],
    ['통나무를', v => { let c = v[0] / v[1] - 1, s = 0; while (c) { s += v[2]; if (--c) s += v[3]; } return s; }],
    [/로 나눈 몫은 같은 수를/, v => find(1, 99, x => x % v[0] === 0 && x % v[1] === 0 && x / v[0] - x / v[1] === v[2])],
    ['개씩 잃어버린', v => ((v[0] / v[1] - v[2]) * v[1] + v[3]) / v[1]],
  ],
  'g3-mul1': [
    [/^한 상자에 \S+ \d+개씩 들어 있어요/, v => v[0] * v[1]],
    [/지우개는 한 상자에 (\d+)개씩 (\d+)상자, 자는 한 묶음에 (\d+)개씩 (\d+)묶음/, (v, t, p, m) => m[1] * m[2] + m[3] * m[4]],
    ['든 젤리', v => v[0] * v[1] + v[2] * v[3]], [/^어떤 수에 \d+[을를] 곱해야 할 것을 잘못하여 더했더니/, v => (v[1] - v[0]) * v[0]], ['교실로 들어갔어요', v => v[0] * v[1] - v[2]],
    ['곱했더니 세 자리 수가', v => cnt(1, 999, x => v[0] * x > 99 && v[0] * x < 1000)],
    ['어떤 자연수를 곱했더니', v => cnt(1, 999, x => v[0] * x > v[1] && v[0] * x < v[2])],
    ['지우개', (v, t) => (/거스름돈/.test(t) ? v[4] - v[0] * v[1] - v[2] * v[3] : undefined)],
    [/\(두 자리 수\) × \(한 자리 수\)를/, (v, t) => { const a = perms(v.slice(0, 3)).filter(x => x[0]).map(x => (x[0] * 10 + x[1]) * x[2]); return /때의 차/.test(t) ? Math.max(...a) - Math.min(...a) : /가장 큰/.test(t) ? Math.max(...a) : Math.min(...a); }],
    [/0부터 9까지의 숫자 중에서 □에.*\/ ([^/]+) ([<>]) ([^/]+)$/, (v, t, p, m) => { const f = (e, x) => calc(e.replace(/□/g, x)), ok = range(0, 9, x => (m[2] === '>' ? f(m[1], x) > f(m[3], x) : f(m[1], x) < f(m[3], x))); return /몇 개/.test(t) ? ok.length : sum(ok); }],
    ['간격으로 나무를', v => (v[1] / 2 - 1) * v[0]],
  ],
  'g3-lentime': [
    ['막대의 길이는 몇 mm', (v, t, p) => Math.round(ruler(p) * 10)],
    [/^\d+ km \d+ m는 몇 m/, v => v[0] * 1000 + v[1]], [/^\d+ m는 몇 km/, v => two(v[0])], [/^\d+분 \d+초는 몇 초/, v => v[0] * 60 + v[1]],
    [/^(\d+)시 (\d+)분 (\d+)초에서 /, (v) => { const x = sec(v[0], v[1], v[2]) + sec(0, v[3], v[4]); return [...clock(Math.floor(x / 60)), x % 60]; }],
    [/^\d+시 \d+분에서 \d+시간 \d+분이 지나면/, v => clock(v[0] * 60 + v[1] + v[2] * 60 + v[3])], [/^\d+시 \d+분에서 \d+분이 지나면/, v => clock(v[0] * 60 + v[1] + v[2])],
    [/^\d+분 \d+초 (\+|−) \d+분 \d+초 = □/, (v, t, p, m) => two(v[0] * 60 + v[1] + (m[1] === '+' ? 1 : -1) * (v[2] * 60 + v[3]), 60)],
    [/달리기 기록/, (v, t) => two(Math.abs(v[0] * 60 + v[1] + (/더하면/.test(t) ? 1 : -1) * (v[2] * 60 + v[3])), 60)],
    ['영화가 오후', v => two(v[2] * 60 + v[3] - v[0] * 60 - v[1], 60)],
    [/^집에서 (학교|시장)까지/, (v, t) => two(sum(KM(t)))],
    [/가장 (먼|가까운) 거리/, (v, t, p, m) => { const f = x => KM(x)[0], a = p.choices.map(x => f(read(x))), b = m[1] === '먼' ? Math.max(...a) : Math.min(...a); return x => f(x) === b; }],
    ['공원에서 집까지는', (v, t) => sum(KM(t))],
    ['호수 한 바퀴를', v => v[0] * v[1] + v[2] * (v[1] - 1)],

    ['호수 둘레를 걸어요', (v, t) => { const all = KM(t)[0], [a, b] = [...t.matchAll(/1분에 (\d+)m|(\d+)m를 걷/g)].map(m => +(m[1] || m[2])); let n = 0, s = 0; while (s < all) { s += a + b; n++; } return s === all ? n : NaN; }],
    ['해가 오전', (v, t) => { const [a, b] = times(t); return Math.abs(1440 - 2 * (b - a)); }],
    ['빨간 초는', (v, t) => { const [a, , b] = CM(t), r = [...t.matchAll(/1분에 (\d+)mm/g)].map(m => +m[1]); return find(1, 300, n => a - r[0] * n === b - r[1] * n && a - r[0] * n > 0); }],
    ['인 기차가', v => { let x = 0, s = 0; while (x < v[2 + 1] + v[0]) { x += v[2]; s++; } return s; }],
  ],
  'g3-frac': [
    ['색칠한 부분은 전체의 얼마', (v, t, p) => { const [a, b] = painted(p); return a / b; }], ['색칠하지 않은 부분은', (v, t, p) => { const [a, b] = painted(p); return (b - a) / b; }],
    ['색칠한 부분을 소수로', (v, t, p) => { const [a, b] = painted(p); return a / b; }],
    [/^[\d.]+[은는] 0\.1이 몇 개/, v => Math.round(v[0] / v[1])], [/^\d+ cm \d+ mm는 몇 cm/, v => v[0] + v[1] / 10],
    [/조각으로 나누었어요\. 형이 \d+조각/, v => (v[0] - sum(v.slice(1))) / v[0]], ['인 수와', v => v[0] * v[1] + v[2]],
    ['피자 한 판을', v => Math.round((1 - v[1] - v[2]) * v[0])], [/^어떤 수의 \{/, v => find(1, 500, x => near(x * v[0], v[1]))],
    [/\{1\/(\d+)\} < \{1\/□\} < \{1\/(\d+)\}/, (v, t, p, m) => { const a = range(1, 99, x => 1 / m[1] < 1 / x && 1 / x < 1 / m[2]); return /짝수/.test(t) ? a.filter(x => x % 2 === 0).length : /홀수/.test(t) ? a.filter(x => x % 2).length : /더하면/.test(t) ? sum(a) : a.length; }],
    ['모양의 소수를 만들어요', (v, t) => new Set(picks(v.slice(0, 4), 2).map(x => x[0] + x[1] / 10).filter(x => (/보다 작은/.test(t) ? x < v[v.length - 1] - 1e-9 : x > v[v.length - 1] + 1e-9))).size],
    ['초콜릿을 모두 똑같은', v => find(1, 300, x => near(x - x * v[0], v[1]))],
  ],
  'g3-mul2': [
    [/봉지에 들어 있는 \S+ 모두 몇 개/, v => v[0] * v[1]], ['의자를 한 줄에', v => v[0] * v[1] - v[2] * v[3]], ['그중 ', v => v[0] * v[1] - v[2]], ['거스름돈은', v => v[2] - v[0] * v[1]],
    ['더했더니', v => (v[2] - v[1]) * v[0]],
    [/\(두 자리 수\) × \(두 자리 수\)를.*가장 (큰|작은) 곱/, (v, t, p, m) => { const a = perms(v.slice(0, 4)).filter(x => x[0] && x[2]).map(x => (x[0] * 10 + x[1]) * (x[2] * 10 + x[3])); return m[1] === '큰' ? Math.max(...a) : Math.min(...a); }],
    ['연속하는 두 자연수의 곱', v => only(range(1, 99).filter(x => x * (x + 1) === v[0]).map(x => 2 * x + 1))],
    ['숫자를 바꾼 수에', v => find(10, 99, n => ((n % 10) * 10 + Math.floor(n / 10)) * v[0] === v[v.length - 1]) * v[0]],
    ['쪽 번호는', v => range(v[0], v[1]).join('').length],
  ],
  'g3-divrem': [
    [/^\d+ ÷ \d+의 몫과 나머지/, v => [Math.floor(v[0] / v[1]), v[0] % v[1]]], [/똑같이 나누어 주려고/, v => find(0, 99, x => x * v[1] === v[0])], [/봉지에 \d+개씩 담으려고/, v => [Math.floor(v[0] / v[1]), v[0] % v[1]]], ['담으면 모두 몇 봉지', v => find(0, 99, x => x * v[1] === v[0])],
    ['보트를 타려고', v => { let n = 0, x = v[0]; while (x > 0) { x -= v[1]; n++; } return n; }],
    [/나누었더니 몫이 \d+, 나머지가/, v => find(0, 2000, x => Math.floor(x / v[0]) === v[1] && x % v[0] === v[2])],
    ['꽃다발로', v => find(0, v[1] - 1, x => (v[0] + x) % v[1] === 0)], [/나머지가 \d인 두 자리 수 중에서 가장 (큰|작은)/, (v, t, p, m) => { const a = range(10, 99, x => x % v[0] === v[1]); return m[1] === '큰' ? a[a.length - 1] : a[0]; }],
    ['나머지 중 가장 큰 수는', v => Math.max(...range(0, 999).map(x => x % v[0]))], ['나머지 중 가장 큰', v => find(0, 2000, x => Math.floor(x / v[0]) === v[1] && x % v[0] === v[0] - 1)],
    [/^\d+보다 크고 \d+보다 작은 수 중에서/, v => cnt(v[0] + 1, v[1] - 1, x => x % v[2] === v[3])],
    [/중에서 \d+보다 큰 가장 작은 수/, v => range(v[4] + 1, 999, x => x % v[0] === v[1] && x % v[2] === v[3])[0]],
    ['모자라요', (v, t) => { const n = find(1, 99, k => k * v[0] + v[1] === k * v[2] - v[3]); return /학생은 몇/.test(t) ? n : n * v[0] + v[1]; }],
    ['두 자리 수 중에서', v => { const a = range(10, 99, x => x % v[0] === v[1] && x % v[2] === 0); return a[0] + a[a.length - 1]; }],
    [/^오늘은 (.)요일이에요/, (v, t, p, m) => DAY[(DAY.indexOf(m[1]) + v[0]) % 7] + '요일'],
  ],
  'g3-circle': [
    ['한 지름 위에 겹치지 않고', v => v[0] * v[1]],
    ['나머지 한 원의 반지름', v => find(1, 99, x => (v[2] + v[3]) + (v[3] + x) + (x + v[2]) === v[1])],
    ['가운데 원의 지름은 큰 원의 반지름', v => v[0] * 2 * 2 * 2], ['작은 원의 지름이 큰 원의 반지름', (v, t) => (/큰 원의 지름은 몇/.test(t) ? v[0] * 4 : v[0] / 4)],
    ['큰 원의 지름 위에', v => find(1, 99, d => (d * v[0]) / 2 + d / 2 === v[1])], ['큰 원 안에', v => v[0] * 2 * v[1]],
    [/^(이 )?원의 지름은 몇 cm|이 원의 지름은/, (v, t, p) => 2 * (p.pic ? parseFloat(texts(p.pic)[0].t) : v[0])], ['원의 반지름은 몇 cm', (v, t, p) => parseFloat(texts(p.pic)[0].t) / 2],
    ['가장 긴 선분은', v => 2 * v[0]], ['컴퍼스를 몇 cm만큼', v => v[0] / 2], ['둥근 접시', v => v[0] / 2],
    ['이어 붙이고 직사각형으로', v => v[0] * 2 * v[1]],
    [/가장 (작은|큰) 원을 골라/, (v, t, p, m) => { const f = x => vals(x)[0] * (x.startsWith('반지름') ? 2 : 1), a = p.choices.map(x => f(read(x))), b = m[1] === '큰' ? Math.max(...a) : Math.min(...a); return x => f(x) === b; }],
    [/서로의 중심을 지나요/, v => { const c = range(0, v[1] - 1).map(k => k * v[0]); return Math.max(...c) + v[0] - (Math.min(...c) - v[0]); }],
    [/가로로 \d+개, 세로로 \d+개/, v => 2 * (v[0] * 2 * v[1] + v[0] * 2 * v[2])],
    ['맞닿게 한 줄로 그렸어요. 양 끝', v => v[0] * 2 * v[1]],

    ['원을 가장 많이', v => cnt(1, 99, k => k * 2 * v[2] <= v[0]) * cnt(1, 99, k => k * 2 * v[2] <= v[1])],
  ],
  'g3-frac2': [
    [/^어떤 수의 \{1.*어떤 수의/, v => find(1, 500, x => near(x * v[0], v[1])) * v[2]], [/^\d+의 \S+[은는] 얼마/, v => v[0] * v[1]], ['를 더하면 얼마', v => v[0] * v[1] + v[2] * v[3]], [/로 나타내 보세요/, v => v[0]],
    [/^분모가 (\d+)인 진분수 중에서 \{(\d+)\/\d+\}보다 (큰|작은)/, (v, t, p, m) => cnt(1, m[1] - 1, n => (m[3] === '큰' ? n > +m[2] : n < +m[2]))],
    [/^구슬 \d+개 중 /, v => v[0] * (1 - v[1]) * (1 - v[2])], [/^분모와 분자의 합이 \d+인 진분수/, v => cnt(1, v[0], a => a < v[0] - a)],
    [/^분모가 \d+인 (가분수|분수) 중에서 \S+보다 크고 \S+보다 작은 (가분수|분수)는/, v => cnt(1, 500, n => n / v[0] > v[1] + 1e-9 && n / v[0] < v[2] - 1e-9)],
    [/^분모가 \d+인 분수 중에서 .*분자를 \d+로/, v => cnt(1, 500, n => n / v[0] > v[1] + 1e-9 && n / v[0] < v[2] - 1e-9 && n % v[3] === 0)],
    ['색종이 전체의', v => find(1, 999, x => near((x - x * v[0]) * (1 - v[1]), v[2]))],
    ['분모와 분자의 합은', (v, t) => { const n = find(1, v[0], a => v[0] - a - a === v[1]); return /분모는 얼마/.test(t) ? v[0] - n : n; }],
  ],
  'g3-volwt': [
    ['물의 양은 몇 mL', (v, t, p) => { const w = shapes(p.pic, 'rect')[0], n = texts(p.pic).map(x => [x.y, +x.t.replace(/,/g, '')]).filter(x => Number.isFinite(x[1])); return n.find(x => Math.abs(x[0] - w.y) < 1)[1]; }],
    ['저울이 가리키는', (v, t, p) => { const l = shapes(p.pic, 'line').find(x => x['stroke-width'] === '4'), a = (Math.atan2(l.x2 - l.x1, l.y1 - l.y2) * 180 / Math.PI + 360) % 360, n = texts(p.pic).map(x => +x.t.replace(/,/g, '')).filter(Number.isFinite); return Math.round((a / 360) * n.length * (n[1] - n[0]) / 20) * 20; }],
    [/^\d+ (L|kg) \d+ (mL|g)[은는] 몇/, v => v[0] * 1000 + v[1]], [/^\d+ (mL|g)[은는] 몇 (L|kg) 몇/, v => two(v[0])],
    ['주스가', (v, t) => two(sum(L(t)))], ['더 부었어요. 지금 물은', (v, t) => { const a = L(t); return a[0] - a[1] + a[2]; }], ['더 부었어요. 물은 모두', (v, t) => two(sum(L(t)))],
    [/^\d+ kg \d+ g (\+|−) \d+ kg \d+ g = □/, (v, t, p, m) => { const a = KG(t); return two(m[1] === '+' ? a[0] + a[1] : a[0] - a[1]); }],
    ['빈 가방의 무게는', (v, t) => { const g = KG(t); return g[1] - g[0]; }], ['덜어 냈어요', (v, t) => { const a = L(t); return a[0] - a[1] * v[3 - (t.match(/^물이 \d+L \d+mL/) ? 0 : 1)]; }],
    ['빈 상자의 무게', (v, t) => { const g = KG(t), n = t.match(/책 (\d+)권/)[1], k = t.match(/책을 (\d+)권/)[1]; return g[0] - ((g[0] - g[1]) / k) * n; }],
    ['물이 새요', (v, t) => { const a = L(t); return find(1, 999, n => n * (a[1] - a[2]) === a[0]); }],
    ['배 1개의 무게는 몇', (v, t) => { const n = +t.match(/사과 (\d+)개와 배 1개의 무게는 모두 \d+g이에요/)[1]; const g = [...t.matchAll(/(\d+)g/g)].map(m => +m[1]); return only(range(1, g[0] - 1).filter(x => n * x + g[0] - x === g[1]).map(x => g[0] - x)); }],
    ['양팔저울', v => weigh(v.slice(0, 3))],
    ['빈 물통의 무게는', (v, t) => { const g = KG(t); return g[0] - 2 * (g[0] - g[1]); }],
  ],
  'g3-data': [
    [/^(.) 마을에서 딴 사과는 몇 상자/, (v, t, p, m) => town(p, m[1])], ['네 마을에서 딴 사과는 모두 몇', (v, t, p) => sum(Object.values(pgraph(p)))],
    [/사과를 가장 (많이|적게) 딴 마을은/, (v, t, p, m) => { const g = pgraph(p), b = Math[m[1] === '많이' ? 'max' : 'min'](...Object.values(g)); return x => g[x] === b; }],
    [/^(.) 마을은 (.) 마을보다 사과를/, (v, t, p, m) => town(p, m[1]) - town(p, m[2])],
    ['그림그래프로 나타내려면', v => [Math.floor(v[0] / v[1]), (v[0] % v[1]) / v[2]]],
    ['마을의 차이는', (v, t, p) => { const a = Object.values(pgraph(p)); return Math.max(...a) - Math.min(...a); }],
    ['그림이 지워졌어요', (v, t, p) => v[0] - sum(Object.values(pgraph(p)).filter(Number.isFinite))],
    [/^큰 그림은 100명.*\. (.) 동네/, (v, t, p, m) => { const c = [...p.pic.matchAll(new RegExp(`<tr><th>${m[1]}[^<]*</th><td>(.*?)</td>`, 'g'))][0][1]; return sum([...c.matchAll(/pg-(big|small)">([^<]*)</g)].map(x => [...x[2]].length * (x[1] === 'big' ? v[0] : v[1]))); }],
    [/^(.) 마을에서 딴 사과를 한 상자에/, (v, t, p, m) => town(p, m[1]) * v[0]],
    ['마을 가는 큰 그림', (v, t) => sum([...t.matchAll(/큰 그림 (\d+)개와 작은 그림 (\d+)개/g)].map(m => m[1] * v[0] + m[2] * v[1]))],
    ['과수원 네 곳', (v, t) => find(0, v[0], x => v[1] + v[2] + x + x + (/적어요/.test(t) ? -v[3] : v[3]) === v[0])],
    ['세 반이 모은', v => find(0, v[6], x => x + (x + v[2]) + (x + v[2] + v[5]) === v[6])],
    ['축구와 야구 중에서', v => v[0] - v[1] - (v[1] - v[3])],
    ['가 마을의 나무 수는', v => find(1, 300, x => v[0] * x + x + (x + v[1]) + (x + v[1] - v[2]) === v[3])],
    ['엽서를', v => find(0, 999, x => (v[2] + v[3] + x) * v[0] === v[5])],
  ],
};
module.exports = { units, painted, angles, lens, two };
