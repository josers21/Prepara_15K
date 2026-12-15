# Documentación técnica · Prepara 15K (PWA)

Documentación de arquitectura, persistencia, telemetría GPX y despliegue en producción de la PWA para el plan de **18 semanas (21 Dic 2026 – 25 Abr 2027)** hacia la **15K Valencia Abierta al Mar** (objetivo **1:22:30 · 5:30 min/km**).

URL en producción: [`https://josers21.github.io/Prepara_15K/`](https://josers21.github.io/Prepara_15K/)

---

## 1. Arquitectura técnica y estructura

La aplicación está construida con estándares web nativos (**zero-build**, sin transpilación ni dependencias NPM en runtime) usando ES Modules, CSS Custom Properties y SVG inline:

```text
├── index.html                  # Entrada PWA, script anti-parpadeo de tema y modales
├── manifest.json               # Manifiesto instalable (iconos, scope, theme_color)
├── sw.js                       # Service Worker network-first con respaldo offline
├── public/
│   └── icons/                  # Iconos SVG y PNG (192x192, 512x512, maskable)
├── src/
│   ├── css/
│   │   └── styles.css          # Sistema visual dual claro/oscuro mobile-first
│   └── js/
│       ├── app.js              # Plan 18 semanas, dashboard, SVG, calculadora y sync híbrida
│       ├── firebase-config.js  # Firebase v10 modular vía CDN (Auth + Cloud Firestore)
│       └── gpx-parser.js       # Lector cliente .gpx (Zepp/Amazfit) con Haversine y FC
└── docs/
    └── README.md               # Documentación técnica del proyecto
```

- **Tema dual claro/oscuro sin parpadeo:** un script inline en `<head>` lee `localStorage` (`prepara15k_theme`) antes del primer pintado, asigna `data-theme` (`light` con estética Luffy/olas SVG en claro y `dark` con estética Killua/rayos SVG en oscuro) y sincroniza `<meta name="theme-color">`.
- **Visualización SVG nativa:** tanto la curva dual **Ritmo vs. Pulso** como el gráfico de **Volumen semanal** se generan directamente en DOM/SVG sin librerías externas y se redibujan con las variables del tema activo.

---

## 2. Persistencia híbrida y seguridad en Firebase (`prepara-15k`)

La aplicación opera en modo **offline-first**: cada registro se guarda de inmediato en `localStorage` y, si hay sesión iniciada y red, se sincroniza de forma bidireccional con **Cloud Firestore** (resolución por `updatedAt` más reciente), además de disponer de copias de seguridad manuales en `.json`.

- **SDK modular vía CDN:** cargado desde `gstatic.com` (`firebase-app`, `firebase-auth`, `firebase-firestore`) en [src/js/firebase-config.js](../src/js/firebase-config.js).
- **Authentication:** habilitado con **Google Sign-In** y **Correo electrónico/contraseña**, con `josers21.github.io` y `localhost` en la lista de dominios autorizados.
- **Modelo y reglas de Firestore:** los entrenamientos se almacenan bajo `users/{uid}/workouts/{sessionId}` (por ejemplo `w1_d1`) y están aislados por propietario autenticado:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/workouts/{sessionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## 3. Telemetría GPX en cliente (Zepp / Amazfit)

El módulo [src/js/gpx-parser.js](../src/js/gpx-parser.js) procesa archivos `.gpx` directamente en el navegador mediante `DOMParser` sin subir ficheros a ningún servidor:

- Recorre los segmentos `<trkseg>` y calcula la distancia acumulada entre puntos `<trkpt>` con la **fórmula de Haversine**.
- Calcula el tiempo total, tiempo en movimiento, desnivel positivo acumulado y ritmo medio (`min/km`).
- Extrae la frecuencia cardíaca media y máxima leyendo las extensiones `<gpxtpx:hr>` o `<hr>` para rellenar automáticamente el formulario de la sesión.

---

## 4. Despliegue en producción (GitHub Pages + PWA)

- **Publicación continua desde `main`:** el repositorio se sirve directamente desde la raíz (`/`) de la rama `main` mediante **GitHub Pages** con **Enforce HTTPS** activado, requisito necesario para el registro del Service Worker y la instalación como PWA en Android, iOS y escritorio. Al carecer de paso de compilación, cada `git push` a `main` actualiza producción automáticamente. La carpeta local `themes/` empleada para pruebas visuales queda excluida del repositorio en `.gitignore`.
- **Ciclo de actualizaciones del Service Worker ([sw.js](../sw.js)):** utiliza la caché versionada `noruego-15k-v12` con estrategia **network-first con fallback a caché** para HTML y assets del mismo origen, apoyada por parámetros de versión (`?v=12`) en `index.html`. Los endpoints de Firebase y Google APIs (`BYPASS_HOSTS`) se excluyen de la caché del SW.
- **Entorno local:** para desarrollo y verificación en local se sirve la raíz con `npx serve -l 3000 .` en `http://localhost:3000`.
