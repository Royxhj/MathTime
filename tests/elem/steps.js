// 초등 문제의 풀이와 힌트를 검사한다
// 1) 풀이에 적힌 식(3 × 4 = 12, 17 ÷ 5 = 3 … 2, 1/2 > 1/3)을 모두 다시 계산한다
// 2) 풀이에서 굵게 쓴 마지막 답이 정답과 같은지, 단위도 같은지 본다
// 3) 힌트가 답을 미리 알려 주지 않는지 본다
const { read, vals, near, calc, value } = require('./tool');

// 길이, 들이, 무게, 시간은 가장 작은 단위로 바꾼 값으로도 비교한다
const SIZE = { mm: ['길이', 1], cm: ['길이', 10], m: ['길이', 1000], km: ['길이', 1e6], mL: ['들이', 1], L: ['들이', 1000], g: ['무게', 1], kg: ['무게', 1000], t: ['무게', 1e6], 초: ['시간', 1], 분: ['시간', 60], 시간: ['시간', 3600], 일: ['날', 1], 주: ['날', 7], 주일: ['날', 7], 개월: ['달', 1], 년: ['달', 12], 'cm²': ['넓이', 1], 'm²': ['넓이', 1e4], 'km²': ['넓이', 1e10], 'cm³': ['부피', 1], 'm³': ['부피', 1e6] };
const UNIT = '(?:[ck]?m[²³]|mm|cm|km|mL|kg|L|m|g|t|°|%|[가-힣]{1,4}(?= ?(?:[-+−×÷=)<>]|$)))';
const NUM = '(?:(?:\\d+ ?)?\\{[^{}가-힣□]+\\/[^{}가-힣□]+\\}|\\d+(?:\\.\\d+)?)';
const SMALL = '(?:km|cm|mm|m|kg|g|t|mL|L|시간|분|초|년|개월|주일|주|일)(?:(?![가-힣a-zA-Z²³])|(?=이에요|예요|이므로|이니까|이고|을|를|은|는))';
// 양 하나: 5, 5 cm, 1 m 20 cm, 2시간 30분
const QTY = `(?:\\d+(?:\\.\\d+)? ?${SMALL}(?: \\d+(?:\\.\\d+)? ?${SMALL})+|${NUM}(?: ?(?:${SMALL}|${UNIT}))?)`;
const ITEM = `\\(*${QTY}\\)*(?: ?${UNIT})?`;
const EXPR = `${ITEM}(?: ?[+−×÷] ?${ITEM}| : ${ITEM})*`;
const TAIL = new RegExp(`(${EXPR})\\s*$`), HEAD = new RegExp(`^\\s*(${EXPR})`);
const balanced = e => { let d = 0; for (const c of e) { if (c === '(') d++; if (c === ')') d--; if (d < 0) return false; } return d === 0; };

// 식의 값으로 볼 수 있는 수를 모두 구한다 (단위를 뺀 값, 작은 단위로 바꾼 값, %를 바꾼 값)
const plainFrac = e => e.replace(/(\d+) ?\{([^{}/]+)\/([^{}/]+)\}/g, '($1+($2)÷($3))').replace(/\{([^{}/]+)\/([^{}/]+)\}/g, '(($1)÷($2))').replace(/(\d+(?:\.\d+)?)만/g, '($1×10000)').replace(/(\d+(?:\.\d+)?)억/g, '($1×100000000)');
function values(e) {
  e = e.trim();
  if (!balanced(e)) return null;
  // 15 ÷ 3 : 21 ÷ 3은 앞과 뒤를 따로 계산한 비
  if (e.includes(' : ')) e = e.split(' : ').map(x => `(${x})`).join(' ÷ ');
  e = plainFrac(e);
  // 100 cm × 100 cm는 넓이
  const sq = e.match(/^(\d+) (m|cm) × (\d+) \2$/);
  if (sq) return [['', sq[1] * sq[3]], ['넓이', sq[1] * sq[3] * (sq[2] === 'm' ? 1e4 : 1)]];
  const out = [], bare = e.replace(/(\d|\}|\)) ?(?:[ck]?m[²³]|mm|cm|km|mL|kg|L|m|g|t|°|%|[가-힣]+)/g, '$1');
  try { out.push(['', calc(bare.replace(/ ?[가-힣]+/g, ''))]); } catch { /* 1 m 20 cm처럼 단위가 여러 개인 양 */ }
  if (e.includes('%')) try { out.push(['', calc(e.replace(/(\d+(?:\.\d+)?)%/g, '($1÷100)').replace(/[가-힣]+/g, ''))]); } catch { /* 다른 방법으로 본다 */ }
  let dim = null, ok = true;
  const small = e.replace(new RegExp(`\\d+(?:\\.\\d+)? ?${SMALL}(?: \\d+(?:\\.\\d+)? ?${SMALL})+`, 'g'), '($&)').replace(new RegExp(`(\\d+(?:\\.\\d+)?) ?([ck]?m[²³]|${SMALL})( (?=\\d))?`, 'g'), (m, n, u, gap) => { const s = SIZE[u]; if (!s || (dim && dim !== s[0])) { ok = false; return m; } dim = s[0]; return `(${n}×${s[1]})${gap ? '+' : ''}`; });
  if (ok && dim) try { const v = [dim, calc(small.replace(/ ?[가-힣]+/g, ''))]; out.push(v); for (const [d, k] of Object.values(SIZE)) if (d === dim) out.push(['any', v[1] / k]); } catch { /* 단위가 없는 값만 쓴다 */ }
  return out.length ? out : null;
}
// 'any'는 여러 단위로 바꾼 값이다. 다른 쪽에 단위가 없을 때만 비교한다 (9분 6초 = 540 + 6)
const noUnit = a => a.every(x => x[0] === '');
const same = (a, b) => a.some(x => b.some(y => (x[0] === y[0] && x[0] !== 'any' || x[0] === 'any' && noUnit(b) || y[0] === 'any' && noUnit(a)) && near(x[1], y[1])));

// '틀린 식: …'은 일부러 틀리게 쓴 식이라서 보지 않는다. 글 한 줄에서 맞지 않는 식을 찾는다. count에는 다시 계산한 식의 수를 더한다
function wrongEq(line, count) {
  const part = line.replace(/틀린 식: .*?, 바르게/, '바르게').split(/\s*([=<>])\s*/);
  for (let i = 1; i < part.length; i += 2) {
    const L = part[i - 1].match(TAIL), R = part[i + 1].match(HEAD);
    if (!L || !R) continue;
    const before = part[i - 1].slice(0, L.index).trim(), after = part[i + 1].slice(R[0].length);
    // '100이 2개 = 200', '3씩 4묶음 = 12', '3의 2배 = 6', '10번째 = …', 시각, '2.4 = 0.1이 24개'는 셈식이 아니다
    if (/(\d|\}) ?(개|번|묶음|배|장)$/.test(L[1]) && !/[+−×÷]/.test(L[1]) && /(씩|의|이|원|은)$/.test(before)) continue;
    if (/번째|^\D*묶음$/.test(L[1]) || /\d시(?!간)/.test(part[i - 1].slice(-18) + part[i + 1].slice(0, 12)) || /^ ?(이|가|씩) ?\d+(개|묶음)/.test(after) || /\d$/.test(R[1]) && /^(이|가) \d/.test(after)) continue;
    if (/의$/.test(before) && /^\{/.test(L[1]) || /묶음/.test(L[1] + after.slice(0, 8)) && /씩|나눈/.test(line)) continue;
    // 식의 앞뒤가 □나 글자와 이어져 있으면 계산할 수 없다
    if (/[-+−×÷(/{~□★]$/.test(before) || /(^|\s):$/.test(before) || /[+−×÷] [\d가-힣 ]*[가-힣]$/.test(before)) continue;
    if (/^ ?(?:[-+−×÷/}~]|: )/.test(after) || /^ ?[□㉠-㉻△○☆★]/.test(after)) continue;
    if (/[□㉠-㉻△○☆★]$/.test(before) || /^분의/.test(after)) continue;
    const rest = after.match(/^ ?… ?(\d+(?:\.\d+)?)/), dv = L[1].match(/^(\d+(?:\.\d+)?)\D* ÷ (\d+(?:\.\d+)?)\D*$/);
    if (part[i] === '=' && rest) {
      if (!dv) continue;
      count.n++;
      const q = vals(R[1])[0];
      if (!near(+dv[2] * q + +rest[1], +dv[1]) || +rest[1] >= +dv[2]) return `${L[1]} = ${R[1]} … ${rest[1]}`;
      continue;
    }
    if (/^ ?…/.test(after) && dv && !R[1].includes('.')) { count.n++; if (Math.floor(dv[1] / dv[2]) !== vals(R[1])[0]) return `${L[1]} = ${R[1]} …`; continue; }
    const a = values(L[1]), b = values(R[1]);
    if (!a || !b) continue;
    count.n++;
    if (part[i] === '=') {
      // 3.333…처럼 끝없이 이어지는 소수
      const dots = /^ ?…/.test(after) && R[1].trim().match(/\.(\d+)$/);
      if (dots ? Math.abs(a[0][1] - b[0][1]) > 10 ** -dots[1].length : !same(a, b)) return `${L[1]} = ${R[1]}`;
    } else {
      const ok = a.some(x => b.some(y => x[0] === y[0] && (part[i] === '<' ? x[1] < y[1] - 1e-9 : x[1] > y[1] + 1e-9)));
      if (!ok) return `${L[1]} ${part[i]} ${R[1]}`;
    }
  }
  return null;
}

const noTable = h => String(h).replace(/<table[\s\S]*?<\/table>/g, ' ').replace(/<\/(div|p|li)>/g, ' ');
const bolds = h => [...noTable(h).matchAll(/<b(?: [^>]*)?>([\s\S]*?)<\/b>/g)].map(m => read(m[1]));
const squash = t => t.replace(/[\s.,'"“”‘’]/g, '');
// 마지막으로 굵게 쓴 답이 정답과 다르면 까닭을 돌려준다
function wrongEnd(p) {
  const bs = (p.steps || []).map(bolds), k = bs.map(b => b.length > 0).lastIndexOf(true);
  if (k < 0) return '굵게 쓴 답이 없어요';
  const all = bs.flat(), last = bs[k], text = last.join(' ');
  if (p.choices) {
    const r = read(p.choices[p.answer]), rs = squash(r), line = squash(read(noTable(p.steps[k])));
    if (line.includes(rs) || squash(all.join(' ')).includes(rs)) return null;
    const v = vals(r), w = vals(text);
    if (v.length && v.every(x => w.some(y => near(x, y)))) return null;
    // 다른 보기가 답처럼 적혀 있을 때만 틀린 것으로 본다
    const other = p.choices.map(read).filter((c, i) => i !== p.answer && squash(c).length > 1 && last.some(b => squash(b) === squash(c)));
    return other.length ? `정답은 ${r}, 풀이의 답은 ${text}` : null;
  }
  if (p.type === 'multi') {
    const got = vals(all.join(' ') + ' ' + read(noTable(p.steps[k])));
    return p.answer.every(a => got.some(x => near(x, a))) ? null : `정답은 ${p.answer}, 풀이의 답은 ${text}`;
  }
  const a = value(p.answer), got = vals(text);
  if (!got.some(x => near(x, a))) return `정답은 ${Array.isArray(p.answer) ? JSON.stringify(p.answer) : a}, 풀이의 답은 ${text || '(없음)'}`;
  return null;
}
// 답 바로 뒤의 단위가 문제의 단위와 다르면 알려 준다
function wrongUnit(p) {
  if (!p.unit || p.type !== 'number') return null;
  const unit = read(p.unit), line = (p.steps || []).map(s => read(noTable(s))).join(' | ');
  const b = p.steps.flatMap(bolds).pop() || '', m = b.match(/^(\d+(?:\.\d+)?) ?([^\d\s(,.=]+)/);
  if (!m || !near(+m[1], p.answer)) return null;
  return m[2].startsWith(unit) ? null : `단위는 ${unit}인데 풀이에는 ${m[0]} | ${line.slice(-60)}`;
}
// 문제에 없던 답이 힌트에 적혀 있으면 알려 준다
function leak(p) {
  const h = read(noTable(p.hint));
  if (p.choices) {
    const c = p.choices.map(x => squash(read(x))), q = squash(read(p.q)), hs = squash(h), r = c[p.answer];
    if (r.length < 2 || q.includes(r)) return null;
    return hs.includes(r) && !c.some((x, i) => i !== p.answer && hs.includes(x)) ? `정답 ${r} | 힌트: ${h}` : null;
  }
  if (p.type === 'multi') return null;
  const a = value(p.answer);
  const seen = vals(read(p.q) + ' ' + String(p.pic || '').replace(/<[^>]+>/g, ' '));
  if (!vals(h).some(x => near(x, a)) || seen.some(x => near(x, a))) return null;
  return `정답 ${a} | 힌트: ${h}`;
}

// 고르기 문제의 풀이에 정답이 어디에도 나오지 않으면 알려 준다 (보기가 그림인 문제는 빼고)
function silent(p) {
  if (!p.choices || p.choices.some(c => /<svg/.test(c))) return null;
  const line = read(noTable(p.steps.join(' '))), r = read(p.choices[p.answer]), rs = squash(r);
  if (squash(line).includes(rs)) return null;
  const v = vals(r), w = vals(line);
  return v.length && v.every(x => w.some(y => near(x, y))) ? null : `정답 ${r} | ${line.slice(0, 150)}`;
}

// 힌트에 답을 구한 식이나 답까지 뛰어 센 수가 적혀 있으면 알려 준다. 우연히 같은 수가 나온 것은 넘어간다
function gives(p) {
  if (p.choices || p.type === 'multi') return null;
  const h = read(noTable(p.hint)), a = value(p.answer);
  const said = [...h.matchAll(/[+−×÷] ?\d+(?:\.\d+)? ?= ?(\d+(?:\.\d+)?)/g), ...h.matchAll(/\d+, (\d+)(?:,? …|\.\.\.)/g)].some(m => near(+m[1], a));
  return said && leak(p);
}
// 초등학교에서 배우지 않는 말
const LATER = /외각|내각|방정식|함수|미지수|제곱(?!센티|미터|킬로)|소인수|서로소|음수(?!학)|무리수|좌표평면|이항|절댓값|부등식/;
// 개념 설명에서 '이렇게 하면 안 돼요' 부분을 빼고 식과 말을 본다
function badLesson(html, count, title = '') {
  const h = String(html).replace(/<div class="bad">[\s\S]*?<div class="good">/g, ' '), later = read(h).match(LATER);
  if (later) return `초등에서 배우지 않는 말: ${later[0]}`;
  if (/안 돼요/.test(title)) return null;
  for (const line of noTable(h).split(/<br\s*\/?>|<\/?(?:p|li|div)[^>]*>/)) { const e = wrongEq(read(line), count); if (e) return `식이 맞지 않아요: ${e}`; }
  return null;
}
// 풀이를 한 줄씩. '= 26'처럼 앞줄에서 이어지는 줄은 붙여서 읽는다
const lines = p => [...p.steps, p.hint].map(s => read(noTable(s))).reduce((o, s) => (/^=/.test(s) && o.length ? [...o.slice(0, -1), `${o[o.length - 1]} ${s}`] : [...o, s]), []);
// 문제 하나의 풀이와 힌트를 검사하고, 잘못된 것을 모두 돌려준다
function review(p, count) {
  const out = [], add = (name, x) => x && out.push([name, x]);
  for (const s of lines(p)) add('풀이의 식이 맞지 않아요', wrongEq(s, count));
  const pics = p.choices && (p.choices.some(c => /<svg/.test(c)) || p.steps.some(s => /<svg/.test(s))) && !p.steps.some(s => bolds(s).length);
  if (!pics) add('풀이의 답이 정답과 달라요', wrongEnd(p));
  add('고르기 문제의 풀이에 정답이 없어요', silent(p));
  add('풀이의 단위가 달라요', wrongUnit(p));
  add('힌트가 답을 알려 줘요', gives(p));
  const later = read([p.q, p.hint, ...p.steps, ...(p.choices || [])].join(' ')).match(LATER);
  add('초등에서 배우지 않는 말이에요', later && later[0]);
  return out;
}

module.exports = { lines, review, badLesson, silent, wrongEq, wrongEnd, wrongUnit, leak, noTable, read };
