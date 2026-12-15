# Plan 15K Valencia Abierta al Mar · Método Noruego (PWA)

Aplicación web progresiva (PWA) modular y offline-first para seguir el plan de **18 semanas (21 Dic 2026 – 25 Abr 2027)** hacia la **15K Valencia Abierta al Mar** (objetivo **1:22:30 · 5:30 min/km**).

---

## 1. Estructura del proyecto

```text
├── index.html                  # Punto de entrada PWA
├── manifest.json               # Manifiesto PWA (instalable en Android/iOS/Desktop)
├── sw.js                       # Service Worker (network-first con respaldo offline)
├── public/
│   └── icons/                  # Iconos SVG y PNG (192x192, 512x512, maskable)
├── src/
│   ├── css/
│   │   └── styles.css          # Estilos dual claro/oscuro mobile-first (sin dependencias externas)
│   └── js/
│       ├── app.js              # Plan 18 semanas, dashboard, gráfica SVG, calculadora y sync híbrida
│       ├── firebase-config.js  # Firebase v10+ modular vía CDN (Auth + Cloud Firestore)
│       └── gpx-parser.js       # Parser cliente .gpx (Zepp/Amazfit) con Haversine y FC
└── docs/
    └── README.md               # Esta guía
```

---

## 2. Configurar Firebase (Auth + Cloud Firestore)

La app funciona **100% sin cuenta y sin internet** guardando todo en `localStorage`. Para activar la sincronización en la nube entre tu móvil y ordenador:

1. Entra en [Firebase Console](https://console.firebase.google.com/) y pulsa **Agregar proyecto**.
2. En **Descripción general del proyecto**, añade una **Aplicación web (`</>`)** y copia el objeto `firebaseConfig`.
3. Abre `src/js/firebase-config.js` y pega tus credenciales sustituyendo los valores `"TU_..."`.
4. **Activar Authentication**:
   - Ve a **Compilación → Authentication → Comenzar**.
   - En la pestaña **Sign-in method**, habilita:
     - **Google** (recomendado para iniciar sesión en un toque).
     - **Correo electrónico/contraseña**.
   - En **Settings → Authorized domains**, asegúrate de añadir tu dominio final (por ejemplo `tu-usuario.github.io` o `tu-app.vercel.app`). `localhost` ya viene autorizado por defecto.
5. **Activar Cloud Firestore**:
   - Ve a **Compilación → Firestore Database → Crear base de datos** (modo producción, región `europe-west1` o la más cercana).
   - En la pestaña **Reglas**, pega las siguientes reglas de seguridad y pulsa **Publicar**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Cada usuario solo puede leer/escribir sus propios entrenos
    match /users/{userId}/workouts/{sessionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

Los entrenamientos se guardan bajo la ruta: `users/{uid}/workouts/{sessionId}` (por ejemplo `users/abc123/workouts/w1_d1`).

---

## 3. Cómo exportar archivos `.gpx` desde Zepp (Amazfit Active 3)

1. Abre la app **Zepp** en tu móvil y entra en el entrenamiento que acabas de hacer.
2. Pulsa el icono de **compartir / tres puntos (`...`)** arriba a la derecha.
3. Selecciona **Exportar datos → GPX** y guarda el `.gpx` en tu móvil o envíatelo.
4. En la web-app, pulsa **Registrar entreno** en la sesión correspondiente y selecciona o arrastra el archivo `.gpx`: se calcularán automáticamente fecha, distancia (Haversine), duración en movimiento, ritmo medio y frecuencia cardíaca media/máxima.

---

## 4. Despliegue gratuito

### Opción A: GitHub Pages
1. Sube esta carpeta a un repositorio de GitHub (por ejemplo `plan-15k-valencia`).
2. Ve a **Settings → Pages → Build and deployment**.
3. En **Source**, elige `Deploy from a branch`, selecciona la rama `main` y la carpeta `/ (root)`.
4. Guarda y en ~1 minuto tendrás tu PWA publicada en `https://TU_USUARIO.github.io/plan-15k-valencia/` con HTTPS (necesario para instalar la PWA y usar Service Worker).

### Opción B: Vercel
1. Entra en [vercel.com](https://vercel.com/) e importa tu repositorio de GitHub (o ejecuta `npx vercel` desde la raíz del proyecto).
2. Deja **Framework Preset** en `Other` y **Output Directory** vacío (sirve la raíz estática).
3. Pulsa **Deploy**. Obtendrás un dominio `.vercel.app` con HTTPS listo para instalar en tu móvil como app nativa.

---

## 5. Prueba en local

Desde la raíz del proyecto ejecuta:

```bash
npx serve -l 3000 .
```

Abre `http://localhost:3000` en Chrome/Edge/Safari.
