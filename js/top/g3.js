// 최상위 문제 은행: 3학년
(() => {
  const { R, pick, fmt, f } = MT;
  const N = (q, answer, unit, hint, steps, pic) => ({ q, type: 'number', answer, unit, hint, steps, pic });
  const T = (id, ...gens) => { MT.top = MT.top || {}; (MT.top[id] = MT.top[id] || []).push(...gens); };

  T('g3-addsub3',
    () => { const ds = MT.distinct(1, 9, 4).concat([0]), big = ds.slice().sort((a, b) => b - a), small = ds.filter(x => x).sort((a, b) => a - b);
      const mx = big[0] * 100 + big[1] * 10 + big[2];
      const sm = small[0] * 100 + (ds.includes(0) ? 0 : small[1]) * 10 + (ds.includes(0) ? small[1] : small[2]);
      return N(`숫자 카드 ${MT.shuffle(ds.slice()).join(', ')} 중에서 3장을 골라 세 자리 수를 만들어요. 가장 큰 수와 가장 작은 수의 차는 얼마일까요?`, mx - sm, '', '0은 백의 자리에 올 수 없어요.', [`가장 큰 수: ${mx}`, `가장 작은 수: ${sm} (0은 십의 자리에)`, `${mx} − ${sm} = <b>${mx - sm}</b>`]); },
    () => { const x = R(300, 700), a = R(120, x - 60), b = R(100, 299), wrong = x + a, right = x - a;
      return N(`어떤 수에서 ${a}를 빼야 할 것을 잘못하여 더했더니 ${wrong}가 되었어요. 바르게 계산한 값과 ${b}의 합은 얼마일까요?`, right + b, '', '잘못한 계산을 거꾸로 해서 어떤 수를 구해요.', [`어떤 수: ${wrong} − ${a} = ${x}`, `바른 계산: ${x} − ${a} = ${right}`, `${right} + ${b} = <b>${right + b}</b>`]); },
  );

  T('g3-plane',
    () => { const n = R(2, 4), m = R(2, 3);
      const cnt = (n * (n + 1) / 2) * (m * (m + 1) / 2);
      return N(`가로로 ${n}칸, 세로로 ${m}칸인 모눈(작은 정사각형 ${n * m}개)에서 찾을 수 있는 크고 작은 직사각형(정사각형 포함)은 모두 몇 개일까요?`, cnt, '개', '가로 방향으로 고르는 방법과 세로 방향으로 고르는 방법을 곱해요.', [`가로 선 고르기: ${n * (n + 1) / 2}가지`, `세로 선 고르기: ${m * (m + 1) / 2}가지`, `${n * (n + 1) / 2} × ${m * (m + 1) / 2} = <b>${cnt}개</b>`]); },
    () => { const s = R(3, 8), k = R(3, 5), w = s * k, h = s * pick([1, 2]), per = 2 * (w + h);
      return N(`둘레가 ${per}cm인 직사각형을 크기가 같은 정사각형 ${k * (h / s)}개로 빈틈없이 나누었어요. 정사각형이 가로로 ${k}개씩 있다면 정사각형 한 개의 둘레는 몇 cm일까요?`, 4 * s, 'cm', '직사각형의 가로, 세로를 정사각형 한 변으로 나타내요.', [`가로 = 한 변 × ${k}, 세로 = 한 변 × ${h / s}`, `둘레 = 한 변 × ${2 * (k + h / s)} = ${per} → 한 변 ${s}cm`, `${s} × 4 = <b>${4 * s}cm</b>`]); },
  );

  T('g3-div',
    () => { const a = R(3, 9), b = R(2, 9), c = a * b;
      const lo = R(1, 3), cnt = Array.from({ length: 50 }, (_, i) => i + 1).filter(x => x % a === 0 && x % b === 0).length;
      return N(`1부터 50까지의 수 중에서 ${a}로도 나누어떨어지고 ${b}로도 나누어떨어지는 수는 몇 개일까요?`, cnt, '개', `${a}단과 ${b}단에 함께 나오는 수를 찾아요.`, [`두 단에 함께 나오는 가장 작은 수: ${MT.lcm(a, b)}`, `50까지 ${MT.lcm(a, b)}의 배수: <b>${cnt}개</b>`]); },
    () => { const kids = R(3, 8), each = R(3, 9), extra = R(1, kids - 1), more = R(2, 5);
      const total = kids * each;
      return N(`사탕을 ${kids}명이 똑같이 나누면 한 명이 ${each}개씩 가져요. 같은 사탕을 ${kids * more}명이 똑같이 나눈다면 한 명이 몇 개씩 가져야 할까요? (나누어떨어지지 않으면 남는 것은 버려요)`, Math.floor(total / (kids * more)), '개', '먼저 사탕 전체 개수를 구해요.', [`전체: ${kids} × ${each} = ${total}개`, `${total} ÷ ${kids * more} = <b>${Math.floor(total / (kids * more))}</b>${total % (kids * more) ? ` … ${total % (kids * more)}` : ''}`]); },
  );

  T('g3-mul1',
    () => { const a = R(2, 9), b = R(1, 9), c = R(3, 9), n = (a * 100 + 10 * b + R(0, 9));
      const d = R(3, 8), lo = d * 100;
      const k = Math.floor(999 / d), bigK = Array.from({ length: 1000 }, (_, i) => i).filter(x => x >= 100 && x <= 999 && x % d === 0);
      return N(`${d}에 어떤 수를 곱했더니 세 자리 수가 되었어요. 어떤 수가 될 수 있는 자연수는 모두 몇 개일까요?`, bigK.length, '개', `${d} × □가 100 이상 999 이하가 되는 □를 찾아요.`, [`가장 작은 □: ${Math.ceil(100 / d)} (${d} × ${Math.ceil(100 / d)} = ${d * Math.ceil(100 / d)})`, `가장 큰 □: ${Math.floor(999 / d)} (${d} × ${Math.floor(999 / d)} = ${d * Math.floor(999 / d)})`, `${Math.floor(999 / d)} − ${Math.ceil(100 / d)} + 1 = <b>${bigK.length}개</b>`]); },
    () => { const p = R(120, 350), q = R(3, 6), r = R(2, 5), s = R(150, 300);
      return N(`한 개에 ${p}원인 지우개 ${q}개와 한 개에 ${s}원인 연필 ${r}자루를 샀어요. ${fmt(Math.ceil((p * q + s * r + 1) / 1000) * 1000)}원을 냈다면 거스름돈은 얼마일까요?`, Math.ceil((p * q + s * r + 1) / 1000) * 1000 - p * q - s * r, '원', '물건값을 각각 구해서 더해요.', [`지우개: ${p} × ${q} = ${p * q}원`, `연필: ${s} × ${r} = ${s * r}원`, `거스름돈: <b>${fmt(Math.ceil((p * q + s * r + 1) / 1000) * 1000 - p * q - s * r)}원</b>`]); },
  );

  T('g3-lentime',
    () => { const run = pick([5, 6, 8, 10]), hrs = R(1, 2), lap = R(20, 45), laps = R(2, 4), sec = (hrs * 60 + lap) * 60;
      const t = lap * laps;
      return N(`호수 한 바퀴를 도는 데 ${lap}분이 걸려요. ${laps}바퀴를 돌고, 바퀴 사이에 ${run}분씩 쉬었다면 모두 몇 분 걸렸을까요?`, t + run * (laps - 1), '분', `쉬는 것은 ${laps - 1}번이에요.`, [`도는 시간: ${lap} × ${laps} = ${t}분`, `쉬는 시간: ${run} × ${laps - 1} = ${run * (laps - 1)}분`, `<b>${t + run * (laps - 1)}분</b> (= ${Math.floor((t + run * (laps - 1)) / 60)}시간 ${(t + run * (laps - 1)) % 60}분)`]); },
    () => { const km = R(2, 5), m = R(100, 900), back = R(500, 2500), tot = km * 1000 + m + back;
      return N(`집에서 도서관까지 ${km}km ${m}m 걸어갔다가, 오는 길에 ${back}m 떨어진 공원에 들렀다가 집으로 왔어요. 공원에서 집까지는 ${fmt(km * 1000 + m - back)}m예요. 모두 몇 m를 걸었을까요?`, (km * 1000 + m) + back + (km * 1000 + m - back), 'm', '1km = 1000m로 바꾸어 모두 더해요.', [`가는 길: ${fmt(km * 1000 + m)}m`, `도서관 → 공원: ${fmt(back)}m, 공원 → 집: ${fmt(km * 1000 + m - back)}m`, `<b>${fmt(2 * (km * 1000 + m))}m</b>`]); },
  );

  T('g3-frac',
    () => { const d = pick([6, 8, 10, 12]), a = R(1, d / 2 - 1), b = R(1, d - a - 2), left = d - a - b;
      return N(`피자 한 판을 똑같이 ${d}조각으로 나누었어요. 형이 전체의 ${f(a, d)}, 동생이 전체의 ${f(b, d)}를 먹었어요. 남은 조각은 전체의 몇 분의 몇일까요? (분자를 써요, 분모는 ${d})`, left, '', `${d}조각 중 먹은 조각 수를 빼요.`, [`먹은 조각: ${a} + ${b} = ${a + b}조각`, `남은 조각: ${d} − ${a + b} = ${left}조각 → ${f(left, d)}`, `분자 <b>${left}</b>`]); },
    () => { const d = pick([3, 4, 5, 6]), n = R(1, d - 1), k = R(2, 6), whole = d * k, part = n * k;
      return N(`어떤 수의 ${f(n, d)}가 ${part}예요. 어떤 수는 얼마일까요?`, whole, '', `${f(1, d)}부터 구해요.`, [`${f(n, d)}가 ${part}이면 ${f(1, d)}는 ${part} ÷ ${n} = ${k}`, `어떤 수: ${k} × ${d} = <b>${whole}</b>`]); },
  );

  T('g3-mul2',
    () => { const a = R(12, 39), b = R(12, 39), c = R(11, 29);
      return N(`어떤 수에 ${a}를 곱해야 할 것을 잘못하여 ${a}를 더했더니 ${b + a}가 되었어요. 바르게 계산하면 얼마일까요?`, b * a, '', '어떤 수부터 구해요.', [`어떤 수: ${b + a} − ${a} = ${b}`, `${b} × ${a} = <b>${b * a}</b>`]); },
    () => { const rows = R(12, 25), cols = R(12, 25), miss = R(1, 3), s = R(2, 4);
      return N(`강당에 의자를 한 줄에 ${cols}개씩 ${rows}줄 놓았어요. 그중 ${miss}줄은 ${s}개씩 비어 있어요. 사람이 모두 앉았다면 앉은 사람은 몇 명일까요?`, rows * cols - miss * s, '명', '전체 의자 수에서 빈 의자 수를 빼요.', [`의자: ${cols} × ${rows} = ${rows * cols}개`, `빈 의자: ${s} × ${miss} = ${s * miss}개`, `<b>${rows * cols - miss * s}명</b>`]); },
  );

  T('g3-divrem',
    () => { const d = R(4, 9), lo = R(30, 60), hi = lo + R(20, 30), r = R(1, d - 1);
      const xs = []; for (let x = lo + 1; x < hi; x++) if (x % d === r) xs.push(x);
      return N(`${lo}보다 크고 ${hi}보다 작은 수 중에서 ${d}로 나누면 나머지가 ${r}인 수는 모두 몇 개일까요?`, xs.length, '개', `${d}의 배수에 ${r}을 더한 수를 찾아요.`, [`${xs.join(', ')}`, `<b>${xs.length}개</b>`]); },
    () => { const d = R(5, 9), q = R(6, 12), r = d - 1, n = d * q + r;
      return N(`어떤 수를 ${d}로 나누었을 때 나올 수 있는 나머지 중 가장 큰 나머지가 나오고, 몫은 ${q}예요. 어떤 수는 얼마일까요?`, n, '', `나머지는 나누는 수 ${d}보다 작아요.`, [`가장 큰 나머지: ${r}`, `${d} × ${q} + ${r} = <b>${n}</b>`]); },
  );

  T('g3-circle',
    () => { const r = R(2, 6), n = R(3, 6);
      return N(`반지름이 ${r}cm인 원 ${n}개를 서로 맞닿게 한 줄로 그렸어요. 양 끝 원의 바깥쪽 끝 사이의 길이는 몇 cm일까요?`, 2 * r * n, 'cm', '원 하나의 지름을 먼저 구해요.', [`지름: ${r} × 2 = ${2 * r}cm`, `${2 * r} × ${n} = <b>${2 * r * n}cm</b>`]); },
    () => { const r = R(2, 5), a = R(2, 4), b = R(1, 3);
      return N(`직사각형 안에 반지름이 ${r}cm인 원을 가로로 ${a}개, 세로로 ${b}개 서로 맞닿게 꼭 맞게 넣었어요. 직사각형의 둘레는 몇 cm일까요?`, 2 * (2 * r * a + 2 * r * b), 'cm', '가로는 지름 몇 개, 세로는 지름 몇 개인지 봐요.', [`가로: ${2 * r} × ${a} = ${2 * r * a}cm`, `세로: ${2 * r} × ${b} = ${2 * r * b}cm`, `둘레: (${2 * r * a} + ${2 * r * b}) × 2 = <b>${2 * (2 * r * a + 2 * r * b)}cm</b>`]); },
  );

  T('g3-frac2',
    () => { const d = pick([4, 5, 6, 8]), n = R(1, d - 2), k = R(2, 5), tot = d * k * 2, a = tot * n / d, rest = tot - a, m = pick([2, 3]);
      if (rest % m) return MT.top['g3-frac2'][1]();
      return N(`구슬 ${tot}개 중 ${f(n, d)}를 동생에게 주고, 남은 구슬의 ${f(1, m)}를 친구에게 주었어요. 남은 구슬은 몇 개일까요?`, rest - rest / m, '개', '차례로 나누어 준 구슬 수를 구해요.', [`동생: ${tot}의 ${f(n, d)} = ${a}개, 남은 것 ${rest}개`, `친구: ${rest}의 ${f(1, m)} = ${rest / m}개`, `<b>${rest - rest / m}개</b>`]); },
    () => { const d = pick([5, 7, 8, 9]), xs = []; for (let n = 1; n < 3 * d; n++) if (n > d && n < 2 * d) xs.push(n);
      return N(`분모가 ${d}인 가분수 중에서 1보다 크고 2보다 작은 분수는 모두 몇 개일까요?`, xs.length, '개', `${f(d, d)} = 1, ${f(2 * d, d)} = 2예요.`, [`분자가 ${d + 1}부터 ${2 * d - 1}까지`, `<b>${xs.length}개</b>`]); },
  );

  T('g3-volwt',
    () => { const L = R(3, 5), ml = R(1, 9) * 100, cup = pick([200, 250, 300, 400]), k = R(3, 6), left = L * 1000 + ml - cup * k;
      return N(`물이 ${L}L ${ml}mL 들어 있는 통에서 ${cup}mL짜리 컵으로 ${k}번 덜어 냈어요. 통에 남은 물은 몇 mL일까요?`, left, 'mL', '1L = 1000mL로 바꾸어 계산해요.', [`처음: ${fmt(L * 1000 + ml)}mL`, `덜어 낸 물: ${cup} × ${k} = ${fmt(cup * k)}mL`, `<b>${fmt(left)}mL</b>`]); },
    () => { const box = R(300, 800), item = R(150, 400), n = R(4, 8), tot = box + item * n;
      const k = R(2, Math.max(2, n - 2)), after = box + item * (n - k);
      return N(`똑같은 책 ${n}권이 든 상자의 무게가 ${Math.floor(tot / 1000)}kg ${tot % 1000}g이에요. 책을 ${k}권 꺼냈더니 ${Math.floor(after / 1000) ? `${Math.floor(after / 1000)}kg ` : ''}${after % 1000}g이 되었어요. 빈 상자의 무게는 몇 g일까요?`, box, 'g', '꺼낸 책의 무게로 책 한 권의 무게를 먼저 구해요.', [`책 ${k}권: ${fmt(tot)} − ${fmt(after)} = ${fmt(item * k)}g → 한 권 ${item}g`, `책 ${n}권: ${item} × ${n} = ${fmt(item * n)}g`, `상자: ${fmt(tot)} − ${fmt(item * n)} = <b>${box}g</b>`]); },
  );

  T('g3-data',
    () => { const per = 10, small = 1, v = [R(12, 45), R(12, 45), R(12, 45)], names = ['가', '나', '다'];
      const big = v.map(x => Math.floor(x / 10)), sm = v.map(x => x % 10), tot = v.reduce((a, b) => a + b, 0);
      return N(`그림그래프에서 큰 그림은 10명, 작은 그림은 1명을 나타내요. 마을 가는 큰 그림 ${big[0]}개와 작은 그림 ${sm[0]}개, 나는 큰 그림 ${big[1]}개와 작은 그림 ${sm[1]}개, 다는 큰 그림 ${big[2]}개와 작은 그림 ${sm[2]}개예요. 세 마을의 학생은 모두 몇 명일까요?`, tot, '명', '마을마다 학생 수를 구해서 더해요.', [v.map((x, i) => `${names[i]}: ${x}명`).join(', '), `<b>${tot}명</b>`]); },
    () => { let tot, a, b, c, d; do { tot = R(80, 150); a = R(20, 40); b = R(15, 35); d = R(8, 30); c = tot - a - b - d; } while (c < 8 || c === d);
      return N(`과수원 네 곳의 사과 수확량은 모두 ${tot}상자예요. 가 과수원은 ${a}상자, 나 과수원은 ${b}상자이고, 라 과수원은 다 과수원보다 ${c - d > 0 ? `${c - d}상자 적어요` : `${d - c}상자 많아요`}. 다 과수원의 수확량은 몇 상자일까요?`, c, '상자', '다와 라를 합한 양을 먼저 구해요.', [`다 + 라 = ${tot} − ${a} − ${b} = ${c + d}`, c - d > 0 ? `다 = (${c + d} + ${c - d}) ÷ 2` : `다 = (${c + d} − ${d - c}) ÷ 2`, `<b>${c}상자</b>`]); },
  );
})();
