// 경시대회·추론 문제: 최상위보다 어려운, 단원에 묶이지 않는 사고력 문제
// 문제마다 컴퓨터로 모든 경우를 따져서 답이 하나뿐인지 확인한 다음 낸다
(() => {
  const { R, pick, fmt, f, mf, gcd, lcm, shuffle } = MT;
  const N = (q, answer, unit, hint, steps) => ({ q, type: 'number', answer, unit, hint, steps });
  const C = (q, right, wrongs, hint, steps) => ({ q, ...MT.choice(right, wrongs), hint, steps });
  const NAMES = ['가은', '나래', '다온', '라희', '마루'];
  const perms = arr => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map(p => [x, ...p])));
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  const retry = (gen, tries = 200) => { for (let t = 0; t < tries; t++) { const p = gen(); if (p) return p; } return null; };
  const grid = rows => `<table class="mgrid">${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

  // 문제마다: 이름, 분류, 어울리는 단계('lo' 2~4학년, 'hi' 5~6학년), 만들기
  const BANK = [];
  const add = (cat, bands, gen) => BANK.push({ cat, bands, gen });

  // ---------- 논리 추론 ----------
  // 참말·거짓말: 한 명만 거짓말을 할 때 범인 찾기
  add('논리 추론', ['lo', 'hi'], () => retry(() => {
    const n = pick([3, 4]), who = NAMES.slice(0, n);
    const says = who.map((me, i) => {
      const t = R(0, 2), j = (i + R(1, n - 1)) % n;
      return t === 0 ? { text: '나는 먹지 않았어.', test: c => c !== i } : t === 1 ? { text: `${who[j]}${MT.p(who[j], '이/가')} 먹었어.`, test: c => c === j } : { text: `${who[j]}${MT.p(who[j], '은/는')} 먹지 않았어.`, test: c => c !== j };
    });
    const ok = [];
    for (let c = 0; c < n; c++) if (says.filter(s => !s.test(c)).length === 1) ok.push(c);
    if (ok.length !== 1) return null;
    const c = ok[0], liar = says.findIndex(s => !s.test(c));
    return C(`쿠키를 몰래 먹은 사람이 한 명 있어요. 네 명 중 <b>딱 한 명만 거짓말</b>을 하고 있어요.<br>${who.map((w, i) => `${w}: "${says[i].text}"`).join('<br>')}<br>쿠키를 먹은 사람은 누구일까요?`.replace('네 명', `${n}명`),
      who[c], who.filter((_, i) => i !== c), '한 사람씩 "이 사람이 먹었다면?" 하고 가정해서, 거짓말하는 사람이 딱 한 명이 되는지 확인해요.',
      [...who.map((w, k) => `${w}${MT.p(w, '이/가')} 먹었다면 거짓말: ${says.filter(s => !s.test(k)).length}명`), `거짓말이 딱 1명인 경우: <b>${who[c]}</b> (거짓말한 사람: ${who[liar]})`]);
  }));

  // 순서 추론: 여러 가지 단서로 키 순서 정하기
  add('논리 추론', ['lo', 'hi'], () => retry(() => {
    const n = pick([4, 5]), who = NAMES.slice(0, n), order = shuffle([...Array(n).keys()]); // order[k] = k번째로 큰 사람
    const rank = []; order.forEach((p, k) => (rank[p] = k));
    const kinds = [
      () => { const a = R(0, n - 1), b = R(0, n - 1); if (a === b) return null; return rank[a] < rank[b] ? { t: `${who[a]}${MT.p(who[a], '은/는')} ${who[b]}보다 커요.`, f: r => r[a] < r[b] } : { t: `${who[a]}${MT.p(who[a], '은/는')} ${who[b]}보다 작아요.`, f: r => r[a] > r[b] }; },
      () => { const a = R(0, n - 1); return rank[a] === 0 ? null : rank[a] === n - 1 ? { t: `${who[a]}${MT.p(who[a], '은/는')} 가장 작아요.`, f: r => r[a] === n - 1 } : { t: `${who[a]}${MT.p(who[a], '은/는')} 가장 크지도, 가장 작지도 않아요.`, f: r => r[a] !== 0 && r[a] !== n - 1 }; },
      () => { const a = R(0, n - 1), b = R(0, n - 1); if (a === b || Math.abs(rank[a] - rank[b]) !== 1) return null; return { t: `${who[a]}${MT.p(who[a], '과/와')} ${who[b]}의 키 순서는 바로 이웃해요.`, f: r => Math.abs(r[a] - r[b]) === 1 }; },
      () => { const a = R(0, n - 1), b = R(0, n - 1), c = R(0, n - 1); if (new Set([a, b, c]).size < 3 || !((rank[b] < rank[a] && rank[a] < rank[c]) || (rank[c] < rank[a] && rank[a] < rank[b]))) return null; return { t: `${who[a]}${MT.p(who[a], '은/는')} ${who[b]}${MT.p(who[b], '과/와')} ${who[c]} 사이의 키예요.`, f: r => (r[b] < r[a] && r[a] < r[c]) || (r[c] < r[a] && r[a] < r[b]) }; },
    ];
    const clues = [];
    const all = perms([...Array(n).keys()]).map(o => { const r = []; o.forEach((p, k) => (r[p] = k)); return r; });
    let cand = all;
    for (let t = 0; t < 60 && cand.length > 1; t++) {
      const c = kinds[R(0, kinds.length - 1)]();
      if (!c || clues.some(x => x.t === c.t)) continue;
      const next = cand.filter(c.f);
      if (next.length < cand.length) { clues.push(c); cand = next; }
    }
    if (cand.length !== 1 || clues.length < 3) return null;
    const k = R(1, n - 2);
    return C(`${n}명의 키에 대한 단서예요. (키가 같은 사람은 없어요)<br>${shuffle(clues).map(c => '· ' + c.t).join('<br>')}<br>키가 <b>${k + 1}번째로 큰</b> 사람은 누구일까요?`, who[order[k]], who.filter((_, i) => i !== order[k]),
      '확실한 단서(가장 큰·가장 작은)부터 자리를 정하고, 나머지 단서로 빈자리를 채워요.', [`단서를 모두 만족하는 순서는 하나뿐이에요.`, `큰 순서: ${order.map(i => who[i]).join(' > ')}`, `${k + 1}번째: <b>${who[order[k]]}</b>`]);
  }));

  // ---------- 수 퍼즐 ----------
  // 복면산: 세 자리 수 ABC − CBA
  add('수 퍼즐', ['lo', 'hi'], () => retry(() => {
    const A = R(2, 9), B = R(0, 9), Cc = R(1, A - 1), s = A + B + Cc, D = (A - Cc) * 99, even = B % 2 === 0;
    const ok = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 1; c <= 9; c++) if ((a - c) * 99 === D && a + b + c === s && new Set([a, b, c]).size === 3) ok.push(100 * a + 10 * b + c);
    if (ok.length !== 1 || new Set([A, B, Cc]).size < 3) return null;
    return N(`세 자리 수 ㄱㄴㄷ의 세 숫자는 모두 달라요. 이 수에서 숫자의 순서를 거꾸로 한 수 ㄷㄴㄱ을 빼면 ${D}이고, 세 숫자의 합은 ${s}예요. ㄱㄴㄷ은 얼마일까요?`, ok[0], '', 'ㄱㄴㄷ − ㄷㄴㄱ = (ㄱ − ㄷ) × 99 예요. 가운데 숫자는 빼면 사라져요.',
      [`(ㄱ − ㄷ) × 99 = ${D} → ㄱ − ㄷ = ${D / 99}`, `ㄱ + ㄴ + ㄷ = ${s}가 되는 경우를 모두 따지면`, `조건에 맞는 수는 <b>${ok[0]}</b> 하나뿐`]);
  }));

  // 마방진: 빈칸 여러 개
  add('수 퍼즐', ['lo', 'hi'], () => {
    let m = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
    for (let t = R(0, 3); t > 0; t--) m = m[0].map((_, j) => m.map(r => r[2 - j]));
    if (R(0, 1)) m = m.map(r => r.slice().reverse());
    const k = R(0, 12), mm = m.map(r => r.map(x => x + k)), S = 3 * mm[1][1];
    const cells = shuffle([...Array(9).keys()]), hide = cells.slice(0, R(5, 6)), ask = hide[0];
    const show = mm.map((r, i) => r.map((x, j) => (hide.includes(i * 3 + j) ? (i * 3 + j === ask ? '<b>★</b>' : '') : x)));
    return N(`가로, 세로, 대각선에 있는 세 수의 합이 모두 같도록 ${k + 1}부터 ${k + 9}까지의 수를 한 번씩 넣었어요. ★에 알맞은 수는 얼마일까요?${grid(show)}`, mm[Math.floor(ask / 3)][ask % 3], '',
      `${k + 1}부터 ${k + 9}까지의 합을 3으로 나누면 한 줄의 합이에요. 가운데 수는 한 줄 합의 3분의 1이에요.`, [`전체 합 ${9 * k + 45}, 한 줄의 합: ${(9 * k + 45) / 3}`, `가운데 수: ${S / 3}`, `채우면 ${grid(mm)}`, `★ = <b>${mm[Math.floor(ask / 3)][ask % 3]}</b>`]);
  });

  // 숫자 세기: 1부터 N까지 쓸 때 숫자 d는 몇 번?
  add('수 퍼즐', ['lo', 'hi'], () => {
    const n = R(1, 9) * 100 + pick([0, 0, 20, 50, 99]), d = R(1, 9);
    let c = 0; for (let x = 1; x <= n; x++) for (const ch of String(x)) if (+ch === d) c++;
    return N(`1부터 ${n}까지의 자연수를 모두 썼어요. 숫자 ${d}는 모두 몇 번 썼을까요?`, c, '번', '일의 자리, 십의 자리, 백의 자리에 나온 횟수를 따로 세어 더해요.',
      [`일의 자리 ${d}: ${Array.from({ length: n }, (_, i) => i + 1).filter(x => x % 10 === d).length}번`, `십의 자리 ${d}: ${Array.from({ length: n }, (_, i) => i + 1).filter(x => Math.floor(x / 10) % 10 === d && x >= 10).length}번`, `백의 자리 ${d}: ${Array.from({ length: n }, (_, i) => i + 1).filter(x => Math.floor(x / 100) === d).length}번`, `모두 <b>${c}번</b>`]);
  });

  // 거꾸로 풀기: 나누어 가진 사탕
  add('거꾸로 풀기', ['lo', 'hi'], () => retry(() => {
    const a = R(1, 3), b = R(1, 3), c = R(1, 4), left = R(2, 9);
    // 셋째: 남은 것의 절반보다 c개 더 → 남은 left
    const x3 = 2 * (left + c), x2 = 2 * (x3 + b), x1 = 2 * (x2 + a);
    if (x1 > 200) return null;
    return N(`사탕을 첫째가 전체의 절반보다 ${a}개 더 가져가고, 둘째가 남은 사탕의 절반보다 ${b}개 더, 셋째가 그 나머지의 절반보다 ${c}개 더 가져갔더니 ${left}개가 남았어요. 처음 사탕은 몇 개였을까요?`, x1, '개', '마지막부터 거꾸로: (남은 수 + 더 가져간 수) × 2', [`셋째가 가져가기 전: (${left} + ${c}) × 2 = ${x3}`, `둘째가 가져가기 전: (${x3} + ${b}) × 2 = ${x2}`, `처음: (${x2} + ${a}) × 2 = <b>${x1}개</b>`]);
  }));

  // 개구리 우물
  add('거꾸로 풀기', ['lo', 'hi'], () => retry(() => {
    const up = R(3, 7), down = R(1, up - 1), h = R(15, 40);
    if (h <= up) return null;
    const days = Math.ceil((h - up) / (up - down)) + 1;
    return N(`깊이가 ${h}m인 우물 바닥에 달팽이가 있어요. 낮에는 ${up}m 올라가고, 밤에는 ${down}m 미끄러져 내려와요. 달팽이가 우물 밖으로 나오는 것은 며칠째 낮일까요?`, days, '일째', `마지막 날은 미끄러지지 않아요! 마지막 날 낮에 ${up}m만 오르면 되는 높이를 먼저 생각해요.`,
      [`하루에 실제로 오르는 높이: ${up} − ${down} = ${up - down}m`, `마지막 날 전까지 ${h} − ${up} = ${h - up}m 이상 올라 있어야 해요: ${h - up} ÷ ${up - down} → ${Math.ceil((h - up) / (up - down))}일`, `그다음 날 낮에 나와요: <b>${days}일째</b>`]);
  }));

  // ---------- 경우의 수 ----------
  // 계단 오르기
  add('경우의 수', ['lo', 'hi'], () => {
    const n = R(5, 10), F = [1, 1]; for (let i = 2; i <= n; i++) F[i] = F[i - 1] + F[i - 2];
    return N(`계단을 한 번에 1칸 또는 2칸씩 오를 수 있어요. ${n}칸짜리 계단을 오르는 방법은 모두 몇 가지일까요?`, F[n], '가지', 'n칸에 도착하는 방법 = (n−1칸에서 1칸) + (n−2칸에서 2칸)', [`1칸: 1, 2칸: 2, 3칸: 3, 4칸: 5, …`, `앞의 두 수를 더해 가요: ${F.slice(1, n + 1).join(', ')}`, `<b>${F[n]}가지</b>`]);
  });

  // 격자 길 찾기 (공사 중인 곳 피하기)
  add('경우의 수', ['hi'], () => retry(() => {
    const a = R(3, 5), b = R(2, 4), px = R(1, a - 1), py = R(0, b), qx = px + 1;
    if (py > b) return null;
    const tot = comb(a + b, a), through = comb(px + py, px) * comb(a - qx + b - py, a - qx);
    const W = 44, svg = `<svg viewBox="-14 -14 ${a * W + 28} ${b * W + 28}" width="${Math.min(320, a * W + 28)}" class="pic">${Array.from({ length: b + 1 }, (_, y) => `<line x1="0" y1="${y * W}" x2="${a * W}" y2="${y * W}" stroke="#868e96" stroke-width="3"/>`).join('')}${Array.from({ length: a + 1 }, (_, x) => `<line x1="${x * W}" y1="0" x2="${x * W}" y2="${b * W}" stroke="#868e96" stroke-width="3"/>`).join('')}<line x1="${px * W}" y1="${(b - py) * W}" x2="${qx * W}" y2="${(b - py) * W}" stroke="#fa5252" stroke-width="7"/><text x="${px * W + W / 2}" y="${(b - py) * W - 8}" text-anchor="middle" font-size="16">🚧</text><circle cx="0" cy="${b * W}" r="8" fill="#40c057"/><circle cx="${a * W}" cy="0" r="8" fill="#228be6"/></svg>`;
    return N(`가로 ${a}칸, 세로 ${b}칸인 바둑판 모양 길이 있어요. 초록 점에서 파란 점까지 오른쪽과 위쪽으로만 가는 가장 짧은 길 중에서, 빨간 길(🚧 공사 중)을 지나지 않는 길은 몇 가지일까요?${svg}`, tot - through, '가지', '모든 길의 수에서 공사 중인 길을 지나는 길의 수를 빼요. 갈림길마다 오는 방법의 수를 더해 가면 돼요.',
      [`모든 길: ${tot}가지`, `공사 중인 길을 지나는 길: (그 길 앞까지 ${comb(px + py, px)}가지) × (그 길 뒤부터 ${comb(a - qx + b - py, a - qx)}가지) = ${through}가지`, `${tot} − ${through} = <b>${tot - through}가지</b>`]);
  }));

  // 숫자 카드로 조건에 맞는 수 만들기
  add('경우의 수', ['lo', 'hi'], () => retry(() => {
    const cards = shuffle([0, ...MT.distinct(1, 9, 4)]).slice(0, 5), k = pick([3, 4]), cond = pick(['짝수', '3의 배수', '5의 배수']);
    const test = cond === '짝수' ? x => x % 2 === 0 : cond === '3의 배수' ? x => x % 3 === 0 : x => x % 5 === 0;
    const set = new Set(); for (const p of perms(cards)) { const s = p.slice(0, k); if (s[0] === 0) continue; const x = +s.join(''); if (test(x)) set.add(x); }
    if (set.size < 2) return null;
    return N(`숫자 카드 ${cards.slice().sort((a, b) => a - b).join(', ')} 중에서 ${k}장을 골라 ${k}자리 수를 만들어요. 만들 수 있는 ${cond}는 모두 몇 개일까요?`, set.size, '개',
      cond === '3의 배수' ? '각 자리 숫자의 합이 3의 배수인 카드 묶음을 먼저 찾고, 0이 맨 앞에 오지 않게 세어요.' : '일의 자리에 올 수 있는 카드를 먼저 정하고, 0이 맨 앞에 오지 않게 세어요.',
      [cond === '3의 배수' ? '숫자의 합이 3의 배수가 되는 카드 묶음을 골라요.' : `일의 자리에 ${cond === '짝수' ? '짝수 카드' : '0이나 5'}`, '맨 앞에 0이 오는 경우는 빼요.', `<b>${set.size}개</b>`]);
  }));

  // 비둘기집
  add('경우의 수', ['lo', 'hi'], () => {
    const cols = pick([['빨간', '파란', '노란'], ['빨간', '파란', '노란', '초록']]), cnt = cols.map(() => R(4, 9)), kind = R(0, 1), k = R(2, 4);
    const list = cols.map((c, i) => `${c} 구슬 ${cnt[i]}개`).join(', '), others = cnt.slice(1).reduce((x, y) => x + y, 0);
    return kind ? N(`주머니에 ${list}가 있어요. 눈을 감고 구슬을 꺼낼 때, <b>같은 색 구슬이 ${k}개</b> 반드시 나오려면 적어도 몇 개를 꺼내야 할까요?`, cols.length * (k - 1) + 1, '개', `가장 운이 나쁜 경우를 생각해요. 색마다 ${k - 1}개씩 나온 다음에 하나를 더 꺼내면?`, [`가장 운이 나쁠 때: ${cols.length}가지 색이 ${k - 1}개씩 = ${cols.length * (k - 1)}개`, `하나 더 꺼내면 반드시 같은 색 ${k}개: <b>${cols.length * (k - 1) + 1}개</b>`])
      : N(`주머니에 ${list}가 있어요. 눈을 감고 구슬을 꺼낼 때, <b>빨간 구슬이 ${k}개</b> 반드시 나오려면 적어도 몇 개를 꺼내야 할까요?`, others + k, '개', '가장 운이 나쁜 경우: 빨간 구슬이 아닌 것이 먼저 모두 나와요.', [`빨간 구슬이 아닌 구슬 ${others}개가 먼저 모두 나올 수 있어요.`, `그다음 빨간 구슬 ${k}개: ${others} + ${k} = <b>${others + k}개</b>`]);
  });

  // ---------- 도형 ----------
  add('도형 세기', ['lo', 'hi'], () => {
    const n = R(3, 6), s = Array.from({ length: n }, (_, k) => (k + 1) ** 2).reduce((x, y) => x + y, 0);
    return N(`가로, 세로가 각각 ${n}칸인 정사각형 모눈에서 찾을 수 있는 크고 작은 정사각형은 모두 몇 개일까요?`, s, '개', '1칸짜리, 2칸짜리, … 정사각형을 크기별로 세어요.', [...Array.from({ length: n }, (_, k) => `${k + 1}×${k + 1}: ${(n - k) ** 2}개`), `<b>${s}개</b>`]);
  });
  add('도형 세기', ['lo', 'hi'], () => {
    const a = R(2, 6), b = R(2, 5), m = a * (b + 1) + b * (a + 1);
    return N(`성냥개비로 작은 정사각형을 가로 ${a}개, 세로 ${b}줄 붙여서 큰 직사각형 모양을 만들었어요. 성냥개비는 모두 몇 개 필요할까요?`, m, '개', '가로로 놓인 성냥개비와 세로로 놓인 성냥개비를 따로 세어요.', [`가로 방향: ${a}개씩 ${b + 1}줄 = ${a * (b + 1)}개`, `세로 방향: ${b}개씩 ${a + 1}줄 = ${b * (a + 1)}개`, `<b>${m}개</b>`]);
  });
  add('도형 세기', ['hi'], () => {
    const n = R(5, 9);
    return N(`원 위에 점 ${n}개가 있어요. 이 중 세 점을 이어 만들 수 있는 삼각형은 모두 몇 개일까요?`, comb(n, 3), '개', '세 점을 고르는 방법의 수예요. 순서만 바뀐 것은 같은 삼각형이에요.', [`순서를 생각하면 ${n} × ${n - 1} × ${n - 2} = ${n * (n - 1) * (n - 2)}`, `같은 세 점을 6번씩 셌으니 ÷ 6`, `<b>${comb(n, 3)}개</b>`]);
  });

  // ---------- 규칙과 추론 ----------
  // 사물함 문제
  add('규칙 찾기', ['hi'], () => {
    const n = R(30, 120);
    return N(`닫혀 있는 사물함 ${n}개에 1번부터 ${n}번까지 번호가 있어요. 1번 학생은 모든 사물함을 열고, 2번 학생은 2의 배수 번호 사물함을, 3번 학생은 3의 배수 번호 사물함을, … ${n}번 학생까지 자기 번호의 배수인 사물함의 상태를 바꿔요(열려 있으면 닫고, 닫혀 있으면 열어요). 마지막에 열려 있는 사물함은 몇 개일까요?`, Math.floor(Math.sqrt(n)), '개',
      '사물함은 그 번호의 약수의 개수만큼 바뀌어요. 약수의 개수가 홀수인 수는 어떤 수일까요?', [`약수가 홀수 개면 열려 있어요.`, `약수가 홀수 개인 수는 같은 수를 두 번 곱한 수(1, 4, 9, 16, …)예요.`, `${n} 이하: ${Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => (i + 1) ** 2).join(', ')} → <b>${Math.floor(Math.sqrt(n))}개</b>`]);
  });
  // 끝자리 0의 개수
  add('규칙 찾기', ['hi'], () => {
    const n = R(20, 80), z = Math.floor(n / 5) + Math.floor(n / 25);
    return N(`1 × 2 × 3 × … × ${n}을 계산하면 끝에 0이 몇 개 연속으로 나올까요?`, z, '개', '0은 2 × 5에서 생겨요. 5가 몇 번 곱해졌는지 세어요. 25는 5를 두 번 가지고 있어요!', [`5의 배수: ${Math.floor(n / 5)}개`, `25의 배수(5가 하나 더): ${Math.floor(n / 25)}개`, `<b>${z}개</b>`]);
  });
  // 일의 자리 반복
  add('규칙 찾기', ['lo', 'hi'], () => {
    const b = pick([2, 3, 7, 8]), n = R(20, 99), cyc = []; let x = 1; for (let i = 0; i < 4; i++) { x = (x * b) % 10; cyc.push(x); }
    return N(`${b}를 ${n}번 곱한 수의 일의 자리 숫자는 무엇일까요?`, cyc[(n - 1) % 4], '', '몇 번 곱했을 때의 일의 자리 숫자를 차례로 써 보면 반복되는 규칙이 있어요.', [`일의 자리: ${cyc.join(', ')}, ${cyc.join(', ')}, … (4개씩 반복)`, `${n} ÷ 4 = ${Math.floor(n / 4)} … ${n % 4}`, `<b>${cyc[(n - 1) % 4]}</b>`]);
  });
  // 연속하는 자연수로 나타내기
  add('규칙 찾기', ['hi'], () => {
    const S = pick([15, 21, 27, 30, 33, 35, 42, 45, 63, 75, 81, 90, 99, 105]), ways = [];
    for (let a = 1; a < S; a++) { let s = 0; for (let b = a; s < S; b++) { s += b; if (s === S && b > a) ways.push([a, b]); } }
    return N(`${S}를 연속하는 자연수 2개 이상의 합으로 나타내는 방법은 모두 몇 가지일까요? (예: 9 = 4 + 5 = 2 + 3 + 4)`, ways.length, '가지', '2개, 3개, 4개, … 연속한 수의 합은 각각 어떤 규칙이 있는지 생각해요. 가운데 수를 이용하면 쉬워요.',
      [...ways.map(([a, b]) => `${Array.from({ length: b - a + 1 }, (_, i) => a + i).join(' + ')}`), `<b>${ways.length}가지</b>`]);
  });
  // 나머지 조건
  add('규칙 찾기', ['hi'], () => {
    const [p, q, r] = pick([[3, 4, 5], [3, 5, 7], [4, 5, 6], [2, 5, 7], [3, 4, 7]]), x = R(10, lcm(lcm(p, q), r) + 9), a = x % p, b = x % q, c = x % r, lo = R(100, 300);
    let y = lo + 1; while (!(y % p === a && y % q === b && y % r === c)) y++;
    return N(`${p}로 나누면 나머지가 ${a}, ${q}로 나누면 나머지가 ${b}, ${r}로 나누면 나머지가 ${c}인 수 중에서 ${lo}보다 큰 가장 작은 수는 얼마일까요?`, y, '', `조건을 만족하는 가장 작은 수를 찾고, ${p}, ${q}, ${r}의 최소공배수 ${lcm(lcm(p, q), r)}씩 더해 가요.`,
      [`조건을 만족하는 수는 ${lcm(lcm(p, q), r)}마다 나와요.`, `가장 작은 수: ${x % lcm(lcm(p, q), r) || lcm(lcm(p, q), r)}`, `${lo}보다 큰 가장 작은 수: <b>${y}</b>`]);
  });

  // ---------- 생활 속 추론 ----------
  add('생활 추론', ['lo', 'hi'], () => retry(() => {
    const F = R(32, 48), a = R(3, 10), b = R(1, 9), n = F - a - b;
    if (n <= 0) return null;
    return N(`아버지는 지금 ${F}살이고, 두 자녀는 ${a}살과 ${b}살이에요. 몇 년 후에 두 자녀의 나이의 합이 아버지의 나이와 같아질까요?`, n, '년 후', '1년이 지나면 아버지는 1살, 두 자녀의 합은 2살 많아져요. 차이가 1년에 1씩 줄어요.', [`지금 차이: ${F} − (${a} + ${b}) = ${n}`, `1년에 1씩 줄어요.`, `<b>${n}년 후</b>`]);
  }));
  add('생활 추론', ['hi'], () => retry(() => {
    const [a, b, c] = MT.distinct(1, 6, 3), tot = lcm(lcm(a, b), lcm(c, a + b + c)), A = tot / a, B = tot / b, Cc = tot / c, T = tot / (a + b + c);
    if (Math.max(A, B, Cc) > 60) return null;
    return N(`어떤 일을 가 혼자 하면 ${A}일, 나 혼자 하면 ${B}일, 다 혼자 하면 ${Cc}일 걸려요. 세 사람이 함께 하면 며칠 만에 끝낼 수 있을까요?`, T, '일', `전체 일을 ${tot}칸이라고 생각하면 하루에 몇 칸씩 하는지 쉽게 셀 수 있어요.`, [`전체 ${tot}칸으로 보면 하루에 가 ${a}칸, 나 ${b}칸, 다 ${c}칸`, `함께 하루에 ${a + b + c}칸`, `${tot} ÷ ${a + b + c} = <b>${T}일</b>`]);
  }));
  add('생활 추론', ['hi'], () => retry(() => {
    const L1 = R(10, 30) * 10, L2 = R(10, 30) * 10, v1 = R(10, 25), v2 = R(10, 25), t = (L1 + L2) / (v1 + v2);
    if (t % 1) return null;
    return N(`길이 ${L1}m인 기차가 1초에 ${v1}m, 길이 ${L2}m인 기차가 1초에 ${v2}m를 마주 보고 달려와요. 두 기차의 앞부분이 만난 때부터 뒷부분이 완전히 엇갈릴 때까지 몇 초가 걸릴까요?`, t, '초', '두 기차가 1초에 가까워지는 거리와, 엇갈리기 위해 가야 할 거리(두 기차 길이의 합)를 생각해요.', [`엇갈리려면 ${L1} + ${L2} = ${L1 + L2}m`, `1초에 ${v1} + ${v2} = ${v1 + v2}m씩`, `${L1 + L2} ÷ ${v1 + v2} = <b>${t}초</b>`]);
  }));
  add('생활 추론', ['lo', 'hi'], () => {
    const L = R(4, 12) * 10, d = pick([5, 10]), kind = R(0, 2);
    const ans = kind === 0 ? L / d + 1 : kind === 1 ? 2 * (L / d + 1) : L / d;
    return N(kind === 2 ? `둘레가 ${L}m인 연못 둘레에 ${d}m 간격으로 나무를 심으려고 해요. 나무는 몇 그루 필요할까요?` : `길이가 ${L}m인 길${kind ? '의 양쪽' : '의 한쪽'}에 처음부터 끝까지 ${d}m 간격으로 나무를 심으려고 해요. 나무는 모두 몇 그루 필요할까요?`, ans, '그루',
      kind === 2 ? '둥근 길은 처음과 끝이 만나요. 간격 수와 나무 수가 같아요.' : '곧은 길은 나무 수가 간격 수보다 1 많아요.', [`간격 수: ${L} ÷ ${d} = ${L / d}`, kind === 2 ? `둥근 길: 나무 = 간격 수` : `한쪽 나무: ${L / d} + 1 = ${L / d + 1}${kind ? `, 양쪽 × 2` : ''}`, `<b>${ans}그루</b>`]);
  });
  // 저울
  add('생활 추론', ['lo'], () => {
    const a = R(2, 4), b = R(2, 4), c = R(2, 3);
    return N(`저울이 평평할 때: ● ${a}개 = ▲ 1개, ▲ ${b}개 = ■ 1개, ■ ${c}개 = ★ 1개예요. ★ 1개는 ● 몇 개와 무게가 같을까요?`, a * b * c, '개', '★를 ■로, ■를 ▲로, ▲를 ●로 차례로 바꿔요.', [`★ 1개 = ■ ${c}개`, `= ▲ ${b} × ${c} = ${b * c}개`, `= ● ${a} × ${b * c} = <b>${a * b * c}개</b>`]);
  });

  MT.contest = {
    BANK,
    BANDS: { lo: { name: '2~4학년', icon: '🌟' }, hi: { name: '5~6학년', icon: '🏆' } },
    // 한 판: 같은 문제 틀이 겹치지 않게 골라 낸다
    round(band, n = 10) {
      const pool = shuffle(BANK.filter(b => b.bands.includes(band))), out = [];
      for (let i = 0; out.length < n && i < n * 4; i++) { const b = pool[i % pool.length], p = b.gen(); if (p) { p.cat = b.cat; out.push(p); } }
      return out;
    },
  };
})();
