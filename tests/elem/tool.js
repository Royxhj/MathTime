// 초등 문제를 문제 글과 그림만 보고 다시 풀 때 쓰는 도구. 앱에서 문제를 만드는 코드는 쓰지 않는다
const FRAC = /<span class="frac"><span class="fn">([\s\S]*?)<\/span><span class="fd">([\s\S]*?)<\/span><\/span>/g;
// html을 글로 바꾼다. 분수는 {분자/분모}, 줄 바꿈은 ' / ', 표의 칸은 '|', 그림은 뺀다
const read = h => String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(FRAC, '{$1/$2}').replace(/<br\s*\/?>/g, ' / ').replace(/<\/t[dh]>/g, '|').replace(/<\/tr>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/[ \t]+/g, ' ').trim();
// 글에 나온 수를 차례로. 분수와 대분수는 하나의 수로 읽는다
const vals = t => [...t.matchAll(/(?:(\d+) ?)?\{(\d+)\/(\d+)\}|\d+(?:\.\d+)?/g)].map(m => (m[3] ? +(m[1] || 0) + m[2] / m[3] : +m[0]));
const ints = t => (t.match(/\d+/g) || []).map(Number);
const near = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b));
// 식을 계산한다. □가 있으면 x를 넣는다 (같은 식은 한 번만 읽는다)
const made = new Map();
const calc = (e, x) => {
  let fn = made.get(e);
  if (!fn) {
    const js = e.replace(/(\d+) ?\{(\d+)\/(\d+)\}/g, '($1+$2/$3)').replace(/\{(\d+|□)\/(\d+|□)\}/g, '($1/$2)').replace(/\{/g, '(').replace(/\}/g, ')').replace(/□/g, 'x').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    if (/[^\d\s.()+\-*/x]/.test(js)) throw new Error('식을 읽지 못했어요 ' + e);
    fn = Function('x', `"use strict";return (${js})`);
    if (made.size > 5000) made.clear();
    made.set(e, fn);
  }
  return fn(x);
};
const range = (a, b, ok = () => true) => { const o = []; for (let x = a; x <= b; x++) if (ok(x)) o.push(x); return o; };
const only = list => { const a = [...new Set(list)]; if (a.length !== 1) throw new Error(`가능한 답이 ${a.length}개예요 (${a.slice(0, 5)})`); return a[0]; };
const find = (a, b, ok) => only(range(a, b, ok));
const cnt = (a, b, ok) => range(a, b, ok).length;
const sum = a => a.reduce((x, y) => x + +y, 0);
const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])));
const picks = (a, k) => (k === 0 ? [[]] : a.flatMap((x, i) => picks([...a.slice(0, i), ...a.slice(i + 1)], k - 1).map(r => [x, ...r])));
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a / gcd(a, b)) * b;
// □에 알맞은 수: 0부터 차례로 넣어 본다 (자연수가 없으면 소수 둘째 자리까지)
const box = eq => {
  const [l, r] = eq.split(' = '), ok = x => near(calc(l, x), calc(r, x));
  const a = range(0, 6000, ok); if (a.length) return only(a);
  return only(range(0, 20000, x => ok(x / 100))) / 100;
};
const PL = { 일: 0, 십: 1, 백: 2, 천: 3, 만: 4, 십만: 5, 백만: 6, 천만: 7, 억: 8 };
const digit = (n, k) => Math.floor(n / 10 ** k) % 10;
const NTH = { 첫: 1, 둘: 2, 셋: 3, 넷: 4, 다섯: 5 };
const KG = { 삼각: 3, 사각: 4, 오각: 5, 육각: 6, 칠각: 7, 팔각: 8, 구각: 9, 십각: 10, 십일각: 11, 십이각: 12 };
const sides = w => { const m = w.match(/(십이각|십일각|[삼사오육칠팔구십]각)/); return m ? KG[m[1]] : /마름모|사다리꼴/.test(w) ? 4 : 0; };
// 그림에서 글자만, 또는 도형의 속성 읽기
const texts = pic => [...String(pic || '').matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)].map(m => ({ x: +(m[1].match(/(?:^| )x="([-\d.]+)"/) || [])[1], y: +(m[1].match(/(?:^| )y="([-\d.]+)"/) || [])[1], t: m[2].replace(/<[^>]+>/g, '').trim() }));
const shapes = (pic, tag) => [...String(pic || '').matchAll(new RegExp(`<${tag}\\b([^>]*)>`, 'g'))].map(m => Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], a[2]])));
const points = s => (s.match(/-?[\d.]+/g) || []).reduce((o, n, i) => (i % 2 ? (o[o.length - 1].push(+n), o) : [...o, [+n]]), []);
// 표를 [[칸, 칸], …]으로
const table = pic => [...String(pic).matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => read(c[1])));
const value = a => (Array.isArray(a) ? (a.length === 3 ? a[0] + a[1] / a[2] : a[0] / a[1]) : a);

// 다시 푼 답과 적힌 답이 같으면 null, 다르면 까닭
function differ(p, e) {
  if (p.choices) {
    const c = p.choices.map(read), right = c[p.answer];
    if (typeof e === 'function') { const ok = c.filter((x, i) => e(x, i)); return ok.length === 1 && e(right, p.answer) ? null : `맞는 보기 [${ok.join(' · ')}], 적힌 답 ${right}`; }
    if (typeof e === 'number') return vals(right).length === 1 && near(vals(right)[0], e) ? null : `다시 푼 답 ${e}, 적힌 답 ${right}`;
    return right === String(e) ? null : `다시 푼 답 ${e}, 적힌 답 ${right}`;
  }
  if (p.type === 'multi') return Array.isArray(e) && e.length === p.answer.length && e.every((x, i) => near(x, p.answer[i])) ? null : `다시 푼 답 ${e}, 적힌 답 ${p.answer}`;
  return near(e, value(p.answer)) ? null : `다시 푼 답 ${e}, 적힌 답 ${JSON.stringify(p.answer)}`;
}
module.exports = { read, vals, ints, near, calc, range, only, find, cnt, sum, perms, picks, gcd, lcm, box, PL, digit, NTH, KG, sides, texts, shapes, points, table, value, differ };
