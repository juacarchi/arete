// Expresión oral: transcripción de voz, grabación para escucharte y métricas.
//
// En el iPhone, la transcripción automática dentro de una app instalada no siempre está disponible.
// Si no lo está, se usa el micrófono del teclado (dictado de Siri), que funciona en cualquier campo de texto.

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canRecognize = () => !!SR;
export const canRecord = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

/* ── Transcripción en directo (si el navegador la permite) ── */
let rec = null, active = false, finalText = '';
export function startRecognition({ base = '', onText, onFail }) {
  if (!SR) { onFail?.('unsupported'); return false; }
  finalText = base ? base.trim() + ' ' : '';
  try {
    rec = new SR();
    rec.lang = 'es-ES'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t.trim() + ' '; else interim += t;
      }
      onText(finalText + interim);
    };
    rec.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { active = false; onFail?.(e.error); } };
    rec.onend = () => { if (active) { try { rec.start(); } catch (err) { /* reintento fallido */ } } };
    active = true; rec.start();
    return true;
  } catch (e) { active = false; onFail?.('error'); return false; }
}
export function stopRecognition() { active = false; try { rec?.stop(); } catch (e) { /* nada */ } return finalText.trim(); }

/* ── Grabación para escucharte ── */
let media = null, chunks = [], stream = null;
export async function startRecording() {
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t));
  media = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  chunks = [];
  media.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
  media.start();
}
export function stopRecording() {
  return new Promise(resolve => {
    if (!media || media.state === 'inactive') { stream?.getTracks().forEach(t => t.stop()); resolve(null); return; }
    media.onstop = () => {
      stream?.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: media.mimeType || 'audio/mp4' });
      resolve(blob.size ? URL.createObjectURL(blob) : null);
    };
    media.stop();
  });
}

/* ── Métricas de tu forma de hablar ── */
const FILLERS = ['eh', 'em', 'ehm', 'mmm', 'este', 'o sea', 'en plan', 'pues nada', 'bueno', 'vale', 'sabes', 'digamos', 'tipo', 'básicamente', 'como que', 'la verdad', 'literal', 'y tal'];
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function oralStats(text, secs) {
  const t = ` ${norm(text).replace(/[^a-zñ\s]/g, ' ').replace(/\s+/g, ' ')} `;
  const words = t.trim() ? t.trim().split(' ').length : 0;
  const fillers = {};
  FILLERS.forEach(f => {
    const n = (t.match(new RegExp(` ${norm(f)} `, 'g')) || []).length;
    if (n) fillers[f] = n;
  });
  const fillerCount = Object.values(fillers).reduce((a, b) => a + b, 0);
  const wpm = secs > 5 ? Math.round(words / (secs / 60)) : 0;
  return { secs, words, wpm, fillers, fillerCount, perMin: secs > 5 ? +(fillerCount / (secs / 60)).toFixed(1) : 0 };
}
export function paceLabel(wpm) {
  if (!wpm) return '';
  if (wpm < 100) return 'Ritmo pausado: está bien, pero cuida no perder energía.';
  if (wpm <= 165) return 'Ritmo natural y fácil de seguir.';
  return 'Ritmo rápido: prueba a hacer pausas al final de cada idea.';
}
