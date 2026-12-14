# 🏃‍♂️ Prepara 15K · Método Noruego (PWA)

![PWA](https://img.shields.io/badge/PWA-Offline--First-06b6d4?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-v10%20Auth%20%2B%20Firestore-ffca28?style=flat-square)
![Zero-Build](https://img.shields.io/badge/Build-Zero--Dependencies-10b981?style=flat-square)

Aplicación web progresiva (**PWA**) modular, **offline-first** y sincronizada en la nube para planificar, registrar y analizar el entrenamiento de **18 semanas (Método Noruego)** hacia la **15K Valencia Abierta al Mar** (objetivo `1:22:30` · `5:30 min/km`).

🔗 **Demo en vivo (GitHub Pages):** [`https://josers21.github.io/Prepara_15K/`](https://josers21.github.io/Prepara_15K/)

---

## 🎯 Qué resuelve este proyecto

- **Planificación estructurada en 4 bloques (18 semanas · 36 sesiones):** Día 1 (Umbral Noruego) y Día 2 (Tirada Larga) sin días fijos, respetando reglas de descanso (`48–72 h` tras calidad o tiradas `> 65 min`).
- **5 zonas fisiológicas personalizadas (FC máx. 200 lpm):** calibradas de `Z1` (≤ 140 lpm) a `Z5` (186–200 lpm) para relojes deportivos Amazfit / Zepp.
- **Parser nativo de archivos `.gpx` en el navegador:** importa tracks exportados desde **Zepp / Amazfit** sin subir ficheros a ningún servidor.
- **Analítica visual en tiempo real:** KPIs globales (% completado, km acumulados, ritmo medio ponderado, pulso medio, RPE) y gráfica SVG interactiva de doble eje (**Ritmo medio vs Pulso medio**).
- **Sincronización híbrida (Local + Nube):** persiste al instante en `localStorage` para funcionar sin cuenta ni conexión y sincroniza en tiempo real con **Cloud Firestore** al iniciar sesión.
- **Calculadora de parciales 15K:** compara estrategia progresiva en negativo frente a ritmo uniforme por pasos de 5 km.
- **Copia de seguridad portable:** exportación e importación completa en `.json`.

---

## 🛠️ Arquitectura y Stack Técnico

- **Frontend:** HTML5 semántico, CSS3 responsive *mobile-first* (variables CSS, Grid/Flexbox, sin frameworks ni bundlers) y JavaScript ES6+ modular.
- **Geolocalización y Telemetría (`.gpx`):** `DOMParser` nativo XML + fórmula de **Haversine** por `<trkseg>` (filtrando pausas y saltos GPS) + lectura de extensiones de frecuencia cardíaca (`<gpxtpx:hr>`, `<hr>`).
- **Visualización de datos:** Gráfica SVG generada dinámicamente con doble escala (ritmo invertido `min/km` + pulso `lpm`) y *tooltips* táctiles/hover.
- **PWA:** `manifest.json` + Service Worker (`sw.js`) con caché versionada de recursos locales y fallback offline.
- **Backend as a Service:** Firebase v10+ modular vía CDN ES Modules (Authentication con Google y Email/Contraseña + Cloud Firestore bajo `users/{uid}/workouts/{sessionId}`).

```text
├── index.html                  # Entrada principal de la PWA
├── manifest.json               # Manifiesto instalable (iconos, tema, scope)
├── sw.js                       # Service Worker offline-first
├── public/
│   └── icons/                  # Iconos SVG y PNG (192, 512, maskable)
├── src/
│   ├── css/
│   │   └── styles.css          # Sistema de diseño oscuro mobile-first
│   └── js/
│       ├── app.js              # Estado, 18 semanas, dashboard, gráfica y calculadora
│       ├── gpx-parser.js       # Lector GPX con Haversine, ritmo en movimiento y FC
│       └── firebase-config.js  # Auth + Firestore v10 modular (CDN)
└── docs/
    └── README.md               # Guía de Firebase Console y despliegue
```

---

## 🚀 Puesta en marcha y despliegue

Consulta la guía detallada en [`docs/README.md`](./docs/README.md) para:
1. Ejecutar en local (`npx serve -l 3000 .`).
2. Configurar **Firebase Authentication + Cloud Firestore** y sus reglas de seguridad.
3. Desplegar gratis en **GitHub Pages** o **Vercel**.
