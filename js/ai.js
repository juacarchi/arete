// Mentor con IA (Claude) y señales locales.
//
// · Sin clave: todo funciona con reglas locales (comprobación básica del resumen,
//   áreas abandonadas, gustos de lectura).
// · Con clave de API de Anthropic: Claude revisa tus resúmenes y te da consejos personalizados.
//   La clave se guarda solo en este dispositivo y las llamadas van directamente del iPhone a Anthropic.
import { state, save, todayKey, keyOf, dayKeyOf, appNow, fromKey, byId, filled, rankedAreas, score, tagsOf } from './store.js';
import { CHALLENGES, PRACTICES, QUESTIONS } from './data.js';
import { CULTURE, CULT_CATS } from './culture.js';
import { TOOLS } from './tools.js';
import { GUIDES } from './guides.js';
import { AREAS, AREA_IDS } from './eudaimonia.js';
import { JOURNAL } from './journal.js';

// SDK oficial de Anthropic para JavaScript, cargado como módulo ES (versión fija)
const SDK_URL = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm';
// Tres niveles. El económico es el predeterminado: unas 40 veces más barato que el máximo.
export const TIERS = {
  eco: { model: 'claude-haiku-5-5', name: 'Económico', label: 'Claude Haiku 5.5', price: [0.10, 0.50], est: 'menos de 0,1 céntimos por consejo' },
  std: { model: 'claude-sonnet-5-5', name: 'Equilibrado', label: 'Claude Sonnet 5.5', price: [2, 10], est: 'unos 1-2 céntimos por consejo' },
  max: { model: 'claude-opus-5-5', name: 'Máximo', label: 'Claude Opus 5.5', price: [4, 20], est: 'unos 2-4 céntimos por consejo' },
};
export const tier = () => TIERS[state.ai?.tier] || TIERS.eco;
export const MODEL = TIERS.eco.model;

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

// Una llamada a Claude que devuelve JSON validado contra un esquema, con el coste medido
async function askJSON({ system, prompt, schema, effort = 'low', task = 'otro', forceTier = null }) {
  let Anthropic;
  const t = forceTier ? TIERS[forceTier] : tier();
  try {
    const c = await getClient(); Anthropic = c.Anthropic;
    const params = {
      model: t.model,
      max_tokens: 8000,
      system,
      messages: [{ role: 'user', content: prompt }],
      output_config: { effort, format: { type: 'json_schema', schema } },
    };
    // Haiku no admite reintento automático en otro modelo; Sonnet y Opus sí
    const res = t === TIERS.eco
      ? await c.client.messages.create(params)
      : await c.client.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
    if (res.stop_reason === 'refusal') throw new Error('refusal');
    if (res.stop_reason === 'max_tokens') throw new SyntaxError('max_tokens');
    const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
    track(res.usage, t, task);
    return JSON.parse(text);
  } catch (err) {
    throw new Error(friendly(err, Anthropic));
  }
}

// Coste real de cada llamada a partir de los tokens que devuelve la API
function track(u = {}, t, task) {
  const [pin, pout] = t.price;
  const inTok = u.input_tokens || 0, outTok = u.output_tokens || 0;
  const cost = (inTok * pin + (u.cache_creation_input_tokens || 0) * pin * 1.25 + (u.cache_read_input_tokens || 0) * pin * 0.1 + outTok * pout) / 1e6;
  const a = state.ai;
  a.uses = (a.uses || 0) + 1; a.tokens = (a.tokens || 0) + inTok + outTok;
  a.cost = (a.cost || 0) + cost; a.lastCost = cost;
  a.calls = [...(a.calls || []), { date: todayKey(), task, model: t.label, in: inTok, out: outTok, cost }].slice(-30);
  save();
}
export const fmtUSD = n => `${(n || 0).toLocaleString('es-ES', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} $`;

export async function testConnection() {
  const r = await askJSON({
    system: 'Respondes solo con el JSON pedido.',
    prompt: 'Saluda en una frase breve en español de España a alguien que empieza a usar una app de crecimiento personal.',
    schema: { type: 'object', properties: { saludo: { type: 'string' } }, required: ['saludo'], additionalProperties: false },
    effort: 'low', task: 'prueba', forceTier: 'eco',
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

const ORAL_SCHEMA = {
  ...FEYNMAN_SCHEMA,
  properties: {
    ...FEYNMAN_SCHEMA.properties,
    oral: {
      type: 'object',
      properties: {
        estructura: { type: 'string' },
        claridad: { type: 'string' },
        muletillas: { type: 'string' },
        consejo_oral: { type: 'string' },
      },
      required: ['estructura', 'claridad', 'muletillas', 'consejo_oral'], additionalProperties: false,
    },
  },
  required: [...FEYNMAN_SCHEMA.required, 'oral'],
};
export async function reviewSummary(pill, summary, oral = null) {
  const text = pill.sections.map(s => `## ${s.h}\n${s.p.join('\n')}`).join('\n\n');
  const system = `Eres el mentor de aprendizaje de Areté, una app personal de crecimiento. El usuario acaba de leer una lectura breve y la ha resumido con sus propias palabras, sin mirar el texto (técnica Feynman). Tu tarea es ayudarle a recordar mejor.

Reglas:
- Compara el resumen SOLO con la lectura que te doy. No añadas datos que no estén en ella.
- Si el resumen afirma algo que contradice la lectura, señálalo en "errores" con tacto y di lo correcto.
- Sé breve: cada elemento de las listas en una frase corta.
- "aciertos": 1-2 cosas que ha captado bien. "falta": 0-2 ideas importantes de la lectura que no ha mencionado. "errores": solo errores reales; lista vacía si no hay.
- "consejo": una frase concreta para recordarlo mejor (una imagen, una conexión, una pregunta).
- "version_mejorada": su mismo resumen mejorado, respetando su voz, en 2-3 frases.
- No penalices el estilo ni la ortografía: lo importante es la comprensión.
- Tutea, en español de España, con calidez y honestidad. Sin halagos vacíos.
${aboutText() ? `\nSobre el usuario:\n${aboutText()}` : ''}`;
  const oralRules = oral ? `

Además, el usuario está trabajando su EXPRESIÓN ORAL: esta vez lo ha contado en voz alta y lo que recibes es la transcripción automática (puede tener errores de reconocimiento y no recoge la entonación ni las pausas; no le culpes de eso).
Duración: ${Math.round(oral.secs)} s · ${oral.words} palabras · ${oral.wpm} palabras por minuto · muletillas detectadas: ${oral.fillerCount ? Object.entries(oral.fillers).map(([f, n]) => `${f} ×${n}`).join(', ') : 'ninguna'} (el reconocimiento suele omitir «eh» y «em», así que pueden ser más).
En "oral": "estructura" (¿tiene inicio, desarrollo y cierre? ¿engancha al principio?), "claridad" (¿se entiende a la primera? ¿frases demasiado largas?), "muletillas" (qué repite y cómo sustituirlo por pausas), "consejo_oral" (un ejercicio concreto para la próxima vez). Una o dos frases cada uno, concretas y amables.` : '';
  const prompt = `LECTURA: «${pill.title}»\n\n${text}\n\nIDEAS CLAVE:\n${pill.keys.map((k, i) => `${i + 1}. ${k}`).join('\n')}\n\nRESUMEN DEL USUARIO:\n«${summary}»`;
  return askJSON({ system: system + oralRules, prompt, schema: oral ? ORAL_SCHEMA : FEYNMAN_SCHEMA, effort: 'low', task: oral ? 'resumen oral' : 'resumen' });
}

/* ═════════════ 2. Señales locales: avances, gustos y lo abandonado ═════════════ */
function lastDays(n) {
  const out = []; const base = appNow();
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
export const PREFS = {
  tono: [['suave', 'Suave y comprensivo'], ['equilibrado', 'Equilibrado'], ['exigente', 'Exigente y directo']],
  estilo: [['practico', 'Práctico: acciones concretas'], ['mixto', 'Mezcla'], ['reflexivo', 'Reflexivo: preguntas y perspectiva']],
  largo: [['breve', 'Breve'], ['detallado', 'Detallado']],
};
const prefLabel = (k, v) => PREFS[k].find(x => x[0] === v)?.[1] || '';

export function titleOf(tipo, id) {
  if (tipo === 'reto') return byId(CHALLENGES, id)?.title;
  if (tipo === 'pildora') return CULTURE.find(p => p.id === id)?.title;
  if (tipo === 'herramienta') return TOOLS.find(t => t.id === id)?.title;
  if (tipo === 'practica') return byId(PRACTICES, id)?.title;
  if (tipo === 'tema_diario') return `Escribir sobre ${JOURNAL.find(t => t.id === id)?.theme}`;
  return id;
}
// ¿Hizo lo que el mentor le recomendó?
export function recOutcome(rec, ts) {
  const since = dayKeyOf(ts);
  const days = Object.entries(state.days).filter(([k]) => k >= since).map(([, d]) => d);
  if (rec.tipo === 'reto') return days.some(d => d.challenges.some(c => c.id === rec.id && c.done));
  if (rec.tipo === 'pildora') return (state.read?.[rec.id] || 0) >= ts;
  if (rec.tipo === 'herramienta') return state.notes.some(n => n.kind === 'tool' && n.toolId === rec.id && n.created >= ts);
  if (rec.tipo === 'practica') return days.some(d => (d.practices || []).includes(rec.id));
  if (rec.tipo === 'tema_diario') return state.notes.some(n => n.theme === rec.id && n.created >= ts && filled(n.body));
  return false;
}
const fbKey = (date, r) => `${date}|${r.tipo}|${r.id}`;
export function rateRec(date, r, v, why) {
  state.ai.feedback = state.ai.feedback || {};
  const k = fbKey(date, r);
  if (v == null) delete state.ai.feedback[k]; else state.ai.feedback[k] = { v, why: why ?? state.ai.feedback[k]?.why ?? '', title: titleOf(r.tipo, r.id), tipo: r.tipo, date };
  save(true);
}
export const getRating = (date, r) => state.ai?.feedback?.[fbKey(date, r)];

function aboutText() {
  const a = state.ai || {}; const pr = a.prefs || {};
  const lines = [];
  if (filled(a.about)) lines.push(`Lo que el usuario quiere que sepas siempre: «${a.about.trim().slice(0, 1200)}»`);
  const pf = [pr.tono && `tono ${prefLabel('tono', pr.tono)}`, pr.estilo && `estilo ${prefLabel('estilo', pr.estilo)}`, pr.largo && `respuestas ${prefLabel('largo', pr.largo).toLowerCase()}`].filter(Boolean);
  if (pf.length) lines.push(`Cómo quiere que le hables: ${pf.join(', ')}.`);
  return lines.join('\n');
}
function continuity() {
  const a = state.ai || {};
  const out = [];
  out.push(filled(a.memory) ? `TU MEMORIA SOBRE ÉL (escrita por ti en consejos anteriores):\n${a.memory}` : 'TU MEMORIA SOBRE ÉL: todavía no tienes; es vuestro primer consejo.');
  const hist = (a.history || []).slice(-6);
  if (hist.length) out.push('TUS CONSEJOS ANTERIORES Y QUÉ HIZO:\n' + hist.map(h => `- ${h.date}: observaste «${h.observacion.slice(0, 220)}». Recomendaste: ${h.recs.map(r => `${r.title} (${recOutcome(r, h.ts) ? 'lo hizo' : 'no lo hizo'}${getRating(h.date, r) ? `, lo valoró ${getRating(h.date, r).v > 0 ? 'como útil' : 'como poco útil'}${getRating(h.date, r).why ? `: «${getRating(h.date, r).why}»` : ''}` : ''})`).join('; ')}`).join('\n'));
  const talk = (a.talks || []).at(-1);
  if (talk) out.push(`VUESTRA ÚLTIMA CONVERSACIÓN MENSUAL (${talk.date}): objetivo acordado «${talk.objetivo}».${filled(talk.correccion) ? ` Te corrigió: «${talk.correccion.slice(0, 300)}».` : ''}`);
  return out.join('\n\n');
}
const CONTINUITY_RULES = `
Continuidad (muy importante): no empiezas de cero. Tienes una memoria sobre él y el historial de tus consejos anteriores con lo que hizo y cómo los valoró.
- "seguimiento": 1-2 frases que conecten con lo anterior (lo que te dijo, lo que le recomendaste y si lo hizo, cómo ha cambiado algo). Si es el primer consejo, dile que a partir de ahora irás siguiendo su evolución.
- Aprende de sus valoraciones: si algo no le sirvió, cambia de enfoque; si algo le funcionó, constrúyelo.
- No repitas recomendaciones que ya hizo recientemente salvo que tenga sentido volver a ellas, y dilo.
- "memoria_actualizada": reescribe tu memoria sobre él integrando lo nuevo. Conserva lo importante de la anterior (rasgos, patrones, avances, lo que le funciona y lo que no, correcciones que te hizo), elimina lo obsoleto. Máximo 120 palabras, en notas breves, en tercera persona. Es solo para ti; él puede leerla y corregirla.`;

// Solo se envían candidatos relevantes (no todo el catálogo): menos tokens y mejores recomendaciones
function catalog() {
  const sg = signals();
  const areas = [...new Set([...sg.neglectedAreas.slice(0, 2), ...rankedAreas().slice(0, 2)])];
  const retos = routeChallenges().filter(c => areas.includes(tagsOf(c.id)[0])).slice(0, 14);
  const cats = [...new Set([...sg.favCats.slice(0, 2), ...sg.neglectedCats.slice(0, 2)])];
  const pildoras = cats.flatMap(c => CULTURE.filter(p => p.cat === c && !state.read?.[p.id]).slice(0, 2));
  return {
    retos: retos.map(c => `${c.id}: ${c.title} (${AREAS[tagsOf(c.id)[0]]?.name || ''})`),
    pildoras: pildoras.map(p => `${p.id}: ${p.title} (${CULT_CATS[p.cat].name})`),
    herramientas: TOOLS.map(t => `${t.id}: ${t.title}`),
    practicas: PRACTICES.map(p => `${p.id}: ${p.title}`),
    temas_diario: JOURNAL.map(t => `${t.id}: ${t.theme}`),
  };
}

function recentWriting(share) {
  if (!share) return 'El usuario ha preferido no compartir sus escritos; usa solo los datos.';
  const cut = (t, n = 200) => (t || '').trim().replace(/\s+/g, ' ').slice(0, n);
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
  return out.length ? out.slice(-12).join('\n') : 'No hay escritos recientes.';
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
    seguimiento: { type: 'string' },
    memoria_actualizada: { type: 'string' },
  },
  required: ['saludo', 'seguimiento', 'observacion', 'fortaleza', 'area_descuidada', 'interes_detectado', 'recomendaciones', 'pregunta', 'memoria_actualizada'],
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
- No inventes datos científicos. Tutea, en español de España, cálido, directo y breve.
${CONTINUITY_RULES}`;
  const prompt = `${aboutText() ? `SOBRE ÉL, CON SUS PALABRAS\n${aboutText()}\n\n` : ''}${continuity()}

PERFIL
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
- Expresión oral (quiere mejorarla; píldoras contadas en voz alta): ${(state.oral || []).length ? `${state.oral.length} veces; últimas: ${state.oral.slice(-5).map(o => `${o.wpm} ppm, ${o.perMin} muletillas/min`).join(' | ')}` : 'todavía no lo ha probado'}
- Libros leídos: ${[...(state.library || []), ...Object.values(state.bookStatus || {})].filter(b => b.status === 'read').length}

ESCRITOS RECIENTES
${recentWriting(share)}

CATÁLOGO (usa solo estos ids)
${(() => { const c = catalog(); return `Retos: ${c.retos.join(' | ')}
Píldoras sin leer: ${c.pildoras.join(' | ') || 'ninguna'}
Herramientas: ${c.herramientas.join(' | ')}
Prácticas: ${c.practicas.join(' | ')}
Temas del diario: ${c.temas_diario.join(' | ')}`; })()}`;
  const r = await askJSON({ system, prompt, schema: MENTOR_SCHEMA, effort: tier() === TIERS.eco ? 'medium' : 'low', task: 'mentor' });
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
  if (filled(data.memoria_actualizada)) { state.ai.memory = data.memoria_actualizada.trim(); state.ai.memUpdated = Date.now(); }
  state.ai.history = (state.ai.history || []).filter(h => h.date !== todayKey());
  state.ai.history.push({ date: todayKey(), ts: Date.now(), observacion: data.observacion || '', area: data.area_descuidada?.area || '', recs: (data.recomendaciones || []).map(r => ({ tipo: r.tipo, id: r.id, title: titleOf(r.tipo, r.id) })) });
  state.ai.history = state.ai.history.slice(-40);
  // La IA puede señalar un área descuidada: se tendrá en cuenta al elegir tu enfoque de los próximos días
  if (data.area_descuidada?.area) state.ai.boost = { area: data.area_descuidada.area, until: keyOf(new Date(Date.now() + 3 * 864e5)) };
  save(true);
}


/* ═════════════ 4. Conversación mensual ═════════════ */
const TALK_START_SCHEMA = {
  type: 'object',
  properties: {
    retrato: { type: 'string' },
    avances: { type: 'array', items: { type: 'string' } },
    preguntas: { type: 'array', items: { type: 'string' } },
  },
  required: ['retrato', 'avances', 'preguntas'], additionalProperties: false,
};
const TALK_END_SCHEMA = {
  type: 'object',
  properties: {
    cierre: { type: 'string' },
    objetivo_mes: { type: 'string' },
    memoria_actualizada: { type: 'string' },
  },
  required: ['cierre', 'objetivo_mes', 'memoria_actualizada'], additionalProperties: false,
};
const TALK_SYSTEM = () => `Eres el mentor personal de ${state.name || 'el usuario'} en Areté (estoicismo, mindfulness y psicología basada en la evidencia). Una vez al mes tenéis una conversación tranquila para mirar su evolución juntos. Tutea, en español de España, cálido y honesto, sin halagos vacíos. No diagnostiques; si ves malestar serio, sugiere con delicadeza apoyo de alguien de confianza o un profesional.
${aboutText() ? `\nSobre él, con sus palabras:\n${aboutText()}` : ''}`;

export async function startTalk() {
  const s = signals(); const share = state.ai?.share !== false; const p = state.profile;
  const hist = (p.history || []).slice(-2);
  const prompt = `${continuity()}

EVOLUCIÓN DE SUS ÁREAS (test inicial y revisiones): ${hist.length > 1 ? AREA_IDS.map(a => `${AREAS[a].name} ${hist[0].scores[a]}→${hist.at(-1).scores[a]}`).join(', ') : AREA_IDS.map(a => `${AREAS[a].name} ${score(a)}`).join(', ')}
Actividad 14 días: ${s.activeDays} días activos; por área: ${AREA_IDS.map(a => `${AREAS[a].name} ${s.act[a]}`).join(', ')}
Ánimo medio: ${s.avgMood ? s.avgMood.toFixed(1) : 'sin datos'}
${share && filled(p.dream) ? `Lo que quiere que cambie este año: «${p.dream.slice(0, 400)}»` : ''}

ESCRITOS RECIENTES
${recentWriting(share)}

Prepara la conversación:
- "retrato": cómo le ves ahora, en 4-6 frases, con lo que ha cambiado desde que le conoces. Concreto y basado en lo que sabes.
- "avances": 2-3 avances reales que hayas notado.
- "preguntas": exactamente 3 preguntas abiertas para entenderle mejor y comprobar si tu imagen de él es correcta. La última debe invitarle a decirte en qué te equivocas sobre él.`;
  return askJSON({ system: TALK_SYSTEM(), prompt, schema: TALK_START_SCHEMA, effort: tier() === TIERS.eco ? 'medium' : 'low', task: 'conversación' });
}

export async function finishTalk(start, answers, correction) {
  const prompt = `${continuity()}

TU RETRATO DE ÉL: «${start.retrato}»
SUS RESPUESTAS:
${start.preguntas.map((q, i) => `- ${q}\n  «${(answers[i] || '(sin respuesta)').slice(0, 1200)}»`).join('\n')}
${filled(correction) ? `LO QUE TE CORRIGE: «${correction.slice(0, 1200)}»` : ''}

Cierra la conversación:
- "cierre": 3-5 frases que recojan lo que te ha contado y cómo lo vas a tener en cuenta. Si te ha corregido, reconócelo con naturalidad.
- "objetivo_mes": un objetivo concreto y alcanzable para el próximo mes, acordado a partir de lo hablado (una frase).
- "memoria_actualizada": tu memoria sobre él reescrita integrando esta conversación, sobre todo sus correcciones. Máximo 120 palabras, notas breves en tercera persona.`;
  const r = await askJSON({ system: TALK_SYSTEM(), prompt, schema: TALK_END_SCHEMA, effort: tier() === TIERS.eco ? 'medium' : 'low', task: 'conversación' });
  state.ai.talks = state.ai.talks || [];
  state.ai.talks.push({ date: todayKey(), ts: Date.now(), retrato: start.retrato, avances: start.avances, qa: start.preguntas.map((q, i) => ({ q, a: answers[i] || '' })), correccion: correction || '', cierre: r.cierre, objetivo: r.objetivo_mes });
  if (filled(r.memoria_actualizada)) { state.ai.memory = r.memoria_actualizada.trim(); state.ai.memUpdated = Date.now(); }
  save(true);
  return r;
}
export const talkDue = () => { const t = state.ai?.talks?.at(-1); return !t || Date.now() - t.ts > 30 * 864e5; };
