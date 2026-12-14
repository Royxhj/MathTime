// 초등 문제를 다시 풀어 답을 비교한다. 문제를 만든 계산식 대신 하나씩 세기, 차례로 넣어 보기, 그림 읽기로 푼다
// `node tests/run.js --solve`로 실행하면 아직 다시 풀지 못하는 문제도 보여 준다
const { read, vals, differ } = require('./tool');
const { review, badLesson } = require('./steps');
const COMMON = require('./common'), MORE = require('./more');
const SOLVE = Object.assign({}, ...[2, 3, 4, 5, 6].map(g => require(`./g${g}`).units));
const ACAD = require('./acad').units; // 학원 심화+ 문제를 다시 푸는 방법 (먼저 살펴본다)
const CONCEPT = /설명(으로|을)|알맞은 (것|단위)|분류 기준|기준으로 분류/;
const skel = t => t.replace(/\d+(\.\d+)?/g, '#').replace(/(십이|십일|[삼사오육칠팔구십])각/g, '○각').replace(/[^\x00-\x7F가-힣㄰-㆏]/g, '').slice(0, 60);
module.exports = function solveAll(units, fail, verbose) {
  const count = { n: 0 }; // 다시 계산한 풀이 식의 수
  const used = new Set(), left = new Map(), n = { all: 0, done: 0, concept: 0 };
  // 문제 글에 맞는 방법 가운데 실제로 풀 수 있는 첫 번째 방법을 쓴다
  const solve = (list, t, p) => { for (const s of list) { const m = typeof s[0] === 'string' ? (t.includes(s[0]) ? [s[0]] : null) : t.match(s[0]); if (!m) continue; try { const e = s[1](vals(t), t, p, m); if (e !== undefined) return { s, why: differ(p, e) }; } catch (x) { return { s, why: `풀지 못했어요: ${x.message}` }; } } return null; };
  const gen = (id, where, f, times) => {
    for (let k = 0; k < times; k++) {
      let p; try { p = f(); } catch (e) { fail(where, '만들다가 오류 ' + e.message); return; }
      const t = read(p.q), h = solve([...(where.includes('학원 심화+') ? ACAD[id] || [] : []), ...MORE, ...(SOLVE[id] || []), ...COMMON], t, p);
      n.all++;
      // 정답을 썼는데 실수라고 하면 안 된다
      if (/^(number|fraction|mixed)$/.test(p.type) && MT.why({ ...p, uid: id }, p.answer)) fail(`${where} 실수 알려 주기`, `정답인데 실수라고 해요 | ${t.slice(0, 120)}`);
      try { for (const [name, x] of review(p, count)) fail(`${where} 풀이`, `${name} | ${x} ← ${t.slice(0, 120)}`); } catch (e) { fail(`${where} 풀이`, `검사하다가 오류 | ${e.message} ← ${t.slice(0, 120)}`); }
      if (h) { n.done++; used.add(h.s); if (h.why) fail(`${where} 다시 풀기 (${String(h.s[0]).slice(0, 30)})`, `답이 달라요 | ${h.why} ← ${t.slice(0, 260)}`); continue; }
      if (p.choices && CONCEPT.test(t)) { n.concept++; continue; }
      left.set(`${where} ${skel(t)}`, `${where}: ${t}`);
    }
  };
  for (const u of units) {
    const bodies = MT.units[u.id].learn.map(s => [s.title, String(typeof s.body === 'function' ? s.body() : s.body)]);
    if (!bodies.some(b => b[1].includes('class="example"'))) fail(`${u.id} 개념`, '차근차근 푸는 예제가 없어요');
    if (!bodies.some(b => b[1].includes('class="bad"') || /안 돼요/.test(b[0]))) fail(`${u.id} 개념`, '자주 하는 실수(틀린 풀이와 바른 풀이 비교)가 없어요');
    if (!bodies.some(b => /<svg|<table/.test(b[1]))) fail(`${u.id} 개념`, '그림이 없어요');
    for (const s of MT.units[u.id].learn) { const e = badLesson(typeof s.body === 'function' ? s.body() : s.body, count, s.title); if (e) fail(`${u.id} 개념 '${s.title}'`, e); }
    for (let lv = 0; lv < 5; lv++) gen(u.id, `${u.id} ${lv + 1}단계`, () => MT.units[u.id].problem(lv), 250);
    gen(u.id, `${u.id} 도전`, MT.challenge[u.id], 150);
    MT.hard[u.id].forEach((f, i) => gen(u.id, `${u.id} 심화 ${i + 1}번`, f, 200));
    MT.top[u.id].forEach((f, i) => gen(u.id, `${u.id} 최상위 ${i + 1}번`, f, 200));
    (MT.acad[u.id] || []).forEach((f, i) => gen(u.id, `${u.id} 학원 심화 ${i + 1}번`, f, 300));
    (MT.acad2[u.id] || []).forEach((f, i) => gen(u.id, `${u.id} 학원 심화+ ${i + 1}번`, f, 300));
    for (const s of [...(SOLVE[u.id] || []), ...(ACAD[u.id] || [])]) if (!used.has(s)) fail(`${u.id} 다시 풀기`, `맞는 문제가 없어요: ${s[0]}`);
  }
  if (units.length > 30) for (const s of [...MORE, ...COMMON]) if (!used.has(s)) fail('다시 풀기', `맞는 문제가 없어요: ${s[0]}`);
  if (verbose) { console.log(`\n아직 다시 풀지 못하는 문제 ${left.size}가지`); for (const x of left.values()) console.log(' · ' + x.slice(0, 190)); }
  const whyOk = require('./why')(fail);
  const pct = x => `${Math.round((x / n.all) * 1000) / 10}%`, rest = n.all - n.done - n.concept;
  return `다시 푼 문제 ${n.done.toLocaleString('ko-KR')}개 ${pct(n.done)}, 개념 고르기 ${pct(n.concept)}, 다시 풀지 못한 문제 ${rest.toLocaleString('ko-KR')}개 ${pct(rest)}, 다시 계산한 풀이 식 ${count.n.toLocaleString('ko-KR')}개, 실수 알려 주기 ${whyOk}가지`;
};
