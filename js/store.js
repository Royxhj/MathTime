// 저장소: 프로필, 별점, 풀이 기록, 오답노트, 배지, 설정 (localStorage)
MT.store = (() => {
  const KEY = 'mathtime-v2';
  const OLD_KEY = 'mathtime-progress-v1';
  const WRONG_MAX = 120;
  // 오답 복습 간격(일): 틀린 날부터 1일 뒤, 맞히면 3일 뒤, 또 맞히면 7일 뒤. 세 번 모두 맞히면 졸업
  const REVIEW = [1, 3, 7];
  const blank = () => ({ stars: {}, stats: {}, wrong: [], days: {}, badges: {}, drills: {}, graduated: 0, todayDone: {}, exams: {}, prep: [], goal: { solved: 50, days: 4 }, goalsMet: {}, pet: { food: 0, active: 'bird', list: {}, owned: [] }, seen: {}, ev: {}, skill: {}, room: { own: [], use: {} } });

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (key, k) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + k)); };

  const BROKEN = KEY + '-broken';
  function load() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.profiles)) return d;
    } catch { /* 아래에서 원본을 남긴다 */ }
    // 저장된 기록을 읽지 못하면, 새 기록으로 덮어쓰기 전에 원본을 따로 남긴다
    if (raw) try { localStorage.setItem(BROKEN, raw); } catch { /* 공간이 없으면 남기지 못한다 */ }
    const d = { profiles: [], current: null, data: {}, settings: { theme: 'light', font: 'm' } };
    // 예전 별점 기록이 있으면 첫 프로필로 옮긴다
    try {
      const old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
      if (Object.keys(old).length) {
        const id = 'p' + Date.now();
        d.profiles.push({ id, name: '나', grade: 0, avatar: '🦉' });
        d.current = id;
        d.data[id] = { ...blank(), stars: old };
      }
    } catch { /* 무시 */ }
    return d;
  }
  let db = load();
  // 저장 공간이 꽉 차면 오래된 오답의 그림부터 비우고 다시 저장한다
  const save = () => {
    let before = null; // 오답을 비우기 전 상태. 끝내 저장하지 못하면 되돌린다
    for (let tries = 0; tries < 6; tries++) {
      try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch {
        before = before || JSON.stringify(Object.entries(db.data).map(([id, d]) => [id, d.wrong || []]));
        const all = Object.values(db.data).flatMap(d => d.wrong || []);
        const withPic = all.filter(w => w.p && w.p.pic).sort((a, b) => (a.added < b.added ? -1 : 1));
        if (withPic.length) withPic.slice(0, Math.ceil(withPic.length / 2)).forEach(w => { w.p.pic = ''; });
        else if (all.length) for (const d of Object.values(db.data)) if (d.wrong) d.wrong.splice(0, Math.ceil(d.wrong.length / 2));
        else break;
      }
    }
    if (before) for (const [id, wrong] of JSON.parse(before)) if (db.data[id]) db.data[id].wrong = wrong;
    window.dispatchEvent(new Event('mt-savefail'));
    return false;
  };
  save();

  const me = () => db.profiles.find(p => p.id === db.current) || null;
  const data = () => {
    if (!db.current) return blank();
    if (!db.data[db.current]) db.data[db.current] = blank();
    const d = db.data[db.current];
    for (const k of Object.keys(blank())) if (d[k] == null) d[k] = blank()[k];
    // 예전 캐릭터(하나뿐이던 때) 기록을 새 모양으로 옮긴다: 먹이는 함께, 레벨은 '새' 캐릭터로
    if (d.pet && !d.pet.list) { const o = d.pet; d.pet = { food: o.food || 0, active: 'bird', list: { bird: { xp: o.xp || 0, level: o.level || 1, wear: o.wear || '' } } }; }
    // 예전 오답(연속 2번 맞히면 졸업하던 때)을 날짜 복습으로 옮긴다: 바로 복습할 수 있게 하고, 한 번 맞힌 것은 한 단계 올려 준다
    for (const w of d.wrong) if (!(w.stage >= 0) || !w.due) { w.stage = w.streak >= 1 ? 1 : 0; w.due = dayKey(); delete w.streak; }
    return d;
  };

  const dataOf = pid => (pid ? db.data[pid] || blank() : data());
  // 이번 주(월요일 시작)의 날짜 7개
  const weekDays = (key = dayKey()) => { const [y, m, d] = key.split('-').map(Number); const wd = (new Date(y, m - 1, d).getDay() + 6) % 7; return Array.from({ length: 7 }, (_, k) => addDays(key, k - wd)); };
  // 이번 주 기록: 푼 문제 수, 공부한 날 수
  function week(pid) {
    const days = dataOf(pid).days || {}, ks = weekDays();
    return { key: ks[0], solved: ks.reduce((a, k) => a + ((days[k] && days[k].solved) || 0), 0), days: ks.filter(k => days[k] && days[k].solved).length, list: ks };
  }
  // 연속 학습일: 오늘(또는 어제)까지 하루도 빠지지 않고 문제를 푼 날 수
  function streak(pid) {
    const days = dataOf(pid).days || {};
    let k = dayKey();
    if (!(days[k] && days[k].solved)) k = addDays(k, -1);
    let n = 0;
    while (days[k] && days[k].solved) { n++; k = addDays(k, -1); }
    return n;
  }

  // 문제 하나를 푼 결과 기록. firstTry: 첫 번째 시도에 맞혔는지
  function record(uid, firstTry, p) {
    const d = data(), t = dayKey();
    const s = (d.stats[uid] = d.stats[uid] || { solved: 0, correct: 0 });
    s.solved++;
    if (firstTry) s.correct++;
    const day = (d.days[t] = d.days[t] || { solved: 0, correct: 0 });
    day.solved++;
    if (firstTry) { day.correct++; d.pet.food++; }
    if (!firstTry && p && !p.fromWrong) addWrong(uid, p);
    save();
  }
  function addWrong(uid, p) {
    const d = data();
    const due = addDays(dayKey(), REVIEW[0]), same = d.wrong.find(w => w.uid === uid && w.p.q === p.q && w.p.pic === p.pic);
    if (same) { same.stage = 0; same.due = due; return; }
    const snap = JSON.parse(JSON.stringify(p));
    // 풀이 그림은 복습할 때 새로 그리므로 저장하지 않는다 (저장 공간 아끼기)
    if (Array.isArray(snap.steps)) snap.steps = snap.steps.filter(x => !String(x).startsWith('그림으로 확인해요.'));
    d.wrong.push({ id: 'w' + Date.now() + Math.floor(Math.random() * 1000), uid, p: snap, stage: 0, due, added: dayKey() });
    if (d.wrong.length > WRONG_MAX) d.wrong.splice(0, d.wrong.length - WRONG_MAX);
  }
  // 오늘 복습할 오답 (오래 기다린 것부터). 기기 날짜가 잘못되어 너무 먼 날로 잡힌 것은 앞당긴다
  function dueWrong() {
    const d = data(), t = dayKey(), far = addDays(t, REVIEW[REVIEW.length - 1]);
    for (const w of d.wrong) if (w.due > far) w.due = far;
    return d.wrong.filter(w => w.due <= t).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
  }
  // 오답을 복습했을 때. 한 번에 맞히면 다음 간격으로 넘어가고, 틀리면 처음부터. 복습할 날이 안 되었으면 null
  function reviewWrong(id, firstTry) {
    const d = data(), t = dayKey(), w = d.wrong.find(x => x.id === id);
    if (!w || w.due > t) return null;
    w.stage = firstTry ? w.stage + 1 : 0;
    const done = w.stage >= REVIEW.length;
    if (done) { d.wrong = d.wrong.filter(x => x.id !== id); d.graduated++; } else w.due = addDays(t, REVIEW[w.stage]);
    save();
    return { done, days: done ? 0 : REVIEW[w.stage] };
  }

  // 계산 연습 결과: 최고 기록과 오늘 푼 문제 수
  function recordDrill(id, correct, solved) {
    const d = data(), t = dayKey();
    const day = (d.days[t] = d.days[t] || { solved: 0, correct: 0 });
    day.solved += solved;
    day.correct += correct;
    d.pet.food += Math.floor(correct / 5);
    const best = d.drills[id] || 0;
    if (correct > best) d.drills[id] = correct;
    save();
    return correct > best;
  }
  // 단원 평가·학기 총정리 점수 (100점 만점)
  function recordExam(key, score) {
    const d = data(), e = (d.exams[key] = d.exams[key] || { best: 0, last: 0, n: 0 });
    e.last = score; e.n++; if (score > e.best) e.best = score;
    d.pet.food += Math.floor(score / 20);
    save();
  }
  // 이번 주 목표를 이루었는지 확인 (처음 이룬 순간 true)
  function checkGoal() {
    const d = data(), w = week();
    if (d.goalsMet[w.key] || w.solved < d.goal.solved || w.days < d.goal.days) return false;
    d.goalsMet[w.key] = true; save(); return true;
  }
  // 불러온 파일 정리: 이름표·꾸미기는 글자만, 오답 문제의 HTML에서는 스크립트와 on… 속성을 없앤다
  const noTags = v => String(v == null ? '' : v).replace(/[<>"'&]/g, '').slice(0, 20);
  const safeHtml = v => (typeof v === 'string' ? v.replace(/<\s*\/?\s*(script|iframe|object|embed|link|meta|style)[^>]*>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, '') : v);
  function clean(x) {
    x.profiles = x.profiles.filter(p => p && p.id).map(p => ({ id: noTags(p.id).replace(/[^\w-]/g, ''), name: noTags(p.name), grade: Math.max(2, Math.min(9, +p.grade || 2)), avatar: noTags(p.avatar) || '🦉' }));
    const data = {};
    for (const [id, d] of Object.entries(x.data || {})) {
      if (!d || typeof d !== 'object') continue;
      d.ev = d.ev && d.ev.att ? { att: { last: String(d.ev.att.last || '').replace(/[^\d-]/g, '').slice(0, 10), run: Math.max(0, Math.min(7, +d.ev.att.run || 0)) } } : {};
      d.skill = Object.fromEntries(Object.entries(d.skill && typeof d.skill === 'object' ? d.skill : {}).filter(([k, v]) => /^[\w-]+$/.test(k) && Number.isFinite(v)).map(([k, v]) => [k, Math.max(0, Math.min(7, v))]));
      const rid = v => typeof v === 'string' && /^\w{1,20}$/.test(v), rm = d.room && typeof d.room === 'object' ? d.room : {};
      d.room = { own: [...new Set((Array.isArray(rm.own) ? rm.own : []).filter(rid))].slice(0, 100), use: Object.fromEntries(Object.entries(rm.use && typeof rm.use === 'object' ? rm.use : {}).filter(([k, v]) => rid(k) && rid(v))) };
      const int = (v, hi) => Math.max(0, Math.min(hi, Math.round(+v) || 0));
      d.prep = (Array.isArray(d.prep) ? d.prep : []).filter(r => r && typeof r === 'object').slice(-20).map(r => ({ day: String(r.day || '').replace(/[^\d-]/g, '').slice(0, 10), t: int(r.t, 1e14), n: int(r.n, 999), score: int(r.score, 100), sec: int(r.sec, 1e6),
        units: Object.fromEntries(Object.entries(r.units && typeof r.units === 'object' ? r.units : {}).filter(([k, v]) => /^[\w-]{1,20}$/.test(k) && Array.isArray(v)).slice(0, 30).map(([k, v]) => [k, [int(v[0], 999), int(v[1], 999)]])) }));
      d.contest = { lo: Math.max(0, Math.min(100, +(d.contest && d.contest.lo) || 0)), hi: Math.max(0, Math.min(100, +(d.contest && d.contest.hi) || 0)) };
      if (d.pet) { d.pet.wear = noTags(d.pet.wear); for (const v of Object.values(d.pet.list || {})) if (v) v.wear = noTags(v.wear); d.pet.owned = (Array.isArray(d.pet.owned) ? d.pet.owned : []).map(noTags).slice(0, 40); if (d.pet.active) d.pet.active = noTags(d.pet.active).replace(/[^\w]/g, ''); }
      for (const w of d.wrong || []) if (w && w.p) for (const k of ['q', 'pic', 'hint', 'answerText']) w.p[k] = safeHtml(w.p[k]);
      for (const w of d.wrong || []) if (w && w.p) { w.p.steps = (w.p.steps || []).map(safeHtml); w.p.choices = w.p.choices && w.p.choices.map(safeHtml); w.id = noTags(w.id).replace(/[^\w-]/g, ''); if (!(Number.isInteger(w.stage) && w.stage >= 0 && w.stage < REVIEW.length) || !/^\d{4}-\d{2}-\d{2}$/.test(w.due)) { delete w.stage; delete w.due; } }
      data[noTags(id).replace(/[^\w-]/g, '')] = d;
    }
    x.data = data;
    if (x.current) x.current = noTags(x.current).replace(/[^\w-]/g, '');
    return x;
  }
  // 백업: 모든 프로필과 기록을 한 덩어리로
  const exportAll = () => ({ app: 'MathTime', version: 2, saved: new Date().toISOString(), db });
  function importAll(obj) {
    const x = obj && obj.app === 'MathTime' ? obj.db : obj;
    if (!x || !Array.isArray(x.profiles) || typeof x.data !== 'object') throw new Error('수학 시간 백업 파일이 아니에요.');
    clean(x);
    db = { profiles: x.profiles, current: x.current || (x.profiles[0] && x.profiles[0].id) || null, data: x.data, settings: { theme: 'light', font: 'm', ...(x.settings || {}) } };
    save();
  }
  // 다른 기기의 백업을 지금 기록에 합친다 (같은 이름·학년이면 같은 사람으로 본다). 여러 번 합쳐도 결과가 같다
  function mergeAll(obj) {
    const x = obj && obj.app === 'MathTime' ? obj.db : obj;
    if (!x || !Array.isArray(x.profiles) || typeof x.data !== 'object') throw new Error('수학 시간 백업 파일이 아니에요.');
    clean(x);
    const maxObj = (a, b) => { for (const k in b) a[k] = Math.max(a[k] || 0, b[k] || 0); };
    let added = 0, merged = 0;
    for (const p of x.profiles) {
      const src = x.data[p.id];
      if (!src) continue;
      let mine = db.profiles.find(q => q.id === p.id) || db.profiles.find(q => q.name === p.name && q.grade === p.grade);
      if (!mine) { db.profiles.push({ ...p }); db.data[p.id] = JSON.parse(JSON.stringify(src)); added++; continue; }
      merged++;
      const d = (db.data[mine.id] = db.data[mine.id] || blank());
      for (const k of Object.keys(blank())) if (d[k] == null) d[k] = blank()[k];
      maxObj(d.stars, src.stars || {});
      maxObj(d.drills, src.drills || {});
      for (const [id, s] of Object.entries(src.stats || {})) { const t = (d.stats[id] = d.stats[id] || { solved: 0, correct: 0 }); t.solved = Math.max(t.solved, s.solved); t.correct = Math.max(t.correct, s.correct); }
      for (const [k, s] of Object.entries(src.days || {})) { const t = (d.days[k] = d.days[k] || { solved: 0, correct: 0 }); t.solved = Math.max(t.solved, s.solved); t.correct = Math.max(t.correct, s.correct); }
      for (const [k, v] of Object.entries(src.skill || {})) if (d.skill[k] == null) d.skill[k] = v;
      d.room.own = [...new Set([...d.room.own, ...src.room.own])];
      d.room.use = { ...src.room.use, ...d.room.use };
      d.contest = d.contest || {}; for (const k of ['lo', 'hi']) if (src.contest && +src.contest[k] > (d.contest[k] || 0)) d.contest[k] = +src.contest[k];
      for (const [id, e] of Object.entries(src.exams || {})) { const t = (d.exams[id] = d.exams[id] || { best: 0, last: 0, n: 0 }); t.best = Math.max(t.best, e.best); t.n = Math.max(t.n, e.n); }
      d.prep = [...d.prep, ...(src.prep || []).filter(r => !d.prep.some(x => x.t === r.t))].sort((a, b) => a.t - b.t).slice(-20);
      Object.assign(d.badges, { ...(src.badges || {}), ...d.badges });
      Object.assign(d.todayDone, src.todayDone || {});
      Object.assign(d.goalsMet, src.goalsMet || {});
      for (const w of src.wrong || []) {
        const v = d.wrong.find(x => x.id === w.id || (x.uid === w.uid && x.p.q === w.p.q && x.p.pic === w.p.pic));
        if (!v) d.wrong.push(w);
        // 같은 오답이면 복습을 더 많이 한 쪽을 남긴다
        else if (w.stage > (v.stage >= 0 ? v.stage : -1)) { v.stage = w.stage; v.due = w.due; }
      }
      d.graduated = Math.max(d.graduated, src.graduated || 0);
      if (src.pet) {
        const sp = src.pet.list ? src.pet : { food: src.pet.food || 0, list: { bird: { xp: src.pet.xp || 0, level: src.pet.level || 1, wear: src.pet.wear || '' } } };
        if (!d.pet.list) d.pet = { food: d.pet.food || 0, active: 'bird', list: { bird: { xp: d.pet.xp || 0, level: d.pet.level || 1, wear: d.pet.wear || '' } } };
        d.pet.food = Math.max(d.pet.food || 0, sp.food || 0);
        d.pet.owned = [...new Set([...(d.pet.owned || []), ...(sp.owned || [])])];
        for (const [k, v] of Object.entries(sp.list || {})) { const m = d.pet.list[k]; if (!m || v.level > m.level || (v.level === m.level && v.xp > m.xp)) d.pet.list[k] = { ...v }; }
      }
    }
    save();
    return { added, merged };
  }
  // 문제 신고 (프로필과 상관없이 모은다)
  const reports = () => (db.reports = db.reports || []);
  function addReport(r) { reports().push({ ...r, at: new Date().toISOString() }); if (db.reports.length > 100) db.reports.shift(); save(); }
  function setStars(key, s) {
    const d = data();
    if (!(d.stars[key] >= s)) { d.stars[key] = s; save(); }
  }

  return {
    dayKey, addDays, save, data, me, streak, week, record, recordDrill, recordExam, checkGoal, reviewWrong, dueWrong, REVIEW, setStars, exportAll, importAll, mergeAll, reports, addReport,
    broken: () => { try { return localStorage.getItem(BROKEN); } catch { return null; } },
    solvedOf: pid => Object.values(dataOf(pid).stats || {}).reduce((a, x) => a + (x.solved || 0), 0),
    clearReports() { db.reports = []; save(); },
    profiles: () => db.profiles,
    current: () => db.current,
    setCurrent(id) { db.current = id; save(); },
    addProfile(p) {
      const id = 'p' + Date.now();
      db.profiles.push({ id, ...p });
      db.data[id] = blank();
      db.current = id;
      save();
      return id;
    },
    updateProfile(id, p) { Object.assign(db.profiles.find(x => x.id === id) || {}, p); save(); },
    removeProfile(id) {
      db.profiles = db.profiles.filter(x => x.id !== id);
      delete db.data[id];
      if (db.current === id) db.current = db.profiles[0] ? db.profiles[0].id : null;
      save();
    },
    settings: () => db.settings,
    setSetting(k, v) { db.settings[k] = v; save(); },
  };
})();
