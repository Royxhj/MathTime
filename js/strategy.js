// 학원 문제 푸는 방법: 자주 나오는 풀이 방법을 그림과 예제로 배우고, 그 방법으로 푸는 문제를 풀어 본다.
// 틀린 문제의 글을 읽어서 어떤 방법으로 풀면 좋을지도 알려 준다.
(() => {
  const { big, tip, example, chain, compare } = MT;
  const X = () => MT.picx;
  const pic = f => { try { return `<div class="pic-wrap">${f(X())}</div>`; } catch { return ''; } };

  // test: 문제 글(태그를 뺀 글)로 이 방법을 쓰는 문제인지 알아본다. 앞에 있는 것부터 먼저 살펴본다
  const LIST = [
    { id: 'wrong', icon: '🔄', name: '잘못 계산한 것 바로잡기', short: '잘못한 계산을 거꾸로 해서 어떤 수부터 찾아요',
      test: /잘못하여|실수로|잘못 보았|더 세었다/,
      body: () => `<p>“어떤 수에 ○를 <b>더해야</b> 할 것을 잘못하여 <b>뺐더니</b> …” 같은 문제는 순서가 정해져 있어요.</p>
        ${big('① 잘못한 식 쓰기 → ② 거꾸로 계산해서 어떤 수 찾기 → ③ 바른 식 계산하기')}
        ${pic(x => x.fig(-10, -10, 330, 80, x.Re(0, 0, 90, 44, x.ROSE, { rx: 8 }) + x.T(45, 22, '잘못한 식') + x.D.arrow(96, 22, 126, 22) + x.Re(130, 0, 80, 44, x.SUN, { rx: 8 }) + x.T(170, 22, '어떤 수') + x.D.arrow(216, 22, 246, 22) + x.Re(250, 0, 70, 44, x.LEAF, { rx: 8 }) + x.T(285, 22, '바른 식'), 330))}
        ${example('어떤 수에 15를 더해야 할 것을 잘못하여 15를 뺐더니 40이 되었어요. 바르게 계산하면?', ['잘못한 식: □ − 15 = 40', '거꾸로: □ = 40 + 15 = 55', '바른 식: 55 + 15 = <b>70</b>'])}
        ${compare('<p>40 + 15 = 55로 끝내기 (어떤 수만 구하고 멈춤)</p>', '<p>어떤 수 55를 구한 다음, 바른 식 55 + 15 = 70까지 계산해요.</p>')}
        ${tip('소수점을 빠뜨리면 10배·100배가 되고, 자리를 바꾸면 수가 달라져요. 무엇을 잘못했는지 먼저 밑줄을 그어요.')}` },
    { id: 'gwabu', icon: '🍬', name: '남고 모자라는 문제 (과부족)', short: '한 명에게 더 주려면 얼마가 더 필요한지 생각해요',
      test: /(남고|남아요|남았).{0,40}모자라|모자라.{0,40}(남고|남아요|남았)|모자랐어요/,
      body: () => `<p>“5개씩 주면 4개가 <b>남고</b>, 6개씩 주면 5개가 <b>모자라요</b>”</p>
        ${pic(x => x.fig(-10, -26, 330, 120, x.many(4, i => x.Ci(20 + i * 50, 20, 16, x.SKY, { sw: 2 }) + x.T(20 + i * 50, 20, '5', x.INK, 14)) + x.Re(210, 6, 100, 28, x.LEAF, { rx: 6 }) + x.T(260, 20, '남은 4개', '#2f9e44', 13) + x.T(110, -14, '5개씩 줄 때', x.GRAY, 13) + x.many(4, i => x.Ci(20 + i * 50, 76, 16, x.SUN, { sw: 2 }) + x.T(20 + i * 50, 76, '6', x.INK, 14)) + x.Re(210, 62, 100, 28, x.ROSE, { rx: 6 }) + x.T(260, 76, '모자란 5개', x.RED, 13), 330))}
        ${big('한 명에게 1개씩 더 주는 데 필요한 사탕 = 남은 것 + 모자란 것')}
        ${example('5개씩 주면 4개가 남고, 6개씩 주면 5개가 모자라요. 사람 수와 사탕 수는?', ['한 명에게 1개씩 더 주려면 4 + 5 = 9개가 필요해요.', '사람 수: 9 ÷ 1 = 9명', '사탕: 5 × 9 + 4 = <b>49개</b>'])}
        ${tip('둘 다 남을 때는 (남은 것의 차), 둘 다 모자랄 때는 (모자란 것의 차)를 써요.')}` },
    { id: 'chicken', icon: '🐔', name: '모두 하나라고 생각하기', short: '모두 닭이라고 생각하고, 다리가 얼마나 모자란지 봐요',
      test: /다리를 세어|바퀴를 세어|꼭짓점을 모두 세었더니|변을 모두 세었더니/,
      body: () => `<p>닭(다리 2개)과 토끼(다리 4개)가 섞여 있을 때는 <b>모두 닭이라고 생각</b>해 봐요.</p>
        ${pic(x => x.fig(-6, -6, 320, 70, x.many(5, i => x.D.emoji(24 + i * 56, 24, i < 3 ? '🐔' : '🐰', 34)) + x.T(160, 58, '닭 한 마리를 토끼로 바꾸면 다리 +2', x.RED, 13), 320))}
        ${example('닭과 토끼가 모두 5마리, 다리는 16개예요. 토끼는 몇 마리?', ['모두 닭이라면 다리는 2 × 5 = 10개', '실제보다 16 − 10 = 6개 적어요.', '한 마리를 토끼로 바꿀 때마다 2개씩 늘어나요: 6 ÷ 2 = 3', '토끼: <b>3마리</b>'])}
        ${tip('세발자전거·두발자전거, 삼각형·사각형(변이나 꼭짓점의 수)도 똑같이 풀어요.')}` },
    { id: 'work', icon: '🚰', name: '전체를 1로 보기 (일의 양)', short: '하루(1분)에 하는 양을 분수로 나타내요',
      test: /혼자 하면|수도만 틀면|가득 채우는 데|수도 \d+개를 함께/,
      body: () => `<p>일 전체(물통 전체)를 <b>1</b>로 봐요. 6일 걸리는 사람은 하루에 전체의 <b>${MT.f(1, 6)}</b>을 해요.</p>
        ${pic(x => x.fig(-10, -10, 320, 80, x.Re(0, 0, 300, 40, '#fff') + x.many(6, i => x.Re(i * 50, 0, 50, 40, i < 1 ? x.SKY : '#fff', { sw: 2 })) + x.T(25, 20, '1일', x.INK, 13) + x.T(150, 60, '6일이면 전체 = 1', x.GRAY, 13), 320))}
        ${example('가는 12일, 나는 6일 걸리는 일을 함께 하면?', [`하루에 가: ${MT.f(1, 12)}, 나: ${MT.f(1, 6)}`, `함께: ${MT.f(1, 12)} + ${MT.f(2, 12)} = ${MT.f(3, 12)} = ${MT.f(1, 4)}`, `${MT.f(1, 4)}씩 하면 4일 → <b>4일</b>`])}
        ${tip('중간에 한 사람만 일한 날이 있으면, 그 날 한 양을 먼저 빼고 남은 양을 함께 해요.')}` },
    { id: 'trees', icon: '🌳', name: '나무 심기 (간격의 수)', short: '나무의 수와 간격의 수가 같은지 다른지 그려 봐요',
      test: /간격으로|간격을|도막으로|도막을/,
      body: () => `${pic(x => x.fig(-14, -46, 320, 150, x.L(0, 0, 240, 0, { color: '#ced4da', sw: 8 }) + x.many(5, i => x.tree(i * 60, -2)) + x.T(120, 20, '나무 5그루, 간격 4군데', x.RED, 13) + x.cap(120, 50, '곧은 길(양쪽 끝에 심기): 나무 = 간격 + 1') + x.cap(120, 74, '둥근 길(한 바퀴): 나무 = 간격'), 320))}
        ${big('곧은 길: 나무 = 간격 + 1 · 둥근 길: 나무 = 간격 · 통나무 자르기: 자르는 횟수 = 도막 − 1')}
        ${example('길이 64m인 길의 한쪽에 처음부터 끝까지 8m 간격으로 나무를 심으면?', ['간격의 수: 64 ÷ 8 = 8군데', '곧은 길이므로 나무 = 8 + 1 = <b>9그루</b>'])}
        ${tip('헷갈리면 짧은 길(간격 2~3개)로 그려서 세어 보세요.')}` },
    { id: 'overlap', icon: '🎗️', name: '겹치는 부분 생각하기', short: '겹친 곳(함께 쓴 막대)은 몇 군데인지 세어요',
      test: /겹치게|겹쳐|맞닿도록|맞닿게|붙는 변은|이어 붙여|함께 써요/,
      body: () => `${pic(x => x.tapes(4, '20cm', '3cm 겹침', true))}
        ${big('테이프 n장을 이으면 겹친 곳은 (n − 1)군데')}
        ${example('20cm 테이프 4장을 3cm씩 겹치게 이으면 전체 길이는?', ['4장의 길이: 20 × 4 = 80cm', '겹친 곳: 4 − 1 = 3군데 → 3 × 3 = 9cm', '80 − 9 = <b>71cm</b>'])}
        ${tip('성냥개비로 정사각형을 이을 때도 처음 1개는 4개, 그다음부터는 3개씩 늘어요. 함께 쓰는 막대를 빼는 거예요.')}` },
    { id: 'shapes', icon: '🔺', name: '크기별로 나누어 도형 세기', short: '작은 것 1개짜리, 2개짜리…로 나누어 빠짐없이 세요',
      test: /크고 작은|크기가 서로 다른 것까지|찾을 수 있는 .*(삼각형|사각형|각)/,
      body: () => `${pic(x => x.fig(-10, -10, 280, 120, x.P([[120, 0], [0, 100], [240, 100]], x.SUN) + x.L(120, 0, 80, 100, { color: x.BLUE }) + x.L(120, 0, 160, 100, { color: x.BLUE }) + x.T(40, 84, '①') + x.T(120, 84, '②') + x.T(200, 84, '③'), 280))}
        ${big('① ② ③ 한 칸짜리 3개 + 두 칸짜리(①②, ②③) 2개 + 세 칸짜리 1개 = 6개')}
        ${example('작은 칸이 n개 한 줄로 있으면 크고 작은 도형은?', ['n + (n − 1) + … + 2 + 1', '예: 4칸이면 4 + 3 + 2 + 1 = <b>10개</b>'])}
        ${tip('모눈의 직사각형은 가로 방향 고르는 수 × 세로 방향 고르는 수로 세어요.')}` },
    { id: 'cycle', icon: '📅', name: '되풀이되는 규칙 (요일·시계)', short: '몇 개마다 되풀이되는지 묶어서 세요',
      test: /요일|빨라지는|늦어지는|앞서 가는|번째 바둑돌|번째 구슬|처럼 같은 규칙으로|며칠째/,
      body: () => `${pic(x => x.fig(-6, -6, 330, 60, x.many(7, i => x.Re(i * 46, 0, 42, 40, i === 0 ? x.ROSE : '#fff', { sw: 2, rx: 6 }) + x.T(i * 46 + 21, 20, '일월화수목금토'[i], x.INK, 15)), 330))}
        ${big('요일은 7일마다, ●○●● 같은 규칙은 한 묶음마다 되풀이돼요')}
        ${example('오늘이 월요일이면 30일 뒤는 무슨 요일?', ['30 ÷ 7 = 4 … 2', '7일씩 4번은 다시 월요일, 2일 더 → <b>수요일</b>'])}
        ${tip('나머지가 0이면 같은 요일이에요. 나머지만큼 더 가요.')}` },
    { id: 'pattern', icon: '🔢', name: '규칙 찾아 식 만들기', short: '1번째, 2번째, 3번째를 표로 써서 늘어나는 수를 봐요',
      test: /번째 수|규칙에 따라|처럼 곱해요|처럼 1부터|칸이면 성냥개비|성냥개비로|뛰어 세어요/,
      body: () => `${MT.D.table(['순서', '1', '2', '3', '4'], [['개수', '4', '7', '10', '13']])}
        ${big('3씩 늘어나요 → □번째 = 4 + 3 × (□ − 1)')}
        ${example('위 규칙에서 10번째 수는?', ['4 + 3 × (10 − 1) = 4 + 27', '= <b>31</b>'])}
        ${tip('표를 3~4개만 써 봐도 규칙이 보여요. 늘어나는 수가 일정하지 않으면 늘어나는 수의 규칙을 다시 찾아요.')}` },
    { id: 'count', icon: '📋', name: '빠짐없이 세기 (표와 나열)', short: '하나를 정해 놓고 나머지를 차례로 바꿔요',
      test: /방법은 모두 몇 가지|몇 가지일까요|만족하는 .*(몇 개|얼마)|숫자 카드.*(모두 몇 개|몇 번째)|나타내는 방법/,
      body: () => `<p>큰 것부터(또는 작은 것부터) <b>하나를 정해 놓고</b> 나머지를 차례로 바꿔 가며 써요.</p>
        ${MT.D.table(['100원', '50원', '10원', '합'], [['1개', '0개', '0개', '100원'], ['0개', '2개', '0개', '100원'], ['0개', '1개', '5개', '100원']])}
        ${example('숫자 카드 1, 2, 3으로 만들 수 있는 세 자리 수는?', ['백의 자리 1: 123, 132', '백의 자리 2: 213, 231', '백의 자리 3: 312, 321', '<b>6개</b>'])}
        ${tip('0은 맨 앞에 올 수 없어요. 같은 것을 두 번 세지 않았는지 확인해요.')}` },
    { id: 'best', icon: '🏆', name: '가장 크게·가장 가깝게 만들기', short: '높은 자리에 큰 숫자, 차가 작으려면 높은 자리를 비슷하게',
      test: /가장 큰 (곱|수|대분수)|가장 작을 때|가장 가까운|가장 클 때|가장 작은 수/,
      body: () => `${big('곱을 크게: 큰 숫자를 높은 자리와 곱하는 수에 · 차를 작게: 높은 자리 숫자의 차를 가장 작게')}
        ${example('카드 1, 9, 4, 8로 (세 자리 수) × (한 자리 수)의 가장 큰 곱은?', ['가장 큰 9를 곱하는 수로: 841 × 9 = 7569', '8을 곱하는 수로: 941 × 8 = 7528', '비교하면 <b>7569</b>'])}
        ${tip('후보를 두세 개 만들어 직접 계산해서 비교해요. 감으로 하나만 고르면 틀리기 쉬워요.')}` },
    { id: 'back', icon: '⏪', name: '거꾸로 풀기', short: '마지막에 남은 것부터 처음으로 거슬러 올라가요',
      test: /(나머지|남은 [가-힣]+)의 .{0,60}(남은|아직|남았)|처음 .*(몇|얼마)일까요/,
      body: () => `${pic(x => x.fig(-6, -6, 330, 60, x.Re(0, 0, 90, 40, x.SKY, { rx: 8 }) + x.T(45, 20, '처음 ?') + x.D.arrow(176, 20, 100, 20, { color: x.RED }) + x.Re(180, 0, 140, 40, x.SUN, { rx: 8 }) + x.T(250, 20, '마지막에 남은 수'), 330))}
        ${big('남은 양이 전체의 몇 분의 몇인지 → 그 앞의 양 구하기를 되풀이')}
        ${example(`전체의 ${MT.f(1, 4)}을 쓰고, 남은 것의 ${MT.f(1, 3)}을 썼더니 6개가 남았어요. 처음은?`, [`6개는 남은 것의 ${MT.f(2, 3)} → 남은 것: 6 ÷ 2 × 3 = 9개`, `9개는 전체의 ${MT.f(3, 4)} → 전체: 9 ÷ 3 × 4 = <b>12개</b>`])}
        ${tip('“무엇의” 몇 분의 몇인지 꼭 확인해요. 전체의 ⅓과 남은 것의 ⅓은 달라요.')}` },
    { id: 'box', icon: '🟦', name: '□로 나타내기 (합과 차, 몇 배)', short: '가장 작은 것을 □로 두고 나머지를 □로 나타내요',
      test: /의 \d배|보다 \d+[가-힣]* ?(많|적|길|짧|커|작)|평균/,
      body: () => `${pic(x => x.fig(-50, -6, 340, 110, x.T(-24, 16, '나', x.INK, 15) + x.Re(0, 0, 80, 30, x.SKY, { sw: 2 }) + x.T(40, 15, '□', x.INK, 15) + x.T(-24, 66, '가', x.INK, 15) + x.Re(0, 50, 80, 30, x.SKY, { sw: 2 }) + x.T(40, 65, '□', x.INK, 15) + x.Re(80, 50, 50, 30, x.ROSE, { sw: 2 }) + x.T(105, 65, '9', x.RED, 15), 340))}
        ${big('가 = □ + 9 → 가 + 나 = □ × 2 + 9')}
        ${example('가와 나의 합은 41이고, 가는 나보다 9 커요. 나는?', ['□ × 2 + 9 = 41', '□ × 2 = 32 → □ = <b>16</b>'])}
        ${tip('막대(띠) 그림을 그리면 □가 몇 개인지 바로 보여요.')}` },
  ];
  const plain = h => String(h).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  MT.strategies = LIST;
  MT.strategyOf = p => (p && p.q ? LIST.find(s => s.test.test(plain(p.q))) : null) || null;
  // 틀린 문제 아래에 붙일 안내
  MT.strategyLink = p => { const s = MT.strategyOf(p); return s ? `<a class="strategy-link" href="#/strategy/${s.id}">${s.icon} 이 문제는 <b>「${s.name}」</b> 방법으로 풀어요. 방법 배우기 ▶</a>` : ''; };

  // 이 방법으로 푸는 문제를 문제 은행에서 찾는다
  function practice(s, grade) {
    const out = [], banks = [MT.acad2, MT.acad, MT.top, MT.hard].filter(Boolean);
    const ids = MT.curriculum.filter(g => g.grade <= Math.max(grade, 2) && g.grade < 7).flatMap(g => g.semesters.flatMap(x => x.units.map(u => u.id)));
    for (const id of MT.shuffle(ids)) for (const b of banks) for (const g of MT.shuffle((b[id] || []).slice())) {
      if (out.length >= 3 || out.some(o => o.id === id)) break;
      try { const p = g(); if (p && p.steps && s.test.test(plain(p.q))) out.push({ id, p }); } catch { /* 건너뛴다 */ }
    }
    return out;
  }

  function viewList() {
    const { header } = MT.ui;
    MT.ui.app.innerHTML = header('🧭 학원 문제 푸는 방법', '#/') + `<main class="wrap">
      <section class="card"><p class="caption">학원 심화 문제는 늘 쓰는 “푸는 방법”이 있어요. 그림과 예제로 배우고, 그 방법으로 푸는 문제를 풀어 봐요.</p></section>
      <div class="strategy-list">${LIST.map(s => `<a class="card contest-card strategy-card" href="#/strategy/${s.id}"><span class="mc-icon">${s.icon}</span><span class="mc-body"><b>${s.name}</b><small>${s.short}</small></span><span class="go">▶</span></a>`).join('')}</div></main>`;
    window.scrollTo(0, 0);
  }

  function viewOne(s) {
    const { header, stepsHTML, answerText, unitName } = MT.ui, me = MT.store.me(), grade = (me && me.grade) || 6;
    const draw = () => {
      const list = practice(s, grade);
      MT.ui.app.innerHTML = header(`${s.icon} ${s.name}`, '#/strategy') + `<main class="wrap">
        <section class="card lesson strategy-body"><h2>${s.icon} ${s.name}</h2><p class="caption">${s.short}</p>${s.body()}</section>
        <h2 class="sec-title">✏️ 이 방법으로 풀어 봐요</h2>
        ${list.length ? list.map(({ id, p }, k) => `<section class="card strategy-q"><b class="ws-no">${k + 1}.</b> <small class="u-stat">${unitName(id)}</small><div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}
          <details><summary>💡 풀이 보기</summary>${stepsHTML(p)}<div class="answer-line">정답: <b>${answerText(p)}</b></div></details>
          <a class="btn mini" href="#/unit/${id}">이 단원으로 가기</a></section>`).join('') : '<section class="card"><p>지금 학년에 맞는 문제가 없어요. 학년을 올리면 더 많은 문제가 나와요.</p></section>'}
        <div class="row wrap-row"><button class="btn primary" id="more">🔁 다른 문제</button><a class="btn ghost" href="#/strategy">다른 방법 보기</a></div></main>`;
      MT.ui.app.querySelector('#more').onclick = () => { draw(); window.scrollTo(0, 0); };
      if (MT.fixJosa) MT.fixJosa(MT.ui.app);
    };
    draw();
    window.scrollTo(0, 0);
  }

  (MT.routes = MT.routes || {}).strategy = h => { const s = LIST.find(x => x.id === h[1]); return s ? viewOne(s) : viewList(); };
})();
