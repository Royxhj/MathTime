// 캐릭터 방과 먹이 상점: 먹이로 가구를 사서 방을 꾸민다. 방은 모든 캐릭터가 함께 쓴다
(() => {
  const S = MT.store;
  const U = () => MT.ui;
  const K = '#2b2440';
  const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const r = (x, y, w, h, f, rx = 4, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const c = (x, y, q, f, e = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${e}/>`;
  const el = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const NS = 'stroke="none"';
  const star = (x, y, s, f) => p(`M${x} ${y - s}l${s * 0.3} ${s * 0.65}l${s * 0.7} ${s * 0.1}l${-s * 0.5} ${s * 0.5}l${s * 0.1} ${s * 0.75}l${-s * 0.6} ${-s * 0.4}l${-s * 0.6} ${s * 0.4}l${s * 0.1} ${-s * 0.75}l${-s * 0.5} ${-s * 0.5}l${s * 0.7} ${-s * 0.1}z`, f, NS);
  const many = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
  const dots = (f, a, b, draw) => many(a, i => many(b, j => draw(22 + i * (356 / (a - 1)) + (j % 2 ? 18 : 0), 20 + j * 46, f)));
  const wall = (base, over = '') => r(0, 0, 400, 210, base, 0, NS) + over;
  const floor = (base, over = '') => r(0, 206, 400, 114, base, 0, NS) + over + r(0, 200, 400, 9, '#ffffff', 0, 'stroke-width="2"');

  // 자리: [이름, 그림을 놓는 위치, 상점에서 보여 줄 범위]
  const SLOTS = {
    wall: ['벽지', [0, 0], '0 0 400 210'], floor: ['바닥', [0, 0], '0 196 400 124'],
    win: ['창문·그림', [78, 84], '-62 -62 124 124'], deco: ['벽 장식', [322, 84], '-62 -62 124 124'], top: ['천장', [200, 0], '-70 -8 140 92'],
    rug: ['깔개', [200, 282], '-135 -40 270 80'], left: ['왼쪽 가구', [66, 262], '-66 -108 132 124'], right: ['오른쪽 가구', [334, 262], '-66 -108 132 124'], toy: ['장난감', [132, 302], '-40 -56 80 72'],
  };
  // 물건: 아이디 → [자리, 이름, 값(먹이), 그림]
  const ITEMS = {
    wcream: ['wall', '크림색 벽지', 0, () => wall('#fff3d6')],
    wsky: ['wall', '구름 벽지', 15, () => wall('#c5e8ff', dots('#fff', 5, 4, (x, y) => el(x, y, 16, 8, '#fff', NS) + el(x - 6, y - 5, 8, 7, '#fff', NS)))],
    wpink: ['wall', '물방울 벽지', 15, () => wall('#ffe3ec', dots('#faa2c1', 9, 5, (x, y, f) => c(x - 10, y, 6, f, NS)))],
    wforest: ['wall', '숲속 벽지', 35, () => wall('#d3f9d8', many(8, k => p(`M${k * 56 - 20} 210l38 -${96 + (k % 3) * 24}l38 ${96 + (k % 3) * 24}z`, k % 2 ? '#69db7c' : '#40c057', NS)))],
    wsea: ['wall', '바닷속 벽지', 50, () => wall('#22b8cf', many(4, k => p(`M0 ${130 + k * 24}q25 -18 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V210H0z`, ['#3bc9db', '#15aabf', '#1098ad', '#0c8599'][k], NS)) + dots('#e3fafc', 7, 3, (x, y, f) => c(x, y, 5, 'none', `stroke="${f}" stroke-width="2"`)))],
    wspace: ['wall', '우주 벽지', 90, () => wall('#1c1650', dots('#ffe066', 7, 5, (x, y, f) => star(x - 8, y, 6, f)) + c(200, 92, 26, '#f783ac', NS) + el(200, 92, 46, 9, 'none', 'stroke="#ffd43b" stroke-width="5" transform="rotate(-18 200 92)"'))],
    wcastle: ['wall', '황금 성 벽지', 150, () => wall('#862e9c', many(6, k => p(`M${k * 80 - 30} 210V70q30 -50 60 0V210z`, k % 2 ? '#9c36b5' : '#ae3ec9', NS) + star(k * 80, 96, 12, '#ffd43b')) + r(0, 0, 400, 14, '#ffd43b', 0, 'stroke-width="2"'))],

    fwood: ['floor', '나무 바닥', 0, () => floor('#e0b070', many(4, k => p(`M0 ${232 + k * 24}H400`, 'none', 'stroke="#b5803f" stroke-width="2"')))],
    fgrass: ['floor', '잔디 바닥', 20, () => floor('#69db7c', many(22, k => p(`M${(k * 67) % 400} ${228 + (k * 31) % 86}l4 -9l4 9l4 -9l4 9`, 'none', 'stroke="#2b8a3e" stroke-width="2"')))],
    fcheck: ['floor', '바둑판 바닥', 30, () => floor('#ffffff', many(10, i => many(3, j => ((i + j) % 2 ? r(i * 40, 208 + j * 38, 40, 38, '#74c0fc', 0, NS) : ''))))],
    fsand: ['floor', '모래 바닥', 40, () => floor('#ffe8a3', many(6, k => p(`M${20 + k * 66} ${232 + (k % 3) * 28}q12 -8 24 0`, 'none', 'stroke="#e0b84c" stroke-width="3"')) + star(48, 300, 12, '#ff8787'))],
    fcloud: ['floor', '구름 바닥', 80, () => floor('#d0ebff', many(16, k => el((k * 73) % 410, 226 + (k * 37) % 92, 38, 14, '#fff', NS)))],

    window: ['win', '햇살 창문', 10, () => r(-46, -50, 92, 100, '#fff', 8) + r(-38, -42, 76, 84, '#a5d8ff', 3) + c(18, -20, 13, '#ffd43b', NS) + p('M0 -42V42M-38 0H38', 'none', 'stroke-width="5"') + r(-54, 46, 108, 10, '#fff')],
    frame: ['win', '산 그림', 20, () => r(-52, -40, 104, 80, '#b5743c', 6) + r(-43, -31, 86, 62, '#d0ebff', 2) + p('M-43 31l30 -44l20 26l14 -18l22 36z', '#51cf66', 'stroke-width="3"') + c(28, -18, 8, '#ffd43b', NS)],
    moonwin: ['win', '달빛 창문', 50, () => c(0, 0, 54, '#ffe8cc') + c(0, 0, 45, '#1c2260') + p('M10 -26A26 26 0 1 0 22 18A21 21 0 1 1 10 -26z', '#ffe066', 'stroke-width="2"') + star(24, -10, 6, '#fff') + star(-26, -24, 5, '#fff')],
    board: ['win', '수학 칠판', 35, () => r(-58, -42, 116, 84, '#b5743c', 6) + r(-50, -34, 100, 68, '#2b8a3e', 2) + '<text x="0" y="8" text-anchor="middle" font-size="24" font-weight="800" fill="#fff" stroke="none">1+2=3</text>'],

    clock: ['deco', '벽시계', 10, () => c(0, 0, 44, '#ff8787') + c(0, 0, 35, '#fff', 'stroke-width="3"') + p('M0 0V-24M0 0L16 9', 'none', 'stroke-width="5"') + c(0, 0, 4, K)],
    flags: ['deco', '알록달록 깃발', 20, () => p('M-56 -34Q0 -8 56 -34', 'none') + many(5, k => p(`M${-50 + k * 22} ${-30 + (2 - Math.abs(k - 2)) * 6}h18l-9 30z`, ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8'][k], 'stroke-width="3"'))],
    medal: ['deco', '메달 진열장', 45, () => r(-52, -44, 104, 88, '#a0703c', 6) + r(-44, -36, 88, 72, '#5c3a1e', 2) + [-26, 0, 26].map((x, k) => p(`M${x - 7} -32h14l-3 28h-8z`, ['#4dabf7', '#ff6b6b', '#51cf66'][k], 'stroke-width="2"') + c(x, 8, 12, ['#ced4da', '#ffd43b', '#e8935a'][k], 'stroke-width="3"')).join('')],
    planet: ['deco', '행성 모빌', 70, () => p('M-46 -50H46M-34 -50V-8M0 -50V16M34 -50V-14', 'none', 'stroke-width="3"') + c(-34, 2, 14, '#ff922b') + c(0, 30, 17, '#4dabf7') + el(0, 30, 28, 6, 'none', 'stroke="#ffd43b" stroke-width="4"') + c(34, -2, 13, '#cc5de8')],

    lamp: ['top', '동그란 전등', 15, () => p('M0 0V30', 'none') + c(0, 48, 22, '#fff3bf')],
    paper: ['top', '무지개 장식', 30, () => p('M-64 2Q-32 44 0 10Q32 44 64 2', 'none', 'stroke-width="3"') + many(7, k => c(-54 + k * 18, 14 + (k % 3 === 1 ? 14 : 8), 8, ['#ff6b6b', '#ff922b', '#ffd43b', '#51cf66', '#4dabf7', '#5c7cfa', '#cc5de8'][k], 'stroke-width="3"'))],
    crystal: ['top', '수정 샹들리에', 120, () => p('M0 0V20M-50 38Q0 4 50 38', 'none', 'stroke="#f08c00" stroke-width="6"') + [-50, -25, 0, 25, 50].map(x => p(`M${x} ${34 - (50 - Math.abs(x)) * 0.3}l9 16l-9 22l-9 -22z`, '#c5f6fa', 'stroke-width="3"')).join('')],

    rugred: ['rug', '빨간 깔개', 15, () => el(0, 0, 118, 28, '#fa5252') + el(0, 0, 96, 20, 'none', 'stroke="#ffe3e3" stroke-width="4"')],
    rugrain: ['rug', '무지개 깔개', 35, () => ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'].map((f, k) => el(0, 0, 124 - k * 20, 32 - k * 5, f, k ? NS : '')).join('')],
    rugmagic: ['rug', '마법 양탄자', 100, () => p('M-112 -24H112L128 26H-128z', '#5f3dc4') + p('M-96 -15H96L108 17H-108z', 'none', 'stroke="#ffd43b" stroke-width="4"') + star(0, 0, 14, '#ffd43b') + star(-56, 2, 8, '#fff') + star(56, 2, 8, '#fff')],

    bed: ['left', '포근한 침대', 40, () => r(-58, -66, 14, 72, '#b5743c') + r(-50, -30, 108, 28, '#fff') + r(-16, -36, 74, 34, '#74c0fc', 8) + r(-46, -42, 30, 18, '#ffe3e3', 8) + r(-50, -6, 108, 12, '#b5743c')],
    shelf: ['left', '책장', 50, () => r(-44, -100, 88, 106, '#b5743c', 5) + [-92, -44].map((y, j) => r(-36, y, 72, 40, '#5c3a1e', 2) + many(5, k => r(-33 + k * 14, y + 6 + ((k + j) % 3) * 3, 11, 34 - ((k + j) % 3) * 3, ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8'][(k + j) % 5], 1, 'stroke-width="2"'))).join('')],
    desk: ['left', '공부 책상', 60, () => r(-48, -42, 8, 48, '#8d5524') + r(38, -42, 8, 48, '#8d5524') + r(-58, -50, 114, 12, '#d9a066') + p('M-30 -52q14 -10 28 0q14 -10 28 0v-18q-14 -8 -28 0q-14 -8 -28 0z', '#fff', 'stroke-width="3"') + p('M38 -50V-76L22 -86', 'none') + p('M30 -96l-24 8l14 16z', '#ffd43b')],
    tent: ['left', '비밀 텐트', 90, () => p('M0 -104L-60 6H60z', '#ff922b') + p('M0 -104L-30 6H-12zM0 -104L30 6H12z', '#ffe8cc', NS) + p('M0 -64L-20 6H20z', '#5c3a1e') + p('M0 -104v-4l22 6l-22 8', '#fa5252', 'stroke-width="3"')],

    plant: ['right', '큰 화분', 25, () => [-50, -25, 0, 25, 50].map(a => `<g transform="rotate(${a} 0 -34)">${p('M0 -34q-18 -34 0 -66q18 32 0 66z', a % 50 ? '#51cf66' : '#2b8a3e')}</g>`).join('') + p('M-26 -36h52l-8 42h-36z', '#e8590c')],
    fish: ['right', '어항', 55, () => r(-38, -14, 76, 20, '#b5743c') + r(-50, -78, 100, 64, '#a5d8ff', 10) + p('M-50 -18v-8q20 -8 40 0t40 0t20 0v8z', '#ffe066', 'stroke-width="2"') + el(-12, -50, 15, 9, '#ff922b', 'stroke-width="3"') + p('M2 -50l14 -9v18z', '#ff922b', 'stroke-width="3"') + c(-18, -52, 2, K) + c(28, -64, 4, '#fff', 'stroke-width="2"')],
    scope: ['right', '별 망원경', 80, () => p('M0 -46L-30 6M0 -46L30 6M0 -46V6', 'none', 'stroke="#8d5524" stroke-width="7"') + `<g transform="rotate(-32 0 -56)">${r(-48, -70, 76, 26, '#4263eb', 6) + r(22, -76, 30, 38, '#748ffc', 6) + r(-60, -65, 16, 16, '#ffd43b', 3)}</g>`],
    chest: ['right', '보물 상자', 140, () => el(0, -48, 52, 24, '#ffe066', 'opacity=".5" ' + NS) + p('M-46 -42q6 -22 22 -12q10 -20 24 -4q18 -14 24 4q18 -4 22 12z', '#ffd43b') + p('M-50 -42H50V6H-50z', '#a0522d') + p('M-50 -56Q-48 -96 0 -98Q48 -96 50 -56L46 -62Q0 -84 -46 -62z', '#8d4a1f') + r(-9, -38, 18, 20, '#ffd43b')],

    ball: ['toy', '공', 10, () => c(0, -14, 22, '#ff6b6b') + p('M-22 -14Q0 -26 22 -14M-22 -14Q0 -2 22 -14', 'none', 'stroke="#fff" stroke-width="5"') + c(0, -14, 22, 'none')],
    blocks: ['toy', '숫자 블록', 25, () => [[-30, -22, '#4dabf7', 1], [4, -22, '#51cf66', 2], [-13, -50, '#ffd43b', 3]].map(([x, y, f, n]) => r(x, y, 28, 28, f) + `<text x="${x + 14}" y="${y + 21}" text-anchor="middle" font-size="20" font-weight="800" fill="${K}" stroke="none">${n}</text>`).join('')],
    train: ['toy', '장난감 기차', 60, () => r(-34, -26, 44, 24, '#fa5252') + r(8, -44, 26, 42, '#4dabf7') + r(13, -38, 16, 14, '#fff', 2, 'stroke-width="3"') + r(-28, -44, 12, 20, '#ffd43b') + [-24, -4, 20].map(x => c(x, 2, 8, '#495057')).join('')],
    trophy: ['toy', '황금 트로피', 200, () => p('M-18 -50H18Q18 -20 4 -16V-6H14V6H-14V-6H-4V-16Q-18 -20 -18 -50z', '#ffd43b') + p('M-18 -44Q-38 -42 -30 -28Q-26 -22 -15 -24M18 -44Q38 -42 30 -28Q26 -22 15 -24', 'none') + star(0, -38, 8, '#fff')],
  };
  const FREE = { wall: 'wcream', floor: 'fwood' };

  const room = () => { const d = S.data(); d.room = d.room || {}; d.room.own = d.room.own || []; d.room.use = d.room.use || {}; return d.room; };
  const owns = id => Object.hasOwn(ITEMS, id) && (ITEMS[id][2] === 0 || room().own.includes(id));
  const used = slot => { const id = room().use[slot]; return id && owns(id) && ITEMS[id][0] === slot ? id : FREE[slot] || ''; };
  const wrap = s => `<g stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;
  const put = id => (id ? `<g transform="translate(${SLOTS[ITEMS[id][0]][1].join(' ')})">${ITEMS[id][3]()}</g>` : '');
  const thumb = id => `<svg viewBox="${SLOTS[ITEMS[id][0]][2]}" aria-hidden="true">${wrap(ITEMS[id][3]())}</svg>`;
  const pet = (kind, lv, x, y, w) => MT.petApi.artOf(kind, lv).replace('class="petart"', `x="${x - w / 2}" y="${y - w * 0.95}" width="${w}" height="${w * 0.95}"`);

  // 방 전체 그림. tryId를 주면 그 물건을 놓아 본 모습
  function roomSvg(tryId) {
    const at = slot => (tryId && ITEMS[tryId][0] === slot ? tryId : used(slot));
    const box = MT.petApi.box(), me = box.active || 'bird';
    // 함께 사는 친구: 알에서 깨어난(Lv.2 이상) 다른 캐릭터를 레벨이 높은 순서로 4마리까지
    const pals = Object.entries(box.list).filter(([k, v]) => k !== me && MT.petApi.KINDS[k] && v.level >= 2).sort((a, b) => b[1].level - a[1].level).slice(0, 4);
    const spot = [[122, 262], [278, 262], [52, 314], [314, 314]];
    return `<svg class="room-svg" viewBox="0 0 400 320" role="img" aria-label="내 캐릭터 방">${wrap(['wall', 'floor', 'win', 'deco', 'top', 'rug', 'left', 'right'].map(s => put(at(s))).join(''))}
      ${pals.slice(0, 2).map(([k, v], i) => pet(k, v.level, ...spot[i], 78)).join('')}${pet(me, MT.petApi.pet().level, 200, 296, 150)}${pals.slice(2).map(([k, v], i) => pet(k, v.level, ...spot[i + 2], 74)).join('')}${wrap(put(at('toy')))}</svg>`;
  }

  function buy(id, done) {
    const [slot, name, price] = ITEMS[id], dlg = document.createElement('dialog');
    if (U().app.querySelector('.pv')) return;
    const food = MT.petApi.box().food, short = price - food;
    dlg.className = 'pv';
    dlg.setAttribute('aria-label', `${name} 사기`);
    dlg.innerHTML = `<div class="pv-head"><b>🛒 ${name}</b><button class="icon-btn" id="rmClose" aria-label="닫기">✕</button></div>
      ${roomSvg(id)}<p>${SLOTS[slot][0]} · 🍎 먹이 <b>${price}</b>개</p>
      <p class="caption">${short > 0 ? `먹이가 ${short}개 더 필요해요. 문제를 풀어 모아 보세요!` : `사고 나면 먹이가 ${food - price}개 남아요. 쓴 먹이는 돌려받을 수 없어요.`}</p>
      <div class="row wrap-row">${short > 0 ? '<a class="btn primary" href="#/mission">🎯 먹이 모으러 가기</a>' : '<button class="btn primary" id="rmBuy">🍎 사기</button>'}<button class="btn" id="rmNo">닫기</button></div>`;
    U().app.append(dlg);
    const q = s => dlg.querySelector(s), close = MT.extra.popup(dlg, q('#rmClose'));
    q('#rmNo').onclick = close;
    if (q('#rmBuy')) q('#rmBuy').onclick = () => {
      const box = MT.petApi.box();
      if (owns(id) || box.food < price) return close();
      box.food -= price;
      room().own.push(id);
      room().use[slot] = id;
      S.save();
      close();
      MT.fx.celebrate();
      U().toast(`🎉 <b>${name}</b>${MT.p(name, '을/를')} 방에 놓았어요!`);
      U().checkBadges();
      done();
    };
  }

  let slot = 'wall';
  MT.routes.room = () => {
    const draw = focus => {
      const cur = used(slot), ids = Object.keys(ITEMS).filter(id => ITEMS[id][0] === slot), all = Object.keys(ITEMS);
      U().app.innerHTML = U().header('🏠 캐릭터 방', '#/pet') + `
        <main class="wrap">
          <section class="card room-card">${roomSvg()}<p>🍎 먹이 <b>${MT.petApi.box().food}</b>개 · 모은 물건 <b>${all.filter(owns).length}</b> / ${all.length}</p></section>
          <div class="room-tabs">${Object.entries(SLOTS).map(([k, v]) => `<button class="seg-btn${k === slot ? ' on' : ''}" data-slot="${k}" aria-pressed="${k === slot}">${v[0]}</button>`).join('')}</div>
          <div class="shop">${FREE[slot] ? '' : `<button class="shop-item${cur ? '' : ' on'}" data-item="" aria-pressed="${!cur}"><span class="shop-none">🚫</span><b>비우기</b><small>${cur ? '치우기' : '✅ 비어 있어요'}</small></button>`}
            ${ids.map(id => { const [, name, price] = ITEMS[id], own = owns(id), on = id === cur;
              return `<button class="shop-item${on ? ' on' : ''}${own ? '' : ' sale'}" data-item="${id}" aria-pressed="${on}">${thumb(id)}<b>${name}</b><small>${on ? '✅ 놓았어요' : own ? '방에 놓기' : `🍎 ${price}개`}</small></button>`; }).join('')}</div>
          <p class="caption">산 물건은 언제든지 바꿔 놓을 수 있어요. 알에서 깨어난 다른 캐릭터도 4마리까지 방에 함께 나와요.</p>
        </main>`;
      const app = U().app;
      app.querySelectorAll('[data-slot]').forEach(b => (b.onclick = () => { slot = b.dataset.slot; draw(`[data-slot="${slot}"]`); }));
      app.querySelectorAll('[data-item]').forEach(b => (b.onclick = () => {
        const id = b.dataset.item, again = () => draw(`[data-item="${id}"]`);
        if (id && !owns(id)) return buy(id, again);
        if (id) room().use[slot] = id; else delete room().use[slot];
        S.save();
        MT.fx.tick();
        again();
      }));
      const f = focus && app.querySelector(focus);
      if (f) f.focus({ preventScroll: true });
    };
    draw();
  };
  MT.room = { ITEMS, SLOTS, roomSvg, owned: d => Object.keys(ITEMS).filter(id => ITEMS[id][2] > 0 && ((d.room || {}).own || []).includes(id)).length };
})();
