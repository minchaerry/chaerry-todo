/* 채리 투두 캘린더 — vanilla PWA */
(function () {
  'use strict';

  /* ---------------- constants ---------------- */
  const LS_KEY = 'cute-todo-v1';
  const APP_VERSION = '1.0.0';
  const APP_TITLE = '나의 투두 캘린더';
  const THEMES = ['pink', 'butter', 'lavender'];
  const MASCOT_IDS = ['cherry', 'dog', 'cat', 'rabbit'];
  const THEME_META = { pink: '#FFE4EC', butter: '#FFF0CE', lavender: '#EFE5FF' };

  const MASCOT_ART = {
    cherry: { label: '체리', src: './icons/mascot-cherry.png' },
    dog: { label: '강아지', src: './icons/mascot-dog.png' },
    cat: { label: '고양이', src: './icons/mascot-cat.png' },
    rabbit: { label: '토끼', src: './icons/mascot-rabbit.png' }
  };
  const MASCOT_LEGACY = { bear: 'dog', pickle: 'cherry', cucumber: 'cherry', bunny: 'rabbit', kitty: 'cat' };
  const MASCOTS = MASCOT_ART;

  const CATS = [
    { id: 'life', name: '생활', emoji: '🏡', dot: '#FF8FAE' },
    { id: 'work', name: '일', emoji: '💼', dot: '#7FC4F5' },
    { id: 'study', name: '공부', emoji: '📚', dot: '#FFC94D' },
    { id: 'health', name: '건강', emoji: '🌿', dot: '#7FD1A6' },
    { id: 'etc', name: '기타', emoji: '🎀', dot: '#B79BF0' }
  ];

  const PRI = [
    { v: 0, label: '보통', mark: '' },
    { v: 1, label: '중요', mark: '★' },
    { v: 2, label: '아주 중요', mark: '★★' }
  ];

  const REPEATS = [
    { id: 'daily', label: '매일' },
    { id: 'weekday', label: '평일' },
    { id: 'weekend', label: '주말' }
  ];

  const EMOJIS = ['🎂', '✈️', '📝', '🎓', '💕', '🏃', '💡', '🧾'];

  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const heartIcon = cls => `<svg class="${cls || 'heart-ico'}" viewBox="0 0 16 14" aria-hidden="true" focusable="false"><path d="M8 13S1 9 1 4.5C1 1.5 4.5.5 8 4 11.5.5 15 1.5 15 4.5 15 9 8 13 8 13z" fill="currentColor"/></svg>`;
  const pad = n => String(n).padStart(2, '0');
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  const ymOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const NOW = new Date();
  const THIS_MONTH = ymOf(NOW);
  const TODAY = isoOf(NOW);
  const DAY_MS = 86400000;

  const daysInMonth = month => {
    const [y, m] = month.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  };
  const parseISO = iso => {
    const [y, m, d] = String(iso).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };
  const addDays = (iso, n) => {
    const d = parseISO(iso);
    d.setDate(d.getDate() + n);
    return isoOf(d);
  };
  const dowOf = iso => parseISO(iso).getDay();
  const diffDays = (iso, from) => Math.round((parseISO(iso) - parseISO(from || TODAY)) / DAY_MS);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  const crayonHeart = `<svg viewBox="0 0 16 15" aria-hidden="true" focusable="false" filter="url(#rough-sm)"><path d="M8 13.3C5.5 11.2 1.4 8.5 1.3 4.9 1.2 2 4.5.9 8 3.8 11.6.8 14.8 1.8 14.7 4.8c-.1 3.6-4.3 6.6-6.7 8.5z" fill="#FF8FAE" stroke="#C4597B" stroke-width="1.1" stroke-linejoin="round"/></svg>`;

  const mascotId = () => (MASCOT_ART[state.profile.mascot] ? state.profile.mascot : 'cherry');
  const mascotImg = (id, cls) =>
    `<img class="${cls || 'mascot-img'}" src="${(MASCOT_ART[id] || MASCOT_ART.cherry).src}" alt="" aria-hidden="true" decoding="async" draggable="false">`;

  const catOf = id => CATS.find(c => c.id === id) || CATS[0];
  const priOf = v => PRI[v] || PRI[0];
  const repOf = id => REPEATS.find(r => r.id === id) || REPEATS[0];

  /* ---------------- artwork ---------------- */
  const ART_EMPTY = `<svg class="e-art" viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="50" cy="69" rx="24" ry="3.6" fill="#EFC5D4" opacity=".6"/>
      <path d="M34 14h32v42c0 2-1.6 3.4-3.6 3.4H37.6C35.6 59.4 34 58 34 56z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="42" y="10" width="16" height="7" rx="3" fill="#FFC0D3" stroke="#4A3B40" stroke-width="2.2"/>
      <path d="M41 27l3 3 5-5.4" fill="none" stroke="#5E8468" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M52 28h9" stroke="#EFC5D4" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M41 39l3 3 5-5.4" fill="none" stroke="#5E8468" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M52 40h9" stroke="#EFC5D4" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="44" cy="50" r="1.9" fill="#4A3B40"/><circle cx="56" cy="50" r="1.9" fill="#4A3B40"/>
      <path d="M46 54q4 3 8 0" stroke="#4A3B40" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <ellipse cx="39" cy="53" rx="2.6" ry="1.8" fill="#FFAFC4" opacity=".9"/>
      <ellipse cx="61" cy="53" rx="2.6" ry="1.8" fill="#FFAFC4" opacity=".9"/>
      <path d="M20 16v7M16.5 19.5h7" stroke="#F1B4C7" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M78 30v6M75 33h6" stroke="#F1B4C7" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  /* ---------------- state ---------------- */
  function seedTodos() {
    const mk = (date, text, o) => Object.assign({ id: 'seed' + Math.random().toString(36).slice(2, 6), date, text, done: false, time: '', pri: 0, cat: 'life', created: Date.now(), sample: true }, o);
    return [
      mk(TODAY, '아침 스트레칭 10분', { time: '07:30', done: true, pri: 1, cat: 'health' }),
      mk(TODAY, '팀 회의 자료 정리', { time: '10:00', pri: 2, cat: 'work' }),
      mk(TODAY, '장보기 — 우유·계란·바나나', { cat: 'life' }),
      mk(TODAY, '영어 단어 30개 외우기', { time: '21:00', pri: 1, cat: 'study' }),
      mk(addDays(TODAY, -1), '운동복 세탁하기', { done: true, cat: 'life' }),
      mk(addDays(TODAY, 1), '치과 예약 시간 확인', { time: '09:00', pri: 1, cat: 'health' }),
      mk(addDays(TODAY, 2), '도서관 책 반납하기', { cat: 'life' }),
      mk(addDays(TODAY, 4), '주말 브런치 재료 사기', { cat: 'life' })
    ];
  }

  function seedRoutines() {
    const mk = (text, repeat, doneToday, cat) => ({ id: 'rseed' + Math.random().toString(36).slice(2, 6), text, repeat, cat: cat || 'health', done: doneToday ? { [TODAY]: true } : {}, created: Date.now(), sample: true });
    return [
      mk('아침 물 한 잔 마시기', 'daily', true, 'health'),
      mk('영양제 챙겨 먹기', 'daily', true, 'health'),
      mk('운동 20분', 'weekday', false, 'health'),
      mk('하루 회고 한 줄 쓰기', 'daily', false, 'etc'),
      mk('주말 대청소', 'weekend', false, 'life')
    ];
  }

  function seedDdays() {
    return [
      { id: 'dseed1', title: '연말 정산 마감', date: addDays(TODAY, 20), emoji: '🧾', pin: true, sample: true },
      { id: 'dseed2', title: '친구 생일', date: addDays(TODAY, 9), emoji: '🎂', pin: true, sample: true },
      { id: 'dseed3', title: '제주 여행', date: addDays(TODAY, 45), emoji: '✈️', pin: false, sample: true }
    ];
  }

  function seedMemos() {
    return [
      { id: 'mseed1', text: '장보기 목록\n우유 · 계란 · 바나나 · 두유', date: TODAY, created: Date.now(), sample: true },
      { id: 'mseed2', text: '생일 선물 아이디어 — 머그컵, 손편지', date: addDays(TODAY, -2), created: Date.now() - 1000, sample: true }
    ];
  }

  function emptyState() {
    return {
      version: 1,
      profile: { name: APP_TITLE, mascot: 'cherry', theme: 'pink' },
      todos: [],
      routines: [],
      ddays: [],
      memos: []
    };
  }

  function defaultState() {
    const s = emptyState();
    s.todos = seedTodos();
    s.routines = seedRoutines();
    s.ddays = seedDdays();
    s.memos = seedMemos();
    return s;
  }

  const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
  const cleanText = (v, n) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 60);

  function normalize(raw) {
    const base = emptyState();
    const s = Object.assign({}, base);

    s.todos = (Array.isArray(raw.todos) ? raw.todos : [])
      .filter(t => t && typeof t === 'object')
      .map(t => ({
        id: String(t.id || uid()),
        date: isDate(t.date) ? t.date : TODAY,
        text: String(t.text || '').slice(0, 60),
        done: !!t.done,
        time: /^\d{2}:\d{2}$/.test(String(t.time || '')) ? t.time : '',
        pri: [0, 1, 2].indexOf(Number(t.pri)) > -1 ? Number(t.pri) : 0,
        cat: CATS.some(c => c.id === t.cat) ? t.cat : 'life',
        created: Number(t.created) || Date.now(),
        sample: !!t.sample
      }))
      .filter(t => t.text);

    s.routines = (Array.isArray(raw.routines) ? raw.routines : [])
      .filter(r => r && typeof r === 'object')
      .map(r => {
        const done = {};
        if (r.done && typeof r.done === 'object') {
          Object.keys(r.done).forEach(k => {
            if (isDate(k) && r.done[k]) done[k] = true;
          });
        }
        return {
          id: String(r.id || uid()),
          text: String(r.text || '').slice(0, 60),
          repeat: REPEATS.some(x => x.id === r.repeat) ? r.repeat : 'daily',
          cat: CATS.some(c => c.id === r.cat) ? r.cat : 'health',
          done,
          created: Number(r.created) || Date.now(),
          sample: !!r.sample
        };
      })
      .filter(r => r.text);

    s.ddays = (Array.isArray(raw.ddays) ? raw.ddays : [])
      .filter(d => d && typeof d === 'object')
      .map(d => ({
        id: String(d.id || uid()),
        title: String(d.title || '').slice(0, 30),
        date: isDate(d.date) ? d.date : TODAY,
        emoji: String(d.emoji || '📌').slice(0, 4),
        pin: !!d.pin,
        sample: !!d.sample
      }))
      .filter(d => d.title);

    let pinned = 0;
    s.ddays.forEach(d => {
      if (d.pin) {
        pinned += 1;
        if (pinned > 3) d.pin = false;
      }
    });

    s.memos = (Array.isArray(raw.memos) ? raw.memos : [])
      .filter(m => m && typeof m === 'object')
      .map(m => ({
        id: String(m.id || uid()),
        text: String(m.text || '').slice(0, 500),
        date: isDate(m.date) ? m.date : TODAY,
        created: Number(m.created) || Date.now(),
        sample: !!m.sample
      }))
      .filter(m => m.text);

    const prof = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    const name = String(prof.name || '').trim().slice(0, 16);
    s.profile = {
      name: name || APP_TITLE,
      mascot: MASCOT_IDS.indexOf(MASCOT_LEGACY[prof.mascot] || prof.mascot) > -1 ? MASCOT_LEGACY[prof.mascot] || prof.mascot : 'cherry',
      theme: THEMES.indexOf(prof.theme) > -1 ? prof.theme : 'pink'
    };
    return s;
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return defaultState();
      return normalize(raw);
    } catch (e) {
      return defaultState();
    }
  }

  let state = load();
  const ui = { tab: 'today', month: THIS_MONTH, calDay: null, sheet: null };
  let draft = null;

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      toast('저장 공간이 가득 찼어요. 백업을 받아두세요');
    }
  }

  /* ---------------- helpers ---------------- */
  const byTime = (a, b) => {
    const at = a.time || '99:99';
    const bt = b.time || '99:99';
    if (at === bt) return (a.created || 0) - (b.created || 0);
    return at < bt ? -1 : 1;
  };
  const todosOn = iso => state.todos.filter(t => t.date === iso).sort(byTime);
  const countOn = iso => state.todos.filter(t => t.date === iso).length;
  const allDoneOn = iso => {
    const l = todosOn(iso);
    return l.length > 0 && l.every(t => t.done);
  };
  const routineApplies = (r, iso) => {
    const wd = dowOf(iso);
    if (r.repeat === 'weekday') return wd >= 1 && wd <= 5;
    if (r.repeat === 'weekend') return wd === 0 || wd === 6;
    return true;
  };
  const todayRoutines = () => state.routines.filter(r => routineApplies(r, TODAY));

  function todayStats() {
    const tt = todosOn(TODAY);
    const rs = todayRoutines();
    const total = tt.length + rs.length;
    const done = tt.filter(t => t.done).length + rs.filter(r => r.done && r.done[TODAY]).length;
    return { total, done, left: Math.max(0, total - done), pct: total ? Math.round((done / total) * 100) : 0, todos: tt, routines: rs };
  }

  const hasSample = () =>
    state.todos.some(x => x.sample) || state.routines.some(x => x.sample) || state.ddays.some(x => x.sample) || state.memos.some(x => x.sample);

  const monthLabel = m => m.replace('-', '.');
  const dateLong = iso => {
    const d = parseISO(iso);
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW[d.getDay()]}요일`;
  };
  const dateShort = iso => {
    const d = parseISO(iso);
    const head = iso === TODAY ? '오늘' : `${d.getMonth() + 1}월 ${d.getDate()}일`;
    return `${head} (${DOW[d.getDay()]})`;
  };
  const dateDots = iso => {
    const d = parseISO(iso);
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  };
  const dateFieldLabel = (iso, withDow) => {
    const d = parseISO(iso);
    return withDow ? `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})` : `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };
  const ddayInfo = iso => {
    const n = diffDays(iso, TODAY);
    if (n === 0) return { text: 'D-DAY', cls: 'hot' };
    if (n > 0) return { text: `D-${n}`, cls: n <= 3 ? 'hot' : n <= 7 ? 'soon' : '' };
    return { text: `D+${-n}`, cls: 'past' };
  };

  /* ---------------- look & feel ---------------- */
  function applyTheme(theme) {
    const t = THEMES.indexOf(theme) > -1 ? theme : 'pink';
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[t]);
  }

  function paintMascots() {
    ['brandAvatar', 'heroMascot'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = mascotImg(mascotId());
    });
  }

  function warmMascots() {
    MASCOT_IDS.forEach(id => {
      const img = new Image();
      img.src = MASCOT_ART[id].src;
    });
  }

  /* ---------------- render: shell ---------------- */
  function renderHeader() {
    const name = state.profile.name || APP_TITLE;
    const titleEl = $('#titleName');
    if (titleEl) titleEl.textContent = name;
    const dateEl = $('#heroDate');
    if (dateEl) dateEl.textContent = dateLong(TODAY);
    const foot = $('#footNote');
    if (foot) foot.textContent = `${name} · 홈 화면에 추가해서 쓰면 더 편해요`;
    if (document.title !== name) document.title = name;

    const st = todayStats();
    const speech = $('#speech');
    if (speech) {
      if (!st.total) {
        speech.classList.remove('is-done');
        speech.innerHTML = '오늘 할 일이 아직 비어 있어요 · <b>하나만</b> 적어볼까요?';
      } else if (!st.left) {
        speech.classList.add('is-done');
        speech.innerHTML = '오늘 할 일 <b>다 끝냈어요</b> · 완전 칭찬해요!';
      } else if (st.left <= 3) {
        speech.classList.remove('is-done');
        speech.innerHTML = `오늘 할 일 <b>${st.left}개</b> 남았어요 · 화이팅!`;
      } else {
        speech.classList.remove('is-done');
        speech.innerHTML = `오늘 할 일 <b>${st.left}개</b> 남았어요 · 하나씩 해봐요`;
      }
    }
    const pct = $('#progPct');
    if (pct) pct.textContent = st.pct + '%';
    const bar = $('#progBar');
    if (bar) {
      bar.style.width = Math.min(100, st.pct) + '%';
      const wrap = bar.parentElement;
      if (wrap) wrap.classList.toggle('is-full', st.total > 0 && st.pct === 100);
    }
    const pd = $('#progDone');
    if (pd) pd.textContent = `${st.done} / ${st.total} 완료`;
    const pr = $('#progRoutine');
    if (pr) {
      const rd = st.routines.filter(r => r.done && r.done[TODAY]).length;
      pr.textContent = `루틴 ${rd} / ${st.routines.length}`;
    }
  }

  function renderTabs() {
    $$('#tabs .tab').forEach(b => b.classList.toggle('is-active', b.dataset.tab === ui.tab));
  }

  function render(opts) {
    const keep = opts && opts.keepScroll;
    const y = window.scrollY;
    renderHeader();
    renderTabs();
    const hero = $('#hero');
    if (hero) hero.style.display = ui.tab === 'today' ? '' : 'none';
    const view = $('#view');
    view.innerHTML = VIEWS[ui.tab]();
    if (keep) window.scrollTo(0, y);
  }

  function setTab(tab) {
    if (!VIEWS[tab]) return;
    ui.tab = tab;
    if (tab === 'calendar' && ui.month !== THIS_MONTH) ui.month = THIS_MONTH;
    render();
    const tabs = $('#tabs');
    const btn = $(`#tabs .tab[data-tab="${tab}"]`);
    if (btn && tabs) tabs.scrollTo({ left: Math.max(0, btn.offsetLeft - 14), behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- small pieces ---------------- */
  function sampleBanner() {
    return `<div class="sample-banner"><span>🌱 <b>예시</b>로 채워뒀어요 — 자유롭게 고쳐 보세요</span><button data-clear-sample>예시 지우기</button></div>`;
  }

  function priorityChip(t) {
    if (!t.pri) return '';
    return `<span class="chip-mini pri${t.pri}">${priOf(t.pri).mark} ${priOf(t.pri).label}</span>`;
  }

  function catChip(t) {
    const c = catOf(t.cat);
    return `<span class="chip-mini cat" style="--c:${c.dot}"><i class="cdot" style="background:${c.dot}"></i>${c.emoji} ${esc(c.name)}</span>`;
  }

  function timeChip(t) {
    if (!t.time) return '';
    return `<span class="chip-mini time">⏰ ${esc(t.time)}</span>`;
  }

  function todoRow(t) {
    return `<div class="todo-row ${t.done ? 'is-done' : ''}" data-row="${t.id}">
      <button class="check" data-toggle-todo="${t.id}" role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.text)} 완료">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path class="crayon-tick" d="M3.4 10.6c1.5 1 2.6 2.3 3.5 4 2-3.7 4.6-6.6 8.2-9.1" fill="none" stroke="#2F5A3D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 11.7c1 .8 1.8 1.8 2.4 3" fill="none" stroke="#2F5A3D" stroke-width="1.1" stroke-linecap="round" opacity=".45"/></svg>
      </button>
      <button class="todo-main" data-todo="${t.id}">
        <span class="todo-text">${esc(t.text)}</span>
        <span class="todo-meta">${priorityChip(t)}${catChip(t)}${timeChip(t)}</span>
      </button>
    </div>`;
  }

  function emptyTodos(title, sub) {
    return `<div class="todo-empty">${ART_EMPTY}<p><b>${title}</b>${sub}</p></div>`;
  }

  function ddayCard(d) {
    const info = ddayInfo(d.date);
    return `<button class="dday-card" data-dday="${d.id}">
      <span class="dd-emoji">${esc(d.emoji)}</span>
      <span class="dd-title">${esc(d.title)}</span>
      <span class="dd-date">${dateDots(d.date)}</span>
      <span class="dd-badge ${info.cls}">${info.text}</span>
    </button>`;
  }

  function homeDdays() {
    const pinned = state.ddays.filter(d => d.pin).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (pinned.length) return pinned.slice(0, 3);
    return state.ddays.slice().sort((a, b) => {
      const da = Math.abs(diffDays(a.date)), db = Math.abs(diffDays(b.date));
      return da - db;
    }).slice(0, 3);
  }

  /* ---------------- views ---------------- */
  const VIEWS = {
    today() {
      const st = todayStats();
      const cards = homeDdays();
      const rsDone = st.routines.filter(r => r.done && r.done[TODAY]).length;
      return `
        ${hasSample() ? sampleBanner() : ''}
        ${cards.length || state.ddays.length
          ? `<div class="section-head"><h2>디데이 <span class="h-emo">⏳</span></h2><button class="link" data-add-dday>＋ 디데이</button></div>
             <div class="dday-row">
               ${cards.map(ddayCard).join('')}
               <button class="dday-add" data-add-dday><span style="font-size:17px">＋</span>디데이<br>추가</button>
             </div>`
          : `<div class="routine-strip"><span class="rs-emo">⏳</span><p>시험·여행·마감까지 <b>디데이</b>로 세어볼까요?</p><button class="rs-go" data-add-dday>＋ 추가</button></div>`}
        <div class="section-head">
          <h2>오늘 할 일 <span class="count">${st.todos.filter(t => !t.done).length}개 남음</span></h2>
          <button class="link" data-add-todo>＋ 할 일</button>
        </div>
        <div class="card todo-card">
          ${st.todos.length ? st.todos.map(todoRow).join('') : emptyTodos('오늘은 아직 비어 있어요', '작은 일 하나부터 적어보면 하루가 가벼워져요')}
          <button class="day-add" data-add-todo>＋ 오늘 할 일 추가</button>
        </div>
        ${st.routines.length
          ? `<button class="routine-strip" data-goto-routine>
              <span class="rs-emo">🌿</span>
              <p>오늘 루틴 <b>${rsDone} / ${st.routines.length}</b> 했어요</p>
              <span class="rs-go">루틴 보기 ›</span>
            </button>`
          : ''}
      `;
    },

    calendar() {
      const month = ui.month;
      const [y, m] = month.split('-').map(Number);
      const firstDow = new Date(y, m - 1, 1).getDay();
      const total = daysInMonth(month);
      const rows = Math.ceil((firstDow + total) / 7);
      let cells = '';
      for (let i = 0; i < rows * 7; i++) {
        const dayNum = i - firstDow + 1;
        if (dayNum < 1 || dayNum > total) {
          cells += `<span class="cal-cell is-blank"></span>`;
          continue;
        }
        const iso = `${month}-${pad(dayNum)}`;
        const list = todosOn(iso);
        const doneAll = list.length && list.every(t => t.done);
        const dow = (firstDow + dayNum - 1) % 7;
        const cls = [
          'cal-cell',
          dow === 0 ? 'is-sun' : dow === 6 ? 'is-sat' : '',
          iso === TODAY ? 'is-today' : '',
          iso === ui.calDay ? 'is-sel' : '',
          iso < TODAY ? 'is-past' : '',
          doneAll ? 'is-complete' : ''
        ].filter(Boolean).join(' ');
        let mark = '';
        if (list.length) {
          mark = doneAll
            ? `<span class="cal-heart">${crayonHeart}<b>${list.length}</b></span>`
            : `<span class="cal-dots">${list.slice(0, 3).map(t => `<i class="${t.done ? 'done' : ''}"></i>`).join('')}</span>`;
        }
        cells += `<button class="${cls}" data-cal-day="${iso}" aria-label="${dateDots(iso)} 할 일 ${list.length}개">
          <span class="cal-num">${dayNum}</span>${mark}
        </button>`;
      }

      const sel = ui.calDay || (month === THIS_MONTH ? TODAY : `${month}-01`);
      const list = todosOn(sel);
      const doneN = list.filter(t => t.done).length;
      return `
        <div class="card cal-card">
          <div class="cal-top">
            <button class="cal-nav" data-cal-prev aria-label="이전 달">‹</button>
            <span class="cal-title">${y}.${pad(m)}</span>
            <button class="cal-nav" data-cal-next aria-label="다음 달">›</button>
            <button class="cal-today-btn" data-cal-today>오늘</button>
          </div>
          <div class="cal-dow">${DOW.map((d, i) => `<span class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${d}</span>`).join('')}</div>
          <div class="cal-grid">${cells}</div>

          <div class="day-panel">
            <div class="day-panel-head">
              <span class="dp-date">${dateShort(sel)}</span>
              <span class="dp-sum">${list.length ? `${doneN} / ${list.length} 완료` : '비어 있음'}</span>
            </div>
            <div class="todo-card" style="border:0;box-shadow:none;background:transparent;border-radius:0">
              ${list.length
                ? list.map(todoRow).join('')
                : `<div class="day-empty"><b>${sel === TODAY ? '오늘은 아직 조용해요' : '이 날은 비어 있어요'}</b>작은 할 일 하나를 적어볼까요?</div>`}
              <button class="day-add" data-cal-add="${sel}">＋ 이 날 할 일</button>
            </div>
          </div>
        </div>
        <p class="set-note" style="text-align:center;padding:0 10px 4px">날짜를 누르면 그날 할 일만 모아 볼 수 있어요 🌷</p>
      `;
    },

    routine() {
      const rs = todayRoutines();
      const doneN = rs.filter(r => r.done && r.done[TODAY]).length;
      const pct = rs.length ? Math.round((doneN / rs.length) * 100) : 0;
      const others = state.routines.filter(r => !routineApplies(r, TODAY));
      const allDone = rs.length > 0 && doneN === rs.length;
      const row = (r, isToday) => `
        <div class="routine-row ${isToday && r.done && r.done[TODAY] ? 'is-done' : ''} ${isToday ? '' : 'is-off'}">
          ${isToday
            ? `<button class="check" data-rtoggle="${r.id}" role="checkbox" aria-checked="${!!(r.done && r.done[TODAY])}" aria-label="${esc(r.text)} 완료">
                 <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.4 10.6c1.5 1 2.6 2.3 3.5 4 2-3.7 4.6-6.6 8.2-9.1" fill="none" stroke="#2F5A3D" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.6 11.7c1 .8 1.8 1.8 2.4 3" fill="none" stroke="#2F5A3D" stroke-width="1.1" stroke-linecap="round" opacity=".45"/></svg>
               </button>`
            : ''}
          <button class="r-body" data-routine="${r.id}">
            <span class="r-text">${esc(r.text)}</span>
            <span class="r-sub">${esc(catOf(r.cat).emoji)} ${esc(catOf(r.cat).name)}</span>
          </button>
          ${isToday ? '' : '<span class="r-off">오늘은 쉬는 날</span>'}
          <span class="rep-chip ${r.repeat}">${repOf(r.repeat).label}</span>
        </div>`;
      return `
        ${hasSample() ? sampleBanner() : ''}
        <div class="card routine-sum">
          <div class="k">오늘 루틴 달성</div>
          <div class="v"><span class="hl hl-mint">${doneN} / ${rs.length}</span> <small>${rs.length ? pct + '% 했어요' : '아직 루틴이 없어요'}</small></div>
          <div class="bar ${pct === 100 ? 'is-full' : ''}"><i style="width:${Math.min(100, pct)}%"></i></div>
        </div>
        ${allDone ? `<div class="yay"><span class="yay-emo">🎉</span><p>오늘 루틴 <b>${rs.length}개</b> 모두 했어요! 완전 대단해요</p></div>` : ''}
        <div class="section-head"><h2>오늘 루틴 <span class="h-emo">🌿</span></h2><button class="link" data-add-routine>＋ 루틴</button></div>
        <div class="card">
          ${rs.length ? `<div class="list">${rs.map(r => row(r, true)).join('')}</div>` : `<div class="todo-empty">${ART_EMPTY}<p><b>매일 하는 작은 일</b>을 루틴으로 등록해 보세요</p></div>`}
          <button class="day-add" data-add-routine>＋ 루틴 추가</button>
        </div>
        ${others.length
          ? `<div class="section-head"><h2>다른 날 루틴 <span class="h-emo">🌙</span></h2><span class="count">${others.length}개</span></div>
             <div class="card"><div class="list">${others.map(r => row(r, false)).join('')}</div></div>`
          : ''}
        <p class="set-note" style="text-align:center;padding:0 10px 4px">루틴을 체크하면 오늘 진행률에도 함께 담겨요</p>
      `;
    },

    dday() {
      const list = state.ddays.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
      const memos = state.memos.slice().sort((a, b) => (b.created || 0) - (a.created || 0));
      return `
        ${hasSample() ? sampleBanner() : ''}
        <div class="section-head"><h2>다가오는 D-Day <span class="h-emo">⏳</span></h2><button class="link" data-add-dday>＋ 추가</button></div>
        <div class="card">
          ${list.length
            ? `<div class="dday-list">${list
                .map(d => {
                  const info = ddayInfo(d.date);
                  return `<div class="dd-row">
                    <button class="dd-main" data-dday="${d.id}">
                      <span class="dd-ico">${esc(d.emoji)}</span>
                      <span class="dd-text">
                        <span class="dd-name">${esc(d.title)}</span>
                        <span class="dd-sub">${dateDots(d.date)} · ${DOW[dowOf(d.date)]}요일</span>
                      </span>
                    </button>
                    <span class="dd-badge ${info.cls}">${info.text}</span>
                    <button class="dd-pin ${d.pin ? 'is-on' : ''}" data-pin-dday="${d.id}" aria-pressed="${d.pin}" aria-label="${esc(d.title)} 오늘 탭에 고정">${d.pin ? '★' : '☆'}</button>
                  </div>`;
                })
                .join('')}</div>`
            : `<div class="todo-empty">${ART_EMPTY}<p><b>기다리는 날</b>을 적어두면<br>오늘 탭에서 D-day로 세어줘요</p></div>`}
          <button class="day-add" data-add-dday>＋ 디데이 추가</button>
        </div>
        <p class="set-note" style="text-align:center;padding:0 8px 2px">★를 누르면 오늘 탭 위쪽에 최대 3개까지 고정돼요</p>

        <div class="section-head" style="margin-top:4px"><h2>메모장 <span class="h-emo">📒</span></h2><button class="link" data-add-memo>＋ 메모</button></div>
        ${memos.length
          ? `<div class="memo-list">${memos.map(m => `<button class="memo-item" data-memo="${m.id}"><p>${esc(m.text)}</p><span class="m-date">${dateDots(m.date)}</span></button>`).join('')}</div>`
          : `<div class="memo-empty"><b>떠오른 생각을 붙여두세요</b>장보기 목록, 아이디어, 하고 싶은 일 등</div>`}
        <button class="day-add" data-add-memo style="border:1.4px dashed var(--hair-strong);border-radius:16px">＋ 메모 쓰기</button>
      `;
    }
  };

  /* ---------------- sheets ---------------- */
  const sheetRoot = () => document.getElementById('sheetRoot');

  function closeSheet() {
    const was = ui.sheet;
    sheetRoot().innerHTML = '';
    ui.sheet = null;
    draft = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (was === 'settings') render({ keepScroll: true });
  }

  function openSheetShell(html) {
    const root = sheetRoot();
    root.innerHTML = `<div class="sheet-back">${html}</div>`;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const closeBtn = $('[data-close]', root);
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
  }

  function openTodoSheet(todo, presetDate) {
    ui.sheet = 'todo';
    draft = todo
      ? { id: todo.id, text: todo.text, date: todo.date, time: todo.time, pri: todo.pri, cat: todo.cat }
      : { id: null, text: '', date: presetDate || TODAY, time: '', pri: 0, cat: ui.tab === 'calendar' ? 'life' : 'life' };
    renderTodoSheet();
  }

  function renderTodoSheet() {
    const d = draft;
    const isEdit = !!d.id;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="할 일">
      <div class="grip"></div>
      <h2>${isEdit ? '할 일 고치기' : '할 일 추가'}<span class="h2-emoji">${isEdit ? '✏️' : '📝'}</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>
      <div class="sheet-sub">${isEdit ? '내용을 고치고 저장을 눌러 주세요' : '작은 일도 좋아요 · 하나씩 적어봐요'}</div>

      <div class="field">
        <label for="tText">할 일</label>
        <input class="input" id="tText" maxlength="60" autocomplete="off" value="${esc(d.text)}" placeholder="예: 물 2L 마시기">
      </div>

      <div class="field">
        <span class="field-label">날짜 · 시간</span>
        <div class="two">
          <div class="date-field">
            <span class="date-show" aria-hidden="true"><span id="tDateShow">${dateFieldLabel(d.date, false)}</span><span class="cal-glyph">🗓</span></span>
            <input class="date-native" id="tDate" type="date" value="${d.date}" aria-label="날짜">
          </div>
          <div class="date-field">
            <span class="date-show" aria-hidden="true"><span id="tTimeShow">${d.time ? d.time : '시간 없음'}</span><span class="cal-glyph">⏰</span></span>
            <input class="date-native" id="tTime" type="time" value="${d.time || ''}" aria-label="시간">
          </div>
        </div>
        <div class="date-quick">
          <button data-quick-day="0">오늘</button>
          <button data-quick-day="1">내일</button>
          <button data-quick-day="2">모레</button>
        </div>
      </div>

      <div class="field">
        <span class="field-label">우선순위</span>
        <div class="chips" id="priChips">
          ${PRI.map(p => `<button class="chip ${d.pri === p.v ? 'is-on' : ''} ${p.v === 1 ? 'pri1' : p.v === 2 ? 'pri2' : ''}" data-pri="${p.v}">${p.mark ? p.mark + ' ' : ''}${p.label}</button>`).join('')}
        </div>
      </div>

      <div class="field">
        <span class="field-label">카테고리</span>
        <div class="chips" id="catChips">
          ${CATS.map(c => `<button class="chip ${d.cat === c.id ? 'is-on' : ''}" data-cat="${c.id}"><span>${c.emoji}</span>${esc(c.name)}</button>`).join('')}
        </div>
      </div>

      <div class="sheet-actions">
        ${isEdit ? '<button class="btn btn-danger btn-sm" data-del-todo style="flex:0 0 26%">삭제</button>' : ''}
        <button class="btn btn-primary" data-save-todo>${isEdit ? '저장' : '추가하기'}</button>
      </div>
    </div>`;
    openSheetShell(html);
    const sheet = $('.sheet');

    sheet.addEventListener('click', ev => {
      const pri = ev.target.closest('[data-pri]');
      if (pri) {
        draft.pri = Number(pri.dataset.pri);
        $$('#priChips .chip').forEach(b => b.classList.toggle('is-on', Number(b.dataset.pri) === draft.pri));
        return;
      }
      const cat = ev.target.closest('[data-cat]');
      if (cat) {
        draft.cat = cat.dataset.cat;
        $$('#catChips .chip').forEach(b => b.classList.toggle('is-on', b.dataset.cat === draft.cat));
        return;
      }
      const q = ev.target.closest('[data-quick-day]');
      if (q) {
        const iso = addDays(TODAY, Number(q.dataset.quickDay));
        draft.date = iso;
        ui.month = iso.slice(0, 7);
        $('#tDate').value = iso;
        $('#tDateShow').textContent = dateFieldLabel(iso, false);
        return;
      }
      if (ev.target.closest('[data-save-todo]')) {
        saveTodo();
        return;
      }
      if (ev.target.closest('[data-del-todo]')) {
        const id = draft.id;
        askConfirm({
          emoji: '🗑️',
          title: '이 할 일을 지울까요?',
          message: '지우면 되돌릴 수 없어요. 완료 체크도 함께 사라져요.',
          ok: '지우기',
          onOk: () => {
            state.todos = state.todos.filter(t => t.id !== id);
            save();
            closeSheet();
            render();
            toast('할 일을 지웠어요');
          }
        });
      }
    });

    $('#tText').addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        saveTodo();
      }
    });
    $('#tDate').addEventListener('change', () => {
      const v = $('#tDate').value;
      $('#tDateShow').textContent = isDate(v) ? dateFieldLabel(v, false) : '날짜 선택';
    });
    $('#tTime').addEventListener('change', () => {
      $('#tTimeShow').textContent = $('#tTime').value || '시간 없음';
    });
  }

  function saveTodo() {
    const text = cleanText($('#tText').value, 60);
    if (!text) {
      toast('할 일을 적어 주세요');
      $('#tText').focus();
      return;
    }
    let date = $('#tDate').value;
    if (!isDate(date)) date = TODAY;
    const time = $('#tTime').value;
    if (draft.id) {
      const t = state.todos.find(x => x.id === draft.id);
      if (t) Object.assign(t, { text, date, time: time || '', pri: draft.pri, cat: draft.cat });
      toast('할 일을 고쳤어요 ✨');
    } else {
      state.todos.push({ id: uid(), text, date, time: time || '', pri: draft.pri, cat: draft.cat, done: false, created: Date.now() });
      toast('할 일을 추가했어요 ✨');
    }
    ui.month = date.slice(0, 7);
    if (ui.tab === 'calendar') ui.calDay = date;
    save();
    closeSheet();
    render();
  }

  function toggleTodo(id, ev) {
    const t = state.todos.find(x => x.id === id);
    if (!t) return;
    const target = ev && ev.target ? ev.target.closest('.check') : null;
    t.done = !t.done;
    save();
    if (t.done && target) burst(target);
    render({ keepScroll: true });
    if (t.done) {
      const st = todayStats();
      if (t.date === TODAY && st.total > 0 && st.left === 0) toast('오늘 할 일 다 끝냈어요! 🎉');
      else toast('하나 끝! 잘했어요 💕');
    }
  }

  function openRoutineSheet(r) {
    ui.sheet = 'routine';
    draft = r ? { id: r.id, text: r.text, repeat: r.repeat, cat: r.cat } : { id: null, text: '', repeat: 'daily', cat: 'health' };
    const d = draft;
    const isEdit = !!d.id;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="루틴">
      <div class="grip"></div>
      <h2>${isEdit ? '루틴 고치기' : '루틴 추가'}<span class="h2-emoji">🌿</span><button class="close-x" data-close aria-label="닫기">✕</button></h2>
      <div class="sheet-sub">매일·평일·주말, 반복해서 하고 싶은 일을 적어 주세요</div>
      <div class="field">
        <label for="rText">루틴 이름</label>
        <input class="input" id="rText" maxlength="60" autocomplete="off" value="${esc(d.text)}" placeholder="예: 아침 물 한 잔 마시기">
      </div>
      <div class="field">
        <span class="field-label">반복</span>
        <div class="seg full" id="repSeg">
          ${REPEATS.map(x => `<button class="${d.repeat === x.id ? 'is-on' : ''}" data-rep="${x.id}">${x.label}</button>`).join('')}
        </div>
      </div>
      <div class="field">
        <span class="field-label">카테고리</span>
        <div class="chips" id="rCatChips">
          ${CATS.map(c => `<button class="chip ${d.cat === c.id ? 'is-on' : ''}" data-rcat="${c.id}"><span>${c.emoji}</span>${esc(c.name)}</button>`).join('')}
        </div>
      </div>
      <div class="sheet-actions">
        ${isEdit ? '<button class="btn btn-danger btn-sm" data-del-routine style="flex:0 0 26%">삭제</button>' : ''}
        <button class="btn btn-primary" data-save-routine>${isEdit ? '저장' : '추가하기'}</button>
      </div>
    </div>`;
    openSheetShell(html);
    const sheet = $('.sheet');
    sheet.addEventListener('click', ev => {
      const rep = ev.target.closest('[data-rep]');
      if (rep) {
        draft.repeat = rep.dataset.rep;
        $$('#repSeg button').forEach(b => b.classList.toggle('is-on', b.dataset.rep === draft.repeat));
        return;
      }
      const cat = ev.target.closest('[data-rcat]');
      if (cat) {
        draft.cat = cat.dataset.rcat;
        $$('#rCatChips .chip').forEach(b => b.classList.toggle('is-on', b.dataset.rcat === draft.cat));
        return;
      }
      if (ev.target.closest('[data-save-routine]')) {
        const text = cleanText($('#rText').value, 60);
        if (!text) {
          toast('루틴 이름을 적어 주세요');
          $('#rText').focus();
          return;
        }
        if (draft.id) {
          const r = state.routines.find(x => x.id === draft.id);
          if (r) Object.assign(r, { text, repeat: draft.repeat, cat: draft.cat });
          toast('루틴을 고쳤어요 ✨');
        } else {
          state.routines.push({ id: uid(), text, repeat: draft.repeat, cat: draft.cat, done: {}, created: Date.now() });
          toast('루틴을 추가했어요 ✨');
        }
        save();
        closeSheet();
        render();
        return;
      }
      if (ev.target.closest('[data-del-routine]')) {
        const id = draft.id;
        askConfirm({
          emoji: '🌿',
          title: '이 루틴을 지울까요?',
          message: '지금까지 체크한 기록도 함께 사라져요.',
          ok: '지우기',
          onOk: () => {
            state.routines = state.routines.filter(r => r.id !== id);
            save();
            closeSheet();
            render();
            toast('루틴을 지웠어요');
          }
        });
      }
    });
    $('#rText').addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        $('[data-save-routine]').click();
      }
    });
  }

  function toggleRoutine(id, ev) {
    const r = state.routines.find(x => x.id === id);
    if (!r) return;
    const target = ev && ev.target ? ev.target.closest('.check') : null;
    r.done = r.done || {};
    if (r.done[TODAY]) delete r.done[TODAY];
    else r.done[TODAY] = true;
    save();
    if (r.done[TODAY] && target) burst(target);
    render({ keepScroll: true });
    if (r.done[TODAY]) {
      const st = todayStats();
      if (st.total > 0 && st.left === 0) toast('오늘 할 일 다 끝냈어요! 🎉');
      else toast('루틴 하나 완료! 🌿');
    }
  }

  function openDdaySheet(dd) {
    ui.sheet = 'dday';
    draft = dd ? { id: dd.id, title: dd.title, date: dd.date, emoji: dd.emoji, pin: dd.pin } : { id: null, title: '', date: addDays(TODAY, 7), emoji: '🎂', pin: false };
    const d = draft;
    const isEdit = !!d.id;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="디데이">
      <div class="grip"></div>
      <h2>${isEdit ? '디데이 고치기' : '디데이 추가'}<span class="h2-emoji">⏳</span><button class="close-x" data-close aria-label="닫기">✕</button></h2>
      <div class="sheet-sub">시험·여행·마감처럼 기다리는 날을 적어 주세요</div>
      <div class="field">
        <label for="dTitle">이름</label>
        <input class="input" id="dTitle" maxlength="30" autocomplete="off" value="${esc(d.title)}" placeholder="예: 기말고사, 제주 여행">
      </div>
      <div class="field">
        <span class="field-label">날짜</span>
        <div class="date-field">
          <span class="date-show" aria-hidden="true"><span id="dDateShow">${dateFieldLabel(d.date, true)}</span><span class="cal-glyph">🗓</span></span>
          <input class="date-native" id="dDate" type="date" value="${d.date}" aria-label="날짜">
        </div>
        <div class="date-quick">
          <button data-quick-dday="7">1주 뒤</button>
          <button data-quick-dday="30">한 달 뒤</button>
          <button data-quick-dday="100">100일 뒤</button>
        </div>
      </div>
      <div class="field">
        <span class="field-label">아이콘</span>
        <div class="chips" id="emojiChips">
          ${EMOJIS.map(e => `<button class="chip ${d.emoji === e ? 'is-on' : ''}" data-emoji="${e}" style="font-size:15px">${e}</button>`).join('')}
        </div>
      </div>
      <div class="field">
        <span class="field-label">오늘 탭에 고정</span>
        <div class="chips">
          <button class="chip ${d.pin ? 'is-on' : ''}" id="pinChip" data-pin-toggle>${d.pin ? '★ 고정 중' : '☆ 고정하기'}</button>
        </div>
        <p class="set-note">최대 3개까지 오늘 탭 위쪽에 보여 드려요.</p>
      </div>
      <div class="sheet-actions">
        ${isEdit ? '<button class="btn btn-danger btn-sm" data-del-dday style="flex:0 0 26%">삭제</button>' : ''}
        <button class="btn btn-primary" data-save-dday>${isEdit ? '저장' : '추가하기'}</button>
      </div>
    </div>`;
    openSheetShell(html);
    const sheet = $('.sheet');
    sheet.addEventListener('click', ev => {
      const em = ev.target.closest('[data-emoji]');
      if (em) {
        draft.emoji = em.dataset.emoji;
        $$('#emojiChips .chip').forEach(b => b.classList.toggle('is-on', b.dataset.emoji === draft.emoji));
        return;
      }
      const q = ev.target.closest('[data-quick-dday]');
      if (q) {
        draft.date = addDays(TODAY, Number(q.dataset.quickDday));
        $('#dDate').value = draft.date;
        $('#dDateShow').textContent = dateFieldLabel(draft.date, true);
        return;
      }
      if (ev.target.closest('[data-pin-toggle]')) {
        draft.pin = !draft.pin;
        const chip = $('#pinChip');
        chip.classList.toggle('is-on', draft.pin);
        chip.textContent = draft.pin ? '★ 고정 중' : '☆ 고정하기';
        return;
      }
      if (ev.target.closest('[data-save-dday]')) {
        const title = cleanText($('#dTitle').value, 30);
        if (!title) {
          toast('이름을 적어 주세요');
          $('#dTitle').focus();
          return;
        }
        let date = $('#dDate').value;
        if (!isDate(date)) date = TODAY;
        if (draft.pin && !draft.id && state.ddays.filter(x => x.pin).length >= 3) {
          toast('고정은 3개까지만 할 수 있어요');
          draft.pin = false;
        }
        if (draft.id) {
          const d0 = state.ddays.find(x => x.id === draft.id);
          if (d0) {
            if (draft.pin && !d0.pin && state.ddays.filter(x => x.pin).length >= 3) {
              toast('고정은 3개까지만 할 수 있어요');
              draft.pin = false;
            }
            Object.assign(d0, { title, date, emoji: draft.emoji, pin: draft.pin });
          }
          toast('디데이를 고쳤어요 ✨');
        } else {
          state.ddays.push({ id: uid(), title, date, emoji: draft.emoji, pin: draft.pin });
          toast('디데이를 추가했어요 ✨');
        }
        save();
        closeSheet();
        render();
        return;
      }
      if (ev.target.closest('[data-del-dday]')) {
        const id = draft.id;
        askConfirm({
          emoji: '⏳',
          title: '이 디데이를 지울까요?',
          message: '지우면 오늘 탭 고정도 함께 풀려요.',
          ok: '지우기',
          onOk: () => {
            state.ddays = state.ddays.filter(x => x.id !== id);
            save();
            closeSheet();
            render();
            toast('디데이를 지웠어요');
          }
        });
      }
    });
    $('#dTitle').addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        $('[data-save-dday]').click();
      }
    });
    $('#dDate').addEventListener('change', () => {
      const v = $('#dDate').value;
      $('#dDateShow').textContent = isDate(v) ? dateFieldLabel(v, true) : '날짜 선택';
    });
  }

  function togglePin(id) {
    const d = state.ddays.find(x => x.id === id);
    if (!d) return;
    if (!d.pin && state.ddays.filter(x => x.pin).length >= 3) {
      toast('고정은 3개까지만 할 수 있어요');
      return;
    }
    d.pin = !d.pin;
    save();
    render({ keepScroll: true });
    toast(d.pin ? '오늘 탭에 고정했어요 ★' : '고정을 풀었어요');
  }

  function openMemoSheet(memo) {
    ui.sheet = 'memo';
    draft = memo ? { id: memo.id, text: memo.text } : { id: null, text: '' };
    const d = draft;
    const isEdit = !!d.id;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="메모">
      <div class="grip"></div>
      <h2>${isEdit ? '메모 고치기' : '메모 쓰기'}<span class="h2-emoji">📒</span><button class="close-x" data-close aria-label="닫기">✕</button></h2>
      <div class="sheet-sub">떠오른 생각을 가볍게 적어두세요</div>
      <div class="field">
        <label for="mText">메모</label>
        <textarea class="input" id="mText" maxlength="500" placeholder="예: 장보기 목록 — 우유, 계란, 바나나">${esc(d.text)}</textarea>
      </div>
      <div class="sheet-actions">
        ${isEdit ? '<button class="btn btn-danger btn-sm" data-del-memo style="flex:0 0 26%">삭제</button>' : ''}
        <button class="btn btn-primary" data-save-memo>${isEdit ? '저장' : '저장하기'}</button>
      </div>
    </div>`;
    openSheetShell(html);
    const sheet = $('.sheet');
    sheet.addEventListener('click', ev => {
      if (ev.target.closest('[data-save-memo]')) {
        const text = String($('#mText').value || '').trim().slice(0, 500);
        if (!text) {
          toast('메모를 적어 주세요');
          $('#mText').focus();
          return;
        }
        if (draft.id) {
          const m = state.memos.find(x => x.id === draft.id);
          if (m) {
            m.text = text;
            m.date = TODAY;
          }
          toast('메모를 고쳤어요 ✨');
        } else {
          state.memos.push({ id: uid(), text, date: TODAY, created: Date.now() });
          toast('메모를 저장했어요 ✨');
        }
        save();
        closeSheet();
        render();
        return;
      }
      if (ev.target.closest('[data-del-memo]')) {
        const id = draft.id;
        askConfirm({
          emoji: '📒',
          title: '이 메모를 지울까요?',
          message: '지우면 되돌릴 수 없어요.',
          ok: '지우기',
          onOk: () => {
            state.memos = state.memos.filter(m => m.id !== id);
            save();
            closeSheet();
            render();
            toast('메모를 지웠어요');
          }
        });
      }
    });
  }

  /* ---------------- settings ---------------- */
  function openSettings() {
    ui.sheet = 'settings';
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="설정과 백업">
      <div class="grip"></div>
      <h2>설정 · 백업<span class="h2-emoji">⚙️</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>

      <div class="set-block">
        <div class="set-title">🎀 꾸미기</div>
        <div class="set-row wide">
          <span class="n"><span>캘린더 이름</span></span>
          <input class="input" id="setName" maxlength="16" autocomplete="off" value="${esc(state.profile.name)}" placeholder="예: 지민의 투두">
        </div>
        <div class="field-label" style="margin-top:12px">마스코트</div>
        <div class="mascot-pick" id="mascotPick">
          ${MASCOT_IDS.map(
            id => `<button class="m-pick ${state.profile.mascot === id ? 'is-on' : ''}" data-mascot="${id}" aria-pressed="${state.profile.mascot === id}">
              <span class="m-pick-art">${mascotImg(id, 'm-pick-img')}</span><span>${MASCOTS[id].label}</span></button>`
          ).join('')}
        </div>
        <div class="field-label" style="margin-top:13px">테마</div>
        <div class="theme-pick" id="themePick">
          <button class="th-pick ${state.profile.theme === 'pink' ? 'is-on' : ''}" data-set-theme="pink">
            <span class="sw" style="background:linear-gradient(150deg,#FFF3F7,#FFC0D3)"></span>딸기우유</button>
          <button class="th-pick ${state.profile.theme === 'butter' ? 'is-on' : ''}" data-set-theme="butter">
            <span class="sw" style="background:linear-gradient(150deg,#FFF8E6,#FFD98A)"></span>버터크림</button>
          <button class="th-pick ${state.profile.theme === 'lavender' ? 'is-on' : ''}" data-set-theme="lavender">
            <span class="sw" style="background:linear-gradient(150deg,#F6F0FF,#D0BEF6)"></span>라벤더소다</button>
        </div>
        <p class="set-note">이름·마스코트·테마는 바로 저장되고, 홈 화면 아이콘 이름은 추가할 때 정해져요.</p>
      </div>

      <div class="set-block">
        <div class="set-title">💾 데이터</div>
        <div class="set-list">
          <button class="set-btn" data-export><span class="ico">📤</span>JSON으로 백업 내보내기<span class="chev">›</span></button>
          <button class="set-btn" data-import-btn><span class="ico">📥</span>백업 불러오기<span class="chev">›</span></button>
          ${hasSample() ? '<button class="set-btn" data-clear-sample><span class="ico">🌱</span>예시 지우기<span class="chev">›</span></button>' : ''}
          <button class="set-btn danger" data-reset><span class="ico">🧹</span>전체 초기화<span class="chev">›</span></button>
        </div>
        <input type="file" id="importFile" accept="application/json,.json" hidden>
        <p class="set-note">백업 파일은 아이폰 '파일' 앱에 저장돼요. 기기를 바꿀 때 불러오면 그대로 이어 쓸 수 있어요.</p>
      </div>

      <div class="set-block">
        <div class="set-title">📱 홈 화면에 추가</div>
        <div class="ios-tip">Safari로 이 페이지를 연 뒤 <b>공유(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 열려요.</div>
        <div class="kv" style="margin-top:10px"><span>${esc(state.profile.name)}</span><b>v${APP_VERSION}</b></div>
      </div>
      <div class="sheet-actions">
        <button class="btn btn-primary" data-close>확인</button>
      </div>
    </div>`;
    openSheetShell(html);

    const nameInp = $('#setName');
    if (nameInp) {
      nameInp.addEventListener('input', () => {
        const v = nameInp.value.trim().slice(0, 16);
        state.profile.name = v || APP_TITLE;
        save();
        renderHeader();
      });
    }
    $$('#mascotPick [data-mascot]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.profile.mascot === btn.dataset.mascot) return;
        state.profile.mascot = btn.dataset.mascot;
        save();
        paintMascots();
        $$('#mascotPick [data-mascot]').forEach(b => {
          const on = b.dataset.mascot === state.profile.mascot;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      });
    });
    $$('#themePick [data-set-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.profile.theme === btn.dataset.setTheme) return;
        state.profile.theme = btn.dataset.setTheme;
        applyTheme(state.profile.theme);
        save();
        $$('#themePick [data-set-theme]').forEach(b => b.classList.toggle('is-on', b.dataset.setTheme === state.profile.theme));
      });
    });

    $('.sheet').addEventListener('click', ev => {
      if (ev.target.closest('[data-export]')) {
        exportBackup();
        return;
      }
      if (ev.target.closest('[data-import-btn]')) {
        $('#importFile').click();
        return;
      }
      if (ev.target.closest('[data-clear-sample]')) {
        askConfirm({
          emoji: '🌱',
          title: '예시를 지울까요?',
          message: '예시로 채워둔 할 일·루틴·디데이·메모만 사라지고, 직접 적은 것은 그대로 남아요.',
          ok: '지우기',
          onOk: () => {
            state.todos = state.todos.filter(x => !x.sample);
            state.routines = state.routines.filter(x => !x.sample);
            state.ddays = state.ddays.filter(x => !x.sample);
            state.memos = state.memos.filter(x => !x.sample);
            save();
            closeSheet();
            render();
            toast('예시를 지웠어요. 이제 내 것만 남았어요');
          }
        });
        return;
      }
      if (ev.target.closest('[data-reset]')) {
        askConfirm({
          emoji: '🧹',
          title: '전부 처음으로 돌릴까요?',
          message: '할 일·루틴·디데이·메모가 모두 지워지고 기본값으로 돌아가요. 되돌릴 수 없어요.',
          ok: '초기화',
          onOk: () => {
            const prof = state.profile;
            state = emptyState();
            state.profile = prof;
            save();
            closeSheet();
            render();
            toast('처음 상태로 돌아갔어요');
          }
        });
      }
    });

    $('#importFile').addEventListener('change', ev => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const raw = JSON.parse(String(reader.result));
          if (!raw || !Array.isArray(raw.todos)) throw new Error('bad');
          state = normalize(raw);
          save();
          closeSheet();
          render();
          toast('백업을 불러왔어요 ✨');
        } catch (err) {
          toast('이 파일은 백업 파일이 아니에요');
        }
      };
      reader.readAsText(file);
    });
  }

  function exportBackup() {
    const payload = JSON.stringify(Object.assign({}, state, { exportedAt: new Date().toISOString(), app: 'chaerry-todo' }), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `투두캘린더-백업-${TODAY}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
    toast('백업 파일을 만들었어요');
  }

  /* ---------------- confirm / toast / burst ---------------- */
  function askConfirm(o) {
    const layer = document.createElement('div');
    layer.className = 'sheet-back';
    layer.style.zIndex = '120';
    layer.style.alignItems = 'center';
    layer.style.justifyContent = 'center';
    layer.innerHTML = `<div class="confirm" role="dialog" aria-modal="true">
      <div class="c-emoji">${o.emoji || '🌷'}</div>
      <h3>${esc(o.title)}</h3>
      <p>${o.message}</p>
      <div class="sheet-actions">
        <button class="btn btn-ghost" data-cancel>취소</button>
        <button class="btn ${o.danger === false ? 'btn-primary' : 'btn-danger'}" data-ok>${esc(o.ok || '확인')}</button>
      </div>
    </div>`;
    sheetRoot().appendChild(layer);
    layer.addEventListener('click', ev => {
      if (ev.target === layer) layer.remove();
    });
    $('[data-cancel]', layer).addEventListener('click', () => layer.remove());
    $('[data-ok]', layer).addEventListener('click', () => {
      layer.remove();
      if (o.onOk) o.onOk();
    });
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2000);
  }

  function burst(el) {
    const r = el.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = 'burst';
    layer.style.left = r.left + r.width / 2 + 'px';
    layer.style.top = r.top + r.height / 2 + 'px';
    const glyphs = ['💗', '✨', '🌸', '💕', '⭐'];
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('span');
      s.textContent = glyphs[i % glyphs.length];
      const ang = (-Math.PI / 2) + (i - 2.5) * 0.42;
      const dist = 26 + Math.random() * 20;
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      s.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
      s.style.fontSize = 12 + Math.round(Math.random() * 5) + 'px';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 780);
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', ev => {
    const back = ev.target.closest('.sheet-back');
    if (back) {
      if (ev.target === back) {
        if (back.querySelector('.confirm')) back.remove();
        else closeSheet();
      }
      return;
    }

    const tabBtn = ev.target.closest('.tab[data-tab]');
    if (tabBtn) {
      setTab(tabBtn.dataset.tab);
      return;
    }
    if (ev.target.closest('[data-goto-routine]')) {
      setTab('routine');
      return;
    }
    if (ev.target.closest('#btnAdd') || ev.target.closest('[data-add-todo]')) {
      const preset = ui.tab === 'calendar' ? (ui.calDay || TODAY) : TODAY;
      openTodoSheet(null, preset);
      return;
    }
    const tt = ev.target.closest('[data-toggle-todo]');
    if (tt) {
      toggleTodo(tt.dataset.toggleTodo, ev);
      return;
    }
    const todoEl = ev.target.closest('[data-todo]');
    if (todoEl) {
      const t = state.todos.find(x => x.id === todoEl.dataset.todo);
      if (t) openTodoSheet(t);
      return;
    }

    const calDay = ev.target.closest('[data-cal-day]');
    if (calDay) {
      const iso = calDay.dataset.calDay;
      ui.calDay = ui.calDay === iso ? null : iso;
      render({ keepScroll: true });
      return;
    }
    if (ev.target.closest('[data-cal-prev]') || ev.target.closest('[data-cal-next]')) {
      const delta = ev.target.closest('[data-cal-prev]') ? -1 : 1;
      const [y, m] = ui.month.split('-').map(Number);
      const d = new Date(y, m - 1 + delta, 1);
      ui.month = ymOf(d);
      ui.calDay = null;
      render();
      return;
    }
    if (ev.target.closest('[data-cal-today]')) {
      ui.month = THIS_MONTH;
      ui.calDay = TODAY;
      render();
      return;
    }
    const calAdd = ev.target.closest('[data-cal-add]');
    if (calAdd) {
      openTodoSheet(null, calAdd.dataset.calAdd);
      return;
    }

    const rt = ev.target.closest('[data-rtoggle]');
    if (rt) {
      toggleRoutine(rt.dataset.rtoggle, ev);
      return;
    }
    const routineEl = ev.target.closest('[data-routine]');
    if (routineEl) {
      const r = state.routines.find(x => x.id === routineEl.dataset.routine);
      if (r) openRoutineSheet(r);
      return;
    }
    if (ev.target.closest('[data-add-routine]')) {
      openRoutineSheet(null);
      return;
    }

    const pin = ev.target.closest('[data-pin-dday]');
    if (pin) {
      togglePin(pin.dataset.pinDday);
      return;
    }
    const ddayEl = ev.target.closest('[data-dday]');
    if (ddayEl) {
      const d = state.ddays.find(x => x.id === ddayEl.dataset.dday);
      if (d) openDdaySheet(d);
      return;
    }
    if (ev.target.closest('[data-add-dday]')) {
      openDdaySheet(null);
      return;
    }

    const memoEl = ev.target.closest('[data-memo]');
    if (memoEl) {
      const m = state.memos.find(x => x.id === memoEl.dataset.memo);
      if (m) openMemoSheet(m);
      return;
    }
    if (ev.target.closest('[data-add-memo]')) {
      openMemoSheet(null);
      return;
    }

    if (ev.target.closest('[data-clear-sample]')) {
      askConfirm({
        emoji: '🌱',
        title: '예시를 지울까요?',
        message: '예시로 채워둔 할 일·루틴·디데이·메모만 사라지고, 직접 적은 것은 그대로 남아요.',
        ok: '지우기',
        onOk: () => {
          state.todos = state.todos.filter(x => !x.sample);
          state.routines = state.routines.filter(x => !x.sample);
          state.ddays = state.ddays.filter(x => !x.sample);
          state.memos = state.memos.filter(x => !x.sample);
          save();
          render();
          toast('예시를 지웠어요');
        }
      });
      return;
    }
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      const confirms = $$('#sheetRoot .confirm');
      if (confirms.length) {
        confirms[confirms.length - 1].closest('.sheet-back').remove();
        return;
      }
      if (ui.sheet) closeSheet();
    }
  });

  $('#btnSettings').addEventListener('click', openSettings);

  /* ---------------- boot ---------------- */
  function boot() {
    applyTheme(state.profile.theme);
    warmMascots();
    paintMascots();
    try {
      save(); /* 저장된 값을 현재 형식으로 정리해 둡니다 */
    } catch (e) {}
    render();
    if (hasSample()) {
      setTimeout(() => toast('예시로 채워뒀어요. 설정에서 지울 수 있어요 🍓'), 900);
    }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.isSecureContext) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
