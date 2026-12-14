// 서술형 연습: 풀이 과정의 빈칸을 차례로 채우면서 서술형 답안을 쓰는 순서를 익힌다.
// 풀이 단계마다 마지막 '=' 뒤의 수를 빈칸으로 만든다. 그래서 빈칸의 답은 풀이에 적힌 수와 같다.
(() => {
  const S = MT.store;
  const NUM = /=\s*([\d,]+(?:\.\d+)?)(?=\s*(?:[가-힣a-zA-Z²³°%)(,]|→|$))/g;
  const num = s => Number(String(s).replace(/,/g, ''));
  // 단계 하나를 [앞 글, 빈칸 값, 뒤 글]로 나눈다. 빈칸을 만들 수 없으면 null
  function cut(step) {
    const s = String(step).replace(/<\/?b>/g, '');
    if (/</.test(s)) return null;
    let m, last = null;
    NUM.lastIndex = 0;
    while ((m = NUM.exec(s))) last = m;
    if (!last) return null;
    // 식의 한 부분(5k × □처럼)이면 빈칸으로 만들지 않는다
    if (/^[a-zA-Z]*\s*[×÷+−-]/.test(s.slice(last.index + last[0].length))) return null;
    const at = last.index + last[0].indexOf(last[1]);
    return [s.slice(0, at), last[1], s.slice(at + last[1].length)];
  }
  // 빈칸이 2개 이상인 문제만 쓴다
  function make(id) {
    const banks = [MT.acad2, MT.acad, MT.top, MT.hard].filter(Boolean), gens = banks.flatMap(b => b[id] || []);
    for (let k = 0; k < 40 && gens.length; k++) {
      try {
        const p = MT.pick(gens)();
        if (!p || !p.steps) continue;
        const parts = p.steps.filter(s => !/<svg/.test(s)).map(s => ({ raw: s, cut: cut(s) }));
        if (parts.filter(x => x.cut).length >= 2) return { p, parts };
      } catch { /* 다른 문제 */ }
    }
    return null;
  }

  function view(id) {
    const { header, info, esc } = MT.ui, inf = info(id);
    if (!inf || !id.startsWith('g')) { location.hash = '#/'; return; }
    const N = 5, st = { k: 0, items: [], first: 0, total: 0, used: new Set() };
    const next = () => { let it = null; for (let t = 0; t < 6 && !it; t++) { const c = make(id); if (c && !st.used.has(c.p.q)) it = c; } if (it) st.used.add(it.p.q); return it; };

    function drawProblem() {
      const it = next();
      if (!it) { MT.ui.app.innerHTML = header('✍️ 서술형 연습', `#/unit/${id}`) + '<main class="wrap"><section class="card"><p>이 단원에는 아직 서술형으로 연습할 문제가 없어요.</p></section></main>'; return; }
      const { p, parts } = it;
      let i = 0, tries = 0;
      MT.ui.app.innerHTML = header(`✍️ 서술형 연습 · ${inf.u.title}`, `#/unit/${id}`) + `<main class="wrap">
        <div class="progress">${Array.from({ length: N }, (_, k) => `<span class="dot ${k < st.k ? 'ok' : k === st.k ? 'now' : ''}"></span>`).join('')}</div>
        <section class="card question"><div class="q-num">문제 ${st.k + 1}</div><div class="q-text">${p.q}</div>${p.pic ? `<div class="pic-wrap">${p.pic}</div>` : ''}</section>
        <section class="card write-card"><h3>✍️ 풀이 과정 쓰기</h3><p class="caption">서술형은 <b>무엇을 구하는지 → 식 → 계산 → 답</b> 순서로 써요. 빈칸에 알맞은 수를 넣어 풀이를 완성해요.</p>
          <ol class="steps write-steps" id="ws"></ol><div id="wfb"></div></section></main>`;
      const ol = MT.ui.app.querySelector('#ws'), wfb = MT.ui.app.querySelector('#wfb');
      const step = () => {
        // 빈칸이 없는 단계는 그대로 보여 주고 넘어간다
        while (i < parts.length && !parts[i].cut) { ol.insertAdjacentHTML('beforeend', `<li>${parts[i].raw}</li>`); i++; }
        if (i >= parts.length) return finish();
        const [a, , b] = parts[i].cut;
        tries = 0;
        ol.insertAdjacentHTML('beforeend', `<li class="now">${a}<input class="ans small w-blank" id="wb" inputmode="decimal" autocomplete="off" aria-label="빈칸" placeholder="?">${b} <button class="btn mini primary" id="wok">확인</button></li>`);
        const inp = MT.ui.app.querySelector('#wb');
        inp.focus({ preventScroll: true });
        inp.closest('li').scrollIntoView({ block: 'nearest' });
        const check = () => {
          const v = inp.value.trim();
          if (!v) return;
          const want = parts[i].cut[1], li = inp.closest('li');
          if (num(v) === num(want)) {
            if (tries === 0) st.first++;
            st.total++;
            li.classList.remove('now'); li.classList.add('done');
            li.innerHTML = `${esc(a)}<b class="w-ok">${want}</b>${esc(b)} ✅`;
            wfb.innerHTML = '';
            i++; step();
          } else if (tries === 0) {
            tries = 1; inp.value = ''; inp.focus();
            wfb.innerHTML = '<div class="fb retry"><div class="fb-title">🤔 다시 계산해 볼까요?</div><div class="hint">빈칸 앞에 있는 식을 차례로 계산해 보세요.</div></div>';
          } else {
            st.total++;
            li.classList.remove('now'); li.classList.add('miss');
            li.innerHTML = `${esc(a)}<b class="w-miss">${want}</b>${esc(b)} <small>(내가 쓴 답: ${esc(v)})</small>`;
            wfb.innerHTML = '';
            i++; step();
          }
        };
        MT.ui.app.querySelector('#wok').onclick = check;
        inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      };
      const finish = () => {
        const ans = MT.ui.answerText(p);
        wfb.innerHTML = `<div class="fb good"><div class="fb-title">🎉 풀이를 완성했어요!</div>
          <div class="write-model"><b>📝 이렇게 쓰면 서술형 만점이에요</b><ol>${parts.map(x => `<li>${x.raw}</li>`).join('')}</ol><p>따라서 답은 <b>${ans}</b>입니다.</p></div>
          <button class="btn primary" id="wnext">${st.k + 1 < N ? '다음 문제 ▶' : '결과 보기 🏁'}</button></div>`;
        MT.ui.app.querySelector('#wnext').onclick = () => { st.k++; if (st.k < N) { drawProblem(); window.scrollTo(0, 0); } else result(); };
      };
      step();
    }

    function result() {
      const pct = st.total ? Math.round((st.first / st.total) * 100) : 0;
      if (S.me()) S.setStars(id + '@w', pct >= 90 ? 3 : pct >= 70 ? 2 : 1);
      MT.ui.app.innerHTML = header('✍️ 서술형 연습 결과', `#/unit/${id}`) + `<main class="wrap"><section class="card result">
        <div class="big-icon">${pct >= 90 ? '🏆' : pct >= 70 ? '😊' : '💪'}</div><h2>빈칸 ${st.total}개 중 ${st.first}개를 한 번에 맞혔어요</h2><p>${pct}점</p>
        <p class="caption">서술형 시험에서는 식과 계산 과정을 빠뜨리지 않고 쓰는 것이 중요해요.</p>
        <div class="row wrap-row"><button class="btn primary" id="again">🔁 다시 하기</button><a class="btn ghost" href="#/unit/${id}">단원으로</a></div></section></main>`;
      MT.ui.app.querySelector('#again').onclick = () => view(id);
      MT.ui.checkBadges();
      window.scrollTo(0, 0);
    }
    drawProblem();
    window.scrollTo(0, 0);
  }

  MT.writeCut = cut;
  (MT.routes = MT.routes || {}).write = h => view(h[1]);
})();
