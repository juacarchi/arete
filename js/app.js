import { QUOTES, CHALLENGES, QUESTIONS, PRACTICES, VIRTUES, CATEGORIES, BOOKS, INTENTIONS, XP, DAILY_GOAL, ACHIEVEMENTS, BADGE_GROUPS, LEVELS, NOTE_PROMPTS } from './data.js';
import { icon, VIRTUE_ICON, CAT_ICON } from './icons.js';
import { JOURNAL, FOLLOWUPS, EMOTIONS, allPrompts } from './journal.js';
import { GUIDES, TYPES } from './guides.js';
import { CULTURE, CULT_CATS, readingMinutes } from './culture.js';
import { TOOLS, FEELINGS } from './tools.js';
import * as AI from './ai.js';
import { GUIDED, speak, stopSpeaking } from './meditations.js';
import * as Oral from './oral.js';
import * as P from './progress.js';
import * as Cloud from './cloud.js';
import { AREAS, AREA_IDS, ASSESSMENT, LIKERT, VALUES, KNOW, CHECKIN, CHECKIN_SCALE, AREA_INTENTIONS, DOMAINS, TRENDS } from './eudaimonia.js';
import * as S from './store.js';
import { sfx, haptic, toast, confetti } from './fx.js';

const { state, save, day, todayKey, byId, filled, fromKey, keyOf } = S;
const APP_VERSION = '26';

/* ───────────── Utilidades ───────────── */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtLong = k => fromKey(k).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = ts => new Date(ts).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
function setPath(obj, path, val) {
  const parts = path.split('.'); let o = obj;
  for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
  o[parts.at(-1)] = val;
}
const getPath = (obj, path) => path.split('.').reduce((o, p) => o?.[p], obj);

const NODE_COLOR = { morning: 'orange', estoico: 'violet', mindful: 'green', psico: 'blue', reflection: 'rose', evening: 'indigo', culture: 'teal', review: 'teal' };
const NODE_ICON = { morning: 'sun', reflection: 'bulb', evening: 'moon', culture: 'book', review: 'refresh' };
const ARTICLE = { sabiduria: 'la', coraje: 'el', justicia: 'la', templanza: 'la' };
const MOODS = [{ e: '😞', l: 'Muy mal' }, { e: '😕', l: 'Regular' }, { e: '😐', l: 'Normal' }, { e: '🙂', l: 'Bien' }, { e: '😄', l: 'Genial' }];
const SHORT = { serenidad: 'Serenidad', disciplina: 'Disciplina', coraje: 'Coraje', juicio: 'Perspectiva', conexion: 'Conexión', proposito: 'Propósito', presencia: 'Presencia', autocompasion: 'Autocompasión' };
const FEELS = [{ id: 'facil', e: '😌', l: 'Fácil' }, { id: 'costo', e: '💪', l: 'Me costó' }, { id: 'dificil', e: '🔥', l: 'Muy difícil' }];

// Iconos de la barra inferior
$$('.tab-ic').forEach(el => { el.outerHTML = icon(el.dataset.ic); });
$('.modal-close').innerHTML = icon('close');

/* ───────────── Navegación ───────────── */
let tab = 'hoy';
const view = $('#view');
const views = { hoy: renderHoy, aprender: renderAprender, pensar: renderPensar, herramientas: renderHerramientas, perfil: renderPerfil };

function go(t) {
  tab = t;
  $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  render(); window.scrollTo({ top: 0 });
}
function render() { renderHud(); views[tab](); refreshDayMap(); }

function renderHud() {
  const st = S.streaks();
  $('#hud').innerHTML = `
    <button class="hud-item mentor-hud" data-action="mentor-open" aria-label="Tu mentor">${icon('spark')}</button>
    <button class="hud-item streak ${st.todayOk ? 'on' : ''}" data-go="perfil" aria-label="Racha: ${st.cur} ${st.cur === 1 ? 'día seguido' : 'días seguidos'}">${icon('flame')}<b>${st.cur}</b></button>`;
}

/* ═════════════ HOY ═════════════ */
function greeting() {
  const h = new Date().getHours();
  const g = h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
  return state.name ? `${g}, ${esc(state.name)}` : g;
}

function renderHoy() {
  const d = day(); const lv = S.levelInfo(); const k = todayKey();
  const routines = S.routinesFor(k).sort((x, y) => MOMENT_ORDER[x.moment || 'morning'] - MOMENT_ORDER[y.moment || 'morning']);
  const rDone = id => !!d.routinesDone?.[id];
  const acc = S.acceptedIdx(d); const perfect = S.isPerfect(d);
  const dayNum = Object.keys(state.days).filter(x => x < k && S.isActive(state.days[x])).length + 1;
  const A = AREAS[d.focus]; const h = new Date().getHours();
  const retosDone = acc.filter(i => d.challenges[i].done).length;
  // Qué toca ahora: la tarjeta protagonista cambia con el momento del día
  const phase = d.eveningDone ? 'done' : (h >= 19 || h < 4) && (d.morningDone || h >= 21 || h < 4) ? 'night' : d.morningDone ? 'day' : 'morning';
  const step = (on, ic, label) => `<span class="hs-step ${on ? 'on' : ''}">${icon(on ? 'check' : ic)}<small>${label}</small></span>`;
  const its = dayItems(d);
  const stepper = `<div class="hero-open"><span class="ho-dots" aria-hidden="true">${its.map(it => `<i class="${it.done ? 'on' : ''}"></i>`).join('')}</span><span class="ho-btn">${icon('map')} Ver el mapa de mi día ${icon('chev')}</span></div>`;
  const hero = {
    morning: `
      <div class="hero-day t-morning" data-action="day-path" role="button" tabindex="0" aria-label="Ver tu día">
        <div class="hd-top"><small>Día ${dayNum} · Hoy entrenas ${A.name.toLowerCase()}</small><span class="hd-ic">${icon('sun')}</span></div>
        <h2>Empieza tu día con calma</h2>
        <p>Un pensamiento para reflexionar, tu enfoque y el reto que vivirás hoy.</p>
        <button class="hd-cta" data-action="mission" data-id="morning">Empezar mi ritual · 3 min ${icon('chev')}</button>
        ${stepper}
      </div>`,
    day: `
      <div class="hero-day t-day c-${A.color}" data-action="day-path" role="button" tabindex="0" aria-label="Ver tu día">
        <div class="hd-top"><small>Día ${dayNum} · ${A.name}</small><span class="hd-ic">${icon(A.icon)}</span></div>
        <h2>${filled(d.intention) ? `«${esc(d.intention)}»` : 'Vive tu día con intención'}</h2>
        <p>${acc.length > retosDone ? `Tienes ${acc.length - retosDone === 1 ? 'un reto' : `${acc.length - retosDone} retos`} por vivir. Esta noche los repasarás en tu examen.` : 'Retos al día. Esta noche, tu examen.'}</p>
        ${stepper}
        <button class="hd-link" data-action="mission" data-id="evening">¿Ya acabas el día? Haz ahora tu examen</button>
      </div>`,
    night: `
      <div class="hero-day t-night" data-action="day-path" role="button" tabindex="0" aria-label="Ver tu día">
        <div class="hd-top"><small>Día ${dayNum} · Antes de dormir</small><span class="hd-ic">${icon('moon')}</span></div>
        <h2>Examen de la noche</h2>
        <p>${acc.some(i => !d.challenges[i].done) ? 'Repasa tu día y cuéntame cómo te han ido tus retos.' : 'Repasa tu día como haría Séneca: con honestidad y sin castigarte.'}</p>
        <button class="hd-cta" data-action="mission" data-id="evening">Empezar el examen · 3 min ${icon('chev')}</button>
        ${!d.morningDone ? `<button class="hd-link" data-action="mission" data-id="morning">O haz ahora tu ritual de mañana</button>` : ''}
        ${stepper}
      </div>`,
    done: `
      <div class="hero-day t-done ${perfect ? 'perfect' : ''}" data-action="day-path" role="button" tabindex="0" aria-label="Ver tu día">
        <div class="hd-top"><small>Día ${dayNum} · Cerrado</small><span class="hd-ic">${icon('trophy')}</span></div>
        <h2>${perfect ? '¡Día perfecto!' : 'Día cerrado'}</h2>
        <p>${perfect ? `Ritual, reto y examen. +${XP.perfect} XP de premio. Descansa con la conciencia tranquila.` : 'Has cerrado el día. Mañana, un paso más.'}</p>
        ${stepper}
      </div>`,
  }[phase];

  view.innerHTML = `
    <section class="hoy-head">
      <h1>${greeting()}</h1>
      <button class="lvl-wide" data-go="perfil" aria-label="Nivel ${lv.lvl}, ${esc(lv.title)}">
        <span class="lw-n">${lv.lvl}</span>
        <span class="lw-main">
          <span class="lw-row"><b>${esc(lv.title)}</b><small>Faltan ${lv.need - lv.into} XP para ${lv.lvl < LEVELS.length ? esc(LEVELS[lv.lvl]) : `el nivel ${lv.lvl + 1}`}</small></span>
          <i class="lw-bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></i>
        </span>
      </button>
    </section>

    ${movedHTML()}
    ${isIOS && !isStandalone && !state.hideInstall ? `
      <div class="install-card">
        <button class="icon-btn x" data-action="hide-install" aria-label="Ocultar">${icon('close')}</button>
        <b>Instala Areté en tu iPhone</b>
        <p>Toca <span class="ios-share">${icon('share')}</span> <b>Compartir</b> y después <b>«Añadir a pantalla de inicio»</b>. Funcionará como una app, a pantalla completa, y tus datos estarán más protegidos.</p>
      </div>` : ''}

    ${hero}

    <section class="retos">
      <div class="sec-row"><h2>Tus retos de hoy</h2>${acc.length ? `<span class="count">${retosDone}/${acc.length}</span>` : ''}</div>
      ${acc.map(i => { const c = d.challenges[i]; const ch = byId(CHALLENGES, c.id); if (!ch) return ''; const g = guideOf(c.id); return `
        <button class="reto-big c-${NODE_COLOR[ch.cat]} ${c.done ? 'done' : ''}" data-action="reto-info" data-i="${i}">
          <span class="rb-ic">${icon(c.done ? 'check' : CAT_ICON[ch.cat])}</span>
          <span class="rb-txt"><small>${c.done ? 'Cumplido' : `${TYPES[g.type].label} · +${XP.challenge} XP`}</small><b>${esc(ch.title)}</b><em>${esc(c.done ? (FEELS.find(f => f.id === c.feel)?.l || 'Hecho') : (g.when || TYPES[g.type].hint))}</em></span>
          ${icon('chev', 'chev')}
        </button>`; }).join('')}
      ${!d.morningDone ? `
        <button class="reto-big locked" data-action="mission" data-id="morning">
          <span class="rb-ic">${icon('lock')}</span>
          <span class="rb-txt"><small>Se desvela en tu ritual</small><b>Tu reto de hoy te espera</b><em>Lo eliges al terminar el ritual de mañana.</em></span>
        </button>` : ''}
      ${d.morningDone && !d.eveningDone ? `<button class="reto-add" data-action="reto-more">${icon('plus')} Aceptar otro reto</button>` : ''}
    </section>

    <section class="moment">
      <div class="sec-row"><h3>Tus rutinas</h3>${routines.length ? `<span class="count">${routines.filter(r => rDone(r.id)).length}/${routines.length}</span>` : ''}</div>
      ${routines.length ? `<div class="tasks">${routines.map(r => taskHTML({
        done: rDone(r.id), ic: 'check', color: 'teal', title: r.name, sub: `${S.MOMENTS[r.moment || 'morning']} · ${daysLabel(r.days)}`, xp: XP.routine,
        check: `data-action="routine-toggle" data-id="${r.id}"`, open: `data-action="routine-edit" data-id="${r.id}"`, label: `Marcar ${r.name}` })).join('')}
        <button class="task-add" data-action="routine-new">${icon('plus')} Añadir una rutina</button></div>`
      : `<button class="add-routine" data-action="routine-new">${icon('plus')} Añade tus rutinas diarias <small>ejercicio, autocuidado…</small></button>`}
    </section>

    ${!state.profile.assessed ? `
      <button class="cta-card c-brand" data-action="assess">${icon('compass')}<div><b>Conócete para que pueda guiarte</b><small>Test de 2 minutos. Personaliza tu camino.</small></div>${icon('chev', 'chev')}</button>`
    : S.needsReview() ? `
      <button class="cta-card c-violet" data-action="assess">${icon('map')}<div><b>Revisión mensual</b><small>Repite el test y mira cuánto has crecido.</small></div>${icon('chev', 'chev')}</button>` : ''}

    <h3 class="sec">Extras <span class="muted small">si te apetece</span></h3>
    <div class="extras">${S.extras(d).map(e => `
      <button class="extra c-${NODE_COLOR[e.kind]} ${e.done ? 'done' : ''}" data-action="mission" data-id="${e.id}">
        <span class="opt-ic">${icon(e.done ? 'check' : NODE_ICON[e.kind])}</span><b>${esc(e.title)}</b><small>${e.done ? 'Hecho' : `+${e.xp} XP`}</small>
      </button>`).join('')}</div>
    <button class="sos-link" data-go="herramientas">${icon('heart')}<span>¿Un momento difícil? <b>Abre tus herramientas</b></span>${icon('chev', 'chev')}</button>`;
}
const MOMENT_ORDER = { morning: 0, day: 1, night: 2 };

// Los pasos del día en orden: ritual, rutinas, retos y examen (las rutinas, en el orden que elijas)
function dayItems(d) {
  const rs = S.routinesFor(todayKey()); const acc = S.acceptedIdx(d);
  const byM = m => rs.filter(r => (r.moment || 'morning') === m).map(r => ({ kind: 'routine', id: r.id, title: r.name, sub: `Rutina · ${S.MOMENTS[r.moment || 'morning'].toLowerCase()}`, ic: 'refresh', color: 'teal', done: !!d.routinesDone?.[r.id], xp: XP.routine }));
  const retos = acc.map(i => { const c = d.challenges[i]; const ch = byId(CHALLENGES, c.id); if (!ch) return null; const g = guideOf(c.id);
    return { kind: 'reto', i, title: ch.title, sub: `Reto · ${TYPES[g.type].label.toLowerCase()}`, ic: CAT_ICON[ch.cat], color: NODE_COLOR[ch.cat], done: c.done, xp: XP.challenge }; }).filter(Boolean);
  if (!d.morningDone) retos.push({ kind: 'locked', title: 'Tu reto de hoy', sub: 'Se desvela en el ritual', ic: 'lock', color: 'locked', done: false });
  return [
    { kind: 'morning', title: 'Ritual de mañana', sub: 'Pensamiento y enfoque', ic: 'sun', color: 'orange', done: !!d.morningDone, xp: XP.morning },
    ...byM('morning'), ...retos, ...byM('day'), ...byM('night'),
    { kind: 'evening', title: 'Examen de la noche', sub: 'Repasa tu día', ic: 'moon', color: 'indigo', done: !!d.eveningDone, xp: XP.evening },
  ];
}

/* ── Mapa del día: niveles del amanecer a la cima ── */
const MAP_W = 390, MAP_GAP = 140, MAP_TOP = 320, MAP_BOT = 150;
function dayMapHTML() {
  const d = day(); const items = dayItems(d); const n = items.length; const perfect = S.isPerfect(d);
  const H = MAP_TOP + (n - 1) * MAP_GAP + MAP_BOT;
  const pos = items.map((_, i) => ({ x: Math.round(MAP_W / 2 + (i % 2 ? 1 : -1) * (70 + (i % 3) * 12)), y: H - MAP_BOT - i * MAP_GAP }));
  const peak = { x: MAP_W / 2, y: 112 };
  const pts = [...pos, peak];
  const next = items.findIndex(it => !it.done && it.kind !== 'locked');
  const doneCount = items.filter(it => it.done).length;
  const seg = (p, q) => `M${p.x} ${p.y} C${p.x} ${p.y - MAP_GAP * .55} ${q.x} ${q.y + MAP_GAP * .55} ${q.x} ${q.y}`;
  const roads = pts.slice(1).map((q, i) => { const lit = items[i].done && (i + 1 < n ? items[i + 1].done : perfect);
    return `<path d="${seg(pts[i], q)}" class="road"/><path d="${seg(pts[i], q)}" class="road-line ${lit ? 'lit' : ''}"/>`; }).join('');
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const stars = Array.from({ length: 26 }, () => `<circle cx="${Math.round(rnd() * MAP_W)}" cy="${Math.round(rnd() * Math.min(H * .35, 520))}" r="${(rnd() * 1.6 + .6).toFixed(1)}" class="star"/>`).join('');
  const clouds = [0.45, 0.62, 0.78].map((f, i) => { const cx = i % 2 ? 300 : 80, cy = Math.round(H * f); return `<g class="cloud" transform="translate(${cx} ${cy})"><ellipse rx="44" ry="15"/><ellipse cx="-22" cy="-8" rx="22" ry="15"/><ellipse cx="16" cy="-12" rx="26" ry="18"/></g>`; }).join('');
  const label = (it, p, i) => `
    <button class="map-node c-${it.color} ${it.done ? 'done' : ''} ${i === next ? 'next' : ''} ${it.kind === 'locked' ? 'locked' : ''}" style="left:${(p.x / MAP_W * 100).toFixed(2)}%;top:${(p.y / H * 100).toFixed(2)}%" data-action="map-node" data-n="${i}" ${it.kind === 'routine' ? `data-lp="${it.id}"` : ''} aria-label="${esc(it.title)}">
      ${i === next ? '<span class="mn-flag">Ahora</span>' : ''}
      <span class="mn-ic">${icon(it.done ? 'check' : it.ic)}</span>
      <span class="mn-num">${i + 1}</span>
    </button>
    <span class="map-label ${it.done ? 'done' : ''} ${p.x < MAP_W / 2 ? 'r' : 'l'}" style="${p.x < MAP_W / 2 ? `left:calc(${(p.x / MAP_W * 100).toFixed(2)}% + 50px)` : `right:calc(${(100 - p.x / MAP_W * 100).toFixed(2)}% + 50px)`};top:${(p.y / H * 100).toFixed(2)}%"><b>${esc(it.title)}</b><small>${it.done ? '¡Hecho!' : `${esc(it.sub)} · +${it.xp}`}</small></span>`;
  return `
    <header class="dm-head">
      <button class="icon-btn" data-action="map-close" aria-label="Cerrar">${icon('close')}</button>
      <div><b>Tu día</b><small>${fmtLong(todayKey())}</small></div>
      <span class="dm-count">${doneCount}/${n}</span>
    </header>
    <div class="dm-map" style="aspect-ratio:${MAP_W}/${H}">
      <svg viewBox="0 0 ${MAP_W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="sky" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stop-color="#ffe2b8"/><stop offset=".3" stop-color="#cfe9ff"/><stop offset=".65" stop-color="#a9b8f5"/><stop offset="1" stop-color="#2d2a6e"/>
        </linearGradient></defs>
        <rect width="${MAP_W}" height="${H}" fill="url(#sky)"/>
        ${stars}
        <circle cx="318" cy="70" r="20" class="moon"/><circle cx="328" cy="62" r="17" fill="#3a3680"/>
        <circle cx="64" cy="${H - 70}" r="34" class="sun"/>
        ${clouds}
        <path d="M0 ${H - 60} Q 90 ${H - 120} 190 ${H - 70} T 390 ${H - 90} V ${H} H 0 Z" class="hill1"/>
        <path d="M0 ${H - 25} Q 120 ${H - 70} 240 ${H - 30} T 390 ${H - 40} V ${H} H 0 Z" class="hill2"/>
        ${roads}
        <g class="temple ${perfect ? 'lit' : ''}" transform="translate(${peak.x} ${peak.y})">
          <path d="M-58 -26 L0 -58 L58 -26 Z"/><rect x="-60" y="-26" width="120" height="8"/>
          ${[-44, -22, 0, 22, 44].map(x => `<rect x="${x - 5}" y="-16" width="10" height="38"/>`).join('')}
          <rect x="-66" y="22" width="132" height="8"/><rect x="-74" y="30" width="148" height="8"/>
        </g>
      </svg>
      ${items.map((it, i) => label(it, pos[i], i)).join('')}
      <button class="map-peak ${perfect ? 'on' : ''}" style="left:50%;top:${((peak.y + 62) / H * 100).toFixed(2)}%" data-action="map-node" data-n="peak"><b>${perfect ? '¡Día perfecto!' : 'La cima: día perfecto'}</b><small>+${XP.perfect} XP</small></button>
      <span class="map-start" style="top:${((H - 40) / H * 100).toFixed(2)}%">Amanecer</span>
    </div>
    <footer class="dm-foot">
      <button class="btn" data-action="routine-new">${icon('plus')} Rutina</button>
      ${d.morningDone && !d.eveningDone ? `<button class="btn" data-action="reto-more">${icon('plus')} Otro reto</button>` : ''}
    </footer>`;
}
function openDayMap() {
  let el = $('#daymap');
  if (!el) { el = document.createElement('div'); el.id = 'daymap'; el.className = 'daymap'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.innerHTML = dayMapHTML(); document.body.classList.add('noscroll');
  const nx = el.querySelector('.map-node.next') || el.querySelector('.map-node');
  requestAnimationFrame(() => { if (nx) el.scrollTop = nx.offsetTop + el.querySelector('.dm-map').offsetTop - el.clientHeight * .55; });
}
function refreshDayMap() { const el = $('#daymap'); if (!el) return; const y = el.scrollTop; el.innerHTML = dayMapHTML(); el.scrollTop = y; }
function closeDayMap() { $('#daymap')?.remove(); if ($('#flow').hidden) document.body.classList.remove('noscroll'); }
// Ficha de un nivel: qué es y cómo empezarlo
function openMapNode(n) {
  const d = day();
  if (n === 'peak') return openModal(`<div class="lvl-sheet c-gold"><span class="ls-ic">${icon('trophy')}</span><h2>Día perfecto</h2><p class="muted">Haz tu ritual de mañana, cumple al menos un reto y cierra con el examen de la noche. Premio: +${XP.perfect} XP.</p><div class="sheet-actions"><button class="btn3d" data-action="close-modal">Entendido</button></div></div>`);
  const it = dayItems(d)[+n]; if (!it) return;
  if (it.kind === 'reto') return openReto(it.i);
  const head = `<span class="ls-ic">${icon(it.done ? 'check' : it.ic)}</span><small class="ls-num">Nivel ${+n + 1}</small><h2>${esc(it.title)}</h2>`;
  if (it.kind === 'routine') { const r = (state.routines || []).find(x => x.id === it.id);
    return openModal(`<div class="lvl-sheet c-teal">${head}<p class="muted">Rutina · ${S.MOMENTS[r?.moment || 'morning']} · ${daysLabel(r?.days)} · +${XP.routine} XP</p>
      <div class="sheet-actions"><button class="btn3d" data-action="routine-toggle" data-id="${it.id}" data-close="1">${it.done ? 'Desmarcar' : `${icon('check')} Marcar como hecha`}</button><button class="btn" data-action="routine-edit" data-id="${it.id}">Editar rutina</button></div>
      <p class="muted small center" style="margin-top:10px">Mantén pulsada una rutina en el mapa para cambiar su orden.</p></div>`); }
  if (it.kind === 'locked') return openModal(`<div class="lvl-sheet c-locked">${head}<p class="muted">Tu reto se desvela al terminar el ritual de mañana. Allí lo eliges y lo aceptas.</p><div class="sheet-actions"><button class="btn3d" data-action="path-go" data-id="morning">Empezar mi ritual</button></div></div>`);
  const desc = it.kind === 'morning' ? 'Un pensamiento para reflexionar, tu enfoque de hoy y el reto que vivirás. Unos 3 minutos.' : 'Repasa cómo te han ido tus retos, lo que hiciste bien, lo que mejorarías y por qué das gracias. Unos 3 minutos.';
  openModal(`<div class="lvl-sheet c-${it.color}">${head}<p class="muted">${desc}</p><div class="sheet-actions"><button class="btn3d" data-action="path-go" data-id="${it.kind}">${it.done ? 'Repasar' : `Empezar · +${it.xp} XP`}</button></div></div>`);
}
/* ── Ordenar rutinas arrastrando ── */
function openReorder() {
  const rs = state.routines || []; if (rs.length < 2) { toast('Añade al menos dos rutinas para ordenarlas'); return; }
  openModal(`<h2>Ordena tus rutinas</h2><p class="muted">Arrastra para cambiar el orden en que aparecen en tu día.</p>
    <div class="reorder" id="reorder">${rs.map(r => `<div class="ro-item" data-id="${r.id}"><span class="ro-handle">${icon('menu')}</span><span><b>${esc(r.name)}</b><small>${S.MOMENTS[r.moment || 'morning']}</small></span></div>`).join('')}</div>
    <div class="sheet-actions"><button class="btn3d" data-action="ro-save">${icon('check')} Guardar orden</button></div>`);
  const list = $('#reorder');
  list.addEventListener('pointerdown', e => {
    const item = e.target.closest('.ro-item'); if (!item) return;
    e.preventDefault(); item.classList.add('dragging'); try { item.setPointerCapture(e.pointerId); } catch (_) {} haptic(10);
    const move = ev => {
      for (const sib of [...list.children]) {
        if (sib === item) continue; const r = sib.getBoundingClientRect(), ir = item.getBoundingClientRect(); const mid = r.top + r.height / 2;
        if (ev.clientY < mid && ir.top > r.top) { list.insertBefore(item, sib); break; }
        if (ev.clientY > mid && ir.top < r.top) { list.insertBefore(item, sib.nextSibling); break; }
      }
    };
    const up = () => { item.classList.remove('dragging'); item.removeEventListener('pointermove', move); item.removeEventListener('pointerup', up); item.removeEventListener('pointercancel', up); };
    item.addEventListener('pointermove', move); item.addEventListener('pointerup', up); item.addEventListener('pointercancel', up);
  });
}
// Mantener pulsado (medio segundo) una rutina del mapa abre la ordenación
let lpTimer = null, lpFired = false, lpStart = null;
document.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-lp]'); if (!t) return;
  lpStart = [e.clientX, e.clientY]; clearTimeout(lpTimer);
  lpTimer = setTimeout(() => { lpFired = true; haptic([20, 40, 20]); openReorder(); }, 500);
});
document.addEventListener('pointermove', e => { if (lpStart && Math.hypot(e.clientX - lpStart[0], e.clientY - lpStart[1]) > 10) { clearTimeout(lpTimer); lpStart = null; } });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { clearTimeout(lpTimer); lpStart = null; }));

// Una fila del día: el círculo marca o abre, el texto abre
function taskHTML({ done, ic, color, title, sub, xp, check, open, next = false, label = title }) {
  return `
    <div class="task c-${color} ${done ? 'done' : ''} ${next ? 'next' : ''}">
      <button class="tk-check" ${check} aria-label="${esc(label)}">${icon(done ? 'check' : ic)}</button>
      <button class="tk-body" ${open}><b>${esc(title)}</b><small>${esc(sub)}</small></button>
      <span class="tk-xp">${done ? '✓' : `+${xp}`}</span>
    </div>`;
}
const WD = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
function daysLabel(days = []) {
  const s = [...days].sort().join('');
  if (days.length === 7) return 'Todos los días';
  if (s === '12345') return 'De lunes a viernes';
  if (s === '06') return 'Fines de semana';
  return [1, 2, 3, 4, 5, 6, 0].filter(w => days.includes(w)).map(w => WD[w]).join(' · ');
}

/* ── Rutinas propias ── */
let routineDraft = null;
function openRoutine(id) {
  const r = (state.routines || []).find(x => x.id === id) || { name: '', moment: 'morning', days: [0, 1, 2, 3, 4, 5, 6] };
  routineDraft = { ...r, days: [...r.days] };
  openModal(routineHTML());
  if (!id) setTimeout(() => $('#rt-name')?.focus(), 80);
}
function routineHTML() {
  const r = routineDraft;
  return `
    <h2>${r.id ? 'Tu rutina' : 'Nueva rutina diaria'}</h2>
    <p class="muted">Algo que ya haces o quieres hacer cada día. Aparecerá en tu día y suma +${XP.routine} XP al marcarla.</p>
    <label class="field-label" for="rt-name">Nombre</label>
    <input type="text" id="rt-name" maxlength="60" value="${esc(r.name)}" placeholder="Ejercicio, autocuidado, leer 20 minutos…">
    <label class="field-label">¿En qué momento?</label>
    <div class="seg3">${Object.entries(S.MOMENTS).map(([k, l]) => `<button class="${r.moment === k ? 'on' : ''}" data-action="rt-moment" data-v="${k}">${l}</button>`).join('')}</div>
    <label class="field-label">¿Qué días?</label>
    <div class="days7">${[1, 2, 3, 4, 5, 6, 0].map(w => `<button class="${r.days.includes(w) ? 'on' : ''}" data-action="rt-day" data-v="${w}" aria-label="${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][w]}">${WD[w]}</button>`).join('')}</div>
    <div class="sheet-actions">
      <button class="btn3d" data-action="rt-save">${icon('check')} Guardar</button>
      ${r.id ? `<button class="btn danger" data-action="rt-delete">${icon('trash')} Borrar rutina</button>` : ''}
    </div>`;
}

/* ── Retos: ver, aceptar más y proponer otro ── */
function openReto(i) {
  const d = day(); const c = d.challenges[i]; if (!c) return;
  const ch = byId(CHALLENGES, c.id); const g = guideOf(c.id);
  const accepted = S.acceptedIdx(d).includes(i);
  openModal(`
    <div class="eyebrow">${accepted ? 'Tu reto de hoy' : 'Reto propuesto'}</div>
    ${retoGuideHTML(ch)}
    ${g.practice ? `<button class="btn full practice-btn" data-action="open-practice" data-id="${g.practice}">${icon('timer')} Hacerlo con la práctica guiada</button>` : ''}
    ${accepted
      ? `<p class="muted small" style="margin-top:12px">${c.done ? '¡Cumplido! Lo registraste en el examen de la noche.' : 'No hace falta marcar nada ahora: esta noche, en el examen, te preguntaré cómo te ha ido.'}</p>
         <div class="sheet-actions"><button class="btn3d" data-action="close-modal">Entendido</button></div>`
      : `<div class="sheet-actions"><button class="btn3d" data-action="reto-accept" data-i="${i}">${icon('check')} Acepto este reto · +${XP.challenge} XP</button><button class="btn" data-action="reto-more">Ver otros</button></div>`}`);
}
function openMoreRetos() {
  const d = day(); const acc = S.acceptedIdx(d);
  const offers = d.challenges.map((c, i) => [c, i]).filter(([, i]) => !acc.includes(i));
  openModal(`
    <h2>Aceptar otro reto</h2>
    <p class="muted">Solo si te apetece. Cada reto suma +${XP.challenge} XP y lo repasas en el examen de la noche.</p>
    <div class="offers">${offers.map(([c, i]) => { const ch = byId(CHALLENGES, c.id); if (!ch) return ''; const g = guideOf(c.id); return `
      <button class="offer c-${NODE_COLOR[ch.cat]}" data-action="reto-info" data-i="${i}">
        <span class="rc-ic">${icon(CAT_ICON[ch.cat])}</span>
        <span class="rc-txt"><b>${esc(ch.title)}</b><em>${esc(g.when || TYPES[g.type].hint)}</em></span>${icon('chev', 'chev')}
      </button>`; }).join('')}</div>
    <button class="btn full" data-action="reto-another" style="margin-top:12px">${icon('refresh')} Proponme otro distinto</button>`);
}

/* ═════════════ Mentor IA: piezas de interfaz ═════════════ */
const NIVEL = { excelente: ['Excelente', 'green'], bien: ['Bien', 'blue'], mejorable: ['Mejorable', 'orange'], incompleto: ['Incompleto', 'rose'] };
const spin = () => '<span class="spinner"></span>';

function feedbackHTML(fb) {
  if (!fb) return '';
  const [label, color] = NIVEL[fb.nivel] || ['Revisado', 'brand'];
  const list = (title, items, cls) => items?.length ? `<div class="fb-list ${cls}"><b>${title}</b><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  return `
    <div class="fb-card">
      <div class="fb-head"><span class="fb-badge c-${color}">${label}</span><small>${icon('spark')} Tu mentor</small></div>
      ${list('Has captado', fb.aciertos, 'ok')}
      ${list('Te faltó', fb.falta, 'miss')}
      ${list('Ojo, esto no es así', fb.errores, 'err')}
      ${fb.consejo ? `<p class="fb-tip">${icon('bulb')} ${esc(fb.consejo)}</p>` : ''}
      ${fb.oral ? `<div class="fb-oral"><b>${icon('wave')} Tu expresión oral</b>
        <p><span>Estructura</span>${esc(fb.oral.estructura)}</p>
        <p><span>Claridad</span>${esc(fb.oral.claridad)}</p>
        <p><span>Muletillas</span>${esc(fb.oral.muletillas)}</p>
        <p class="fb-tip">${icon('target')} ${esc(fb.oral.consejo_oral)}</p></div>` : ''}
      ${fb.version_mejorada ? `<details class="fb-better"><summary>Ver una versión más completa</summary><p>${esc(fb.version_mejorada)}</p></details>` : ''}
    </div>`;
}
function basicHTML(res) {
  const n = res.filter(r => r.ok).length;
  return `
    <div class="fb-card basic">
      <div class="fb-head"><span class="fb-badge c-${n === res.length ? 'green' : n ? 'orange' : 'rose'}">${n} de ${res.length} ideas clave</span><small>Comprobación básica</small></div>
      <ul class="fb-keys">${res.map(r => `<li class="${r.ok ? 'ok' : ''}">${r.ok ? '✓' : '○'} ${esc(r.key)}</li>`).join('')}</ul>
      <p class="muted small">Busca palabras clave en tu resumen; no entiende el sentido. Activa el mentor IA en Perfil para una revisión de verdad.</p>
    </div>`;
}

const REC_ICON = { reto: 'target', pildora: 'book', herramienta: 'shield', practica: 'lotus', tema_diario: 'pen' };
function recTitle(r) {
  if (r.tipo === 'reto') return byId(CHALLENGES, r.id)?.title;
  if (r.tipo === 'pildora') return CULTURE.find(p => p.id === r.id)?.title;
  if (r.tipo === 'herramienta') return TOOLS.find(t => t.id === r.id)?.title;
  if (r.tipo === 'practica') return byId(PRACTICES, r.id)?.title;
  if (r.tipo === 'tema_diario') return `Escribir sobre: ${JOURNAL.find(t => t.id === r.id)?.theme}`;
  return r.id;
}
let mentorLoading = false;
function mentorHTML() {
  const ai = AI.aiOn();
  const m = AI.getMentor() || (ai ? null : AI.localMentor());
  if (!m) return `
    <button class="mentor-ask" data-action="mentor-ask" ${mentorLoading ? 'disabled' : ''}>
      <span class="mentor-ic">${mentorLoading ? spin() : icon('spark')}</span>
      <div><b>${mentorLoading ? 'Tu mentor está revisando tus días…' : 'Pide consejo a tu mentor'}</b><small>${mentorLoading ? 'Unos segundos' : 'Analiza tus avances y reflexiones y te recomienda qué hacer'}</small></div>
    </button>`;
  return `
    <details class="mentor" ${state.mentorOpen ? 'open' : ''}>
      <summary data-action="mentor-toggle">
        <span class="mentor-ic">${icon('spark')}</span>
        <div><small>Tu mentor${m.local ? ' · básico' : ''}</small><b>${esc(m.saludo)}</b></div>
        ${icon('chev', 'chev')}
      </summary>
      <div class="mentor-body">
        ${m.seguimiento ? `<p class="m-follow">${icon('refresh')} ${esc(m.seguimiento)}</p>` : ''}
        <p>${esc(m.observacion)}</p>
        ${m.fortaleza ? `<p class="m-strength">${icon('check')} ${esc(m.fortaleza)}</p>` : ''}
        ${m.area_descuidada ? `<div class="m-neglect c-${AREAS[m.area_descuidada.area]?.color || 'brand'}">${icon(AREAS[m.area_descuidada.area]?.icon || 'compass')}<span><b>Lo que tienes más descuidado: ${esc(AREAS[m.area_descuidada.area]?.name || '')}</b><small>${esc(m.area_descuidada.porque)}</small></span></div>` : ''}
        ${m.recomendaciones?.length ? `<div class="m-recs">${m.recomendaciones.map(r => { const rt = m.local ? null : AI.getRating(todayKey(), r); return `
          <div class="m-rec-wrap">
            <button class="m-rec" data-action="mentor-rec" data-tipo="${r.tipo}" data-id="${esc(r.id)}">
              <span class="opt-ic">${icon(REC_ICON[r.tipo] || 'spark')}</span>
              <span><b>${esc(recTitle(r) || '')}</b><small>${esc(r.porque)}</small></span>${icon('chev', 'chev')}
            </button>
            ${m.local ? '' : `<div class="m-rate"><button class="${rt?.v > 0 ? 'on' : ''}" data-action="rec-rate" data-v="1" data-tipo="${r.tipo}" data-id="${esc(r.id)}" aria-label="Me sirve">👍</button><button class="${rt?.v < 0 ? 'on' : ''}" data-action="rec-rate" data-v="-1" data-tipo="${r.tipo}" data-id="${esc(r.id)}" aria-label="No me sirve">👎</button></div>`}
          </div>`; }).join('')}</div>` : ''}
        ${m.interes_detectado ? `<p class="muted small">${icon('heart')} ${esc(m.interes_detectado)}</p>` : ''}
        ${m.pregunta ? `<button class="m-question" data-action="mentor-q">${icon('pen')}<span><small>Una pregunta para ti</small><b>${esc(m.pregunta)}</b></span></button>` : ''}
        ${ai && AI.talkDue() && (state.ai.history || []).length ? `<button class="m-talk" data-action="talk">${icon('spark')}<span><b>Es momento de vuestra conversación mensual</b><small>Te cuenta cómo te ve y tú puedes corregirle</small></span></button>` : ''}
        ${ai ? `<button class="link" data-action="mentor-ask" ${mentorLoading ? 'disabled' : ''}>${icon('refresh')} ${mentorLoading ? 'Pensando…' : 'Pedir un consejo nuevo'}</button>`
          : '<p class="muted small" style="margin-top:10px">Consejo calculado en tu móvil, sin IA. Activa el mentor IA en Perfil para que lea tus reflexiones y te conozca de verdad.</p>'}
      </div>
    </details>`;
}

function openMentor() { state.mentorOpen = true; openModal(`<div id="mentor" class="mentor-modal">${mentorHTML()}</div>`); }
function openRecChallenge(id) {
  const ch = byId(CHALLENGES, id); if (!ch) return;
  const g = GUIDES[id]; const d = day();
  const ix = d.challenges.findIndex(c => c.id === id);
  const inRoute = ix >= 0 && S.acceptedIdx(d).includes(ix);
  openModal(`
    <span class="theme-pill c-${NODE_COLOR[ch.cat]}">${icon(CAT_ICON[ch.cat])} ${CATEGORIES[ch.cat]}${g ? ` · ${TYPES[g.type].label}` : ''}</span>
    <h2 style="margin-top:10px">${esc(ch.title)}</h2>
    <p>${esc(ch.how)}</p>
    ${g?.steps?.length ? `<ol class="steps">${g.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    <p class="src">${esc(ch.src)}</p>
    <div class="sheet-actions">
      ${inRoute ? '<p class="muted center">Ya lo has aceptado hoy.</p>'
        : `<button class="btn3d" data-action="rec-add" data-id="${id}">${icon('check')} Aceptar este reto hoy</button>`}
    </div>`);
}


/* ── Mentor que te acompaña: sobre ti, memoria, valoraciones y conversación mensual ── */
function openAbout() {
  const a = state.ai || {}; const pr = a.prefs || {};
  const group = (k, title) => `<label class="field-label">${title}</label><div class="pref-grid">${AI.PREFS[k].map(([v, l]) => `<button class="chip ${pr[k] === v ? 'on' : ''}" data-action="pref" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  openModal(`
    <h2>Sobre mí, para mi mentor</h2>
    <p class="muted">Lo que escribas aquí lo tendrá en cuenta siempre. Cuéntale quién eres, qué estás viviendo, qué buscas y cómo quieres que te acompañe.</p>
    <textarea id="about-text" rows="7" placeholder="Por ejemplo: tengo 31 años, trabajo en… Ahora mismo me importa sobre todo… Me cuesta… Me ayuda que me hablen de forma directa, sin rodeos…">${esc(a.about || '')}</textarea>
    ${group('tono', '¿Cómo quieres que te hable?')}
    ${group('estilo', '¿Qué tipo de consejos prefieres?')}
    ${group('largo', '¿Cómo de largos?')}
    <div class="sheet-actions"><button class="btn3d" data-action="about-save">${icon('check')} Guardar</button></div>`);
}

function openMemory() {
  const a = state.ai || {};
  openModal(`
    <h2>Lo que tu mentor recuerda</h2>
    <p class="muted">Tu mentor actualiza esta memoria cada vez que le pides consejo o habláis. Puedes corregirla: lo que cambies aquí es lo que recordará.</p>
    <textarea id="memory-text" rows="8" placeholder="Todavía no recuerda nada. Pídele consejo en Hoy para empezar.">${esc(a.memory || '')}</textarea>
    ${a.memUpdated ? `<p class="muted small">Actualizada el ${new Date(a.memUpdated).toLocaleDateString('es-ES')}</p>` : ''}
    <div class="sheet-actions"><button class="btn3d" data-action="memory-save">${icon('check')} Guardar cambios</button></div>
    ${(a.talks || []).length ? `<h3 class="sec">Conversaciones mensuales</h3>${a.talks.slice().reverse().map(t => `<div class="told-item"><small>${t.date}</small><p>${esc(t.cierre)}</p><span class="theme-pill c-violet">Objetivo: ${esc(t.objetivo)}</span></div>`).join('')}` : ''}
    ${(a.history || []).length ? `<h3 class="sec">Sus observaciones</h3>${a.history.slice().reverse().slice(0, 12).map(h => `<div class="told-item"><small>${h.date}</small><p>${esc(h.observacion)}</p>${h.recs.length ? `<small>${h.recs.map(r => `${AI.recOutcome(r, h.ts) ? '✓' : '○'} ${esc(r.title || '')}`).join(' · ')}</small>` : ''}</div>`).join('')}` : ''}
    ${filled(a.memory) || (a.history || []).length ? `<div class="sheet-actions"><button class="btn danger" data-action="memory-clear">${icon('trash')} Borrar su memoria</button></div>` : ''}`);
}

const DISLIKE = ['No me interesa', 'Ya lo hago', 'No tengo tiempo', 'No encaja conmigo'];
function openDislike(date, tipo, id) {
  openModal(`
    <h2>¿Por qué no te sirve?</h2>
    <p class="muted">Tu mentor lo tendrá en cuenta para los próximos consejos.</p>
    <div class="pref-grid" style="margin-top:12px">${DISLIKE.map(r => `<button class="chip" data-action="dislike-reason" data-r="${r}">${r}</button>`).join('')}</div>
    <textarea id="dislike-text" rows="3" placeholder="Si quieres, explícalo con tus palabras" style="margin-top:12px"></textarea>
    <div class="sheet-actions"><button class="btn3d" data-action="dislike-save" data-date="${date}" data-tipo="${tipo}" data-id="${esc(id)}">Guardar</button></div>`);
}

let talkData = null;
function talkFlow() {
  if (!AI.aiOn()) { go('perfil'); return; }
  const el = $('#flow'); el.hidden = false; el.dataset.color = 'violet'; document.body.classList.add('noscroll');
  el.innerHTML = `<div class="flow-body celebrate"><div class="burst c-violet">${spin()}</div><h1>Tu mentor está repasando tu mes…</h1><p class="muted">Unos segundos.</p></div>`;
  AI.startTalk().then(start => {
    talkData = { start, answers: [], correction: '' };
    openFlow({
      target: talkData, color: 'violet',
      steps: [
        { html: () => `
            <div class="eyebrow">Conversación mensual</div>
            <h2 class="step-title">Así te veo ahora</h2>
            <p class="talk-portrait">${esc(start.retrato)}</p>
            ${start.avances.length ? `<div class="keys-card"><b>${icon('check')} Avances que he notado</b><ol>${start.avances.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}`, cta: 'Hablemos' },
        ...start.preguntas.map((q, i) => ({
          html: () => `<div class="eyebrow">Pregunta ${i + 1} de ${start.preguntas.length}</div><h2 class="step-title">${esc(q)}</h2>
            <textarea class="tall" data-fbind="answers.${i}" autofocus placeholder="Respóndele con calma…">${esc(talkData.answers[i] || '')}</textarea>`,
          valid: () => filled(talkData.answers[i]) })),
        { html: () => `<div class="eyebrow">Último paso</div><h2 class="step-title">¿Hay algo que quieras corregirle o contarle?</h2>
            <p class="step-sub">Opcional. Lo que le digas aquí pasará a su memoria.</p>
            <textarea class="tall" data-fbind="correction" placeholder="En realidad…">${esc(talkData.correction)}</textarea>`, cta: 'Terminar la conversación' },
      ],
      onDone: () => {
        $('#flow').innerHTML = `<div class="flow-body celebrate"><div class="burst c-violet">${spin()}</div><h1>Tu mentor está pensando…</h1></div>`;
        AI.finishTalk(talkData.start, talkData.answers, talkData.correction).then(r => {
          flow.celebrated = true;
          $('#flow').innerHTML = `
            <div class="flow-body celebrate">
              <div class="burst c-violet">${icon('spark')}</div>
              <h1>Gracias por la conversación</h1>
              <p class="talk-portrait" style="text-align:left;max-width:420px">${esc(r.cierre)}</p>
              <div class="banner brand">${icon('target')}<div><b>Tu objetivo para este mes</b><small>${esc(r.objetivo_mes)}</small></div></div>
            </div>
            <footer class="flow-foot"><button class="btn3d" data-action="flow-close">Cerrar</button></footer>`;
          sfx.levelUp(); confetti(80);
        }).catch(e => { toast(e.message); closeFlow(); });
      },
    });
  }).catch(e => { toast(e.message); closeFlow(); });
}

/* ── Expresión oral ── */
let oralSession = null, recording = false;
const fmtSecs = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function oralStatsHTML(st) {
  const fl = Object.entries(st.fillers || {});
  return `
    <div class="oral-stats">
      <span>${icon('timer')} ${fmtSecs(st.secs)}</span>
      <span>${st.words} palabras</span>
      ${st.wpm ? `<span>${st.wpm} palabras/min</span>` : ''}
      <span class="${st.fillerCount > 3 ? 'warn' : ''}">${st.fillerCount} muletilla${st.fillerCount === 1 ? '' : 's'}</span>
    </div>
    <p class="muted small">${Oral.paceLabel(st.wpm)}${fl.length ? ` Repites: ${fl.map(([f, n]) => `«${f}» ×${n}`).join(', ')}.` : ''} La transcripción suele omitir «eh» y «em».</p>`;
}
function stopOralAll() {
  if (oralSession) { clearInterval(oralSession.iv); Oral.stopRecognition(); oralSession = null; }
  if (recording) { Oral.stopRecording(); recording = false; }
}

/* ── Entrenamiento: lo que ganas al hacer cosas ── */
// Atributos estilo carta de jugador: cada área tiene una valoración (10–99) y un nivel
const ABBR = { serenidad: 'SER', disciplina: 'DIS', coraje: 'COR', juicio: 'PER', conexion: 'CON', proposito: 'PRO', presencia: 'PRE', autocompasion: 'AUT', cultura: 'CUL', memoria: 'MEM', oral: 'ORA', escritura: 'ESC' };
const MIND_ICON = { cultura: 'book', memoria: 'refresh', oral: 'wave', escritura: 'pen' };
const pctOf = pts => Math.round(100 * P.levelProgress(pts));
function gainsBetween(b = { areas: {}, mind: {} }, a = { areas: {}, mind: {} }) {
  const out = [];
  const add = (k, name, color, ic, pb = 0, pa = 0) => { if (pa > pb) out.push({ k, name, color, ic, d: pa - pb, b: pb, a: pa, up: P.levelOf(pa) > P.levelOf(pb), lvl: P.levelOf(pa) }); };
  AREA_IDS.forEach(k => add(k, AREAS[k].name, AREAS[k].color, AREAS[k].icon, b.areas[k], a.areas[k]));
  Object.keys(P.MIND).forEach(k => add(k, P.MIND[k], 'teal', MIND_ICON[k], b.mind[k], a.mind[k]));
  return out.sort((x, y) => y.d - x.d);
}
function statRowHTML({ name, color, ic, pts, week, gain }) {
  const shown = gain ? gain.b : pts;
  return `
    <div class="stat-row c-${color} ${gain ? 'gain-row' : ''}">
      <b class="stat-num">${P.rating(shown)}</b>
      <div class="stat-main">
        <div class="stat-head"><span class="stat-name">${icon(ic)}${esc(name)}</span>
          <span class="stat-meta">${gain ? `<em class="up">+${gain.d}</em>` : week ? `<em class="up">▲ ${week}</em>` : ''}<span class="lvl-pill">Nv ${P.levelOf(shown)}</span></span></div>
        <div class="bar stat-bar"><i style="width:${pctOf(shown)}%"></i></div>
      </div>
      ${gain?.up ? `<span class="lvl-pop">¡Nivel ${gain.lvl}!</span>` : ''}
    </div>`;
}
function gainsHTML(g) {
  if (!g.length) return '';
  return `<div class="gain-list">${g.slice(0, 4).map(x => statRowHTML({ ...x, gain: x })).join('')}</div>`;
}
// La barra se llena, el número sube y, si cambias de nivel, la barra estalla y vuelve a empezar
function countUp(el, from, to, ms = 800) {
  const t0 = Date.now();
  const iv = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / ms);
    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
    if (k >= 1) clearInterval(iv);
  }, 33);
}
function animateGains(g) {
  const rows = $$('.gain-row');
  g.slice(0, 4).forEach((x, i) => setTimeout(() => {
    const row = rows[i]; if (!row) return;
    const bar = row.querySelector('.stat-bar i'), num = row.querySelector('.stat-num'), pill = row.querySelector('.lvl-pill');
    row.classList.add('live'); countUp(num, P.rating(x.b), P.rating(x.a), x.up ? 1300 : 800);
    if (!x.up) { bar.style.width = `${pctOf(x.a)}%`; sfx.tap(); return; }
    bar.style.width = '100%';
    setTimeout(() => {
      row.classList.add('leveled'); if (pill) pill.textContent = `Nv ${x.lvl}`;
      sfx.levelUp(); haptic([30, 60, 30]); confetti(70);
      bar.style.transition = 'none'; bar.style.width = '0%';
      void bar.offsetWidth; // aplica el 0 % antes de volver a llenar
      bar.style.transition = ''; bar.style.width = `${pctOf(x.a)}%`;
    }, 700);
  }, 500 + i * 650));
}
// En Hoy: cómo va el atributo que entrenas hoy
function focusStatHTML(area) {
  const pts = P.allTime().areas[area] || 0;
  return `<div class="unit-stat"><b>${P.rating(pts)}</b><div class="bar"><i style="width:${pctOf(pts)}%"></i></div><small>${ABBR[area]} · Nv ${P.levelOf(pts)}</small></div>`;
}
function areteHTML() {
  const all = P.allTime(), wk = P.week(), lv = S.levelInfo();
  const avg = list => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
  const car = avg(AREA_IDS.map(k => P.rating(all.areas[k])));
  const mente = avg(Object.keys(P.MIND).map(k => P.rating(all.mind[k])));
  const byPts = AREA_IDS.slice().sort((x, y) => (all.areas[y] || 0) - (all.areas[x] || 0));
  return `
    <section class="player-card">
      <div class="pc-top">
        <div class="pc-ovr"><b>${car}</b><small>Carácter</small></div>
        <div class="pc-id"><span class="avatar">${esc((state.name || 'A').charAt(0).toUpperCase())}</span><b>${esc(state.name || 'Tú')}</b><small>${esc(lv.title)} · Nivel ${lv.lvl}</small></div>
        <div class="pc-ovr"><b>${mente}</b><small>Mente</small></div>
      </div>
      <div class="pc-grid">${AREA_IDS.map(k => `<div class="pc-stat c-${AREAS[k].color}"><b>${P.rating(all.areas[k])}</b><small>${ABBR[k]}</small></div>`).join('')}</div>
      <div class="pc-xp"><div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div><small>${lv.into}/${lv.need} XP para el nivel ${lv.lvl + 1}</small></div>
    </section>
    <section class="card arete-card">
      <p class="muted small">Cada misión entrena tus atributos. La decena de cada número es su nivel; las unidades, lo que llevas de él.</p>
      <h4 class="arete-h">${icon('shield')} Carácter</h4>
      ${byPts.map(k => statRowHTML({ name: AREAS[k].name, color: AREAS[k].color, ic: AREAS[k].icon, pts: all.areas[k], week: wk.areas[k] })).join('')}
      <h4 class="arete-h">${icon('brain')} Mente</h4>
      ${Object.keys(P.MIND).map(k => statRowHTML({ name: P.MIND[k], color: 'teal', ic: MIND_ICON[k], pts: all.mind[k], week: wk.mind[k] })).join('')}
    </section>`;
}


/* ═════════════ Cuenta con Google y nube cifrada ═════════════ */
let cloudUser = null, cloudBusy = false, pendingRemote = null, lastPushAt = 0;

function movedHTML() {
  if (!Cloud.cloudConfigured() || Cloud.onHome()) return '';
  return `
    <section class="card moved-card">
      <b>${icon('compass')} Areté tiene nueva casa</b>
      <p>Para poder iniciar sesión con Google y guardar tus datos cifrados en la nube, la app se ha mudado a <b>${esc(Cloud.APP_URL.replace('https://', '').replace(/\/$/, ''))}</b>.</p>
      <ol class="steps">
        <li><span>Aquí: <b>Perfil → Exportar copia</b> y guárdala en Archivos.</span></li>
        <li><span>Abre la nueva dirección en Safari y añádela a la pantalla de inicio.</span></li>
        <li><span>Allí: <b>Perfil → Importar copia</b>. Después ya puedes borrar esta versión.</span></li>
      </ol>
      <div class="row wrap"><button class="btn" data-action="export">Exportar copia</button><a class="btn3d" href="${Cloud.APP_URL}" target="_blank" rel="noopener">Abrir la nueva app</a></div>
    </section>`;
}
const GOOGLE_SVG = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.1.8-4.6l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>`;
function accountHTML() {
  if (!Cloud.cloudConfigured()) return '';
  if (!Cloud.onHome()) return movedHTML();
  const c = state.cloud || {};
  if (!cloudUser) return `
    <section class="card account-card">
      <b>${icon('shield')} Guarda tu progreso en la nube</b>
      <p class="muted small">Inicia sesión para no perder nada si cambias de móvil y usar Areté en varios dispositivos. Tus datos se cifran en tu móvil antes de subirse: ni Google ni nadie puede leerlos.</p>
      <button class="google-btn" data-action="cloud-signin" ${cloudBusy ? 'disabled' : ''}>
        ${GOOGLE_SVG}
        <span>${cloudBusy ? 'Conectando…' : 'Continuar con Google'}</span>
      </button>
    </section>`;
  return `
    <section class="card account-card">
      <div class="acc-row">
        ${cloudUser.photoURL ? `<img src="${esc(cloudUser.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<span class="avatar small">${esc((cloudUser.displayName || cloudUser.email || '?').charAt(0).toUpperCase())}</span>`}
        <div><b>${esc(cloudUser.displayName || 'Tu cuenta')}</b><small>${esc(cloudUser.email || '')}</small></div>
      </div>
      ${Cloud.hasKey()
        ? `<p class="sync-line">${icon('check')} Cifrado y sincronizado${c.lastSync ? ` · ${new Date(c.lastSync).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''}</p>`
        : '<p class="sync-line warn">Falta tu frase de cifrado en este dispositivo.</p>'}
      <div class="row wrap" style="margin-top:10px">
        ${Cloud.hasKey() ? `<button class="btn" data-action="cloud-sync" ${cloudBusy ? 'disabled' : ''}>${icon('refresh')} ${cloudBusy ? 'Sincronizando…' : 'Sincronizar ahora'}</button>` : `<button class="btn3d" data-action="cloud-setup">${icon('shield')} Configurar cifrado</button>`}
        <button class="btn ghost" data-action="cloud-signout">Cerrar sesión</button>
      </div>
    </section>`;
}
const refreshAccount = () => { if (tab === 'perfil') renderPerfil(); };

// Tras iniciar sesión: ¿hay datos en la nube? ¿hay clave en este móvil?
async function onCloudUser(u, err) {
  if (err) { toast(Cloud.friendlyAuthError(err)); return; }
  cloudUser = u || null;
  if (!u) { refreshAccount(); return; }
  state.cloud = { ...(state.cloud || {}), uid: u.uid, email: u.email };
  try { localStorage.setItem('arete-v2', JSON.stringify(state)); } catch (e) { /* lleno */ }
  try {
    const remote = await Cloud.readRemote(u.uid);
    if (!state.onboarded && flow?.onboarding) {
      if (remote && !Cloud.hasKey()) { pendingRemote = remote; openPassUnlock(); }
      else {
        if (!filled(state.name) && u.displayName) state.name = u.displayName.split(' ')[0];
        if (flow.i === 0) { flow.i = 1; drawFlow(1); }
        toast(`Sesión iniciada${state.name ? `, ${state.name}` : ''}. Ahora, cuéntame de ti.`);
      }
      return;
    }
    if (!remote) { if (!Cloud.hasKey()) openPassCreate(); else await pushNow(); }
    else if (!Cloud.hasKey()) { pendingRemote = remote; openPassUnlock(); }
    else await mergeRemote(remote);
  } catch (e) { toast(Cloud.friendlyAuthError(e)); }
  refreshAccount();
}

// Se queda la versión más reciente (la del móvil o la de la nube)
const localWeight = () => Object.values(state.days || {}).filter(d => S.isActive(d)).length + (state.notes || []).length;
async function mergeRemote(remote) {
  const last = state.cloud?.lastSync || 0;
  const remoteChanged = (remote.updatedAt || 0) > last + 2000;
  const localChanged = (state.updatedAt || 0) > last + 2000;
  if (!remoteChanged) { await pushNow(); return; }
  const data = await Cloud.download(remote);
  // Si cambiaron los dos (por ejemplo, móvil y tablet), se unen en vez de quedarse solo con uno
  S.replaceState(localChanged ? S.mergeData(S.cloudSnapshot(), data) : data);
  state.cloud = { ...(state.cloud || {}), lastSync: Date.now() }; save(true);
  lastPushAt = Date.now(); render();
  if (localChanged) await pushNow(); else toast('Datos actualizados desde la nube');
}

async function pushNow(silent = true) {
  if (!cloudUser || !Cloud.hasKey() || cloudBusy) return;
  cloudBusy = true;
  const started = Date.now(); // lo que cambie mientras se sube irá en la siguiente subida
  try {
    await Cloud.upload(cloudUser.uid, S.cloudSnapshot());
    lastPushAt = started; state.cloud = { ...(state.cloud || {}), lastSync: started };
    try { localStorage.setItem('arete-v2', JSON.stringify(state)); } catch (e) { /* lleno */ }
    if (!silent) toast('Sincronizado');
  } catch (e) { if (!silent) toast(Cloud.friendlyAuthError(e)); }
  finally { cloudBusy = false; refreshAccount(); }
}
// Si el almacenamiento del móvil se llena, avisar (una vez por sesión) para que exporte una copia
let warnedFull = false;
window.addEventListener('arete:save-failed', () => {
  if (warnedFull) return; warnedFull = true;
  toast('No queda espacio para guardar. Exporta una copia en Perfil para no perder nada.');
});
// Sube los cambios cada poco y al salir de la app
setInterval(() => { if (cloudUser && (state.updatedAt || 0) > lastPushAt + 1000) pushNow(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && cloudUser && (state.updatedAt || 0) > lastPushAt) pushNow(); });

function openPassCreate() {
  openModal(`
    <h2>Crea tu frase de cifrado</h2>
    <p class="muted">Con ella se cifran tus datos en el móvil antes de subirlos. Te la pediré si usas Areté en otro dispositivo.</p>
    <div class="warn-box">${icon('shield')}<span><b>Guárdala bien.</b> Si la olvidas, nadie podrá recuperar tus datos de la nube, ni siquiera yo.</span></div>
    <label class="field-label" for="pass1">Frase (mínimo 8 caracteres)</label>
    <input type="password" id="pass1" autocomplete="new-password" placeholder="Algo que recuerdes, mejor varias palabras">
    <label class="field-label" for="pass2">Repítela</label>
    <input type="password" id="pass2" autocomplete="new-password">
    <div class="sheet-actions"><button class="btn3d" data-action="pass-create">${icon('check')} Cifrar y guardar</button></div>`);
}
function openPassUnlock() {
  openModal(`
    <h2>Desbloquea tus datos</h2>
    <p class="muted">Ya tienes datos guardados en la nube. Escribe tu frase de cifrado para recuperarlos en este dispositivo.</p>
    <label class="field-label" for="pass1">Frase de cifrado</label>
    <input type="password" id="pass1" autocomplete="current-password">
    <div class="sheet-actions"><button class="btn3d" data-action="pass-unlock">${icon('check')} Desbloquear</button></div>`);
}

/* ═════════════ Motor de flujos (una cosa por pantalla) ═════════════ */
let flow = null;

function openFlow(cfg) {
  flow = { i: 0, ...cfg };
  const el = $('#flow'); el.hidden = false; el.dataset.color = cfg.color || 'brand';
  document.body.classList.add('noscroll');
  drawFlow(1);
}
function drawFlow(dir = 1) {
  const st = flow.steps[flow.i];
  const valid = st.valid ? st.valid() : true;
  $('#flow').innerHTML = `
    <header class="flow-head ${flow.steps.length > 1 ? 'with-back' : ''}">
      <button class="icon-btn" data-action="flow-close" aria-label="Cerrar" ${flow.onboarding && flow.i === 0 ? 'style="visibility:hidden"' : ''}>${icon('close')}</button>
      ${flow.steps.length > 1 ? `<div class="flow-bar"><i style="width:${100 * flow.i / flow.steps.length}%"></i></div>
      <button class="icon-btn back-btn" data-action="flow-back" aria-label="Pregunta anterior" ${flow.i === 0 ? 'disabled' : ''}>${icon('back')}</button>` : '<div></div>'}
    </header>
    <div class="flow-body ${dir > 0 ? 'in-right' : dir < 0 ? 'in-left' : ''}">${st.html()}</div>
    <footer class="flow-foot">
      ${st.secondary ? `<button class="btn ghost" data-action="flow-secondary">${st.secondary.label}</button>` : ''}
      <button class="btn3d" data-action="flow-next" ${valid ? '' : 'disabled'}>${st.cta || 'Continuar'}</button>
    </footer>`;
  requestAnimationFrame(() => {
    const bar = $('.flow-bar i'); if (bar) bar.style.width = `${100 * (flow.i + (valid ? .5 : .25)) / flow.steps.length}%`;
    const af = $('#flow [autofocus]'); if (af && dir !== 0) af.focus({ preventScroll: true });
  });
}
function refreshCTA() {
  if (!flow) return;
  const st = flow.steps[flow.i]; const ok = st.valid ? st.valid() : true;
  const b = $('[data-action="flow-next"]'); if (b) b.disabled = !ok;
  const bar = $('.flow-bar i'); if (bar) bar.style.width = `${100 * (flow.i + (ok ? .5 : .25)) / flow.steps.length}%`;
}
function flowNext() {
  const st = flow.steps[flow.i];
  if (st.valid && !st.valid()) return;
  sfx.tap(); haptic(8);
  if (flow.i < flow.steps.length - 1) { flow.i++; drawFlow(1); }
  else flow.onDone();
}
function closeFlow() {
  stopTimer(); stopOralAll();
  const scrollNext = flow?.celebrated, badges = flow?.badges;
  if (badges?.length) setTimeout(() => showBadges(badges), 250);
  flow = null; editingNote = null;
  const el = $('#flow'); el.hidden = true; el.innerHTML = '';
  document.body.classList.remove('noscroll');
  render();
  if (scrollNext && tab === 'hoy') setTimeout(() => $('.node.next')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 150);
}

/* ── Recompensas ── */
function snapshot() { const d = day(); return { total: S.totalXP(), dayXP: S.dayXP(d), perfect: S.isPerfect(d), active: S.isActive(d), pts: P.allTime() }; }

function completeMission(mutate, meta) {
  const snap = snapshot();
  mutate(); save(true);
  if (meta.wasDone) { toast('Cambios guardados'); closeFlow(); return; }
  celebrate(snap, meta);
}

function celebrate(before, { title, icon: ic, color }) {
  const d = day();
  const after = snapshot();
  const gained = after.total - before.total;
  const lvB = S.levelInfo(before.total), lvA = S.levelInfo(after.total);
  const leveled = lvA.lvl > lvB.lvl;
  const perfectNow = after.perfect && !before.perfect;
  const st = S.streaks();
  const streakNow = !before.active && st.todayOk;
  const fresh = S.checkAchievements();
  const goalB = Math.min(100, 100 * before.dayXP / DAILY_GOAL), goalA = Math.min(100, 100 * after.dayXP / DAILY_GOAL);
  const goalReached = before.dayXP < DAILY_GOAL && after.dayXP >= DAILY_GOAL;
  flow.celebrated = true;
  const gains = gainsBetween(before.pts, after.pts);

  $('#flow').innerHTML = `
    <div class="flow-body celebrate">
      <div class="burst c-${color}">${icon(ic)}</div>
      <h1>${title}</h1>
      <p class="muted">${esc(praise())}</p>
      ${gainsHTML(gains)}
      <div class="rewards">
        <div class="reward r-xp"><small>XP</small><b>+${gained}</b></div>
        ${streakNow ? `<div class="reward r-flame"><small>Racha</small><b>${icon('flame')}${st.cur}</b></div>` : ''}
        <div class="reward r-goal"><small>Hoy</small><b>${after.dayXP}</b></div>
      </div>
      <div class="goal-bar wide"><div class="bar"><i id="cel-goal" style="width:${goalB}%"></i></div><span>${goalReached ? '¡Objetivo diario!' : `${Math.min(after.dayXP, DAILY_GOAL)}/${DAILY_GOAL} XP`}</span></div>
      ${perfectNow ? `<div class="banner gold">${icon('trophy')}<div><b>¡Día perfecto!</b><small>Has completado todas las misiones. +${XP.perfect} XP</small></div></div>` : ''}
      ${leveled ? `<div class="banner brand">${icon('column')}<div><b>¡Nivel ${lvA.lvl}!</b><small>Ahora eres ${esc(lvA.title)}</small></div></div>` : ''}
    </div>
    <footer class="flow-foot"><button class="btn3d" data-action="flow-close">${fresh.length ? `Continuar · ${fresh.length === 1 ? 'tienes una insignia nueva' : `${fresh.length} insignias nuevas`}` : 'Continuar'}</button></footer>`;
  flow.badges = fresh;

  requestAnimationFrame(() => requestAnimationFrame(() => { const g = $('#cel-goal'); if (g) g.style.width = `${goalA}%`; }));
  animateGains(gains);
  haptic([20, 40, 20]);
  if (leveled || perfectNow) { sfx.levelUp(); confetti(160); }
  else { sfx.success(); if (goalReached || streakNow || fresh.length) confetti(90); }
}
const badgeBtn = a => { const got = state.achievements[a.id]; return `
  <button class="badge ${got ? 'got' : ''}" data-action="badge" data-id="${a.id}"><span>${icon(got ? a.icon : 'lock')}</span><small>${esc(a.title)}</small></button>`; };
function badgesSummaryHTML() {
  const got = ACHIEVEMENTS.filter(a => state.achievements[a.id]).sort((x, y) => state.achievements[y.id] - state.achievements[x.id]);
  const pct = Math.round(100 * got.length / ACHIEVEMENTS.length);
  return `
    <section class="card badges-card">
      <div class="bar"><i class="c-gold" style="width:${pct}%"></i></div>
      ${got.length ? `<div class="badges">${got.slice(0, 4).map(badgeBtn).join('')}</div>` : '<p class="muted small" style="margin-top:10px">Completa tu primera misión para ganar la primera.</p>'}
      <button class="btn full" data-action="all-badges" style="margin-top:12px">Ver las ${ACHIEVEMENTS.length} insignias</button>
    </section>`;
}
function allBadgesHTML() {
  return `<h2>Insignias</h2><p class="muted small">Cada una esconde un dato curioso.</p>
    ${Object.entries(BADGE_GROUPS).map(([g, name]) => { const list = ACHIEVEMENTS.filter(a => a.g === g); const n = list.filter(a => state.achievements[a.id]).length; return `
      <h4 class="badge-group">${esc(name)} <span class="count">${n}/${list.length}</span></h4>
      <div class="badges">${list.map(badgeBtn).join('')}</div>`; }).join('')}`;
}
// Insignia desbloqueada: medalla, rayos, confeti y un dato curioso. Si hay varias, van una tras otra.
const badgeQueue = [];
function showBadges(list) {
  if (!list?.length) return;
  badgeQueue.push(...list);
  if (!$('#badge-pop')) nextBadge();
}
function nextBadge() {
  $('#badge-pop')?.remove();
  const b = badgeQueue.shift(); if (!b) return;
  const el = document.createElement('div');
  el.id = 'badge-pop'; el.className = 'badge-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `
    <div class="bp-card">
      <div class="bp-medal"><span class="bp-rays"></span><span class="bp-ic">${icon(b.icon)}</span></div>
      <div class="eyebrow">Insignia desbloqueada</div>
      <h2>${esc(b.title)}</h2>
      <p class="muted">${esc(b.desc)}</p>
      ${b.fact ? `<div class="bp-fact"><b>${icon('bulb')} ¿Sabías que…?</b><p>${esc(b.fact)}</p></div>` : ''}
      <button class="btn3d full" data-action="badge-next">${badgeQueue.length ? `Siguiente · quedan ${badgeQueue.length}` : '¡Genial!'}</button>
    </div>`;
  document.body.appendChild(el);
  sfx.levelUp(); haptic([30, 60, 30]); confetti(150);
}
const PRAISES = ['Cada pequeño acto construye tu carácter.', 'Así se entrena la virtud: día a día.', 'Marco Aurelio estaría orgulloso.', 'Un paso más hacia tu mejor versión.', 'La constancia vence al talento.', 'Lo importante es aparecer. Y has aparecido.'];
const praise = () => PRAISES[Math.floor(Math.random() * PRAISES.length)];

/* ── Misiones ── */
function openMission(id) {
  sfx.tap(); haptic(8);
  if (id === 'morning') morningFlow();
  else if (id === 'reflection') reflectionFlow();
  else if (id === 'evening') eveningFlow();
  else if (id === 'culture') cultureFlow(day().cultureId);
  else if (id === 'review') reviewFlow(day().reviewIds, true);
}

function morningFlow() {
  const d = day(); const wasDone = d.morningDone; const q = byId(QUOTES, d.quoteId) || QUOTES[0];
  const kq = KNOW.find(x => x.id === d.knowId);
  openFlow({
    target: d, color: 'orange',
    steps: [
      { html: () => `
          <div class="step-center">
            <div class="eyebrow">Pensamiento del día</div>
            <blockquote class="big-quote">${esc(q.text)}</blockquote>
            <p class="muted">${esc(q.author)} · ${esc(q.src)}</p>
            <p class="step-hint">Léelo despacio. ¿Qué significa para ti hoy?</p>
          </div>` },
      ...(kq ? [{ html: () => `
          <div class="eyebrow">Para conocerte mejor</div>
          <h2 class="step-title">${esc(kq.text)}</h2>
          <p class="step-sub">Responde con sinceridad: así ajusto tu camino.</p>
          <div class="options">
            ${kq.opts.map(([t], i) => `<button class="option simple ${d.knowAnswer === i ? 'on' : ''}" data-action="opt" data-key="knowAnswer" data-val="${i}" data-num="1" data-reveal="know-note"><span class="opt-txt"><b>${esc(t)}</b></span></button>`).join('')}
            <button class="option simple ${d.knowAnswer === 99 ? 'on' : ''}" data-action="opt" data-key="knowAnswer" data-val="99" data-num="1" data-reveal="know-note"><span class="opt-txt"><b>Ninguna me encaja del todo</b></span></button>
          </div>
          <div class="nuance ${d.knowAnswer >= 0 ? 'open' : ''}" id="know-note">
            <span class="nu-label">${icon('spark')} Matiza tu respuesta (opcional)</span>
            <textarea data-fbind="knowNote" rows="2" placeholder="Depende de… / Antes era… / Me pasa más cuando…">${esc(d.knowNote || '')}</textarea>
          </div>`,
        valid: () => d.knowAnswer >= 0 }] : []),
      { html: () => focusStep(d) },
      { html: () => retoStep(d), cta: wasDone ? 'Guardar' : 'Acepto el reto' },
    ],
    onDone: () => completeMission(() => {
      d.pick = S.pickIndex(d); d.accepted = [...new Set([...(d.accepted || []), d.pick])];
      if (!d.morningDone) {
        d.morningDone = true; d.morningAt = Date.now();
        if (kq && d.knowAnswer >= 0) {
          if (d.knowAnswer !== 99) S.answerKnow(kq.id, d.knowAnswer);
          else { const p = state.profile; p.known = [...p.known.filter(x => x !== kq.id), kq.id]; }
          if (filled(d.knowNote)) S.addNote(d.focus, kq.text, (d.knowAnswer !== 99 ? `«${kq.opts[d.knowAnswer][0]}». ` : '') + d.knowNote);
        }
      }
    }, { wasDone, title: '¡Mente preparada!', icon: 'sun', color: 'orange' }),
  });
}
function focusStep(d) {
  const A = AREAS[d.focus];
  const vals = state.profile.values;
  return `
    <div class="focus-hero c-${A.color}">
      <div class="hero-ic">${icon(A.icon)}</div>
      <div class="eyebrow">Tu enfoque de hoy</div>
      <h2 class="step-title">${A.name}</h2>
    </div>
    <div class="why"><b>Por qué hoy</b><p>${esc(S.whyFocus(d.focus))}</p></div>
    <div class="intent-card">
      <small>Tu intención</small>
      <p id="intent-text">«${esc(d.intention)}»</p>
      <button class="link" data-action="other-intent">${icon('refresh')} Proponme otra</button>
    </div>
    ${vals.length ? `<p class="step-hint center">Recuerda lo que valoras: <b>${vals.map(esc).join(' · ')}</b></p>` : ''}`;
}

// El reto del día se elige por la mañana y se vive durante el día; por la noche se repasa
function retoStep(d) {
  const ch = byId(CHALLENGES, d.challenges[S.pickIndex(d)].id);
  return `
    <div class="eyebrow">Tu reto de hoy</div>
    ${retoGuideHTML(ch, true)}
    <p class="step-sub" style="margin-top:14px">${icon('moon')} Acéptalo y llévalo contigo todo el día. Esta noche, en el examen, repasaremos cómo te ha ido.</p>
    ${S.challengeDone(d) ? '' : `<button class="link" data-action="pick-next">${icon('refresh')} Prefiero otro reto</button>`}`;
}
// Explicación del reto: cuándo, cómo, ejemplo y plan B
function retoGuideHTML(ch, compact = false) {
  const g = guideOf(ch.id); const T = TYPES[g.type]; const area = S.tagsOf(ch.id)[0];
  return `
    <h2 class="step-title">${esc(ch.title)}</h2>
    <div class="when-card t-${g.type}"><span class="when-ic">${icon(T.icon)}</span><div><b>${T.label}</b><p>${esc(g.when || T.hint)}</p></div></div>
    <div class="how">
      <h4>Cómo hacerlo</h4>
      ${g.steps.length ? `<ol class="steps">${g.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : `<p>${esc(ch.how)}</p>`}
      ${g.example ? `<div class="example"><b>Ejemplo</b><p>${esc(g.example)}</p></div>` : ''}
      ${!compact && S.domainText(area) ? `<p class="apply">${icon('target')} Pruébalo sobre todo con ${esc(S.domainText(area))}, que es donde más lo notas.</p>` : ''}
      ${compact ? '' : `<p class="src">${esc(ch.src)}</p>`}
    </div>
    ${g.fallback && !compact ? `<div class="planb">${icon('refresh')}<div><b>¿Y si hoy no surge la ocasión?</b><p>${esc(g.fallback)}</p></div></div>` : ''}`;
}
const guideOf = id => GUIDES[id] || { type: 'action', steps: [], log: '¿Qué hiciste y qué notaste?' };
const MODES = [['real', 'En una situación real'], ['recuerdo', 'Con un recuerdo (plan B)']];

function reflectionFlow() {
  const d = day(); const wasDone = d.reflectionDone;
  openFlow({
    target: d, color: 'rose',
    steps: [{
      html: () => { const q = byId(QUESTIONS, d.questionId) || QUESTIONS[0]; return `
        <div class="eyebrow">Detente y piensa</div>
        <h2 class="step-title big">${esc(q.text)}</h2>
        ${q.lens ? `<p class="step-sub">Inspirada en ${esc(q.lens)}</p>` : ''}
        <textarea class="tall" data-fbind="answer" autofocus placeholder="Escribe con calma. No hay respuestas correctas, solo honestas.">${esc(d.answer)}</textarea>
        <div class="row between"><span class="muted small" id="charcount">${charHint(d.answer)}</span>
        ${wasDone || filled(d.answer) ? '' : `<button class="link" data-action="swap-question">${icon('refresh')} Otra pregunta</button>`}</div>`; },
      valid: () => (d.answer || '').trim().length >= 15,
      cta: wasDone ? 'Guardar' : 'Guardar reflexión',
    }],
    onDone: () => completeMission(() => { d.reflectionDone = true; }, { wasDone, title: '¡Buena reflexión!', icon: 'bulb', color: 'rose' }),
  });
}
const charHint = t => { const n = (t || '').trim().length; return n >= 15 ? '✓ Listo para guardar' : 'Escribe al menos una frase'; };

const RETO_FEELS = [...FEELS, { id: 'no', e: '🌙', l: 'Hoy no pude' }];
function eveningFlow() {
  const d = day(); const wasDone = d.eveningDone;
  // Cada reto aceptado y sin cerrar se repasa aquí: ¿lo hiciste? y un registro breve
  const pend = S.acceptedIdx(d).filter(i => !d.challenges[i].done);
  const titleOf = i => byId(CHALLENGES, d.challenges[i].id)?.title || '';
  const retoSteps = pend.flatMap((i, n) => [
    { html: () => `<div class="eyebrow">${pend.length > 1 ? `Reto ${n + 1} de ${pend.length}` : 'Tu reto de hoy'}</div><h2 class="step-title">${esc(titleOf(i))}</h2><p class="step-sub">¿Lo has hecho?</p>
        <div class="options grid2">${RETO_FEELS.map(f => `<button class="option center ${d.challenges[i].eval === f.id ? 'on' : ''}" data-action="opt" data-key="challenges.${i}.eval" data-val="${f.id}"><span class="emoji">${f.e}</span><b>${f.l}</b></button>`).join('')}</div>
        <p class="muted small">Sin culpa: lo importante es mirarlo con honestidad.</p>`,
      valid: () => !!d.challenges[i].eval },
    { html: () => { const c = d.challenges[i]; const g = guideOf(c.id); const no = c.eval === 'no'; return `
        <div class="eyebrow">Tu reto · ${esc(titleOf(i))}</div>
        <h2 class="step-title">${no ? '¿Qué te lo impidió?' : esc(g.log)}</h2>
        ${!no && g.type === 'trigger' ? `<div class="seg2">${MODES.map(([k, l]) => `<button class="${c.mode === k ? 'on' : ''}" data-action="opt" data-key="challenges.${i}.mode" data-val="${k}">${l}</button>`).join('')}</div>` : ''}
        <textarea class="tall" data-fbind="challenges.${i}.note" autofocus placeholder="${no ? 'Opcional: no surgió la ocasión, se me olvidó, me dio miedo…' : 'Basta con una o dos frases.'}">${esc(c.note || '')}</textarea>
        <p class="muted small">${no ? 'Saberlo te ayuda a prepararlo mejor la próxima vez.' : 'Escribirlo hace que el reto no se quede solo en la cabeza.'}</p>`; },
      valid: () => { const c = d.challenges[i]; return c.eval === 'no' || guideOf(c.id).type === 'action' || (c.note || '').trim().length >= 8; } },
  ]);
  const ta = (key, title, sub, ph) => ({
    html: () => `<div class="eyebrow">Examen de Séneca</div><h2 class="step-title">${title}</h2><p class="step-sub">${sub}</p>
      <textarea class="tall" data-fbind="${key}" autofocus placeholder="${ph}">${esc(getPath(d, key))}</textarea>`,
    valid: () => filled(getPath(d, key)),
  });
  openFlow({
    target: d, color: 'indigo',
    steps: [
      ...retoSteps,
      ta('review.bien', '¿Qué has hecho bien hoy?', 'Empieza por reconocer tus aciertos, por pequeños que sean.', 'Hoy he…'),
      ta('review.mal', '¿Qué podrías haber hecho mejor?', 'Sin castigarte, como un juez justo y benévolo. ¿Qué harás distinto mañana?', 'Podría haber… Mañana voy a…'),
      { html: () => `<div class="focus-mini c-${AREAS[d.focus].color}">${icon(AREAS[d.focus].icon)}<span>Tu enfoque de hoy: <b>${AREAS[d.focus].name}</b></span></div>
          <h2 class="step-title">${CHECKIN[d.focus]}</h2>
          <div class="options">${CHECKIN_SCALE.map((l, i) => `<button class="option simple ${d.checkin === i + 1 ? 'on' : ''}" data-action="opt" data-key="checkin" data-val="${i + 1}" data-num="1" data-auto="1"><span class="scale-dot s${i + 1}"></span><span class="opt-txt"><b>${l}</b></span></button>`).join('')}</div>`,
        valid: () => d.checkin > 0 },
      ta('gratitude', '¿Por qué estás agradecido hoy?', 'Una persona, un momento, algo sencillo.', 'Agradezco…'),
      { html: () => `<h2 class="step-title">¿Cómo ha sido tu día?</h2>
          <div class="moods">${MOODS.map((m, i) => `<button class="mood ${d.mood === i + 1 ? 'on' : ''}" data-action="opt" data-key="mood" data-val="${i + 1}" data-num="1"><span>${m.e}</span><small>${m.l}</small></button>`).join('')}</div>`,
        valid: () => d.mood > 0, cta: wasDone ? 'Guardar' : 'Terminar el día' },
    ],
    onDone: () => completeMission(() => {
      pend.forEach(i => { const c = d.challenges[i]; if (c.eval && c.eval !== 'no' && !c.done) { c.feel = c.eval; c.done = true; S.challengeSignal(c.id, c.feel); } });
      if (!d.eveningDone && d.checkin) S.checkin(d.focus, d.checkin); d.eveningDone = true;
    }, { wasDone, title: '¡Día cerrado!', icon: 'moon', color: 'indigo' }),
  });
}

/* ═════════════ PENSAR · Diario interior ═════════════ */
let thinkTab = 'notas', jq = '', nq = '', editingNote = null, followIdx = 0;
const PROMPTS = allPrompts();
const promptById = id => PROMPTS.find(p => p.id === id);
const answeredIds = () => new Set(state.notes.filter(n => n.promptId && filled(n.body)).map(n => n.promptId));
const words = t => (t || '').trim().split(/\s+/).filter(Boolean).length;

// La pregunta del diario de hoy se fija al abrirla por primera vez
function dailyPrompt() {
  const d = day();
  if (!d.journalId || !promptById(d.journalId)) {
    const done = answeredIds();
    const pool = PROMPTS.filter(p => !done.has(p.id));
    const list = pool.length ? pool : PROMPTS;
    let h = 0; for (const c of todayKey()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    d.journalId = list[h % list.length].id; save();
  }
  return promptById(d.journalId);
}
const todaysDailyNote = () => state.notes.find(n => n.daily === todayKey() && filled(n.body));

function renderPensar() {
  view.innerHTML = `
    <section class="page-head"><h1>Pensar</h1><p class="muted">Un espacio para mirarte por dentro.</p></section>
    <div class="seg">
      <button class="${thinkTab === 'notas' ? 'on' : ''}" data-action="think-tab" data-t="notas">Diario</button>
      <button class="${thinkTab === 'reflexiones' ? 'on' : ''}" data-action="think-tab" data-t="reflexiones">Mis días</button>
    </div>
    <div id="think"></div>`;
  thinkTab === 'notas' ? renderNotes() : renderReflections();
}

function renderNotes() {
  const p = dailyPrompt();
  const written = todaysDailyNote();
  const done = answeredIds();
  $('#think').innerHTML = `
    <section class="paper-card">
      <div class="row between"><span class="eyebrow">Tu pregunta de hoy</span><span class="theme-pill c-${p.theme.color}">${p.theme.theme}</span></div>
      <p class="paper-q">${esc(p.text)}</p>
      ${written
        ? `<button class="btn full" data-action="open-note" data-id="${written.id}">${icon('check')} Escrita hoy · ${words(written.body)} palabras · Releer</button>`
        : `<button class="btn3d full" data-action="write-daily">${icon('pen')} Escribir · +${XP.note + XP.deep} XP</button>`}
    </section>

    <div class="duo">
      <button class="big-tile c-violet" data-action="surprise">${icon('spark')}<b>Sorpréndeme</b><small>Una pregunta al azar</small></button>
      <button class="big-tile c-brand" data-action="new-note">${icon('pen')}<b>Nota libre</b><small>Escribe lo que quieras</small></button>
    </div>

    <details class="fold"><summary><h3 class="sec">Explorar por temas</h3>${icon('chev', 'chev')}</summary>
    <div class="themes">
      ${JOURNAL.map(t => { const n = t.items.filter((_, i) => done.has(`${t.id}-${i}`)).length; return `
        <button class="theme c-${t.color}" data-action="theme" data-id="${t.id}">
          ${icon(t.icon)}<b>${t.theme}</b><small>${n}/${t.items.length} exploradas</small>
          <i class="theme-bar"><i style="width:${100 * n / t.items.length}%"></i></i>
        </button>`; }).join('')}
    </div>
    </details>

    <h3 class="sec">Mis escritos ${state.notes.length ? `<span class="count">${state.notes.length}</span>` : ''}</h3>
    ${state.notes.length > 4 ? `<label class="search">${icon('search')}<input type="search" id="nsearch" placeholder="Buscar en tu diario" value="${esc(nq)}"></label>` : ''}
    <div id="nlist"></div>`;
  renderNoteList();
}

function renderNoteList() {
  const ql = nq.trim().toLowerCase();
  const notes = [...state.notes].filter(n => !ql || [n.title, n.prompt, n.body, ...(n.emotions || [])].join(' ').toLowerCase().includes(ql)).sort((a, b) => b.updated - a.updated);
  const el = $('#nlist'); if (!el) return;
  el.innerHTML = notes.length ? `<div class="notes">${notes.map(n => `
      <button class="note-card" data-action="open-note" data-id="${n.id}">
        ${n.kind === 'tool' ? `<span class="emo-pill tool-pill">${icon('shield')} Herramienta${n.before != null ? ` · ${n.before} → ${n.after}` : ''}</span>` : ''}
        ${n.prompt ? `<span class="nc-prompt">${esc(n.prompt)}</span>` : `<b>${esc(n.title || 'Nota libre')}</b>`}
        <p>${esc((n.body || '').slice(0, 160)) || '<span class="muted">Vacía</span>'}</p>
        <span class="nc-meta"><small>${fmtShort(n.updated)} · ${words(n.body)} palabras</small>${(n.emotions || []).slice(0, 3).map(e => `<span class="emo-pill">${esc(e)}</span>`).join('')}</span>
      </button>`).join('')}</div>`
    : `<div class="empty">${icon('pen')}<p>${ql ? 'Nada coincide con tu búsqueda.' : 'Aquí aparecerán tus escritos.<br>Escribir es pensar dos veces.'}</p></div>`;
}

function newNote({ prompt = null, daily = false } = {}) {
  const n = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: '', body: '', emotions: [], created: Date.now(), updated: Date.now(), fresh: true,
    ...(prompt ? { prompt: prompt.text, promptId: prompt.id, theme: prompt.theme.id } : {}),
    ...(daily ? { daily: todayKey() } : {}),
  };
  state.notes.push(n); save(true);
  openNote(n.id);
}

function openNote(id) {
  const n = state.notes.find(x => x.id === id); if (!n) return;
  editingNote = n; followIdx = Math.floor(Math.random() * FOLLOWUPS.length);
  const theme = JOURNAL.find(t => t.id === n.theme);
  const el = $('#flow'); el.hidden = false; el.dataset.color = theme?.color || 'brand';
  document.body.classList.add('noscroll');
  el.innerHTML = `
    <header class="flow-head note-head">
      <button class="icon-btn" data-action="note-close" aria-label="Volver">${icon('back')}</button>
      <span class="saved" id="note-saved">Guardado</span>
      <button class="icon-btn" data-action="note-delete" aria-label="Borrar">${icon('trash')}</button>
    </header>
    <div class="note-editor paper">
      <p class="paper-date">${new Date(n.created).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      ${n.prompt
        ? `${theme ? `<span class="theme-pill c-${theme.color}">${theme.theme}</span>` : ''}<h2 class="paper-prompt">${esc(n.prompt)}</h2>`
        : `<textarea class="note-title" data-nbind="title" rows="1" placeholder="Título (opcional)">${esc(n.title)}</textarea>`}
      <div class="followup" id="followup" hidden></div>
      <textarea class="note-body" data-nbind="body" placeholder="${n.prompt ? 'Escribe sin filtro. Nadie más va a leer esto.' : 'Escribe libremente…'}">${esc(n.body)}</textarea>
      <div class="emo-box">
        <span class="eyebrow">¿Qué emoción hay detrás?</span>
        <div class="emo-grid">${EMOTIONS.map(e => `<button class="chip ${(n.emotions || []).includes(e) ? 'on' : ''}" data-action="emotion" data-e="${e}">${e}</button>`).join('')}</div>
      </div>
    </div>
    <footer class="note-foot">
      <button class="btn small-btn" data-action="followup">${icon('bulb')} Profundiza</button>
      <span class="muted small" id="wcount">${words(n.body)} palabras</span>
    </footer>`;
  growTitle(); growBody();
  setTimeout(() => (n.prompt || n.title ? $('.note-body') : $('.note-title'))?.focus({ preventScroll: true }), 80);
}
function growTitle() { const t = $('.note-title'); if (t) { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; } }
function growBody() { const t = $('.note-body'); if (t) { t.style.height = 'auto'; t.style.height = `${Math.max(260, t.scrollHeight)}px`; } }

function closeNote() {
  const n = editingNote;
  if (n) {
    if (!filled(n.title) && !filled(n.body)) state.notes = state.notes.filter(x => x !== n);
    else if (n.fresh) {
      delete n.fresh; sfx.success();
      const xp = S.noteXP(n);
      toast(xp > XP.note ? `Escritura profunda · +${xp} XP` : `Guardado en tu diario · +${xp} XP`);
      if (xp > XP.note) confetti(70);
      { const nb = S.checkAchievements(); setTimeout(() => showBadges(nb), 1800); }
    }
    save(true);
  }
  closeFlow();
}

function surprise(animate = true) {
  const done = answeredIds();
  const pool = PROMPTS.filter(p => !done.has(p.id));
  const list = pool.length ? pool : PROMPTS;
  const final = list[Math.floor(Math.random() * list.length)];
  const html = p => `
    <div class="surprise">
      <span class="theme-pill c-${p.theme.color}">${icon(p.theme.icon)} ${p.theme.theme}</span>
      <p class="paper-q" id="sp-text">${esc(p.text)}</p>
    </div>`;
  openModal(`${html(final)}
    <div class="sheet-actions">
      <button class="btn3d" data-action="write-prompt" data-pid="${final.id}">${icon('pen')} Escribir sobre esto</button>
      <button class="btn" data-action="surprise">${icon('refresh')} Otra pregunta</button>
    </div>`);
  if (!animate) return;
  let k = 0; const el = $('#sp-text'); el.classList.add('spinning');
  const iv = setInterval(() => {
    if (++k > 7) { clearInterval(iv); el.textContent = final.text; el.classList.remove('spinning'); sfx.tap(); return; }
    el.textContent = list[Math.floor(Math.random() * list.length)].text;
  }, 70);
}

function openTheme(id) {
  const t = JOURNAL.find(x => x.id === id); const done = answeredIds();
  openModal(`
    <span class="theme-pill c-${t.color}">${icon(t.icon)} ${t.theme}</span>
    <h2 style="margin-top:10px">Elige una pregunta</h2>
    <div class="options" style="margin-top:14px">
      ${t.items.map((q, i) => { const pid = `${t.id}-${i}`; const ok = done.has(pid); return `
        <button class="option simple ${ok ? 'is-done' : ''}" data-action="write-prompt" data-pid="${pid}">
          <span class="opt-txt"><b>${esc(q)}</b>${ok ? '<small>✓ Ya escribiste sobre esto · puedes volver</small>' : ''}</span>${icon('chev', 'chev')}
        </button>`; }).join('')}
    </div>`);
}

function renderReflections() {
  const ql = jq.trim().toLowerCase();
  const keys = Object.keys(state.days).filter(k => {
    const d = state.days[k]; if (!hasWriting(d)) return false;
    return !ql || dayText(d).includes(ql);
  }).sort().reverse();
  $('#think').innerHTML = `
    <label class="search">${icon('search')}<input type="search" id="jsearch" placeholder="Buscar en tus reflexiones" value="${esc(jq)}"></label>
    <div id="jlist">${keys.length ? keys.map(entryHTML).join('') : `<div class="empty">${icon('bulb')}<p>${ql ? 'Nada coincide con tu búsqueda.' : 'Tus respuestas a las preguntas del día y tus exámenes de la noche aparecerán aquí.'}</p></div>`}</div>`;
}
const hasWriting = d => filled(d.answer) || filled(d.intention) || filled(d.review.bien) || filled(d.review.mal) || d.challenges.some(c => filled(c.note));
function dayText(d) {
  return [d.intention, byId(QUESTIONS, d.questionId)?.text, d.answer, d.review.bien, d.review.mal, d.review.mejorar, d.gratitude, ...d.challenges.map(c => c.note), ...Object.values(d.practiceNotes || {})].join(' ').toLowerCase();
}
function entryHTML(k) {
  const d = state.days[k]; const q = byId(QUESTIONS, d.questionId);
  const block = (label, txt, cls = '') => filled(txt) ? `<div class="e-block ${cls}"><small>${esc(label)}</small><p>${esc(txt)}</p></div>` : '';
  return `
    <article class="entry">
      <header><h3>${fmtLong(k)}</h3>${d.mood ? `<span class="e-mood" title="${MOODS[d.mood - 1].l}">${MOODS[d.mood - 1].e}</span>` : ''}</header>
      ${d.virtue && filled(d.intention) ? `<div class="e-intent v-${d.virtue}">${icon(VIRTUE_ICON[d.virtue])}<span>${esc(d.intention)}</span></div>` : ''}
      ${block(q?.text || 'Pregunta', d.answer, 'e-q')}
      ${d.challenges.filter(c => c.done).map(c => block(`Reto · ${byId(CHALLENGES, c.id)?.title || ''}`, c.note || (FEELS.find(f => f.id === c.feel)?.l ?? 'Completado'))).join('')}
      ${block('Lo que hice bien', d.review.bien)}
      ${block('Lo que podría mejorar', d.review.mal)}
      ${block('Mañana', d.review.mejorar)}
      ${block('Gratitud', d.gratitude)}
      ${Object.entries(d.practiceNotes || {}).map(([id, t]) => block(byId(PRACTICES, id)?.title || 'Práctica', t)).join('')}
    </article>`;
}

/* ═════════════ APRENDER · Cultura con memoria ═════════════ */
const cultById = id => CULTURE.find(c => c.id === id);
const readCount = () => Object.keys(state.read || {}).length;
const BOX_LABEL = ['Nueva', 'Frágil', 'En marcha', 'Asentada', 'Sólida', 'Dominada'];

function renderAprender() {
  view.innerHTML = `
    <section class="page-head"><h1>Aprender</h1><p class="muted">Una píldora al día y repasos justo antes de olvidar.</p></section>
    <div class="seg">
      <button class="${aprTab === 'pildoras' ? 'on' : ''}" data-action="apr-tab" data-t="pildoras">Píldoras</button>
      <button class="${aprTab === 'biblioteca' ? 'on' : ''}" data-action="apr-tab" data-t="biblioteca">Mi biblioteca</button>
    </div>
    <div id="apr"></div>`;
  aprTab === 'pildoras' ? renderPildoras() : renderLibrary();
}

function renderPildoras() {
  const d = day(); const p = cultById(d.cultureId) || CULTURE[0]; const C = CULT_CATS[p.cat];
  const n = readCount(); const due = S.dueCards();
  const cards = Object.entries(state.cards || {});
  const strong = cards.filter(([, c]) => c.box >= 3).length;
  $('#apr').innerHTML = `

    ${due.length ? `
    <button class="review-card" data-action="review">
      <span class="rv-ic">${icon('refresh')}</span>
      <div><b>${due.length} ${due.length === 1 ? 'ficha' : 'fichas'} por repasar</b><small>Un minuto. Así lo que lees no se te olvida.</small></div>${icon('chev', 'chev')}
    </button>` : ''}

    <button class="pill-today c-${C.color}" data-action="open-culture" data-id="${p.id}">
      <span class="pt-top"><span class="pt-cat">${icon(C.icon)} ${C.name}</span><span>${d.cultureDone ? '✓ Leída hoy' : `+${XP.culture} XP`}</span></span>
      <small>Píldora de hoy</small>
      <b>${esc(p.title)}</b>
      <span class="pt-hook">${esc(p.hook)}</span>
      ${d.cultureWhy === 'balance' ? `<span class="pt-why">${icon('compass')} Para ser más completo: es el tema que menos has explorado</span>` : d.cultureWhy === 'like' ? `<span class="pt-why">${icon('heart')} Porque te interesa ${C.name.toLowerCase()}</span>` : ''}
      <span class="pt-cta">${d.cultureDone ? 'Releer' : `Leer · ${readingMinutes(p)} min`} ${icon('chev')}</span>
    </button>

    <h3 class="sec">Explora por temas</h3>
    <div class="cult-grid">
      ${Object.entries(CULT_CATS).map(([id, c]) => { const all = CULTURE.filter(x => x.cat === id); const r = all.filter(x => state.read?.[x.id]).length; return `
        <button class="cult-cat c-${c.color}" data-action="cult-cat" data-id="${id}">
          <span class="cc-ic">${icon(c.icon)}</span><b>${c.name}</b><small>${r}/${all.length}</small>
        </button>`; }).join('')}
    </div>

    ${Object.keys(state.flags || {}).length ? `<div class="flags-box">${icon('bulb')}<div><b>Marcadas para revisar</b><p>${Object.keys(state.flags).map(id => esc(cultById(id)?.title || id)).join(' · ')}</p></div></div>` : ''}

    <details class="fold"><summary><h3 class="sec">Tu memoria <span class="count">${n}/${CULTURE.length}</span></h3>${icon('chev', 'chev')}</summary>
    <section class="card memory-card">
      <div class="mem-stats">
        <div><b>${cards.length}</b><small>fichas</small></div>
        <div><b>${strong}</b><small>asentadas</small></div>
        <div><b>${due.length}</b><small>para hoy</small></div>
      </div>
      <details class="why-works"><summary>${icon('bulb')} ¿Por qué funciona?</summary>
        <p>Olvidamos la mayor parte de lo que leemos en pocos días si no volvemos a ello. Tres técnicas lo cambian: <b>explicarlo con tus palabras</b> (técnica Feynman), <b>responder preguntas en lugar de releer</b> (práctica de recuperación) y <b>repasar a intervalos crecientes</b>: 1, 3, 7, 16 y 35 días. Cada vez que aciertas, la ficha se asienta y el siguiente repaso se aleja.</p>
      </details>
    </section>

    ${(state.oral || []).length ? (() => {
      const o = state.oral; const last = o.slice(-5); const prev = o.slice(-10, -5);
      const avg = (l, k) => l.length ? l.reduce((s, x) => s + (x[k] || 0), 0) / l.length : 0;
      const fNow = avg(last, 'perMin'), fBefore = avg(prev, 'perMin');
      return `<section class="card oral-card">
        <div class="row between"><b>${icon('wave')} Tu expresión oral</b><span class="muted small">${o.length} ${o.length === 1 ? 'vez' : 'veces'} contado en voz alta</span></div>
        <div class="mem-stats">
          <div><b>${Math.round(avg(last, 'wpm')) || '—'}</b><small>palabras/min</small></div>
          <div><b>${fNow.toFixed(1)}</b><small>muletillas/min</small></div>
          <div><b>${fmtSecs(avg(last, 'secs'))}</b><small>duración media</small></div>
        </div>
        <p class="muted small" style="margin-top:8px">${prev.length ? (fNow < fBefore ? `Vas a mejor: usas menos muletillas que antes (${fBefore.toFixed(1)} por minuto).` : fNow > fBefore ? 'Últimamente usas más muletillas. Prueba a hacer una pausa en su lugar.' : 'Te mantienes estable.') : 'Cuenta unas cuantas píldoras más en voz alta para ver tu evolución.'} Un ritmo natural ronda las 120-160 palabras por minuto.</p>
      </section>`; })() : ''}

    ${cards.length ? `
    <h3 class="sec">Mis fichas</h3>
    <div class="fichas">
      ${cards.sort((a, b) => (state.read[b[0]] || 0) - (state.read[a[0]] || 0)).map(([id, c]) => { const q = cultById(id); if (!q) return ''; const CC = CULT_CATS[q.cat]; return `
        <button class="ficha" data-action="open-card" data-id="${id}">
          <span class="fi-ic c-${CC.color}">${icon(CC.icon)}</span>
          <span class="fi-txt"><b>${esc(q.title)}</b><small>${BOX_LABEL[c.box]} · ${c.due <= todayKey() ? 'repasar hoy' : `próximo repaso ${fmtShort(fromKey(c.due))}`}</small></span>
          <span class="fi-dots">${[0, 1, 2, 3, 4].map(i => `<i class="${i < c.box ? 'on' : ''}"></i>`).join('')}</span>
        </button>`; }).join('')}
    </div>` : ''}

    </details>`;
}
/* ── Biblioteca personal ── */
let aprTab = 'pildoras', libFilter = 'toread';
const LIB_STATUS = { toread: 'Por leer', reading: 'Leyendo', read: 'Leído' };
const bookKey = b => 'b:' + b.title;
function libraryItems() {
  const st = state.bookStatus || {};
  const builtin = BOOKS.map(b => ({ id: bookKey(b), title: b.title, author: b.author, why: b.why, by: '', builtin: true, cat: b.cat, status: '', ...(st[bookKey(b)] || {}) }));
  return [...(state.library || []), ...builtin];
}
const bookById = id => libraryItems().find(b => b.id === id);
function setBook(id, patch) {
  const own = (state.library || []).find(b => b.id === id);
  if (own) Object.assign(own, patch);
  else { state.bookStatus = state.bookStatus || {}; state.bookStatus[id] = { ...(state.bookStatus[id] || {}), ...patch }; }
  save(true);
}

function renderLibrary() {
  const all = libraryItems();
  const counts = { toread: all.filter(b => b.status === 'toread').length, reading: all.filter(b => b.status === 'reading').length, read: all.filter(b => b.status === 'read').length };
  const list = libFilter === 'sug' ? all.filter(b => b.builtin && !b.status) : all.filter(b => b.status === libFilter);
  $('#apr').innerHTML = `
    <button class="btn3d full" data-action="lib-add">${icon('plus')} Añadir un libro</button>
    <div class="lib-stats">
      <div><b>${counts.read}</b><small>leídos</small></div>
      <div><b>${counts.reading}</b><small>leyendo</small></div>
      <div><b>${counts.toread}</b><small>por leer</small></div>
    </div>
    <div class="chips">
      ${[['toread', 'Por leer'], ['reading', 'Leyendo'], ['read', 'Leídos'], ['sug', 'Sugerencias de Areté']].map(([k, l]) => `<button class="chip ${libFilter === k ? 'on' : ''}" data-action="lib-filter" data-f="${k}">${l}</button>`).join('')}
    </div>
    <div class="books">
      ${list.length ? list.map(b => `
        <button class="book lib-book" data-action="lib-open" data-id="${esc(b.id)}">
          <span class="b-spine ${b.builtin ? `c-${NODE_COLOR[b.cat]}` : 'c-brand'}"></span>
          <div>
            <b>${esc(b.title)}</b><small>${esc(b.author || 'Autor desconocido')}</small>
            ${b.by ? `<span class="by-pill">${icon('user')} Te lo recomendó ${esc(b.by)}</span>` : ''}
            ${b.status === 'read' && b.rating ? `<span class="stars">${'★'.repeat(b.rating)}${'☆'.repeat(5 - b.rating)}</span>` : ''}
            ${libFilter === 'sug' ? `<p>${esc(b.why)}</p>` : ''}
          </div>
          ${b.status ? `<span class="st-pill st-${b.status}">${LIB_STATUS[b.status]}</span>` : ''}
        </button>`).join('')
      : `<div class="empty">${icon('book')}<p>${libFilter === 'read' ? 'Cuando termines un libro, márcalo como leído y aparecerá aquí.' : libFilter === 'sug' ? 'Ya has añadido todas las sugerencias a tu biblioteca.' : 'Nada por aquí todavía. Añade un libro o mira las sugerencias de Areté.'}</p></div>`}
    </div>`;
}

function openBook(id) {
  const b = bookById(id); if (!b) return;
  openModal(`
    <h2>${esc(b.title)}</h2>
    <p class="muted">${esc(b.author || 'Autor desconocido')}</p>
    ${b.by ? `<span class="by-pill" style="margin-top:8px">${icon('user')} Te lo recomendó ${esc(b.by)}</span>` : ''}
    ${b.why ? `<p style="margin-top:12px">${esc(b.why)}</p>` : ''}
    <label class="field-label">¿En qué punto estás?</label>
    <div class="seg3 lib-seg">${Object.entries(LIB_STATUS).map(([k, l]) => `<button class="${b.status === k ? 'on' : ''}" data-action="lib-status" data-id="${esc(id)}" data-v="${k}">${l}</button>`).join('')}</div>
    <div id="lib-rate" ${b.status === 'read' ? '' : 'hidden'}>
      <label class="field-label">¿Qué te pareció?</label>
      <div class="rate">${[1, 2, 3, 4, 5].map(n => `<button class="${(b.rating || 0) >= n ? 'on' : ''}" data-action="lib-rate" data-id="${esc(id)}" data-v="${n}">★</button>`).join('')}</div>
    </div>
    <label class="field-label">Tus notas</label>
    <textarea data-libnote="${esc(id)}" rows="4" placeholder="Por qué te lo recomendaron, qué te enseñó, frases que quieres recordar…">${esc(b.myNote || b.note || '')}</textarea>
    <div class="sheet-actions">
      <button class="btn3d" data-action="close-modal">Hecho</button>
      ${b.builtin ? '' : `<button class="btn danger" data-action="lib-delete" data-id="${esc(id)}">${icon('trash')} Quitar de mi biblioteca</button>`}
    </div>`);
}

function openAddBook() {
  openModal(`
    <h2>Añadir un libro</h2>
    <label class="field-label" for="lib-title">Título</label>
    <input type="text" id="lib-title" placeholder="Por ejemplo: El hombre en busca de sentido">
    <label class="field-label" for="lib-author">Autor <span class="muted">(opcional)</span></label>
    <input type="text" id="lib-author" placeholder="Viktor Frankl">
    <label class="field-label" for="lib-by">¿Quién te lo recomendó? <span class="muted">(opcional)</span></label>
    <input type="text" id="lib-by" placeholder="Un amigo, tu madre, un pódcast…">
    <label class="field-label" for="lib-note">¿Por qué? <span class="muted">(opcional)</span></label>
    <textarea id="lib-note" rows="3" placeholder="Lo que te dijeron sobre él"></textarea>
    <label class="field-label">Estado</label>
    <div class="seg3 lib-seg" id="lib-new-status">${Object.entries(LIB_STATUS).map(([k, l]) => `<button class="${k === 'toread' ? 'on' : ''}" data-action="lib-new-status" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="sheet-actions"><button class="btn3d" data-action="lib-save">${icon('check')} Guardar en mi biblioteca</button></div>`);
  setTimeout(() => $('#lib-title')?.focus(), 80);
}

function quizHTML(p, key, qi, label = 'Pregunta de repaso') {
  const Q = p.quiz[qi]; const ans = flow.qa[key];
  return `
    <div class="eyebrow">${label}</div>
    <h2 class="step-title">${esc(Q.q)}</h2>
    <div class="options">
      ${Q.opts.map((o, i) => { const st = ans == null ? '' : i === Q.a ? 'right' : i === ans ? 'wrong' : 'dim'; return `
        <button class="option simple quiz-opt ${st}" data-action="quiz" data-key="${key}" data-i="${i}" data-a="${Q.a}"><span class="opt-txt"><b>${esc(o)}</b></span></button>`; }).join('')}
    </div>
    <div class="quiz-why ${ans == null ? '' : 'open'}" id="why-${key}">
      <b>${ans === Q.a ? '¡Correcto!' : 'Casi.'}</b> ${esc(Q.why)}
    </div>`;
}

function cultureFlow(id) {
  const p = cultById(id); if (!p) return;
  const d = day(); const isDaily = id === d.cultureId; const firstRead = !state.read?.[id];
  const C = CULT_CATS[p.cat];
  const sum = { text: state.summaries?.[id] || '', mode: state.oralDefault || 'write' };
  openFlow({
    target: sum, color: C.color, qa: {},
    steps: [
      { html: () => `
          <article class="reading">
            <span class="theme-pill c-${C.color}">${icon(C.icon)} ${C.name} · ${readingMinutes(p)} min</span>
            <h1 class="r-title">${esc(p.title)}</h1>
            <p class="r-hook">${esc(p.hook)}</p>
            ${p.sections.map(s => `<h3 class="r-h">${esc(s.h)}</h3>${s.p.map(par => `<p>${esc(par)}</p>`).join('')}`).join('')}
            <p class="r-end">${icon('bulb')} Ahora, sin volver a mirar, cuéntalo con tus palabras. Es lo que hace que se quede.</p>
          </article>`, cta: 'Ya lo he leído' },
      { html: () => `
          <div class="eyebrow">Técnica Feynman</div>
          <h2 class="step-title">Explícalo con tus palabras</h2>
          <div class="seg2 mode-seg">
            <button class="${sum.mode !== 'voice' ? 'on' : ''}" data-action="sum-mode" data-m="write">${icon('pen')} Escribirlo</button>
            <button class="${sum.mode === 'voice' ? 'on' : ''}" data-action="sum-mode" data-m="voice">${icon('wave')} Contarlo en voz alta</button>
          </div>
          ${sum.mode === 'voice' ? `
            <p class="step-sub">Sin mirar el texto, cuéntalo en voz alta como si se lo explicaras a un amigo: de qué va, lo más importante y por qué te llama la atención. Uno o dos minutos.</p>
            <div class="oral-box">
              <button class="mic-btn ${oralSession ? 'rec' : ''}" data-action="oral-toggle"><span class="mic-dot"></span><b>${oralSession ? 'He terminado' : 'Empezar a contarlo'}</b></button>
              <span class="oral-time" id="oral-time">${oralSession ? fmtSecs((Date.now() - oralSession.start) / 1000) : ''}</span>
            </div>
            ${Oral.canRecognize() ? '' : `<p class="oral-hint">${icon('bulb')} Al empezar se abrirá el teclado: toca el <b>micrófono del teclado</b> y habla. Cuando acabes, pulsa «He terminado». Tu iPhone transcribe lo que dices.</p>`}`
          : '<p class="step-sub">Sin mirar el texto, cuéntalo en dos o tres frases como si se lo explicaras a un amigo. No importa que no sea perfecto: el esfuerzo de recordar es lo que fija la memoria.</p>'}
          <textarea class="tall" data-fbind="text" ${sum.mode === 'voice' ? '' : 'autofocus'} placeholder="${sum.mode === 'voice' ? 'Aquí aparecerá lo que digas. Puedes corregirlo después.' : 'Lo más importante es que…'}">${esc(sum.text)}</textarea>
          <div id="oral-stats">${sum.mode === 'voice' && sum.oral ? oralStatsHTML(sum.oral) : ''}</div>
          ${sum.mode === 'voice' && Oral.canRecord() ? `<button class="link" data-action="oral-record">${icon('wave')} ${recording ? 'Parar la grabación' : 'Grabarme para escucharme'}</button><audio id="oral-audio" controls ${sum.audio ? '' : 'hidden'} src="${sum.audio || ''}"></audio>` : ''}
          <p class="muted small" id="charcount">${(sum.text || '').trim().length >= 25 ? '✓ Perfecto' : 'Unas pocas frases bastan'}</p>
          <button class="btn full ai-btn" data-action="ai-feynman" data-id="${p.id}">${icon('spark')} ${AI.aiOn() ? 'Revisar con mi mentor IA' : 'Comprobar mi resumen'}</button>
          <div id="ai-box">${state.summaryFb?.[p.id] && state.summaries?.[p.id] === sum.text ? feedbackHTML(state.summaryFb[p.id]) : ''}</div>`,
        valid: () => (sum.text || '').trim().length >= 25 },
      ...p.quiz.map((_, qi) => ({ html: () => quizHTML(p, `q${qi}`, qi, `Pregunta ${qi + 1} de ${p.quiz.length}`), valid: () => flow.qa[`q${qi}`] != null })),
      { html: () => `
          <div class="talk">
            <div class="keys-card"><b>${icon('check')} Ideas clave</b><ol>${p.keys.map(k => `<li>${esc(k)}</li>`).join('')}</ol></div>
            <div class="life-card">${icon('heart')}<div><b>Para tu vida</b><p>${esc(p.life)}</p></div></div>
            <div class="talk-card">${icon('spark')}<div><b>Para conversar</b><p>${esc(p.talk)}</p></div></div>
            <div class="more-card">${icon('book')}<div><b>Si quieres saber más</b><p>${esc(p.more)}</p></div></div>
            <div class="interest"><b>¿Te ha interesado?</b><div class="seg3">${[[2, '👍 Mucho'], [0, '😐 Normal'], [-1, '👎 Poco']].map(([v, l]) => `<button class="${state.interestVotes?.[p.id]?.v === v ? 'on' : ''}" data-action="interest" data-id="${p.id}" data-cat="${p.cat}" data-v="${v}">${l}</button>`).join('')}</div><small class="muted">Así aprendo qué temas te gustan.</small></div>
            <p class="muted small center">${icon('refresh')} Te la volveré a preguntar mañana, y luego cada vez más espaciado.</p>
            <button class="link flag-link" data-action="flag-pill" data-id="${p.id}">${state.flags?.[p.id] ? '✓ Marcada para revisar' : '¿Algo no te cuadra? Márcalo para revisarlo'}</button>
          </div>`, cta: isDaily && !d.cultureDone ? 'Completar' : 'Terminar' },
    ],
    onDone: () => {
      state.summaries = state.summaries || {}; state.summaries[id] = (sum.text || '').trim();
      if (sum.mode === 'voice' && sum.oral) { state.oral = state.oral || []; state.oral.push({ date: todayKey(), pill: id, ...sum.oral }); state.oral = state.oral.slice(-60); }
      if (firstRead) {
        state.quizStats = state.quizStats || {}; const qs = state.quizStats[p.cat] = state.quizStats[p.cat] || { ok: 0, total: 0 };
        p.quiz.forEach((Q, qi) => { qs.total++; if (flow.qa[`q${qi}`] === Q.a) qs.ok++; });
      }
      const markRead = () => { state.read = state.read || {}; if (!state.read[id]) state.read[id] = Date.now(); S.addCard(id); };
      if (isDaily && !d.cultureDone) {
        completeMission(() => { markRead(); d.cultureDone = true; }, { wasDone: false, title: '¡Un poco más sabio!', icon: C.icon, color: C.color });
      } else {
        if (firstRead) { markRead(); state.bonusXP = (state.bonusXP || 0) + XP.read; }
        save(true); closeFlow();
        toast(firstRead ? `Píldora leída · +${XP.read} XP` : 'Buen repaso');
        { const nb = S.checkAchievements(); setTimeout(() => showBadges(nb), 1600); }
      }
    },
  });
}

// Repaso espaciado: una pregunta por ficha, y tras responder ves tu propio resumen
function reviewFlow(ids, daily = false) {
  const list = ids.map(cultById).filter(Boolean);
  if (!list.length) { toast('No tienes fichas para repasar hoy'); return; }
  const qIdx = list.map(p => (state.cards?.[p.id]?.reps || 0) % p.quiz.length);
  const d = day();
  openFlow({
    target: state, color: 'teal', qa: {},
    steps: [
      ...list.map((p, i) => ({
        html: () => `
          <span class="theme-pill c-${CULT_CATS[p.cat].color}">${icon(CULT_CATS[p.cat].icon)} ${esc(p.title)}</span>
          ${quizHTML(p, `r${i}`, qIdx[i], `Repaso ${i + 1} de ${list.length}`)}
          <div class="recall ${flow.qa[`r${i}`] == null ? '' : 'open'}" id="recall-r${i}">
            ${state.summaries?.[p.id] ? `<small>Lo que escribiste:</small><p>«${esc(state.summaries[p.id])}»</p>` : `<small>Idea clave:</small><p>${esc(p.keys[0])}</p>`}
          </div>`,
        valid: () => flow.qa[`r${i}`] != null })),
      { html: () => {
          const ok = list.filter((p, i) => flow.qa[`r${i}`] === p.quiz[qIdx[i]].a).length;
          return `<div class="celebrate small"><div class="burst c-teal">${icon(ok === list.length ? 'trophy' : 'brain')}</div>
            <h2>${ok} de ${list.length}</h2>
            <p class="muted">${ok === list.length ? 'Todo asentado. Estas fichas no volverán hasta dentro de unos días.' : 'Las que has fallado volverán mañana. Fallar también es parte de aprender: refuerza la memoria.'}</p></div>`; },
        cta: daily && !d.reviewDone ? 'Completar' : 'Terminar' },
    ],
    onDone: () => {
      list.forEach((p, i) => S.reviewAnswer(p.id, flow.qa[`r${i}`] === p.quiz[qIdx[i]].a));
      if (daily && !d.reviewDone) completeMission(() => { d.reviewDone = true; }, { wasDone: false, title: '¡Memoria entrenada!', icon: 'brain', color: 'teal' });
      else {
        const ok = list.filter((p, i) => flow.qa[`r${i}`] === p.quiz[qIdx[i]].a).length;
        state.bonusXP = (state.bonusXP || 0) + ok * XP.review; save(true); closeFlow();
        toast(`Repaso hecho · +${ok * XP.review} XP`);
      }
    },
  });
}

function openCard(id) {
  const p = cultById(id); const c = state.cards?.[id]; if (!p) return; const C = CULT_CATS[p.cat];
  openModal(`
    <span class="theme-pill c-${C.color}">${icon(C.icon)} ${C.name}</span>
    <h2 style="margin-top:10px">${esc(p.title)}</h2>
    ${c ? `<p class="muted small">${BOX_LABEL[c.box]} · repasada ${c.reps} ${c.reps === 1 ? 'vez' : 'veces'}</p>` : ''}
    ${state.summaries?.[id] ? `<div class="recall open"><small>Tu resumen:</small><p>«${esc(state.summaries[id])}»</p></div>` : ''}
    <div class="keys-card" style="margin-top:14px"><b>${icon('check')} Ideas clave</b><ol>${p.keys.map(k => `<li>${esc(k)}</li>`).join('')}</ol></div>
    <div class="talk-card" style="margin-top:12px">${icon('spark')}<div><b>Para conversar</b><p>${esc(p.talk)}</p></div></div>
    <div class="sheet-actions"><button class="btn3d" data-action="open-culture" data-id="${id}">${icon('book')} Releer la píldora</button></div>`);
}

function openCultCat(cat) {
  const c = CULT_CATS[cat]; const d = day();
  openModal(`
    <span class="theme-pill c-${c.color}">${icon(c.icon)} ${c.name}</span>
    <h2 style="margin-top:10px">Píldoras de ${c.name.toLowerCase()}</h2>
    <div class="options" style="margin-top:14px">
      ${CULTURE.filter(x => x.cat === cat).map(p => `
        <button class="option simple ${state.read?.[p.id] ? 'is-done' : ''}" data-action="open-culture" data-id="${p.id}">
          <span class="opt-txt"><b>${esc(p.title)}</b><small>${state.read?.[p.id] ? '✓ Leída' : p.id === d.cultureId ? 'Píldora de hoy' : esc(p.hook)}</small></span>${icon('chev', 'chev')}
        </button>`).join('')}
    </div>`);
}

/* ═════════════ HERRAMIENTAS · Momentos difíciles ═════════════ */
let feeling = '', pfilter = 'all', practicesOpen = false;
function renderHerramientas() {
  const d = day();
  const tools = feeling ? TOOLS.filter(t => t.for.includes(feeling)) : TOOLS;
  const list = PRACTICES.filter(p => pfilter === 'all' || p.cat === pfilter);
  view.innerHTML = `
    <section class="page-head"><h1>Herramientas</h1><p class="muted">Respira: no tienes que resolverlo todo ahora.</p></section>

    <button class="sos-card" data-action="sos-breath">
      <span class="sos-ic">${icon('wave')}</span>
      <div><b>Respira un minuto</b><small>Antes de nada, calma el cuerpo.</small></div>${icon('chev', 'chev')}
    </button>

    <h3 class="sec">¿Qué sientes ahora?</h3>
    <div class="feel-grid">
      ${FEELINGS.map(f => `<button class="feel ${feeling === f.id ? 'on' : ''}" data-action="feeling" data-id="${f.id}"><span>${f.emoji}</span><small>${f.label}</small></button>`).join('')}
    </div>

    <h3 class="sec">${feeling ? 'Te pueden ayudar' : 'Ejercicios guiados'}</h3>
    <div class="tools">
      ${tools.map(t => `
        <button class="tool" data-action="open-tool" data-id="${t.id}">
          <span class="p-ic c-${t.color}">${icon(t.icon)}</span>
          <span class="p-txt"><b>${esc(t.title)}</b><small>${esc(t.intro)}</small><em>${t.minutes} min</em></span>
        </button>`).join('')}
    </div>
    ${feeling ? `<button class="btn full" data-action="feeling" data-id="${feeling}" style="margin-top:10px">Ver todas las herramientas</button>` : ''}

    <details class="fold" ${practicesOpen ? 'open' : ''}><summary><h3 class="sec">Prácticas guiadas <span class="count">${PRACTICES.length}</span></h3>${icon('chev', 'chev')}</summary>
    <div class="chips">
      ${[['all', 'Todas'], ...Object.entries(CATEGORIES)].map(([id, n]) => `<button class="chip ${pfilter === id ? 'on' : ''}" data-action="pfilter" data-f="${id}">${n}</button>`).join('')}
    </div>
    <div class="practices">
      ${list.map(p => { const done = d.practices.includes(p.id); return `
        <button class="practice ${done ? 'is-done' : ''}" data-action="open-practice" data-id="${p.id}">
          <span class="p-ic c-${NODE_COLOR[p.cat]}">${icon(done ? 'check' : p.breath ? 'wave' : p.minutes ? 'timer' : 'pen')}</span>
          <span class="p-txt"><b>${esc(p.title)}</b><small>${p.minutes ? `${p.minutes} min` : 'Escritura'} · ${CATEGORIES[p.cat]}</small></span>
          ${icon('chev', 'chev')}
        </button>`; }).join('')}
    </div>
    </details>

    <div class="crisis">${icon('heart')}<p>Si sientes que no puedes más o piensas en hacerte daño, no estás solo: llama al <b>024</b> (España, gratuito, 24 horas) o al <b>112</b> si es una emergencia.</p></div>`;
}

function toolFlow(id) {
  const t = TOOLS.find(x => x.id === id); if (!t) return;
  const data = { scores: [], answers: [] };
  openFlow({
    target: data, color: t.color,
    steps: [
      { html: () => `
          <div class="step-center">
            <span class="p-ic big c-${t.color}" style="margin:0 auto 14px">${icon(t.icon)}</span>
            <h2 class="step-title">${esc(t.title)}</h2>
            <p class="step-sub">${esc(t.intro)}</p>
            <p class="muted small">${t.minutes} minutos · ${esc(t.src)}</p>
          </div>`, cta: 'Empezar' },
      ...t.steps.map((s, i) => {
        if (s.type === 'scale') return {
          html: () => `
            <h2 class="step-title">${esc(s.q)}</h2>
            <p class="step-sub">0 = nada · 10 = muchísimo</p>
            <div class="scale">${Array.from({ length: 11 }, (_, v) => `<button class="${data.scores[i] === v ? 'on' : ''}" data-action="tscale" data-i="${i}" data-v="${v}" style="--h:${v * 10}">${v}</button>`).join('')}</div>`,
          valid: () => data.scores[i] != null };
        if (s.type === 'info') return {
          html: () => `
            <div class="step-center">
              <div class="info-ring ${s.seconds ? 'run' : ''}" style="--s:${s.seconds || 0}s">${icon('wave')}</div>
              <h2 class="step-title">${esc(s.q)}</h2>
              ${s.seconds ? `<p class="muted small">Tómate unos ${s.seconds} segundos.</p>` : ''}
            </div>`, cta: 'Hecho' };
        return {
          html: () => `
            <h2 class="step-title">${esc(s.q)}</h2>
            ${s.hint ? `<p class="step-sub">${esc(s.hint)}</p>` : ''}
            <textarea class="tall" data-tans="${i}" autofocus placeholder="Escribe aquí…">${esc(data.answers[i] || '')}</textarea>`,
          valid: () => filled(data.answers[i]) };
      }),
    ],
    onDone: () => {
      const sc = t.steps.map((s, i) => s.type === 'scale' ? data.scores[i] : null).filter(v => v != null);
      const before = sc[0], after = sc.at(-1);
      const body = t.steps.map((s, i) => s.type === 'text' && filled(data.answers[i]) ? `${s.q}\n${data.answers[i].trim()}` : '').filter(Boolean).join('\n\n')
        + (before != null ? `\n\nMalestar: ${before} → ${after}` : '');
      state.notes.push({ id: Date.now().toString(36), kind: 'tool', toolId: t.id, prompt: t.title, body, before, after, emotions: feeling ? [FEELINGS.find(f => f.id === feeling).label] : [], created: Date.now(), updated: Date.now() });
      save(true);
      const fresh = S.checkAchievements();
      const diff = before - after;
      flow.celebrated = false;
      $('#flow').innerHTML = `
        <div class="flow-body celebrate">
          <div class="burst c-${t.color}">${icon(diff > 0 ? 'heart' : 'spark')}</div>
          <h1>${diff > 0 ? 'Bien hecho' : 'Gracias por parar'}</h1>
          ${before != null ? `<div class="before-after"><div><small>Antes</small><b>${before}</b></div>${icon('chev')}<div><small>Ahora</small><b>${after}</b></div></div>` : ''}
          <p class="muted" style="max-width:340px">${diff >= 3 ? 'Tu malestar ha bajado bastante. Recuerda esta herramienta: funciona contigo.'
            : diff > 0 ? 'Ha bajado un poco. A veces eso es todo lo que hace falta para dar el siguiente paso.'
            : 'No siempre baja enseguida, y está bien. Has dado un paso: mirarlo de frente. Si sigue pesando, habla con alguien de confianza.'}</p>
          <p class="small muted" style="margin-top:12px">${icon('pen')} Guardado en tu diario (Pensar).</p>
        </div>
        <footer class="flow-foot"><button class="btn3d" data-action="flow-close">Cerrar</button></footer>`;
      flow.badges = fresh;
      sfx.success();
    },
  });
}

function openModal(html) { $('#modal-body').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { stopTimer(); $('#modal').hidden = true; if (tab === 'herramientas') renderHerramientas(); if (tab === 'aprender') renderAprender(); }

function openPractice(id) {
  const p = byId(PRACTICES, id); if (!p) return;
  const d = day(); const done = d.practices.includes(id);
  openModal(`
    <span class="p-ic big c-${NODE_COLOR[p.cat]}">${icon(p.breath ? 'wave' : p.minutes ? 'timer' : 'pen')}</span>
    <h2>${esc(p.title)}</h2>
    <p class="muted">${esc(p.intro)}</p>
    <ol class="steps">${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <p class="src">${esc(p.src)}</p>
    ${p.journal ? `<label class="field-label">Tu reflexión</label><textarea data-pnote="${p.id}" rows="4" placeholder="Escribe aquí…">${esc(d.practiceNotes?.[id] || '')}</textarea>` : ''}
    <div class="sheet-actions">
      ${p.minutes ? `<button class="btn3d" data-action="start-timer" data-id="${p.id}">${icon('timer')} Empezar · ${p.minutes} min</button>` : ''}
      <button class="${p.minutes ? 'btn' : 'btn3d'}" data-action="mark-practice" data-id="${p.id}" ${done ? 'disabled' : ''}>${done ? '✓ Hecha hoy' : 'Marcar como hecha'}</button>
    </div>`);
}
function markPractice(id) {
  const d = day(); if (d.practices.includes(id)) return;
  const lvB = S.levelInfo().lvl;
  d.practices.push(id); save(true);
  sfx.success(); haptic(20);
  toast(`Práctica completada · +${XP.practice} XP · entrenas ${P.areaName({ pr1: 'serenidad', pr2: 'juicio', pr3: 'juicio', pr4: 'juicio', pr5: 'proposito', pr6: 'conexion', pr7: 'serenidad', pr8: 'serenidad', pr9: 'presencia', pr10: 'presencia', pr11: 'conexion', pr12: 'serenidad', pr13: 'juicio', pr14: 'autocompasion', pr15: 'proposito', pr16: 'proposito' }[id] || '').toLowerCase()}`);
  if (S.levelInfo().lvl > lvB) { confetti(); setTimeout(() => toast(`¡Nivel ${S.levelInfo().lvl}: ${S.levelInfo().title}!`), 1500); }
  { const nb = S.checkAchievements(); setTimeout(() => showBadges(nb), 2800); }
  renderHud();
}

/* ── Temporizador ── */
let timer = null;
function startTimer(id) {
  const p = typeof id === 'object' ? id : byId(PRACTICES, id); if (!p) return;
  stopTimer();
  const total = p.minutes * 60;
  const phases = p.breath ? [['Inhala', p.breath[0], 1], ['Sostén', p.breath[1], 1], ['Exhala', p.breath[2], .55], ['Sostén', p.breath[3], .55]].filter(x => x[1] > 0) : null;
  const cycle = phases ? phases.reduce((a, x) => a + x[1], 0) : 0;
  const guide = GUIDED[p.id];
  timer = { left: total, running: true, last: -1, step: -1 };
  $('#modal-body').innerHTML = `
    <h2>${esc(p.title)}</h2>
    <div class="timer ${guide ? 'guided' : ''}">
      <div class="breath-wrap"><div class="breath ${phases ? '' : 'idle'}" id="breath"></div></div>
      ${guide ? `<div class="g-steps">${guide.map((_, i) => `<i data-g="${i}"></i>`).join('')}</div><p class="g-text" id="gtext"></p>` : ''}
      <div class="t-phase" id="tphase">${phases ? '' : guide ? '' : 'Respira. Vuelve al presente.'}</div>
      <div class="t-time" id="ttime"></div>
    </div>
    ${guide && window.speechSynthesis ? `<label class="switch-row voice-row"><span>${icon('wave')} Voz guía</span><input type="checkbox" id="voice-toggle" ${state.voiceGuide !== false ? 'checked' : ''}><i></i></label>` : ''}
    <div class="sheet-actions"><button class="btn" data-action="pause-timer">Pausa</button><button class="btn" data-action="close-modal">Terminar</button></div>`;
  const tick = () => {
    if (!timer) return;
    const el = total - timer.left;
    $('#ttime').textContent = `${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, '0')}`;
    if (phases) {
      let t = el % cycle, idx = 0;
      while (t >= phases[idx][1]) { t -= phases[idx][1]; idx++; }
      const [label, secs, scale] = phases[idx];
      $('#tphase').textContent = `${label} · ${secs - t}`;
      if (idx !== timer.last) { const b = $('#breath'); b.style.transitionDuration = `${secs}s`; b.style.transform = `scale(${scale})`; timer.last = idx; }
    }
    if (guide) {
      let gi = 0; guide.forEach(([t], i) => { if (el >= t) gi = i; });
      if (gi !== timer.step) {
        timer.step = gi;
        const g = $('#gtext'); g.textContent = guide[gi][1]; g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop');
        $$('[data-g]').forEach(x => x.classList.toggle('on', +x.dataset.g <= gi));
        if (gi > 0) sfx.chime();
        if (state.voiceGuide !== false) speak(guide[gi][1]);
      }
    }
    if (timer.left <= 0) {
      stopTimer(); sfx.bell(); if (p.id !== 'sos') markPractice(p.id);
      $('#modal-body').innerHTML = `<div class="celebrate small"><div class="burst c-green">${icon('check')}</div><h2>Práctica completada</h2><p class="muted">Lleva esta calma contigo al resto del día.</p></div><div class="sheet-actions"><button class="btn3d" data-action="close-modal">Continuar</button></div>`;
      return;
    }
    if (timer.running) timer.left--;
  };
  tick(); timer.iv = setInterval(tick, 1000);
}
function stopTimer() { if (timer) { clearInterval(timer.iv); timer = null; } stopSpeaking(); }

/* ═════════════ PERFIL ═════════════ */
// Tema: claro por defecto; «Como el iPhone» sigue el modo oscuro del sistema
function applyTheme() {
  const t = state.theme || 'light';
  if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    const dark = t === 'dark' || (t === 'auto' && m.media.includes('dark'));
    m.content = dark ? '#11121a' : '#f6f6fb';
  });
}
applyTheme();
function renderPerfil() {
  const lv = S.levelInfo(), st = S.streaks(), s = S.stats(), xp = S.totalXP();
  const today = S.appNow(); today.setHours(0, 0, 0, 0);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() - 6 + i);
    const r = state.days[keyOf(d)];
    return { lbl: d.toLocaleDateString('es-ES', { weekday: 'narrow' }), on: r && S.isActive(r), perfect: r && S.isPerfect(r), today: i === 6 };
  });
  view.innerHTML = `
    ${Cloud.cloudConfigured() && !Cloud.onHome() ? accountHTML() : ''}
    ${areteHTML()}

    <h3 class="sec">Cómo te sientes (test)</h3>
    <section class="card map-card">
      ${state.profile.assessed ? `
        ${testEvolutionHTML()}
        <div class="area-list">${S.rankedAreas().reverse().map(a => `
          <div class="vrow"><span class="opt-ic c-${AREAS[a].color}">${icon(AREAS[a].icon)}</span>
            <div><div class="row between"><b>${AREAS[a].name}</b><span class="muted small">${deltaHTML(a)}${S.score(a)}</span></div>
            <div class="bar"><i class="c-${AREAS[a].color}" style="width:${S.score(a)}%"></i></div></div></div>`).join('')}</div>
        <div class="row wrap" style="margin-top:14px"><button class="btn" data-action="show-map">${icon('map')} Ver análisis</button><button class="btn" data-action="assess">${icon('refresh')} Repetir test</button></div>`
      : `<p class="muted">Haz el test para descubrir tus fortalezas y tus áreas de crecimiento.</p><button class="btn3d full" style="margin-top:12px" data-action="assess">${icon('compass')} Hacer el test</button>`}
    </section>

    <section class="card">
      <div class="row between"><h3>Esta semana</h3><span class="streak-big ${st.todayOk ? 'on' : ''}">${icon('flame')} ${st.cur} ${st.cur === 1 ? 'día' : 'días'}</span></div>
      <div class="week">${week.map(w => `<div class="wd ${w.on ? 'on' : ''} ${w.perfect ? 'perfect' : ''} ${w.today ? 'today' : ''}"><span>${w.on ? icon(w.perfect ? 'trophy' : 'flame') : ''}</span><small>${w.lbl}</small></div>`).join('')}</div>
      ${!st.todayOk ? '<p class="muted small" style="margin-top:10px">Completa una misión hoy para mantener tu racha.</p>' : ''}
    </section>

    <details class="fold"><summary><h3 class="sec">Estadísticas</h3>${icon('chev', 'chev')}</summary>
    <div class="stats">
      ${statTile('flame', 'orange', st.best, 'Mejor racha')}
      ${statTile('bolt', 'gold', xp, 'XP total')}
      ${statTile('trophy', 'violet', s.perfect, 'Días perfectos')}
      ${statTile('target', 'green', s.challenges, 'Retos cumplidos')}
      ${statTile('bulb', 'rose', s.reflections, 'Reflexiones')}
      ${statTile('lotus', 'blue', s.practices, 'Prácticas')}
    </div>
    </details>

    <h3 class="sec">Insignias <span class="count">${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length}</span></h3>
    ${badgesSummaryHTML()}

    ${filled(state.profile.dream) || state.profile.values.length || state.profile.notes.length ? `
    <details class="fold"><summary><h3 class="sec">Lo que sé de ti ${state.profile.notes.length ? `<span class="count">${state.profile.notes.length}</span>` : ''}</h3>${icon('chev', 'chev')}</summary>
    <section class="card told">
      ${state.profile.values.length ? `<small class="muted">Lo que más valoras</small><div class="value-grid static">${state.profile.values.map(v => `<span class="chip on">${esc(v)}</span>`).join('')}</div>` : ''}
      ${filled(state.profile.dream) ? `<p class="dream">«${esc(state.profile.dream)}»</p><small class="muted">Lo que quieres que cambie este año</small>` : ''}
      ${state.profile.notes.slice(-8).reverse().map(n => `<div class="told-item"><small>${esc(n.about)}</small><p>${esc(n.text)}</p><span class="theme-pill c-${AREAS[n.area]?.color || 'brand'}">${SHORT[n.area] || ''}</span></div>`).join('')}
    </section></details>` : ''}

    <details class="fold" id="ai-section" ${AI.aiOn() ? '' : 'open'}><summary><h3 class="sec">Mentor con IA</h3>${icon('chev', 'chev')}</summary>
    <section class="card ai-card">
      ${AI.aiOn() ? `
        <div class="row between"><b>${icon('spark')} Activado</b><span class="muted small">${AI.tier().label} · ${state.ai.uses || 0} usos</span></div>
        <label class="field-label">Calidad del mentor</label>
        <div class="tier-grid">${Object.entries(AI.TIERS).map(([k, t]) => `<button class="tier ${AI.tier() === t ? 'on' : ''}" data-action="ai-tier" data-k="${k}"><b>${t.name}${k === 'eco' ? ' · recomendado' : ''}</b><small>${t.label} · ${t.est}</small></button>`).join('')}</div>
        <div class="spend">
          <div><small>Gastado (medido por la app)</small><b>${AI.fmtUSD(state.ai.cost)}</b></div>
          <div><small>Última llamada</small><b>${AI.fmtUSD(state.ai.lastCost)}</b></div>
        </div>
        ${(state.ai.calls || []).length ? `<details class="why-works"><summary>${icon('bolt')} Últimas llamadas</summary>${state.ai.calls.slice(-8).reverse().map(c => `<p class="call-row"><span>${c.date} · ${esc(c.task)} · ${esc(c.model)}</span><b>${AI.fmtUSD(c.cost)}</b></p>`).join('')}</details>` : ''}
        <p class="muted small" style="margin-top:6px">El gasto medido empieza a contar desde esta versión. El importe oficial lo ves en la consola de Anthropic.</p>
        <label class="switch-row"><span>Compartir mis escritos con el mentor</span><input type="checkbox" id="ai-share" ${state.ai.share !== false ? 'checked' : ''}><i></i></label>
        <p class="muted small">Si lo desactivas, el mentor solo verá tus números (áreas, actividad, lecturas), no lo que escribes.</p>
        <div class="ai-links">
          <button class="ai-link" data-action="about">${icon('user')}<span><b>Sobre mí, para mi mentor</b><small>${filled(state.ai.about) ? 'Ya le has contado sobre ti' : 'Cuéntale quién eres y cómo quieres que te trate'}</small></span>${icon('chev', 'chev')}</button>
          <button class="ai-link" data-action="memory">${icon('brain')}<span><b>Lo que recuerda de ti</b><small>${filled(state.ai.memory) ? 'Léelo y corrígelo si hace falta' : 'Empezará a recordar con tu primer consejo'}</small></span>${icon('chev', 'chev')}</button>
          <button class="ai-link" data-action="talk">${icon('spark')}<span><b>Conversación mensual</b><small>${state.ai.talks?.length ? `Última: ${state.ai.talks.at(-1).date}${AI.talkDue() ? ' · toca otra' : ''}` : 'Mirad juntos tu evolución'}</small></span>${icon('chev', 'chev')}</button>
        </div>
        <div class="row wrap" style="margin-top:12px"><button class="btn" data-action="ai-test">${icon('bolt')} Probar conexión</button><button class="btn danger" data-action="ai-remove">${icon('trash')} Quitar clave</button></div>`
      : `
        <p>Con IA, tu mentor <b>revisa tus resúmenes</b>, lee tus reflexiones, detecta lo que tienes abandonado y <b>te recomienda qué hacer</b>. Sin ella, la app usa un modo básico.</p>
        <ol class="steps">
          <li><span>Crea una cuenta y una clave de API en <a href="https://console.anthropic.com/" target="_blank" rel="noopener">console.anthropic.com</a>.</span></li>
          <li><span>Pon un <b>límite de gasto mensual</b> bajo (por ejemplo, 5 $). Cada uso cuesta unos céntimos.</span></li>
          <li><span>Pega aquí la clave. Se guarda solo en este dispositivo.</span></li>
        </ol>
        <input type="password" id="ai-key" placeholder="sk-ant-…" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="btn3d full" style="margin-top:12px" data-action="ai-save">${icon('spark')} Activar mi mentor</button>`}
      <details class="why-works" style="margin-top:12px"><summary>${icon('shield')} Privacidad</summary>
        <p>Las peticiones van directamente de tu iPhone a Anthropic, sin pasar por ningún otro servidor. Solo se envía lo necesario para cada consejo y solo cuando tú lo pides. Según las condiciones de la API de Anthropic, por defecto lo que envías no se usa para entrenar sus modelos. La clave se guarda en este dispositivo y no se incluye en las copias de seguridad; cualquiera con acceso a tu móvil desbloqueado podría verla, por eso conviene ponerle un límite de gasto.</p>
      </details>
    </section>
    </details>

    <h3 class="sec">Ajustes</h3>
    ${Cloud.onHome() ? accountHTML() : ''}
    <section class="card settings">
      <label class="field-label" for="name-input">Tu nombre</label>
      <input type="text" id="name-input" value="${esc(state.name)}" placeholder="¿Cómo quieres que te llame?">
      <label class="switch-row"><span>Sonidos</span><input type="checkbox" id="sound-toggle" ${state.sound ? 'checked' : ''}><i></i></label>
      <label class="field-label">Tema</label>
      <div class="seg3">${[['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Como el iPhone']].map(([k, l]) => `<button class="${(state.theme || 'light') === k ? 'on' : ''}" data-action="set-theme" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="row wrap" style="margin-top:14px">
        <button class="btn" data-action="export">Exportar copia</button>
        <button class="btn" data-action="import">Importar copia</button>
        <button class="btn danger" data-action="reset">Borrar todo</button>
      </div>
      <p class="muted small" style="margin-top:10px">Tus datos se guardan solo en este dispositivo. ${state.lastBackup ? `Última copia: ${fmtShort(state.lastBackup)}.` : '<b>Aún no has hecho ninguna copia.</b>'} En el iPhone puedes guardarla en Archivos o iCloud.</p>
      <p class="muted small center" style="margin-top:14px">Areté · versión ${APP_VERSION}</p>
      <input type="file" id="import-file" accept="application/json" hidden>
    </section>`;
}
const statTile = (ic, c, n, l) => `<div class="stat"><span class="s-ic c-${c}">${icon(ic)}</span><div><b>${n}</b><small>${l}</small></div></div>`;

/* ═════════════ Bienvenida y test ═════════════ */
function likertSteps() {
  return ASSESSMENT.map((it, i) => ({
    html: () => { const nu = flow.nu; const ans = flow.answers[i]; return `
      <div class="eyebrow">Pregunta ${i + 1} de ${ASSESSMENT.length}</div>
      <h2 class="step-title">${esc(it.text)}</h2>
      <div class="options likert">
        ${LIKERT.map((l, v) => `<button class="option simple ${ans === v + 1 ? 'on' : ''}" data-action="likert" data-i="${i}" data-v="${v + 1}"><span class="scale-dot s${v + 1}"></span><span class="opt-txt"><b>${l}</b></span></button>`).join('')}
      </div>
      <div class="nuance ${ans ? 'open' : ''}" id="nuance">
        <div class="nu-head">${icon('spark')} Matices <small>opcional, pero me ayuda a entenderte</small></div>
        <span class="nu-label">Comparado con hace un tiempo…</span>
        <div class="seg3">${TRENDS.map(([k, l]) => `<button class="${nu.trend[i] === k ? 'on' : ''}" data-action="nu-trend" data-i="${i}" data-v="${k}">${l}</button>`).join('')}</div>
        <span class="nu-label">¿Dónde te pasa más?</span>
        <div class="dom-grid">${DOMAINS.map(d => `<button class="chip ${(nu.domains[i] || []).includes(d) ? 'on' : ''}" data-action="nu-dom" data-i="${i}" data-v="${d}">${d}</button>`).join('')}</div>
        <textarea class="nu-note" data-nu-note="${i}" rows="2" placeholder="Cuéntamelo con tus palabras…">${esc(nu.notes[i] || '')}</textarea>
      </div>`; },
    valid: () => !!flow.answers[i],
  }));
}
const introStep = (review) => ({
  html: () => `
    <div class="eyebrow">${review ? 'Revisión' : 'Vamos a conocerte'}</div>
    <h2 class="step-title">${review ? 'Veamos cuánto has crecido' : 'Para guiarte, necesito conocerte'}</h2>
    <p class="step-sub">Los griegos llamaban <b>eudaimonía</b> a la vida plena, la que surge de vivir con virtud. Voy a medir 8 áreas que la sostienen. Son ${ASSESSMENT.length} frases rápidas; no hay respuestas buenas ni malas.</p>
    <div class="area-grid">${AREA_IDS.map(a => `<div class="area-chip c-${AREAS[a].color}">${icon(AREAS[a].icon)}<span>${SHORT[a]}</span></div>`).join('')}</div>`,
  cta: 'Empezar',
});

const canLogin = () => Cloud.cloudConfigured() && Cloud.onHome();
function introHTML() {
  const feat = (ic, color, t, d) => `<div class="intro-feat"><span class="opt-ic c-${color}">${icon(ic)}</span><div><b>${t}</b><small>${d}</small></div></div>`;
  return `<div class="intro">
    <div class="logo-big">${icon('column')}</div>
    <h1>Areté</h1>
    <p class="lead">Entrena tu carácter y tu mente, un día cada vez.</p>
    <div class="intro-feats">
      ${feat('sun', 'orange', 'Un plan breve cada día', 'Ritual de mañana, un reto y examen de la noche.')}
      ${feat('spark', 'violet', 'Sube tus atributos', 'Serenidad, disciplina, coraje… cada misión los entrena.')}
      ${feat('book', 'teal', 'Cultura que se queda', 'Píldoras con repaso espaciado para no olvidar.')}
    </div>
    ${canLogin() ? `
      <button class="google-btn" data-action="intro-google" ${cloudBusy ? 'disabled' : ''}>${GOOGLE_SVG}<span>${cloudBusy ? 'Conectando…' : 'Continuar con Google'}</span></button>
      <p class="muted small center">Guarda tu progreso y recupéralo en cualquier móvil. Tus datos se cifran antes de salir de tu dispositivo.</p>` : ''}
  </div>`;
}
function onboarding() {
  openFlow({
    onboarding: true,
    target: state, color: 'brand', answers: [], nu: { trend: [], domains: [], notes: [] },
    steps: [
      { html: () => introHTML(), cta: canLogin() ? 'Empezar sin cuenta' : 'Empezar' },
      { html: () => `<h2 class="step-title">¿Cómo te llamas?</h2>
          <input type="text" class="big-input" data-fbind="name" autofocus placeholder="Tu nombre" value="${esc(state.name)}" maxlength="30">` },
      introStep(false),
      ...likertSteps(),
      { html: () => `<div class="eyebrow">Casi listo</div><h2 class="step-title">¿Qué es lo que más valoras?</h2>
          <p class="step-sub">Elige hasta tres. Te los recordaré cuando más falta te hagan.</p>
          <div class="value-grid">${VALUES.map(v => `<button class="chip ${state.profile.values.includes(v) ? 'on' : ''}" data-action="value" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`,
        valid: () => state.profile.values.length > 0 },
      { html: () => `<div class="eyebrow">Último paso</div><h2 class="step-title">Si dentro de un año tu vida fuera mejor, ¿qué habría cambiado?</h2>
          <p class="step-sub">Opcional, pero muy valioso. Escríbelo con tus palabras.</p>
          <textarea class="tall" data-fbind="profile.dream" autofocus placeholder="Me gustaría…">${esc(state.profile.dream)}</textarea>`,
        cta: 'Ver mi mapa' },
    ],
    onDone: () => {
      state.name = (state.name || '').trim(); state.onboarded = true;
      S.setAssessment(flow.answers, flow.nu); S.replanToday(); S.checkAchievements();
      showResults(null, true);
    },
  });
}

function assessmentFlow() {
  const prev = state.profile.assessed ? { ...state.profile.scores } : null;
  openFlow({
    target: state, color: 'brand', answers: [], nu: { trend: [], domains: [], notes: [] },
    steps: [introStep(!!prev), ...likertSteps()],
    onDone: () => {
      S.setAssessment(flow.answers, flow.nu); S.replanToday();
      const fresh = S.checkAchievements();
      showResults(prev, false);
      setTimeout(() => showBadges(fresh), 1200);
    },
  });
}

function showResults(prev, first, quiet) {
  openFlow({
    target: state, color: 'brand',
    steps: [{ html: () => resultsHTML(prev), cta: first ? 'Empezar mi camino' : 'Cerrar' }],
    onDone: () => { flow.celebrated = first; closeFlow(); if (first && cloudUser && !Cloud.hasKey()) setTimeout(openPassCreate, 400); },
  });
  if (!quiet) { sfx.levelUp(); confetti(110); }
}

function resultsHTML(prev) {
  const ranked = S.rankedAreas();
  const idx = S.eudaimonia();
  const prevIdx = prev ? Math.round(AREA_IDS.reduce((s, a) => s + (prev[a] ?? 50), 0) / AREA_IDS.length) : null;
  const tr = state.profile.trends || {};
  const card = (a, txt) => `<div class="area-card c-${AREAS[a].color}"><span class="opt-ic">${icon(AREAS[a].icon)}</span><div><b>${AREAS[a].name} <span class="muted">${S.score(a)}</span>${tr[a] === 'mejor' ? ' <span class="trend up">↗ a mejor</span>' : tr[a] === 'peor' ? ' <span class="trend down">↘ a peor</span>' : ''}</b><small>${esc(txt)}${S.domainText(a) ? ` Sobre todo con ${esc(S.domainText(a))}.` : ''}</small></div></div>`;
  const sens = S.sensitiveDomains();
  return `
    <div class="results">
      <div class="eyebrow center">Tu mapa de eudaimonía</div>
      <h2 class="step-title center">${state.name ? `${esc(state.name)}, así` : 'Así'} te veo hoy</h2>
      <div class="radar-wrap">${radarSVG(state.profile.scores, prev)}</div>
      <div class="index"><b>${idx}</b><span>Índice de eudaimonía${prevIdx != null ? ` · <em class="${idx >= prevIdx ? 'up' : 'down'}">${idx >= prevIdx ? '+' : ''}${idx - prevIdx}</em> desde la última vez` : ' (de 100)'}</span></div>
      <h3 class="sec">Tus fortalezas</h3>
      ${ranked.slice(-2).reverse().map(a => card(a, AREAS[a].high)).join('')}
      <h3 class="sec">Dónde vas a crecer</h3>
      ${ranked.slice(0, 3).map(a => card(a, AREAS[a].low)).join('')}
      ${sens.length ? `<h3 class="sec">Donde más te afectan las cosas</h3><div class="value-grid static">${sens.slice(0, 4).map((d, i) => `<span class="chip ${i === 0 ? 'on' : ''}">${esc(d)}</span>`).join('')}</div>` : ''}
      <div class="plan-box">${icon('compass')}<p><b>Tu plan</b><br>Cada día te propondré un enfoque, tres retos y una pregunta pensados para ti, sobre todo en <b>${ranked.slice(0, 3).map(a => SHORT[a].toLowerCase()).join(', ')}</b>. Con cada respuesta te conoceré mejor y ajustaré el camino.</p></div>
      ${prev ? `<h3 class="sec">Cambios desde la última vez</h3>${AREA_IDS.map(a => { const dv = S.score(a) - (prev[a] ?? 50); return `<div class="delta-row"><span>${AREAS[a].name}</span><b class="${dv >= 0 ? 'up' : 'down'}">${dv >= 0 ? '+' : ''}${dv}</b></div>`; }).join('')}` : ''}
    </div>`;
}

// La única gráfica: cómo te ves hoy frente a tu primer test
const firstTest = () => state.profile.history.length > 1 ? state.profile.history[0] : null;
function deltaHTML(a) {
  const f = firstTest(); if (!f) return '';
  const d = S.score(a) - (f.scores[a] ?? 50);
  return d ? `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}</em> ` : '';
}
function testEvolutionHTML() {
  const f = firstTest();
  const since = f ? new Date(f.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '';
  const firstIdx = f ? Math.round(AREA_IDS.reduce((s, a) => s + (f.scores[a] ?? 50), 0) / AREA_IDS.length) : 0;
  const diff = S.eudaimonia() - firstIdx;
  return `
    <div class="radar-wrap small">${radarSVG(state.profile.scores, f ? f.scores : null)}</div>
    ${f ? `<p class="muted small center">Relleno: hoy · Línea discontinua: tu primer test (${since})</p>` : ''}
    <div class="index"><b>${S.eudaimonia()}</b><span>Índice de eudaimonía${f && diff ? ` · <em class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : ''}${diff}</em> desde tu primer test` : ' · se ajusta con cada respuesta'}</span></div>`;
}
function radarSVG(scores, prev) {
  const N = AREA_IDS.length, cx = 160, cy = 150, R = 100;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; const r = R * v / 100; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const fmt = p => p.map(n => n.toFixed(1)).join(',');
  const poly = vals => AREA_IDS.map((a, i) => fmt(pt(i, Math.max(4, vals[a] ?? 50)))).join(' ');
  const ring = v => AREA_IDS.map((_, i) => fmt(pt(i, v))).join(' ');
  const labels = AREA_IDS.map((a, i) => {
    const [x, y] = pt(i, 122); const c = Math.cos(-Math.PI / 2 + i * 2 * Math.PI / N);
    const anchor = Math.abs(c) < .2 ? 'middle' : c > 0 ? 'start' : 'end';
    return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}">${SHORT[a]}</text>`;
  }).join('');
  return `<svg class="radar" viewBox="0 0 320 300" role="img" aria-label="Mapa de tus 8 áreas">
    ${[25, 50, 75, 100].map(v => `<polygon class="r-ring" points="${ring(v)}"/>`).join('')}
    ${AREA_IDS.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="r-axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('')}
    ${prev ? `<polygon class="r-prev" points="${poly(prev)}"/>` : ''}
    <polygon class="r-area" points="${poly(scores)}"/>
    ${AREA_IDS.map((a, i) => { const [x, y] = pt(i, Math.max(4, scores[a] ?? 50)); return `<circle class="r-dot d-${AREAS[a].color}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`; }).join('')}
    <g class="r-label">${labels}</g>
  </svg>`;
}

/* ═════════════ Eventos ═════════════ */
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.fbind && flow) {
    setPath(flow.target, t.dataset.fbind, t.value); save(); refreshCTA();
    if (t.dataset.fbind === 'answer') { const c = $('#charcount'); if (c) c.textContent = charHint(t.value); }
    if (t.dataset.fbind === 'text') { const c = $('#charcount'); if (c) c.textContent = t.value.trim().length >= 25 ? '✓ Perfecto' : 'Unas pocas frases bastan'; }
    if (t.dataset.fbind === 'intention') $$('[data-action="intent"]').forEach(b => b.classList.remove('on'));
  } else if (t.dataset.tans != null && flow) {
    flow.target.answers[+t.dataset.tans] = t.value; refreshCTA();
  } else if (t.dataset.nuNote != null && flow?.nu) {
    flow.nu.notes[+t.dataset.nuNote] = t.value;
  } else if (t.dataset.nbind && editingNote) {
    editingNote[t.dataset.nbind] = t.value; editingNote.updated = Date.now(); save();
    if (t.dataset.nbind === 'title') growTitle();
    if (t.dataset.nbind === 'body') { growBody(); const w = $('#wcount'); if (w) w.textContent = `${words(t.value)} palabras`; }
    const s = $('#note-saved'); s.classList.add('show'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('show'), 1200);
  } else if (t.dataset.libnote) {
    setBook(t.dataset.libnote, { myNote: t.value });
  } else if (t.dataset.pnote) {
    const d = day(); d.practiceNotes = d.practiceNotes || {}; d.practiceNotes[t.dataset.pnote] = t.value; save();
  } else if (t.id === 'nsearch') {
    nq = t.value; renderNoteList();
  } else if (t.id === 'jsearch') {
    jq = t.value; const pos = t.selectionStart; renderReflections();
    const s = $('#jsearch'); s.focus(); s.setSelectionRange(pos, pos);
  } else if (t.id === 'name-input') {
    state.name = t.value.trim(); save();
  }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'sound-toggle') { state.sound = t.checked; save(true); sfx.tap(); }
  if (t.id === 'voice-toggle') { state.voiceGuide = t.checked; save(true); if (!t.checked) stopSpeaking(); else if ($('#gtext')) speak($('#gtext').textContent); }
  if (t.id === 'ai-share') { state.ai = state.ai || {}; state.ai.share = t.checked; save(true); sfx.tap(); }
  if (t.id === 'import-file') {
    const f = t.files[0]; if (!f) return;
    f.text().then(txt => {
      const data = JSON.parse(txt);
      if (!data || typeof data.days !== 'object') throw new Error('formato');
      const key = state.ai?.key; Object.assign(state, data); if (key) state.ai = { ...(state.ai || {}), key }; save(true); render(); toast('Copia importada');
    }).catch(() => toast('El archivo no es una copia válida de Areté'));
  }
});

document.addEventListener('click', e => {
  if (lpFired) { lpFired = false; e.preventDefault(); return; }
  const tb = e.target.closest('.tabs button[data-tab]');
  if (tb) { sfx.tap(); go(tb.dataset.tab); return; }
  const g = e.target.closest('[data-go]');
  if (g) { go(g.dataset.go); return; }
  const a = e.target.closest('[data-action]'); if (!a) return;
  const act = a.dataset.action;
  switch (act) {
    case 'mission': openMission(a.dataset.id); break;
    case 'chest':
      if (S.isPerfect(day())) { confetti(); sfx.success(); toast('¡Día perfecto conseguido!'); }
      else { haptic(30); toast('Completa todas las misiones para abrir el cofre'); }
      break;
    case 'quote': a.classList.toggle('expanded'); break;

    // Flujos
    case 'flow-next': flowNext(); break;
    case 'flow-back': if (flow && flow.i > 0) { stopOralAll(); flow.i--; sfx.tap(); drawFlow(-1); } break;
    case 'flow-close': closeFlow(); break;
    case 'flow-secondary': closeFlow(); break;
    case 'opt': {
      const val = a.dataset.num ? Number(a.dataset.val) : a.dataset.val;
      setPath(flow.target, a.dataset.key, val); save();
      $$(`[data-action="opt"][data-key="${a.dataset.key}"]`).forEach(b => b.classList.toggle('on', b === a));
      sfx.tap(); haptic(8); refreshCTA();
      if (a.dataset.reveal) $(`#${a.dataset.reveal}`)?.classList.add('open');
      if (a.dataset.auto) { const at = flow.i; setTimeout(() => { if (flow && flow.i === at) flowNext(); }, 320); }
      break;
    }
    case 'likert': {
      flow.answers[+a.dataset.i] = +a.dataset.v;
      $$('[data-action="likert"]').forEach(b => b.classList.toggle('on', b === a));
      $('#nuance')?.classList.add('open');
      sfx.tap(); haptic(8); refreshCTA();
      break;
    }
    case 'nu-trend': {
      const i = +a.dataset.i; flow.nu.trend[i] = flow.nu.trend[i] === a.dataset.v ? '' : a.dataset.v;
      $$('[data-action="nu-trend"]').forEach(b => b.classList.toggle('on', b.dataset.v === flow.nu.trend[i])); sfx.tap(); break;
    }
    case 'nu-dom': {
      const i = +a.dataset.i; const l = flow.nu.domains[i] || []; const v = a.dataset.v;
      flow.nu.domains[i] = l.includes(v) ? l.filter(x => x !== v) : [...l, v];
      a.classList.toggle('on', flow.nu.domains[i].includes(v)); sfx.tap(); break;
    }
    case 'value': {
      const vals = state.profile.values; const v = a.dataset.v;
      if (vals.includes(v)) state.profile.values = vals.filter(x => x !== v);
      else if (vals.length >= 3) { toast('Elige como máximo tres'); break; }
      else vals.push(v);
      a.classList.toggle('on', state.profile.values.includes(v)); save(); sfx.tap(); refreshCTA(); break;
    }
    case 'assess': assessmentFlow(); break;
    case 'show-map': showResults(null, false, true); break;
    case 'other-intent': {
      const d = flow.target; const list = AREA_INTENTIONS[d.focus];
      d.intention = list[(list.indexOf(d.intention) + 1) % list.length]; save();
      $('#intent-text').textContent = `«${d.intention}»`; sfx.tap(); break;
    }
    case 'intent': {
      flow.target.intention = a.dataset.val; save();
      $$('[data-action="intent"],[data-action="intent-custom"]').forEach(b => b.classList.toggle('on', b === a));
      const ta = $('.custom-intent'); ta.hidden = true; ta.value = '';
      sfx.tap(); haptic(8); refreshCTA(); break;
    }
    case 'intent-custom': {
      const d = flow.target; if ((INTENTIONS[d.virtue] || []).includes(d.intention)) d.intention = '';
      $$('[data-action="intent"],[data-action="intent-custom"]').forEach(b => b.classList.toggle('on', b === a));
      const ta = $('.custom-intent'); ta.hidden = false; ta.focus(); refreshCTA(); break;
    }
    case 'set-theme': state.theme = a.dataset.v; save(true); applyTheme(); sfx.tap(); renderPerfil(); break;
    case 'reto-info': sfx.tap(); openReto(+a.dataset.i); break;
    case 'reto-more': sfx.tap(); openMoreRetos(); break;
    case 'reto-accept': { const d = day(); S.acceptChallenge(d, d.challenges[+a.dataset.i].id); $('#modal').hidden = true; sfx.success(); haptic(15); render(); toast('Reto aceptado. Lo repasas esta noche'); break; }
    case 'reto-another': { const d = day(); const ch = S.anotherChallenge(d); if (!ch) { toast('Ya no quedan retos nuevos hoy'); break; } d.challenges.push({ id: ch.id, done: false, feel: '' }); save(true); sfx.tap(); openReto(d.challenges.length - 1); break; }
    case 'mentor-open': sfx.tap(); openMentor(); break;
    case 'day-path': sfx.tap(); openDayMap(); break;
    case 'map-close': sfx.tap(); closeDayMap(); break;
    case 'map-node': sfx.tap(); openMapNode(a.dataset.n); break;
    case 'path-go': $('#modal').hidden = true; closeDayMap(); openMission(a.dataset.id); break;
    case 'ro-save': { const ids = $$('#reorder .ro-item').map(x => x.dataset.id); state.routines.sort((x, y) => ids.indexOf(x.id) - ids.indexOf(y.id)); save(true); $('#modal').hidden = true; sfx.success(); render(); toast('Orden guardado'); break; }
    case 'routine-new': sfx.tap(); openRoutine(); break;
    case 'routine-edit': sfx.tap(); openRoutine(a.dataset.id); break;
    case 'routine-toggle': { const on = S.toggleRoutine(day(), a.dataset.id); if (on) { sfx.success(); haptic(15); toast(`+${XP.routine} XP`); } else sfx.tap(); if (a.dataset.close) $('#modal').hidden = true; render(); break; }
    case 'rt-moment': routineDraft.name = $('#rt-name').value; routineDraft.moment = a.dataset.v; $('#modal-body').innerHTML = routineHTML(); break;
    case 'rt-day': { routineDraft.name = $('#rt-name').value; const w = +a.dataset.v; const ds = routineDraft.days; routineDraft.days = ds.includes(w) ? ds.filter(x => x !== w) : [...ds, w]; $('#modal-body').innerHTML = routineHTML(); break; }
    case 'rt-save': {
      routineDraft.name = ($('#rt-name').value || '').trim();
      if (!routineDraft.name) { toast('Ponle un nombre'); break; }
      if (!routineDraft.days.length) { toast('Elige al menos un día'); break; }
      S.saveRoutine(routineDraft); $('#modal').hidden = true; sfx.success(); render(); toast('Rutina guardada'); break;
    }
    case 'rt-delete': if (confirm('¿Borrar esta rutina? Lo que ya marcaste se queda en tu historial.')) { S.deleteRoutine(routineDraft.id); $('#modal').hidden = true; render(); toast('Rutina borrada'); } break;
    case 'pick-next': { const d = day(); d.pick = (S.pickIndex(d) + 1) % d.challenges.length; save(); sfx.tap(); drawFlow(0); break; }
    case 'swap-question': {
      const d = day(); const pool = QUESTIONS.filter(q => q.id !== d.questionId);
      d.questionId = pool[Math.floor(Math.random() * pool.length)].id; save(true); sfx.tap(); drawFlow(0); break;
    }

    // Pensar
    case 'think-tab': thinkTab = a.dataset.t; renderPensar(); break;
    case 'new-note': newNote(); break;
    case 'open-note': openNote(a.dataset.id); break;
    case 'note-close': closeNote(); break;
    case 'note-delete':
      if (editingNote && (!filled(editingNote.body) || confirm('¿Borrar esta nota? No se puede deshacer.'))) {
        S.forgetNote(editingNote); state.notes = state.notes.filter(x => x !== editingNote); editingNote = null; save(true); closeFlow(); toast('Nota borrada');
      }
      break;
    case 'theme': openTheme(a.dataset.id); break;
    case 'write-daily': newNote({ prompt: dailyPrompt(), daily: true }); break;
    case 'surprise': surprise(); break;
    case 'write-prompt': {
      const pr = promptById(a.dataset.pid); $('#modal').hidden = true;
      const existing = state.notes.find(n => n.promptId === pr.id && filled(n.body));
      if (existing) openNote(existing.id); else newNote({ prompt: pr, daily: pr.id === day().journalId });
      break;
    }
    case 'emotion': {
      const n = editingNote; if (!n) break; n.emotions = n.emotions || [];
      const e = a.dataset.e; n.emotions = n.emotions.includes(e) ? n.emotions.filter(x => x !== e) : [...n.emotions, e];
      a.classList.toggle('on', n.emotions.includes(e)); n.updated = Date.now(); save(); sfx.tap(); break;
    }
    case 'followup': {
      const f = $('#followup'); f.hidden = false; f.innerHTML = `${icon('bulb')}<span>${esc(FOLLOWUPS[followIdx++ % FOLLOWUPS.length])}</span>`;
      f.classList.remove('pop'); void f.offsetWidth; f.classList.add('pop'); sfx.tap(); $('.note-body').focus({ preventScroll: true }); break;
    }

    // Prácticas
    case 'pfilter': pfilter = a.dataset.f; practicesOpen = true; renderHerramientas(); break;
    case 'open-culture': $('#modal').hidden = true; cultureFlow(a.dataset.id); break;
    case 'cult-cat': openCultCat(a.dataset.id); break;
    case 'review': reviewFlow(S.dueCards().slice(0, 6)); break;
    case 'open-card': openCard(a.dataset.id); break;
    case 'ai-tier': state.ai.tier = a.dataset.k; save(true); renderPerfil(); sfx.tap(); toast(`Mentor en modo ${AI.TIERS[a.dataset.k].name.toLowerCase()}`); break;
    case 'intro-google':
      cloudBusy = true; drawFlow(0);
      Cloud.signIn().catch(e => toast(Cloud.friendlyAuthError(e))).finally(() => { cloudBusy = false; if (flow?.onboarding && flow.i === 0) drawFlow(0); });
      break;
    case 'cloud-signin':
      cloudBusy = true; refreshAccount();
      Cloud.signIn().catch(e => toast(Cloud.friendlyAuthError(e))).finally(() => { cloudBusy = false; refreshAccount(); });
      break;
    case 'cloud-sync': pushNow(false); break;
    case 'cloud-setup': Cloud.readRemote(cloudUser.uid).then(r => { if (r) { pendingRemote = r; openPassUnlock(); } else openPassCreate(); }).catch(e => toast(Cloud.friendlyAuthError(e))); break;
    case 'cloud-signout':
      if (confirm('¿Cerrar sesión en este dispositivo? Tus datos seguirán aquí y en la nube.')) { Cloud.signOutUser().then(() => { cloudUser = null; delete state.cloud; save(true); refreshAccount(); toast('Sesión cerrada'); }); }
      break;
    case 'pass-create': {
      const p1 = $('#pass1').value, p2 = $('#pass2').value;
      if (p1.length < 8) { toast('La frase debe tener al menos 8 caracteres'); break; }
      if (p1 !== p2) { toast('Las dos frases no coinciden'); break; }
      a.disabled = true; a.textContent = 'Cifrando…';
      Cloud.createVault(cloudUser.uid, p1, S.cloudSnapshot()).then(() => {
        lastPushAt = Date.now(); state.cloud = { ...(state.cloud || {}), lastSync: Date.now() }; save(true);
        $('#modal').hidden = true; refreshAccount(); sfx.success(); toast('Tus datos están cifrados y guardados en la nube');
      }).catch(e => { a.disabled = false; a.textContent = 'Cifrar y guardar'; toast(Cloud.friendlyAuthError(e)); });
      break;
    }
    case 'pass-unlock': {
      const p1 = $('#pass1').value; if (!p1 || !pendingRemote) break;
      a.disabled = true; a.textContent = 'Desbloqueando…';
      Cloud.unlockVault(pendingRemote, p1).then(data => {
        // Primera vez en este dispositivo: si aquí apenas hay nada, se usan los datos de la nube
        const remoteWeight = Object.values(data.days || {}).filter(d => S.isActive(d)).length + (data.notes || []).length;
        if (localWeight() <= 1 || confirm(`En este dispositivo hay ${localWeight()} días y escritos, y en la nube ${remoteWeight}. ¿Usar los datos de la nube? (Si cancelas, se subirán los de este dispositivo.)`)) {
          S.replaceState(data); state.cloud = { ...(state.cloud || {}), uid: cloudUser.uid, email: cloudUser.email, lastSync: Date.now() }; save(true); lastPushAt = Date.now();
        } else pushNow();
        pendingRemote = null; $('#modal').hidden = true;
        if (flow?.onboarding && state.onboarded) closeFlow(); // ya tenías cuenta: directo a tu día
        render(); sfx.success(); toast(`Bienvenido de nuevo${state.name ? `, ${state.name}` : ''}`);
      }).catch(() => { a.disabled = false; a.textContent = 'Desbloquear'; toast('La frase no es correcta'); });
      break;
    }
    case 'about': openAbout(); break;
    case 'pref': { $$(`[data-action="pref"][data-k="${a.dataset.k}"]`).forEach(b => b.classList.toggle('on', b === a)); sfx.tap(); break; }
    case 'about-save': {
      state.ai = state.ai || {}; state.ai.about = $('#about-text').value.trim();
      state.ai.prefs = Object.fromEntries(['tono', 'estilo', 'largo'].map(k => [k, $(`[data-action="pref"][data-k="${k}"].on`)?.dataset.v || '']));
      save(true); $('#modal').hidden = true; renderPerfil(); toast('Tu mentor lo tendrá en cuenta'); break;
    }
    case 'memory': openMemory(); break;
    case 'memory-save': state.ai.memory = $('#memory-text').value.trim(); state.ai.memUpdated = Date.now(); save(true); $('#modal').hidden = true; toast('Memoria actualizada'); break;
    case 'memory-clear':
      if (confirm('¿Borrar todo lo que tu mentor recuerda de ti? Volverá a empezar de cero.')) { state.ai.memory = ''; state.ai.history = []; state.ai.talks = []; state.ai.feedback = {}; save(true); $('#modal').hidden = true; renderPerfil(); toast('Memoria borrada'); }
      break;
    case 'talk': $('#modal').hidden = true; talkFlow(); break;
    case 'rec-rate': {
      const r = { tipo: a.dataset.tipo, id: a.dataset.id }; const v = +a.dataset.v; const cur = AI.getRating(todayKey(), r);
      if (cur?.v === v) { AI.rateRec(todayKey(), r, null); } else { AI.rateRec(todayKey(), r, v); if (v < 0) openDislike(todayKey(), r.tipo, r.id); }
      const el = $('#mentor'); if (el) el.innerHTML = mentorHTML(); sfx.tap(); break;
    }
    case 'dislike-reason': $$('[data-action="dislike-reason"]').forEach(b => b.classList.toggle('on', b === a)); break;
    case 'dislike-save': {
      const why = [$('[data-action="dislike-reason"].on')?.dataset.r, $('#dislike-text').value.trim()].filter(Boolean).join('. ');
      AI.rateRec(a.dataset.date, { tipo: a.dataset.tipo, id: a.dataset.id }, -1, why); $('#modal').hidden = true; toast('Anotado'); break;
    }
    case 'sum-mode': {
      if (oralSession) stopOralAll();
      flow.target.mode = a.dataset.m; state.oralDefault = a.dataset.m; save(); drawFlow(0); break;
    }
    case 'oral-toggle': {
      const sum = flow.target;
      if (!oralSession) {
        oralSession = { start: Date.now() };
        oralSession.iv = setInterval(() => { const t = $('#oral-time'); if (t && oralSession) t.textContent = fmtSecs((Date.now() - oralSession.start) / 1000); }, 500);
        const ta = $('textarea[data-fbind="text"]');
        const ok = Oral.canRecognize() && Oral.startRecognition({
          base: sum.text,
          onText: txt => { sum.text = txt; if (ta) ta.value = txt; refreshCTA(); },
          onFail: () => { toast('La transcripción automática no está disponible aquí: usa el micrófono del teclado'); ta?.focus(); },
        });
        if (!ok) ta?.focus();
        a.classList.add('rec'); a.querySelector('b').textContent = 'He terminado'; sfx.tap();
      } else {
        const secs = (Date.now() - oralSession.start) / 1000;
        clearInterval(oralSession.iv);
        if (Oral.canRecognize()) { const t = Oral.stopRecognition(); if (t) sum.text = t; }
        oralSession = null;
        sum.text = ($('textarea[data-fbind="text"]')?.value || sum.text || '').trim();
        sum.oral = Oral.oralStats(sum.text, secs);
        drawFlow(0); sfx.success();
      }
      break;
    }
    case 'oral-record': {
      const sum = flow.target;
      if (!recording) {
        Oral.startRecording().then(() => { recording = true; a.innerHTML = `${icon('wave')} Parar la grabación`; sfx.tap(); })
          .catch(() => toast('Tu iPhone no permite grabar dentro de la app. Puedes usar la app Notas de voz.'));
      } else {
        recording = false;
        Oral.stopRecording().then(url => { if (url) { sum.audio = url; const au = $('#oral-audio'); if (au) { au.src = url; au.hidden = false; } } a.innerHTML = `${icon('wave')} Grabarme otra vez`; });
      }
      break;
    }
    case 'ai-feynman': {
      const pill = cultById(a.dataset.id); const text = (flow?.target?.text || '').trim(); const box = $('#ai-box');
      if (text.length < 25) { toast('Escribe primero unas frases'); break; }
      if (!AI.aiOn()) { box.innerHTML = basicHTML(AI.basicCheck(pill, text)); sfx.tap(); break; }
      a.disabled = true; a.innerHTML = `${spin()} Tu mentor está leyendo tu resumen…`;
      AI.reviewSummary(pill, text, flow.target.mode === 'voice' && flow.target.oral ? flow.target.oral : null).then(fb => {
        state.summaryFb = state.summaryFb || {}; state.summaryFb[pill.id] = { ...fb, at: Date.now() };
        state.summaries = state.summaries || {}; state.summaries[pill.id] = text; save(true);
        const b = $('#ai-box'); if (b) { b.innerHTML = feedbackHTML(fb); sfx.success(); }
      }).catch(e => { const b = $('#ai-box'); if (b) b.innerHTML = `<div class="ai-err">${icon('bulb')} ${esc(e.message)}</div>`; })
        .finally(() => { const b = $('[data-action="ai-feynman"]'); if (b) { b.disabled = false; b.innerHTML = `${icon('refresh')} Revisar de nuevo`; } });
      break;
    }
    case 'interest': {
      state.interestVotes = state.interestVotes || {}; state.interestVotes[a.dataset.id] = { cat: a.dataset.cat, v: +a.dataset.v };
      state.interest = {}; Object.values(state.interestVotes).forEach(x => { state.interest[x.cat] = (state.interest[x.cat] || 0) + x.v; });
      save(true); $$('[data-action="interest"]').forEach(b => b.classList.toggle('on', b === a)); sfx.tap(); break;
    }
    case 'mentor-toggle': setTimeout(() => { state.mentorOpen = $('.mentor')?.open; }, 0); break;
    case 'mentor-ask': {
      if (!AI.aiOn()) { go('perfil'); setTimeout(() => $('#ai-section')?.scrollIntoView({ behavior: 'smooth' }), 100); break; }
      if (mentorLoading) break;
      mentorLoading = true; state.mentorOpen = true; const m = $('#mentor'); if (m) m.innerHTML = mentorHTML();
      AI.askMentor().then(data => { AI.setMentor(data); sfx.success(); })
        .catch(e => toast(e.message))
        .finally(() => { mentorLoading = false; const el = $('#mentor'); if (el) el.innerHTML = mentorHTML(); });
      break;
    }
    case 'mentor-rec': {
      const t = a.dataset.tipo, id = a.dataset.id;
      if (t !== 'reto') $('#modal').hidden = true;
      if (t === 'reto') openRecChallenge(id);
      else if (t === 'pildora') cultureFlow(id);
      else if (t === 'herramienta') toolFlow(id);
      else if (t === 'practica') openPractice(id);
      else if (t === 'tema_diario') openTheme(id);
      break;
    }
    case 'mentor-q': {
      $('#modal').hidden = true; const m = AI.getMentor() || AI.localMentor();
      newNote({ prompt: { id: `mentor-${todayKey()}`, text: m.pregunta, theme: { id: 'mentor' } } }); break;
    }
    case 'rec-add': {
      S.acceptChallenge(day(), a.dataset.id);
      $('#modal').hidden = true; go('hoy'); sfx.success(); toast('Reto aceptado. Lo repasas esta noche'); break;
    }
    case 'ai-save': {
      const key = ($('#ai-key')?.value || '').trim();
      if (!key.startsWith('sk-ant-')) { toast('La clave debe empezar por «sk-ant-»'); break; }
      state.ai = { ...(state.ai || {}), key, share: state.ai?.share !== false }; save(true);
      a.disabled = true; a.innerHTML = `${spin()} Comprobando…`;
      AI.testConnection().then(msg => { toast('Mentor activado'); renderPerfil(); setTimeout(() => toast(msg), 1800); })
        .catch(e => { toast(e.message); renderPerfil(); });
      break;
    }
    case 'ai-test': {
      a.disabled = true; a.innerHTML = `${spin()} Probando…`;
      AI.testConnection().then(msg => toast(msg)).catch(e => toast(e.message)).finally(() => renderPerfil());
      break;
    }
    case 'ai-remove':
      if (confirm('¿Quitar la clave de este dispositivo? El mentor volverá al modo básico.')) { delete state.ai.key; save(true); renderPerfil(); toast('Clave eliminada'); }
      break;
    case 'flag-pill': {
      state.flags = state.flags || {}; const id = a.dataset.id;
      if (state.flags[id]) delete state.flags[id]; else state.flags[id] = Date.now();
      save(true); a.textContent = state.flags[id] ? '✓ Marcada para revisar' : '¿Algo no te cuadra? Márcalo para revisarlo';
      if (state.flags[id]) toast('Anotado. Cuéntamelo y la revisamos.'); break;
    }
    case 'apr-tab': aprTab = a.dataset.t; renderAprender(); window.scrollTo({ top: 0 }); break;
    case 'lib-filter': libFilter = a.dataset.f; renderLibrary(); break;
    case 'lib-add': openAddBook(); break;
    case 'lib-open': openBook(a.dataset.id); break;
    case 'lib-new-status': $$('[data-action="lib-new-status"]').forEach(b => b.classList.toggle('on', b === a)); break;
    case 'lib-save': {
      const title = $('#lib-title').value.trim(); if (!title) { toast('Escribe al menos el título'); $('#lib-title').focus(); break; }
      const status = $('[data-action="lib-new-status"].on')?.dataset.v || 'toread';
      state.library = state.library || [];
      state.library.unshift({ id: 'u:' + Date.now().toString(36), title, author: $('#lib-author').value.trim(), by: $('#lib-by').value.trim(), note: $('#lib-note').value.trim(), status, added: Date.now(), ...(status === 'read' ? { readAt: Date.now() } : {}) });
      save(true); libFilter = status; $('#modal').hidden = true; renderAprender(); sfx.success(); toast('Libro guardado'); break;
    }
    case 'lib-status': {
      const v = a.dataset.v; setBook(a.dataset.id, { status: v, ...(v === 'read' ? { readAt: Date.now() } : {}) });
      $$('[data-action="lib-status"]').forEach(b => b.classList.toggle('on', b === a));
      $('#lib-rate').hidden = v !== 'read'; sfx.tap();
      if (v === 'read') { sfx.success(); toast('¡Libro terminado!'); const nb = S.checkAchievements(); setTimeout(() => showBadges(nb), 1400); }
      break;
    }
    case 'lib-rate': { const n = +a.dataset.v; setBook(a.dataset.id, { rating: n }); $$('[data-action="lib-rate"]').forEach(b => b.classList.toggle('on', +b.dataset.v <= n)); sfx.tap(); break; }
    case 'lib-delete':
      if (confirm('¿Quitar este libro de tu biblioteca?')) { state.library = (state.library || []).filter(b => b.id !== a.dataset.id); save(true); $('#modal').hidden = true; renderAprender(); toast('Libro quitado'); }
      break;
    case 'quiz': {
      const key = a.dataset.key; if (flow.qa[key] != null) break;
      const i = +a.dataset.i, right = +a.dataset.a; flow.qa[key] = i;
      $$(`[data-action="quiz"][data-key="${key}"]`).forEach(b => b.classList.add(+b.dataset.i === right ? 'right' : +b.dataset.i === i ? 'wrong' : 'dim'));
      const w = $(`#why-${key}`); w.innerHTML = `<b>${i === right ? '¡Correcto!' : 'Casi.'}</b> ${w.innerHTML.trim().replace(/^<b>.*?<\/b>\s*/, '')}`; w.classList.add('open');
      i === right ? (sfx.success(), haptic(15)) : (sfx.tap(), haptic([30, 40, 30]));
      $(`#recall-${key}`)?.classList.add('open');
      refreshCTA(); break;
    }
    case 'feeling': feeling = feeling === a.dataset.id ? '' : a.dataset.id; sfx.tap(); renderHerramientas(); break;
    case 'open-tool': toolFlow(a.dataset.id); break;
    case 'tscale': {
      flow.target.scores[+a.dataset.i] = +a.dataset.v;
      $$('[data-action="tscale"]').forEach(b => b.classList.toggle('on', b === a)); sfx.tap(); haptic(8); refreshCTA(); break;
    }
    case 'sos-breath': {
      const base = byId(PRACTICES, 'pr7'); openModal(''); startTimer({ ...base, id: 'sos', minutes: 1 }); break;
    }
    case 'open-practice': openPractice(a.dataset.id); break;
    case 'start-timer': startTimer(a.dataset.id); break;
    case 'pause-timer': if (timer) { timer.running = !timer.running; a.textContent = timer.running ? 'Pausa' : 'Continuar'; if (!timer.running) stopSpeaking(); } break;
    case 'mark-practice': markPractice(a.dataset.id); a.textContent = '✓ Hecha hoy'; a.disabled = true; break;
    case 'close-modal': closeModal(); break;

    // Perfil
    case 'badge-next': nextBadge(); break;
    case 'all-badges': openModal(allBadgesHTML()); break;
    case 'badge': {
      const b = byId(ACHIEVEMENTS, a.dataset.id); const got = state.achievements[b.id];
      openModal(`<div class="celebrate small"><div class="burst ${got ? 'c-gold' : 'c-locked'}">${icon(got ? b.icon : 'lock')}</div><h2>${esc(b.title)}</h2><p class="muted">${esc(b.desc)}</p>${got ? `<p class="small muted" style="margin-top:8px">Conseguida el ${new Date(got).toLocaleDateString('es-ES')}</p>${b.fact ? `<div class="bp-fact"><b>${icon('bulb')} ¿Sabías que…?</b><p>${esc(b.fact)}</p></div>` : ''}` : '<p class="small muted" style="margin-top:8px">El dato curioso se desvela al conseguirla.</p>'}</div>`);
      break;
    }
    case 'export': exportData(); break;
    case 'hide-install': state.hideInstall = true; save(true); renderHoy(); break;
    case 'import': $('#import-file').click(); break;
    case 'reset':
      if (confirm('¿Seguro que quieres borrar todos tus datos? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('arete-v2'); localStorage.removeItem('arete-v1'); location.reload();
      }
      break;
  }
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#modal').hidden) closeModal();
  else if (editingNote) closeNote();
  else if (flow) closeFlow();
});

async function exportData() {
  const name = `arete-copia-${todayKey()}.json`;
  const blob = new Blob([JSON.stringify({ ...state, ai: { ...(state.ai || {}), key: undefined } }, null, 2)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  state.lastBackup = Date.now(); save(true);
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Copia de Areté' }); toast('Copia lista'); renderPerfil(); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Copia descargada'); renderPerfil();
}

let lastKey = todayKey();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && todayKey() !== lastKey && !flow) { lastKey = todayKey(); render(); }
});

/* ═════════════ iPhone ═════════════ */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Con el teclado abierto, iOS encoge la zona visible: ajustamos las pantallas completas a ella
const vv = window.visualViewport;
function fitViewport() {
  if (!vv) return;
  document.documentElement.style.setProperty('--vvh', `${vv.height}px`);
  document.documentElement.style.setProperty('--vvt', `${vv.offsetTop}px`);
}
vv?.addEventListener('resize', fitViewport); vv?.addEventListener('scroll', fitViewport); fitViewport();
// Pide al sistema que no borre los datos de la app
navigator.storage?.persist?.().catch(() => {});

/* ═════════════ Inicio ═════════════ */
S.useAreaPoints(P.allTime);
// Con la llegada de las nuevas insignias, las que ya merecías se dan en silencio (sin 30 pantallas seguidas)
if (state.onboarded && !state.badgesV2) {
  const won = S.checkAchievements(); state.badgesV2 = true; save(true);
  if (won.length) setTimeout(() => toast(`Hay ${ACHIEVEMENTS.length} insignias. Ya tenías ${won.length} nuevas: míralas en Perfil.`), 1500);
} else if (!state.badgesV2) { state.badgesV2 = true; }
if (Cloud.cloudConfigured() && Cloud.onHome()) Cloud.startCloud(onCloudUser).catch(e => console.warn('Nube:', e));
render();
if (!state.onboarded) onboarding();
// Actualización automática: busca versión nueva al abrir y al volver a la app,
// y recarga en cuanto la nueva toma el control (salvo si estás escribiendo).
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  let pendingReload = false, reloading = false;
  const doReload = () => { if (reloading) return; if (flow || editingNote || !$('#modal').hidden) { pendingReload = true; return; } reloading = true; location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) doReload(); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
      else if (pendingReload) doReload();
    });
  }).catch(() => {});
}
