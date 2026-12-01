const { calc, near, vals, range, only, find, cnt, sum, perms, picks, KG, sides, texts, shapes, points, table, read } = require('./tool');
const { cards } = require('./common');
const { step, nthOf } = require('./g2');
// 세로 눈금의 글자로 높이를 값으로 바꾼다 (막대그래프와 꺾은선그래프)
const scale = p => {
  const left = Math.min(...texts(p.pic).filter(a => /^\d+(\.\d+)?$/.test(a.t)).map(a => a.x)), n = texts(p.pic).filter(a => /^\d+(\.\d+)?$/.test(a.t) && Math.abs(a.x - left) < 8).map(a => [a.y, +a.t]);
  const a = n[0], b = n[n.length - 1];
  return y => Math.round((a[1] + ((y - a[0]) * (b[1] - a[1])) / (b[0] - a[0])) * 20) / 20;
};
const nameAt = (p, x) => texts(p.pic).filter(a => a.y > 256 && Math.abs(a.x - x) < 8).map(a => a.t)[0];
const bars = p => { const f = scale(p); return Object.fromEntries(shapes(p.pic, 'rect').filter(r => +r.height > 0 || +r.y < 260).map(r => [nameAt(p, +r.x + r.width / 2), f(+r.y)]).filter(x => x[0])); };
const dots = p => { const f = scale(p); return shapes(p.pic, 'circle').map(c => [nameAt(p, +c.cx), f(+c.cy)]); };
// 1초 때 360도를 도는 것처럼 두 바늘의 각을 잰다
const clockAngle = (h, m) => { const d = Math.abs((h % 12) * 30 + m / 2 - m * 6) % 360; return Math.min(d, 360 - d); };
// 그림에 적힌 각도의 합으로 모르는 각을 구하고, 그려진 모양의 각과도 비교한다
const missing = (p, all) => {
  const deg = texts(p.pic).filter(a => /^\d+°$/.test(a.t)).map(a => parseInt(a.t, 10)), x = all - sum(deg), g = shapes(p.pic, 'polygon');
  if (g.length === 1) { const q = points(g[0].points), real = q.map((c, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length], A = Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]); const d = Math.abs((A * 180) / Math.PI) % 360; return Math.min(d, 360 - d); }).sort((a, b) => a - b), want = [...deg, x].sort((a, b) => a - b); if (want.some((w, i) => Math.abs(w - real[i]) > 4)) throw new Error(`그림의 각이 달라요 ${real.map(Math.round)} / ${want}`); }
  return x;
};
// 모눈 도형을 칸의 좌표로 읽고 움직인다
const cells = pic => shapes(pic, 'rect').filter(r => r.fill && r.fill !== '#fff').map(r => [Math.round((r.x - 4) / r.width), Math.round((r.y - 4) / r.height)]);
// 놓인 자리와 상관없이 모양만 비교한다
const key = c => { const a = Math.min(...c.map(q => q[0])), b = Math.min(...c.map(q => q[1])); return c.map(q => `${q[0] - a},${q[1] - b}`).sort().join(' '); };
const turn = (c, n, how) => c.map(([x, y]) => (how === 90 ? [n - 1 - y, x] : how === 180 ? [n - 1 - x, n - 1 - y] : how === 270 ? [y, n - 1 - x] : how === 'lr' ? [n - 1 - x, y] : how === 'ud' ? [x, n - 1 - y] : [x, y]));
const moves = t => [...t.matchAll(/(시계 반대 방향|시계 방향)으로 (\d+)°|(오른쪽|왼쪽|위쪽|아래쪽)으로 (밀|뒤집)/g)].map(m => (m[1] ? (m[1].includes('반대') ? 360 - m[2] : +m[2]) : m[4] === '밀' ? 0 : /오른|왼/.test(m[3]) ? 'lr' : 'ud'));
const diag = n => range(1, n).reduce((s, a) => s + cnt(a + 1, n, b => b - a > 1 && b - a < n - 1), 0);
const inner = n => sum(range(1, n - 2).map(() => 180));
const poly = t => [...t.matchAll(/(십이각|십일각|[삼사오육칠팔구십]각)형/g)].map(m => KG[m[1]]);
const dec = a => Math.round(a * 1000) / 1000;

const units = {
  'g4-bignum': [
    ['1000만이', v => find(1, 99, x => x * 1e8 === v[1] * 1e7)],
    [/^숫자 카드 ([\d, ]+)[을를] 한 번씩 모두 써서 만들 수 있는 가장 (작은|큰)/, (v, t, p, m) => { const c = vals(m[1]).sort((a, b) => (m[2] === '큰' ? b - a : a - b)); if (!c[0]) { const i = c.findIndex(x => x); [c[0], c[i]] = [c[i], c[0]]; } return +c.join(''); }],
    ['백만 자리 아래가 모두 0', v => { let n = 0; for (let x = v[0] + 1e6; x < v[1]; x += 1e6) n++; return n; }],
    [/^숫자 카드 ([\d, ]+).*(큰|작은) 수부터 차례로 쓸 때 (\d+)번째/, (v, t, p, m) => { const a = cards(m[1]); if (m[2] === '작은') a.reverse(); return a[m[3] - 1]; }],
    ['지폐 100장을', v => (v[3] * 1e8) / (v[0] * 1e4) / v[1] * v[2]],
    [/^숫자 카드 ([\d, ]+).*\. (\d+)에 가장 가까운 수/, (v, t, p, m) => { const a = cards(m[1]), b = Math.min(...a.map(x => Math.abs(x - m[2]))); return only(a.filter(x => Math.abs(x - m[2]) === b)); }],
  ],
  'g4-angle': [
    ['각도기로 잰', (v, t, p) => { const l = shapes(p.pic, 'line').filter(x => x['stroke-width'] === '4').map(x => (Math.atan2(x.y1 - x.y2, x.x2 - x.x1) * 180) / Math.PI); return Math.round(Math.abs(l[0] - l[1]) / 5) * 5; }],
    ['삼각형에서 ?로', (v, t, p) => missing(p, 180)], ['사각형에서 ?로', (v, t, p) => missing(p, 360)], ['일직선 위에', (v, t, p) => missing(p, 180)],
    [/^시계가 (\d+)시(?: (\d+)분)?/, (v, t, p, m) => clockAngle(+m[1], +(m[2] || 0))],
    ['삼각형의 한 각이', (v, t) => { const b = /커요/.test(t) ? v[0] + v[1] : /작아요/.test(t) ? v[0] - v[1] : NaN; return 180 - v[0] - b; }],
    ['꼭짓점 밖의 각', v => 180 - (180 - v[0]) - v[1]],
    [/^\d+각형의 각 \d+개의 크기/, v => inner(v[0]) - sum(v.slice(2))],
    ['크고 작은 예각은', v => { const n = v[v.length - 1], u = v[0] / n; return range(1, n).reduce((s, a) => s + cnt(a, n, b => (b - a + 1) * u < 90), 0); }],
    ['크고 작은 둔각은', v => { const n = v[v.length - 1], u = v[0] / n; return range(1, n).reduce((s, a) => s + cnt(a, n, b => (b - a + 1) * u > 90 && (b - a + 1) * u < 180), 0); }],
    ['바로 앞의 각보다', (v, t) => { const a = find(1, 179, x => 4 * x + 6 * v[0] === 360), all = [0, 1, 2, 3].map(k => a + k * v[0]); if (all[3] >= 180) throw new Error('각이 너무 커요'); return /가장 큰 각/.test(t) ? all[3] : all[0]; }],
    ['종이 가장자리', v => Math.abs(180 - 2 * v[0])],
  ],
  'g4-muldiv': [
    [/^\d+ ÷ \d+의 몫과 나머지/, v => [Math.floor(v[0] / v[1]), v[0] % v[1]]], ['몇 장이 남을까요', v => [Math.floor(v[0] / v[1]), v[0] % v[1]]],
    ['거스름돈은', v => v[2] - v[0] * v[1]], ['며칠이 걸릴까요', v => { let n = 0, x = v[0]; while (x > 0) { x -= v[1]; n++; } return n; }],
    ['몫과 나머지의 합은', (v) => { const x = find(0, 9999, n => Math.floor(n / v[0]) === v[1] && n % v[0] === v[2]); return Math.floor(x / v[3]) + (x % v[3]); }],
    [/나누었더니 몫이 \d+, 나머지가/, v => find(0, 9999, x => Math.floor(x / v[0]) === v[1] && x % v[0] === v[2])],
    [/^\d+보다 크고 \d+ 이하인 수 중에서/, v => cnt(v[0] + 1, v[1], x => x % v[2] === 0)],
    [/\(세 자리 수\) × \(두 자리 수\)를.*가장 (큰|작은) 곱/, (v, t, p, m) => { const a = perms(v.slice(0, 5)).filter(x => x[0] && x[3]).map(x => (x[0] * 100 + x[1] * 10 + x[2]) * (x[3] * 10 + x[4])); return m[1] === '큰' ? Math.max(...a) : Math.min(...a); }],
    ['몫과 나머지가 같았어요', (v, t) => { const a = range(100, 999, x => Math.floor(x / v[0]) === x % v[0]); return /가장 큰 수/.test(t) ? a[a.length - 1] : /가장 작은/.test(t) ? a[0] : a.length; }],
    ['긴 의자 하나에', (v, t) => { const n = find(1, 300, k => k * v[0] + v[1] === (k - v[3]) * v[2]); return /의자는 모두 몇/.test(t) ? n : n * v[0] + v[1]; }],
  ],
  'g4-move': [
    [/모양을 골라 보세요/, (v, t, p) => { const want = key(moves(t).reduce((c, how) => turn(c, 4, how), cells(p.pic))); return (x, i) => key(cells(p.choices[i])) === want; }],
    ['★을', (v, t, p) => {
      const T = texts(p.pic), L = shapes(p.pic, 'line'), xs = L.filter(l => l.x1 === l.x2).map(l => +l.x1).sort((a, b) => a - b), g = xs[1] - xs[0], at = w => T.find(a => a.t === w), C = shapes(p.pic, 'circle');
      const spot = w => { const a = at(w); return C.map(c => [+c.cx, +c.cy]).sort((b, c) => Math.hypot(b[0] - a.x, b[1] - a.y) - Math.hypot(c[0] - a.x, c[1] - a.y))[0]; };
      const s = spot('★'), mv = Object.fromEntries([...t.matchAll(/(오른쪽|왼쪽|위쪽|아래쪽)으로 (\d+)칸/g)].map(m => [m[1], +m[2]])), to = [s[0] + ((mv.오른쪽 || 0) - (mv.왼쪽 || 0)) * g, s[1] + ((mv.아래쪽 || 0) - (mv.위쪽 || 0)) * g];
      if (/옮기려면/.test(t)) { const q = spot(t.match(/점 (.)/)[1]), d = t.match(/(오른쪽|왼쪽|위쪽|아래쪽)으로 몇 칸/)[1]; return Math.round((/오른|왼/.test(d) ? q[0] - s[0] : q[1] - s[1]) / g) * (/왼|위/.test(d) ? -1 : 1); }
      return x => { const q = spot(x.slice(-1)); return Math.hypot(q[0] - to[0], q[1] - to[1]) < g / 3; };
    }],
    [/(뒤집은|돌린) 모양은 (처음 도형을 한 번 )?어떻게/, (v, t) => { const A = [[0, 0], [0, 1], [0, 2], [1, 2]], run = s => key(moves(s).reduce((c, h) => turn(c, 3, h), A)), want = run(t); return x => run(x) === want; }],
    ['시계 반대 방향으로 몇 도', v => (360 - ((v[0] * (v[1] || 1)) % 360)) % 360],
    ['처음 자리에서', (v, t) => { const d = t.match(/처음 자리에서 (\S+)으로/)[1]; return sum([...t.matchAll(/(오른쪽|왼쪽|위쪽|아래쪽)으로 (\d+)칸/g)].map(m => (m[1] === d ? +m[2] : m[1] === { 오른쪽: '왼쪽', 왼쪽: '오른쪽', 위쪽: '아래쪽', 아래쪽: '위쪽' }[d] ? -m[2] : 0))); }],
    ['번 돌린 다음, 시계 반대', v => (((v[0] * v[1] - v[2] * v[3]) % 360) + 360) % 360], [/^도형을 시계 방향으로 90°씩 \d+번 돌렸어요/, v => (v[0] * v[1]) % 360],
    ['숫자 카드를 180°', (v, t) => { const n = +t.match(/수 (\d{3})[이가] 적힌/)[1], r = +[...String(n)].reverse().map(d => ({ 6: 9, 9: 6 }[d] || d)).join(''); return Math.abs(r - n); }],
    ['이 움직임을', (v, t) => { const s = { 오른쪽: 0, 왼쪽: 0, 위쪽: 0, 아래쪽: 0 }; [...t.matchAll(/(오른쪽|왼쪽|위쪽|아래쪽)으로 (\d+)칸/g)].forEach(m => { s[m[1]] += +m[2]; }); const k = +t.match(/움직임을 (\d+)번/)[1]; return k * (Math.abs(s.오른쪽 - s.왼쪽) + Math.abs(s.위쪽 - s.아래쪽)); }],
    ['적어도 몇 번 더 돌려야', (v, t) => { const A = [[0, 0], [0, 1], [0, 2], [1, 2]]; let c = A; for (let k = 0; k < v[0]; k++) c = turn(c, 3, 'lr'); for (let k = 0; k < v[2]; k++) c = turn(c, 3, 90); return range(1, 4).find(n => { let d = c; for (let k = 0; k < n; k++) d = turn(d, 3, 90); return key(d) === key(A); }); }],
  ],
  'g4-bar': [
    [/^(?:세로 눈금 한 칸이 5명인 막대그래프예요\. )?([가-힣]+?)[을를] 좋아하는 학생은 몇 명/, (v, t, p, m) => bars(p)[m[1]]],
    [/^([가-힣]+?)[을를] 좋아하는 학생은 ([가-힣]+?)[을를] 좋아하는 학생보다/, (v, t, p, m) => bars(p)[m[1]] - bars(p)[m[2]]],
    [/^가장 (많은|적은) 학생이 좋아하는 운동은/, (v, t, p, m) => { const b = bars(p), k = Math[m[1] === '많은' ? 'max' : 'min'](...Object.values(b)); return x => b[x] === k; }],
    ['막대가 지워졌어요', (v, t, p) => v[0] - sum(Object.values(bars(p)))], [/^조사한 학생은 모두 몇 명/, (v, t, p) => sum(Object.values(bars(p)))],
    [/막대의 길이가 (\S+) 막대의 절반/, (v, t, p, m) => { const b = bars(p); return x => b[x] * 2 === b[m[1]]; }],
    ['1반과 2반을 합쳐서', (v, t, p) => { const r = table(p.pic), c = r[0].slice(1).map((w, i) => [w, sum(r.slice(1).map(x => x[i + 1]))]), b = Math.max(...c.map(x => x[1])); return x => c.some(y => y[0] === x && y[1] === b); }],
    ['네 반 전체 학생 수를 더하면', v => { const a = v.slice(1, 5); return (Math.max(...a) - Math.min(...a) + sum(a)) * v[0]; }],
    ['네 가게의 판매량', v => (v[3] - v[0] - v[1] - v[2]) / v[v.length - 1]],
    ['그래프를 다시 그리면', v => { const s = v[1] + v[2] + v[3]; return (s * v[0]) / v[4] - s; }],
    ['여학생은 1반', (v, t) => { const b = t.match(/남학생은 1반부터 차례로 (\d+)명, (\d+)명, (\d+)명/).slice(1).map(Number), g = [...t.matchAll(/(?:1|2)반 (\d+)명/g)].map(m => +m[1]), c = [b[0] + g[0], b[1] + g[1], b[2] + sum(b) - g[0] - g[1]]; return Math.max(...c) - Math.min(...c); }],
    ['줄넘기를 모두', (v, t) => { const a = [...t.matchAll(/(\d+)칸/g)].map(m => +m[1]), one = +t.match(/한 칸이 (\d+)번/)[1]; return v[1] / one - sum(a); }],
  ],
  'g4-pattern': [
    [/^규칙을 찾아 □에 알맞은 수를 써 보세요\. \/ ([^□]+), □$/, v => { const d = v.slice(1).map((x, i) => x - v[i]); return d.every(x => x === d[0]) ? v[v.length - 1] + d[0] : v[v.length - 1] * only(v.slice(1).map((x, i) => x / v[i])); }],
    [/^규칙을 찾아 □에 알맞은 수를 써 보세요\. \/ ([^□]+), □, (\d+)$/, v => { const a = v.slice(0, -1), r = only(a.slice(1).map((x, i) => x / a[i])), x = a[a.length - 1] * r; return x * r === v[v.length - 1] ? x : NaN; }],
    ['수 배열표에서', (v, t, p) => { const g = table(p.pic).slice(1), y = g.findIndex(r => r.includes('?')), x = g[y].indexOf('?'), o = (y + 1) % g.length, q = x > 1 ? x - 1 : x + 1; return +g[y][q] + +g[o][x] - +g[o][q]; }],
    // 그려진 첫째, 둘째, 셋째 모양을 세어 규칙을 찾는다
    ['번째에 올 모양의 사각형은', (v, t, p) => { const c = p.pic.split('<svg').slice(1).map(s => shapes(s, 'rect').length), d = c.slice(1).map((x, i) => x - c[i]), dd = c.length > 2 ? d[1] - d[0] : 0; let x = c[0]; for (let k = 1, s = d[0]; k < v[0]; k++, s += dd) x += s; return x; }],
    [/^(바둑돌|쌓기나무|구슬)을? ?.*첫째에 \d+개, 둘째에 \d+개, 셋째에 \d+개, 넷째에/, v => nthOf(v.slice(0, 4), v[4])],
    [/계산식의 규칙을 찾아|규칙을 이용해 계산/, (v, t) => { const a = t.split(/ \/ |, (?=1 )/).slice(1); for (const e of a.slice(0, -1)) { const [l, r] = e.split(' = '); if (!near(calc(l), calc(r))) throw new Error('보기의 식이 틀려요 ' + e); } return calc(a[a.length - 1].split(' = ')[0]); }],
    ['몇째 모양일까요', v => find(1, 99, n => n * n === v[v.length - 1])],
    ['의 규칙으로 늘어놓을 때', v => nthOf(v.slice(0, -1), v[v.length - 1])],
    ['의 규칙을 이용해', (v, t) => { const e = t.match(/(1+) × (1+)의 값/); return +e[1] * +e[2]; }],
    ['늘어놓은 바둑돌은 모두', v => { const a = v.slice(0, 4), n = v[v.length - 1]; return sum(range(1, n).map(k => nthOf(a, k))); }],
    [/[은는] 몇째 수일까요/, v => find(1, 999, n => v[0] + (n - 1) * step(v.slice(0, 4)) === v[4])],

    ['방향을 바꾸어', (v, t) => { const w = v[1], [r, c] = v.slice(-2), row = range((r - 1) * w + 1, r * w); if (r % 2 === 0) row.reverse(); return row[c - 1]; }],
    ['1개씩 늘려', v => { const [r, c] = v.slice(-2); let x = 0; for (let k = 1; k < r; k++) x += k; return x + c; }],
    ['성냥개비로 작은 정삼각형', v => { const n = v[v.length - 1]; return sum(range(1, n).map(k => 3 * k)); }],
  ],
  'g4-fracadd': [
    ['모두 몇 L를', v => v[0] + v[1]], ['남은 끈은', v => v[0] - v[1]], ['더 붓고', v => v[0] + v[1] - v[2]], ['남은 물은 전체의', v => 1 - v[0] - v[1]],
    ['두 진분수의 합이', v => cnt(1, v[0] - 1, a => { const b = Math.round(v[1] * v[0]) - a; return b >= a && b < v[0]; })],
    ['인 진분수를 모두 더하면', v => sum(range(1, v[0] - 1)) / v[0]],
    ['겹치게 한 줄로', v => v[0] * v[1] - v[2] * (v[1] - 1)],
    ['두 분수의 합은', (v, t) => { const s = Math.round(v[1] * v[0]), d = Math.round(v[2] * v[0]), b = find(1, v[0] - 1, x => x + x + d === s); return /큰 분수의 분자/.test(t) ? b + d : b; }],
  ],
  'g4-tri': [
    [/^길이가 같은 두 변이 각각/, v => v[0] * 2 + v[1]],
    ['이등변삼각형의 세 변의 길이의 합은', (v, t, p) => { const n = texts(p.pic).map(a => parseInt(a.t, 10)).filter(Number.isFinite); return n.length === 3 ? sum(n) : 2 * n[0] + n[1]; }],
    ['이등변삼각형에서 ?의 각도', (v, t, p) => { const g = points(shapes(p.pic, 'polygon')[0].points), T = texts(p.pic).filter(a => /°|\?/.test(a.t)), top = g.slice().sort((a, b) => a[1] - b[1])[0], isTop = a => g.every(q => Math.hypot(q[0] - a.x, q[1] - a.y) >= Math.hypot(top[0] - a.x, top[1] - a.y)), k = T.find(a => /°/.test(a.t)), q = T.find(a => a.t === '?'), n = parseInt(k.t, 10); return isTop(k) ? (180 - n) / 2 : isTop(q) ? 180 - 2 * n : n; }],
    ['인 정삼각형의 한 변', v => v[0] / 3], [/^세 변의 길이의 합이 .*길이가 같은 두 변이 각각/, v => v[0] - 2 * v[1]],
    [/^세 각이 (\d+)°, (\d+)°, (\d+)°인/, v => { if (sum(v) !== 180) throw new Error('각의 합'); const m = Math.max(...v); return m > 90 ? '둔각삼각형' : m === 90 ? '직각삼각형' : '예각삼각형'; }],
    ['세 변의 길이의 합이 같은 정삼각형', v => (2 * v[0] + v[1]) / 3],
    [/밑변이 \d+ cm라면 길이가 같은/, v => find(1, 99, x => 2 * x + v[1] === v[0])],
    ['마름모를 만들었어요', v => v[0] * 4], ['밑각 하나는 꼭지각보다', (v, t) => { const a = find(1, 179, x => x + 2 * (x + v[0]) === 180); return /꼭지각은 몇/.test(t) ? a : a + v[0]; }],
    ['밑각 한 개는', v => (180 - v[0]) / 2],
    ['한 변을 함께 쓰고', (v, t) => { const s = v[0] / 3; return (v[1] - s) / 2; }],
    ['세 각 중에서 한 각의 크기가', (v, t) => { const a = v[0], o = [...(a < 90 ? [a, 180 - 2 * a] : []), (180 - a) / 2]; return /가장 큰 것/.test(t) ? Math.max(...o) : Math.min(...o); }],
    ['크고 작은 정삼각형', (v, t) => { const n = v[1]; let up = 0; for (let k = 1; k <= n; k++) for (let r = k; r <= n; r++) up += r - k + 1; const D = sum(range(1, n).map(k => { const z = n - 2 * k + 1; return z > 0 ? (z * (z + 1)) / 2 : 0; })); return /거꾸로 선\(▽\) 것/.test(t) ? D : /똑바로 선\(△\) 것/.test(t) ? up : up + D; }],
    ['길게 늘인 선 위에', (v, t) => { const c = (180 - v[0]) / 2; return c / 2; }],
    ['철사를 펴서', v => (3 * v[0] - v[1]) / 2],
  ],
  'g4-decimal': [
    ['색칠한 부분을 소수로', (v, t, p) => { const r = shapes(p.pic, 'rect'); return r.filter(x => x.fill === '#4dabf7').length / r.length; }],
    ['소수 두 자리 수 중에서', (v, t) => { const odd = /홀수/.test(t), d = +t.match(/둘째 자리 숫자는 (\d)/)[1]; return cnt(Math.round(v[0] * 100) + 1, Math.round(v[1] * 100) - 1, x => Math.floor(x / 10) % 2 === (odd ? 1 : 0) && x % 10 === d); }],
    ['두 소수의 합은', (v, t) => (/큰 수는/.test(t) ? (v[0] + v[1]) / 2 : (v[0] - v[1]) / 2)],
    ['중에서', (v, t) => (/가장 큰 수와 가장 작은 수의 차/.test(t) ? Math.max(...v) - Math.min(...v) : /남은/.test(t) ? v[0] - v[1] : undefined)],
    ['을 샀어요. 모두', v => v[0] + v[1]], ['주스가', v => v[0] + v[1] - v[2]],
    ['모양의 소수 두 개를 만들어요', v => dec(Math.min(...perms(v.slice(0, 4)).map(a => Math.abs(a[0] + a[1] / 10 - a[2] - a[3] / 10))))],
    ['모양의 소수를 만들어요', (v, t) => { const a = picks(v.slice(0, 4), 3).map(x => x[0] + x[1] / 10 + x[2] / 100), hi = Math.max(...a), lo = Math.min(...a); return /수의 합/.test(t) ? hi + lo : hi - lo; }],
    ['소수점을 빠뜨리고', v => find(1, 999, x => near(x - x / 10, v[0]) && x % 10 !== 0) / 10],
  ],
  'g4-quad': [
    ['평행사변형에서 ?의 각도', (v, t, p) => { const g = points(shapes(p.pic, 'polygon')[0].points), T = texts(p.pic).filter(a => /°|\?/.test(a.t)), near1 = a => g.map((q, i) => [Math.hypot(q[0] - a.x, q[1] - a.y), i]).sort((x, y) => x[0] - y[0])[0][1], k = T.find(a => /°/.test(a.t)), q = T.find(a => a.t === '?'), n = parseInt(k.t, 10); return Math.abs(near1(k) - near1(q)) === 2 ? n : 180 - n; }],
    ['마름모에서 ?의 각도', (v, t, p) => { const g = points(shapes(p.pic, 'polygon')[0].points), T = texts(p.pic).filter(a => /°|\?/.test(a.t)), near1 = a => g.map((q, i) => [Math.hypot(q[0] - a.x, q[1] - a.y), i]).sort((x, y) => x[0] - y[0])[0][1], k = T.find(a => /°/.test(a.t)), q = T.find(a => a.t === '?'), n = parseInt(k.t, 10); return Math.abs(near1(k) - near1(q)) === 2 ? n : 180 - n; }],
    ['평행사변형의 네 변의 길이의 합은', (v, t, p) => 2 * (p.pic ? sum(texts(p.pic).map(a => parseInt(a.t, 10)).filter(Number.isFinite)) : v[0] + v[1])],
    ['마름모의 네 변의 길이의 합', v => 4 * v[0]], [/^네 변의 길이의 합이 \d+ cm인 평행사변형.*한 변이/, v => v[0] / 2 - v[1]],
    ['이 각과 이웃한 각', v => 180 - v[0]], ['나머지 세 각의 크기의 합', v => 360 - v[0]],
    [/이웃한 두 각의 크기(?:의)? 차가/, (v, t) => { const a = find(1, 179, x => x + x + v[0] === 180); return /큰 각/.test(t) ? a + v[0] : a; }],
    ['이름은?', (v, t) => (/한 쌍이라도/.test(t) ? '사다리꼴' : /네 변의 길이가 모두 같은/.test(t) ? '마름모' : /두 쌍의 변이 평행/.test(t) ? '평행사변형' : undefined)],
    ['이 각의 이웃한 각', v => v[0] / 4 + 180 - v[1]],
    ['이 평행사변형의 긴 변과', v => 4 * find(1, 99, x => 2 * (x + x - v[1]) === v[0])],
    ['삼각형 ㄱㄴㅁ의 둘레', v => v[0] - 2 * v[1]], ['각 ㄱㄴㄹ과 각 ㄴㄷㄹ', v => (180 - v[0]) / 2 + v[0]],
  ],
  'g4-line': [
    [/^(?:세로 눈금 한 칸이 [\d.]+ °C예요\. )?(\d+시)의 기온은 몇/, (v, t, p, m) => dots(p).find(x => x[0] === m[1])[1]],
    [/^(\d+시)부터 (\d+시)까지 기온은 몇 °C (올랐|내렸)/, (v, t, p, m) => { const f = w => dots(p).find(x => x[0] === w)[1]; return (f(m[2]) - f(m[1])) * (m[3] === '올랐' ? 1 : -1); }],
    [/^기온이 가장 많이 (오른|내려간) 때는\?/, (v, t, p, m) => { const d = dots(p), s = m[1] === '오른' ? 1 : -1, g = d.slice(1).map((x, i) => [(x[1] - d[i][1]) * s, `${d[i][0]}~${x[0]}`]), b = Math.max(...g.map(x => x[0])); return x => g.some(y => y[0] === b && y[1] === x); }],
    [/^기온이 가장 (높|낮)았던 시각/, (v, t, p, m) => { const d = dots(p), b = Math[m[1] === '높' ? 'max' : 'min'](...d.map(x => x[1])); return x => d.some(y => y[0] === x && y[1] === b); }],
    ['시 30분의 기온은', (v, t, p) => { const d = dots(p), i = d.findIndex(x => x[0] === `${v[0]}시`); return (d[i][1] + d[i + 1][1]) / 2; }],
    ['한 시간 동안 몇 °C 내려', (v, t, p) => { const d = dots(p); return Math.max(...d.slice(1).map((x, i) => d[i][1] - x[1])); }],
    [/키가 가장 (조금|많이) (변한|자란) 때/, (v, t, p, m) => { const d = dots(p), g = d.slice(1).map((x, i) => [Math.abs(x[1] - d[i][1]), [d[i][0], x[0]]]), b = Math[m[1] === '조금' ? 'min' : 'max'](...g.map(x => x[0])); return x => g.some(y => y[0] === b && x.startsWith(y[1][0][0]) && x.includes('~' + y[1][1][0])); }],
    ['한 시간마다 몇 °C씩', v => { const h = (v[1] + 12 - v[0]) % 12; return (v[5] - v[3]) / h; }],
    ['낮 12시의 물 높이는', v => (v[1] + v[3]) / 2],
    ['가장 많이 기울어진', (v, t) => { const d = t.match(/(\d+°(?:, )?)+/)[0].match(/\d+/g).map(Number); return Math.max(...d.slice(1).map((x, i) => Math.abs(x - d[i]))); }],
    ['두 꺾은선이 만나는', v => { const n = find(1, 99, k => v[0] + k * v[1] === v[2] + k * v[3]); return v[0] + n * v[1]; }],
    ['빵 판매량을', v => find(0, 300, m => m + (m + v[0]) + (m + v[0] - v[1]) + (m + v[0] - v[1] + v[2]) === v[4])],
    ['세로 눈금 5칸은', v => ((v[3] + v[4] - v[2]) * v[1]) / v[0]],
    ['초의 길이를', v => { const r = (v[1] - v[3]) / (v[2] - v[0]); return v[0] + v[1] / r; }],
  ],
  'g4-polygon': [
    [/^한 변이 \d+ cm인 정(\S+)의 모든 변/, (v, t, p, m) => v[0] * sides(m[0])], [/^변이 (\d+)개인 다각형의 이름/, (v, t, p, m) => x => KG[x.replace('형', '')] === v[0]],
    [/^(\S+형)(?:의|과) 대각선은 모두/, (v, t, p, m) => diag(v[0] || sides(m[1]))], [/의 한 꼭짓점에서 그을 수 있는/, (v, t) => sides(t) - 3], [/^(\S+)[과와] (\S+)에 그을 수 있는 대각선/, (v, t, p, m) => diag(sides(m[1])) + diag(sides(m[2]))],
    [/^모든 변의 길이의 합이 \d+ cm인 정/, (v, t) => v[0] / sides(t)], [/크기의 합과 \S+의 모든 각/, (v, t) => sum(poly(t).map(inner))], [/의 한 각과 정\S+의 한 각의 크기의 (합|차)/, (v, t, p, m) => { const [a, b] = poly(t).map(n => inner(n) / n); return m[1] === '합' ? a + b : Math.abs(a - b); }],
    [/한 꼭짓점에서 그을 수 있는 대각선이 \d+개인/, (v, t) => { const n = find(4, 60, k => cnt(3, k - 1, () => true) === v[0]); return /변의 수와 대각선의 수의 합/.test(t) ? n + diag(n) : diag(n); }],
    ['모든 각의 크기의 합이', v => find(3, 30, n => inner(n) === v[0])], ['모든 각의 크기의 합은', (v, t) => inner(sides(t))],
    [/대각선을 모두 그으면 삼각형 몇 개/, (v, t) => sides(t) - 2], ['두 각의 크기의 합은', (v, t) => (2 * inner(sides(t))) / sides(t)], [/^정\S+의 한 각의 크기/, (v, t) => inner(sides(t)) / sides(t)],
    ['한 각의 크기가', v => find(3, 60, n => inner(n) / n === v[0])], ['대각선 수와 변의 수의 합', (v, t) => diag(sides(t)) + sides(t)],
    [/와 둘레가 같은|과 둘레가 같은/, (v, t) => { const m = t.match(/(정\S+형)[과와] 둘레가 같은 (정\S+형)/), s = w => (w === '정사각형' ? 4 : sides(w)), b = (v[0] * s(m[1])) / s(m[2]); return /한 변의 길이의 합/.test(t) ? v[0] + b : b; }],
    [/삼각형 \d+개로 나누어지는/, v => diag(find(3, 60, n => n - 2 === v[0]))],
    [/모든 각의 크기가 같은 \d+각형/, v => inner(v[0]) / v[0]], ['대각선은 모두', v => find(3, 60, n => diag(n) === v[0])],
    ['두 도형이 차지하지 않는', (v, t) => 360 - sum(poly(t).map(n => inner(n) / n))],
  ],
};
module.exports = { units, bars, dots, inner, diag, clockAngle, cells, key };
