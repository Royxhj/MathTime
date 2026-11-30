// 배지: 조건을 만족하면 한 번만 받는다
MT.badges = (() => {
  const S = () => MT.store;
  const total = d => Object.values(d.stats).reduce((a, s) => a + s.solved, 0);
  const star3 = d => Object.entries(d.stars).filter(([k, v]) => !k.includes('@') && v >= 3).length;
  const hard3 = d => Object.entries(d.stars).filter(([k, v]) => k.endsWith('@h') && v >= 3).length;
  const tier3 = (d, key) => Object.entries(d.stars).filter(([k, v]) => k.endsWith(key) && v >= 3).length;
  const contest = d => Math.max(0, ...['lo', 'hi'].map(k => +(d.contest || {})[k] || 0));
  const petLv = d => Object.values((d.pet || {}).list || {}).map(p => +p.level || 0);
  const myUnits = () => {
    const g = MT.curriculum.find(x => x.grade === (S().me() || {}).grade);
    return g ? g.semesters.flatMap(s => s.units).map(u => u.id) : [];
  };
  const LIST = [
    { id: 'first', icon: '🌱', name: '첫걸음', desc: '첫 문제를 풀었어요', ok: d => total(d) >= 1 },
    { id: 's100', icon: '✏️', name: '문제 100개', desc: '문제를 100개 풀었어요', ok: d => total(d) >= 100 },
    { id: 's500', icon: '🔥', name: '문제 500개', desc: '문제를 500개 풀었어요', ok: d => total(d) >= 500 },
    { id: 's1000', icon: '🚀', name: '문제 1000개', desc: '문제를 1000개 풀었어요', ok: d => total(d) >= 1000 },
    { id: 'st3', icon: '📅', name: '3일 연속', desc: '3일 연속으로 공부했어요', ok: () => S().streak() >= 3 },
    { id: 'st7', icon: '🗓️', name: '일주일 연속', desc: '7일 연속으로 공부했어요', ok: () => S().streak() >= 7 },
    { id: 'st30', icon: '👑', name: '한 달 연속', desc: '30일 연속으로 공부했어요', ok: () => S().streak() >= 30 },
    { id: 'star1', icon: '⭐', name: '첫 별 3개', desc: '한 단원에서 별 3개를 받았어요', ok: d => star3(d) >= 1 },
    { id: 'star10', icon: '🌟', name: '별 부자', desc: '별 3개 단원이 10개예요', ok: d => star3(d) >= 10 },
    { id: 'grad1', icon: '🎓', name: '첫 졸업', desc: '오답노트에서 문제 1개를 졸업시켰어요', ok: d => d.graduated >= 1 },
    { id: 'grad10', icon: '🧑‍🎓', name: '오답 박사', desc: '오답노트에서 10문제를 졸업시켰어요', ok: d => d.graduated >= 10 },
    { id: 'today7', icon: '☀️', name: '오늘의 학습 7번', desc: '오늘의 학습을 7번 끝냈어요', ok: d => Object.keys(d.todayDone).length >= 7 },
    { id: 'hard1', icon: '🏆', name: '도전 성공', desc: '도전 단계에서 별 3개를 받았어요', ok: d => hard3(d) >= 1 },
    { id: 'hard5', icon: '🥇', name: '도전왕', desc: '도전 단계 별 3개 단원이 5개예요', ok: d => hard3(d) >= 5 },
    { id: 'deep1', icon: '🌋', name: '심화 성공', desc: '심화 단계에서 별 3개를 받았어요', ok: d => tier3(d, '@d') >= 1 },
    { id: 'deep5', icon: '🐲', name: '심화왕', desc: '심화 단계 별 3개 단원이 5개예요', ok: d => tier3(d, '@d') >= 5 },
    { id: 'top1', icon: '💎', name: '최상위 성공', desc: '최상위 단계에서 별 3개를 받았어요', ok: d => tier3(d, '@t') >= 1 },
    { id: 'top5', icon: '🏔️', name: '최상위왕', desc: '최상위 단계 별 3개 단원이 5개예요', ok: d => tier3(d, '@t') >= 5 },
    { id: 'con1', icon: '🧠', name: '경시 도전자', desc: '경시·추론에서 50점 이상 받았어요', ok: d => contest(d) >= 50 },
    { id: 'con2', icon: '🧩', name: '추론 박사', desc: '경시·추론에서 80점 이상 받았어요', ok: d => contest(d) >= 80 },
    { id: 'con3', icon: '🏛️', name: '경시 챔피언', desc: '경시·추론에서 100점을 받았어요', ok: d => contest(d) >= 100 },
    { id: 'auto6', icon: '📈', name: '실력 쑥쑥', desc: '한 단원의 실력이 심화까지 올랐어요', ok: d => Object.values(d.skill || {}).some(v => Math.round(v) >= 6) },
    { id: 'auto7', icon: '🦅', name: '실력 최고', desc: '세 단원의 실력이 최상위까지 올랐어요', ok: d => Object.values(d.skill || {}).filter(v => Math.round(v) >= 7).length >= 3 },
    { id: 'pet17', icon: '🌿', name: '첫 직업', desc: '캐릭터가 Lv.17이 되어 직업을 얻었어요', ok: d => petLv(d).some(l => l >= 17) },
    { id: 'pet50', icon: '🤴', name: '전설의 임금', desc: '캐릭터가 Lv.50 최고 등급이 되었어요', ok: d => petLv(d).some(l => l >= 50) },
    { id: 'pet3', icon: '👨‍👩‍👧', name: '캐릭터 가족', desc: '캐릭터 3가지를 Lv.10까지 키웠어요', ok: d => petLv(d).filter(l => l >= 10).length >= 3 },
    { id: 'tre10', icon: '🎁', name: '보물 사냥꾼', desc: '보물 아이템을 10가지 모았어요', ok: d => ((d.pet || {}).owned || []).length >= 10 },
    { id: 'room5', icon: '🏠', name: '방 꾸미기', desc: '캐릭터 방 물건을 5가지 샀어요', ok: d => MT.room.owned(d) >= 5 },
    { id: 'room20', icon: '🏰', name: '인테리어 박사', desc: '캐릭터 방 물건을 20가지 샀어요', ok: d => MT.room.owned(d) >= 20 },
    { id: 'drill20', icon: '⚡', name: '번개 계산', desc: '계산 연습에서 1분에 20개 이상 맞혔어요', ok: d => Object.values(d.drills).some(v => v >= 20) },
    { id: 'grade', icon: '📚', name: '학년 정복', desc: '내 학년 모든 단원에서 별을 받았어요', ok: d => { const u = myUnits(); return u.length > 0 && u.every(id => d.stars[id] >= 1); } },
    { id: 'goal1', icon: '🎯', name: '목표 달성', desc: '이번 주 목표를 처음 이루었어요', ok: d => Object.keys(d.goalsMet || {}).length >= 1 },
    { id: 'goal4', icon: '🗻', name: '꾸준왕', desc: '주간 목표를 4번 이루었어요', ok: d => Object.keys(d.goalsMet || {}).length >= 4 },
    { id: 'exam100', icon: '💯', name: '만점', desc: '단원 평가나 총정리에서 100점을 받았어요', ok: d => Object.values(d.exams || {}).some(e => e.best >= 100) },
    { id: 'acc', icon: '🏹', name: '백발백중', desc: '하루에 20문제 이상, 90% 넘게 맞혔어요', ok: d => Object.values(d.days).some(x => x.solved >= 20 && x.correct / x.solved >= 0.9) },
  ];
  // 새로 받은 배지 목록을 돌려준다
  function check() {
    if (!S().me()) return [];
    const d = S().data(), got = [];
    for (const b of LIST) if (!d.badges[b.id] && b.ok(d)) { d.badges[b.id] = S().dayKey(); got.push(b); }
    if (got.length) S().save();
    return got;
  }
  return { LIST, check };
})();
