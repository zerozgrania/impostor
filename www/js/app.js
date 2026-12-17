(() => {
  'use strict';

  const STORE_KEY = 'impostor.v1';
  const MIN_PLAYERS = 3;
  const MAX_PLAYERS = 20;
  const RING_C = 2 * Math.PI * 88;
  const COLORS = ['#8a5cff', '#ff4d6d', '#4cc9f0', '#2ee59d', '#ffb703', '#fb5607', '#ff70a6', '#3a86ff', '#06d6a0', '#c77dff', '#f15bb5', '#00a6ed'];
  const CATS = window.CATEGORIES;
  const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c]));

  const HINT_DESC = {
    none: 'Impostor wie tylko, że jest impostorem. Dla odważnych.',
    category: 'Impostor zobaczy kategorię słowa, np. „Jedzenie”.',
    word: 'Impostor dostanie luźne skojarzenie ze słowem. Najłatwiej mu się wtopić.'
  };

  // ---------- Stan ----------
  const defaults = () => ({
    players: ['Gracz 1', 'Gracz 2', 'Gracz 3', 'Gracz 4'],
    impostors: 1,
    categories: CATS.map((c) => c.id),
    hint: 'word',
    timer: 120,
    scores: {},
    used: []
  });

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        const s = Object.assign(defaults(), raw);
        s.categories = s.categories.filter((id) => CAT_BY_ID[id]);
        if (!Array.isArray(s.players) || s.players.length < MIN_PLAYERS) s.players = defaults().players;
        return s;
      }
    } catch (e) { /* uszkodzony zapis: start od zera */ }
    return defaults();
  }

  let S = load();
  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(S));

  let round = null;
  let current = 'home';

  // ---------- Narzędzia ----------
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function colorFor(name) {
    let h = 0;
    for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return COLORS[h % COLORS.length];
  }
  function initial(name) {
    const t = String(name).trim();
    return t ? Array.from(t)[0] : '?';
  }
  function paintAvatar(el, name) {
    el.textContent = initial(name);
    el.style.background = colorFor(name);
  }
  function avatarHtml(name, cls = '') {
    return `<span class="avatar ${cls}" style="background:${colorFor(name)}">${esc(initial(name))}</span>`;
  }

  const plugins = () => (window.Capacitor && window.Capacitor.Plugins) || {};

  function buzz(kind = 'light') {
    const H = plugins().Haptics;
    try {
      if (H) {
        if (kind === 'long') H.vibrate({ duration: 700 });
        else H.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'medium' ? 'MEDIUM' : 'LIGHT' });
        return;
      }
    } catch (e) { /* brak wtyczki */ }
    if (navigator.vibrate) {
      navigator.vibrate(kind === 'long' ? [250, 120, 250, 120, 500] : kind === 'heavy' ? 70 : kind === 'medium' ? 35 : 12);
    }
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  let modalResolve = null;
  function confirmModal({ title, text, ok = 'OK', cancel = 'Anuluj' }) {
    $('#modal-title').textContent = title;
    $('#modal-text').textContent = text;
    $('#modal-ok').textContent = ok;
    $('#modal-cancel').textContent = cancel;
    $('#modal').hidden = false;
    return new Promise((res) => { modalResolve = res; });
  }
  function closeModal(result) {
    $('#modal').hidden = true;
    if (modalResolve) { const r = modalResolve; modalResolve = null; r(result); }
  }
  $('#modal-ok').addEventListener('click', () => closeModal(true));
  $('#modal-cancel').addEventListener('click', () => closeModal(false));
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(false); });

  // ---------- Nawigacja ----------
  function show(id, back = false) {
    const next = $('#screen-' + id);
    const prev = $('.screen.active');
    if (prev === next) return;
    next.style.transition = 'none';
    next.classList.toggle('from-back', back);
    void next.offsetWidth;
    next.style.transition = '';
    if (prev) {
      prev.classList.remove('active');
      prev.classList.toggle('from-back', !back);
    }
    next.classList.remove('from-back');
    next.classList.add('active');
    const sc = next.querySelector('.scroll');
    if (sc && !back) sc.scrollTop = 0;
    current = id;
  }

  async function handleBack() {
    if (!$('#update-modal').hidden) { closeUpdate(); return; }
    if (!$('#modal').hidden) { closeModal(false); return; }
    switch (current) {
      case 'home': {
        const A = plugins().App;
        if (A && A.exitApp) A.exitApp();
        break;
      }
      case 'rules':
      case 'setup':
        show('home', true); break;
      case 'reveal':
      case 'discuss':
        quitRound(); break;
      case 'vote':
        show('discuss', true); break;
      case 'results':
        goSetup(true); break;
      default: break;
    }
  }

  // ---------- Ustawienia ----------
  const maxImpostors = () => Math.max(1, Math.floor((S.players.length - 1) / 2));

  function renderSetup() {
    const list = $('#player-list');
    list.innerHTML = '';
    S.players.forEach((name, i) => {
      const li = document.createElement('li');
      li.className = 'player-item';
      const pts = S.scores[name.trim()] || 0;
      li.innerHTML = `
        <span class="avatar"></span>
        <input type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" />
        ${pts ? `<span class="pts">${pts} pkt</span>` : ''}
        <button class="remove-btn" aria-label="Usuń">×</button>`;
      const av = li.querySelector('.avatar');
      const input = li.querySelector('input');
      input.value = name;
      paintAvatar(av, name);
      input.addEventListener('input', () => {
        S.players[i] = input.value;
        paintAvatar(av, input.value);
        save();
      });
      input.addEventListener('blur', () => {
        const v = input.value.trim();
        S.players[i] = v || `Gracz ${i + 1}`;
        input.value = S.players[i];
        paintAvatar(av, S.players[i]);
        save();
      });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
      li.querySelector('.remove-btn').addEventListener('click', () => {
        if (S.players.length <= MIN_PLAYERS) { toast(`Potrzeba co najmniej ${MIN_PLAYERS} graczy`); return; }
        S.players.splice(i, 1);
        save();
        renderSetup();
      });
      list.appendChild(li);
    });

    $('#player-count').textContent = S.players.length;

    const max = maxImpostors();
    S.impostors = Math.min(Math.max(1, S.impostors), max);
    $('#impostor-count').textContent = S.impostors;
    $('#impostor-hint').textContent = `Maks. ${max} przy ${S.players.length} graczach`;
    document.querySelector('[data-action="imp-minus"]').disabled = S.impostors <= 1;
    document.querySelector('[data-action="imp-plus"]').disabled = S.impostors >= max;

    const chips = $('#category-chips');
    chips.innerHTML = '';
    CATS.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'chip' + (S.categories.includes(c.id) ? ' on' : '');
      b.innerHTML = `<span class="emoji">${c.emoji}</span>${esc(c.name)}`;
      b.addEventListener('click', () => {
        const i = S.categories.indexOf(c.id);
        if (i >= 0) S.categories.splice(i, 1); else S.categories.push(c.id);
        buzz();
        save();
        renderSetup();
      });
      chips.appendChild(b);
    });
    $('#toggle-all-cats').textContent = S.categories.length === CATS.length ? 'Odznacz wszystkie' : 'Zaznacz wszystkie';

    setSegmented('#seg-hint', S.hint);
    $('#hint-desc').textContent = HINT_DESC[S.hint];
    setSegmented('#seg-timer', String(S.timer));

    const anyScore = Object.values(S.scores).some((v) => v > 0);
    $('#scores-section').style.display = anyScore ? '' : 'none';

    $('#btn-start').disabled = S.categories.length === 0;
    $('#btn-start').textContent = S.categories.length === 0 ? 'Wybierz kategorię' : 'Rozdaj karty';
  }

  function setSegmented(sel, value) {
    document.querySelectorAll(sel + ' button').forEach((b) => b.classList.toggle('on', b.dataset.value === value));
  }

  $('#seg-hint').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.hint = b.dataset.value; save(); buzz(); renderSetup();
  });
  $('#seg-timer').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.timer = Number(b.dataset.value); save(); buzz(); renderSetup();
  });

  function addPlayer() {
    if (S.players.length >= MAX_PLAYERS) { toast(`Maksymalnie ${MAX_PLAYERS} graczy`); return; }
    let n = S.players.length + 1;
    while (S.players.includes(`Gracz ${n}`)) n++;
    S.players.push(`Gracz ${n}`);
    save();
    renderSetup();
    const inputs = document.querySelectorAll('#player-list input');
    const last = inputs[inputs.length - 1];
    last.focus();
    last.select();
  }

  function goSetup(back = false) {
    renderSetup();
    show('setup', back);
  }

  // ---------- Runda ----------
  function pickWord() {
    const pool = [];
    S.categories.forEach((id) => CAT_BY_ID[id].words.forEach((w) => pool.push({ cat: CAT_BY_ID[id], entry: w })));
    const key = (p) => p.cat.id + ':' + p.entry.split('|')[0];
    let avail = pool.filter((p) => !S.used.includes(key(p)));
    if (!avail.length) {
      const keys = new Set(pool.map(key));
      S.used = S.used.filter((k) => !keys.has(k));
      avail = pool;
    }
    const p = avail[rand(avail.length)];
    S.used.push(key(p));
    if (S.used.length > 3000) S.used = S.used.slice(-3000);
    const [word, hint] = p.entry.split('|');
    return { word, hint: hint || p.cat.name, cat: p.cat };
  }

  function startRound() {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const names = S.players.map((n, i) => n.trim() || `Gracz ${i + 1}`);
    const seen = new Set();
    for (const n of names) {
      const k = n.toLowerCase();
      if (seen.has(k)) { toast(`Dwóch graczy ma imię „${n}”`); goSetup(); return; }
      seen.add(k);
    }
    if (!S.categories.length) { toast('Wybierz co najmniej jedną kategorię'); return; }
    S.players = names;

    const { word, hint, cat } = pickWord();
    const k = Math.min(S.impostors, maxImpostors());
    const imps = new Set(shuffle(names.map((_, i) => i)).slice(0, k));

    let starter = rand(names.length);
    if (imps.has(starter)) starter = rand(names.length); // impostor rzadziej zaczyna

    round = { players: names, word, hint, cat, imps, idx: 0, seen: false, starter, hintMode: S.hint, deltas: {} };
    save();
    stopTimer();
    timer.left = timer.total = S.timer;
    timer.started = false;
    renderReveal();
    show('reveal');
  }

  function quitRound() {
    confirmModal({ title: 'Przerwać rundę?', text: 'Słowo przepadnie, a punkty za tę rundę nie zostaną policzone.', ok: 'Przerwij' })
      .then((ok) => { if (ok) { stopTimer(); round = null; goSetup(true); } });
  }

  // ---------- Odkrywanie ----------
  const flip = $('#flip-card');

  function renderReveal() {
    const r = round;
    const name = r.players[r.idx];
    const n = r.players.length;
    $('#reveal-progress').textContent = `Gracz ${r.idx + 1} z ${n}`;
    $('#reveal-name').textContent = name;
    paintAvatar($('#reveal-avatar'), name);
    flip.classList.remove('open');
    r.seen = false;

    const back = $('#flip-back');
    if (r.imps.has(r.idx)) {
      back.className = 'flip-face flip-back impostor';
      let hintHtml = '<p class="back-hint">Nie znasz słowa. Słuchaj uważnie i udawaj, że wiesz, o co chodzi.</p>';
      if (r.hintMode === 'category') hintHtml = `<p class="back-hint">Kategoria:<b>${r.cat.emoji} ${esc(r.cat.name)}</b></p>`;
      if (r.hintMode === 'word') hintHtml = `<p class="back-hint">Podpowiedź:<b>${esc(r.hint)}</b></p>`;
      const many = r.imps.size > 1 ? `<p class="back-hint small">W grze jest ${r.imps.size} impostorów</p>` : '';
      back.innerHTML = `
        <div class="back-emoji">🕵️</div>
        <p class="back-kicker">Twoja rola</p>
        <p class="back-imp">IMPOSTOR</p>
        ${hintHtml}${many}`;
    } else {
      back.className = 'flip-face flip-back crew';
      back.innerHTML = `
        <p class="back-kicker">Twoje słowo</p>
        <p class="back-word">${esc(r.word)}</p>
        <span class="back-chip">${r.cat.emoji} ${esc(r.cat.name)}</span>`;
    }

    const btn = $('#btn-next-player');
    btn.disabled = true;
    btn.textContent = r.idx === n - 1 ? 'Wszyscy gotowi, zaczynamy!' : 'Gotowe, podaj dalej';
    $('#reveal-tip').textContent = 'Upewnij się, że nikt nie podgląda 👀';
  }

  function openCard(e) {
    if (current !== 'reveal') return;
    e.preventDefault();
    if (flip.setPointerCapture && e.pointerId !== undefined) {
      try { flip.setPointerCapture(e.pointerId); } catch (err) { /* ignoruj */ }
    }
    if (!flip.classList.contains('open')) {
      flip.classList.add('open');
      buzz(round.imps.has(round.idx) ? 'heavy' : 'medium');
    }
  }
  function closeCard() {
    if (!flip.classList.contains('open')) return;
    flip.classList.remove('open');
    if (round && !round.seen) {
      round.seen = true;
      $('#btn-next-player').disabled = false;
      $('#reveal-tip').textContent = 'Zapamiętane? Podaj telefon następnej osobie.';
    }
  }
  flip.addEventListener('pointerdown', openCard);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => flip.addEventListener(ev, closeCard));
  flip.addEventListener('contextmenu', (e) => e.preventDefault());

  function nextPlayer() {
    if (!round.seen) return;
    buzz();
    if (round.idx < round.players.length - 1) {
      round.idx++;
      const body = $('.reveal-body');
      body.animate([{ opacity: 0, transform: 'translateX(30px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      renderReveal();
    } else {
      goDiscuss();
    }
  }

  // ---------- Dyskusja ----------
  const timer = { total: 0, left: 0, iv: null, started: false };

  function goDiscuss(back = false) {
    const r = round;
    const name = r.players[r.starter];
    $('#starter-name').textContent = name;
    paintAvatar($('#starter-avatar'), name);
    const hasTimer = timer.total > 0;
    $('#timer-wrap').style.display = hasTimer ? '' : 'none';
    $('#timer-controls').style.display = hasTimer ? '' : 'none';
    $('#no-timer').style.display = hasTimer ? 'none' : '';
    show('discuss', back);
    if (hasTimer) {
      renderTimer();
      if (!timer.started) { timer.started = true; startTimer(); }
    }
  }

  function fmt(s) {
    const m = Math.floor(s / 60);
    return `${m}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderTimer() {
    const wrap = $('#timer-wrap');
    $('#timer-value').textContent = fmt(Math.max(0, timer.left));
    const ring = $('#ring-fg');
    ring.style.strokeDasharray = RING_C;
    ring.style.strokeDashoffset = RING_C * (1 - Math.max(0, timer.left) / timer.total);
    wrap.classList.toggle('low', timer.left <= 10);
    $('#timer-label').textContent = timer.left <= 0 ? 'czas minął!' : timer.iv ? 'pozostało' : 'pauza';
    $('#btn-timer-toggle').textContent = timer.left <= 0 ? 'Od nowa' : timer.iv ? 'Pauza' : 'Wznów';
  }

  function startTimer() {
    stopTimer();
    if (timer.left <= 0) return;
    timer.iv = setInterval(() => {
      timer.left--;
      if (timer.left <= 0) {
        timer.left = 0;
        stopTimer();
        const wrap = $('#timer-wrap');
        wrap.classList.remove('done'); void wrap.offsetWidth; wrap.classList.add('done');
        buzz('long');
        if (current === 'discuss') toast('Koniec czasu! Czas na głosowanie');
      } else if (timer.left <= 5) {
        buzz();
      }
      renderTimer();
    }, 1000);
    renderTimer();
  }

  function stopTimer() {
    if (timer.iv) clearInterval(timer.iv);
    timer.iv = null;
  }

  function toggleTimer() {
    if (timer.left <= 0) { timer.left = timer.total; startTimer(); return; }
    if (timer.iv) { stopTimer(); renderTimer(); } else startTimer();
  }

  function addTime() {
    timer.left += 30;
    if (timer.left > timer.total) timer.total = timer.left;
    if (!timer.iv) startTimer(); else renderTimer();
    buzz();
  }

  // ---------- Głosowanie ----------
  let voteSel = null;

  function goVote() {
    stopTimer();
    if (timer.total > 0) renderTimer();
    voteSel = null;
    const grid = $('#vote-grid');
    grid.innerHTML = '';
    round.players.forEach((name, i) => {
      const b = document.createElement('button');
      b.className = 'vote-tile';
      b.innerHTML = `${avatarHtml(name)}<span>${esc(name)}</span>`;
      b.addEventListener('click', () => {
        voteSel = i;
        grid.querySelectorAll('.vote-tile').forEach((t, j) => t.classList.toggle('on', j === i));
        const btn = $('#btn-vote');
        btn.disabled = false;
        btn.textContent = `Wyrzuć: ${name}`;
        buzz();
      });
      grid.appendChild(b);
    });
    const btn = $('#btn-vote');
    btn.disabled = true;
    btn.textContent = 'Wybierz gracza';
    show('vote');
  }

  // ---------- Werdykt ----------
  function showVerdict(i) {
    const r = round;
    const name = r.players[i];
    const isImp = r.imps.has(i);
    r.voted = i;

    const av = $('#verdict-avatar');
    paintAvatar(av, name);
    av.classList.add('verdict-avatar-pulse');
    $('#verdict-name').textContent = name;
    const res = $('#verdict-result');
    res.className = 'verdict-result';
    res.textContent = '';
    const extra = $('#verdict-extra');
    extra.className = 'verdict-extra';
    extra.innerHTML = '';
    const foot = $('#verdict-footer');
    foot.className = 'footer-bar';
    foot.innerHTML = '';
    show('verdict');

    setTimeout(() => {
      av.classList.remove('verdict-avatar-pulse');
      if (isImp) {
        res.textContent = 'IMPOSTOREM!';
        res.classList.add('show', 'good');
        extra.innerHTML = 'Ostatnia szansa impostora: <b>niech spróbuje zgadnąć słowo</b>. Jeśli trafi, i tak wygrywa.';
        foot.innerHTML = `
          <button class="btn btn-success btn-block" data-action="imp-missed">Nie zgadł(a), wygrywamy!</button>
          <button class="btn btn-ghost btn-block" data-action="imp-guessed">Zgadł(a) słowo</button>`;
      } else {
        res.textContent = 'NIEWINNY';
        res.classList.add('show', 'bad');
        extra.innerHTML = r.imps.size > 1 ? 'Pudło! Impostorzy się wywinęli 😈' : 'Pudło! Impostor się wywinął 😈';
        foot.innerHTML = '<button class="btn btn-primary btn-block" data-action="show-results">Pokaż, kto był impostorem</button>';
      }
      buzz(isImp ? 'medium' : 'heavy');
      extra.classList.add('show');
      foot.classList.add('show');
    }, 1700);
  }

  function finishRound(outcome) {
    const r = round;
    const winner = outcome === 'caught' ? 'crew' : 'imp';
    r.outcome = outcome;
    r.deltas = {};
    r.players.forEach((name, i) => {
      const isImp = r.imps.has(i);
      let d = 0;
      if (winner === 'crew' && !isImp) d = 1;
      if (winner === 'imp' && isImp) d = 2;
      r.deltas[name] = d;
      S.scores[name] = (S.scores[name] || 0) + d;
    });
    save();
    renderResults();
    show('results');
  }

  // ---------- Wyniki ----------
  function renderResults() {
    const r = round;
    const many = r.imps.size > 1;
    const head = $('#results-head');
    head.className = 'results-head ' + (r.outcome === 'caught' ? 'crew' : 'imp');
    if (r.outcome === 'caught') {
      $('#results-kicker').textContent = 'Impostor złapany';
      $('#results-title').textContent = 'Wygrywają gracze!';
    } else if (r.outcome === 'guessed') {
      $('#results-kicker').textContent = 'Słowo odgadnięte w ostatniej chwili';
      $('#results-title').textContent = many ? 'Wygrywają impostorzy!' : 'Wygrywa impostor!';
    } else {
      $('#results-kicker').textContent = 'Wyrzuciliście niewinną osobę';
      $('#results-title').textContent = many ? 'Wygrywają impostorzy!' : 'Wygrywa impostor!';
    }

    $('#results-word').textContent = r.word;
    $('#results-cat').textContent = `${r.cat.emoji} ${r.cat.name}`;
    $('#results-imp-label').textContent = many ? 'Impostorzy' : 'Impostor';
    $('#results-imps').innerHTML = [...r.imps]
      .map((i) => `<span class="imp-pill">${avatarHtml(r.players[i])}${esc(r.players[i])}</span>`)
      .join('');

    const rows = r.players
      .map((name, i) => ({ name, i, pts: S.scores[name] || 0, d: r.deltas[name] || 0 }))
      .sort((a, b) => b.pts - a.pts || b.d - a.d || a.i - b.i);
    const top = rows[0].pts;
    const leader = (row) => top > 0 && row.pts === top;
    $('#scoreboard').innerHTML = rows.map((row, pos) => `
      <li class="score-row${leader(row) ? ' first' : ''}">
        <span class="score-pos">${leader(row) ? '👑' : pos + 1}</span>
        ${avatarHtml(row.name)}
        <span class="score-name">${esc(row.name)}</span>
        ${r.imps.has(row.i) ? '<span class="tag-imp">IMP</span>' : ''}
        ${row.d ? `<span class="score-delta">+${row.d}</span>` : ''}
        <span class="score-pts">${row.pts}</span>
      </li>`).join('');
  }

  // ---------- Aktualizacje z GitHuba ----------
  const REPO = 'zerozgrania/impostor';
  const API = `https://api.github.com/repos/${REPO}/releases`;
  const testVersion = new URLSearchParams(location.search).get('updtest'); // podgląd w przeglądarce
  let appVersion = null;
  let pendingUpdate = null;
  let downloading = false;

  async function getAppVersion() {
    if (testVersion) return testVersion;
    const A = plugins().App;
    if (A && A.getInfo) {
      try { return (await A.getInfo()).version; } catch (e) { /* brak */ }
    }
    return null;
  }

  function cmpVersion(a, b) {
    const pa = String(a).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = String(b).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d) return d > 0 ? 1 : -1;
    }
    return 0;
  }

  function parseNotes(body) {
    const lines = String(body || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const items = lines.filter((l) => /^[-*•]\s+/.test(l)).map((l) => l.replace(/^[-*•]\s+/, ''));
    return items.length ? items : lines.filter((l) => !l.startsWith('#'));
  }

  async function fetchRelease(path) {
    const res = await fetch(`${API}/${path}`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; }
  }

  function fillUpdateModal({ title, from, to, date, notes }) {
    $('#update-title').textContent = title;
    $('#update-from').textContent = from || '';
    $('#update-to').textContent = to;
    document.querySelector('.version-pills').classList.toggle('single', !from);
    $('#update-date').textContent = date ? `Wydano ${fmtDate(date)}` : '';
    $('#update-notes').innerHTML = notes.length ? notes.map((n) => `<li>${esc(n)}</li>`).join('') : '<li>Poprawki i ulepszenia</li>';
    $('#update-progress').hidden = true;
    $('#update-bar').style.width = '0';
    const st = $('#update-status');
    st.textContent = '';
    st.className = 'update-status small center';
  }

  async function checkUpdates(manual = false) {
    const btn = $('#btn-check-updates');
    if (!appVersion) {
      if (manual) toast('Aktualizacje działają w aplikacji na telefonie');
      return;
    }
    if (manual) { btn.disabled = true; btn.textContent = 'Sprawdzam…'; }
    try {
      const rel = await fetchRelease('latest');
      const latest = String(rel.tag_name || '').replace(/^v/, '');
      const asset = (rel.assets || []).find((a) => a.name.toLowerCase().endsWith('.apk'));
      if (asset && cmpVersion(latest, appVersion) > 0) {
        pendingUpdate = { version: latest, url: asset.browser_download_url, size: asset.size };
        fillUpdateModal({ title: 'Nowa wersja!', from: appVersion, to: latest, date: rel.published_at, notes: parseNotes(rel.body) });
        const mb = asset.size ? ` (${(asset.size / 1048576).toFixed(1)} MB)` : '';
        $('#update-go').textContent = 'Aktualizuj' + mb;
        $('#update-go').hidden = false;
        $('#update-later').textContent = 'Później';
        $('#update-modal').hidden = false;
      } else if (manual) {
        toast(`Masz najnowszą wersję (${appVersion})`);
      }
    } catch (e) {
      if (manual) toast('Nie udało się sprawdzić. Sprawdź internet');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sprawdź aktualizacje';
    }
  }

  // Po aktualizacji: jednorazowo pokaż, co się zmieniło.
  async function showWhatsNew() {
    const last = localStorage.getItem('impostor.lastVersion');
    localStorage.setItem('impostor.lastVersion', appVersion);
    if (!last || cmpVersion(appVersion, last) <= 0) return false;
    try {
      const rel = await fetchRelease(`tags/v${appVersion}`);
      pendingUpdate = null;
      fillUpdateModal({ title: 'Zaktualizowano!', from: null, to: appVersion, date: rel.published_at, notes: parseNotes(rel.body) });
      $('#update-go').hidden = true;
      $('#update-later').textContent = 'Super!';
      $('#update-modal').hidden = false;
      return true;
    } catch (e) {
      toast(`Zaktualizowano do wersji ${appVersion}`);
      return true;
    }
  }

  function closeUpdate() {
    if (downloading) return;
    $('#update-modal').hidden = true;
  }

  function setUpdateStatus(text, error = false) {
    const st = $('#update-status');
    st.textContent = text;
    st.classList.toggle('error', error);
  }

  async function startUpdate() {
    if (!pendingUpdate || downloading) return;
    const U = plugins().Updater;
    if (!U) {
      location.href = pendingUpdate.url;
      return;
    }
    try {
      const { allowed } = await U.canInstall();
      if (!allowed) {
        setUpdateStatus('Najpierw zezwól grze na instalowanie aplikacji (otwieram ustawienia). Potem wróć i naciśnij „Aktualizuj” jeszcze raz.');
        await U.openInstallSettings();
        return;
      }
    } catch (e) { /* spróbuj mimo to */ }

    downloading = true;
    const go = $('#update-go');
    const later = $('#update-later');
    go.disabled = true;
    later.disabled = true;
    go.textContent = 'Pobieram…';
    $('#update-progress').hidden = false;
    setUpdateStatus('Pobieranie nowej wersji…');
    const handle = await U.addListener('progress', ({ loaded, total }) => {
      const t = total > 0 ? total : pendingUpdate.size || 0;
      const pct = t ? Math.min(100, Math.round((loaded / t) * 100)) : 0;
      $('#update-bar').style.width = pct + '%';
      setUpdateStatus(`Pobieranie… ${pct}% (${(loaded / 1048576).toFixed(1)} MB)`);
    });
    try {
      await U.downloadAndInstall({ url: pendingUpdate.url });
      $('#update-bar').style.width = '100%';
      setUpdateStatus('Gotowe! Potwierdź instalację w oknie Androida.');
      go.textContent = 'Zainstaluj ponownie';
    } catch (e) {
      setUpdateStatus('Błąd pobierania: ' + (e.message || e) + '. Spróbuj ponownie.', true);
      go.textContent = 'Spróbuj ponownie';
    } finally {
      downloading = false;
      go.disabled = false;
      later.disabled = false;
      if (handle && handle.remove) handle.remove();
    }
  }

  $('#update-go').addEventListener('click', startUpdate);
  $('#update-later').addEventListener('click', closeUpdate);

  async function initVersion() {
    appVersion = await getAppVersion();
    $('#app-version').textContent = appVersion ? `Wersja ${appVersion}` : 'Wersja przeglądarkowa';
    if (!appVersion) return;
    const shown = await showWhatsNew();
    if (!shown) setTimeout(() => checkUpdates(false), 1200);
  }

  // ---------- Akcje ----------
  const actions = {
    'go-setup': () => goSetup(),
    'go-rules': () => show('rules'),
    'back': handleBack,
    'go-home': () => show('home', true),
    'add-player': addPlayer,
    'imp-minus': () => { S.impostors--; save(); buzz(); renderSetup(); },
    'imp-plus': () => { S.impostors++; save(); buzz(); renderSetup(); },
    'toggle-all-cats': () => {
      S.categories = S.categories.length === CATS.length ? [] : CATS.map((c) => c.id);
      save(); renderSetup();
    },
    'reset-scores': () => {
      confirmModal({ title: 'Wyzerować punkty?', text: 'Wszystkim graczom zostanie 0 punktów.', ok: 'Wyzeruj' })
        .then((ok) => { if (ok) { S.scores = {}; save(); renderSetup(); toast('Punkty wyzerowane'); } });
    },
    'start-game': startRound,
    'next-player': nextPlayer,
    'quit-round': quitRound,
    'timer-toggle': toggleTimer,
    'timer-add': addTime,
    'go-vote': goVote,
    'confirm-vote': () => { if (voteSel !== null) showVerdict(voteSel); },
    'imp-missed': () => finishRound('caught'),
    'imp-guessed': () => finishRound('guessed'),
    'show-results': () => finishRound('escaped'),
    'next-round': startRound,
    'go-setup-from-results': () => goSetup(true),
    'check-updates': () => checkUpdates(true)
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (fn) fn();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') handleBack();
  });

  // Przycisk „wstecz” w Androidzie
  try {
    const A = plugins().App;
    if (A && A.addListener) A.addListener('backButton', handleBack);
  } catch (e) { /* przeglądarka */ }

  renderSetup();
  initVersion();
})();
