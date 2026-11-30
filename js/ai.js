// Mentor con IA (Claude) y señales locales.
//
// · Sin clave: todo funciona con reglas locales (comprobación básica del resumen,
//   áreas abandonadas, gustos de lectura).
// · Con clave de API de Anthropic: Claude revisa tus resúmenes y te da consejos personalizados.
//   La clave se guarda solo en este dispositivo y las llamadas van directamente del iPhone a Anthropic.
import { state, save, todayKey, keyOf, fromKey, byId, filled, rankedAreas, score, tagsOf } from './store.js';
import { CHALLENGES, PRACTICES, QUESTIONS } from './data.js';
import { CULTURE, CULT_CATS } from './culture.js';
import { TOOLS } from './tools.js';
import { GUIDES } from './guides.js';
import { AREAS, AREA_IDS } from './eudaimonia.js';
import { JOURNAL } from './journal.js';

// SDK oficial de Anthropic para JavaScript, cargado como módulo ES (versión fija)
const SDK_URL = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm';
export const MODEL = 'claude-opus-5-5';

export const aiOn = () => !!state.ai?.key;
let sdk = null;
async function getClient() {
  if (!sdk) sdk = await import(SDK_URL);
  const Anthropic = sdk.default;
  return { Anthropic, client: new Anthropic({ apiKey: state.ai.key, dangerouslyAllowBrowser: true }) };
}

// Traduce los errores del SDK a mensajes comprensibles
function friendly(err, Anthropic) {
  if (!navigator.onLine) return 'No hay conexión a internet.';
  if (Anthropic) {
    if (err instanceof Anthropic.AuthenticationError) return 'La clave de API no es válida. Revísala en Perfil.';
    if (err instanceof Anthropic.PermissionDeniedError) return 'Tu clave no tiene permiso para usar este modelo.';
    if (err instanceof Anthropic.RateLimitError) return 'Has hecho muchas peticiones seguidas o has llegado a tu límite de gasto. Inténtalo más tarde.';
    if (err instanceof Anthropic.BadRequestError) return 'La petición no es válida: ' + (err.message || '').slice(0, 140);
    if (err instanceof Anthropic.APIConnectionError) return 'No se pudo conectar con Anthropic. Comprueba tu conexión.';
    if (err instanceof Anthropic.APIError) return `Error del servicio (${err.status ?? '?'}). Inténtalo de nuevo en un rato.`;
  }
  if (err?.message === 'refusal') return 'El modelo no ha podido responder a esta petición.';
  if (err instanceof SyntaxError) return 'La respuesta llegó incompleta. Inténtalo de nuevo.';
  return 'No se pudo completar: ' + (err?.message || 'error desconocido');
}

// Una llamada a Claude que devuelve JSON validado contra un esquema
async function askJSON({ system, prompt, schema, effort = 'medium' }) {
  let Anthropic;
  try {
    const c = await getClient(); Anthropic = c.Anthropic;
    const res = await c.client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort, format: { type: 'json_schema', schema } },
    });
    if (res.stop_reason === 'refusal') throw new Error('refusal');
    if (res.stop_reason === 'max_tokens') throw new SyntaxError('max_tokens');
    const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
    state.ai.uses = (state.ai.uses || 0) + 1; state.ai.tokens = (state.ai.tokens || 0) + (res.usage?.input_tokens || 0) + (res.usage?.output_tokens || 0); save();
    return JSON.parse(text);
  } catch (err) {
    throw new Error(friendly(err, Anthropic));
  }
}

export async function testConnection() {
  const r = await askJSON({
    system: 'Respondes solo con el JSON pedido.',
    prompt: 'Saluda en una frase breve en español de España a alguien que empieza a usar una app de crecimiento personal.',
    schema: { type: 'object', properties: { saludo: { type: 'string' } }, required: ['saludo'], additionalProperties: false },
    effort: 'low',
  });
  return r.saludo;
}

/* ═════════════ 1. Revisión del resumen (técnica Feynman) ═════════════ */
const STOP = new Set('para como pero porque cuando donde desde hasta entre sobre todo toda todos todas este esta estos estas aquel tambien solo cada hacia segun sino siempre nunca mismo misma otros otras puede pueden tiene tienen hacer estaba habia fueron quien quienes menos mucho mucha muchos tanto parte despues antes ahora luego aunque mientras'.split(' '));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const terms = s => (norm(s).match(/[a-zñ]{5,}/g) || []).filter(w => !STOP.has(w)).map(w => w.slice(0, 6));

// Comprobación básica sin IA: ¿aparecen en tu resumen las palabras clave de cada idea clave?
export function basicCheck(pill, summary) {
  const have = new Set(terms(summary));
  return pill.keys.map(k => {
    const kt = [...new Set(terms(k))];
    const hits = kt.filter(t => have.has(t)).length;
    return { key: k, ok: hits >= Math.max(1, Math.ceil(kt.length * 0.25)) };
  });
}

const FEYNMAN_SCHEMA = {
  type: 'object',
  properties: {
    nivel: { type: 'string', enum: ['excelente', 'bien', 'mejorable', 'incompleto'] },
    aciertos: { type: 'array', items: { type: 'string' } },
    falta: { type: 'array', items: { type: 'string' } },
    errores: { type: 'array', items: { type: 'string' } },
    consejo: { type: 'string' },
    version_mejorada: { type: 'string' },
  },
  required: ['nivel', 'aciertos', 'falta', 'errores', 'consejo', 'version_mejorada'],
  additionalProperties: false,
};

export async function reviewSummary(pill, summary) {
  const text = pill.sections.map(s => `## ${s.h}\n${s.p.join('\n')}`).join('\n\n');
  const system = `Eres el mentor de aprendizaje de Areté, una app personal de crecimiento. El usuario acaba de leer una lectura breve y la ha resumido con sus propias palabras, sin mirar el texto (técnica Feynman). Tu tarea es ayudarle a recordar mejor.

Reglas:
- Compara el resumen SOLO con la lectura que te doy. No añadas datos que no estén en ella.
- Si el resumen afirma algo que contradice la lectura, señálalo en "errores" con tacto y di lo correcto.
- "aciertos": 1-3 cosas que ha captado bien. "falta": 0-3 ideas importantes de la lectura que no ha mencionado. "errores": solo errores reales; lista vacía si no hay.
- "consejo": una frase concreta para recordarlo mejor (una imagen, una conexión, una pregunta).
- "version_mejorada": su mismo resumen mejorado, respetando su voz, en 2-4 frases.
- No penalices el estilo ni la ortografía: lo importante es la comprensión.
- Tutea, en español de España, con calidez y honestidad. Sin halagos vacíos.`;
  const prompt = `LECTURA: «${pill.title}»\n\n${text}\n\nIDEAS CLAVE:\n${pill.keys.map((k, i) => `${i + 1}. ${k}`).join('\n')}\n\nRESUMEN DEL USUARIO:\n«${summary}»`;
  return askJSON({ system, prompt, schema: FEYNMAN_SCHEMA, effort: 'medium' });
}

/* ═════════════ 2. Señales locales: avances, gustos y lo abandonado ═════════════ */
function lastDays(n) {
  const out = []; const base = new Date();
  for (let i = 0; i < n; i++) { const d = new Date(base); d.setDate(base.getDate() - i); const k = keyOf(d); if (state.days[k]) out.push([k, state.days[k]]); }
  return out;
}

export function signals() {
  const recent = lastDays(14);
  // Actividad por área en las dos últimas semanas
  const act = Object.fromEntries(AREA_IDS.map(a => [a, 0]));
  recent.forEach(([, d]) => {
    d.challenges.forEach(c => { if (c.done) { const a = tagsOf(c.id)[0]; if (a) act[a]++; } });
    if (d.morningDone && d.focus) act[d.focus]++;
  });
  const neglectedAreas = [...AREA_IDS].sort((a, b) => act[a] - act[b] || score(a) - score(b));
  // Cultura: lecturas, interés declarado y aciertos por tema
  const cats = Object.fromEntries(Object.keys(CULT_CATS).map(c => [c, { read: 0, total: 0, interest: state.interest?.[c] || 0, ok: state.quizStats?.[c]?.ok || 0, q: state.quizStats?.[c]?.total || 0 }]));
  CULTURE.forEach(p => { cats[p.cat].total++; if (state.read?.[p.id]) cats[p.cat].read++; });
  const catIds = Object.keys(cats);
  const favCats = catIds.filter(c => cats[c].interest > 0 || cats[c].read > 0).sort((a, b) => (cats[b].interest * 2 + cats[b].read) - (cats[a].interest * 2 + cats[a].read));
  const neglectedCats = [...catIds].sort((a, b) => (cats[a].read / cats[a].total) - (cats[b].read / cats[b].total) || cats[a].interest - cats[b].interest);
  // Herramientas: cuáles usas y cuánto te bajan el malestar
  const toolStats = {};
  state.notes.filter(n => n.kind === 'tool' && n.before != null).forEach(n => {
    const s = toolStats[n.toolId] = toolStats[n.toolId] || { uses: 0, drop: 0 };
    s.uses++; s.drop += (n.before - n.after);
  });
  const bestTool = Object.entries(toolStats).filter(([, s]) => s.uses).sort((a, b) => b[1].drop / b[1].uses - a[1].drop / a[1].uses)[0];
  // Ánimo y comprobaciones de la noche
  const moods = recent.map(([, d]) => d.mood).filter(Boolean);
  const avgMood = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null;
  // Prácticas que nunca has probado
  const usedPractices = new Set(Object.values(state.days).flatMap(d => d.practices || []));
  const unusedPractices = PRACTICES.filter(p => !usedPractices.has(p.id));
  return { act, neglectedAreas, cats, favCats, neglectedCats, toolStats, bestTool, avgMood, activeDays: recent.filter(([, d]) => d.challenges.some(c => c.done) || d.morningDone).length, unusedPractices };
}

const pick = list => list[Math.floor(Math.random() * list.length)];
const routeChallenges = () => CHALLENGES.filter(c => GUIDES[c.id]?.type !== 'trigger');

// Consejo local (sin IA): equilibrar lo abandonado con lo que te gusta
export function localMentor() {
  const s = signals();
  const area = s.neglectedAreas[0];
  const cat = s.neglectedCats[0];
  const recs = [];
  const ch = routeChallenges().filter(c => tagsOf(c.id)[0] === area);
  if (ch.length) recs.push({ tipo: 'reto', id: pick(ch).id, porque: `Llevas poco tiempo trabajando tu ${AREAS[area].name.toLowerCase()}.` });
  const pill = CULTURE.find(p => p.cat === cat && !state.read?.[p.id]);
  if (pill) recs.push({ tipo: 'pildora', id: pill.id, porque: `${CULT_CATS[cat].name} es el tema que menos has explorado.` });
  if (s.bestTool) recs.push({ tipo: 'herramienta', id: s.bestTool[0], porque: 'Es la herramienta que más te ha bajado el malestar.' });
  else if (s.unusedPractices.length) { const p = pick(s.unusedPractices); recs.push({ tipo: 'practica', id: p.id, porque: 'Todavía no la has probado.' }); }
  return {
    local: true,
    saludo: s.activeDays >= 5 ? 'Llevas una buena racha estas dos semanas.' : 'Cada día cuenta, aunque sea poco.',
    observacion: `En las últimas dos semanas, el área que más has descuidado es ${AREAS[area].name.toLowerCase()}, y el tema de cultura que menos has explorado es ${CULT_CATS[cat].name.toLowerCase()}. Ser una persona completa es también cuidar lo que menos te apetece.`,
    area_descuidada: { area, porque: AREAS[area].desc },
    recomendaciones: recs,
    pregunta: '¿Qué parte de ti estás dejando de lado últimamente y por qué?',
  };
}

/* ═════════════ 3. Mentor con IA ═════════════ */
function catalog() {
  return {
    retos: routeChallenges().map(c => `${c.id}: ${c.title} [${(tagsOf(c.id) || []).join(', ')}]`),
    pildoras: CULTURE.filter(p => !state.read?.[p.id]).map(p => `${p.id}: ${p.title} [${CULT_CATS[p.cat].name}]`),
    herramientas: TOOLS.map(t => `${t.id}: ${t.title}`),
    practicas: PRACTICES.map(p => `${p.id}: ${p.title}`),
    temas_diario: JOURNAL.map(t => `${t.id}: ${t.theme}`),
  };
}

function recentWriting(share) {
  if (!share) return 'El usuario ha preferido no compartir sus escritos; usa solo los datos.';
  const cut = (t, n = 280) => (t || '').trim().replace(/\s+/g, ' ').slice(0, n);
  const out = [];
  lastDays(7).forEach(([k, d]) => {
    const q = byId(QUESTIONS, d.questionId)?.text;
    if (filled(d.answer)) out.push(`[${k}] Pregunta «${q}»: ${cut(d.answer)}`);
    if (filled(d.review?.bien)) out.push(`[${k}] Lo que hizo bien: ${cut(d.review.bien, 160)}`);
    if (filled(d.review?.mal)) out.push(`[${k}] Lo que podría mejorar: ${cut(d.review.mal, 160)}`);
    if (filled(d.gratitude)) out.push(`[${k}] Gratitud: ${cut(d.gratitude, 120)}`);
    d.challenges.filter(c => c.done && filled(c.note)).forEach(c => out.push(`[${k}] Reto «${byId(CHALLENGES, c.id)?.title}» (${c.feel || ''}): ${cut(c.note, 160)}`));
  });
  state.notes.filter(n => n.updated > Date.now() - 7 * 864e5 && filled(n.body)).slice(-6).forEach(n => out.push(`[diario] ${n.prompt || n.title || 'Nota'}: ${cut(n.body)}${n.emotions?.length ? ` (emociones: ${n.emotions.join(', ')})` : ''}`));
  return out.length ? out.join('\n') : 'No hay escritos recientes.';
}

const MENTOR_SCHEMA = {
  type: 'object',
  properties: {
    saludo: { type: 'string' },
    observacion: { type: 'string' },
    fortaleza: { type: 'string' },
    area_descuidada: {
      type: 'object',
      properties: { area: { type: 'string', enum: AREA_IDS }, porque: { type: 'string' } },
      required: ['area', 'porque'], additionalProperties: false,
    },
    interes_detectado: { type: 'string' },
    recomendaciones: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tipo: { type: 'string', enum: ['reto', 'pildora', 'herramienta', 'practica', 'tema_diario'] },
          id: { type: 'string' },
          porque: { type: 'string' },
        },
        required: ['tipo', 'id', 'porque'], additionalProperties: false,
      },
    },
    pregunta: { type: 'string' },
  },
  required: ['saludo', 'observacion', 'fortaleza', 'area_descuidada', 'interes_detectado', 'recomendaciones', 'pregunta'],
  additionalProperties: false,
};

export async function askMentor() {
  const s = signals(); const p = state.profile;
  const share = state.ai?.share !== false;
  const system = `Eres el mentor personal de ${state.name || 'el usuario'} en Areté, una app de crecimiento personal basada en el estoicismo, el mindfulness y la psicología basada en la evidencia. Su objetivo es la eudaimonía: ser cada día una versión más completa de sí mismo.

Cómo actúas:
- Lees sus datos y escritos recientes y detectas patrones: lo que avanza, lo que evita, lo que le interesa, lo que tiene abandonado.
- Equilibras dos cosas: apoyarte en lo que le gusta y empujarle con suavidad hacia lo que tiene descuidado para que sea más completo.
- Recomiendas SOLO contenido del catálogo, usando sus ids exactos. 3 o 4 recomendaciones variadas.
- "observacion": 2-3 frases concretas sobre un patrón real, citando con tacto algo de lo que ha hecho o escrito si lo hay. Nada genérico.
- "fortaleza": algo que está haciendo bien, en una frase.
- "pregunta": una pregunta profunda y personal para su diario, basada en lo que has visto.
- Si detectas señales de malestar serio, recomienda una herramienta y sugiere con delicadeza hablar con alguien de confianza o un profesional. No diagnostiques.
- No inventes datos científicos. Tutea, en español de España, cálido, directo y breve.`;
  const prompt = `PERFIL
- Puntuación de áreas (0-100): ${AREA_IDS.map(a => `${AREAS[a].name} ${score(a)}`).join(', ')}
- Áreas de crecimiento: ${rankedAreas().slice(0, 3).map(a => AREAS[a].name).join(', ')}
- Tendencias: ${Object.entries(p.trends || {}).filter(([, t]) => t).map(([a, t]) => `${AREAS[a].name}: ${t}`).join(', ') || 'sin datos'}
- Ámbitos donde más le afectan las cosas: ${Object.entries(p.domains || {}).map(([a, l]) => `${AREAS[a].name}: ${l.join('/')}`).join('; ') || 'sin datos'}
- Valores: ${p.values.join(', ') || 'sin datos'}
${share && filled(p.dream) ? `- Lo que quiere que cambie este año: «${p.dream.slice(0, 400)}»` : ''}
${share && p.notes?.length ? `- Matices que ha contado: ${p.notes.slice(-5).map(n => `«${n.text.slice(0, 140)}»`).join(' ')}` : ''}

ACTIVIDAD (últimos 14 días)
- Días activos: ${s.activeDays}
- Retos y focos por área: ${AREA_IDS.map(a => `${AREAS[a].name} ${s.act[a]}`).join(', ')}
- Ánimo medio (1-5): ${s.avgMood ? s.avgMood.toFixed(1) : 'sin datos'}
- Cultura por tema (leídas/total, interés declarado, aciertos/preguntas): ${Object.entries(s.cats).map(([c, v]) => `${CULT_CATS[c].name} ${v.read}/${v.total}, interés ${v.interest}, ${v.ok}/${v.q}`).join('; ')}
- Herramientas usadas (usos, bajada media del malestar): ${Object.entries(s.toolStats).map(([id, v]) => `${TOOLS.find(t => t.id === id)?.title} ${v.uses}, ${(v.drop / v.uses).toFixed(1)}`).join('; ') || 'ninguna'}
- Libros leídos: ${[...(state.library || []), ...Object.values(state.bookStatus || {})].filter(b => b.status === 'read').length}

ESCRITOS RECIENTES
${recentWriting(share)}

CATÁLOGO (usa solo estos ids)
Retos: ${catalog().retos.join(' | ')}
Píldoras sin leer: ${catalog().pildoras.join(' | ') || 'ninguna'}
Herramientas: ${catalog().herramientas.join(' | ')}
Prácticas: ${catalog().practicas.join(' | ')}
Temas del diario: ${catalog().temas_diario.join(' | ')}`;
  const r = await askJSON({ system, prompt, schema: MENTOR_SCHEMA, effort: 'medium' });
  // Solo aceptamos recomendaciones que existan de verdad en la app
  const exists = { reto: id => routeChallenges().some(c => c.id === id), pildora: id => CULTURE.some(p => p.id === id), herramienta: id => TOOLS.some(t => t.id === id), practica: id => PRACTICES.some(p => p.id === id), tema_diario: id => JOURNAL.some(t => t.id === id) };
  r.recomendaciones = (r.recomendaciones || []).filter(x => exists[x.tipo]?.(x.id)).slice(0, 4);
  return r;
}

export function getMentor() {
  const m = state.ai?.mentor;
  return m && m.date === todayKey() ? m.data : null;
}
export function setMentor(data) {
  state.ai = state.ai || {}; state.ai.mentor = { date: todayKey(), data };
  // La IA puede señalar un área descuidada: se tendrá en cuenta al elegir tu enfoque de los próximos días
  if (data.area_descuidada?.area) state.ai.boost = { area: data.area_descuidada.area, until: keyOf(new Date(Date.now() + 3 * 864e5)) };
  save(true);
}
