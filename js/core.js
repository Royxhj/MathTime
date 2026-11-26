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

// 고르기 문제 만들기: 정답 하나와 오답 여러 개를 섞는다
MT.choice = (correct, wrongs) => {
  const uniq = [...new Set(wrongs.map(String))].filter(w => w !== String(correct));
  const choices = MT.shuffle([String(correct), ...uniq.slice(0, 3)]);
  return { type: 'choice', choices, answer: choices.indexOf(String(correct)) };
};
// 대분수
MT.mf = (w, n, d) => `${w ? w : ''}${n ? MT.f(n, d) : ''}`;
// 정수 범위에서 서로 다른 수 k개
MT.distinct = (a, b, k) => MT.shuffle(Array.from({ length: b - a + 1 }, (_, i) => a + i)).slice(0, k);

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

// 자리별 계산 설명 (세로셈). 결과: { lines: [설명...], top: {자리: 표시} }
MT.PLACE = ['일', '십', '백', '천', '만'];
MT.addCols = (a, b) => {
  const lines = [], top = {};
  let carry = 0;
  const n = Math.max(String(a).length, String(b).length);
  for (let k = 0; k < n; k++) {
    const x = Math.floor(a / 10 ** k) % 10, y = Math.floor(b / 10 ** k) % 10, s = x + y + carry;
    lines.push(`${MT.PLACE[k]}의 자리: ${x} + ${y}${carry ? ' + <span class="hl">1</span>' : ''} = <b>${s}</b>` +
      (s >= 10 && k < n - 1 ? ` → ${s % 10}${MT.p(s % 10, '을/를')} 쓰고 1${MT.p(1, '을/를')} ${MT.PLACE[k + 1]}의 자리로 받아올려요.` : ''));
    carry = s >= 10 ? 1 : 0;
    if (carry && k < n - 1) top[k + 1] = '1';
  }
  return { lines, top };
};
MT.subCols = (a, b) => {
  const lines = [], top = {};
  let borrow = 0;
  const n = String(a).length;
  for (let k = 0; k < n; k++) {
    let x = (Math.floor(a / 10 ** k) % 10) - borrow;
    const y = Math.floor(b / 10 ** k) % 10, orig = Math.floor(a / 10 ** k) % 10;
    if (k >= String(b).length && y === 0 && !borrow) break;
    let txt = `${MT.PLACE[k]}의 자리: `;
    if (borrow) txt += `(받아내려 주고 ${x} 남음) `;
    borrow = 0;
    if (x < y) { txt += `${MT.j(x, '에서/에서')} ${MT.j(y, '을/를')} 뺄 수 없어서 ${MT.PLACE[k + 1]}의 자리에서 10을 받아내려요. `; x += 10; borrow = 1; }
    if (x !== orig) top[k] = String(x);
    txt += `${x} − ${y} = <b>${x - y}</b>`;
    lines.push(txt);
  }
  return { lines, top };
};
MT.mulCols = (a, m) => {
  const lines = [], top = {};
  let carry = 0;
  const n = String(a).length;
  for (let k = 0; k < n; k++) {
    const x = Math.floor(a / 10 ** k) % 10, s = x * m + carry;
    const last = k === n - 1;
    lines.push(`${MT.PLACE[k]}의 자리: ${x} × ${m}${carry ? ` + <span class="hl">${carry}</span>` : ''} = <b>${s}</b>` +
      (s >= 10 && !last ? ` → ${s % 10}${MT.p(s % 10, '을/를')} 쓰고 ${MT.j(Math.floor(s / 10), '을/를')} 올려요.` : ''));
    carry = Math.floor(s / 10);
    if (carry && !last) top[k + 1] = String(carry);
  }
  return { lines, top };
};
