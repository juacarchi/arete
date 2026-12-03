// Estado, modelo del día y gamificación (XP, niveles, rachas, insignias).
import { QUOTES, CHALLENGES, QUESTIONS, CATEGORIES, VIRTUES, XP, LEVELS, ACHIEVEMENTS } from './data.js';
import { AREAS, AREA_IDS, ASSESSMENT, KNOW, TAGS, AREA_INTENTIONS } from './eudaimonia.js';
import { GUIDES } from './guides.js';
import { CULTURE, INTERVALS } from './culture.js';

const KEY = 'arete-v2';
export const state = load();

function blankProfile() {
  return { assessed: false, scores: Object.fromEntries(AREA_IDS.map(a => [a, 50])), values: [], dream: '', history: [], known: [], lastAssessed: 0, trends: {}, domains: {}, notes: [] };
}
function blank() {
  return { name: '', onboarded: false, days: {}, notes: [], achievements: {}, sound: true, createdAt: Date.now(), profile: blankProfile(), read: {}, bonusXP: 0, cards: {}, summaries: {} };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.days) return { ...blank(), ...s, profile: { ...blankProfile(), ...(s.profile || {}) } };
  } catch (e) { /* vacío */ }
  return migrateV1() || blank();
}
// Trae los datos de la primera versión si existen
function migrateV1() {
  try {
    const old = JSON.parse(localStorage.getItem('arete-v1'));
    if (!old || !old.days) return null;
    const s = blank(); s.name = old.name || ''; s.onboarded = !!old.onboarded;
    for (const [k, d] of Object.entries(old.days)) {
      s.days[k] = {
        ...newDayShape(), ...d,
        morningDone: filled(d.intention),
        reflectionDone: filled(d.answer),
        eveningDone: ['mal', 'bien', 'mejorar'].filter(f => filled(d.review?.[f])).length >= 2,
        gratitude: (d.gratitude || []).filter(filled).join(' · '),
        practices: d.practices || [],
      };
    }
    return s;
  } catch (e) { return null; }
}

let t;
export function save(now = false) {
  clearTimeout(t);
  const w = () => {
    state.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { window.dispatchEvent(new CustomEvent('arete:save-failed')); } // memoria llena: avisar en vez de perder datos en silencio
  };
  now ? w() : (t = setTimeout(w, 250));
}
// Lo que se sube a la nube: todo salvo la clave de la IA y los datos de sesión de este dispositivo
export function cloudSnapshot() {
  const { cloud, ...rest } = state;
  return { ...rest, ai: { ...(state.ai || {}), key: undefined } };
}
// Sustituye los datos locales por los de la nube, conservando lo propio de este dispositivo
export function replaceState(data) {
  const keep = { cloud: state.cloud, aiKey: state.ai?.key };
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, data, { cloud: keep.cloud });
  if (keep.aiKey) state.ai = { ...(state.ai || {}), key: keep.aiKey };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* lleno */ }
}

// Une los datos de dos dispositivos que han cambiado a la vez, sin perder lo hecho en ninguno.
// Lo acumulativo (días, notas, lecturas, fichas, insignias) se suma; el resto lo decide el más reciente.
const dayWeight = d => {
  if (!d) return -1;
  try { return doneCount(d) * 10 + (d.practices || []).length * 3 + (d.challenges || []).filter(c => c.done).length; } catch (e) { return 0; }
};
const noteKey = n => n.id || `${n.created || 0}:${(n.body || '').slice(0, 24)}`;
export function mergeData(local, remote) {
  const remoteNewer = (remote.updatedAt || 0) > (local.updatedAt || 0);
  const [older, newer] = remoteNewer ? [local, remote] : [remote, local];
  const out = { ...older, ...newer };
  out.days = { ...(older.days || {}) };
  for (const [k, d] of Object.entries(newer.days || {})) {
    if (dayWeight(d) >= dayWeight(out.days[k])) out.days[k] = d;
  }
  const deleted = { ...(local.deletedNotes || {}), ...(remote.deletedNotes || {}) };
  const notes = new Map();
  [...(older.notes || []), ...(newer.notes || [])].forEach(n => {
    const key = noteKey(n); if (deleted[key]) return;
    const prev = notes.get(key);
    if (!prev || (n.updated || 0) >= (prev.updated || 0)) notes.set(key, n);
  });
  out.notes = [...notes.values()].sort((a, b) => (a.created || 0) - (b.created || 0));
  out.deletedNotes = deleted;
  out.read = { ...(older.read || {}), ...(newer.read || {}) };
  out.achievements = { ...(older.achievements || {}), ...(newer.achievements || {}) };
  out.summaries = { ...(older.summaries || {}), ...(newer.summaries || {}) };
  out.cards = { ...(older.cards || {}) };
  for (const [id, c] of Object.entries(newer.cards || {})) {
    if (!out.cards[id] || (c.reps || 0) >= (out.cards[id].reps || 0)) out.cards[id] = c;
  }
  out.bonusXP = Math.max(local.bonusXP || 0, remote.bonusXP || 0);
  out.updatedAt = Math.max(local.updatedAt || 0, remote.updatedAt || 0);
  return out;
}
// Al borrar una nota se apunta, para que no reaparezca al unir con otro dispositivo
export function forgetNote(n) { state.deletedNotes = state.deletedNotes || {}; state.deletedNotes[noteKey(n)] = Date.now(); }

/* ── Fechas y azar determinista ── */
const pad = n => String(n).padStart(2, '0');
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const todayKey = () => keyOf(new Date());
export const filled = s => !!(s && String(s).trim());
export const byId = (list, id) => list.find(x => x.id === id);

function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

function recentIds(field, days) {
  const set = new Set(); const base = new Date();
  for (let i = 1; i <= days; i++) {
    const d = new Date(base); d.setDate(base.getDate() - i);
    const r = state.days[keyOf(d)]; if (!r) continue;
    if (field === 'challenges') r.challenges.forEach(c => set.add(c.id)); else if (r[field]) set.add(r[field]);
  }
  return set;
}
function pick(pool, avoid, rand) { let p = pool.filter(x => !avoid.has(x.id)); if (!p.length) p = pool; return p[Math.floor(rand() * p.length)]; }

function newDayShape() {
  return {
    quoteId: '', questionId: '', challenges: [],
    virtue: '', intention: '', morningDone: false, morningAt: 0,
    answer: '', reflectionDone: false,
    review: { mal: '', bien: '', mejorar: '' }, gratitude: '', mood: 0, eveningDone: false,
    practices: [], practiceNotes: {},
    focus: '', knowId: '', knowAnswer: -1, knowNote: '', checkin: 0, journalId: '',
  };
}

/* ═════════════ Perfil personal (eudaimonía) ═════════════ */
const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
export const score = a => state.profile.scores[a] ?? 50;
// Áreas de la más débil a la más fuerte
export const rankedAreas = () => [...AREA_IDS].sort((a, b) => score(a) - score(b));
export const eudaimonia = () => Math.round(AREA_IDS.reduce((s, a) => s + score(a), 0) / AREA_IDS.length);
export const needsReview = () => state.profile.assessed && Date.now() - state.profile.lastAssessed > 30 * 864e5;
export const tagsOf = id => TAGS[id] || [];

export function setAssessment(answers, nu = {}) {
  const sum = {}, n = {}, tr = {}, dom = {}; const p = state.profile;
  ASSESSMENT.forEach((it, i) => {
    let v = answers[i]; if (!v) return;
    if (it.rev) v = 6 - v;
    sum[it.area] = (sum[it.area] || 0) + v; n[it.area] = (n[it.area] || 0) + 1;
    const t = nu.trend?.[i];
    if (t) tr[it.area] = (tr[it.area] || 0) + (t === 'mejor' ? 1 : t === 'peor' ? -1 : 0);
    (nu.domains?.[i] || []).forEach(d => { (dom[it.area] = dom[it.area] || {})[d] = ((dom[it.area] || {})[d] || 0) + 1; });
    if (nu.notes?.[i]?.trim()) p.notes.push({ date: Date.now(), area: it.area, about: it.text, text: nu.notes[i].trim() });
  });
  // La tendencia pesa: «a veces, pero antes era el doble» no es lo mismo que «a veces» a secas
  const scores = Object.fromEntries(AREA_IDS.map(a => [a, n[a] ? clamp((sum[a] / n[a] - 1) / 4 * 100 + (tr[a] || 0) * 5) : 50]));
  p.scores = scores; p.assessed = true; p.lastAssessed = Date.now();
  p.trends = Object.fromEntries(AREA_IDS.map(a => [a, tr[a] > 0 ? 'mejor' : tr[a] < 0 ? 'peor' : (tr[a] === 0 ? 'igual' : '')]));
  p.domains = Object.fromEntries(Object.entries(dom).map(([a, o]) => [a, Object.entries(o).sort((x, y) => y[1] - x[1]).map(([d]) => d)]));
  p.history.push({ date: Date.now(), scores: { ...scores } });
  save(true);
}
// Ámbitos donde más te afecta algo, de todas las áreas
export function sensitiveDomains() {
  const c = {};
  Object.values(state.profile.domains || {}).forEach(list => list.forEach((d, i) => { c[d] = (c[d] || 0) + (3 - Math.min(i, 2)); }));
  return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([d]) => d);
}
export function addNote(area, about, text) {
  if (text && text.trim()) { state.profile.notes.push({ date: Date.now(), area, about, text: text.trim() }); save(); }
}
const joinEs = l => l.length < 2 ? (l[0] || '') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`;
export const domainText = area => joinEs((state.profile.domains?.[area] || []).slice(0, 2).map(d => d === 'Conmigo' ? 'contigo mismo' : d.toLowerCase()));

export function applyDeltas(deltas, factor = 1) {
  for (const [a, dv] of Object.entries(deltas)) state.profile.scores[a] = clamp(score(a) + dv * factor);
  save();
}
export function answerKnow(qid, idx) {
  const q = KNOW.find(x => x.id === qid); if (!q) return;
  applyDeltas(q.opts[idx][1], 0.6);
  const p = state.profile; p.known = p.known.filter(x => x !== qid); p.known.push(qid);
}
export function checkin(area, n) { state.profile.scores[area] = clamp(score(area) * 0.9 + (n - 1) * 25 * 0.1); save(); }
export function challengeSignal(id, feel) {
  const dv = feel === 'facil' ? 2 : feel === 'costo' ? 1 : -1;
  tagsOf(id).forEach((a, i) => applyDeltas({ [a]: i === 0 ? dv : dv / 2 }));
}

function nextKnow() {
  const known = state.profile.known;
  const fresh = KNOW.filter(q => !known.includes(q.id));
  return fresh.length ? fresh[0] : KNOW.find(q => q.id === known[0]);
}
function chooseFocus(k, rand) {
  const prev = (() => { const d = fromKey(k); d.setDate(d.getDate() - 1); return state.days[keyOf(d)]?.focus; })();
  const W = [0.30, 0.22, 0.16, 0.10, 0.07, 0.06, 0.05, 0.04];
  // Si tu mentor ha detectado un área descuidada, pesa más durante unos días
  const boost = state.ai?.boost && state.ai.boost.until >= k ? state.ai.boost.area : null;
  const pool = rankedAreas().map((a, i) => [a, (a === prev ? W[i] * 0.15 : W[i]) * (a === boost ? 2.5 : 1)]);
  let r = rand() * pool.reduce((s, [, w]) => s + w, 0);
  for (const [a, w] of pool) { if ((r -= w) <= 0) return a; }
  return pool[0][0];
}
// Explica por qué hoy toca esta área
export function whyFocus(area) {
  const A = AREAS[area];
  if (!state.profile.assessed) return 'Todavía te estamos conociendo. Hoy empezamos por aquí.';
  const base = new Date();
  for (let i = 1; i <= 7; i++) {
    const d = new Date(base); d.setDate(base.getDate() - i);
    const r = state.days[keyOf(d)];
    if (r?.challenges.some(c => c.done && c.feel === 'dificil' && tagsOf(c.id)[0] === area))
      return `Hace poco un reto de ${A.name.toLowerCase()} te costó mucho. Volver a entrenarlo es lo que te hará más fuerte.`;
  }
  const rank = rankedAreas().indexOf(area);
  const where = domainText(area);
  const trend = state.profile.trends?.[area];
  let txt = rank <= 2 ? `Es una de tus áreas de crecimiento. ${A.low}`
    : rank >= 5 ? 'Es una de tus fortalezas. Hoy la reforzamos: lo que no se entrena, se pierde.'
    : 'Hoy trabajamos un área intermedia para que tu crecimiento sea equilibrado.';
  if (where) txt += ` Me contaste que te pasa sobre todo con ${where}.`;
  if (trend === 'mejor') txt += ' Ya vas a mejor en esto: hoy consolidamos ese avance.';
  else if (trend === 'peor') txt += ' Últimamente te está costando más: vamos poco a poco.';
  return txt;
}
function pickFor(pool, areas, avoid, rand) {
  for (const a of areas) {
    const p = pool.filter(x => tagsOf(x.id).includes(a) && !avoid.has(x.id));
    if (p.length) {
      const primary = p.filter(x => tagsOf(x.id)[0] === a); // los que tienen esa área como principal, primero
      const src = primary.length && rand() < 0.7 ? primary : p;
      return src[Math.floor(rand() * src.length)];
    }
  }
  return pick(pool, avoid, rand);
}

function generate(k) {
  const rand = rng(hash(k + (state.profile.lastAssessed || '')));
  const d = newDayShape();
  const focus = chooseFocus(k, rand);
  const ranked = rankedAreas().filter(a => a !== focus);
  const avoid = recentIds('challenges', 14);
  d.focus = focus;
  d.virtue = AREAS[focus].virtue;
  d.quoteId = pickFor(QUOTES, [focus], recentIds('quoteId', 25), rand).id;
  d.questionId = pickFor(QUESTIONS, [focus, ranked[0]], recentIds('questionId', 30), rand).id;
  d.challenges = Object.keys(CATEGORIES).map(cat => {
    // En la ruta del día solo entran retos que dependen de ti (no los de «cuando ocurra»)
    const ch = pickFor(CHALLENGES.filter(c => c.cat === cat && GUIDES[c.id]?.type !== 'trigger'), [focus, ranked[0], ranked[1]], avoid, rand);
    avoid.add(ch.id);
    return { id: ch.id, done: false, feel: '' };
  });
  const ints = AREA_INTENTIONS[focus];
  d.intention = ints[Math.floor(rand() * ints.length)];
  d.knowId = nextKnow().id;
  d.cultureId = nextCulture(k); d.cultureWhy = cultureWhy[k] || '';
  d.reviewIds = dueCards(k).slice(0, 4);
  return d;
}

// Los retos de «cuando ocurra» son herramientas: si un plan ya creado los tiene (y no están hechos), se cambian
const isTool = id => GUIDES[id]?.type === 'trigger';
function cleanRoute(d, k) {
  if (!d.challenges?.some(c => !c.done && isTool(c.id))) return false;
  const rand = rng(hash(k + 'clean'));
  const used = new Set(d.challenges.map(c => c.id));
  const avoid = recentIds('challenges', 14); used.forEach(id => avoid.add(id));
  const areas = [d.focus, ...rankedAreas().filter(a => a !== d.focus)].filter(Boolean);
  d.challenges = d.challenges.map(c => {
    if (c.done || !isTool(c.id)) return c;
    const cat = CHALLENGES.find(x => x.id === c.id)?.cat;
    const ch = pickFor(CHALLENGES.filter(x => x.cat === cat && !isTool(x.id) && !used.has(x.id)), areas.slice(0, 3), avoid, rand);
    used.add(ch.id); avoid.add(ch.id);
    return { id: ch.id, done: false, feel: '' };
  });
  return true;
}

// Siguiente píldora de cultura sin leer
// Equilibrio: dos de cada tres días, algo de un tema que te interesa; el tercero, lo que menos has explorado.
export const cultureWhy = {};
export function nextCulture(k = todayKey()) {
  const unread = CULTURE.filter(c => !state.read?.[c.id]);
  if (!unread.length) return CULTURE[hash(k) % CULTURE.length].id;
  const cats = [...new Set(unread.map(c => c.cat))];
  const readIn = c => CULTURE.filter(p => p.cat === c && state.read?.[p.id]).length;
  const liking = c => (state.interest?.[c] || 0) * 2 + readIn(c);
  const hasHistory = Object.keys(state.read || {}).length >= 3;
  let cat;
  if (hasHistory && hash(k) % 3 === 2) { cat = [...cats].sort((a, b) => readIn(a) - readIn(b))[0]; cultureWhy[k] = 'balance'; }
  else if (hasHistory && cats.some(c => liking(c) > 0)) { cat = [...cats].sort((a, b) => liking(b) - liking(a))[hash(k) % Math.min(2, cats.length)]; cultureWhy[k] = 'like'; }
  else { cat = cats[hash(k) % cats.length]; cultureWhy[k] = ''; }
  const list = unread.filter(c => c.cat === cat);
  return list[hash(k + 'p') % list.length].id;
}

export function day(k = todayKey()) {
  const cur = state.days[k];
  if (cur && cur.focus) {
    if (!cur.cultureId) { cur.cultureId = nextCulture(k); save(); }
    if (!cur.reviewIds) { cur.reviewIds = dueCards(k).slice(0, 4); save(); }
    if (cleanRoute(cur, k)) save(true);
    return cur;
  }
  // Día antiguo sin personalizar: si no has empezado, lo rehacemos
  if (cur && (doneCount(cur) > 0 || (cur.practices || []).length)) {
    cur.focus = rankedAreas()[0]; cur.knowId = cur.knowId || ''; cur.knowAnswer = cur.knowAnswer ?? -1;
    save(true); return cur;
  }
  state.days[k] = generate(k); save(true);
  return state.days[k];
}
// Tras el test, rehace el plan de hoy si aún no has empezado
export function replanToday() {
  const k = todayKey(); const cur = state.days[k];
  if (cur && (doneCount(cur) > 0 || (cur.practices || []).length)) return;
  delete state.days[k]; day(k);
}

/* ── El día: mañana, un reto y noche. Lo demás son extras opcionales ── */
// El reto del día es uno de los tres candidatos: el que elijas por la mañana o, si no, el que más encaja con tu enfoque
export function pickIndex(d) {
  const list = d.challenges || [];
  if (Number.isInteger(d.pick) && list[d.pick]) return d.pick;
  const done = list.findIndex(c => c.done); if (done >= 0) return done;
  const fit = list.findIndex(c => tagsOf(c.id)[0] === d.focus);
  return fit >= 0 ? fit : 0;
}
export const challengeDone = d => (d.challenges || []).some(c => c.done);
export function missions(d) {
  const i = pickIndex(d); const ch = byId(CHALLENGES, d.challenges?.[i]?.id);
  return [
    { id: 'morning', kind: 'morning', title: 'Ritual de mañana', done: !!d.morningDone, xp: XP.morning },
    ...(ch ? [{ id: `ch${i}`, kind: 'challenge', index: i, cat: ch.cat, title: ch.title, done: challengeDone(d), xp: XP.challenge }] : []),
    { id: 'evening', kind: 'evening', title: 'Examen de la noche', done: !!d.eveningDone, xp: XP.evening },
  ];
}
export function extras(d) {
  return [
    { id: 'culture', kind: 'culture', title: 'Píldora de cultura', done: !!d.cultureDone, xp: XP.culture },
    ...(d.reviewIds?.length ? [{ id: 'review', kind: 'review', title: 'Repaso de memoria', done: !!d.reviewDone, xp: XP.memory }] : []),
    { id: 'reflection', kind: 'reflection', title: 'Pregunta del día', done: !!d.reflectionDone, xp: XP.reflection },
  ];
}
// Día perfecto: mañana, reto y noche (los extras suman XP, pero no son obligatorios)
export const isPerfect = d => !!(d.morningDone && d.eveningDone && challengeDone(d));
export const doneCount = d => [d.morningDone, d.eveningDone, d.cultureDone, d.reviewDone, d.reflectionDone].filter(Boolean).length + (d.challenges || []).filter(c => c.done).length;
export const isActive = d => doneCount(d) > 0 || (d.practices || []).length > 0;

export function dayXP(d) {
  let x = 0;
  if (d.morningDone) x += XP.morning;
  if (d.eveningDone) x += XP.evening;
  for (const e of extras(d)) if (e.done) x += e.xp;
  x += (d.challenges || []).filter(c => c.done).length * XP.challenge; // los días antiguos podían tener varios retos
  x += (d.practices || []).length * XP.practice;
  if (isPerfect(d)) x += XP.perfect;
  return x;
}
// Nota: 5 XP; si responde la pregunta del día con 40 palabras o más, +10 de escritura profunda
export function noteXP(n) {
  const w = (n.body || '').trim().split(/\s+/).filter(Boolean).length;
  return XP.note + (n.daily && w >= 40 ? XP.deep : 0);
}
export function totalXP() {
  return Object.values(state.days).reduce((a, d) => a + dayXP(d), 0) + state.notes.reduce((a, n) => a + noteXP(n), 0) + (state.bonusXP || 0);
}

/* ── Niveles: para pasar del nivel L al L+1 hacen falta 75·L XP ── */
export function levelInfo(xp = totalXP()) {
  let lvl = 1, floor = 0;
  while (xp >= floor + 75 * lvl) { floor += 75 * lvl; lvl++; }
  const need = 75 * lvl;
  return { lvl, title: LEVELS[Math.min(lvl, LEVELS.length) - 1], into: xp - floor, need, pct: (xp - floor) / need };
}

/* ── Rachas: un día cuenta si completas al menos una misión ── */
export function streaks() {
  const ok = k => state.days[k] && isActive(state.days[k]);
  let cur = 0; const d = new Date();
  const todayOk = ok(keyOf(d));
  if (!todayOk) d.setDate(d.getDate() - 1);
  while (ok(keyOf(d))) { cur++; d.setDate(d.getDate() - 1); }
  const keys = Object.keys(state.days).filter(ok).sort();
  let best = 0, run = 0, prev = null;
  for (const k of keys) { const x = fromKey(k); run = prev && Math.round((x - prev) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { cur, best: Math.max(best, cur), todayOk };
}

/* ── Estadísticas e insignias ── */
export function stats() {
  const days = Object.values(state.days);
  const vc = Object.fromEntries(Object.keys(VIRTUES).map(v => [v, 0]));
  let challenges = 0;
  days.forEach(d => {
    d.challenges.forEach(c => { if (c.done) { challenges++; const ch = byId(CHALLENGES, c.id); if (ch) vc[ch.virtue]++; } });
    if (d.morningDone && d.virtue) vc[d.virtue]++;
  });
  return {
    challenges, virtues: vc,
    reflections: days.filter(d => d.reflectionDone).length,
    practices: days.reduce((a, d) => a + (d.practices || []).length, 0),
    perfect: days.filter(isPerfect).length,
    active: days.filter(isActive).length,
    early: days.some(d => d.morningDone && d.morningAt && new Date(d.morningAt).getHours() < 9),
    morningVirtues: new Set(days.filter(d => d.morningDone && d.virtue).map(d => d.virtue)).size,
  };
}

const RULES = {
  known: () => state.profile.assessed,
  known10: () => state.profile.known.length >= 10,
  read10: () => Object.keys(state.read || {}).length >= 10,
  books5: () => [...(state.library || []), ...Object.values(state.bookStatus || {})].filter(b => b.status === 'read').length >= 5,
  memory10: () => Object.values(state.cards || {}).filter(c => c.box >= 3).length >= 10,
  read30: () => Object.keys(state.read || {}).length >= 30,
  tools5: () => state.notes.filter(n => n.kind === 'tool').length >= 5,
  first: (s) => s.active > 0,
  perfect: (s) => s.perfect > 0,
  streak3: (s, st) => st.best >= 3,
  streak7: (s, st) => st.best >= 7,
  streak30: (s, st) => st.best >= 30,
  early: (s) => s.early,
  ch10: (s) => s.challenges >= 10,
  ch50: (s) => s.challenges >= 50,
  think10: (s) => s.reflections >= 10,
  notes5: () => state.notes.length >= 5,
  calm5: (s) => s.practices >= 5,
  virtues: (s) => s.morningVirtues >= 4,
};
// Devuelve las insignias nuevas desbloqueadas
export function checkAchievements() {
  const s = stats(), st = streaks(), fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements[a.id] && RULES[a.id]?.(s, st)) { state.achievements[a.id] = Date.now(); fresh.push(a); }
  }
  if (fresh.length) save(true);
  return fresh;
}


/* ═════════════ Memoria: repaso espaciado ═════════════ */
// Cada píldora leída es una «ficha» que vuelve a repasarse a los 1, 3, 7, 16, 35 y 90 días.
// Si aciertas, sube de caja y el próximo repaso se aleja; si fallas, vuelve a empezar.
const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
export function addCard(id) {
  state.cards = state.cards || {};
  if (!state.cards[id]) state.cards[id] = { box: 0, due: addDays(todayKey(), INTERVALS[0]), reps: 0, lapses: 0 };
  save();
}
export function dueCards(k = todayKey()) {
  return Object.entries(state.cards || {}).filter(([, c]) => c.due <= k).sort((a, b) => a[1].box - b[1].box || (a[1].due < b[1].due ? -1 : 1)).map(([id]) => id);
}
export function reviewAnswer(id, correct) {
  const c = state.cards?.[id]; if (!c) return;
  c.reps++;
  if (correct) c.box = Math.min(c.box + 1, INTERVALS.length - 1); else { c.box = 0; c.lapses++; }
  c.due = addDays(todayKey(), correct ? INTERVALS[c.box] : 1);
  save();
}
// Las píldoras leídas antes de existir el repaso se convierten en fichas pendientes
(function migrateCards() {
  state.cards = state.cards || {}; state.summaries = state.summaries || {};
  let changed = false;
  for (const id of Object.keys(state.read || {})) {
    if (!state.cards[id]) { state.cards[id] = { box: 0, due: todayKey(), reps: 0, lapses: 0 }; changed = true; }
  }
  if (changed) save(true);
})();
