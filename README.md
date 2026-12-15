# Prepara 15K · Método Noruego (PWA)

![PWA](https://img.shields.io/badge/PWA-Offline--First-2563eb?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-v10%20Auth%20%2B%20Firestore-ffca28?style=flat-square)
![Zero-Build](https://img.shields.io/badge/Build-Zero--Dependencies-10b981?style=flat-square)

Aplicación web progresiva (PWA) modular y *offline-first* para el seguimiento de un ciclo de entrenamiento de **18 semanas** (Método Noruego) hacia la **15K Valencia Abierta al Mar** (25 de abril de 2027, objetivo `1:22:30` · `5:30 min/km`).

**Aplicación en producción:** [`https://josers21.github.io/Prepara_15K/`](https://josers21.github.io/Prepara_15K/)

---

## Funcionalidades implementadas

- **Planificación de 18 semanas (36 sesiones):** ciclo dividido en 4 fases (Base, Fondo 15K, Pico y Tapering) más una semana previa de descarga, sin días fijos, con reglas de separación entre sesiones (`48–72 h` tras umbral o tiradas `> 65 min`, `24–48 h` tras rodajes cortos), encaje semanal con bicicleta y gimnasio, y glosario rápido integrado.
- **Calibración en 5 zonas (`FC máx. 200 lpm`):** de `Z1` (`≤ 140 lpm`) a `Z5` (`186–200 lpm`) adaptadas a relojes Amazfit / Zepp, con evaluación automática de cumplimiento de zona y pulso objetivo al guardar cada sesión.
- **Parser GPX nativo en cliente:** procesamiento directo de archivos `.gpx` mediante `DOMParser` (`src/js/gpx-parser.js`) con cálculo de distancia por segmentos `<trkseg>` aplicando la fórmula de Haversine, tiempo en movimiento, desnivel positivo acumulado y lectura de frecuencia cardíaca (`<gpxtpx:hr>` / `<hr>`) para autorrellenar el registro en un clic.
- **Dashboard y visualización SVG sin librerías externas:** tarjetas de métricas tabulares (`tabular-nums`) y doble gráfica SVG interactiva con *tooltips*: evolución de **Ritmo medio vs. Pulso medio** (filtrable por Umbral/Tirada y con línea de ritmo objetivo `05:30/km`) y **Volumen semanal (km)** a lo largo de las 18 semanas.
- **Persistencia híbrida Local + Nube:** guardado instantáneo en `localStorage` para uso sin conexión y sincronización bidireccional en tiempo real mediante **Firebase Authentication** y **Cloud Firestore**, además de respaldo manual con exportación e importación `.json`.
- **Sistema de tema dual claro/oscuro:** selección persistente con script anti-parpadeo en `<head>`, cambio dinámico de `<meta name="theme-color">` y redibujado automático de las gráficas SVG:
  - **Modo claro:** paleta de alto contraste para lectura al sol con estética manga/náutica (papel `#fffcf5`, rojo/oro, trazos duros y olas vectoriales SVG en cabecera y separadores).
  - **Modo oscuro:** paleta nocturna de alto voltaje (`#03050a`, blanco puro, azul cobalto `#2563eb` y cian `#60d5ff`) con rayos SVG rellenos y filtros luminosos `feGaussianBlur`.
- **Experiencia *mobile-first* y accesibilidad:** pantalla principal centrada en la próxima sesión pendiente, cabecera auto-ocultable al hacer scroll en móvil y escritorio (`requestAnimationFrame` respetando `:focus-visible`, modales abiertos y `prefers-reduced-motion`), barra de acciones inferior en móvil, modales tipo *bottom sheet* con cierre por `Esc` y *focus trap*, y áreas táctiles mínimas de `44 px`.
- **Calculadora de parciales 15K:** simulación de tiempos de paso en `Km 5`, `Km 10` y `Km 15` comparando estrategia en negativo frente a ritmo uniforme.

---

## Arquitectura y estructura

El proyecto prescinde de *bundlers*, transpiladores o *frameworks*: se apoya directamente en estándares web (ES Modules nativos, CSS Custom Properties, SVG inline y Web App Manifest) y consume el SDK modular de Firebase v10 vía CDN (`gstatic.com`).

```text
├── index.html                  # Entrada PWA, script anti-parpadeo de tema y modales
├── manifest.json               # Manifiesto instalable (iconos, scope, theme_color)
├── sw.js                       # Service Worker network-first con respaldo offline
├── public/
│   └── icons/                  # Iconos SVG y PNG (192x192, 512x512, maskable)
├── src/
│   ├── css/
│   │   └── styles.css          # Sistema de diseño dual claro/oscuro mobile-first
│   └── js/
│       ├── app.js              # Plan de 18 semanas, estado, sync híbrida, SVG y calc
│       ├── gpx-parser.js       # Lector GPX en cliente (Haversine, ritmo, desnivel y FC)
│       └── firebase-config.js  # Configuración modular Firebase Auth + Cloud Firestore
```

---

## Despliegue en producción

La aplicación está desplegada en **GitHub Pages** en [`https://josers21.github.io/Prepara_15K/`](https://josers21.github.io/Prepara_15K/) bajo una arquitectura estática *zero-build*:

1. **Entrega directa desde `main` con HTTPS forzado:** GitHub Pages publica directamente la raíz (`/`) de la rama `main` con **Enforce HTTPS** activado, requisito obligatorio en navegadores modernos para registrar el Service Worker y permitir la instalación de la PWA en Android, iOS y escritorio. Al no existir paso de compilación, cada *push* a `main` actualiza producción en ~1–2 minutos. Los archivos locales de pruebas de estilos (`themes/`) quedan excluidos del despliegue mediante `.gitignore`.
2. **Service Worker y ciclo de actualizaciones (`sw.js`):** la caché versionada (`noruego-15k-v12`) utiliza una estrategia **network-first con respaldo en caché** tanto para la navegación HTML como para los assets del mismo origen, combinada con parámetros de versión (`?v=12`) en `index.html`. Esto garantiza que las actualizaciones desplegadas en GitHub Pages se apliquen al instante al recargar con red, manteniendo el funcionamiento completo sin conexión a partir de la caché local. Las peticiones a Firebase y Google APIs (`BYPASS_HOSTS`) se excluyen de la caché del Service Worker para no interferir con la autenticación ni la sincronización.
3. **Backend serverless con Firebase en producción:** la sincronización entre móvil y ordenador opera contra Firebase (`prepara-15k`) con **Authentication** (Google Sign-In y correo/contraseña) y **Cloud Firestore** almacenando cada sesión bajo `users/{uid}/workouts/{sessionId}`. El dominio de producción `josers21.github.io` (junto con `localhost` para pruebas) está autorizado en Firebase Auth para habilitar el flujo OAuth en GitHub Pages, y las reglas de seguridad de Firestore restringen lectura y escritura al propietario autenticado:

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

## Desarrollo local

Para ejecutar la PWA en local (requerido para módulos ES y Service Worker):

```bash
npx serve -l 3000 .
```
