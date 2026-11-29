'use strict';
/* Guide Camp Nairobi — field app. Everything a person writes stays in this browser. */

const TZ = 'Africa/Nairobi';
const KEY = { role: 'gc.role', ans: 'gc.answers.v1', stars: 'gc.stars.v1', lang: 'gc.cardlang', ui: 'gc.uilang' };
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
  lang: load(KEY.lang, null),
  ui: load(KEY.ui, (navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en'),
};
if (!S.lang) S.lang = S.ui === 'fr' ? 'fr' : 'en';
const FR = () => S.ui === 'fr';
const tx = (o, f) => (FR() && o && o[f + 'Fr'] != null && o[f + 'Fr'] !== '') ? o[f + 'Fr'] : (o ? o[f] : '');
const UI = {
  today: ['Today', "Aujourd'hui"], week: ['Week', 'Semaine'], journal: ['Breakthroughs', 'Percées'], handbook: ['Handbook', 'Guide hôte'],
  tools: ['Tools', 'Outils'], more: ['More', 'Plus'], participant: ['Participant', 'Participant'], host: ['Table Host', 'Hôte de table'],
  theWeek: ['The week', 'La semaine'], dayOverview: ['Day overview', 'Aperçu de la journée'],
  dayOvHost: ['By 10 PM, at a glance, watch-outs, Host report', "D'ici 22 h, en un coup d'œil, points de vigilance, rapport de l'hôte"],
  dayOvP: ["Today's question, schedule and preparation", 'La question du jour, le programme et la préparation'],
  allTimes: ['All times are Nairobi time. Breakfast 7:30 to 8:30 AM.', "Toutes les heures sont à l'heure de Nairobi. Petit-déjeuner de 7 h 30 à 8 h 30."],
  optional: ['Optional', 'Facultatif'], now: ['Now', 'Maintenant'], breakL: ['Break', 'Pause'], lunch: ['Lunch and rest', 'Déjeuner et repos'], dinner: ['Dinner', 'Dîner'],
  problem: ['The problem raised in each person', 'Le problème soulevé chez chacun'],
  planned: ['Planned', 'Prévu'], audible: ['Audible', 'Option'], runSheet: ['Run sheet', 'Déroulé'], pPage: ['Participant page', 'Page du participant'],
  method: ['Method and tools', 'Méthode et outils'], prep: ['Prep needed', 'Préparation'], risk: ['Tight spot or risk', 'Point délicat ou risque'],
  noPage: ['No page for this session.', 'Pas de page pour cette session.'],
  dayN: ['day {n} of 5', 'jour {n} sur 5'], dayOf: ['Day {n} of 5', 'Jour {n} sur 5'], sessions: ['Sessions', 'Sessions'],
  myBt: ['My Breakthrough', 'Ma percée'], btPh: ['The most important thing God showed me in this hour', "La chose la plus importante que Dieu m'a montrée pendant cette heure"],
  yourAnswer: ['Your answer', 'Votre réponse'], fillIn: ['Fill in', 'À compléter'],
};
const t = (k, vars) => { let v = (UI[k] || [k, k])[FR() ? 1 : 0]; if (vars) for (const [a, b] of Object.entries(vars)) v = v.replace('{' + a + '}', b); return v; };
const L = (en, fr) => FR() ? fr : en;
const DAYNAME_FR = { Monday: 'Lundi', Tuesday: 'Mardi', Wednesday: 'Mercredi', Thursday: 'Jeudi', Friday: 'Vendredi' };
const dayName = d => FR() ? DAYNAME_FR[d.name] : d.name;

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
  let h = Math.floor(min / 60), m = min % 60;
  if (FR()) return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
  const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
function clockShort(min) {
  if (FR()) { const h = Math.floor(min / 60), m = min % 60; return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`; }
  let h = Math.floor(min / 60) % 12 || 12; return `${h}:${String(min % 60).padStart(2, '0')}`;
}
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
  b.hidden = !backHref; b.setAttribute('aria-label', L('Back', 'Retour'));
  b.onclick = () => { if (history.length > 1 && sessionStorage.getItem('gc.navved')) history.back(); else location.hash = backHref; };
  const pill = $('#rolePill');
  pill.dataset.role = S.role || '';
  pill.textContent = isHost() ? t('host') : t('participant');
  pill.hidden = !S.role;
}
function setTabs(active) {
  const host = isHost();
  $('#tabs').hidden = !S.role;
  const tabs = [
    ['today', t('today'), I.today],
    ['week', t('week'), I.week],
    host ? ['handbook', t('handbook'), I.book] : ['journal', t('journal'), I.journal],
    ['tools', t('tools'), I.tools],
    ['more', t('more'), I.more],
  ];
  $('#tabs').innerHTML = tabs.map(([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ''}>${ic}<span>${l}</span></a>`).join('');
}
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 2200);
}

/* ---------- workbook fields ---------- */
let saveTimer;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { if (!save(KEY.ans, S.ans)) toast(L('Storage is full. Back up and clear old answers.', 'Le stockage est plein. Faites une sauvegarde et effacez d\'anciennes réponses.')); }, 300); }
function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
function hydrate(root) {
  $$('td.ans', root).forEach(td => {
    const k = td.dataset.k, ta = document.createElement('textarea');
    ta.className = 'field' + (td.dataset.tall ? ' tall' : ''); ta.rows = 1; ta.value = S.ans[k] || '';
    ta.setAttribute('aria-label', td.dataset.label || t('yourAnswer'));
    ta.addEventListener('input', () => { S.ans[k] = ta.value; if (!ta.value) delete S.ans[k]; persist(); grow(ta); });
    td.append(ta);
  });
  $$('table:has(td.ans)', root).forEach(t => { t.style.setProperty('--cols', t.querySelectorAll('thead th').length || 3); });
  $$('.blank', root).forEach(sp => {
    const k = sp.dataset.k, inp = document.createElement('input');
    inp.type = 'text'; inp.value = S.ans[k] || ''; inp.setAttribute('aria-label', t('fillIn'));
    inp.addEventListener('input', () => { S.ans[k] = inp.value; if (!inp.value) delete S.ans[k]; persist(); });
    sp.append(inp);
  });
  $$('td.dots-cell', root).forEach(td => {
    const k = td.dataset.dots, n = +td.dataset.n || 7, row = td.closest('tr');
    const label = row ? row.querySelector('td')?.textContent.trim() : 'Scale';
    const names = FR() ? ['Fortement', 'Plutôt', 'Légèrement', 'Neutre', 'Légèrement', 'Plutôt', 'Fortement'] : ['Strongly', 'Mostly', 'Slightly', 'Neutral', 'Slightly', 'Mostly', 'Strongly'];
    const g = document.createElement('div'); g.className = 'dots'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
    for (let i = 0; i < n; i++) {
      const l = document.createElement('label'); const r = document.createElement('input');
      r.type = 'radio'; r.name = k; r.value = i; r.checked = S.ans[k] === String(i);
      const side = i < 3 ? L('left end', 'extrémité gauche') : i > 3 ? L('right end', 'extrémité droite') : '';
      r.setAttribute('aria-label', `${names[i] || i + 1} ${side}`.trim());
      r.addEventListener('change', () => { S.ans[k] = String(i); persist(); });
      l.append(r, document.createElement('span')); g.append(l);
    }
    td.append(g);
  });
  $$('.breakthrough', root).forEach(div => {
    const k = div.dataset.bt, id = 'bt-' + k.replace(/\W/g, '');
    div.innerHTML = `<label for="${id}">${t('myBt')}</label><textarea id="${id}" class="field" rows="2" placeholder="${t('btPh')}"></textarea>`;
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
    return `<g class="${cls}" tabindex="0" role="button" data-day="${d.id}" aria-label="${dayName(d)}: ${esc(tx(d, 'title'))}" ${d.id === selected ? 'aria-current="true"' : ''}>
      <circle class="hit" cx="${x}" cy="${y}" r="22"/>
      <circle class="dot" cx="${x}" cy="${y}" r="${d.id === selected ? 8 : 6.5}"/>
      <text x="${x}" y="${y - 15}">${dayName(d).slice(0, 3)}</text>
      ${st === 'today' ? `<path class="flag" d="M${x + 9} ${y - 2} v-12 l8 3 -8 3"/>` : ''}
    </g>`;
  }).join('');
  return `<div class="ascent"><svg viewBox="0 -10 360 132" role="group" aria-label="${L('The week as an ascent, Monday to Friday', 'La semaine comme une ascension, du lundi au vendredi')}">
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
  const tag = s.optional ? ` <span class="tag">${t('optional')}</span>` : '';
  return `<li class="${isNow ? 'now' : ''} ${past ? 'past' : ''}"><a href="#/s/${s.id}">
    <span class="when">${clockShort(s.start)}${isNow ? '<br>' + t('now') : ''}</span>
    <span class="what"><b>${esc(tx(s, 'title'))}${tag}</b><span>${esc(tx(s, 'question'))}</span></span></a></li>`;
}

function viewRole(first) {
  setTop(first ? 'Guide Camp Nairobi' : L('Role and language', 'Rôle et langue'), first ? null : '#/more'); setTabs(first ? '' : 'more');
  main().innerHTML = `
    <div class="hero-mark">${I.mark}</div>
    <div class="lang" role="group" aria-label="Language / Langue" style="margin-top:1.25rem">
      <button data-ui="en" lang="en" aria-pressed="${!FR()}">English</button><button data-ui="fr" lang="fr" aria-pressed="${FR()}">Français</button></div>
    <h1 style="margin-top:.75rem">Guide Camp</h1>
    <p class="lede">${L('Movement Leading Academy. Nairobi, 30 November to 4 December 2026. Lead within movement.', 'Movement Leading Academy. Nairobi, du 30 novembre au 4 décembre 2026. Diriger au sein du mouvement.')}</p>
    <p>${L('How are you taking part this week? You can change this later.', 'Comment participez-vous cette semaine ? Vous pourrez le changer plus tard.')}</p>
    <div class="role-choice">
      <button data-r="participant" aria-pressed="${S.role === 'participant'}"><b>${t('participant')}</b><span>${L('Your workbook for each session, with space to write. Answers stay on this phone.', 'Votre cahier pour chaque session, avec de la place pour écrire. Vos réponses restent sur ce téléphone.')}</span></button>
      <button data-r="host" aria-pressed="${S.role === 'host'}"><b>${L('Table Host or facilitator', 'Hôte de table ou animateur')}</b><span>${L('Run sheets with step timers, what to say, prep and watch-outs for every session.', 'Déroulés avec minuteur par étape, ce qu\'il faut dire, préparation et points de vigilance pour chaque session.')}</span></button>
    </div>`;
  $$('[data-ui]', main()).forEach(b => b.onclick = () => { S.ui = b.dataset.ui; save(KEY.ui, S.ui); if (!localStorage.getItem(KEY.lang)) S.lang = S.ui; document.documentElement.lang = S.ui; viewRole(first); });
  $$('.role-choice button').forEach(b => b.onclick = () => { S.role = b.dataset.r; save(KEY.role, S.role); location.hash = '#/today'; render(); });
}
function viewToday() {
  setTop(t('today'), null); setTabs('today');
  const n = nairobiNow(), days = S.data.days;
  const today = days.find(d => d.date === n.date);
  const first = days[0], last = days[days.length - 1];
  const row = (href, title, sub) => `<a class="linkrow" href="${href}"><div><b>${title}</b>${sub ? `<br><span>${sub}</span>` : ''}</div>${I.chev}</a>`;
  let html = '';
  if (!today && n.date < first.date) {
    const dleft = Math.round((Date.parse(first.date) - Date.parse(n.date)) / 86400000);
    html += `<p class="muted" style="margin-top:1.5rem">${L('Guide Camp begins Monday 30 November at 8:30 AM, Nairobi time.', 'Guide Camp commence le lundi 30 novembre à 8 h 30, heure de Nairobi.')}</p>
      <div class="count">${dleft} ${dleft === 1 ? L('day', 'jour') : L('days', 'jours')}</div><p class="muted">${L('until the first session', "avant la première session")}</p>
      ${ascentSVG(first.id)}<h2>${L('Before you arrive', 'Avant votre arrivée')}</h2>`;
    if (isHost()) {
      html += row('#/page/hf0', tx(S.data.hostFront[0], 'title'), L('Roles, the Five Moves, rescue lines, materials and pre-work', 'Rôles, les cinq mouvements, phrases de secours, matériel et travail préparatoire'))
        + row('#/day/mon', L('Monday overview', 'Aperçu de lundi'), L("By 10 PM, at a glance, watch-outs", "D'ici 22 h, en un coup d'œil, points de vigilance"))
        + row('#/case', L('Case Clinic', 'Clinique de cas'), L("Handout to send, and Daniel's sample case to read before Sunday", "Document à envoyer, et le cas de Daniel à lire avant dimanche"));
    } else {
      html += row('#/page/pf0', tx(S.data.participantFront[0], 'title'), L('How every session works, our rules, your Breakthrough Journal', 'Comment se déroule chaque session, nos règles, votre journal de percées'))
        + row('#/case', L('Bring a real challenge', 'Apportez un vrai défi'), L('Write one page for the Case Clinic before Tuesday', 'Écrivez une page pour la Clinique de cas avant mardi'))
        + row('#/day/mon', `${dayName(first)} : ${esc(tx(first, 'title'))}`.replace(' :', FR() ? ' :' : ':'), L('See the first day', 'Voir la première journée'));
    }
  } else if (!today && n.date > last.date) {
    html += `<h1 style="margin-top:1.5rem">${L('After Nairobi', 'Après Nairobi')}</h1><p class="lede">${L('Find the next faithful step. Your cohort keeps meeting as an Ascent Coaching Circle.', 'Trouvez le prochain pas fidèle. Votre cohorte continue de se réunir comme Cercle de coaching Ascent.')}</p>
      ${ascentSVG(last.id)}` + row(`#/page/${isHost() ? 'hb0' : 'pb0'}`, isHost() ? L('Ascent Coaching', 'Le coaching Ascent') : L('The Ascent Rhythm', 'Le rythme Ascent'), L('Terrain Notes, Circle Gatherings, Trail Partners', 'Notes de terrain, rencontres du Cercle, partenaires de route'))
      + (isHost() ? '' : row('#/journal', L('My Breakthroughs', 'Mes percées'), L('Pick the three that matter most and act on them first', 'Choisissez les trois qui comptent le plus et agissez d\'abord sur celles-là')));
  } else {
    const ss = today.sessions;
    const cur = ss.find(s => n.min >= s.start && n.min < s.end);
    const nxt = ss.find(s => s.start > n.min);
    html += `<p class="muted" style="margin:1.4rem 0 0;font-weight:600">${dayName(today)}, ${t('dayN', { n: days.indexOf(today) + 1 })}</p>
      <h1 style="margin-top:.2rem">${esc(tx(today, 'title'))}</h1>`;
    if (cur) {
      html += `<a class="now-card" href="#/s/${cur.id}"><span class="when">${L('Now, until', "Maintenant, jusqu'à")} ${clock(cur.end)}</span><h2>${esc(tx(cur, 'title'))}</h2><p>${esc(tx(cur, 'question'))}</p>
        <span class="go">${isHost() ? L('Open the run sheet', 'Ouvrir le déroulé') : L('Open my page', 'Ouvrir ma page')} ${I.chev.replace('<svg', '<svg width="16" height="16"')}</span></a>`;
    } else if (nxt) {
      const gap = nxt.start - n.min;
      html += `<p class="notice">${n.min < ss[0].start ? L('The day starts at', 'La journée commence à') : L('Next session at', 'Prochaine session à')} ${clock(nxt.start)}${gap <= 120 ? L(`, in ${gap} min`, `, dans ${gap} min`) : ''}.</p>`;
    } else {
      html += `<p class="notice">${L("Today's sessions are finished.", 'Les sessions du jour sont terminées.')} ${isHost() ? L('Send your Host report before bed.', 'Envoyez votre rapport d\'hôte avant de dormir.') : L('Before bed, choose your best three Breakthroughs.', 'Avant de dormir, choisissez vos trois meilleures percées.')}</p>`;
    }
    if (nxt && cur) html += `<a class="next-card" href="#/s/${nxt.id}"><span class="when">${L('Next at', 'Ensuite à')} ${clock(nxt.start)}</span><b>${esc(tx(nxt, 'title'))}</b></a>`;
    html += `<h2 class="group-title">${t('today')}</h2><ul class="slist">${ss.map(s => sessionRow(s, today, n.min)).join('')}</ul>`
      + row(`#/day/${today.id}`, t('dayOverview'), isHost() ? L('At a glance, watch-outs and the Host report', "En un coup d'œil, points de vigilance et rapport de l'hôte") : L("Today's question and schedule", 'La question du jour et le programme'));
  }
  main().innerHTML = html;
  wireAscent(main(), id => location.hash = '#/day/' + id);
}
function viewWeek(sel) {
  setTop(t('theWeek'), null); setTabs('week');
  const n = nairobiNow();
  const d = S.data.days.find(x => x.id === sel) || S.data.days.find(x => x.date === n.date) || S.data.days[0];
  const rows = [];
  d.sessions.forEach((s, i) => {
    const prev = d.sessions[i - 1];
    if (prev && s.start - prev.end >= 10) {
      const label = s.start - prev.end >= 90 ? (prev.end < 14 * 60 ? t('lunch') : t('dinner')) : t('breakL');
      rows.push(`<li class="break"><span>${clockShort(prev.end)}</span><span>${label}</span></li>`);
    }
    rows.push(sessionRow(s, d, n.min));
  });
  const dateStr = new Date(d.date + 'T12:00:00Z').toLocaleDateString(FR() ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  main().innerHTML = `${ascentSVG(d.id)}
    <p class="muted" style="margin:.3rem 0 0;font-weight:600">${dayName(d)}${FR() ? '' : ','} ${dateStr}</p>
    <h1 class="day-title">${esc(tx(d, 'title'))}</h1>
    <a class="linkrow" href="#/day/${d.id}"><div><b>${t('dayOverview')}</b><br><span>${isHost() ? t('dayOvHost') : t('dayOvP')}</span></div>${I.chev}</a>
    <ul class="slist" style="margin-top:1rem">${rows.join('')}</ul>
    <p class="note" style="margin-top:1rem">${t('allTimes')}</p>`;
  wireAscent(main(), id => { history.replaceState(null, '', '#/week/' + id); viewWeek(id); });
}
function viewDay(id) {
  const d = S.data.days.find(x => x.id === id); if (!d) return notFound();
  setTop(`${dayName(d)} · ${t('dayOverview').toLowerCase()}`, '#/week/' + d.id); setTabs('week');
  const body = isHost() ? tx(d, 'hostIntro') + (tx(d, 'hostEnd') ? `<hr>${tx(d, 'hostEnd')}` : '') : tx(d, 'participantIntro');
  main().innerHTML = `<div class="session-head"><div class="session-meta"><span>${dayName(d)}</span><span>${t('dayOf', { n: S.data.days.indexOf(d) + 1 })}</span></div><h1>${esc(tx(d, 'title'))}</h1></div>
    <div class="prose">${body}</div>
    <h2 class="group-title">${t('sessions')}</h2><ul class="slist">${d.sessions.map(s => sessionRow(s, d, nairobiNow().min)).join('')}</ul>`;
  hydrate(main());
}
function viewSession(id, opts = {}) {
  const f = findSession(id); if (!f) return notFound();
  const { s, d } = f;
  const variant = f.alt ? s.audible : null;
  setTop(`${dayName(d)} · ${clockShort(s.start)}`, '#/week/' + d.id); setTabs('week');
  const showHost = isHost() && !opts.participantView;
  const idx = d.sessions.indexOf(s), prev = d.sessions[idx - 1], next = d.sessions[idx + 1];
  const title = variant ? tx(variant, 'title') : tx(s, 'title');
  const body = variant ? (showHost ? tx(variant, 'host') : tx(variant, 'participant')) : (showHost ? tx(s, 'host') : tx(s, 'participant'));
  let html = `<div class="session-head">
      <div class="session-meta"><span>${dayName(d)}</span><span>${clock(s.start)} ${L('to', 'à')} ${clock(s.end)}</span>${s.optional ? `<span class="tag">${t('optional')}</span>` : ''}</div>
      <h1>${esc(title)}</h1>
      <div class="question-label" style="margin-top:1.1rem">${t('problem')}</div>
      <p class="question" style="margin-top:.25rem">${esc(tx(s, 'question'))}</p>
    </div>`;
  if (s.audible) {
    html += `<div class="seg" role="group" aria-label="Plan"><button data-go="${s.id}" aria-pressed="${!variant}">${t('planned')}</button><button data-go="${s.audible.id}" aria-pressed="${!!variant}">${t('audible')} : ${esc(tx(s.audible, 'title'))}</button></div>`.replace(' : ', FR() ? ' : ' : ': ');
  }
  if (isHost()) {
    html += `<div class="seg" role="group" aria-label="View"><button data-view="host" aria-pressed="${showHost}">${t('runSheet')}</button><button data-view="p" aria-pressed="${!showHost}">${t('pPage')}</button></div>`;
    if (showHost) {
      html += `<div class="glance"><dl>
        <div><dt>${t('method')}</dt><dd>${esc(tx(s, 'method'))}</dd></div>
        <div><dt>${t('prep')}</dt><dd>${esc(tx(s, 'prep'))}</dd></div>
        <div><dt>${t('risk')}</dt><dd class="risk">${esc(tx(s, 'risk'))}</dd></div></dl></div>`;
    }
  }
  html += `<div class="prose">${body || `<p class="muted">${t('noPage')}</p>`}</div>`;
  html += `<div class="btn-row" style="margin-top:2rem;justify-content:space-between">
    ${prev ? `<a class="btn secondary" href="#/s/${prev.id}">${I.back.replace('<svg', '<svg width="18" height="18"')} ${esc(tx(prev, 'title'))}</a>` : '<span></span>'}
    ${next ? `<a class="btn secondary" href="#/s/${next.id}">${esc(tx(next, 'title'))} ${I.chev.replace('<svg', '<svg width="18" height="18"')}</a>` : ''}</div>`;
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
      b.innerHTML = `${I.play}${r.dataset.min} min`; b.setAttribute('aria-label', L(`Start ${r.dataset.min} minute timer for ${r.dataset.step}`, `Lancer un minuteur de ${r.dataset.min} minutes pour ${r.dataset.step}`));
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
  $('#tStep').innerHTML = `<b>${esc(s.step)}</b>${T.steps[T.i + 1] ? L('Then: ', 'Ensuite : ') + esc(T.steps[T.i + 1].step) : L('Last step', 'Dernière étape')}`;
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
    if (T.paused) { T.end = Date.now() + T.left * 1000; T.paused = false; $('#tPause').innerHTML = I.pause; $('#tPause').setAttribute('aria-label', L('Pause', 'Pause')); }
    else { T.paused = true; $('#tPause').innerHTML = I.play; $('#tPause').setAttribute('aria-label', L('Resume', 'Reprendre')); }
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
      for (const m of html.matchAll(/data-bt="([^"]+)"/g)) out.push({ key: m[1], day: d, title: FR() ? (sid === s.id ? s.titleFr : s.audible.titleFr) || title : title, sid, start: s.start, text: S.ans[m[1]] || '' });
    }
  }
  return out;
}
function viewJournal() {
  setTop(L('My Breakthroughs', 'Mes percées'), null); setTabs('journal');
  const all = collectBreakthroughs().filter(b => b.text.trim());
  const starred = new Set(S.stars);
  let html = `<h1 style="margin-top:1.5rem">${L('My Breakthroughs', 'Mes percées')}</h1>
    <p class="lede">${L('One sentence from every session. Before bed, star your best three for the day.', 'Une phrase pour chaque session. Avant de dormir, mettez une étoile à vos trois meilleures de la journée.')}</p>`;
  if (!all.length) {
    html += `<p class="empty">${L('Nothing yet. Each session page ends with a Breakthrough line; what you write there gathers here.', 'Rien pour l\'instant. Chaque page de session se termine par une ligne de percée ; ce que vous y écrivez se rassemble ici.')}</p>`;
  } else {
    const top = all.filter(b => starred.has(b.key));
    if (top.length) html += `<h2 class="group-title">${L('Starred', 'Avec étoile')}</h2>` + top.map(btItem).join('');
    for (const d of S.data.days) {
      const items = all.filter(b => b.day.id === d.id); if (!items.length) continue;
      const n = items.filter(b => starred.has(b.key)).length;
      html += `<h2 class="group-title">${dayName(d)} <span class="small muted">· ${L(`${n} of 3 starred`, `${n} sur 3 avec étoile`)}</span></h2>` + items.map(btItem).join('');
    }
    html += `<div class="btn-row" style="margin-top:2rem"><button class="btn" id="shareBt">${I.share} ${L('Share my starred Breakthroughs', 'Partager mes percées avec étoile')}</button></div>`;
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
  return `<div class="bt-item"><div><a class="src" href="#/s/${b.sid}">${dayName(b.day).slice(0, 3)} · ${esc(b.title)}</a><p>${esc(b.text)}</p></div>
    <button class="star" data-k="${b.key}" aria-pressed="${on}" aria-label="${on ? L('Unstar', 'Retirer l\'étoile') : L('Star', 'Mettre une étoile')}">${I.star}</button></div>`;
}
async function shareBreakthroughs() {
  const items = collectBreakthroughs().filter(b => b.text.trim() && S.stars.includes(b.key));
  const list = items.length ? items : collectBreakthroughs().filter(b => b.text.trim());
  const text = L('My Guide Camp Breakthroughs', 'Mes percées de Guide Camp') + '\n\n' + list.map(b => `${dayName(b.day)}, ${b.title} : ${b.text}`).join('\n');
  if (navigator.share) { try { await navigator.share({ title: L('My Breakthroughs', 'Mes percées'), text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast(L('Copied to clipboard', 'Copié dans le presse-papiers')); } catch { toast(L('Sharing is not available on this device', "Le partage n'est pas disponible sur cet appareil")); }
}

/* ---------- handbook (hosts) ---------- */
function viewHandbook() {
  setTop(t('handbook'), null); setTabs('handbook');
  const pages = [...S.data.hostFront, ...S.data.hostBack];
  main().innerHTML = `<h1 style="margin-top:1.5rem">${L('Host handbook', "Guide de l'hôte")}</h1>
    <p class="lede">${L('Every session runs on one pattern. Learn it once and you can run any session with these pages and a phone timer.', 'Chaque session suit un même schéma. Apprenez-le une fois et vous pourrez animer n\'importe quelle session avec ces pages et le minuteur d\'un téléphone.')}</p>
    ${pages.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(tx(p, 'title'))}</b>${I.chev}</a>`).join('')}
    <h2 class="group-title">${L('Each day', 'Chaque jour')}</h2>
    ${S.data.days.map(d => `<a class="linkrow" href="#/day/${d.id}"><div><b>${dayName(d)}</b><br><span>${esc(tx(d, 'title'))}</span></div>${I.chev}</a>`).join('')}
    <a class="linkrow" href="#/case"><div><b>${L('Case Clinic', 'Clinique de cas')}</b><br><span>${L('Handout and sample case', 'Document et exemple de cas')}</span></div>${I.chev}</a>`;
}
/* ---------- pages ---------- */
function viewPage(id) {
  const all = [...S.data.participantFront, ...S.data.participantBack, ...S.data.hostFront, ...S.data.hostBack];
  const p = all.find(x => x.id === id); if (!p) return notFound();
  const host = id.startsWith('h');
  setTop(tx(p, 'title'), host ? '#/handbook' : '#/more'); setTabs(host ? 'handbook' : 'more');
  main().innerHTML = `<div class="session-head"><h1>${esc(tx(p, 'title'))}</h1></div><div class="prose">${tx(p, 'html')}</div>`;
  if (!host) hydrate(main());
}
/* ---------- tools ---------- */
function viewTools(tab = 'cards') {
  setTop(t('tools'), null); setTabs('tools');
  let html = `<div class="seg" role="group" aria-label="${t('tools')}" style="margin-top:1.25rem">
    <button data-t="cards" aria-pressed="${tab === 'cards'}">${L('Tool cards', 'Cartes outils')}</button>
    <button data-t="kit" aria-pressed="${tab === 'kit'}">${L('Tool Kit (47)', 'Boîte à outils (47)')}</button></div>`;
  if (tab === 'cards') {
    html += `<p class="muted">${L('Eleven tools for use at the table, in four languages.', 'Onze outils à utiliser à la table, en quatre langues.')}</p>${langPicker()}
      ${S.lang === 'hi' || S.lang === 'sw' ? `<p class="note">${L('This translation is still being reviewed by a native speaker.', 'Cette traduction est encore en cours de relecture par un locuteur natif.')}</p>` : ''}
      <div class="card-list">${S.data.cards.map(c => `<a class="card-tile" href="#/card/${c.num}"><img src="cards/${S.lang}/${String(c.pages[0]).padStart(2, '0')}.webp" alt="" loading="lazy" width="1076" height="1521"><b lang="${S.lang}">${esc(c.titles[S.lang] || c.titles.en)}</b></a>`).join('')}</div>`;
  } else {
    const k = S.data.toolkit; let part = '';
    html += `<p class="muted">${L('Clean master copies of every tool from Guide Camp, to use with your own leaders, groups and coaching circles.', 'Copies maîtresses de chaque outil de Guide Camp, à utiliser avec vos propres responsables, groupes et cercles de coaching.')}</p>
      ${FR() ? '<p class="note">La boîte à outils est en anglais. Les cartes outils existent en français.</p>' : ''}
      ${k.intro.map((p, i) => `<a class="linkrow" href="#/kitintro/${i}"><b lang="en">${esc(p.title)}</b>${I.chev}</a>`).join('')}
      <a class="linkrow" href="#/culture"><div><b lang="en">${esc(S.data.culture.title)}</b><br><span>${L('Names for the six culture dimensions used on Monday', 'Les noms des six dimensions culturelles utilisées lundi (en anglais)')}</span></div>${I.chev}</a>`;
    for (const tl of k.tools) {
      if (tl.part !== part) { part = tl.part; html += `<h2 class="group-title" lang="en">${esc(part)}</h2>`; }
      html += `<a class="linkrow" href="#/kit/${tl.num}"><div><span class="kit-num">${tl.num}</span><b lang="en">${esc(tl.title)}</b>${tl.unused ? `<br><span>${L('Not used this week, kept for later', 'Pas utilisé cette semaine, gardé pour plus tard')}</span>` : ''}</div>${I.chev}</a>`;
    }
  }
  main().innerHTML = html;
  $$('[data-t]', main()).forEach(b => b.onclick = () => { history.replaceState(null, '', '#/tools/' + b.dataset.t); viewTools(b.dataset.t); });
  wireLang(() => viewTools(tab));
}
function langPicker() {
  return `<div class="lang" role="group" aria-label="${L('Card language', 'Langue des cartes')}">${LANGS.map(([c, n]) => `<button data-lang="${c}" lang="${c}" aria-pressed="${S.lang === c}">${n}</button>`).join('')}</div>`;
}
function wireLang(rerender) { $$('[data-lang]', main()).forEach(b => b.onclick = () => { S.lang = b.dataset.lang; save(KEY.lang, S.lang); rerender(); }); }
function viewCard(num) {
  const c = S.data.cards.find(x => x.num === +num); if (!c) return notFound();
  const name = c.titles[S.lang] || c.titles.en;
  setTop(c.titles[FR() ? 'fr' : 'en'], '#/tools/cards'); setTabs('tools');
  main().innerHTML = `<div class="session-head"><h1 lang="${S.lang}">${esc(name)}</h1></div>${langPicker()}
    <div class="card-pages">${c.pages.map((p, i) => `<a href="cards/${S.lang}/${String(p).padStart(2, '0')}.webp" target="_blank" rel="noopener"><img src="cards/${S.lang}/${String(p).padStart(2, '0')}.webp" width="1076" height="1521" alt="${esc(name)}, ${L('card side', 'face')} ${i + 1}"></a>`).join('')}</div>
    <p class="note">${L('Tap a card to open it full size and zoom in.', 'Touchez une carte pour l\'ouvrir en grand et zoomer.')}</p>
    <a class="linkrow" href="#/kit/${c.num}"><div><b>${L('Tool Kit master copy', 'Copie maîtresse de la boîte à outils')}</b><br><span>${L('Full text and blank worksheet in English', 'Texte complet et fiche vierge, en anglais')}</span></div>${I.chev}</a>`;
  wireLang(() => viewCard(num));
}
function viewKit(num) {
  const tl = S.data.toolkit.tools.find(x => x.num === +num); if (!tl) return notFound();
  setTop(`${L('Tool', 'Outil')} ${tl.num}`, '#/tools/kit'); setTabs('tools');
  const card = S.data.cards.find(c => c.num === tl.num);
  main().innerHTML = `<div class="session-head"><div class="session-meta"><span lang="en">${esc(tl.part)}</span>${tl.unused ? `<span class="tag">${L('Kept for later', 'Gardé pour plus tard')}</span>` : ''}</div><h1 lang="en">${esc(tl.title)}</h1></div>
    ${card ? `<a class="linkrow" href="#/card/${card.num}"><div><b>${L('Tool card', 'Carte outil')}</b><br><span>${L('In English, French, Kiswahili and Hindi', 'En anglais, français, kiswahili et hindi')}</span></div>${I.chev}</a>` : ''}
    <div class="prose" lang="en">${tl.html}</div>`;
}
function viewKitIntro(i) {
  const p = S.data.toolkit.intro[+i]; if (!p) return notFound();
  setTop(p.title, '#/tools/kit'); setTabs('tools');
  main().innerHTML = `<div class="session-head"><h1 lang="en">${esc(p.title)}</h1></div><div class="prose" lang="en">${p.html}</div>`;
}
function viewDoc(doc, back, tab) {
  setTop(doc.title, back); setTabs(tab);
  main().innerHTML = `<div class="session-head"><h1 lang="en">${esc(doc.title)}</h1></div>${FR() ? '<p class="note">Ce document est en anglais.</p>' : ''}<div class="prose" lang="en">${doc.html}</div>`;
}
function viewCase() {
  setTop(L('Case Clinic', 'Clinique de cas'), isHost() ? '#/handbook' : '#/more'); setTabs(isHost() ? 'handbook' : 'more');
  const [h, m] = S.data.caseClinic;
  main().innerHTML = `<h1 style="margin-top:1.5rem">${L('Case Clinic', 'Clinique de cas')}</h1>
    <p class="lede">${L('Peer coaching on one real movement challenge, in groups of three. Write one page before you arrive and bring it on Tuesday.', 'Du coaching entre pairs sur un vrai défi de mouvement, en groupes de trois. Écrivez une page avant votre arrivée et apportez-la mardi.')}</p>
    ${FR() ? '<p class="note">Ces deux documents sont en anglais.</p>' : ''}
    <a class="linkrow" href="#/case/0"><div><b lang="en">${esc(h.title)}</b><br><span>${L('What it is, how to write your case', 'Ce que c\'est, comment écrire votre cas')}</span></div>${I.chev}</a>
    <a class="linkrow" href="#/case/1"><div><b lang="en">${esc(m.title)}</b><br><span>${L("Daniel's strong and weak versions of the same case", 'Les versions solide et faible du même cas, par Daniel')}</span></div>${I.chev}</a>
    <a class="linkrow" href="#/kit/21"><div><b>${L('Tool 21: Case Clinic', 'Outil 21 : Clinique de cas')}</b><br><span>${L('Master copy from the Tool Kit', 'Copie maîtresse de la boîte à outils')}</span></div>${I.chev}</a>`;
}
/* ---------- more ---------- */
function viewMore() {
  setTop(t('more'), null); setTabs('more');
  const filled = Object.keys(S.ans).length;
  const pFront = S.data.participantFront, pBack = S.data.participantBack;
  main().innerHTML = `<h1 style="margin-top:1.5rem">${t('more')}</h1>
    <h2 class="group-title">${L('You', 'Vous')}</h2>
    <a class="linkrow" href="#/role"><div><b>${L('Role and language', 'Rôle et langue')}</b><br><span>${isHost() ? L('Table Host or facilitator', 'Hôte de table ou animateur') : t('participant')} · ${FR() ? 'Français' : 'English'}</span></div>${I.chev}</a>
    ${isHost() ? '' : `<a class="linkrow" href="#/journal"><div><b>${L('My Breakthroughs', 'Mes percées')}</b><br><span>${L('Every Breakthrough line you have written', 'Toutes les lignes de percée que vous avez écrites')}</span></div>${I.chev}</a>`}
    <h2 class="group-title">${L('Read', 'Lire')}</h2>
    ${pFront.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(tx(p, 'title'))}</b>${I.chev}</a>`).join('')}
    <a class="linkrow" href="#/case"><div><b>${L('Case Clinic', 'Clinique de cas')}</b><br><span>${L('Handout and sample case', 'Document et exemple de cas')}</span></div>${I.chev}</a>
    ${pBack.map(p => `<a class="linkrow" href="#/page/${p.id}"><b>${esc(tx(p, 'title'))}</b>${I.chev}</a>`).join('')}
    ${isHost() ? `<a class="linkrow" href="#/handbook"><b>${L('Host handbook', "Guide de l'hôte")}</b>${I.chev}</a>` : ''}
    <h2 class="group-title">${L('Your answers', 'Vos réponses')}</h2>
    <div class="notice">${L('Everything you write stays on this phone. Nothing is sent anywhere, and nobody else can see it.', 'Tout ce que vous écrivez reste sur ce téléphone. Rien n\'est envoyé nulle part, et personne d\'autre ne peut le voir.')} ${filled ? L(`You have written in ${filled} ${filled === 1 ? 'place' : 'places'}.`, `Vous avez écrit à ${filled} ${filled === 1 ? 'endroit' : 'endroits'}.`) : ''} ${L('Your answers stay the same if you switch language.', 'Vos réponses restent les mêmes si vous changez de langue.')}</div>
    <div class="btn-row">
      <button class="btn secondary" id="exportBtn">${I.down} ${L('Save a backup file', 'Enregistrer une sauvegarde')}</button>
      <label class="btn secondary" style="cursor:pointer">${L('Restore from backup', 'Restaurer une sauvegarde')}<input type="file" id="importInp" accept="application/json,.json" class="sr-only"></label>
    </div>
    <p class="note">${L('Clearing your browser data erases your answers. Save a backup before you clear it or change phones.', 'Effacer les données du navigateur efface vos réponses. Enregistrez une sauvegarde avant de les effacer ou de changer de téléphone.')}</p>
    <h2 class="group-title">${L('Use without internet', 'Utiliser sans internet')}</h2>
    <div id="offlineBox"></div>
    <div id="installBox"></div>
    <button class="btn secondary" id="clearBtn" style="margin-top:2rem">${L('Erase my answers on this phone', 'Effacer mes réponses sur ce téléphone')}</button>
    <p class="footer-note">The Ascent · Guide Camp / Movement Leading Academy · Powered by Mercy Alliance<br>${L('GiANT tools are from GiANT Worldwide, used with permission. Learn more at GiANTOS.com.', 'Les outils GiANT viennent de GiANT Worldwide et sont utilisés avec permission. En savoir plus sur GiANTOS.com.')}</p>`;
  $('#exportBtn').onclick = exportAnswers;
  $('#importInp').onchange = importAnswers;
  $('#clearBtn').onclick = () => { if (confirm(L('Erase everything you have written on this phone? This cannot be undone.', 'Effacer tout ce que vous avez écrit sur ce téléphone ? Cette action est définitive.'))) { S.ans = {}; S.stars = []; save(KEY.ans, {}); save(KEY.stars, []); toast(L('Answers erased', 'Réponses effacées')); viewMore(); } };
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
    save(KEY.ans, S.ans); save(KEY.stars, S.stars); toast(L('Answers restored', 'Réponses restaurées')); viewMore();
  }).catch(() => toast(L('That file is not a Guide Camp backup', "Ce fichier n'est pas une sauvegarde de Guide Camp")));
}
async function renderOffline() {
  const box = $('#offlineBox'); if (!box) return;
  if (!('serviceWorker' in navigator) || !('caches' in window)) { box.innerHTML = `<p class="note">${L('This browser cannot save the app for offline use.', 'Ce navigateur ne peut pas enregistrer l\'application pour une utilisation hors ligne.')}</p>`; return; }
  const ready = (await caches.keys().catch(() => [])).some(k => k.startsWith('gc-core'));
  const langs = await Promise.all(LANGS.map(async ([c, n]) => [c, n, await cardsCached(c)]));
  box.innerHTML = `<p>${ready ? L('The guides, schedule and English tool cards work without internet on this phone.', 'Les guides, le programme et les cartes outils en anglais fonctionnent sans internet sur ce téléphone.') : L('The app is getting ready for offline use. Keep this page open for a moment.', 'L\'application se prépare pour une utilisation hors ligne. Gardez cette page ouverte un instant.')}</p>
    <div class="btn-row">${langs.filter(x => !x[2]).map(([c, n]) => `<button class="btn secondary" data-cache="${c}">${I.down} ${L(`Save ${n} cards`, `Enregistrer les cartes en ${n}`)}</button>`).join('')}</div>
    ${langs.filter(x => x[2]).length ? `<p class="note">${L('Saved for offline:', 'Enregistrées hors ligne :')} ${langs.filter(x => x[2]).map(x => x[1]).join(', ')}.</p>` : ''}`;
  $$('[data-cache]', box).forEach(b => b.onclick = async () => {
    b.disabled = true; b.textContent = L('Saving…', 'Enregistrement…');
    try { await cacheCards(b.dataset.cache); toast(L('Saved for offline', 'Enregistré hors ligne')); } catch { toast(L('Could not save. Check your connection and try again.', 'Échec de l\'enregistrement. Vérifiez votre connexion et réessayez.')); }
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
  if (standalone) { box.innerHTML = `<p class="note">${L('Installed on this phone.', 'Installée sur ce téléphone.')}</p>`; return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (deferredInstall) {
    box.innerHTML = `<button class="btn" id="installBtn">${I.down} ${L('Add to home screen', "Ajouter à l'écran d'accueil")}</button>`;
    $('#installBtn').onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; renderInstall(); };
  } else if (ios) {
    box.innerHTML = `<p class="note">${L('To install on iPhone: tap the Share button in Safari, then Add to Home Screen.', "Pour installer sur iPhone : touchez le bouton Partager dans Safari, puis Sur l'écran d'accueil.")}</p>`;
  } else {
    box.innerHTML = `<p class="note">${L('To install: open your browser menu and choose Add to Home screen or Install app.', "Pour installer : ouvrez le menu du navigateur et choisissez Ajouter à l'écran d'accueil ou Installer l'application.")}</p>`;
  }
}
function notFound() { setTop(L('Not found', 'Introuvable'), '#/today'); main().innerHTML = `<p class="empty">${L('This page does not exist. Go back to Today.', "Cette page n'existe pas. Revenez à Aujourd'hui.")}</p>`; }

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
  document.documentElement.lang = S.ui;
  wireTimerBar();
  try {
    const res = await fetch('content.json');
    if (!res.ok) throw new Error(res.status);
    S.data = await res.json();
  } catch {
    main().innerHTML = `<p class="empty">${L('The guide could not load. Connect to the internet once to download it, then it works offline.', 'Le guide n\'a pas pu se charger. Connectez-vous une fois à internet pour le télécharger, ensuite il fonctionne hors ligne.')}</p>`;
    return;
  }
  render();
  // Refresh "now" highlights every minute on time-based views.
  setInterval(() => { const r = (location.hash.split('/')[1] || 'today'); if ((r === 'today' || r === 'week') && !document.activeElement.matches('textarea,input')) render(); }, 60000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast(L('An updated guide is ready. Reopen the app to use it.', "Une nouvelle version du guide est prête. Rouvrez l'application pour l'utiliser.")); }); });
    }).catch(() => {});
  }
}
boot();
