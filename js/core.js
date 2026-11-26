// 공통 도우미: 단원 등록, 난수, 분수 표시, 조사(을/를 등) 처리
window.MT = {
  units: {},
  unit(id, def) { this.units[id] = def; },
};

MT.R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
MT.pick = arr => arr[Math.floor(Math.random() * arr.length)];
MT.shuffle = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
};
MT.gcd = (a, b) => (b ? MT.gcd(b, a % b) : a);
MT.lcm = (a, b) => (a / MT.gcd(a, b)) * b;
MT.divisors = n => { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; };
MT.round = (x, d = 3) => Math.round(x * 10 ** d) / 10 ** d;
MT.fmt = x => Number(x).toLocaleString('ko-KR', { maximumFractionDigits: 3 });

// 분수 (세로로 쌓인 모양)
MT.f = (n, d) => `<span class="frac"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
// 크게 보여 주는 식
MT.big = s => `<div class="big-eq">${s}</div>`;
// 알아두기 상자
MT.tip = s => `<div class="tip">💡 ${s}</div>`;
// 여러 그림을 나란히
MT.row = (...items) => `<div class="pics">${items.join('')}</div>`;
MT.hl = (s, cls = 'hl') => `<b class="${cls}">${s}</b>`;

// 받침 여부에 따라 조사 고르기: MT.j(7, '을/를') → "7을", MT.j('사과', '이/가') → "사과가"
MT.j = (word, pair) => {
  const s = String(word);
  const last = s[s.length - 1];
  const code = last.charCodeAt(0);
  let bat;
  if (code >= 0xac00 && code <= 0xd7a3) bat = (code - 0xac00) % 28 !== 0;
  else bat = { 0: true, 1: true, 2: false, 3: true, 4: false, 5: false, 6: true, 7: true, 8: true, 9: false }[last] ?? false;
  const [a, b] = pair.split('/');
  return s + (bat ? a : b);
};
// 조사만: MT.p(7, '을/를') → "을"
MT.p = (word, pair) => MT.j(word, pair).slice(String(word).length);
// 분수 뒤 조사: "4분의 3" 처럼 분자로 끝나므로 분자를 기준으로
MT.fj = (n, d, pair) => MT.f(n, d) + MT.j(n, pair).slice(String(n).length);

// 세로셈 표. top: { 오른쪽부터 자리 번호: '표시' } (받아올림/받아내림)
MT.vertical = (a, b, op, res, top = {}) => {
  const A = String(a), B = String(b), Rs = res == null ? '' : String(res);
  const n = Math.max(A.length, B.length, Rs.length);
  const pad = s => Array(n - s.length).fill('').concat(s.split(''));
  const tops = Array(n).fill('');
  for (const k in top) tops[n - 1 - k] = top[k];
  const row = (cells, first = '', cls = '') =>
    `<tr class="${cls}"><td class="op">${first}</td>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
  return `<table class="vcalc">
    ${row(tops, '', 'carry')}
    ${row(pad(A))}
    ${row(pad(B), op)}
    ${row(pad(Rs), '', 'res')}
  </table>`;
};
