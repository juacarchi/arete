// Efectos de feedback: sonido, vibración, confeti y avisos.
import { state } from './store.js';

let ctx;
function audio() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); return ctx; } catch (e) { return null; } }

function tone(freq, start, dur, vol = 0.18, type = 'sine') {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}

export const sfx = {
  tap()     { if (state.sound) tone(660, 0, 0.08, 0.06, 'triangle'); },
  success() { if (!state.sound) return; tone(784, 0, 0.18); tone(1047, 0.1, 0.35); },
  levelUp() { if (!state.sound) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 0.16)); },
  bell()    { if (!state.sound) return; tone(528, 0, 3.5, 0.22); tone(792, 0, 3, 0.1); },
  chime()   { if (!state.sound) return; tone(660, 0, 1.6, 0.1); tone(990, 0.05, 1.2, 0.05); },
};

export function haptic(ms = 12) {
  try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* no soportado */ }
}

export function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti(n = 120) {
  if (reduced()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  document.body.appendChild(cv);
  const dpr = devicePixelRatio || 1;
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const g = cv.getContext('2d');
  const colors = ['#ffc800', '#58cc02', '#1cb0f6', '#ff4b4b', '#ce82ff', '#ff9600'];
  const parts = Array.from({ length: n }, () => ({
    x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35,
    vx: (Math.random() - .5) * 18 * dpr, vy: (-Math.random() * 16 - 6) * dpr,
    r: (4 + Math.random() * 5) * dpr, c: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
  }));
  let frame = 0;
  (function loop() {
    g.clearRect(0, 0, W, H);
    parts.forEach(p => {
      p.vy += .45 * dpr; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c;
      g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore();
    });
    if (++frame < 160) requestAnimationFrame(loop); else cv.remove();
  })();
}
