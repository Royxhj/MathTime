// 계산 연습: 1분 동안 빠르게 푸는 문제 종류
MT.drills = (() => {
  const { R, pick, gcd } = MT;
  const r1 = x => Math.round(x * 10) / 10;
  return [
    { id: 'mul', icon: '✖️', name: '곱셈구구', grade: 2, gen: () => { const a = R(2, 9), b = R(1, 9); return { q: `${a} × ${b}`, a: a * b }; } },
    { id: 'add2', icon: '➕', name: '두 자리 수 덧셈', grade: 2, gen: () => { const a = R(11, 79), b = R(11, 99 - a); return { q: `${a} + ${b}`, a: a + b }; } },
    { id: 'sub2', icon: '➖', name: '두 자리 수 뺄셈', grade: 2, gen: () => { const a = R(20, 99), b = R(10, a - 1); return { q: `${a} − ${b}`, a: a - b }; } },
    { id: 'div', icon: '➗', name: '나눗셈 (구구단 거꾸로)', grade: 3, gen: () => { const b = R(2, 9), q = R(2, 9); return { q: `${b * q} ÷ ${b}`, a: q }; } },
    { id: 'add3', icon: '🔢', name: '세 자리 수 덧셈·뺄셈', grade: 3, gen: () => { const a = R(120, 899), b = R(100, 499); return Math.random() < 0.5 && a + b < 1000 ? { q: `${a} + ${b}`, a: a + b } : { q: `${Math.max(a, b)} − ${Math.min(a, b)}`, a: Math.max(a, b) - Math.min(a, b) }; } },
    { id: 'mul21', icon: '🧮', name: '두 자리 × 한 자리', grade: 3, gen: () => { const a = R(11, 49), b = R(2, 9); return { q: `${a} × ${b}`, a: a * b }; } },
    { id: 'dec', icon: '🔟', name: '소수 한 자리 덧셈·뺄셈', grade: 4, gen: () => { const a = R(11, 99) / 10, b = R(11, 99) / 10; return Math.random() < 0.5 ? { q: `${a} + ${b}`, a: r1(a + b) } : { q: `${Math.max(a, b)} − ${Math.min(a, b)}`, a: r1(Math.max(a, b) - Math.min(a, b)) }; } },
    { id: 'mix', icon: '🧩', name: '혼합 계산', grade: 5, gen: () => { const a = R(2, 20), b = R(2, 9), c = R(2, 9); return pick([{ q: `${a} + ${b} × ${c}`, a: a + b * c }, { q: `(${a} + ${b}) × ${c}`, a: (a + b) * c }, { q: `${a + b * c} − ${b} × ${c}`, a }]); } },
    { id: 'gcd', icon: '🔗', name: '최대공약수', grade: 5, gen: () => { const g = R(2, 9); let x, y; do { x = R(1, 6); y = R(2, 7); } while (gcd(x, y) !== 1 || x === y); return { q: `${g * x}와 ${g * y}의 최대공약수`, a: g }; } },
    { id: 'pct', icon: '💯', name: '백분율', grade: 6, gen: () => { const t = pick([4, 5, 10, 20, 25, 50]), k = R(1, t - 1); return { q: `${t}명 중 ${k}명은 몇 %?`, a: (k * 100) / t }; } },
  ];
})();
