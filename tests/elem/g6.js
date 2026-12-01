const { calc, near, vals, range, only, find, cnt, sum, gcd, lcm, KG, sides, texts, shapes, points, table, read } = require('./tool');
const { hue, times } = require('./g2');
const { num } = require('./g5');
const radius = p => num(p)[0] / (texts(p.pic).some(a => /지름/.test(a.t) && !/반지름/.test(a.t)) ? 2 : 1);
const fx = x => Math.round(x * 1e6) / 1e6;
const pi = t => +t.match(/원주율:? ?(\d+(?:\.\d+)?)/)[1];
// 글에 나온 길이(cm나 m)만 차례로
const cm = t => [...t.matchAll(/([\d.]+) ?(?:cm|m)(?![²³a-z])/g)].map(m => +m[1]);
// 꼭짓점과 모서리를 이름으로 세기: 밑면이 n각형인 각기둥과 각뿔
const solid = (n, pyramid) => (pyramid ? { 면: n + 1, 모서리: n + n, 꼭짓점: n + 1 } : { 면: n + 2, 모서리: n * 3, 꼭짓점: n * 2 });
const solidOf = t => { const m = t.match(/(십이|십일|[삼사오육칠팔구십])각(기둥|뿔)/); return solid(KG[m[1] + '각'], m[2] === '뿔'); };
// 띠그래프와 원그래프의 글자: 이름 아래에 적힌 백분율을 짝짓는다
const share = p => {
  const T = texts(p.pic), pc = T.filter(a => /%|\?/.test(a.t)), nm = T.filter(a => /^[가-힣]+$/.test(a.t));
  return Object.fromEntries(nm.map(a => { const q = pc.filter(b => Math.abs(b.x - a.x) < 1 && b.y > a.y).sort((b, c) => b.y - c.y)[0]; return [a.t, q ? parseInt(q.t, 10) : NaN]; }));
};
// 그려진 띠의 길이가 적힌 백분율과 맞는지 본다
const bandOK = (p, g) => { const r = shapes(p.pic, 'rect').filter(x => +x.height === 60), all = sum(r.map(x => x.width)); Object.values(g).forEach((x, i) => { if (r[i] && Math.abs((r[i].width / all) * 100 - x) > 0.6) throw new Error('띠의 길이가 달라요'); }); return g; };
// 위에서 본 모양에 쓴 수를 칸의 좌표와 함께 읽는다
const tops = p => texts(p.pic).filter(a => /^\d+$/.test(a.t)).map(a => ({ x: a.x, y: a.y, n: +a.t }));
const view = (c, k) => { const g = {}; c.forEach(q => { const key = Math.round(q[k]); g[key] = Math.max(g[key] || 0, q.n); }); return Object.keys(g).map(Number).sort((a, b) => a - b).map(w => g[w]); };
const colH = pic => { const r = shapes(pic, 'rect'), g = {}; r.forEach(q => { g[q.x] = (g[q.x] || 0) + 1; }); return Object.keys(g).map(Number).sort((a, b) => a - b).map(w => g[w]); };
// 작은 정육면체를 하나씩 보면서 색칠된 면의 수를 센다
const painted = (a, b, c) => { const o = [0, 0, 0, 0]; for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) { const k = (x === 0) + (x === a - 1) + (y === 0) + (y === b - 1) + (z === 0) + (z === c - 1); if (k <= 3) o[k]++; } return o; };
const BOX = t => { const m = t.match(/가로(?:가)? ([\d.]+) ?cm, 세로(?:가)? ([\d.]+) ?cm(?:, 높이(?:가)? ([\d.]+) ?cm)?/); return m.slice(1).map(Number); };
const ratio = t => [...t.matchAll(/(\d+) : (\d+)/g)].map(m => [+m[1], +m[2]]);

const units = {
  'g6-fracdiv1': [
    [/^\d+ ÷ \d+의 몫을 분수로/, v => v[0] / v[1]], ['다시 컵', v => v[0] / v[1] / v[2]], ['직사각형의 가로가', v => v[0] / v[1]], ['칠하는 데 쓴', v => v[0] / v[1]],
    [/^어떤 (?:분수|수)에 \d+[을를] 곱했더니/, v => v[1] / v[0] / v[2]], [/나누어야 할 것을 잘못하여 \d+[을를] 곱했더니/, v => v[2] / v[1] / v[0]],
    ['그중 ', v => v[1] - (v[1] / v[0]) * v[2]], ['하는 데', v => fx((v[1] / v[0]) * (1 - v[0]))], ['똑같이 4칸으로', v => v[0] + ((v[1] - v[0]) / v[2]) * v[4]], [/사이를 똑같이 \d+칸으로 나누었어요/, v => v[0] + ((v[1] - v[0]) / v[2]) * v[4]],
    [/^둘레가 .*정(\S+형)과 한 변의 길이가 같은 정(\S+형)이/, (v, t, p, m) => (v[0] / sides(m[1])) * sides(m[2])],
  ],
  'g6-prism': [
    [/^\S+각(기둥|뿔)의 면, 모서리, 꼭짓점의 수를/, (v, t) => sum(Object.values(solidOf(t)))],
    [/^\S+각(기둥|뿔)의 (면|모서리|꼭짓점)/, (v, t, p, m) => { const w = t.match(/의 (면|모서리|꼭짓점)(의 수)?[은는이가]/); return w ? solidOf(t)[w[1]] : undefined; }],
    ['입체도형의 이름은?', (v, t, p) => {
      if (!p.pic) { const n = KG[t.match(/밑면의 모양이 (\S+각)형/)[1]], pyr = /삼각형이며 밑면이 1개/.test(t); return x => x.endsWith(pyr ? '뿔' : '기둥') && sides(x) === n; }
      // 각기둥은 윗면(다각형) 아래에 밑면의 변과 옆모서리를, 각뿔은 밑면의 변과 옆모서리를 선으로 그린다
      const top = shapes(p.pic, 'polygon').length > 0, n = shapes(p.pic, 'line').length / 2; return x => sides(x) === n && x.endsWith(top ? '기둥' : '뿔'); }],
    [/^(면|모서리|꼭짓점)(?:의 수)?[이가] (\d+)개인 각(기둥|뿔)의 이름/, (v, t, p, m) => x => x.endsWith(m[3]) && solid(sides(x), m[3] === '뿔')[m[1]] === +m[2]],
    [/^(면|모서리|꼭짓점)(?:의 수)?[이가] (\d+)개인 각(기둥|뿔)이 있어요\. (.+)$/, (v, t, p, m) => { const n = find(3, 99, k => solid(k, m[3] === '뿔')[m[1]] === +m[2]), q = m[4], o = /밑면의 모양이 같은 각(기둥|뿔)/.exec(q), s = solid(n, o ? o[1] === '뿔' : m[3] === '뿔'); return sum([...q.matchAll(/(면|모서리|꼭짓점)(?:의 수)?[은는의이와과 ]/g)].filter(a => a.index > (o ? o.index + 12 : 0)).map(a => s[a[1]])); }],
    [/^어떤 각(기둥|뿔)의 (면|모서리|꼭짓점) 수는 (\d+)개예요.*밑면의 모양이 같은 각(기둥|뿔)의 (면|모서리|꼭짓점)/, (v, t, p, m) => solid(find(3, 99, k => solid(k, m[1] === '뿔')[m[2]] === +m[3]), m[4] === '뿔')[m[5]]],
    [/^밑면이 한 변 \d+ cm인 정(\S+)형이고 높이가/, (v, t, p, m) => { const n = sides(m[1]); return 2 * n * v[0] + n * v[1]; }], [/밑면이 한 변 \d+cm인 정\d+각형이고/, v => 2 * v[1] * v[0] + v[1] * v[2]],
    ['두 입체도형의 모서리의 수를 더하면', (v, t) => { const n = find(3, 99, k => 3 * k + 2 * k === v[0]); return /꼭짓점의 수를 더하면 몇/.test(t) ? 2 * n + n + 1 : n + 2 + n + 1; }],
    ['모두 더하면', (v) => { const n = find(3, 99, k => sum(Object.values(solid(k))) === v[0]); return 2 * n; }],
    ['밑면과 평행한 평면으로', v => { const n = find(3, 99, k => k + 2 === v[0]); return 3 * n + 2 * n; }],
  ],
  'g6-decdiv1': [
    ['똑같이 나누어 담으면', v => v[0] / v[1]], ['등분했어요', v => v[0] / v[1] / v[2]], [/^둘레가 \S+ cm인 정(\S+)의 한 변/, (v, t) => v[0] / sides(t)], ['평균은', v => sum(v.slice(1)) / v[0]],
    ['빵에 쓴 밀가루', v => v[0] / v[1] - v[2]], ['가장 짧은 도막', v => v[0] / v[1] / v[2]], ['나누어야 할 것을 잘못하여', v => v[2] / v[1] / v[0]],
    ['간격 하나를', v => (v[0] - v[1] * v[2]) / (v[2] + 1)], ['갈 수 있는 거리의 차', v => Math.abs((v[1] / v[0] - v[3] / v[2]) * v[4])],
    ['초가 일정한 빠르기로', v => v[2] / ((v[0] - v[2]) / v[1])],
  ],
  'g6-ratio': [
    [/비율을 분수로 나타내/, (v, t, p) => { const c = shapes(p.pic, 'circle').map(x => hue(x.fill)), r = c.filter(x => x === '빨간').length; return /전체/.test(t) ? r / c.length : r / (c.length - r); }],
    ['빨간 구슬은 전체의 몇 %', v => (v[1] / v[0]) * 100], [/^비율 \S+[을를] 백분율로/, v => v[0] * 100], ['할인된 가격', v => v[0] * (1 - v[1] / 100)], ['소금물에 대한 소금의', v => (v[0] / (v[0] + v[1])) * 100],
    ['원래 가격은', v => v[1] / (1 - v[0] / 100)], ['타율을', v => (v[1] / v[0]) * 100], ['비율이 더 높은 반', v => (v[1] / v[0] > v[3] / v[2] ? '가 반' : '나 반')],
    ['처음 값과의 차', (v, t) => { let x = v[0]; for (const m of t.matchAll(/(\d+)% (올|내)/g)) x *= 1 + (m[2] === '올' ? 1 : -1) * m[1] / 100; return Math.abs(x - v[0]); }],
    ['이익은 얼마', v => v[0] * (1 + v[1] / 100) * (1 - v[2] / 100) - v[0]], ['섞은 소금물', v => ((v[0] * v[1] + v[2] * v[3]) / (v[1] + v[3]))],
    ['에 물 ', v => (v[0] / (v[0] + v[1] + v[2])) * 100], ['축척이', v => ((v[1] * v[2]) / 100 / 1000 / v[3]) * 60],
  ],
  'g6-graphs': [
    [/^띠그래프에서 (\S+?)[이가] 차지하는/, (v, t, p, m) => bandOK(p, share(p))[m[1]]], ['원그래프에서 ?에', (v, t, p) => 100 - sum(Object.values(share(p)).filter(Number.isFinite))],
    [/^(\S+?)의 비율은 (\S+?)의 비율의 몇 배/, (v, t, p, m) => { const s = share(p); return s[m[1]] / s[m[2]]; }], [/^학생 (\d+)명을 조사한 띠그래프예요\. (\S+?)[을를]/, (v, t, p, m) => (v[0] * bandOK(p, share(p))[m[2]]) / 100],
    [/^좋아하는 활동을 조사한 표예요\. (\S+?)[은는]/, (v, t, p, m) => { const r = table(p.pic), i = r[0].indexOf(m[1]), all = +r[1][r[1].length - 1]; if (sum(r[1].slice(1, -1)) !== all) throw new Error('합계'); return (r[1][i] / all) * 100; }],
    ['조사한 학생은 모두 몇 명', v => v[1] / (v[0] / 100)], ['좋아하는 학생은 모두 몇 명', v => (v[0] * (v[1] + v[2])) / 100], ['인 띠그래프에서', v => (v[0] * v[1]) / 100],
    ['중심각이', v => (v[1] * v[0]) / 360], ['나머지는 수영이에요', v => (v[0] * (100 - v[1] - v[2] - v[3] - v[3])) / 100], ['도형을 가장 좋아하는 학생이', v => v[2] / (v[0] / 100) / (v[1] / 100)],
    ['봄, 여름, 가을을', v => Math.abs((v[2] - (v[0] - v[1] - v[2])) * (v[3] / v[1]))], ['가 학교 학생', v => ((v[0] * v[1] + v[2] * v[3]) / (v[0] + v[2]))], ['동화책 수의 차', v => Math.abs(v[0] * v[2] - v[1] * v[3]) / 100],
  ],
  'g6-volume': [
    // 보이는 쌓기나무를 윗면의 수와 앞면의 수로 세어 전체 부피를 구한다
    ['쌓기나무 한 개의 부피가', (v, t, p) => { const q = shapes(p.pic, 'polygon').length / 3; return q; }], [/^직육면체의 부피를/, (v, t, p) => num(p).slice(0, 3).reduce((a, b) => a * b)], [/^직육면체의 겉넓이를/, (v, t, p) => { const [a, b, c] = num(p); return 2 * (a * b + b * c + c * a); }],
    [/인 정육면체의 부피는/, v => v[0] ** 3], [/인 정육면체의 겉넓이는/, (v, t) => (/부피가/.test(t) ? 6 * find(1, 99, a => a ** 3 === v[0]) ** 2 : 6 * v[0] ** 2)], [/^[\d.]+ (m³|cm³)[은는] 몇 (m³|cm³)/, (v, t, p, m) => (m[1] === 'm³' ? v[0] * 1e6 : v[0] / 1e6)],
    ['직육면체의 높이는', v => v[0] / v[1] / v[2]], ['라면 높이는', (v, t) => (/정육면체와 부피가 같은/.test(t) ? v[0] ** 3 / v[1] / v[2] : v[0] / v[1] / v[2])], ['잘라 냈어요. 남은 부분의 부피', v => v[0] * v[1] * v[2] - v[3] * v[4] * v[5]],
    ['빈틈없이 채우려고', v => v[0] * v[1] * v[2]], ['겉넓이가', v => v[1] * v[2] * find(1, 99, h => 2 * (v[1] * v[2] + v[1] * h + v[2] * h) === v[0])], ['돌을 완전히', v => v[0] * v[1] * (v[3] - v[2])],
    ['구멍을 곧게', v => 6 * v[0] ** 2 - 2 * v[1] ** 2 + 4 * v[1] * v[0]], ['뚜껑이 없는 상자', v => (v[0] - 2 * v[2]) * (v[1] - 2 * v[2]) * v[2]], ['모두 옮겨 담으면', v => (v[0] * v[1] * v[2]) / (v[3] * v[4])],
  ],
  'g6-fracdiv2': [
    ['담으면 몇 컵', v => v[0] / v[1]], ['직사각형의 세로가', v => v[0] / v[1]], [/의 몇 배일까요/, v => v[0] / v[1]], [/^어떤 분수에 .*곱했더니.*나누면/, v => v[1] / v[0] / v[2]],
    ['가득 찬 컵은', v => Math.floor(v[0] / v[1] + 1e-9)], [/^어떤 수의 \S+ \S+\. 어떤 수의/, v => (v[1] / v[0]) * v[2]], ['나머지를 채우는 데', v => (v[1] / v[0]) * (1 - v[0])],
    [/나누어야 할 것을 잘못하여/, v => v[2] / v[1] / v[0]], ['정사각형의 둘레는', v => 4 * ((v[0] * 2) / v[1])],
  ],
  'g6-decdiv2': [
    ['반올림하여 소수 첫째', (v, t) => { const a = /휘발유/.test(t) ? v[1] / v[0] : v[0] / v[1]; return Math.round(a * 10 + 1e-9) / 10; }],
    [/몇 (도막|봉지)가?이? 되고/, v => { let n = 0, x = Math.round(v[0] * 100); while (x >= Math.round(v[1] * 100)) { x -= Math.round(v[1] * 100); n++; } return [n, x / 100]; }],
    ['컵이 적어도', v => { let n = 0; while (n * v[1] < v[0] - 1e-9) n++; return n; }], ['더한 수는', v => { const n = Math.floor(v[0] / v[1] + 1e-9); return n + v[0] - n * v[1]; }],
    ['같은 빠르기로', v => v[2] / (v[0] / v[1])], ['물이 새요', v => (v[5] - v[0]) / (v[2] - v[4])], ['필요한 휘발유의 값', v => (v[4] / (v[1] / v[0])) * v[3]],
    ['일정하게 되풀이돼요', v => { let r = v[0], d = 0; for (let k = 0; k < v[2]; k++) { r *= 10; d = Math.floor(r / v[1]); r %= v[1]; } return d; }],
  ],
  'g6-space': [
    [/^위에서 본 모양에 쌓인 개수를 썼어요\. 쌓기나무는 모두/, (v, t, p) => sum(tops(p).map(a => a.n))], ['이 모양과 똑같은 모양을', (v, t, p) => sum(tops(p).map(a => a.n)) * v[0]], [/^(\d)층에 쌓인|(\d)층에 있는 쌓기나무/, (v, t, p) => cnt(0, tops(p).length - 1, i => tops(p)[i].n >= v[0])],
    ['2층 이상에 있는', (v, t, p) => sum(tops(p).map(a => Math.max(0, a.n - 1)))], ['앞에서 보았을 때 보이는 정사각형', (v, t, p) => sum(view(tops(p), 'x'))],
    ['똑같은 모양으로 쌓는', (v, t, p) => { const s = p.pic.split('<svg').slice(1), q = shapes(s[0], 'polygon').filter(a => a.fill === '#ffe8cc').length, base = shapes(s[1] || '', 'rect').length; return base ? shapes(s[0], 'polygon').length / 3 : q; }],
    [/^쌓기나무를 (앞|오른쪽 옆)에서 본 모양/, (v, t, p, m) => { const c = tops(p), want = m[1] === '앞' ? view(c, 'x') : view(c, 'y').reverse(); return (x, i) => colH(p.choices[i]).join() === want.join(); }],
    ['더 쌓아서 한 모서리가', (v, t, p) => { const T = tops(p); return v[0] ** 3 - (T.length ? sum(T.map(a => a.n)) : shapes(p.pic, 'polygon').length / 3); }],
    ['두 면에만 물감이', v => painted(v[0], v[1], v[2])[2]], ['가장 높은 층에서', (v) => { const a = v.slice(2, 6), h = Math.max(...a); return sum(a) - a.filter(x => x === h).length; }],
    ['보이는 면의 수의 합', (v, t, p) => { const r = table(p.q + p.pic).map(x => x.map(Number)); return sum(r[0].map((_, i) => Math.max(...r.map(x => x[i])))) + sum(r.map(x => Math.max(...x))); }],
    ['가장 작은 정육면체를 만들려면', v => { const m = Math.max(v[0], v[1], v[2]); return m ** 3 - v[0] * v[1] * v[2] + v[3]; }],
    [/(한 면도 색칠되지 않은|한 면만 색칠된|두 면만 색칠된) 쌓기나무가 \d+개라면 (한 면도 색칠되지 않은|한 면만 색칠된|두 면만 색칠된)/, (v, t, p, m) => { const K = { 도: 0, 만: 1, 두: 2 }, k = w => (w.startsWith('두') ? 2 : K[w[3]]), n = find(3, 20, z => painted(z, z, z)[k(m[1])] === v[0]); return painted(n, n, n)[k(m[2])]; }],
  ],
  'g6-proportion': [
    [/\/ ([\d□]+) : ([\d□]+) = ([\d□]+) : ([\d□]+)$/, (v, t, p, m) => find(1, 2000, x => { const [a, b, c, d] = m.slice(1).map(y => (y === '□' ? x : +y)); return a * d === b * c; })],
    ['가장 간단한 자연수의 비', (v, t) => { const r = t.match(/^(.+?) : (.+?)[을를] 가장/).slice(1).map(x => vals(x)[0]), k = [1, 10, 100, ...range(2, 400)].find(z => r.every(x => near(x * z, Math.round(x * z)))), a = r.map(x => Math.round(x * k)), g = gcd(a[0], a[1]); return a.map(x => x / g); }],
    ['나누어 가지려고', (v, t) => { const [a, b] = ratio(t)[0]; return (v[0] * (/(^|\. )가[은는] 몇/.test(t) ? a : b)) / (a + b); }],
    [/^(쿠키|\S+)를? 만들 때/, (v, t) => { const [a, b] = ratio(t)[0]; return (v[2] / a) * b; }], ['두 사람의 구슬 수가 같아질까요', (v, t) => { const [a, b] = ratio(t)[0], u = v[0] / (a + b); return (a * u - b * u) / 2; }], [/나누었더니 (형|동생)이 \d+장/, (v, t, p, m) => { const [a, b] = ratio(t)[0]; return (v[2] / (m[1] === '형' ? a : b)) * (a + b); }],
    ['실제 거리는 몇 km', v => (v[1] * v[2]) / 100000], ['두 수의 차는', v => { const u = v[0] / (v[1] + v[2]); return Math.abs(v[1] - v[2]) * u; }], ['이 직사각형의 넓이는', v => { const u = v[2] / 2 / (v[0] + v[1]); return v[0] * u * v[1] * u; }],
    ['톱니바퀴', v => (v[2] * v[0]) / v[1]], ['세 사람이 색종이', (v, t) => { const [[a, b], [c, d]] = ratio(t), L = lcm(b, c), w = { 가: (a * L) / b, 나: L, 다: (d * L) / c }, u = v[0] / (w.가 + w.나 + w.다); return w[t.match(/(가|나|다)가 가진 색종이는 몇/)[1]] * u; }],
    ['두 도형 가와 나가', v => v[2] + (v[2] * v[0]) / v[1] - v[2] * v[0]], ['씩 늦어지는 시계', (v, t) => { const [a, b] = times(t), h = b - a + (/모레/.test(t) ? 2880 : /내일/.test(t) ? 1440 : 0); return 60 - (v[0] * h) / 1440; }],
  ],
  'g6-circle': [
    [/^원의 넓이를/, (v, t, p) => radius(p) ** 2 * pi(t)], [/^원의 둘레/, (v, t, p) => 2 * radius(p) * pi(t)], ['반원의 넓이를', (v, t, p) => (radius(p) ** 2 * pi(t)) / 2],
    [/^(지름|반지름)이 \d+ cm인 원의 (넓이|원주)/, (v, t, p, m) => { const r = m[1] === '지름' ? v[0] / 2 : v[0]; return m[2] === '넓이' ? r * r * pi(t) : 2 * r * pi(t); }], ['인 원의 지름은', (v, t) => v[0] / pi(t)],
    ['한 조각의 둘레', (v, t) => (2 * v[0] * pi(t)) / v[1] + 2 * v[0]], ['똑같이 ', (v, t) => (v[0] ** 2 * pi(t)) / v[1]], [/(잘라|오려) 냈어요\. 남은/, (v, t) => (v[0] ** 2 - v[1] ** 2) * pi(t)], ['반원의 둘레', (v, t) => v[0] * pi(t) + 2 * v[0]], [/원주가 .*원의 넓이/, (v, t) => (v[0] / pi(t) / 2) ** 2 * pi(t)],
    ['정사각형에서 원을 뺀', (v, t) => v[0] ** 2 - (v[0] / 2) ** 2 * pi(t)], ['끈으로 통의 둘레를', (v, t) => 2 * v[0] * pi(t) + 2 * (v[1] - 1) * 2 * v[0] + v[2]], ['달리기 경기장', (v, t) => { const n = +t.match(/(\d+)번 선을 따라 한 바퀴 돌면/)[1], d = +t.match(/반지름이 ([\d.]+)m씩/)[1]; return 2 * pi(t) * d * (n - 1); }],
    ['나뭇잎 모양', (v, t) => 2 * ((v[0] ** 2 * pi(t)) / 4) - v[0] ** 2],
  ],
  'g6-solids': [
    ['옆면의 가로는', (v, t) => 2 * v[0] * pi(t)], ['원기둥의 옆면의 넓이', (v, t) => 2 * v[0] * pi(t) * v[1]], [/밑면의 지름(?:이|은) (\d+) cm.*밑면의 반지름은/, v => v[0] / 2], [/밑면의 반지름이 (\d+) cm.*밑면의 지름은/, v => v[0] * 2],
    ['구의 지름은', v => v[0] * 2], ['구의 반지름은', v => v[0] / 2], ['직각삼각형을 높이를 축으로', v => v[0] * 2], [/직사각형을 (가로|세로)를 축으로/, (v, t, p, m) => { const [w, h] = v, r = m[1] === '세로' ? w : h; return /지름은/.test(t) && !/반지름은/.test(t) ? 2 * r : undefined; }],
    ['옆면(직사각형)의 둘레', (v, t) => 2 * (2 * v[0] * pi(t) + v[1])], ['옆면 넓이가', (v, t) => v[1] / (2 * v[0] * pi(t))], ['이 직사각형의 넓이는', v => v[0] * v[1]], ['잘린 면', (v, t) => v[0] ** 2 * pi(t)],
    ['전개도 전체의 넓이', (v, t) => 2 * v[0] ** 2 * pi(t) + 2 * v[0] * pi(t) * v[1]], ['반지름과 높이의 합', (v, t) => v[0] / pi(t) / 2 + v[1]], ['롤러', (v, t) => 2 * v[0] * pi(t) * v[1] * v[2]],
    ['전개도 넓이의 차', (v, t) => { const f = (r, h) => 2 * pi(t) * r * (r + h); return Math.abs(f(v[1], v[0]) - f(v[0], v[1])); }],
    ['바로 앞에서 본 모양의 둘레와', (v, t) => { const [a, b, c] = v, h = +t.match(/길이가 (\d+)cm인 변을 축으로/)[1], r = h === a ? b : a; return 2 * c + 2 * r + r * h; }],
  ],
};
module.exports = { units };
