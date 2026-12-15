/**
 * Configuración modular de Firebase v10+ (CDN ES Modules, sin bundler).
 *
 * INSTRUCCIONES RÁPIDAS:
 * 1. Crea un proyecto en https://console.firebase.google.com/
 * 2. Añade una app Web y copia tu objeto `firebaseConfig` aquí debajo.
 * 3. Activa Authentication (Google y Correo/contraseña) y Cloud Firestore.
 *    (Consulta README.md para ver la arquitectura y las reglas de Firestore).
 */

// Credenciales del proyecto obtenidas en Firebase Console (Configuracion -> Tus apps)
export const firebaseConfig = {
  apiKey: "AIzaSyBFgOjmEpZb9FatjBjChjm5OZY1KmQdhic",
  authDomain: "prepara-15k.firebaseapp.com",
  projectId: "prepara-15k",
  storageBucket: "prepara-15k.firebasestorage.app",
  messagingSenderId: "880961489174",
  appId: "1:880961489174:web:156dba6e19d3c731ae2837",
};

const FIREBASE_VERSION = "10.14.1";
const CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

let initialized = false;
let initPromise = null;
let firebaseModules = null;
let appInstance = null;
let authInstance = null;
let dbInstance = null;

/**
 * Comprueba si el usuario ya ha sustituido los placeholders de firebaseConfig.
 * @returns {boolean}
 */
export function isFirebaseConfigured() {
  const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return required.every((key) => {
    const val = firebaseConfig[key];
    return typeof val === 'string' && val.trim() !== '' && !val.startsWith('TU_');
  });
}

/**
 * Inicializa Firebase App, Auth y Firestore cargando los módulos ES desde CDN bajo demanda.
 * Si no hay configuración real o falla la red (modo offline), la app sigue funcionando en localStorage.
 * @returns {Promise<{configured: boolean, ready: boolean, error?: Error}>}
 */
export async function initFirebase() {
  if (!isFirebaseConfigured()) {
    return { configured: false, ready: false };
  }
  if (initialized) {
    return { configured: true, ready: true };
  }
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`${CDN_BASE}/firebase-app.js`),
        import(`${CDN_BASE}/firebase-auth.js`),
        import(`${CDN_BASE}/firebase-firestore.js`),
      ]);

      firebaseModules = { appMod, authMod, fsMod };
      appInstance = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp(firebaseConfig);
      authInstance = authMod.getAuth(appInstance);
      dbInstance = fsMod.getFirestore(appInstance);

      // Persistencia offline de Firestore (si la soporta el navegador)
      if (typeof fsMod.enableIndexedDbPersistence === 'function') {
        try {
          await fsMod.enableIndexedDbPersistence(dbInstance);
        } catch {
          // Ignorar errores esperados (múltiples pestañas o modo privado)
        }
      }

      initialized = true;
      return { configured: true, ready: true };
    } catch (error) {
      initPromise = null;
      return { configured: true, ready: false, error };
    }
  })();

  return initPromise;
}

/**
 * Suscribe a los cambios de sesión de Firebase Auth.
 * @param {(user: import('firebase/auth').User|null) => void} callback
 * @returns {() => void} Función para cancelar la suscripción
 */
export function subscribeAuthState(callback) {
  if (!initialized || !authInstance || !firebaseModules) {
    callback(null);
    return () => {};
  }
  return firebaseModules.authMod.onAuthStateChanged(authInstance, callback);
}

/**
 * Inicia sesión con cuenta de Google mediante popup.
 */
export async function signInWithGoogle() {
  const state = await initFirebase();
  if (!state.ready) {
    throw new Error('Firebase no está configurado o no hay conexión.');
  }
  const { GoogleAuthProvider, signInWithPopup } = firebaseModules.authMod;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(authInstance, provider);
  return cred.user;
}

/**
 * Inicia sesión con correo electrónico y contraseña.
 * @param {string} email
 * @param {string} password
 */
export async function signInWithEmail(email, password) {
  const state = await initFirebase();
  if (!state.ready) {
    throw new Error('Firebase no está configurado o no hay conexión.');
  }
  const { signInWithEmailAndPassword } = firebaseModules.authMod;
  const cred = await signInWithEmailAndPassword(authInstance, email, password);
  return cred.user;
}

/**
 * Crea una cuenta nueva con correo electrónico y contraseña.
 * @param {string} email
 * @param {string} password
 */
export async function registerWithEmail(email, password) {
  const state = await initFirebase();
  if (!state.ready) {
    throw new Error('Firebase no está configurado o no hay conexión.');
  }
  const { createUserWithEmailAndPassword } = firebaseModules.authMod;
  const cred = await createUserWithEmailAndPassword(authInstance, email, password);
  return cred.user;
}

/**
 * Cierra la sesión actual de Firebase Auth.
 */
export async function signOutUser() {
  if (!initialized || !authInstance || !firebaseModules) return;
  await firebaseModules.authMod.signOut(authInstance);
}

/**
 * Guarda o actualiza un entreno en Cloud Firestore: users/{uid}/workouts/{sessionId}
 * @param {string} uid
 * @param {string} sessionId
 * @param {Record<string, any>} workoutData
 */
export async function saveWorkoutToCloud(uid, sessionId, workoutData) {
  if (!initialized || !dbInstance || !firebaseModules || !uid) return;
  const { doc, setDoc, serverTimestamp } = firebaseModules.fsMod;
  const ref = doc(dbInstance, 'users', uid, 'workouts', sessionId);
  await setDoc(
    ref,
    {
      ...workoutData,
      sessionId,
      cloudSyncedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Elimina un entreno de Cloud Firestore: users/{uid}/workouts/{sessionId}
 * @param {string} uid
 * @param {string} sessionId
 */
export async function deleteWorkoutFromCloud(uid, sessionId) {
  if (!initialized || !dbInstance || !firebaseModules || !uid) return;
  const { doc, deleteDoc } = firebaseModules.fsMod;
  const ref = doc(dbInstance, 'users', uid, 'workouts', sessionId);
  await deleteDoc(ref);
}

/**
 * Escucha en tiempo real todos los entrenos del usuario en users/{uid}/workouts.
 * @param {string} uid
 * @param {(workoutsMap: Record<string, any>) => void} onData
 * @param {(err: Error) => void} [onError]
 * @returns {() => void}
 */
export function subscribeWorkoutsFromCloud(uid, onData, onError) {
  if (!initialized || !dbInstance || !firebaseModules || !uid) {
    return () => {};
  }
  const { collection, onSnapshot } = firebaseModules.fsMod;
  const colRef = collection(dbInstance, 'users', uid, 'workouts');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const map = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && typeof data === 'object') {
          map[docSnap.id] = data;
        }
      });
      onData(map);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

/**
 * Sube entrenos locales pendientes a Cloud Firestore cuando el usuario inicia sesión o vuelve online.
 * @param {string} uid
 * @param {Record<string, any>} localWorkouts
 * @returns {Promise<number>} Cantidad de sesiones subidas
 */
export async function syncLocalWorkoutsToCloud(uid, localWorkouts) {
  if (!initialized || !dbInstance || !firebaseModules || !uid) return 0;
  const entries = Object.entries(localWorkouts || {});
  if (entries.length === 0) return 0;

  let uploaded = 0;
  for (const [sessionId, data] of entries) {
    if (data && typeof data === 'object') {
      await saveWorkoutToCloud(uid, sessionId, data);
      uploaded += 1;
    }
  }
  return uploaded;
}

/*
 * ============================================================================
 * REGLAS DE SEGURIDAD RECOMENDADAS PARA CLOUD FIRESTORE
 * (Pégalas en Firebase Console -> Firestore Database -> Reglas)
 * ============================================================================
 *
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     // Solo cada usuario autenticado puede leer/escribir sus propios entrenos
 *     match /users/{userId}/workouts/{sessionId} {
 *       allow read, write: if request.auth != null && request.auth.uid == userId;
 *     }
 *
 *     // Bloquear cualquier otro acceso por defecto
 *     match /{document=**} {
 *       allow read, write: if false;
 *     }
 *   }
 * }
 */
