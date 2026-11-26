// 효과음과 축하 꽃가루 (설정에서 소리를 끌 수 있다)
MT.fx = (() => {
  let ctx = null;
  const on = () => MT.store.settings().sound !== false;
  // 짧은 음 여러 개를 차례로 낸다. notes: [[주파수, 길이(초)], ...]
  function play(notes, type = 'sine', vol = 0.12) {
    if (!on()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      let t = ctx.currentTime;
      for (const [freq, dur] of notes) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type;
        o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + dur);
        t += dur * 0.85;
      }
    } catch { /* 소리를 낼 수 없는 환경 */ }
  }
  const right = () => play([[660, 0.12], [880, 0.18]]);
  const wrong = () => play([[220, 0.22]], 'triangle', 0.1);
  const fanfare = () => play([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]], 'triangle', 0.12);
  const tick = () => play([[880, 0.05]], 'square', 0.04);

  function confetti(n = 70) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    const cols = ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#ff922b', '#f783ac'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * 0.6 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3600);
  }
  const celebrate = () => { fanfare(); confetti(); };
  return { right, wrong, fanfare, tick, confetti, celebrate };
})();
