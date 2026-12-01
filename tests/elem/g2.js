const { calc, range, only, find, cnt, sum, perms, PL, digit, NTH, sides, texts, shapes, points, table, read } = require('./tool');
const { cards } = require('./common');
// 자리 숫자 조건을 하나씩 확인해서 맞는 수를 찾는다
const byClues = (t, lo, hi) => find(lo, hi, n => [...t.matchAll(/· ([^/]+)/g)].every(([, c]) => {
  let m; const d = w => digit(n, PL[w]);
  if ((m = c.match(/숫자의 합은 (\d+)/))) return sum([...String(n)]) === +m[1];
  if ((m = c.match(/^([천백십일])의 자리 숫자는 ([천백십일])의 자리 숫자보다 (\d+)만큼 더 (큽|작)/))) return d(m[1]) - d(m[2]) === (m[4] === '큽' ? +m[3] : -m[3]);
  if ((m = c.match(/^([천백십일])의 자리 숫자는 ([천백십일])의 자리 숫자를 두 번 더한/))) return d(m[1]) === 2 * d(m[2]);
  if ((m = c.match(/^([천백십일])의 자리 숫자는 (\d)입니다/))) return d(m[1]) === +m[2];
  throw new Error('조건을 읽지 못했어요 ' + c);
}));
// 시계 바늘의 각도를 재어 시각을 읽는다
const hands = p => {
  const l = shapes(p.pic, 'line').filter(x => +x['stroke-width'] >= 4).map(x => { const dx = x.x2 - x.x1, dy = x.y2 - x.y1; return [Math.hypot(dx, dy), (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360]; }).sort((a, b) => a[0] - b[0]).slice(-2);
  const min = Math.round(l[1][1] / 6) % 60, h = Math.round((l[0][1] - min / 2) / 30 + 12) % 12 || 12;
  if (Math.abs((((h % 12) * 30 + min / 2 - l[0][1] + 540) % 360) - 180) > 2) throw new Error('짧은바늘이 맞지 않아요');
  return [h, min];
};
const clock = min => { const m = ((min % 720) + 720) % 720; return [Math.floor(m / 60) || 12, m % 60]; };
const DAY = ['일', '월', '화', '수', '목', '금', '토'];
const hue = h => { const s = String(h).replace('#', ''), [r, g, b] = [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); return r > 200 && g > 150 && b < 140 ? '노란' : r > b ? '빨간' : '파란'; };
const fruit = p => { const r = table(p.pic), name = r[r.length - 1]; return /○/.test(p.pic) ? Object.fromEntries(name.slice(1).map((n, i) => [n, r.filter(x => x[i + 1] === '○').length])) : Object.fromEntries(r[0].slice(1).map((n, i) => [n, +r[1][i + 1]])); };
// 합계를 적은 줄에서 모르는 칸의 수
const hidden = (p, all) => { const c = table(p.pic).flat().filter(x => /^\d+$/.test(x)).map(Number); return all - sum(c.filter((x, i) => !(x === all && i === c.length - 1))); };
const EM = { 사과: '🍎', 바나나: '🍌', 포도: '🍇', 딸기: '🍓' };
const KIND = { 네모: 'rect', 동그라미: 'circle', 세모: 'polygon' };
const colored = p => Object.values(KIND).flatMap(tag => shapes(p.pic, tag).map(s => [tag, hue(s.fill)]));
// 자로 잰 길이: 물건의 양 끝이 어느 눈금에 있는지 본다
const ruler = (p, near) => {
  const r = shapes(p.pic, 'rect').sort((a, b) => a.y - b.y)[0], n = texts(p.pic).filter(x => /^\d+$/.test(x.t)), at = x => (x - n[0].x) / (n[1].x - n[0].x), len = at(+r.x + +r.width) - at(+r.x);
  if (!near && Math.abs(len * 10 - Math.round(len * 10)) > 0.2) throw new Error('끝이 눈금에 맞지 않아요 ' + len);
  return len;
};
// 바르게 늘어놓은 규칙에서 되풀이되는 마디
const cycle = e => { for (let k = 1; k < e.length; k++) if (e.every((x, i) => i < k || x === e[i - k])) return e.slice(0, k); throw new Error('규칙을 찾지 못했어요'); };
const step = a => only(a.slice(1).map((x, i) => x - a[i]));
const nthOf = (a, n) => { const d = step(a); let x = a[0]; for (let k = 1; k < n; k++) x += d; return x; };
// 글에 나온 시각을 모두 분으로. 오전 12시처럼 헷갈리는 말은 쓰지 않는다
const times = t => { if (/오[전후] 12시/.test(t)) throw new Error('낮 12시나 밤 12시로 써야 해요'); return [...t.matchAll(/(오전|오후|낮|밤)? ?(\d+)시(?!간)(?: (\d+)분)?/g)].map(m => ((m[2] % 12) + (m[1] === '오후' || m[1] === '낮' || (!m[1] && m[2] === '12') ? 12 : 0)) * 60 + +(m[3] || 0)); };
// 물건의 길이나 높이(cm)
const LONG = { 버스: 1000, 침대: 200, 교실: 200, 연필: 15, 칫솔: 18, 줄넘기: 200, 칠판: 300, 농구: 300, 축구장: 10000, 공책: 25, 책상: 70, 숟가락: 20, 가위: 15 };
const THING = { 구: '🏀⚽🍊', 원기둥: '🥁🥫🧻', 직육면체: '📦🎁🧊' };
const LEG = { 세발자전거: 3, 두발자전거: 2, 자동차: 4, 오리: 2, 닭: 2, 강아지: 4, 문어: 8, 개미: 6 };

const units = {
  'g2-num3': [
    ['수 모형이 나타내는 수', (v, t, p) => { const r = shapes(p.pic, 'rect').map(x => (+x.width > 40 ? 1 : 0) + (+x.height > 40 ? 1 : 0)); return sum(r.map(k => [1, 10, 100][k])); }],
    [/^어떤 수보다 \d+ (큰|작은) 수는 \d+(?:이에요|예요)\. 어떤 수보다 \d+ (큰|작은)/, (v, t, p, m) => v[1] + (m[1] === '큰' ? -v[0] : v[0]) + (m[2] === '큰' ? v[2] : -v[2])],
    [/^백의 자리 숫자가 \d, 일의 자리 숫자가 \d인 세 자리 수 중에서 \d+보다 (큰|작은)/, (v, t, p, m) => cnt(100, 999, n => digit(n, 2) === v[0] && digit(n, 0) === v[1] && (m[1] === '큰' ? n > v[2] : n < v[2]))],
    [/^숫자 카드 ([\d, ]+).*세 자리 수를 만들어요\. (첫|둘|셋|넷|다섯)째로 (큰|작은)/, (v, t, p, m) => { const a = cards(m[1]); if (m[3] === '작은') a.reverse(); return a[NTH[m[2]] - 1]; }],
    ['일의 자리 숫자가 십의 자리 숫자보다 큰', (v, t) => cnt(100, 999, n => digit(n, 2) === v[0] && digit(n, 1) === v[1] && digit(n, 0) > digit(n, 1) && n % 2 === (t.includes('홀수') ? 1 : 0))],
    ['다음 조건에 맞는 세 자리 수', (v, t) => byClues(t, 100, 999)],
    [/거꾸로 써도 같은 세 자리 수.*십의 자리 숫자가 백의 자리 숫자보다 (작은|큰)/, (v, t, p, m) => cnt(v[1] + 1, v[2] - 1, n => digit(n, 0) === digit(n, 2) && (m[1] === '작은' ? digit(n, 1) < digit(n, 2) : digit(n, 1) > digit(n, 2)))],
    ['거스름돈 없이 낼 수 있는 금액', v => { const s = new Set(); for (let a = 0; a <= v[1]; a++) for (let b = 0; b <= v[3]; b++) for (let c = 0; c <= v[5]; c++) s.add(a * v[0] + b * v[2] + c * v[4]); s.delete(0); return s.size; }],
  ],
  'g2-shape': [
    [/이 도형의 (꼭짓점|변)/, (v, t, p) => points(shapes(p.pic, 'polygon')[0].points).length],
    ['어떤 모양일까요', (v, t) => only(Object.keys(THING).filter(k => [...THING[k]].some(e => t.includes(e))))],
    ['한 줄로 이어 붙여 긴 사각형', (v, t) => { const lo = +(t.match(/정사각형 (\d+)개 이상/) || [0, 1])[1]; return sum(range(lo, v[0]).map(k => v[0] - k + 1)); }],
    ['쌓기나무는 모두 몇 개', (v, t, p) => shapes(p.pic, 'polygon').length / 3],
    [/^([가-힣]+)과 ([가-힣]+)의 (꼭짓점|변)은 모두/, (v, t, p, m) => sides(m[1]) + sides(m[2])],
    ['몇 개와 사각형 몇 개를 그렸더니', v => find(1, 99, n => 3 * v[1] + 4 * n === v[0])],
    [/^(삼각형|사각형|오각형|육각형|원) \d+개.*있어요\. (꼭짓점|변)/, (v, t) => sum([...t.matchAll(/(삼각형|사각형|오각형|육각형|원) (\d+)개/g)].map(m => sides(m[1]) * m[2]))],
    [/^다음 중 ([가-힣]+)을 골라/, (v, t, p, m) => (x, i) => { const g = shapes(p.choices[i], 'polygon'); return g.length === 1 && points(g[0].points).length === sides(m[1]); }],
    ['성냥개비로 삼각형', v => sum(range(1, v[0]).map(k => (k === 1 ? 3 : 2)))],
    ['크고 작은 사각형은', v => { let n = 0; for (let a = 0; a < v[0]; a++) for (let b = a; b < v[0]; b++) for (let c = 0; c < v[1]; c++) for (let d = c; d < v[1]; d++) n++; return n; }],
    [/^삼각형과 사각형이 모두/, (v, t) => { const a = find(0, v[0], n => 3 * n + 4 * (v[0] - n) === v[1]); return /삼각형은 몇 개/.test(t) ? a : v[0] - a; }],
    ['크기가 같은 작은 삼각형을 빈틈없이', (v, t) => { const [a, b] = t.includes('더 놓으려면') ? v.slice(-2) : [0, v[v.length - 1]]; return sum(range(a + 1, b).map(k => 2 * k - 1)); }],
    ['길이가 같은 막대', v => cnt(1, 99, a => v[0] - 3 * a > 0 && (v[0] - 3 * a) % 4 === 0)],
  ],
  'g2-addsub': [
    [/색종이 \d+장과 .* 모두 몇 장/, v => v[0] + v[1]], [/중에서 \d+개를 .*주었어요/, v => v[0] - v[1]], ['정류장에서', v => v[0] - v[1] + v[2]],
    [/^구슬이 \d+개 있었어요/, (v, t) => v[0] + sum([...t.matchAll(/(\d+)개를 (?:더 )?(받|준)/g)].map(m => (m[2] === '준' ? -m[1] : +m[1])))],
    [/두 자리 수 2개를 만들었어요.*(합|차)이? ?가장 (클|작을)/, (v, t, p, m) => { const a = perms(v.slice(0, 4)).filter(x => x[0] && x[2]).map(x => [x[0] * 10 + x[1], x[2] * 10 + x[3]]).map(([x, y]) => (m[1] === '합' ? x + y : Math.abs(x - y))); return m[2] === '클' ? Math.max(...a) : Math.min(...a); }],
    [/더해야 할 것을 잘못하여 뺐더니.*바르게 계산한 값에/, v => v[1] + v[0] + v[0] + v[2]],
    [/^두 자리 수 □(\d)[와과] (\d)□의 합/, v => only(range(1, 9).flatMap(a => range(0, 9).filter(b => a * 10 + v[0] + v[1] * 10 + b === v[2]).map(b => a + b)))],
    ['두 수의 합은', (v, t) => { const s = find(0, v[0], x => x + x + v[1] === v[0]); return /큰 수는 얼마/.test(t) ? s + v[1] : s; }],
    ['세 상자에 구슬이', v => find(0, v[0], b => v[0] - b + b + v[1] - b === v[2])],
    ['두 사람의 구슬 수가 같아졌어요', v => find(0, 300, x => x - v[0] === v[1] + v[0])],
  ],
  'g2-cm': [
    [/^\S+ 길이는 (약 )?몇 cm일까요/, (v, t, p, m) => Math.round(ruler(p, m[1]))],
    [/^(빨간|파란) 끈은 \d+ cm/, v => v[0] - v[1]], ['겹치지 않게 이었어요', v => v[0] + v[1]], [/인 끈에서 .* 잘라 썼어요/, v => v[0] - v[1] - v[2]],
    [/^\d+ cm, \d+ cm, \d+ cm인 색 테이프/, v => v[0] - v[4] + v[1] - v[4] + v[2]],
    ['클립 하나가', v => v[0] * v[1]],
    [/^가 끈은 나 끈보다 \d+ cm (길|짧)[^,]*, 나 끈은 다 끈보다 \d+ cm (길|짧)/, (v, t, p, m) => v[2] + (m[2] === '길' ? v[1] : -v[1]) + (m[1] === '길' ? v[0] : -v[0])],
    ['더 가깝게 어림한', (v, t) => { const w = [...t.matchAll(/([가-힣]{2})[은는] 약 (\d+)/g)].map(m => [m[1], Math.abs(m[2] - v[0])]), b = Math.min(w[0][1], w[1][1]); return only(w.filter(x => x[1] === b).map(x => x[0])); }],
    ['겹쳐서 남는 부분', v => new Set([v[0], v[1], v[0] + v[1], Math.abs(v[0] - v[1])].filter(Boolean)).size],
    ['바깥 둘레', v => 2 * (v[0] * v[1] + v[0])],
    [/색 테이프 \d+장을 \d+cm씩 겹치게/, v => sum(range(1, v[1]).map(k => v[0] - (k > 1 ? v[2] : 0)))],
    ['이어서 잴 수 있는 길이', v => new Set(range(1, 7).map(b => sum(v.slice(0, 3).filter((_, i) => (b >> i) & 1)))).size],
    ['클립의 길이는', v => v.slice(0, 4).reduce((a, b) => a * b)],
  ],
  'g2-classify': [
    [/^(빨간|노란|파란)색 도형/, (v, t, p, m) => colored(p).filter(x => x[1] === m[1]).length],
    [/^(세모|네모|동그라미)는 몇 개/, (v, t, p, m) => shapes(p.pic, KIND[m[1]]).length],
    [/^(빨간|노란|파란)색 (세모|네모|동그라미)/, (v, t, p, m) => colored(p).filter(x => x[0] === KIND[m[2]] && x[1] === m[1]).length],
    ['색깔별로 분류했을 때 가장', (v, t, p) => { const c = {}; colored(p).forEach(x => { c[x[1]] = (c[x[1]] || 0) + 1; }); const best = Math.max(...Object.values(c)); return only(Object.keys(c).filter(k => c[k] === best)) + '색'; }],
    ['과일을 종류에 따라', (v, t) => { const e = t.match(/분류해요\. (\S+?)[은는] /)[1]; return t.split('/').pop().trim().split(' ').filter(x => x === e).length; }],
    [/(빨간|파란|노란) 구슬은 (빨간|파란|노란) 구슬보다/, (v, t, p, m) => { const c = Object.fromEntries([...t.matchAll(/(빨간|파란|노란) 구슬 (\d+)개/g)].map(x => [x[1], +x[2]])); return c[m[1]] - c[m[2]]; }],
    ['표의 ?에 알맞은', (v, t, p) => hidden(p, v[0])],
    ['안경을 쓴 남학생', (v, t) => sum([...t.matchAll(/안경을 쓴 [남여]학생 (\d+)/g)].map(m => +m[1]))],
    ['모양별로 분류했더니', v => Math.max(...v) - Math.min(...v)],
    ['둘 다 좋아하지 않는 학생은 몇 명', v => v[0] - new Set([...range(1, v[1]), ...range(v[1] - v[3] + 1, v[1] - v[3] + v[2])]).size],
    ['남학생·여학생', v => find(0, v[0], x => v[1] + (v[2] - v[3]) + x === v[0])],
    ['세모, 네모 블록', v => find(0, v[0], x => v[3] + x === v[0] - v[2])],
    ['둘 다 좋아하는 학생은 몇 명', v => find(0, v[0], x => v[1] + v[2] - x + v[3] === v[0])],
    [/적힌 카드는 몇 장/, v => cnt(v[0], v[1], n => String(n).includes(String(v[2])))],
  ],
  'g2-mulintro': [
    [/^\d+개씩 묶었어요/, (v, t, p) => texts(p.pic).length],
    [/^\d+의 \d+배는 \d+의 몇 배/, v => find(1, 99, x => v[2] * x === v[0] * v[1])],
    [/^\d+의 \d+배보다 \d+ (큰|작은)/, (v, t, p, m) => v[0] * v[1] + (m[1] === '큰' ? v[2] : -v[2])], [/^\d+의 \d+배는/, v => v[0] * v[1]],
    ['빨간 구슬 수는 파란 구슬 수의', (v, t, p) => { const f = shapes(p.pic, 'circle').map(x => hue(x.fill)); return f.filter(x => x === '빨간').length / f.filter(x => x === '파란').length; }],
    ['상자에는 바구니의', v => v[0] * v[1]], [/가지고 있어요\. .*의 몇 배일까요/, v => v[1] / v[0]],
    ['덧셈식을 곱셈식으로', (v, t) => { const [l, r] = t.split('/')[1].split(' = '); return find(1, 30, x => calc(l) === calc(r, x)); }],
    ['봉지 밖에', v => v[0] * v[1] + v[2]], [/^어떤 수의 \d+배는 \d+의 \d+배와/, v => find(0, 200, x => x * v[0] === v[1] * v[2])], [/^어떤 수의 \d+배는/, v => find(0, 200, x => x * v[0] === v[1])],
    ['닭과 토끼가', v => find(0, v[0], x => 4 * x + 2 * (v[0] - x) === v[1])], ['한 상자에 봉지가', v => v[0] * v[1] * v[2] - v[3]],
    ['하나씩 골라 입는 방법', v => v.slice(0, 3).reduce((a, b) => a * b)],
    ['자동차 한 대에 바퀴가', v => v[0] * v[3] + v[1] * v[4] + v[2] * v[5]],
    [/(다리|바퀴)는 모두 몇 개/, (v, t) => sum([...t.matchAll(/(세발자전거|두발자전거|자동차|오리|닭|강아지|문어|개미) (\d+)(?:대|마리)/g)].map(m => LEG[m[1]] * m[2]))],
  ],
  'g2-num4': [
    ['모두 얼마일까요', (v, t, p) => (p.pic ? sum(texts(p.pic).map(x => parseInt(x.t, 10))) : sum([...t.matchAll(/(\d+)원짜리 [가-힣]+ (\d+)[장개]/g)].map(m => m[1] * m[2])))],
    [/^\d+에서 \d+씩 뛰어 세면 몇 번/, v => find(0, 99, n => v[0] + v[1] * n === v[2])],
    ['네 자리 숫자의 합이', v => cnt(1000, 9999, n => digit(n, 3) === v[0] && sum([...String(n)]) === v[1])],
    ['번 뛰어 센 다음', v => find(0, 9999, x => x + v[0] * v[1] + v[2] === v[3])],
    ['다음 조건에 맞는 네 자리 수', (v, t) => byClues(t, 1000, 9999)],
    [/^숫자 카드 ([\d, ]+).*네 자리 수를 만들어요\. (작은|큰) 수부터 차례로 쓸 때 (\d+)번째/, (v, t, p, m) => { const a = cards(m[1]); if (m[2] === '작은') a.reverse(); return a[m[3] - 1]; }],
    ['두 사람이 같은 수를 말하게', v => { let a = v[0], b = v[2]; for (let k = 0; k < 99 && a !== b; k++) { a += v[1]; b -= v[3]; } return a === b ? a : NaN; }],
  ],
  'g2-mul': [
    [/^\S+ \d+개씩 \d+묶음/, v => v[0] * v[1]], ['상자에 들어 있는', v => v[0] * v[1]], [/한 줄에 \d+개씩 \d+줄/, v => v[0] * v[1] - v[2]],
    ['계산 결과가 더 큰', (v, t, p) => { const b = Math.max(...p.choices.map(x => calc(read(x)))); return x => calc(x) === b; }],
    ['담았더니', v => v[0] * v[1] + v[2]], ['단 곱셈구구의 값 중에서', v => cnt(1, 9, k => v[0] * k > v[1] && v[0] * k < v[2])],
    ['곱셈구구에서 곱이', v => cnt(1, 9, a => v[0] % a === 0 && v[0] / a <= 9 && v[0] / a >= a)],
    ['나누어 주었다면', v => v[0] * v[1] - v[2] * v[3]],
    ['두 수의 곱은', (v, t) => only(range(1, 9).flatMap(a => range(a, 9).filter(b => a * b === v[2] && a + b === v[3]).map(b => (/큰 수는/.test(t) ? b : a))))],
    ['단 곱셈구구의 값도 되고', v => sum(range(1, 81, x => x % v[0] === 0 && x / v[0] <= 9 && x % v[1] === 0 && x / v[1] <= 9))],
    [/들어갈 수 있는 수를 모두 더하면.*\/ ([^/]+) < ([^/]+) < ([^/]+)$/, (v, t, p, m) => sum(range(1, 9, x => calc(m[1]) < calc(m[2], x) && calc(m[2], x) < calc(m[3])))],
  ],
  'g2-meter': [
    [/^\d+ m \d+ cm는 몇 cm/, v => v[0] * 100 + v[1]], [/^\d+ cm는 몇 m 몇 cm/, v => [Math.floor(v[0] / 100), v[0] % 100]],
    [/^\d+ m \d+ cm (\+|−) \d+ m \d+ cm = □/, (v, t, p, m) => { const x = v[0] * 100 + v[1] + (m[1] === '+' ? 1 : -1) * (v[2] * 100 + v[3]); return [Math.floor(x / 100), x % 100]; }],
    [/막대 \d개를 겹치지 않게/, v => v[2] * (v[0] * 100 + v[1])],
    [/길이가 1 m보다 (긴|짧은) 것/, (v, t, p, m) => x => { const k = Object.keys(LONG).filter(w => x.includes(w)); if (k.length !== 1) throw new Error('물건 ' + x); return m[1] === '긴' ? LONG[k[0]] > 100 : LONG[k[0]] < 100; }],
    [/가장 (긴|짧은) 길이를/, (v, t, p, m) => { const L = x => sum([...x.matchAll(/(\d+) (m|cm)/g)].map(a => a[1] * (a[2] === 'm' ? 100 : 1))), all = p.choices.map(x => L(read(x))), b = m[1] === '긴' ? Math.max(...all) : Math.min(...all); return x => L(x) === b; }],
    [/^리본 \d+ m를 \d+ cm씩/, v => (v[0] * 100) / v[1]], ['매듭으로 모두', v => (v[0] * 100 + v[1]) * v[2] - v[3]], ['두 막대를 겹쳐서', v => v[0] + v[1] - v[2] * 100 - (v[3] || 0)],
    ['제자리멀리뛰기', v => { const a = v[0] * 100 + v[1], b = a + v[2]; return a + b + b - v[3]; }], ['끈으로 상자를 묶었어요', v => v[0] * 100 - v[1] * v[2] - v[3] * v[4] - v[5]],
    ['마주 보고 걸었어요', v => Math.abs(v[0] - v[2] - v[1])],
  ],
  'g2-time': [
    ['시계가 나타내는 시각', (v, t, p) => hands(p)], [/^지금 시각에서 \d+분 (후|전)/, (v, t, p, m) => { const [h, x] = hands(p); return clock(h * 60 + x + (m[1] === '후' ? v[0] : -v[0])); }],
    [/^\d+시 \d+분부터 \d+분 동안/, v => clock(v[0] * 60 + v[1] + v[2])], [/^\d+시간 \d+분은 몇 분/, v => v[0] * 60 + v[1]], [/^\d+분은 몇 시간/, v => [Math.floor(v[0] / 60), v[0] % 60]],
    [/^\d+년 \d+개월은/, v => v[0] * 12 + v[1]], [/^\d+월은 며칠까지/, v => new Date(2026, v[0], 0).getDate()], [/^\d+주일 \d+일은/, v => v[0] * 7 + v[1]],
    ['에 출발해서', v => v[2] * 60 + v[3] - v[0] * 60 - v[1]], [/^\d+시간 \d+분 동안 .* 시작한 시각/, v => clock(v[2] * 60 + v[3] - v[0] * 60 - v[1])],
    [/어느 달 \d+일은 (.)요일이에요\. 같은 달 \d+일은/, (v, t, p, m) => DAY[(DAY.indexOf(m[1]) + v[1] - v[0] + 70) % 7] + '요일'],
    [/^오전 \d+시부터 오후 \d+시까지/, v => v[1] + 12 - v[0]],
    ['셋째 수업이 끝났어요', (v, t) => { const [a, b] = times(t), rest = v[v.length - 1]; return find(1, 200, x => 3 * x + 2 * rest === b - a); }],
    ['씩 빨라지는', (v, t) => { const [a, b] = times(t); return ((b - a) / 60) * v[1]; }], ['씩 늦어지는', (v, t) => { const [a, b, c] = times(t); return (((b - ((b - a) / 60) * v[0] - c) % 60) + 60) % 60; }],
    [/어느 달의 \d+일은 (.)요일이에요\. 이 달의 (.)째 (.)요일/, (v, t, p, m) => range(1, 31, d => DAY[(DAY.indexOf(m[1]) + d - v[0] + 70) % 7] === m[3])[NTH[m[2]] - 1]],
    ['인형극을 한 번', v => sum(range(1, v[2]).map(k => v[0] + (k < v[2] ? v[1] : 0)))],
  ],
  'g2-table': [
    [/^([가-힣]+?)[을를] 좋아하는 학생은 몇 명/, (v, t, p, m) => texts(p.pic).filter(x => x.t === EM[m[1]]).length], [/^조사한 학생은 모두 몇 명/, (v, t, p) => sum(Object.values(fruit(p)))],
    [/^가장 (많은|적은) 학생이 좋아하는 과일은\?/, (v, t, p, m) => { const f = fruit(p), b = Math[m[1] === '많은' ? 'max' : 'min'](...Object.values(f)); return x => f[x] === b; }],
    [/^([가-힣]+?)[을를] 좋아하는 학생은 ([가-힣]+?)[을를] 좋아하는 학생보다/, (v, t, p, m) => fruit(p)[m[1]] - fruit(p)[m[2]]],
    ['과일의 학생 수 차이는', (v, t, p) => Math.max(...Object.values(fruit(p))) - Math.min(...Object.values(fruit(p)))],
    ['두 번째로 많은 학생이', (v, t, p) => { const f = Object.values(fruit(p)).sort((a, b) => b - a); return f[0] - f[1]; }],
    [/^조사한 학생은 모두 \d+명이에요\. 표에서/, (v, t, p) => hidden(p, v[0])],
    [/두 반에서 ([가-힣]+?)[을를] 좋아하는 학생은 모두/, (v, t, p, m) => { const r = table(p.pic), i = r[0].indexOf(m[1]); return i > 0 ? sum(r.slice(1).map(x => x[i])) : sum(r.find(x => x[0] === m[1]).slice(1)); }],
    ['나머지는 겨울이에요', v => { const a = [...v.slice(0, 3), v[3] - v[0] - v[1] - v[2]]; return Math.max(...a) - Math.min(...a); }], ['하나가 학생', v => v[0] * (v[1] + v[2] + v[3])],
    ['과일별로 좋아하는 학생 수를', v => find(0, v[3], x => v[2] + (v[2] + v[0]) + v[2] * v[1] + x === v[3])],
    ['봄, 여름, 가을 중에서', (v, t) => { const s = find(0, v[0], x => x + x + v[2] + v[1] === v[0]); return /봄을 고른/.test(t) ? s + v[2] : s; }],
    ['고리를 던져', v => find(0, v[2], x => x * v[1] + (v[2] - x) * v[0] === v[3])],
  ],
  'g2-pattern': [
    [/^규칙을 찾아 다음 수를/, v => nthOf(v, v.length + 1)],
    ['다음에 올 것을', (v, t, p) => { const e = texts(p.pic).map(x => x.t).filter(x => x !== '❓'), c = cycle(e); return c[e.length % c.length]; }],
    [/(덧셈|곱셈)표에서 \?/, (v, t, p, m) => { const r = table(p.pic), y = r.findIndex(x => x.includes('?')), x = r[y].indexOf('?'); return m[1] === '덧셈' ? +r[y][0] + +r[0][x] : r[y][0] * r[0][x]; }],
    ['같은 달에서', v => range(1, 31, d => (d - v[0]) % 7 === 0)[v[1] - 1]],
    ['번째에 올 모양', (v, t) => { const c = cycle([...t.split('…')[0].trim()]); return c[(v[0] - 1) % c.length]; }],
    [/^규칙을 찾아 □에 알맞은 수를 써 보세요\. \/ ([\d, ]+), □$/, v => { const d = v.slice(1).map((x, i) => x - v[i]); return v[v.length - 1] + d[d.length - 1] + step(d); }],
    ['부터 9단까지의 곱셈표에서', v => sum(range(1, 9).map(a => cnt(1, 9, b => a * b === v[2])))],
    [/^\S+ \S+ .*…? ?이 규칙으로 \d+개를 늘어놓으면 (\S+?)[은는] /, (v, t, p, m) => { const c = cycle(t.split('…')[0].trim().split(' ')); return cnt(0, v[0] - 1, i => c[i % c.length] === m[1]); }],
    [/^규칙을 찾아 \d+번째 수를/, v => { const a = v.slice(1, -1), d = a.slice(1).map((x, i) => x - a[i]); let x = a[0]; if (d.every((y, i) => i < 2 || y === d[i - 2])) { for (let k = 1; k < v[0]; k++) x += d[(k - 1) % 2]; return x; } const dd = step(d); for (let k = 1, s = d[0]; k < v[0]; k++, s += dd) x += s; return x; }],
    ['쌓기나무를 첫째에 1개', v => { const [a, b] = v.slice(-2), tri = k => sum(range(1, k)); return tri(a) - tri(b); }],
    [/(?:처럼 (?:일정하게 )?커|의 규칙으로).*번째 수는/, v => nthOf(v.slice(0, -1), v[v.length - 1])],
  ],
};
module.exports = { units, hands, clock, DAY, hue, step, nthOf, hidden, ruler, cycle, times };
