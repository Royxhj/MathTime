// 기록 보호: 백업 알림, 브라우저에 저장 공간 보호 요청, 읽지 못한 기록의 원본 보관
MT.keep = (() => {
  const S = MT.store, KEY = 'mathtime-keep';
  const EVERY = 7, SNOOZE = 3, ASK_EVERY = 30, MIN_SOLVED = 20;
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  // 이 기기에서만 쓰는 값이라 백업 파일에는 넣지 않는다. backup: 마지막 백업한 날, snooze: 이날까지 알리지 않기, ask: 보호를 요청한 날
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; return Object.fromEntries(['backup', 'snooze', 'ask'].map(k => [k, DATE.test(v[k]) ? v[k] : ''])); } catch { return { backup: '', snooze: '', ask: '' }; } };
  const set = v => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...v })); } catch { /* 저장 공간이 없으면 넘어간다 */ } };
  const num = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const ago = k => num(S.dayKey()) - num(k);
  const solved = () => S.profiles().reduce((a, p) => a + S.solvedOf(p.id), 0);

  // 마지막 백업이 며칠 전인지. 한 번도 안 했으면 null (기기 날짜가 뒤로 바뀌었으면 0)
  const days = () => { const b = load().backup; return b ? Math.max(0, ago(b)) : null; };
  const lastText = () => { const n = days(); return n === null ? '아직 백업한 적이 없어요' : n === 0 ? '오늘 백업했어요' : `마지막 백업: ${n}일 전`; };
  function due() {
    if (solved() < MIN_SOLVED) return false;
    const v = load(), n = days();
    // 알리지 않는 기간이 너무 길면(기기 날짜가 잘못되었던 경우) 무시한다
    if (v.snooze && ago(v.snooze) < 0 && ago(v.snooze) >= -SNOOZE) return false;
    return n === null || n >= EVERY;
  }
  const card = () => (due() ? `<section class="card keep-card" id="keepCard"><span class="mc-icon" aria-hidden="true">💾</span><div class="mc-body"><b>기록을 백업해 주세요</b><small>${lastText()}. 브라우저 데이터를 지우거나 기기를 바꾸면 기록이 사라질 수 있어요.</small>
    <div class="row wrap-row"><a class="btn mini" href="#/settings/backup">백업하러 가기</a><button class="btn mini ghost" id="keepLater">${SNOOZE}일 뒤에 알려 주기</button></div></div></section>` : '');
  function mountCard(root) {
    const b = root.querySelector('#keepLater');
    if (b) b.onclick = () => { set({ snooze: S.addDays(S.dayKey(), SNOOZE) }); root.querySelector('#keepCard').remove(); };
  }

  function saveFile(text, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function backup() {
    saveFile(JSON.stringify(S.exportAll(), null, 1), `수학시간-기록-${S.dayKey()}.json`);
    set({ backup: S.dayKey(), snooze: '' });
  }
  const saveBroken = () => saveFile(S.broken() || '', `수학시간-읽지못한기록-${S.dayKey()}.json`);

  // 브라우저에 "공간이 모자라도 기록을 지우지 말아 달라"고 요청한다. 받아들일지는 브라우저가 정한다
  const can = () => !!(navigator.storage && navigator.storage.persist && navigator.storage.persisted);
  async function status() { if (!can()) return 'none'; try { return (await navigator.storage.persisted()) ? 'on' : 'off'; } catch { return 'none'; } }
  async function protect() { if (!can()) return 'none'; set({ ask: S.dayKey() }); try { return (await navigator.storage.persist()) ? 'on' : 'off'; } catch { return 'off'; } }
  async function autoProtect() {
    if (solved() < 5 || (await status()) !== 'off') return;
    const { ask } = load();
    if (ask && ago(ask) >= 0 && ago(ask) < ASK_EVERY) return;
    protect();
  }
  // 화면을 처음 누를 때 한 번만 확인한다
  window.addEventListener('pointerdown', () => { autoProtect(); }, { once: true });

  let warned = false;
  window.addEventListener('mt-savefail', () => {
    if (warned || !MT.ui) return;
    warned = true;
    MT.ui.toast('⚠️ 저장 공간이 부족해서 기록을 저장하지 못했어요. <a href="#/settings/backup">지금 백업하기</a>', 8000);
  });

  return { card, mountCard, backup, saveBroken, status, protect, lastText, due };
})();
