// Entrenamiento: todo lo que haces en la app suma puntos al área que trabaja.
//
// Areté significa excelencia, y Aristóteles distinguía dos tipos:
//   · Virtudes del carácter (éticas): se entrenan con hábitos → las 8 áreas.
//   · Virtudes de la mente (dianoéticas): se cultivan aprendiendo → cultura, memoria y expresión.
// El test mide cómo te sientes; los puntos muestran lo que entrenas. Las dos cosas juntas cuentan tu evolución.
import { state, keyOf, dayKeyOf, appNow, fromKey, byId, filled, tagsOf } from './store.js';
import { AREA_IDS, AREAS } from './eudaimonia.js';
import { CULTURE, CULT_CATS } from './culture.js';

const PRACTICE_AREA = { pr1: 'serenidad', pr2: 'juicio', pr3: 'juicio', pr4: 'juicio', pr5: 'proposito', pr6: 'conexion', pr7: 'serenidad', pr8: 'serenidad', pr9: 'presencia', pr10: 'presencia', pr11: 'conexion', pr12: 'serenidad', pr13: 'juicio', pr14: 'autocompasion', pr15: 'proposito', pr16: 'proposito' };
const TOOL_AREA = { 't-abc': 'juicio', 't-control': 'juicio', 't-notario': 'juicio', 't-rain': 'serenidad', 't-compasion': 'autocompasion', 't-defusion': 'juicio', 't-perspectiva': 'juicio', 't-peor': 'coraje', 't-sentidos': 'presencia', 't-ira': 'serenidad', 't-valores': 'proposito' };
const JOURNAL_AREA = { raices: 'autocompasion', emociones: 'serenidad', amor: 'conexion', sombra: 'coraje', proposito: 'proposito', trabajo: 'proposito', cuerpo: 'presencia', tiempo: 'proposito', gratitud: 'conexion', futuro: 'proposito', identidad: 'juicio', perdon: 'autocompasion' };
export const MIND = { cultura: 'Cultura', memoria: 'Memoria', oral: 'Expresión oral', escritura: 'Escritura' };

const add = (o, k, n) => { if (k) o[k] = (o[k] || 0) + n; };
const dayOf = ts => dayKeyOf(ts);

// Puntos de un día concreto: { areas: {...}, mind: {...}, why: [...] }
export function dayPoints(k) {
  const areas = {}, mind = {}, why = [];
  const d = state.days[k];
  if (d) {
    d.challenges.forEach(c => { if (!c.done) return; const t = tagsOf(c.id); add(areas, t[0], 3); add(areas, t[1], 1); why.push(['reto', t[0]]); });
    if (d.morningDone && d.focus) add(areas, d.focus, 2);
    if (d.reflectionDone) add(areas, tagsOf(d.questionId)[0] || d.focus, 2);
    if (d.eveningDone && d.focus) add(areas, d.focus, d.checkin ? 3 : 2);
    (d.practices || []).forEach(id => add(areas, PRACTICE_AREA[id], 2));
    if (d.reviewDone) add(mind, 'memoria', 2);
  }
  state.notes.forEach(n => {
    if (dayOf(n.created) !== k || !filled(n.body)) return;
    if (n.kind === 'tool') add(areas, TOOL_AREA[n.toolId], 2);
    else { add(areas, JOURNAL_AREA[n.theme], 2); add(mind, 'escritura', 1); }
  });
  Object.entries(state.read || {}).forEach(([id, ts]) => { if (dayOf(ts) === k) add(mind, 'cultura', 3); });
  (state.oral || []).forEach(o => { if (o.date === k) add(mind, 'oral', 2); });
  return { areas, mind };
}

function sumRange(fromK, toK) {
  const areas = {}, mind = {};
  const keys = new Set([...Object.keys(state.days), ...state.notes.map(n => dayOf(n.created)), ...Object.values(state.read || {}).map(dayOf), ...(state.oral || []).map(o => o.date)]);
  [...keys].filter(k => k >= fromK && k <= toK).forEach(k => {
    const p = dayPoints(k);
    Object.entries(p.areas).forEach(([a, n]) => add(areas, a, n));
    Object.entries(p.mind).forEach(([a, n]) => add(mind, a, n));
  });
  return { areas, mind };
}
const back = n => { const d = appNow(); d.setDate(d.getDate() - n); return keyOf(d); };
export const today = () => keyOf(appNow());
export const allTime = () => sumRange('0000-00-00', '9999-99-99');
export const week = () => sumRange(back(6), today());
export const prevWeek = () => sumRange(back(13), back(7));
export const lastDays = n => sumRange(back(n - 1), today());

// Nivel de cada área según los puntos acumulados (cada nivel cuesta un poco más)
export const levelOf = pts => 1 + Math.floor(Math.sqrt((pts || 0) / 8));
export const nextLevelAt = lvl => 8 * lvl * lvl;
// Progreso dentro del nivel actual (0–1)
export function levelProgress(pts) {
  const lvl = levelOf(pts), from = nextLevelAt(lvl - 1), to = nextLevelAt(lvl);
  return ((pts || 0) - from) / (to - from);
}
// Valoración estilo carta de jugador (10–99): la decena es el nivel y las unidades, lo que llevas de él
export const rating = pts => Math.min(99, levelOf(pts) * 10 + Math.floor(levelProgress(pts) * 10));

export function series(n = 21) {
  return Array.from({ length: n }, (_, i) => {
    const k = back(n - 1 - i); const p = dayPoints(k);
    const total = Object.values(p.areas).reduce((s, x) => s + x, 0) + Object.values(p.mind).reduce((s, x) => s + x, 0);
    return { k, total, date: fromKey(k) };
  });
}
// Entrenamiento de las últimas 4 semanas en escala 0-100 (30 puntos por área = 100)
export function trainingShape() {
  const p = lastDays(28).areas;
  return Object.fromEntries(AREA_IDS.map(a => [a, Math.min(100, Math.round((p[a] || 0) / 30 * 100))]));
}
export function cultureBreadth() {
  return Object.entries(CULT_CATS).map(([id, c]) => {
    const all = CULTURE.filter(p => p.cat === id);
    return { id, name: c.name, color: c.color, read: all.filter(p => state.read?.[p.id]).length, total: all.length };
  });
}
export const areaName = a => AREAS[a]?.name || a;
