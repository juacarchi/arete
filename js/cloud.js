// Cuenta con Google (Firebase Authentication) y copia en la nube cifrada (Cloud Firestore Lite).
// El SDK oficial de Firebase se carga solo si hay configuración y cuando hace falta.
import { firebaseConfig, APP_URL } from './firebase-config.js';
export { APP_URL };
import { encryptJSON, decryptJSON, deriveKey, exportKey, importKey, newSalt } from './crypto.js';

const BASE = 'https://www.gstatic.com/firebasejs/13.3.0';
const KEY_STORE = 'arete-cloud-key'; // la clave derivada se guarda solo en este dispositivo

export const cloudConfigured = () => !!firebaseConfig?.apiKey;
// La cuenta solo funciona en la dirección definitiva (y en local para pruebas)
export const onHome = () => [firebaseConfig?.authDomain, `${firebaseConfig?.projectId}.firebaseapp.com`, 'localhost', '127.0.0.1'].includes(location.hostname);
let fb = null;

async function init() {
  if (fb) return fb;
  const [A, AU, F] = await Promise.all([import(`${BASE}/firebase-app.js`), import(`${BASE}/firebase-auth.js`), import(`${BASE}/firebase-firestore-lite.js`)]);
  const app = A.initializeApp(firebaseConfig);
  const auth = AU.initializeAuth(app, { persistence: AU.indexedDBLocalPersistence, popupRedirectResolver: AU.browserPopupRedirectResolver });
  const db = F.getFirestore(app);
  fb = { app, auth, db, AU, F };
  return fb;
}

// Arranca la sesión: recoge el resultado de un inicio por redirección y avisa de cambios de usuario
export async function startCloud(onUser) {
  if (!cloudConfigured()) return;
  const f = await init();
  try { await f.AU.getRedirectResult(f.auth); } catch (e) { onUser(null, e); }
  f.AU.onAuthStateChanged(f.auth, u => onUser(u));
}

export async function signIn() {
  const f = await init();
  const provider = new f.AU.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  // En el mismo dominio que la autenticación (Firebase Hosting) la redirección es lo más fiable en iPhone
  if (location.hostname === firebaseConfig.authDomain) return f.AU.signInWithRedirect(f.auth, provider);
  return f.AU.signInWithPopup(f.auth, provider);
}
export async function signOutUser() { const f = await init(); await f.AU.signOut(f.auth); localStorage.removeItem(KEY_STORE); }

export function friendlyAuthError(e) {
  const c = e?.code || '';
  if (c.includes('popup-closed') || c.includes('cancelled')) return 'Has cerrado la ventana de inicio de sesión.';
  if (c.includes('popup-blocked')) return 'El navegador ha bloqueado la ventana. Inténtalo de nuevo.';
  if (c.includes('configuration-not-found') || c.includes('operation-not-allowed')) return 'El inicio de sesión con Google no está activado en Firebase (Authentication → Método de acceso → Google).';
  if (c.includes('redirect-uri-mismatch') || c.includes('invalid-continue-uri')) return 'Falta autorizar la dirección de la app en Google Cloud (URIs de redireccionamiento).';
  if (c.includes('unauthorized-domain')) return 'Este dominio no está autorizado en Firebase (Authentication → Configuración → Dominios autorizados).';
  if (c.includes('network')) return 'Sin conexión. Inténtalo cuando tengas internet.';
  if (c.includes('permission-denied')) return 'Permiso denegado por las reglas de la base de datos.';
  return 'No se pudo completar: ' + (e?.message || c || 'error desconocido');
}

/* ── Clave de cifrado ── */
export const hasKey = () => !!localStorage.getItem(KEY_STORE);
async function getKey() { const raw = localStorage.getItem(KEY_STORE); return raw ? importKey(raw) : null; }
async function saveKey(key) { localStorage.setItem(KEY_STORE, await exportKey(key)); }

/* ── Documento remoto ── */
export async function readRemote(uid) {
  const f = await init();
  const snap = await f.F.getDoc(f.F.doc(f.db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}
// Primera vez: crea la frase y sube los datos cifrados
export async function createVault(uid, pass, data) {
  const salt = newSalt(); const key = await deriveKey(pass, salt);
  await saveKey(key);
  await upload(uid, data, salt);
}
// En otro dispositivo: desbloquea con la frase (falla si no es correcta)
export async function unlockVault(remote, pass) {
  const key = await deriveKey(pass, remote.salt);
  const data = await decryptJSON(key, remote); // lanza error si la frase es incorrecta
  await saveKey(key);
  return data;
}
export async function download(remote) { const key = await getKey(); return decryptJSON(key, remote); }

let lastSalt = null;
export async function upload(uid, data, salt) {
  const f = await init(); const key = await getKey(); if (!key) throw new Error('Falta la clave de cifrado');
  salt = salt || lastSalt || (await readRemote(uid))?.salt; lastSalt = salt;
  const enc = await encryptJSON(key, data);
  await f.F.setDoc(f.F.doc(f.db, 'users', uid), { v: 1, salt, ...enc, updatedAt: Date.now() });
}
