// 문제 자동 검사. 설치할 것 없이 `node tests/run.js`로 실행한다. 문제가 있으면 내용을 보여 주고 실패(종료 코드 1)로 끝난다.
// 화면(버튼, 저장 등)은 검사하지 않는다. 화면은 브라우저에서 직접 확인해야 한다
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const errors = new Map();
// 같은 오류는 한 번만 보여 주고 횟수를 센다
const fail = (where, what) => { const k = `${where}: ${what}`; const e = errors.get(where + what.split('|')[0]); if (e) e.n++; else errors.set(where + what.split('|')[0], { k, n: 1 }); };
const section = (name, f) => { const t = Date.now(), before = errors.size, info = f(); console.log(`${errors.size === before ? '✅' : '❌'} ${name}${info ? ` (${info})` : ''} ${Date.now() - t}ms`); };

// ---------- 파일: index.html, sw.js, 버전 ----------
const html = read('index.html'), sw = read('sw.js');
const scripts = [...html.matchAll(/src="(js\/[^"?]+)\?v=(\d+)"/g)].map(m => [m[1], m[2]]);
section('파일과 버전', () => {
  const styles = [...html.matchAll(/href="(css\/[^"?]+)\?v=(\d+)"/g)].map(m => [m[1], m[2]]);
  const vs = new Set([...scripts, ...styles].map(x => x[1])), cache = (sw.match(/mathtime-v(\d+)/) || [])[1];
  if (vs.size !== 1 || !vs.has(cache)) fail('버전', `index.html의 ?v=${[...vs].join(', ')}와 sw.js의 v${cache}가 같아야 해요`);
  for (const [f] of [...scripts, ...styles]) { if (!fs.existsSync(path.join(ROOT, f))) fail(f, '파일이 없어요'); if (!sw.includes(`"${f}"`)) fail(f, 'sw.js 목록에 없어서 인터넷 없이 쓸 수 없어요'); }
  for (const m of sw.matchAll(/"((?:js|css|icons)\/[^"]+)"/g)) if (!fs.existsSync(path.join(ROOT, m[1]))) fail(m[1], 'sw.js 목록에 있지만 파일이 없어요');
  const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of walk('js')) if (f.endsWith('.js') && !scripts.some(s => s[0] === f)) fail(f, 'index.html에서 불러오지 않아요');
  for (const [f] of scripts) try { new vm.Script(read(f), { filename: f }); } catch (e) { fail(f, '문법 오류 ' + e.message); }
  return `${scripts.length}개, v${cache}`;
});

// ---------- 문제 불러오기 (화면이 있어야 하는 파일은 뺀다) ----------
global.window = global;
const SCREEN = new Set(['js/store.js', 'js/fx.js', 'js/badges.js', 'js/drill.js', 'js/extras.js', 'js/room.js', 'js/events.js', 'js/keep.js', 'js/prep.js', 'js/app.js']);
for (const [f] of scripts) if (!SCREEN.has(f)) try { vm.runInThisContext(read(f), { filename: f }); } catch (e) { fail(f, '불러오지 못했어요 ' + e.message); }
if (typeof MT === 'undefined' || !MT.curriculum) { console.log('문제를 불러오지 못했어요', [...errors.values()].map(e => e.k)); process.exit(1); }
const units = MT.curriculum.flatMap(g => g.semesters.flatMap(s => s.units.map(u => ({ ...u, grade: g.grade }))));

// ---------- 문제 하나 검사 ----------
const BAD = /undefined|NaN|Infinity|\[object|\bnull\b/;
const plain = h => String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/?span[^>]*>|<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// 조사가 앞말의 받침과 맞지 않는 곳을 찾는다 (가을, 마을처럼 조사가 아닌 글자는 뺀다)
const bat = c => (c.charCodeAt(0) - 0xac00) % 28 > 0;
const wrongJosa = t => {
  for (const m of t.matchAll(/([가-힣]+)([가-힣])(를|을|와|은|는)(?=[\s.,?!)]|$)/g)) {
    const w = m[1] + m[2] + m[3], b = bat(m[2]);
    if ((m[3] === '를' || m[3] === '와') && b) return w;
    if (m[3] === '을' && !b && !/(가을|마을|고을|노을|저을)$/.test(w)) return w;
    if (m[3] === '은' && !b && !/(나은|이은|지은|가은|하은|다은)$/.test(w)) return w;
    if (m[3] === '는' && b && /(도형|모양|꼭짓점|모서리|면|각형|기둥|뿔|원|점|길이|넓이|부피|사람|동생|연필|구슬|사탕|책)는$/.test(w)) return w;
  }
  return null;
};
let made = 0;
function check(where, p) {
  made++;
  const all = [p.q, p.pic, p.hint, ...(p.steps || []), ...(p.choices || [])].join(' ');
  if (BAD.test(all)) return fail(where, `이상한 글자 | ${(all.match(/.{30}(undefined|NaN|Infinity|\[object|\bnull\b).{10}/) || [''])[0]}`);
  if (!plain(p.q)) return fail(where, '문제 글이 없어요');
  if (!p.hint || !(p.steps || []).length) return fail(where, '힌트나 풀이가 없어요');
  const mid = /^m\d-/.test(where); // 음수 답은 중학교에만 있다
  const num = x => Number.isFinite(x) && (mid || x >= 0);
  if (!mid && /^g\d-/.test(where)) {
    const words = [p.q, p.hint, ...(p.steps || []), ...(p.choices || [])].map(plain), minus = words.join(' | ').match(/.{0,30}(?:^|[^\d.)\s가-힣a-zA-Z~])-\d.{0,20}|.{0,30}[가-힣,(=] ?-\d.{0,20}/);
    if (minus) return fail(where, `초등 문제에 음수가 있어요 | ${minus[0]}`);
    for (const t of words) { const j = wrongJosa(t); if (j) return fail(where, `조사가 맞지 않아요: ${j} | ${t.slice(0, 80)}`); }
  }
  if (mid) {
    if (!p.steps.some(x => x.includes('<b>'))) return fail(where, `풀이에 답 표시가 없어요 | ${plain(p.q).slice(0, 60)}`);
    if (/[{}^]/.test([p.q, p.hint, ...p.steps, ...(p.choices || [])].join(' ').replace(/<svg[\s\S]*?<\/svg>/g, ''))) return fail(where, `바뀌지 않은 수식이 있어요 | ${[p.q, p.hint, ...p.steps].join(' ').slice(0, 160)}`);
    if (/[-](?=\d)|\+ −|− −|[×÷] −/.test([p.q, ...p.steps].map(plain).join(' | '))) return fail(where, `음수 표시가 이상해요 | ${[p.q, ...p.steps].map(plain).join(' | ').match(/.{0,40}([-](?=\d)|\+ −|− −|[×÷] −).{0,20}/)[0]}`);
    const one = [p.q, p.hint, ...p.steps, ...(p.choices || [])].join(' | ').replace(/<svg[\s\S]*?<\/svg>/g, '').match(/.{0,30}(?:^|[^\d.>])1<i class="v">.{0,20}/);
    if (one) return fail(where, `1을 빼고 써야 해요 | ${one[0]}`);
    if (p.type === 'multi' && p.labels && p.labels.length !== p.answer.length) return fail(where, '칸 이름의 수가 달라요');
    const box = (p.pic || '').match(/viewBox="0 0 ([\d.-]+) ([\d.-]+)"/);
    if (p.pic && box && !(box[1] > 0 && box[2] > 0 && box[1] <= 460 && box[2] <= 380)) return fail(where, `그림 크기가 이상해요 | ${box[0]}`);
  }
  if (p.type === 'number') { if (!num(p.answer)) return fail(where, `답이 이상해요 | ${p.answer} ${plain(p.q).slice(0, 80)}`); if (String(p.answer).length > 14) return fail(where, `답의 소수가 너무 길어요 | ${p.answer}`); } else if (p.type === 'choice') {
    if (!(p.choices.length >= 2 && Number.isInteger(p.answer) && p.answer >= 0 && p.answer < p.choices.length)) return fail(where, '보기나 정답 번호가 이상해요');
    if (new Set(p.choices).size !== p.choices.length) return fail(where, `똑같은 보기가 있어요 | ${p.choices.map(plain).join(', ').slice(0, 80)}`);
  } else if (p.type === 'multi') { if (!(p.fields.length === p.answer.length && p.answer.every(num))) return fail(where, '여러 칸 답이 이상해요'); } else if (p.type === 'fraction' || p.type === 'mixed') { if (!p.answer.every(x => Number.isInteger(x) && (mid || x >= 0)) || !p.answer[p.answer.length - 1]) return fail(where, `분수 답이 이상해요 | ${p.answer}`); } else return fail(where, `모르는 문제 종류 | ${p.type}`);
}
const tryGen = (where, gen) => { try { return gen(); } catch (e) { fail(where, '만들다가 오류 ' + e.message); return null; } };
const key = p => [plain(p.q), p.pic || '', (p.choices || []).slice().sort().join(), JSON.stringify(p.choices ? p.choices[p.answer] : p.answer)].join('|');
// n번 만들어 검사하고, 서로 다른 문제가 least개보다 적으면 알린다
function run(where, gen, n, least) { const kinds = new Set(); for (let k = 0; k < n; k++) { const p = tryGen(where, gen); if (!p) { if (gen.canFail) continue; return; } check(where, p); if (kinds.size < least) kinds.add(key(p)); } if (kinds.size < least) fail(where, `서로 다른 문제가 ${kinds.size}개뿐이에요 (${least}개 이상이어야 해요)`); }

section('단원과 개념 설명', () => {
  const low = units.filter(u => u.grade < 7).length;
  if (low !== 60) fail('단원', `초등 단원은 60개여야 하는데 ${low}개예요`);
  if (units.some(u => (u.grade > 6) !== /^m\d-/.test(u.id) || (u.grade > 6 && +u.id[1] !== u.grade - 6))) fail('단원', '중학교 단원의 id와 학년이 맞지 않아요');
  if (MT.curriculum.some(g => g.grade < 2 || g.grade > 9)) fail('단원', '초등 2학년부터 중3까지만 있어야 해요');
  for (const u of units) { const d = MT.units[u.id]; if (!d || !(d.learn || []).length) { fail(u.id, '개념 설명이 없어요'); continue; } d.learn.forEach((s, i) => { const b = tryGen(`${u.id} 개념 ${i + 1}장`, () => (typeof s.body === 'function' ? s.body() : s.body)); if (!b || BAD.test(b + s.title)) fail(`${u.id} 개념 ${i + 1}장`, '내용이 없거나 이상한 글자가 있어요'); }); }
  return `${units.length}단원`;
});
section('기본 문제 (단원마다 5단계)', () => { const a = made; for (const u of units) for (let lv = 0; lv < 5; lv++) run(`${u.id} ${lv + 1}단계`, () => MT.units[u.id].problem(lv), 300, 15); return `${made - a}문제`; });
section('도전·심화·최상위·학원 심화', () => {
  const a = made; let t = 0;
  for (const u of units) {
    if (MT.challenge[u.id]) run(`${u.id} 도전`, MT.challenge[u.id], 150, 3); else fail(u.id, '도전 문제가 없어요');
    if ((MT.hard[u.id] || []).length < 3) fail(u.id, '심화 틀이 3개보다 적어요');
    if ((MT.top[u.id] || []).length < 5) fail(u.id, '최상위 틀이 5개보다 적어요');
    (MT.hard[u.id] || []).forEach((g, i) => { t++; run(`${u.id} 심화 ${i + 1}번`, g, 200, 8); });
    (MT.top[u.id] || []).forEach((g, i) => { t++; run(`${u.id} 최상위 ${i + 1}번`, g, 200, 8); });
    if (u.grade <= 6 && ((MT.acad || {})[u.id] || []).length < 2) fail(u.id, '학원 심화 틀이 2개보다 적어요');
    ((MT.acad || {})[u.id] || []).forEach((g, i) => { t++; run(`${u.id} 학원 심화 ${i + 1}번`, g, 200, 8); });
    if (u.grade <= 6 && ((MT.acad2 || {})[u.id] || []).length < 2) fail(u.id, '더 어려운 학원 심화 틀이 2개보다 적어요');
    ((MT.acad2 || {})[u.id] || []).forEach((g, i) => { t++; run(`${u.id} 학원 심화+ ${i + 1}번`, g, 200, 8); });
  }
  return `틀 ${t}개, ${made - a}문제`;
});

// 그림: 규칙이 모두 쓰이는지, 크기가 알맞은지, 문제에 없는 답이 그림에 적혀 있지 않은지
section('최상위·학원 심화 그림', () => {
  let pics = 0;
  for (const [all, banks] of [[MT.topPics, [MT.top, MT.hard]], [MT.acadPics, [MT.acad, MT.acad2]]]) for (const [id, rules] of Object.entries(all)) {
    const used = new Set();
    for (const g of banks.flatMap(b => b[id] || [])) for (let k = 0; k < 80; k++) {
      const p = tryGen(id, g); if (!p) break;
      const t = plain(p.q), e = rules.find(x => x[0].test(t)); if (!e) continue;
      if (p.pic) used.add(e); else continue;
      pics++;
      const m = p.pic.match(/viewBox="0 0 ([\d.-]+) ([\d.-]+)"/), where = `${id} 그림 ${e[0].source}`;
      if (!m || !(m[1] > 0 && m[2] > 0 && m[1] <= 420 && m[2] <= 330)) fail(where, `그림 크기가 이상해요 | ${m && m[0]}`);
      const inPic = [...p.pic.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(x => x[1]).join(' ').match(/\d+(\.\d+)?/g) || [], inQ = t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) || [];
      if (p.type === 'number' && inPic.includes(String(p.answer)) && !inQ.includes(String(p.answer)) && !/시계|눈금|방향을 바꾸어|1개씩 늘려|성냥개비|쌓기나무를 첫째|작은 삼각형/.test(t)) fail(where, `답이 그림에 적혀 있어요 | ${p.answer}`);
      if (/그림으로 확인해요/.test(p.steps[0])) fail(where, '풀이 그림이 첫 단계에 있어서 힌트로 나와요');
    }
    for (const e of rules) if (!used.has(e)) fail(`${id} 그림 ${e[0].source}`, '한 번도 쓰이지 않았어요');
  }
  return `${pics}장`;
});

// 학원 문제 푸는 방법과 서술형 연습: 방법마다 맞는 문제가 있는지, 서술형 빈칸의 답이 풀이 식과 맞는지
section('푸는 방법·서술형', () => {
  const elem = units.filter(u => u.grade < 7), hit = new Map(MT.strategies.map(s => [s, 0]));
  let blanks = 0, probs = 0;
  for (const u of elem) for (const b of [MT.acad2, MT.acad, MT.top, MT.hard]) for (const g of (b[u.id] || [])) for (let k = 0; k < 6; k++) {
    const p = tryGen(u.id, g); if (!p) break;
    const s = MT.strategyOf(p); if (s) hit.set(s, hit.get(s) + 1);
    const cuts = p.steps.filter(x => !/<svg/.test(x)).map(MT.writeCut).filter(Boolean);
    if (cuts.length < 2) continue;
    probs++;
    for (const [a, v] of cuts) {
      blanks++;
      // 빈칸 앞의 식을 계산하면 빈칸의 값이 나와야 한다 (계산할 수 있는 식만)
      const e = a.replace(/(\d),(?=\d{3})/g, '$1').replace(/=\s*$/, '').split(/[=:→,]/).pop().replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/[^\d+\-*/(). ]/g, '').trim();
      if (/^[\d.]+( *[+\-*/] *[\d.(]+[\d.)]*)+$/.test(e)) { let r; try { r = Function('return ' + e)(); } catch { continue; } if (Number.isFinite(r) && Math.abs(r - Number(v.replace(/,/g, ''))) > 1e-6 && !/[가-힣]\s*[\d.]+\s*[+\-*/]/.test(a.split('=').slice(-2)[0])) fail(`${u.id} 서술형 빈칸`, `식과 빈칸이 달라요 | ${a}[${v}] (식: ${e} = ${r})`); }
    }
  }
  for (const [s, c] of hit) if (c < 5) fail(`푸는 방법 ${s.name}`, `맞는 문제가 ${c}개뿐이에요`);
  return `방법 ${hit.size}가지, 서술형 ${probs}문제·빈칸 ${blanks}개`;
});

// ---------- 경시: 문제 글과 그림만 보고 다른 방법으로 다시 풀어 답을 비교한다 ----------
const nums = t => (t.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const raw = p => String(p.q).replace(/<(?!br)[^>]+>/g, '');
const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])));
const right = p => (p.choices ? p.choices[p.answer] : p.answer);
// [문제 글에 들어 있는 말, (문제, 글, 숫자들) => 다시 푼 답 (배열이면 가능한 답 모두)]
const SOLVE = [
  ['비밀번호가 있어요', p => { const cl = raw(p).split('<br>').filter(x => x.startsWith('·')).map(x => ({ g: x.match(/· (\d) (\d) (\d)/).slice(1).map(Number), h: +((x.match(/자리까지 맞은 숫자 (\d)개/) || [])[1] || 0), n: +((x.match(/자리가 틀린 것 (\d)개/) || [])[1] || 0) })), out = [];
    for (let v = 100; v < 1000; v++) { const c = String(v).split('').map(Number); if (new Set(c).size === 3 && cl.every(({ g, h, n }) => { let a = 0, b = 0; g.forEach((x, i) => { if (c[i] === x) a++; else if (c.includes(x)) b++; }); return a === h && b === n; })) out.push(v); } return out; }],
  ['굵은 선으로 나눈 2×2칸', p => { const g = Array.from({ length: 4 }, () => Array(4).fill(0)); let star = null; for (const m of p.pic.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)) { const j = Math.floor(m[1] / 45), i = Math.floor(m[2] / 45); if (m[3] === '★') star = [i, j]; else g[i][j] = +m[3]; }
    const rows = perms([1, 2, 3, 4]), out = new Set(); for (const a of rows) for (const b of rows) { if (![a, b].every((r, i) => r.every((v, j) => !g[i][j] || g[i][j] === v)) || a.some((v, j) => v === b[j]) || new Set([a[0], a[1], b[0], b[1]]).size < 4) continue; for (const c of rows) for (const d of rows) { const f = [a, b, c, d]; if (!f.every((r, i) => r.every((v, j) => !g[i][j] || g[i][j] === v)) || new Set([c[0], c[1], d[0], d[1]]).size < 4) continue; if ([0, 1, 2, 3].every(j => new Set(f.map(r => r[j])).size === 4)) out.add(f[star[0]][star[1]]); } } return [...out]; }],
  ['딱 한 명만 거짓말', p => { const says = [...raw(p).matchAll(/<br>([가-힣]+): "([^"]+)"/g)].map(m => [m[1], m[2]]), who = says.map(x => x[0]); return who.filter(c => says.filter(([me, t]) => { const ok = t.startsWith('나는') ? c !== me : t.includes('않았') ? !t.startsWith(c) : t.startsWith(c); return !ok; }).length === 1); }],
  ['아래로 내려간 쪽이 더 무거워요', (p, t) => { const e = [...p.pic.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => [+m[1], m[2]]), pairs = []; for (let i = 0; i < e.length; i += 2) pairs.push([e[i], e[i + 1]].sort((a, b) => b[0] - a[0]).map(x => x[1])); // 아래에 있는(y가 큰) 쪽이 무겁다
    const k = t.includes('둘째로') ? 1 : 2; return [...new Set(perms(p.choices).filter(o => pairs.every(([h, l]) => o.indexOf(h) < o.indexOf(l))).map(o => o[k]))]; }],
  // 그림에 그린 개수가 문제의 개수와 같은지도 본다
  ['저울이 평평할 때', (p, t, v) => { const rows = [...p.pic.matchAll(/<text[^>]*>((?:[●▲■] ?)+)<\/text>/g)].map(m => m[1].trim().split(' ')).filter((_, i) => i % 2 === 0).map(r => r.length); const want = [v[0], v[2], v[4]]; return want.every((x, i) => x === rows[i]) ? want[0] * want[1] * want[2] : `그림 ${rows}, 글 ${want}`; }],
  ['숫자 피라미드', p => { const v = [...p.pic.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]), topV = +v[0], bottom = v.slice(1), out = []; for (let s = 0; s < 200; s++) { let r = bottom.map(x => (x === '★' ? s : +x)); while (r.length > 1) r = r.slice(1).map((x, i) => x + r[i]); if (r[0] === topV) out.push(s); } return out; }],
  ['같은 그림은 같은 수를', p => { const eq = [...raw(p).matchAll(/(\S+) \+ (\S+)(?: \+ (\S+))? = (\d+|□)/g)].map(m => [[m[1], m[2], m[3]].filter(Boolean).map(x => x.replace(/^.*<br>/, '')), m[4]]), names = [...new Set(eq.flatMap(e => e[0]))], out = new Set(); for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) for (let c = 1; c < 40; c++) { const val = { [names[0]]: a, [names[1]]: b, [names[2]]: c }, sum = e => e[0].reduce((x, n) => x + val[n], 0); if (eq.every(e => e[1] === '□' || sum(e) === +e[1])) out.add(sum(eq.find(e => e[1] === '□'))); } return [...out]; }],
  ['작은 직사각형의 넓이', p => { const [a, b, c] = [...p.pic.matchAll(/<text[^>]*>(\d+)<\/text>/g)].map(m => +m[1]); return (b * c) / a; }],
  ['🚧가 있는 곳은 지나갈 수 없어요', p => { const at = [...p.pic.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>🚧/g)][0].slice(1).map(v => v / 52), c = [...p.pic.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => [m[1] / 52, m[2] / 52]), [s, e] = c; const go = (x, y) => (x > e[0] || y < e[1] || (x === at[0] && y === at[1]) ? 0 : x === e[0] && y === e[1] ? 1 : go(x + 1, y) + go(x, y - 1)); return go(s[0], s[1]); }],
  ['씨름 대회에', (p, t, [n]) => { let left = n, games = 0; while (left > 1) { games += Math.floor(left / 2); left = Math.ceil(left / 2); } return games + (t.includes('3위를 정하는') ? 1 : 0); }],
  ['한 줄로 서 있어요', (p, t, [a, b, c]) => { for (let n = 1; n < 100; n++) if (n - b + 1 - a - 1 === c) return n; return -1; }],
  ['배 한 척으로 강을 건너려고', (p, t, [n, m]) => { let left = n, trips = 0; for (;;) { left -= Math.min(m, left); trips++; if (!left) return trips; left++; trips++; } }],
  ['가벼운 가짜예요', (p, t, [n]) => { const f = [0, 0]; for (let k = 2; k <= n; k++) { f[k] = 99; for (let a = 1; 2 * a <= k; a++) f[k] = Math.min(f[k], 1 + Math.max(f[a], f[k - 2 * a] || 0)); } return f[n]; }],
  ['엘리베이터가 있어요', (p, t, v) => { const [, a, sec, , b] = v; return (sec / (a - 1)) * (b - 1); }],
  ['사람의 구슬이 모두', (p, t) => { const g = [...t.matchAll(/([가-힣]+)에게 (\d+)개/g)].map(m => [m[1], +m[2]]), names = t.match(/^([가-힣]+), ([가-힣]+), ([가-힣]{2})/).slice(1), k = +t.match(/모두 (\d+)개씩/)[1], who = t.match(/처음에 ([가-힣]{2})/)[1]; for (let x = 0; x < 100; x++) { let h = x; g.forEach(([to, n], i) => { if (names[i] === who) h -= n; if (to === who) h += n; }); if (h === k) return x; } return -1; }],
  ['1번 학생은 모든 사물함을', (p, t, [n]) => { const o = Array(n + 1).fill(false); for (let s = 1; s <= n; s++) for (let k = s; k <= n; k += s) o[k] = !o[k]; return o.filter(Boolean).length; }],
  ['끝에 0이 몇 개', (p, t, v) => { let x = 1n; const n = v[3]; for (let k = 2; k <= n; k++) x *= BigInt(k); return String(x).match(/0*$/)[0].length; }],
  ['번 곱한 수의 일의 자리', (p, t, [b, n]) => Number(BigInt(b) ** BigInt(n) % 10n)],
  ['우물 바닥에 달팽이', (p, t, [h, up, down]) => { let at = 0, d = 0; for (;;) { d++; at += up; if (at >= h) return d; at -= down; } }],
  ['연속하는 자연수 2개 이상의 합', (p, t, [s]) => { let c = 0; for (let a = 1; a < s; a++) { let x = a, b = a; while (x < s) x += ++b; if (x === s && b > a) c++; } return c; }],
];
section('경시 (다른 방법으로 다시 풀기)', () => {
  const a = made, hit = new Map();
  const B = MT.contest.BANK;
  for (const band of ['lo', 'hi']) if (B.filter(b => b.bands.includes(band)).length < 20) fail('경시 ' + band, '유형이 20개보다 적어요');
  B.forEach((b, i) => {
    let none = 0, n = 0; const kinds = new Set(), where = `경시 ${i + 1}번 ${b.cat}`;
    for (let k = 0; k < 120; k++) {
      const p = tryGen(where, b.gen); if (!p) { none++; continue; }
      n++; check(where, p); kinds.add(key(p));
      const t = plain(p.q), s = SOLVE.find(x => t.includes(x[0]));
      if (!s) continue;
      hit.set(s[0], (hit.get(s[0]) || 0) + 1);
      let v; try { v = s[1](p, t, nums(t)); } catch (e) { fail(where, `다시 풀지 못했어요 | ${e.message}`); continue; }
      const list = Array.isArray(v) ? v : [v];
      if (list.length !== 1) fail(where, `답이 ${list.length}개예요 | ${list.slice(0, 5)} ${t.slice(0, 100)}`);
      else if (String(list[0]) !== String(right(p))) fail(where, `다시 푼 답 ${list[0]}, 적힌 답 ${right(p)} | ${t.slice(0, 120)}`);
    }
    if (none > 6) fail(where, `문제를 만들지 못한 때가 많아요 | ${none}/120`);
    if (kinds.size < 4) fail(where, `서로 다른 문제가 ${kinds.size}개뿐이에요`);
  });
  for (const s of SOLVE) if (!hit.get(s[0])) fail('다시 풀기', `맞는 문제가 없어요: ${s[0]}`);
  const pic = B.filter(b => { for (let k = 0; k < 8; k++) { const p = b.gen(); if (p && (p.pic || /<svg|<table/.test(p.q))) return true; } return false; }).length;
  return `유형 ${B.length}개, 다시 풀어 본 유형 ${hit.size}개, 그림 있는 유형 ${pic}개, ${made - a}문제`;
});

// ---------- 초등: 문제 글과 그림만 보고 다른 방법으로 다시 푼다 (tests/elem) ----------
section('초등 (다시 풀어서 답 비교하기)', () => { const low = units.filter(u => u.grade < 7), info = require('./elem')(low, fail, process.argv.includes('--solve')); return info; });

// ---------- 중학교: 문제의 식을 읽고, 적힌 답을 넣어서 맞는지 확인한다 ----------
const FRAC = /<span class="frac"><span class="fn">((?:(?!<span class="frac">)[\s\S])*?)<\/span><span class="fd">((?:(?!<span class="frac">)[\s\S])*?)<\/span><\/span>/;
// 화면에 쓰는 수식을 계산할 수 있는 식으로 바꾼다
function toJs(h) {
  let s = String(h).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
  s = s.replace(/<span class="root">√<span>((?:(?!<\/span>)[\s\S])*)<\/span><\/span>/g, 'sqrt[$1]').replace(/<i class="v">([a-z]+)<\/i>/g, (m, w) => [...w].join('*')).replace(/<sup>(.*?)<\/sup>/g, '**($1)').replace(/<\/?b>/g, '');
  while (FRAC.test(s)) s = s.replace(FRAC, '(($1)/($2))');
  return s.replace(/²/g, '**(2)').replace(/³/g, '**(3)').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/')
    .replace(/(\d|\))\s*(?=[a-z(])/g, '$1*').replace(/([a-z])\s*(?=\()/g, (m, c, i, all) => (all.slice(Math.max(0, i - 3), i + 1) === 'sqrt' ? m : `${c}*`)).replace(/([a-z])(?=sqrt)/g, '$1*').replace(/(\d|\)|\])\s*(?=sqrt)/g, '$1*').replace(/\](?=[\d(a-z])/g, ']*').replace(/(sin|cos|tan) (\d+)°/g, (m, f, d) => `Math.${f}(${d}*${Math.PI / 180})`)
    .replace(/\*\*\*/g, '**').replace(/\*\*\*/g, '**').replace(/sqrt\[/g, 'Math.sqrt(').replace(/\]/g, ')').replace(/\[/g, '(')
    .replace(/(^|[(=<>≤≥,]\s*)-((?:\d+(?:\.\d+)?|\([^()]*\)|[a-z])\*\*)/g, '$1-1*$2');
}
const ev = (e, v = {}) => { const js = toJs(e); if (/[^\d\s.()+\-*/a-zMsqrth]/.test(js)) throw new Error('읽지 못한 글자 ' + js); return Function(...Object.keys(v), `"use strict";return (${js})`)(...Object.values(v)); };
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const OP = { '<': (a, b) => a < b - 1e-9, '>': (a, b) => a > b + 1e-9, '≤': (a, b) => a <= b + 1e-9, '≥': (a, b) => a >= b - 1e-9 };
const ansOf = p => (p.type === 'fraction' ? p.answer[0] / p.answer[1] : p.answer);
const holds = (eq, v) => { const [l, r] = eq.split(' = '); return near(ev(l, v), ev(r, v)); };
const X = '<i class="v">x</i>', PT = [0.7, -1.3, 2.4, 5.1];
// 이름, 문제 글 모양(html), (문제, 찾은 것) => 맞으면 true
const VERIFY = [
  ['방정식', /^방정식 (.+?)[를을] 푸세요\.$/, (p, m) => holds(m[1], { x: ansOf(p) })],
  ['연립방정식', /^다음 연립방정식을 푸세요\.<br>· (.+?)<br>· (.+)$/, (p, m) => [m[1], m[2]].every(e => holds(e, { x: p.answer[0], y: p.answer[1] }))],
  ['부등식', /^부등식 (.+?) (&lt;|&gt;|≤|≥) (.+?)[를을] 푸세요\.$/, (p, m) => {
    const un = s => s.replace('&lt;', '<').replace('&gt;', '>'), c = p.choices[p.answer].replace(/<\/?i[^>]*>/g, '').match(/^x (&lt;|&gt;|≤|≥) (.+)$/), v = ev(c[2]);
    return [v - 3, v - 0.01, v, v + 0.01, v + 3].every(x => OP[un(m[2])](ev(m[1], { x }), ev(m[3], { x })) === OP[un(c[1])](x, v));
  }],
  ['일차식', /^(?!.*(?:어떤|□))(.+?)[를을] 간단히 했을 때, .+$/, p => { const m = p.q.match(/^(.+?)[를을] 간단히 했을 때, (.+)$/);
    return PT.every((x, i) => { const y = PT[(i + 1) % 4], v = ev(m[1], { x, y }); if (!p.labels) { const y2 = ev(m[1], { x: x + 1, y }); return near(y2 - v, ansOf(p)); }
      const t = p.labels.map(l => l.replace(/<[^>]+>/g, '')).map(l => (l.startsWith('x²의') ? x * x : l.startsWith('x의') ? x : l.startsWith('y의') ? y : 1)); return near(v, p.answer.reduce((a, c, k) => a + c * t[k], 0)); }); }],
  ['계산', /^(?:(?:곱셈 공식|인수분해)[를을] 이용해 )?(.+?)[를을] (?:분배법칙을 이용해 )?계산하세요\.$/, (p, m) => (/…/.test(m[1]) ? null : near(ev(m[1]), ansOf(p)))],
  ['식의 값', new RegExp(`^${X} = ([−\\d.]+)일 때, (.+)의 값을 구하세요\\.$`), (p, m) => near(ev(m[2], { x: ev(m[1]) }), ansOf(p))],
  ['거듭제곱', /^([^가-힣]+)의 값을 구하세요\.$/, (p, m) => near(ev(m[1]), ansOf(p))],
];
section('중학교 (답을 넣어서 확인하기)', () => {
  const hit = new Map(); let n = 0;
  for (const u of units.filter(x => x.grade > 6)) for (let lv = 0; lv < 5; lv++) for (let k = 0; k < 120; k++) {
    const p = tryGen(u.id, () => MT.units[u.id].problem(lv)); if (!p) break;
    for (const [name, re, f] of VERIFY) {
      const m = p.q.match(re); if (!m) continue;
      let ok; try { ok = f(p, m); } catch (e) { fail(`${u.id} 확인(${name})`, `식을 읽지 못했어요 | ${e.message} ${plain(p.q).slice(0, 90)}`); break; }
      if (ok === null) break;
      n++; hit.set(name, (hit.get(name) || 0) + 1);
      if (!ok) fail(`${u.id} 확인(${name})`, `답이 맞지 않아요 | ${plain(p.q).slice(0, 120)} → ${JSON.stringify(p.answer)}`);
      break;
    }
  }
  for (const [name] of VERIFY) if (!hit.get(name)) fail('중학교 확인', `맞는 문제가 없어요: ${name}`);
  return [...hit].map(([a, b]) => `${a} ${b}`).join(', ');
});

section('캐릭터 그림', () => { let n = 0; for (const k of ['bird', 'dino', 'cat', 'dog', 'sea', 'plant', 'bug', 'frog', 'horse']) { const set = new Set(); for (let i = 0; i < 14; i++) { const s = MT.petArt(k, i, 0.5); n++; set.add(s); if (BAD.test(s)) fail(`${k} ${i + 1}단계`, '그림에 이상한 글자가 있어요'); } if (set.size !== 14) fail(k, '똑같이 생긴 단계가 있어요'); } return `${n}장`; });

console.log(`\n문제 ${made.toLocaleString('ko-KR')}개를 검사했어요.`);
if (errors.size) { console.log(`❌ 고칠 것 ${errors.size}가지`); for (const { k, n } of errors.values()) console.log(` - ${k}${n > 1 ? ` (같은 오류 ${n}번)` : ''}`); process.exit(1); }
console.log('✅ 모두 괜찮아요!');
