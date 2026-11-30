// Píldoras de cultura profundas (unos 5 minutos de lectura cada una).
// El contenido está repartido en tres archivos por temas.
import { PILLS_A } from './culture-a.js';
import { PILLS_B } from './culture-b.js';
import { PILLS_C } from './culture-c.js';

export const CULT_CATS = {
  filosofia:  { name: 'Filosofía',   color: 'violet', icon: 'column' },
  historia:   { name: 'Historia',    color: 'orange', icon: 'shield' },
  arte:       { name: 'Arte',        color: 'rose',   icon: 'spark' },
  literatura: { name: 'Literatura',  color: 'indigo', icon: 'book' },
  ciencia:    { name: 'Ciencia',     color: 'blue',   icon: 'bulb' },
  musica:     { name: 'Música',      color: 'green',  icon: 'wave' },
  mitos:      { name: 'Mitología',   color: 'gold',   icon: 'sun' },
  mente:      { name: 'Mente',       color: 'teal',   icon: 'brain' },
};

// Orden intercalado por temas para que cada día toque algo distinto
const ORDER = ['c1', 'c14', 'c24', 'c11', 'c19', 'c27', 'c30', 'c32', 'c5', 'c16', 'c25', 'c12', 'c20', 'c28', 'c2', 'c33',
  'c9', 'c15', 'c23', 'c3', 'c21', 'c29', 'c31', 'c13', 'c6', 'c17', 'c26', 'c10', 'c22', 'c4', 'c18', 'c7', 'c8'];
const ALL = [...PILLS_A, ...PILLS_B, ...PILLS_C];
export const CULTURE = ORDER.map(id => ALL.find(p => p.id === id)).filter(Boolean);

// Minutos de lectura aproximados (unas 200 palabras por minuto)
export const readingMinutes = p => Math.max(3, Math.round(p.sections.flatMap(s => s.p).join(' ').split(/\s+/).length / 200));

// Repaso espaciado: días hasta el siguiente repaso según la caja en la que está cada píldora
export const INTERVALS = [1, 3, 7, 16, 35, 90];
