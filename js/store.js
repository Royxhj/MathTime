// 저장소: 프로필, 별점, 풀이 기록, 오답노트, 배지, 설정 (localStorage)
MT.store = (() => {
  const KEY = 'mathtime-v2';
  const OLD_KEY = 'mathtime-progress-v1';
  const WRONG_MAX = 60;
  const blank = () => ({ stars: {}, stats: {}, wrong: [], days: {}, badges: {}, drills: {}, graduated: 0, todayDone: {} });

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (key, k) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + k)); };

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.profiles)) return d;
    } catch { /* 처음 */ }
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
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* 저장 공간 부족 */ } };
  save();

  const me = () => db.profiles.find(p => p.id === db.current) || null;
  const data = () => {
    if (!db.current) return blank();
    if (!db.data[db.current]) db.data[db.current] = blank();
    const d = db.data[db.current];
    for (const k of Object.keys(blank())) if (d[k] == null) d[k] = blank()[k];
    return d;
  };

  // 연속 학습일: 오늘(또는 어제)까지 하루도 빠지지 않고 문제를 푼 날 수
  function streak() {
    const days = data().days;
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
    if (firstTry) day.correct++;
    if (!firstTry && p && !p.fromWrong) addWrong(uid, p);
    save();
  }
  function addWrong(uid, p) {
    const d = data();
    if (d.wrong.some(w => w.uid === uid && w.p.q === p.q)) return;
    const snap = JSON.parse(JSON.stringify(p));
    d.wrong.push({ id: 'w' + Date.now() + Math.floor(Math.random() * 1000), uid, p: snap, streak: 0, added: dayKey() });
    if (d.wrong.length > WRONG_MAX) d.wrong.splice(0, d.wrong.length - WRONG_MAX);
  }
  // 오답노트 문제를 다시 풀었을 때. 연속 2번 맞히면 졸업
  function reviewWrong(id, firstTry) {
    const d = data(), w = d.wrong.find(x => x.id === id);
    if (!w) return false;
    w.streak = firstTry ? w.streak + 1 : 0;
    let graduated = false;
    if (w.streak >= 2) { d.wrong = d.wrong.filter(x => x.id !== id); d.graduated++; graduated = true; }
    save();
    return graduated;
  }

  // 계산 연습 결과: 최고 기록과 오늘 푼 문제 수
  function recordDrill(id, correct, solved) {
    const d = data(), t = dayKey();
    const day = (d.days[t] = d.days[t] || { solved: 0, correct: 0 });
    day.solved += solved;
    day.correct += correct;
    const best = d.drills[id] || 0;
    if (correct > best) d.drills[id] = correct;
    save();
    return correct > best;
  }
  function setStars(key, s) {
    const d = data();
    if (!(d.stars[key] >= s)) { d.stars[key] = s; save(); }
  }

  return {
    dayKey, addDays, save, data, me, streak, record, recordDrill, reviewWrong, setStars,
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
