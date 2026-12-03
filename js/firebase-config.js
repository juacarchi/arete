// Configuración pública del proyecto de Firebase (no es secreta: identifica el proyecto).
// La seguridad la dan las reglas de Firestore y el cifrado de tus datos.
// authDomain apunta al mismo dominio donde vive la app (Firebase Hosting): así el inicio de sesión
// con Google funciona en Safari y en el iPhone, que bloquean el almacenamiento entre dominios.
export const firebaseConfig = {
  apiKey: 'AIzaSyDBGTk5V98m5MJvouza8Xaj_Q_J2XPHmmU',
  authDomain: 'arete-app-69478.web.app',
  projectId: 'arete-app-69478',
  storageBucket: 'arete-app-69478.firebasestorage.app',
  messagingSenderId: '878398845621',
  appId: '1:878398845621:web:1757b26f976bf7ef5844fc',
};

// Dirección definitiva de la app
export const APP_URL = 'https://arete-app-69478.web.app/';
