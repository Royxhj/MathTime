// 틀린 답을 보고 어떤 실수를 했는지 짐작해서 알려 준다 (초등).
// 풀이에서 정답을 구한 식(예: 38 + 55 = 93)을 찾아, 받아올림을 빠뜨리거나 분모끼리 더하는 것처럼
// 자주 하는 실수를 그 식에 그대로 해 보고, 학생의 답과 같으면 그 실수를 알려 준다. 짐작할 수 없으면 null
MT.why = (() => {
  const FRAC = /<span class="frac"><span class="fn">([^<]*)<\/span><span class="fd">([^<]*)<\/span><\/span>/g;
  const plain = h => String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, ' ').replace(FRAC, '{$1/$2}').replace(/<br\s*\/?>/g, ' / ').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/\s+/g, ' ').trim();
  const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

  // ---------- 식 읽기: 수(자연수, 소수, 분수, 대분수), + − × ÷, 괄호 ----------
  const NUM = /^(\d+(?:\.\d+)?)? ?\{(\d+)\/(\d+)\}|^\d+(?:\.\d+)?/;
  function tokens(s) {
    const out = [];
    s = s.trim();
    while (s) {
      const m = s.match(NUM);
      if (m) { out.push(m[2] ? { n: true, v: +(m[1] || 0) + m[2] / m[3], w: m[1] ? +m[1] : 0, a: +m[2], b: +m[3], frac: true } : { n: true, v: +m[0], dec: m[0].includes('.'), s: m[0] }); s = s.slice(m[0].length).trim(); continue; }
      if (/^[+−×÷()]/.test(s)) { out.push({ op: s[0] }); s = s.slice(1).trim(); continue; }
      return null;
    }
    return out.length ? out : null;
  }
  const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  // 곱셈·나눗셈을 먼저 (rule = 'left'면 앞에서부터 차례로, 괄호는 무시하지 않는다)
  function evalT(t, rule) {
    let i = 0;
    const atom = () => { const x = t[i++]; if (!x) throw 0; if (x.op === '(') { const v = expr(); if (!t[i] || t[i++].op !== ')') throw 0; return v; } if (!x.n) throw 0; return x.v; };
    const term = () => { let v = atom(); while (t[i] && (t[i].op === '×' || t[i].op === '÷')) { const o = t[i++].op; v = OPS[o](v, atom()); } return v; };
    const expr = () => { if (rule === 'left') { let v = atom(); while (t[i] && OPS[t[i].op]) { const o = t[i++].op; v = OPS[o](v, atom()); } return v; } let v = term(); while (t[i] && (t[i].op === '+' || t[i].op === '−')) { const o = t[i++].op; v = OPS[o](v, term()); } return v; };
    const v = expr(); if (i !== t.length) throw 0; return v;
  }
  const val = (t, rule) => { try { return evalT(t, rule); } catch { return NaN; } };

  // 받아올림 없이 자리마다 더한 값, 받아내림 없이 자리마다 큰 수에서 작은 수를 뺀 값
  const digits = n => String(n).split('').reverse().map(Number);
  const noCarry = (a, b) => { const x = digits(a), y = digits(b); let s = ''; for (let k = 0; k < Math.max(x.length, y.length); k++) s = (((x[k] || 0) + (y[k] || 0)) % 10) + s; return +s; };
  const noBorrow = (a, b) => { const x = digits(a), y = digits(b); let s = ''; for (let k = 0; k < x.length; k++) s = Math.abs(x[k] - (y[k] || 0)) + s; return +s; };
  const mulNoCarry = (a, m) => { const x = digits(a); let s = ''; for (let k = 0; k < x.length; k++) s = (k === x.length - 1 ? x[k] * m : (x[k] * m) % 10) + s; return +s; };

  // 풀이에서 정답을 구한 식을 찾는다: '… = 답' 꼴의 줄에서 답 바로 앞의 식
  function keyExpr(p, ans) {
    const lines = (p.steps || []).map(plain).reduce((o, s) => (/^=/.test(s) && o.length ? [...o.slice(0, -1), `${o[o.length - 1]} ${s}`] : [...o, s]), []);
    const qt = plain(p.q), q = qt.match(/^(?:.*\/ )?([^가-힣=]*?) = □$/);
    const found = [];
    if (q) found.push(q[1]);
    for (const line of lines.reverse()) {
      const parts = line.split(/ ?= ?/);
      for (let k = parts.length - 1; k > 0; k--) {
        const r = tokens((parts[k].match(/^[\d.{}/ ]+/) || [''])[0]);
        if (!r || r.length !== 1 || !near(r[0].v, ans)) continue;
        // 앞쪽 식에서 글자 뒤의 계산식만
        const left = (parts[k - 1].match(/(?:^|[:가-힣→(,] ?)((?:\d|\{)[\d.{}/ +−×÷()]*)$/) || [])[1];
        if (left && /[+−×÷]/.test(left)) found.push(left.replace(/[ (]+$/, ''));
      }
      if (found.length > (q ? 1 : 0)) break;
    }
    // 몫과 나머지가 있는 나눗셈(17 ÷ 5 = 3 … 2)은 몫을 답으로 본다
    return found.map(e => tokens(e)).filter(t => t && t.some(x => x.op) && (near(val(t), ans) || (t.length === 3 && t[1].op === '÷' && near(Math.floor(val(t)), ans))));
  }

  // 수 하나를 학생이 쓴 값으로: 자연수·소수는 그대로, 분수는 [분자, 분모], 대분수는 [자연수, 분자, 분모]
  const num = v => (Array.isArray(v) ? (v.length === 3 ? v[0] + v[1] / v[2] : v[0] / v[1]) : +v);

  // 답이 아닌데 학생의 답과 같으면 그 실수의 설명을 돌려준다
  function diagnose(p, typed) {
    const ans = num(p.answer), x = num(typed);
    if (!Number.isFinite(x) || near(x, ans)) return null;
    const qt = plain(p.q), hits = [];
    // 설명이 여러 개 맞으면 더 구체적인 것(작은 수)을 고른다
    const check = (v, msg, rank = 3) => { if (near(v, x) && !near(v, ans)) hits.push([rank, msg]); };

    for (const t of keyExpr(p, ans)) {
      const nums = t.filter(k => k.n), ops = t.filter(k => k.op && OPS[k.op]).map(k => k.op);
      // 계산 순서
      if (ops.length > 1) check(val(t, 'left'), t.some(k => k.op === '(') ? '괄호 안을 가장 먼저 계산하고, 그다음 곱셈과 나눗셈, 마지막으로 덧셈과 뺄셈을 해요.' : '덧셈·뺄셈과 곱셈·나눗셈이 섞여 있으면 <b>곱셈과 나눗셈을 먼저</b> 계산해요.', 2);
      if (t.some(k => k.op === '(')) check(val(t.filter(k => k.op !== '(' && k.op !== ')')), '<b>괄호 안</b>을 가장 먼저 계산해요.', 2);
      if (nums.length !== 2 || ops.length !== 1) continue;
      const [A, B] = nums, op = ops[0], a = A.v, b = B.v, name = { '+': '덧셈', '−': '뺄셈', '×': '곱셈', '÷': '나눗셈' }[op];
      // 다른 셈을 했을 때
      for (const o of ['+', '−', '×', '÷']) if (o !== op) check(o === '−' ? Math.abs(a - b) : OPS[o](a, b), `이 문제는 <b>${name}</b>으로 풀어요. 혹시 ${{ '+': '더했', '−': '뺐', '×': '곱했', '÷': '나누었' }[o]}나요? 문제를 다시 읽고 어떤 셈인지 생각해 봐요.`, 4);
      const ints = !A.frac && !B.frac && !A.dec && !B.dec;
      if (ints && op === '+') check(noCarry(a, b), '<b>받아올림</b>한 수를 윗자리에 더하지 않은 것 같아요. 자리마다 10이 넘으면 1을 올려 줘요.', 1);
      if (ints && op === '−' && a > b) check(noBorrow(a, b), '<b>받아내림</b>을 하지 않고 큰 숫자에서 작은 숫자를 뺀 것 같아요. 위의 숫자가 작으면 윗자리에서 10을 받아내려요.', 1);
      if (ints && op === '×' && b < 10) check(mulNoCarry(a, b), '곱셈에서 <b>올림한 수</b>를 윗자리 곱에 더하지 않은 것 같아요.', 1);
      if (ints && op === '×' && b >= 10 && b % 10) check(a * Math.floor(b / 10) + a * (b % 10), '두 자리 수를 곱할 때 십의 자리를 곱한 값은 <b>몇십을 곱한 값</b>이에요. 자리를 맞춰 한 칸 왼쪽에 써요.', 1);
      if (ints && op === '÷' && a % b) { check(a % b, `<b>몫</b>을 구해야 하는데 나머지를 쓴 것 같아요. ${a} ÷ ${b}의 몫과 나머지를 구분해요.`, 1); check(Math.floor(a / b), `나머지가 ${a % b}만큼 남아요. 남은 것도 생각해야 하는지 문제를 다시 읽어 봐요.`); }
      // 소수점, 0의 개수
      for (const k of [10, 100, 1000]) for (const v of [ans * k, ans / k]) check(v, A.dec || B.dec || !Number.isInteger(ans) ? '<b>소수점의 위치</b>를 다시 확인해요. 계산한 다음 소수점 아래 자리 수를 세어서 소수점을 찍어요.' : '<b>0의 개수</b>(자릿값)를 다시 확인해요.');
      // 분수
      if (A.frac || B.frac) {
        const fa = A.frac ? [A.w * A.b + A.a, A.b] : [a, 1], fb = B.frac ? [B.w * B.b + B.a, B.b] : [b, 1];
        if (op === '+' || op === '−') { check(op === '+' ? (fa[0] + fb[0]) / (fa[1] + fb[1]) : Math.abs(fa[0] - fb[0]) / Math.abs(fa[1] - fb[1] || 1), '분모끼리 더하거나 빼면 안 돼요. <b>분모를 같게</b> 한 다음 <b>분자끼리</b> 계산해요.', 1);
          if (fa[1] === fb[1] && fa[1] > 1) check(op === '+' ? (fa[0] + fb[0]) / (2 * fa[1]) : NaN, '분모가 같으면 <b>분모는 그대로</b> 두고 분자끼리 더해요.', 0);
          if (A.frac && B.frac && A.w + B.w) check(A.w + B.w + (op === '+' ? A.a / A.b + B.a / B.b : 0) + (op === '−' ? Math.abs(A.a / A.b - B.a / B.b) - 2 * B.w : 0), '분수 부분끼리 뺄 수 없을 때는 자연수에서 1을 받아내려 가분수로 바꿔요.', 1); }
        if (op === '×' && (!A.frac || !B.frac)) check(a, '자연수는 <b>분자에만</b> 곱해요. 분모와 분자에 모두 곱하면 크기가 그대로예요.', 1);
        if (op === '÷') { check((fa[1] / fa[0]) * (fb[0] / fb[1]), '나누어지는 수가 아니라 <b>나누는 수(÷ 뒤의 수)</b>를 뒤집어 곱해요.', 1); check(a * b, '÷ 를 × 로 바꿀 때는 나누는 수를 <b>뒤집어서</b> 곱해요.', 1);
          if (!B.frac) check((fa[0] * b) / fa[1], `(분수) ÷ ${b}는 분모에 ${b}를 곱한 것과 같아요. 분자에 곱하면 더 커져요!`, 0); }
        if (A.frac && A.w) check(op === '×' ? (A.w * A.a / A.b) * b : NaN, '대분수를 곱할 때는 먼저 <b>가분수</b>로 바꿔요. (자연수 × 분모) + 분자가 새 분자예요.', 1);
      }
    }
    // 문제 글로 짐작하기
    const unit = p.unit || '';
    if (/^(cm|m|km|mm|mL|L|g|kg)$/.test(unit)) for (const k of [10, 100, 1000]) { check(ans * k, `답의 <b>단위</b>(${unit})를 확인해요. 단위를 바꿀 때 몇 배인지 다시 생각해 봐요.`, 1); check(ans / k, `답의 <b>단위</b>(${unit})를 확인해요. 단위를 바꿀 때 몇 배인지 다시 생각해 봐요.`, 1); }
    if (/분|시간/.test(unit + qt) && Number.isInteger(ans)) for (const h of [1, 2, 3]) { check(ans + 40 * h, '<b>1시간은 60분</b>이에요. 100분이 아니에요!', 1); check(ans - 40 * h, '<b>1시간은 60분</b>이에요. 100분이 아니에요!', 1); }
    const qn = (qt.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    const sides = qt.match(/가로가? (\d+) ?cm.*세로가? (\d+) ?cm/);
    if (sides && /넓이/.test(qt)) check(2 * (+sides[1] + +sides[2]), '넓이가 아니라 <b>둘레</b>를 구한 것 같아요. 넓이는 가로 × 세로예요.', 1);
    if (sides && /둘레/.test(qt)) check(+sides[1] * +sides[2], '둘레가 아니라 <b>넓이</b>를 구한 것 같아요. 둘레는 네 변의 길이를 모두 더해요.', 1);
    if (Math.abs(x - ans) === 1 && /사이|번째|간격|나무|가로등|도막|자르|양 끝|부터|까지|며칠/.test(qt)) check(x, '하나 차이예요! <b>처음과 끝</b>을 빼먹거나 두 번 세지 않았는지 그림을 그려 확인해요.', 2);
    if (qn.some(v => near(v, x)) && !hits.length) check(x, '문제에 나온 수를 그대로 쓴 것 같아요. <b>무엇을 구하는지</b> 다시 읽어 봐요.', 5);
    return hits.length ? hits.sort((a, b) => a[0] - b[0])[0][1] : null;
  }
  return (p, typed) => { try { return /^g\d-/.test(p.uid || '') || p.elem ? diagnose(p, typed) : null; } catch { return null; } };
})();
