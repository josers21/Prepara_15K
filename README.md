# Prepara 15K · Método Noruego (PWA)

![PWA](https://img.shields.io/badge/PWA-Offline--First-06b6d4?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-v10%20Auth%20%2B%20Firestore-ffca28?style=flat-square)
![Zero-Build](https://img.shields.io/badge/Build-Zero--Dependencies-10b981?style=flat-square)

Aplicación web progresiva (PWA) modular y *offline-first* para el seguimiento de un ciclo de entrenamiento de 18 semanas (Método Noruego) orientado a la **15K Valencia Abierta al Mar** (objetivo `1:22:30` · `5:30 min/km`).

**Demo:** [`https://josers21.github.io/Prepara_15K/`](https://josers21.github.io/Prepara_15K/)

---

## Características principales

- **Planificación de 18 semanas (36 sesiones):** estructurada en 4 bloques sin días fijos, con reglas de separación (`48–72 h` tras sesiones de umbral o tiradas `> 65 min`).
- **5 zonas fisiológicas (FC máx. 200 lpm):** calibradas de `Z1` (`≤ 140 lpm`) a `Z5` (`186–200 lpm`) para relojes Amazfit / Zepp.
- **Parser GPX en cliente:** lectura directa de archivos `.gpx` mediante `DOMParser`, cálculo de distancia por tramos `<trkseg>` con la fórmula de Haversine, tiempo en movimiento, desnivel positivo y extracción de frecuencia cardíaca (`<gpxtpx:hr>` / `<hr>`).
- **Dashboard y analítica SVG:** resumen de progreso, volumen acumulado, ritmo medio ponderado y gráfica interactiva de doble eje (**Ritmo medio vs Pulso medio**).
- **Persistencia híbrida (Local + Cloud):** guardado inmediato en `localStorage` para uso sin conexión y sincronización en tiempo real mediante Firebase Auth y Cloud Firestore.
- **Calculadora de parciales 15K:** comparación de estrategia en negativo frente a ritmo uniforme por pasos cada 5 km.
- **Copia de seguridad:** exportación e importación íntegra del progreso en formato `.json`.

---

## Arquitectura y tecnologías

- **Frontend:** HTML5, CSS3 *mobile-first* (variables CSS, Grid/Flexbox, sin frameworks ni *bundlers*) y JavaScript ES6+ modular.
- **Telemetría GPX:** `DOMParser` + cálculo geodésico Haversine en [src/js/gpx-parser.js](src/js/gpx-parser.js).
- **Visualización:** gráfica SVG generada dinámicamente con doble escala y *tooltips* interactivos.
- **PWA:** manifiesto web y Service Worker ([sw.js](sw.js)) con caché versionada de recursos locales y fallback *offline*.
- **Backend (BaaS):** Firebase v10 modular vía CDN ES Modules (Authentication con Google o correo/contraseña y Firestore bajo `users/{uid}/workouts/{sessionId}`).

```text
├── index.html                  # Entrada principal de la PWA
├── manifest.json               # Manifiesto instalable (iconos, tema, scope)
├── sw.js                       # Service Worker offline-first
├── public/
│   └── icons/                  # Iconos SVG y PNG (192, 512, maskable)
├── src/
│   ├── css/
│   │   └── styles.css          # Estilos dark mode mobile-first
│   └── js/
│       ├── app.js              # Plan de 18 semanas, estado, gráfica y calculadora
│       ├── gpx-parser.js       # Lector GPX con Haversine, ritmo y FC
│       └── firebase-config.js  # Auth y Cloud Firestore v10 modular (CDN)
└── docs/
    └── README.md               # Guía de configuración de Firebase y despliegue
```

---

## Instalación y despliegue

Consulta [docs/README.md](docs/README.md) para ver:
1. Cómo levantar el proyecto en local (`npx serve -l 3000 .`).
2. Cómo configurar **Firebase Authentication + Cloud Firestore** y sus reglas de seguridad.
3. Cómo desplegar en **GitHub Pages** o **Vercel**.
