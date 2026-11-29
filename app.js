'use strict';
/* Guide Camp Nairobi — field app. Everything a person writes stays in this browser. */

const TZ = 'Africa/Nairobi';
const KEY = { role: 'gc.role', ans: 'gc.answers.v1', stars: 'gc.stars.v1', lang: 'gc.cardlang' };
const LANGS = [['en', 'English'], ['fr', 'Français'], ['sw', 'Kiswahili'], ['hi', 'हिन्दी']];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function load(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }

const S = {
  data: null,
  role: load(KEY.role, null),
  ans: load(KEY.ans, {}),
  stars: load(KEY.stars, []),
  lang: load(KEY.lang, 'en'),
};

/* ---------- icons ---------- */
const I = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  week: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 19.5l5-7 3.5 4 4.5-8 6 11z"/><path d="M15.5 8.5V4l3 1.2-3 1.3"/></svg>',
  journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="9" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="15.5" width="7" height="5" rx="1.5"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4.5v15l10-7.5z"/><rect x="16" y="4.5" width="3" height="15" rx="1"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8M5 12.5V20h14v-7.5"/></svg>',
  mark: '<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1b2a4a"/><path d="M8 48l14-17 8 9 11-19 15 27z" fill="#f6ebd3"/><path d="M41 21v-9l7 2.6-7 2.6" fill="none" stroke="#c8962e" stroke-width="2.6" stroke-linejoin="round"/></svg>',
};

/* ---------- time in Nairobi ---------- */
function nairobiNow() {
  const q = new URLSearchParams(location.search).get('now'); // e.g. ?now=2026-12-01T10:15 for rehearsal
  if (q) { const [d, t = '00:00'] = q.split('T'); const [h, m] = t.split(':').map(Number); return { date: d, min: h * 60 + m }; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, min: (+p.hour) * 60 + (+p.minute) };
}
function clock(min) {
  let h = Math.floor(min / 60), m = min % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
function clockShort(min) { let h = Math.floor(min / 60) % 12 || 12; return `${h}:${String(min % 60).padStart(2, '0')}`; }
function dayState(day) { const n = nairobiNow(); return n.date < day.date ? 'future' : n.date > day.date ? 'past' : 'today'; }

/* ---------- data helpers ---------- */
const allSessions = () => S.data.days.flatMap(d => d.sessions.map(s => ({ ...s, dayObj: d })));
const findSession = id => {
  for (const d of S.data.days) for (const s of d.sessions) {
    if (s.id === id) return { s, d, alt: false };
    if (s.audible && s.audible.id === id) return { s, d, alt: true };
  }
  return null;
};
const isHost = () => S.role === 'host';

/* ---------- shell ---------- */
const main = () => $('#main');
function setTop(title, backHref) {
  $('#topTitle').textContent = title;
  const b = $('#backBtn');
  b.hidden = !backHref;
  b.onclick = () => { if (history.length > 1 && sessionStorage.getItem('gc.navved')) history.back(); else location.hash = backHref; };
  const pill = $('#rolePill');
  pill.dataset.role = S.role || '';
  pill.textContent = isHost() ? 'Table Host' : 'Participant';
  pill.hidden = !S.role;
}
function setTabs(active) {
  const host = isHost();
  $('#tabs').hidden = !S.role;
  const tabs = [
    ['today', 'Today', I.today],
    ['week', 'Week', I.week],
    host ? ['handbook', 'Handbook', I.book] : ['journal', 'Breakthroughs', I.journal],
    ['tools', 'Tools', I.tools],
    ['more', 'More', I.more],
  ];
  $('#tabs').innerHTML = tabs.map(([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></a>`).join('');
}
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

/* ---------- workbook fields ---------- */
let saveTimer;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { if (!save(KEY.ans, S.ans)) toast('Storage is full. Back up and clear old answers.'); }, 300); }
function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
function hydrate(root) {
  $$('td.ans', root).forEach(td => {
    const k = td.dataset.k, ta = document.createElement('textarea');
    ta.className = 'field' + (td.dataset.tall ? ' tall' : ''); ta.rows = 1; ta.value = S.ans[k] || '';
    ta.setAttribute('aria-label', td.dataset.label || 'Your answer');
    ta.addEventListener('input', () => { S.ans[k] = ta.value; if (!ta.value) delete S.ans[k]; persist(); grow(ta); });
    td.append(ta);
  });
  $$('table:has(td.ans)', root).forEach(t => { t.style.setProperty('--cols', t.querySelectorAll('thead th').length || 3); });
  $$('.blank', root).forEach(sp => {
    const k = sp.dataset.k, inp = document.createElement('input');
    inp.type = 'text'; inp.value = S.ans[k] || ''; inp.setAttribute('aria-label', 'Fill in');
    inp.addEventListener('input', () => { S.ans[k] = inp.value; if (!inp.value) delete S.ans[k]; persist(); });
    sp.append(inp);
  });
  $$('td.dots-cell', root).forEach(td => {
    const k = td.dataset.dots, n = +td.dataset.n || 7, row = td.closest('tr');
    const label = row ? row.querySelector('td')?.textContent.trim() : 'Scale';
    const names = ['Strongly', 'Mostly', 'Slightly', 'Neutral', 'Slightly', 'Mostly', 'Strongly'];
    const g = document.createElement('div'); g.className = 'dots'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
    for (let i = 0; i < n; i++) {
      const l = document.createElement('label'); const r = document.createElement('input');
      r.type = 'radio'; r.name = k; r.value = i; r.checked = S.ans[k] === String(i);
      const side = i < 3 ? 'left end' : i > 3 ? 'right end' : '';
      r.setAttribute('aria-label', `${names[i] || i + 1} ${side}`.trim());
      r.addEventListener('change', () => { S.ans[k] = String(i); persist(); });
      l.append(r, document.createElement('span')); g.append(l);
    }
    td.append(g);
  });
  $$('.breakthrough', root).forEach(div => {
    const k = div.dataset.bt, id = 'bt-' + k.replace(/\W/g, '');
    div.innerHTML = `<label for="${id}">My Breakthrough</label><textarea id="${id}" class="field" rows="2" placeholder="The most important thing God showed me in this hour"></textarea>`;
    const ta = $('textarea', div); ta.value = S.ans[k] || '';
    ta.addEventListener('input', () => { S.ans[k] = ta.value; if (!ta.value) delete S.ans[k]; persist(); grow(ta); });
  });
  requestAnimationFrame(() => $$('textarea.field', root).forEach(grow));
}

/* ---------- Ascent ridgeline (the week) ---------- */
function ascentSVG(selected) {
  const pts = [[26, 104], [102, 86], [178, 66], [254, 46], [330, 20]];
  const ridge = 'M0 120 L0 112 L26 104 L48 92 L64 98 L102 86 L126 72 L144 80 L178 66 L204 52 L222 60 L254 46 L284 30 L298 38 L330 20 L346 34 L360 44 L360 120 Z';
  const ridgeLine = 'M0 112 L26 104 L48 92 L64 98 L102 86 L126 72 L144 80 L178 66 L204 52 L222 60 L254 46 L284 30 L298 38 L330 20 L346 34 L360 44';
  const trail = 'M26 104 L102 86 L178 66 L254 46 L330 20';
  const camps = S.data.days.map((d, i) => {
    const [x, y] = pts[i], st = dayState(d);
    const cls = ['camp', st === 'past' ? 'done' : '', d.id === selected ? 'sel' : ''].join(' ');
    return `<g class="${cls}" tabindex="0" role="button" data-day="${d.id}" aria-label="${d.name}: ${esc(d.title)}" ${d.id === selected ? 'aria-current="true"' : ''}>
      <circle class="hit" cx="${x}" cy="${y}" r="22"/>
      <circle class="dot" cx="${x}" cy="${y}" r="${d.id === selected ? 8 : 6.5}"/>
      <text x="${x}" y="${y - 15}">${d.name.slice(0, 3)}</text>
      ${st === 'today' ? `<path class="flag" d="M${x + 9} ${y - 2} v-12 l8 3 -8 3"/>` : ''}
    </g>`;
  }).join('');
  return `<div class="ascent"><svg viewBox="0 -10 360 132" role="group" aria-label="The week as an ascent, Monday to Friday">
    <path class="ridge-fill" d="${ridge}"/><path class="ridge" d="${ridgeLine}"/>
    <path class="trail draw" d="${trail}"/>${camps}</svg></div>`;
}
function wireAscent(root, onPick) {
  $$('.camp', root).forEach(g => {
    const go = () => onPick(g.dataset.day);
    g.addEventListener('click', go);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

/* ---------- views ---------- */
function sessionRow(s, d, nowMin) {
  const st = dayState(d);
  const isNow = st === 'today' && nowMin >= s.start && nowMin < s.end;
  const past = st === 'past' || (st === 'today' && nowMin >= s.end);
  const tag = s.optional ? ' <span class="tag">Optional</span>' : '';
  return `<li class="${isNow ? 'now' : ''} ${past ? 'past' : ''}"><a href="#/s/${s.id}">
    <span class="when">${clockShort(s.start)}${isNow ? '<br>Now' : ''}</span>
    <span class="what"><b>${esc(s.title)}${tag}</b><span>${esc(s.question)}</span></span></a></li>`;
}

function viewRole(first) {
  setTop(first ? 'Guide Camp Nairobi' : 'Choose your role', first ? null : '#/more'); setTabs(first ? '' : 'more');
  main().innerHTML = `
    <div class="hero-mark">${I.mark}</div>
    <h1>Guide Camp</h1>
    <p class="lede">Movement Leading Academy. Nairobi, 30 November to 4 December 2026. Lead within movement.</p>
    <p>How are you taking part this week? You can change this later.</p>
    <div class="role-choice">
      <button data-r="participant" aria-pressed="${S.role === 'participant'}"><b>Participant</b><span>Your workbook for each session, with space to write. Answers stay on this phone.</span></button>
      <button data-r="host" aria-pressed="${S.role === 'host'}"><b>Table Host or facilitator</b><span>Run sheets with step timers, what to say, prep and watch-outs for every session.</span></button>
    </div>`;
  $$('.role-choice button').forEach(b => b.onclick = () => { S.role = b.dataset.r; save(KEY.role, S.role); location.hash = '#/today'; render(); });
}

function viewToday() {
  setTop('Today', null); setTabs('today');
  const n = nairobiNow(), days = S.data.days;
  const today = days.find(d => d.date === n.date);
  const first = days[0], last = days[days.length - 1];
  let html = '';
  if (!today && n.date < first.date) {
    const dleft = Math.round((Date.parse(first.date) - Date.parse(n.date)) / 86400000);
    html += `<p class="muted" style="margin-top:1.5rem">Guide Camp begins Monday 30 November at 8:30 AM, Nairobi time.</p>
      <div class="count">${dleft} ${dleft === 1 ? 'day' : 'days'}</div><p class="muted">until the first session</p>
      ${ascentSVG(first.id)}`;
    if (isHost()) {
      html += `<h2>Before you arrive</h2>
        <a class="linkrow" href="#/page/hf0"><div><b>How to use this guide</b><br><span>Roles, the Five Moves, rescue lines, materials and pre-work</span></div>${I.chev}</a>
        <a class="linkrow" href="#/day/mon"><div><b>Monday overview</b><br><span>By 10 PM, at a glance, watch-outs</span></div>${I.chev}</a>
        <a class="linkrow" href="#/case"><div><b>Case Clinic</b><br><span>Handout to send, and Daniel's sample case to read before Sunday</span></div>${I.chev}</a>`;
    } else {
      html += `<h2>Before you arrive</h2>
        <a class="linkrow" href="#/page/pf0"><div><b>Welcome</b><br><span>How every session works, our rules, your Breakthrough Journal</span></div>${I.chev}</a>
        <a class="linkrow" href="#/case"><div><b>Bring a real challenge</b><br><span>Write one page for the Case Clinic before Tuesday</span></div>${I.chev}</a>
        <a class="linkrow" href="#/day/mon"><div><b>Monday: ${esc(first.title)}</b><br><span>See the first day</span></div>${I.chev}</a>`;
    }
  } else if (!today && n.date > last.date) {
    html += `<h1 style="margin-top:1.5rem">After Nairobi</h1><p class="lede">Find the next faithful step. Your cohort keeps meeting as an Ascent Coaching Circle.</p>
      ${ascentSVG(last.id)}
      <a class="linkrow" href="#/page/${isHost() ? 'hb0' : 'pb0'}"><div><b>${isHost() ? 'Ascent Coaching' : 'The Ascent Rhythm'}</b><br><span>Terrain Notes, Circle Gatherings, Trail Partners</span></div>${I.chev}</a>
      ${isHost() ? '' : `<a class="linkrow" href="#/journal"><div><b>My Breakthroughs</b><br><span>Pick the three that matter most and act on them first</span></div>${I.chev}</a>`}`;
  } else {
    const ss = today.sessions;
    const cur = ss.find(s => n.min >= s.start && n.min < s.end);
    const nxt = ss.find(s => s.start > n.min);
    html += `<p class="muted" style="margin:1.4rem 0 0;font-weight:600">${today.name}, day ${days.indexOf(today) + 1} of 5</p>
      <h1 style="margin-top:.2rem">${esc(today.title)}</h1>`;
    if (cur) {
      html += `<a class="now-card" href="#/s/${cur.id}"><span class="when">Now, until ${clock(cur.end)}</span><h2>${esc(cur.title)}</h2><p>${esc(cur.question)}</p>
        <span class="go">${isHost() ? 'Open the run sheet' : 'Open my page'} ${I.chev.replace('<svg', '<svg width="16" height="16"')}</span></a>`;
    } else if (nxt) {
      const gap = nxt.start - n.min;
      html += `<p class="notice">${n.min < ss[0].start ? 'The day starts' : 'Next session'} at ${clock(nxt.start)}${gap <= 120 ? `, in ${gap} min` : ''}.</p>`;
    } else {
      html += `<p class="notice">Today's sessions are finished.${isHost() ? ' Send your Host report before bed.' : ' Before bed, choose your best three Breakthroughs.'}</p>`;
    }
    if (nxt && cur) html += `<a class="next-card" href="#/s/${nxt.id}"><span class="when">Next at ${clock(nxt.start)}</span><b>${esc(nxt.title)}</b></a>`;
    html += `<h2 class="group-title">Today</h2><ul class="slist">${ss.map(s => sessionRow(s, today, n.min)).join('')}</ul>
      <a class="linkrow" href="#/day/${today.id}"><div><b>Day overview</b><br><span>${isHost() ? 'At a glance, watch-outs and the Host report' : "Today's question and schedule"}</span></div>${I.chev}</a>`;
  }
  main().innerHTML = html;
  wireAscent(main(), id => location.hash = '#/day/' + id);
}

function viewWeek(sel) {
  setTop('The week', null); setTabs('week');
  const n = nairobiNow();
  const d = S.data.days.find(x => x.id === sel) || S.data.days.find(x => x.date === n.date) || S.data.days[0];
  const rows = [];
  d.sessions.forEach((s, i) => {
    const prev = d.sessions[i - 1];
    if (prev && s.start - prev.end >= 10) {
      const label = s.start - prev.end >= 90 ? (prev.end < 14 * 60 ? 'Lunch and rest' : 'Dinner') : 'Break';
      rows.push(`<li class="break"><span>${clockShort(prev.end)}</span><span>${label}</span></li>`);
    }
    rows.push(sessionRow(s, d, n.min));
  });
  main().innerHTML = `${ascentSVG(d.id)}
    <p class="muted" style="margin:.3rem 0 0;font-weight:600">${d.name}, ${new Date(d.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })}</p>
    <h1 class="day-title">${esc(d.title)}</h1>
    <a class="linkrow" href="#/day/${d.id}"><div><b>Day overview</b><br><span>${isHost() ? 'By 10 PM, at a glance, watch-outs, Host report' : "Today's question, schedule and preparation"}</span></div>${I.chev}</a>
    <ul class="slist" style="margin-top:1rem">${rows.join('')}</ul>
    <p class="note" style="margin-top:1rem">All times are Nairobi time. Breakfast 7:30 to 8:30 AM.</p>`;
  wireAscent(main(), id => { history.replaceState(null, '', '#/week/' + id); viewWeek(id); });
}

function viewDay(id) {
  const d = S.data.days.find(x => x.id === id); if (!d) return notFound();
  setTop(`${d.name} overview`, '#/week/' + d.id); setTabs('week');
  const body = isHost() ? d.hostIntro + (d.hostEnd ? `<hr>${d.hostEnd}` : '') : d.participantIntro;
  main().innerHTML = `<div class="session-head"><div class="session-meta"><span>${d.name}</span><span>Day ${S.data.days.indexOf(d) + 1} of 5</span></div><h1>${esc(d.title)}</h1></div>
    <div class="prose">${body}</div>
    <h2 class="group-title">Sessions</h2><ul class="slist">${d.sessions.map(s => sessionRow(s, d, nairobiNow().min)).join('')}</ul>`;
  hydrate(main());
}

function viewSession(id, opts = {}) {
  const f = findSession(id); if (!f) return notFound();
  const { s, d } = f;
  const variant = f.alt ? s.audible : null;
  setTop(`${d.name} · ${clockShort(s.start)}`, '#/week/' + d.id); setTabs('week');
  const showHost = isHost() && !opts.participantView;
  const idx = d.sessions.indexOf(s), prev = d.sessions[idx - 1], next = d.sessions[idx + 1];
  const title = variant ? variant.title : s.title;
  const body = variant ? (showHost ? variant.host : variant.participant) : (showHost ? s.host : s.participant);
  let html = `<div class="session-head">
      <div class="session-meta"><span>${d.name}</span><span>${clock(s.start)} to ${clock(s.end)}</span>${s.optional ? '<span class="tag">Optional</span>' : ''}</div>
      <h1>${esc(title)}</h1>
      <div class="question-label" style="margin-top:1.1rem">The problem raised in each person</div>
      <p class="question" style="margin-top:.25rem">${esc(s.question)}</p>
    </div>`;
  if (s.audible) {
    html += `<div class="seg" role="group" aria-label="Plan"><button data-go="${s.id}" aria-pressed="${!variant}">Planned</button><button data-go="${s.audible.id}" aria-pressed="${!!variant}">Audible: ${esc(s.audible.title)}</button></div>`;
  }
  if (isHost()) {
    html += `<div class="seg" role="group" aria-label="View"><button data-view="host" aria-pressed="${showHost}">Run sheet</button><button data-view="p" aria-pressed="${!showHost}">Participant page</button></div>`;
    if (showHost) {
      html += `<div class="glance"><dl>
        <div><dt>Method and tools</dt><dd>${esc(s.method)}</dd></div>
        <div><dt>Prep needed</dt><dd>${esc(s.prep)}</dd></div>
        <div><dt>Tight spot or risk</dt><dd class="risk">${esc(s.risk)}</dd></div></dl></div>`;
    }
  }
  html += `<div class="prose">${body || '<p class="muted">No page for this session.</p>'}</div>`;
  html += `<div class="btn-row" style="margin-top:2rem;justify-content:space-between">
    ${prev ? `<a class="btn secondary" href="#/s/${prev.id}">${I.back.replace('<svg', '<svg width="18" height="18"')} ${esc(prev.title)}</a>` : '<span></span>'}
    ${next ? `<a class="btn secondary" href="#/s/${next.id}">${esc(next.title)} ${I.chev.replace('<svg', '<svg width="18" height="18"')}</a>` : ''}</div>`;
  main().innerHTML = html;
  if (!showHost) hydrate(main());
  if (showHost) wireRunsheets(main(), title);
  $$('[data-go]', main()).forEach(b => b.onclick = () => { history.replaceState(null, '', '#/s/' + b.dataset.go); viewSession(b.dataset.go); });
  $$('[data-view]', main()).forEach(b => b.onclick = () => viewSession(id, { participantView: b.dataset.view === 'p' }));
}

/* ---------- step timer (hosts) ---------- */
const T = { steps: [], i: -1, end: 0, left: 0, paused: false, iv: null, warned: false, title: '', lock: null };
function wireRunsheets(root, title) {
  $$('table.runsheet', root).forEach(tbl => {
    const rows = $$('tr[data-min]', tbl);
    const steps = rows.map(r => ({ step: r.dataset.step, min: +r.dataset.min, row: r }));
    rows.forEach((r, i) => {
      const b = document.createElement('button'); b.className = 'run-btn'; b.type = 'button';
      b.innerHTML = `${I.play}${r.dataset.min} min`; b.setAttribute('aria-label', `Start ${r.dataset.min} minute timer for ${r.dataset.step}`);
      b.onclick = () => startTimer(steps, i, title);
      r.cells[0].prepend(b, document.createElement('br'));
    });
  });
  markActiveRow();
}
function startTimer(steps, i, title) {
  Object.assign(T, { steps, i, left: steps[i].min * 60, end: Date.now() + steps[i].min * 60000, paused: false, warned: false, title });
  clearInterval(T.iv); T.iv = setInterval(tick, 250); tick(); markActiveRow(); keepAwake(true);
  $('#timer').hidden = false; document.body.classList.add('has-timer');
}
function tick() {
  if (T.paused) return;
  T.left = Math.round((T.end - Date.now()) / 1000);
  const bar = $('#timer'), s = T.steps[T.i]; if (!s) return;
  const neg = T.left < 0, a = Math.abs(T.left);
  $('#tClock').textContent = `${neg ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`;
  $('#tStep').innerHTML = `<b>${esc(s.step)}</b>${T.steps[T.i + 1] ? 'Then: ' + esc(T.steps[T.i + 1].step) : 'Last step'}`;
  bar.classList.toggle('warn', T.left <= 120 && T.left > 0); bar.classList.toggle('over', neg);
  if (T.left === 120 && !T.warned && s.min > 3) { T.warned = true; buzz([120]); beep(1); }
  if (T.left === 0) { buzz([300, 150, 300]); beep(3); }
}
function markActiveRow() {
  $$('tr.active').forEach(r => r.classList.remove('active'));
  const s = T.steps[T.i]; if (s && document.contains(s.row)) s.row.classList.add('active');
}
function stopTimer() { clearInterval(T.iv); T.i = -1; $('#timer').hidden = true; document.body.classList.remove('has-timer'); markActiveRow(); keepAwake(false); }
function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch {} }
let actx;
function beep(n) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    for (let k = 0; k < n; k++) {
      const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + k * 0.35;
      o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.25);
      o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + 0.3);
    }
  } catch {}
}
async function keepAwake(on) {
  try { if (on && 'wakeLock' in navigator && !T.lock) T.lock = await navigator.wakeLock.request('screen'); if (!on && T.lock) { await T.lock.release(); T.lock = null; } } catch {}
}
function wireTimerBar() {
  $('#tPause').onclick = () => {
    if (T.paused) { T.end = Date.now() + T.left * 1000; T.paused = false; $('#tPause').innerHTML = I.pause; $('#tPause').setAttribute('aria-label', 'Pause'); }
    else { T.paused = true; $('#tPause').innerHTML = I.play; $('#tPause').setAttribute('aria-label', 'Resume'); }
  };
  $('#tNext').onclick = () => { if (T.steps[T.i + 1]) startTimer(T.steps, T.i + 1, T.title); else stopTimer(); };
  $('#tStop').onclick = stopTimer;
  $('#tPause').innerHTML = I.pause; $('#tNext').innerHTML = I.next; $('#tStop').innerHTML = I.stop;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && T.i >= 0) { T.lock = null; keepAwake(true); } });
}

/* ---------- breakthroughs ---------- */
function collectBreakthroughs() {
  const out = [];
  for (const d of S.data.days) for (const s of d.sessions) {
    for (const [html, title, sid] of [[s.participant, s.title, s.id], ...(s.audible ? [[s.audible.participant, s.audible.title, s.audible.id]] : [])]) {
      for (const m of html.matchAll(/data-bt="([^"]+)"/g)) out.push({ key: m[1], day: d, title, sid, start: s.start, text: S.ans[m[1]] || '' });
    }
  }
  return out;
}
function viewJournal() {
  setTop('My Breakthroughs', null); setTabs('journal');
  const all = collectBreakthroughs().filter(b => b.text.trim());
  const starred = new Set(S.stars);
  let html = `<h1 style="margin-top:1.5rem">My Breakthroughs</h1>
    <p class="lede">One sentence from every session. Before bed, star your best three for the day.</p>`;
  if (!all.length) {
    html += `<p class="empty">Nothing yet. Each session page ends with a Breakthrough line; what you write there gathers here.</p>`;
  } else {
    const top = all.filter(b => starred.has(b.key));
    if (top.length) html += `<h2 class="group-title">Starred</h2>` + top.map(btItem).join('');
    for (const d of S.data.days) {
      const items = all.filter(b => b.day.id === d.id); if (!items.length) continue;
      const n = items.filter(b => starred.has(b.key)).length;
      html += `<h2 class="group-title">${d.name} <span class="small muted">· ${n} of 3 starred</span></h2>` + items.map(btItem).join('');
    }
    html += `<div class="btn-row" style="margin-top:2rem"><button class="btn" id="shareBt">${I.share} Share my starred Breakthroughs</button></div>`;
  }
  main().innerHTML = html;
  $$('.star', main()).forEach(b => b.onclick = () => {
    const k = b.dataset.k, set = new Set(S.stars);
    set.has(k) ? set.delete(k) : set.add(k); S.stars = [...set]; save(KEY.stars, S.stars); viewJournal();
  });
  const sb = $('#shareBt'); if (sb) sb.onclick = shareBreakthroughs;
}
function btItem(b) {
  const on = S.stars.includes(b.key);
  return `<div class="bt-item"><div><a class="src" href="#/s/${b.sid}">${b.day.name.slice(0, 3)} · ${esc(b.title)}</a><p>${esc(b.text)}</p></div>
    <button class="star" data-k="${b.key}" aria-pressed="${on}" aria-label="${on ? 'Unstar' : 'Star'} this Breakthrough">${I.star}</button></div>`;
}
async function shareBreakthroughs() {
  const items = collectBreakthroughs().filter(b => b.text.trim() && S.stars.includes(b.key));
  const list = items.length ? items : collectBreakthroughs().filter(b => b.text.trim());
  const text = 'My Guide Camp Breakthroughs\n\n' + list.map(b => `${b.day.name}, ${b.title}: ${b.text}`).join('\n');
  if (navigator.share) { try { await navigator.share({ title: 'My Breakthroughs', text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); } catch { toast('Sharing is not available on this device'); }
}

/* ---------- handbook (hosts) ---------- */
function viewHandbook() {
  setTop('Handbook', null); setTabs('handbook');
  const pages = [...S.data.hostFront, ...S.data.hostBack];
  main().innerHTML = `<h1 style="margin-top:1.5rem">Host handbook</h1>
    <p class="lede">Every session runs on one pattern. Learn it once and you can run any session with these pages and a phone timer.</p>
    ${pages.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(p.title)}</b>${I.chev}</a>`).join('')}
    <h2 class="group-title">Each day</h2>
    ${S.data.days.map(d => `<a class="linkrow" href="#/day/${d.id}"><div><b>${d.name}</b><br><span>${esc(d.title)}</span></div>${I.chev}</a>`).join('')}
    <a class="linkrow" href="#/case"><div><b>Case Clinic</b><br><span>Handout and sample case</span></div>${I.chev}</a>`;
}

/* ---------- pages ---------- */
function viewPage(id) {
  const all = [...S.data.participantFront, ...S.data.participantBack, ...S.data.hostFront, ...S.data.hostBack];
  const p = all.find(x => x.id === id); if (!p) return notFound();
  const host = id.startsWith('h');
  setTop(p.title, host ? '#/handbook' : '#/more'); setTabs(host ? 'handbook' : 'more');
  main().innerHTML = `<div class="session-head"><h1>${esc(p.title)}</h1></div><div class="prose">${p.html}</div>`;
  if (!host) hydrate(main());
}

/* ---------- tools ---------- */
function viewTools(tab = 'cards') {
  setTop('Tools', null); setTabs('tools');
  let html = `<div class="seg" role="group" aria-label="Tools" style="margin-top:1.25rem">
    <button data-t="cards" aria-pressed="${tab === 'cards'}">Tool cards</button>
    <button data-t="kit" aria-pressed="${tab === 'kit'}">Tool Kit (47)</button></div>`;
  if (tab === 'cards') {
    html += `<p class="muted">Eleven tools for use at the table, in four languages.</p>${langPicker()}
      ${S.lang === 'hi' || S.lang === 'sw' ? '<p class="note">This translation is still being reviewed by a native speaker.</p>' : ''}
      <div class="card-list">${S.data.cards.map(c => `<a class="card-tile" href="#/card/${c.num}"><img src="cards/${S.lang}/${String(c.pages[0]).padStart(2, '0')}.webp" alt="" loading="lazy" width="1076" height="1521"><b>${esc(c.titles[S.lang] || c.titles.en)}</b></a>`).join('')}</div>`;
  } else {
    const k = S.data.toolkit; let part = '';
    html += `<p class="muted">Clean master copies of every tool from Guide Camp, to use with your own leaders, groups and coaching circles.</p>
      ${k.intro.map((p, i) => `<a class="linkrow" href="#/kitintro/${i}"><b>${esc(p.title)}</b>${I.chev}</a>`).join('')}
      <a class="linkrow" href="#/culture"><div><b>${esc(S.data.culture.title)}</b><br><span>Names for the six culture dimensions used on Monday</span></div>${I.chev}</a>`;
    for (const t of [...k.tools].sort((a, b) => k.tools.indexOf(a) - k.tools.indexOf(b))) {
      if (t.part !== part) { part = t.part; html += `<h2 class="group-title">${esc(part)}</h2>`; }
      html += `<a class="linkrow" href="#/kit/${t.num}"><div><span class="kit-num">${t.num}</span><b>${esc(t.title)}</b>${t.unused ? '<br><span>Not used this week, kept for later</span>' : ''}</div>${I.chev}</a>`;
    }
  }
  main().innerHTML = html;
  $$('[data-t]', main()).forEach(b => b.onclick = () => { history.replaceState(null, '', '#/tools/' + b.dataset.t); viewTools(b.dataset.t); });
  wireLang(() => viewTools(tab));
}
function langPicker() {
  return `<div class="lang" role="group" aria-label="Card language">${LANGS.map(([c, n]) => `<button data-lang="${c}" lang="${c}" aria-pressed="${S.lang === c}">${n}</button>`).join('')}</div>`;
}
function wireLang(rerender) { $$('[data-lang]', main()).forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(KEY.lang, S.lang); rerender(); }); }
function viewCard(num) {
  const c = S.data.cards.find(x => x.num === +num); if (!c) return notFound();
  setTop(c.titles.en, '#/tools/cards'); setTabs('tools');
  main().innerHTML = `<div class="session-head"><h1 lang="${S.lang}">${esc(c.titles[S.lang] || c.titles.en)}</h1></div>${langPicker()}
    <div class="card-pages">${c.pages.map((p, i) => `<a href="cards/${S.lang}/${String(p).padStart(2, '0')}.webp" target="_blank" rel="noopener"><img src="cards/${S.lang}/${String(p).padStart(2, '0')}.webp" width="1076" height="1521" alt="${esc(c.titles[S.lang] || c.titles.en)}, card side ${i + 1}"></a>`).join('')}</div>
    <p class="note">Tap a card to open it full size and zoom in.</p>
    <a class="linkrow" href="#/kit/${c.num}"><div><b>Tool Kit master copy</b><br><span>Full text and blank worksheet in English</span></div>${I.chev}</a>`;
  wireLang(() => viewCard(num));
}
function viewKit(num) {
  const t = S.data.toolkit.tools.find(x => x.num === +num); if (!t) return notFound();
  setTop(`Tool ${t.num}`, '#/tools/kit'); setTabs('tools');
  const card = S.data.cards.find(c => c.num === t.num);
  main().innerHTML = `<div class="session-head"><div class="session-meta"><span>${esc(t.part)}</span>${t.unused ? '<span class="tag">Kept for later</span>' : ''}</div><h1>${esc(t.title)}</h1></div>
    ${card ? `<a class="linkrow" href="#/card/${card.num}"><div><b>Tool card</b><br><span>In English, French, Kiswahili and Hindi</span></div>${I.chev}</a>` : ''}
    <div class="prose">${t.html}</div>`;
}
function viewKitIntro(i) {
  const p = S.data.toolkit.intro[+i]; if (!p) return notFound();
  setTop(p.title, '#/tools/kit'); setTabs('tools');
  main().innerHTML = `<div class="session-head"><h1>${esc(p.title)}</h1></div><div class="prose">${p.html}</div>`;
}
function viewDoc(doc, back, tab) {
  setTop(doc.title, back); setTabs(tab);
  main().innerHTML = `<div class="session-head"><h1>${esc(doc.title)}</h1></div><div class="prose">${doc.html}</div>`;
}
function viewCase() {
  setTop('Case Clinic', isHost() ? '#/handbook' : '#/more'); setTabs(isHost() ? 'handbook' : 'more');
  const [h, m] = S.data.caseClinic;
  main().innerHTML = `<h1 style="margin-top:1.5rem">Case Clinic</h1>
    <p class="lede">Peer coaching on one real movement challenge, in groups of three. Write one page before you arrive and bring it on Tuesday.</p>
    <a class="linkrow" href="#/case/0"><div><b>${esc(h.title)}</b><br><span>What it is, how to write your case</span></div>${I.chev}</a>
    <a class="linkrow" href="#/case/1"><div><b>${esc(m.title)}</b><br><span>Daniel's strong and weak versions of the same case</span></div>${I.chev}</a>
    <a class="linkrow" href="#/kit/21"><div><b>Tool 21: Case Clinic</b><br><span>Master copy from the Tool Kit</span></div>${I.chev}</a>`;
}

/* ---------- more ---------- */
function viewMore() {
  setTop('More', null); setTabs('more');
  const filled = Object.keys(S.ans).length;
  const pFront = S.data.participantFront, pBack = S.data.participantBack;
  main().innerHTML = `<h1 style="margin-top:1.5rem">More</h1>
    <h2 class="group-title">You</h2>
    <a class="linkrow" href="#/role"><div><b>Role</b><br><span>${isHost() ? 'Table Host or facilitator' : 'Participant'}</span></div>${I.chev}</a>
    ${isHost() ? '' : `<a class="linkrow" href="#/journal"><div><b>My Breakthroughs</b><br><span>Every Breakthrough line you have written</span></div>${I.chev}</a>`}
    <h2 class="group-title">Read</h2>
    ${pFront.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(p.title)}</b>${I.chev}</a>`).join('')}
    <a class="linkrow" href="#/case"><div><b>Case Clinic</b><br><span>Handout and sample case</span></div>${I.chev}</a>
    ${pBack.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(p.title)}</b>${I.chev}</a>`).join('')}
    ${isHost() ? `<a class="linkrow" href="#/handbook"><b>Host handbook</b>${I.chev}</a>` : ''}
    <h2 class="group-title">Your answers</h2>
    <div class="notice">Everything you write stays on this phone. Nothing is sent anywhere, and nobody else can see it. ${filled ? `You have written in ${filled} ${filled === 1 ? 'place' : 'places'}.` : ''}</div>
    <div class="btn-row">
      <button class="btn secondary" id="exportBtn">${I.down} Save a backup file</button>
      <label class="btn secondary" style="cursor:pointer">Restore from backup<input type="file" id="importInp" accept="application/json,.json" class="sr-only"></label>
    </div>
    <p class="note">Clearing your browser data erases your answers. Save a backup before you clear it or change phones.</p>
    <h2 class="group-title">Use without internet</h2>
    <div id="offlineBox"></div>
    <div id="installBox"></div>
    <button class="btn secondary" id="clearBtn" style="margin-top:2rem">Erase my answers on this phone</button>
    <p class="footer-note">The Ascent · Guide Camp / Movement Leading Academy · Powered by Mercy Alliance<br>GiANT tools are from GiANT Worldwide, used with permission. Learn more at GiANTOS.com.</p>`;
  $('#exportBtn').onclick = exportAnswers;
  $('#importInp').onchange = importAnswers;
  $('#clearBtn').onclick = () => { if (confirm('Erase everything you have written on this phone? This cannot be undone.')) { S.ans = {}; S.stars = []; save(KEY.ans, {}); save(KEY.stars, []); toast('Answers erased'); viewMore(); } };
  renderOffline(); renderInstall();
}
function exportAnswers() {
  const blob = new Blob([JSON.stringify({ app: 'guide-camp-nairobi', version: 1, exportedAt: new Date().toISOString(), answers: S.ans, stars: S.stars }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `guide-camp-answers-${nairobiNow().date}.json`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importAnswers(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => {
    const j = JSON.parse(t);
    if (j.app !== 'guide-camp-nairobi' || typeof j.answers !== 'object') throw new Error('bad');
    S.ans = { ...S.ans, ...j.answers }; S.stars = [...new Set([...S.stars, ...(j.stars || [])])];
    save(KEY.ans, S.ans); save(KEY.stars, S.stars); toast('Answers restored'); viewMore();
  }).catch(() => toast('That file is not a Guide Camp backup'));
}
async function renderOffline() {
  const box = $('#offlineBox'); if (!box) return;
  if (!('serviceWorker' in navigator) || !('caches' in window)) { box.innerHTML = '<p class="note">This browser cannot save the app for offline use.</p>'; return; }
  const ready = (await caches.keys().catch(() => [])).some(k => k.startsWith('gc-core'));
  const langs = await Promise.all(LANGS.map(async ([c, n]) => [c, n, await cardsCached(c)]));
  box.innerHTML = `<p>${ready ? 'The guides, schedule and English tool cards work without internet on this phone.' : 'The app is getting ready for offline use. Keep this page open for a moment.'}</p>
    <div class="btn-row">${langs.filter(x => !x[2]).map(([c, n]) => `<button class="btn secondary" data-cache="${c}">${I.down} Save ${n} cards</button>`).join('')}</div>
    ${langs.filter(x => x[2]).length ? `<p class="note">Saved for offline: ${langs.filter(x => x[2]).map(x => x[1]).join(', ')} cards.</p>` : ''}`;
  $$('[data-cache]', box).forEach(b => b.onclick = async () => {
    b.disabled = true; b.textContent = 'Saving…';
    try { await cacheCards(b.dataset.cache); toast('Saved for offline'); } catch { toast('Could not save. Check your connection and try again.'); }
    renderOffline();
  });
}
async function cardsCached(lang) {
  try { const c = await caches.open('gc-cards'); return !!(await c.match(`cards/${lang}/22.webp`)); } catch { return false; }
}
async function cacheCards(lang) {
  const c = await caches.open('gc-cards');
  const urls = Array.from({ length: 22 }, (_, i) => `cards/${lang}/${String(i + 1).padStart(2, '0')}.webp`);
  await c.addAll(urls);
}
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderInstall(); });
function renderInstall() {
  const box = $('#installBox'); if (!box) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) { box.innerHTML = '<p class="note">Installed on this phone.</p>'; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (deferredInstall) {
    box.innerHTML = `<button class="btn" id="installBtn">${I.down} Add to home screen</button>`;
    $('#installBtn').onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderInstall(); };
  } else if (ios) {
    box.innerHTML = '<p class="note">To install on iPhone: tap the Share button in Safari, then Add to Home Screen.</p>';
  } else {
    box.innerHTML = '<p class="note">To install: open your browser menu and choose Add to Home screen or Install app.</p>';
  }
}

function notFound() { setTop('Not found', '#/today'); main().innerHTML = '<p class="empty">This page does not exist. Go back to Today.</p>'; }

/* ---------- router ---------- */
function render() {
  if (!S.data) return;
  const parts = (location.hash.replace(/^#\/?/, '') || 'today').split('/');
  const [r, a] = parts;
  if (!S.role && r !== 'role') return viewRole(true);
  window.scrollTo(0, 0);
  switch (r) {
    case 'today': return viewToday();
    case 'week': return viewWeek(a);
    case 'day': return viewDay(a);
    case 's': return viewSession(a);
    case 'journal': return viewJournal();
    case 'handbook': return viewHandbook();
    case 'page': return viewPage(a);
    case 'tools': return viewTools(a || 'cards');
    case 'card': return viewCard(a);
    case 'kit': return viewKit(a);
    case 'kitintro': return viewKitIntro(a);
    case 'culture': return viewDoc(S.data.culture, '#/tools/kit', 'tools');
    case 'case': return a != null ? viewDoc(S.data.caseClinic[+a], '#/case', isHost() ? 'handbook' : 'more') : viewCase();
    case 'more': return viewMore();
    case 'role': return viewRole(false);
    default: return notFound();
  }
}
window.addEventListener('hashchange', () => { sessionStorage.setItem('gc.navved', '1'); render(); });
$('#rolePill').onclick = () => { location.hash = '#/role'; };

async function boot() {
  wireTimerBar();
  try {
    const res = await fetch('content.json');
    if (!res.ok) throw new Error(res.status);
    S.data = await res.json();
  } catch {
    main().innerHTML = '<p class="empty">The guide could not load. Connect to the internet once to download it, then it works offline.</p>';
    return;
  }
  render();
  // Refresh "now" highlights every minute on time-based views.
  setInterval(() => { const r = (location.hash.split('/')[1] || 'today'); if ((r === 'today' || r === 'week') && !document.activeElement.matches('textarea,input')) render(); }, 60000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('An updated guide is ready. Reopen the app to use it.'); }); });
    }).catch(() => {});
  }
}
boot();
