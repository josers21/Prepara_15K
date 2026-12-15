import {
  parseGpxFile,
  formatPace,
  formatDuration,
  parseDurationToSeconds,
  parsePaceToSeconds,
} from './gpx-parser.js';
import {
  isFirebaseConfigured,
  initFirebase,
  subscribeAuthState,
  signInWithGoogle,
  signInWithEmail,
  registerWithEmail,
  signOutUser,
  saveWorkoutToCloud,
  deleteWorkoutFromCloud,
  subscribeWorkoutsFromCloud,
  syncLocalWorkoutsToCloud,
} from './firebase-config.js';

// ==================== PLAN COMPLETO DE 18 SEMANAS (21 DIC 2026 -> 25 ABR 2027) ====================
export const trainingPlan = [
  // ==================== FASE 1: SEMANAS 1 - 5 (21 DIC - 24 ENE) ====================
  {
    week: 1,
    phase: 1,
    dates: '21 – 27 Dic 2026',
    title: 'Arranque del Ciclo · Toma de contacto',
    badge: 'Inicio Plan',
    highlight: true,
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 24–48 h',
    focus: 'Reactivar piernas tras la descarga sin prisa y fijar sensaciones de umbral.',
    day1: {
      type: "Día 1 · Umbral Noruego (4 x 4')",
      zone: 'Z4 · 5:20–5:28/km',
      zoneColor: 'amber',
      warmup: '10 min trote muy suave en Z1–Z2 (≤ 155 lpm) + círculos de tobillos, rodillas y cadera.',
      main: '4 bloques de 4 min a 5:20 – 5:28 min/km (♥ 170–178 lpm · Z4, ritmo vivo pero controlado: debes terminar sintiendo que podrías hacer 1–2 más). Entre cada bloque, descansa 1 min caminando o trotando muy lento para bajar pulso.',
      cooldown: '6 min trote suave en Z1–Z2 para bajar pulsaciones poco a poco.',
    },
    day2: {
      type: "Día 2 · Tirada Aeróbica Base (40–45')",
      zone: 'Z2 · 6:20–6:45/km',
      zoneColor: 'sky',
      warmup: 'Primeros 5 min muy tranquilos en Z1 (≤ 140 lpm) para entrar en calor.',
      main: '40–45 min continuos suaves (~6,5–7 km) en Z2 manteniendo pulso ≤ 155 lpm. Trote conversacional (debes poder hablar frases seguidas); si el pulso sube de 155 lpm, afloja el paso aunque parezca lento.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 2,
    phase: 1,
    dates: '28 Dic – 3 Ene 2027',
    title: 'Ampliando bloques a 5 minutos',
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 24–48 h',
    focus: '20 minutos útiles en umbral con descansos breves y subida suave de fondo.',
    day1: {
      type: "Día 1 · Umbral Noruego (4 x 5')",
      zone: 'Z4 · 5:18–5:28/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 2 progresivos cortos de 50 m (aceleraciones suaves de ~10 s de menos a más sin esprintar, volviendo caminando).',
      main: '4 bloques de 5 min a 5:18 – 5:28 min/km (♥ 171–179 lpm · Z4, esfuerzo exigente pero sostenible) con 1 min 15 s de descanso caminando o a trote muy suave entre bloques.',
      cooldown: '5 min trote muy suave en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Aeróbica Base (50')",
      zone: 'Z2 · 6:15–6:45/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '50 min continuos (~7,5–8 km) en Z2 (141–155 lpm, trote suave que te permita hablar), con pasos cortos y ligeros (~170 pasos/min de cadencia, sin relación con el pulso) para no sobrecargar rodillas.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 3,
    phase: 1,
    dates: '4 – 10 Ene 2027',
    title: "Bloques de 6 minutos + Fondo 55'",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 24–48 h',
    focus: 'Subir el volumen de calidad a 24 min y acercarnos a los 9 km en tirada.',
    day1: {
      type: "Día 1 · Umbral Noruego (4 x 6')",
      zone: 'Z4 · 5:18–5:26/km',
      zoneColor: 'amber',
      warmup: '10 min suaves en Z1–Z2.',
      main: '4 bloques de 6 min a 5:18 – 5:26 min/km (♥ 172–180 lpm · Z4, sin exprimirte en el primer bloque para sostener los cuatro igual) con 1 min 15 s de recuperación suave caminando o trotando lento.',
      cooldown: '6 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (55')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min muy suaves en Z1.',
      main: '55 min continuos (~8,5–9 km) cómodos en Z2 (≤ 155 lpm). Si hace viento o hay cuestas, manda el pulso por encima del ritmo.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 4,
    phase: 1,
    dates: '11 – 17 Ene 2027',
    title: "Salto a la hora de rodaje (60')",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48 h',
    focus: 'Consolidar 24–25 min de umbral y alcanzar los 60 min seguidos corriendo.',
    day1: {
      type: "Día 1 · Umbral Noruego (3 x 8')",
      zone: 'Z4 · 5:18–5:28/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + movilidad articular.',
      main: '3 bloques largos de 8 min a 5:18 – 5:28 min/km (♥ 172–180 lpm · Z4, ritmo estable sin cebarte al principio) con 1 min 30 s de recuperación suave.',
      cooldown: '6 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (60')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '60 min continuos (~9–9,5 km) sin mirar ritmo, vigilando solo mantener el pulso en Z2 (≤ 155 lpm) con sensación de ir cómodo.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 5,
    phase: 1,
    dates: '18 – 24 Ene 2027',
    title: 'Descarga y Asimilación de Fase 1',
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 24–48 h',
    focus: 'Semana más ligera para absorber las primeras 4 semanas y evitar sobrecargas.',
    day1: {
      type: "Día 1 · Ritmo Crucero 15K (3 x 6')",
      zone: 'Z3 · 5:28–5:38/km',
      zoneColor: 'emerald',
      warmup: '10 min suaves en Z1–Z2.',
      main: '3 bloques de 6 min a tu ritmo objetivo de carrera 15K (ritmo de crucero, firme pero un punto por debajo del umbral): 5:28 – 5:38 min/km (♥ 156–169 lpm · Z3) con 1 min suave entre medias.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Rodaje Corto de Recuperación (40')",
      zone: 'Z1–Z2 · 6:20–6:45/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '40 min muy fáciles (~6 km, Z1–Z2 ≤ 150 lpm, sensación de paseo ligero) para descargar piernas y llegar fresco a la Fase 2.',
      cooldown: '5 min caminando.',
    },
  },

  // ==================== FASE 2: SEMANAS 6 - 11 (25 ENE - 7 MAR) ====================
  {
    week: 6,
    phase: 2,
    dates: '25 – 31 Ene 2027',
    title: 'Inicio Fase 2 · Fondo específico 15K',
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48 h',
    focus: 'Subir el volumen de umbral a 28 min y alargar la tirada a 65 min.',
    day1: {
      type: "Día 1 · Umbral Noruego (4 x 7')",
      zone: 'Z4 · 5:15–5:25/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 3 progresivos de 50 m (aceleraciones progresivas de ~10 s sin sprint máximo, volviendo caminando).',
      main: '4 bloques de 7 min a 5:15 – 5:25 min/km (♥ 172–182 lpm · Z4, controlando la respiración en los 2 últimos bloques) con 1 min 30 s de recuperación suave.',
      cooldown: '6 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (65')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '65 min continuos (~10 km) en Z2 (141–155 lpm, trote aeróbico cómodo y continuo), cuidando haber bebido bien antes de salir.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 7,
    phase: 2,
    dates: '1 – 7 Feb 2027',
    title: "Bloques largos a Ritmo 15K + Tirada 70'",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: 'Acostumbrar al cuerpo a bloques sostenidos de 12 min a ritmo de competición.',
    day1: {
      type: "Día 1 · Bloques Ritmo 15K (2 x 12')",
      zone: 'Z3–Z4 · 5:25–5:35/km',
      zoneColor: 'emerald',
      warmup: '10 min suaves en Z1–Z2.',
      main: '2 bloques largos de 12 min al ritmo objetivo del 15K (5:25 – 5:35 min/km · ♥ 163–175 lpm · Z3/Z4 bajo) con 2 min de trote suave entre medias para recuperar aire.',
      cooldown: '6 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (70')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '70 min continuos (~11 km) en Z2 (≤ 155 lpm, paso relajado y constante). Aprovecha para probar calcetines y ajuste de zapatilla pensando en el día de carrera.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 8,
    phase: 2,
    dates: '8 – 14 Feb 2027',
    title: "Umbral Noruego 3 x 10' (30' útiles)",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: 'Semana exigente de umbral: 30 minutos acumulados en Z4 sin llegar al límite.',
    day1: {
      type: "Día 1 · Umbral Noruego (3 x 10')",
      zone: 'Z4 · 5:15–5:25/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 2 progresivos de 50 m (aceleración corta suave sin sprint máximo).',
      main: '3 bloques de 10 min a 5:15 – 5:25 min/km (♥ 173–182 lpm · Z4, ritmo firme pero sin agonizar) con 1 min 45 s de recuperación caminando o trotando muy lento.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga con Final Vivo (70')",
      zone: 'Z2 + Z3 final',
      zoneColor: 'emerald',
      warmup: '5 min suaves en Z1.',
      main: 'Sin parar entre tramos: primeros 55 min suaves en Z2 (6:15–6:40/km · ≤ 155 lpm) + últimos 15 min subiendo a tu ritmo objetivo 15K en Z3 (5:28–5:38/km · 156–169 lpm) para simular el final de carrera.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 9,
    phase: 2,
    dates: '15 – 21 Feb 2027',
    title: 'Descarga Intermedia (Mitad de Plan)',
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 24–48 h',
    focus: 'Bajar carga tras superar los 11 km y los bloques de 10 minutos.',
    day1: {
      type: "Día 1 · Umbral Ligero (4 x 4')",
      zone: 'Z4 · 5:15–5:22/km',
      zoneColor: 'amber',
      warmup: '10 min suaves en Z1–Z2.',
      main: '4 bloques cortos de 4 min a 5:15 – 5:22 min/km (♥ 170–178 lpm · Z4, solo para mantener chispa sin fatiga) con 1 min de recuperación suave.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Rodaje Corto Relax (45')",
      zone: 'Z2 · 6:20–6:45/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '45 min muy cómodos (~7 km) en Z1–Z2 (≤ 152 lpm, ritmo suave de descanso activo) para recuperar articulaciones al 100%.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 10,
    phase: 2,
    dates: '22 – 28 Feb 2027',
    title: "Tirada Larga 75' (~12 km) + Umbral 4 x 8'",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: 'Primer acercamiento serio al volumen de carrera (12 km) en tirada tranquila.',
    day1: {
      type: "Día 1 · Umbral Noruego (4 x 8')",
      zone: 'Z4 · 5:15–5:25/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + movilidad articular.',
      main: '4 bloques de 8 min a 5:15 – 5:25 min/km (♥ 173–182 lpm · Z4, 32 min totales en umbral con ritmo homogéneo) con 1 min 30 s de recuperación suave.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (75')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '75 min continuos (~11,5–12 km) en Z2 (≤ 155 lpm, trote tranquilo de resistencia). Practica dar un sorbo de agua en marcha como en el avituallamiento de carrera.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 11,
    phase: 2,
    dates: '1 – 7 Mar 2027',
    title: "Ritmo Sostenido 15K (2 x 15')",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: '30 minutos a ritmo objetivo 15K repartidos en dos bloques largos.',
    day1: {
      type: "Día 1 · Crucero 15K (2 x 15')",
      zone: 'Z3 · 5:25–5:35/km',
      zoneColor: 'emerald',
      warmup: '10 min suaves en Z1–Z2.',
      main: '2 bloques de 15 min a ritmo objetivo 15K: 5:25 – 5:35 min/km (♥ 158–170 lpm · Z3, sensación de ritmo firme y controlable) con 2 min trotando suave en medio.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (75–80')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '75–80 min continuos (~12–12,5 km) en Z2 (≤ 155 lpm) manteniendo paso cómodo, postura erguida y ritmo constante.',
      cooldown: '5 min caminando.',
    },
  },

  // ==================== FASE 3: SEMANAS 12 - 16 (8 MAR - 11 ABR) ====================
  {
    week: 12,
    phase: 3,
    dates: '8 – 14 Mar 2027',
    title: "Inicio Fase 3 · Miles en Umbral + Tirada 80'",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: 'Ganar eficiencia mecánica a ritmos ligeramente más vivos que el objetivo.',
    day1: {
      type: 'Día 1 · Umbral Noruego (6 x 1.000 m)',
      zone: 'Z4 · 5:12–5:20/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 3 progresivos de 50 m (aceleraciones cortas de ~10 s sin esprintar).',
      main: '6 series de 1 km (1.000 m) a 5:12 – 5:20 min/km (♥ 174–183 lpm · Z4, rápido pero sin ir al máximo) con 1 min caminando o a trote muy suave entre cada km.',
      cooldown: '6 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga (80')",
      zone: 'Z2 · 6:15–6:35/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '80 min continuos (~12,5–13 km) en Z2 (≤ 155 lpm, trote aeróbico largo y constante) para consolidar resistencia muscular en piernas.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 13,
    phase: 3,
    dates: '15 – 21 Mar 2027',
    title: 'Semana Fallas · Flexibilidad y Control',
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 24–48 h',
    focus: 'Semana adaptada a horarios de Fallas: mantener estímulo sin acumular estrés.',
    day1: {
      type: "Día 1 · Umbral Compacto (3 x 7')",
      zone: 'Z4 · 5:15–5:24/km',
      zoneColor: 'amber',
      warmup: '10 min suaves en Z1–Z2.',
      main: '3 bloques de 7 min a 5:15 – 5:24 min/km (♥ 172–181 lpm · Z4, sesión algo más corta para encajar mejor la semana) con 1 min 15 s de recuperación suave.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Rodaje Aeróbico Medio (50')",
      zone: 'Z2 · 6:15–6:40/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '50 min continuos cómodos (~8 km) en Z2 (≤ 155 lpm) para descargar piernas sin acumular fatiga extra.',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 14,
    phase: 3,
    dates: '22 – 28 Mar 2027',
    title: "Bloque Específico 3 x 12' + Tirada Techo (85')",
    badge: 'Tirada Máxima',
    spacingRule: 'Día 1 → Día 2: mín. 72 h | Día 2 → Día 1: mín. 72 h',
    focus: 'Semana cumbre de volumen: 36 min de calidad y tirada larga techo de ~13,5 km.',
    day1: {
      type: "Día 1 · Umbral / Ritmo 15K (3 x 12')",
      zone: 'Z3–Z4 · 5:20–5:30/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + movilidad articular.',
      main: '3 bloques largos de 12 min a 5:20 – 5:30 min/km (♥ 168–179 lpm · Z3/Z4, muy cerca del ritmo real de carrera pero ligeramente más vivo) con 1 min 45 s de recuperación suave.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Tirada Larga Techo (85')",
      zone: 'Z2 · 6:15–6:35/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '85 min continuos (~13–13,5 km) en Z2 (≤ 155 lpm, es tu tirada más larga del plan; no hace falta correr 15 km entrenando para llegar sobrado al día 25).',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 15,
    phase: 3,
    dates: '29 Mar – 4 Abr 2027',
    title: 'Simulacro de Estrategia en Negativo',
    badge: 'Test Clave',
    spacingRule: 'Día 1 → Día 2: mín. 72 h | Día 2 → Día 1: mín. 72 h',
    focus: 'Entrenar el cambio de ritmo del km 10 en adelante cuando ya llevas fatiga.',
    day1: {
      type: 'Día 1 · Umbral Noruego (3 x 2.000 m)',
      zone: 'Z4 · 5:14–5:22/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 2 progresivos de 50 m (aceleraciones suaves sin esprintar).',
      main: '3 series de 2 km (2.000 m) a 5:14 – 5:22 min/km (♥ 174–183 lpm · Z4) con 1 min 30 s caminando o a trote muy lento entre cada serie.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: 'Día 2 · Simulacro 12 km Progresivos',
      zone: 'Z2 → Z3 → Z4',
      zoneColor: 'emerald',
      warmup: 'Incluido en los primeros kilómetros suaves.',
      main: '12 km seguidos de menos a más sin parar: 7 km suaves en Z2 (6:15–6:30/km · ≤ 155 lpm) + 3 km a ritmo objetivo 15K en Z3 (5:28–5:35/km) + últimos 2 km vivos en Z4 (5:15–5:22/km).',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 16,
    phase: 3,
    dates: '5 – 11 Abr 2027',
    title: "Última Semana Fuerte · 2 x 20' Ritmo 15K",
    spacingRule: 'Día 1 → Día 2: mín. 48–72 h | Día 2 → Día 1: mín. 48–72 h',
    focus: "Test mental definitivo: 40 minutos a ritmo objetivo de carrera con solo 2' de pausa.",
    day1: {
      type: "Día 1 · Bloque Específico (2 x 20')",
      zone: 'Z3 · 5:25–5:32/km',
      zoneColor: 'emerald',
      warmup: '10 min suaves en Z1–Z2.',
      main: '2 bloques largos de 20 min a ritmo objetivo 15K: 5:25 – 5:32 min/km (♥ 160–172 lpm · Z3/Z4 bajo, test de confianza para comprobar que mantienes el ritmo largo rato) con 2 min trotando suave.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Rodaje Aeróbico (65')",
      zone: 'Z2 · 6:15–6:35/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '65 min continuos (~10 km) suaves en Z2 (≤ 155 lpm), empezando ya a bajar duración para llegar fresco a la recta final.',
      cooldown: '5 min caminando.',
    },
  },

  // ==================== FASE 4: SEMANAS 17 - 18 (12 ABR - 25 ABR) ====================
  {
    week: 17,
    phase: 4,
    dates: '12 – 18 Abr 2027',
    title: 'Tapering Semana 1 · Bajar volumen, guardar chispa',
    spacingRule: 'Día 1 → Día 2: mín. 48 h | Día 2 → Día 1: mín. 48 h',
    focus: 'Eliminar la fatiga acumulada de abril manteniendo sensaciones vivas.',
    day1: {
      type: "Día 1 · Umbral Corto (4 x 5')",
      zone: 'Z4 · 5:15–5:22/km',
      zoneColor: 'amber',
      warmup: '10 min suaves (Z1–Z2) + 2 progresivos de 50 m (aceleraciones cortas para soltar piernas).',
      main: '4 bloques de 5 min a 5:15 – 5:22 min/km (♥ 170–180 lpm · Z4) con 1 min 15 s de recuperación suave. No te exprimas: aquí solo mantienes tono muscular.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: "Día 2 · Rodaje Suave (45')",
      zone: 'Z2 · 6:15–6:35/km',
      zoneColor: 'sky',
      warmup: '5 min suaves en Z1.',
      main: '45 min cómodos (~7 km) en Z2 (≤ 155 lpm) + al terminar, 3 progresivos cortos de 50 m (acelerar progresivamente ~10 s sin sprint máximo, caminando de vuelta).',
      cooldown: '5 min caminando.',
    },
  },
  {
    week: 18,
    phase: 4,
    dates: '19 – 25 Abr 2027',
    title: 'SEMANA DE CARRERA · 15K Valencia Abierta al Mar',
    badge: 'Domingo 25 Abr · 9:00h',
    highlight: true,
    spacingRule: 'Día 1: Martes o Miércoles | Día 2: Domingo 25 Abril (Carrera)',
    focus: 'Llegar con piernas ligeras, colocarte delante del cajón +1:15 y clavar el negativo.',
    day1: {
      type: 'Día 1 · Activación Pre-Carrera (Martes o Miércoles)',
      zone: 'Z3–Z4 · Toque ligero',
      zoneColor: 'emerald',
      warmup: '10 min trote muy suave en Z1 (≤ 140 lpm).',
      main: 'Sesión muy corta de activación para soltar piernas antes del domingo: 2 bloques de 5 min a ritmo objetivo 15K (5:25–5:30/km · Z3, 2 min caminando en medio) + 3 progresivos suaves de 50 m.',
      cooldown: '5 min suaves en Z1.',
    },
    day2: {
      type: 'Día 2 · CARRERA 15K ABIERTA AL MAR (Dom 25 Abr)',
      zone: 'Competición · 5:30/km',
      zoneColor: 'rose',
      warmup: '12 min trote muy suave (Z1–Z2) + movilidad + 3 progresivos cortos de 50 m (hazlo 15 min antes de colocarte delante del cajón +1:15).',
      main: 'Estrategia en negativo (de menos a más): Km 1–5 contenidos a ~5:36/km (♥ <166 lpm · Z3) · Km 6–10 a ~5:30/km (♥ 168–176 lpm · Z3–Z4) · Km 11–15 acelerando a ~5:22/km o menos si queda gasolina (Z4–Z5).',
      cooldown: '5–10 min caminando, hidratación y recuperación.',
    },
  },
];

// ==================== CONSTANTES Y ESTADO ====================
const STORAGE_KEY_V2 = 'norwegian_15k_valencia_2027_v2';
const LEGACY_STORAGE_KEY_V1 = 'norwegian_15k_valencia_2027_v1';
const THEME_STORAGE_KEY = 'prepara15k_theme';

let workoutsMap = loadInitialWorkouts();
let currentPhaseFilter = 'all';
let currentStatusFilter = 'all';
let currentChartFilter = 'all';
let searchQuery = '';
let activeSessionId = null;
let currentGpxSource = null;
let currentUser = null;
let unsubscribeCloud = null;
let authTabMode = 'login';
let deferredInstallPrompt = null;
let toastTimer = null;
let lastFocusedElement = null;

// ==================== PERSISTENCIA LOCAL + MIGRACIÓN ====================
function loadInitialWorkouts() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (parsed && typeof parsed === 'object') return parsed;
    }
    const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const legacy = JSON.parse(rawV1);
      if (legacy && typeof legacy === 'object') {
        const migrated = {};
        for (const [sessionId, flag] of Object.entries(legacy)) {
          if (flag) {
            migrated[sessionId] = {
              sessionId,
              completed: true,
              date: new Date().toISOString().slice(0, 10),
              distanceKm: null,
              durationSec: null,
              avgPaceSecPerKm: null,
              avgHr: null,
              maxHr: null,
              rpe: null,
              notes: 'Migrado del checklist v1',
              source: 'manual',
              updatedAt: Date.now(),
            };
          }
        }
        localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch {
    // Ignorar storage corrupto
  }
  return {};
}

function persistLocalWorkouts() {
  localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(workoutsMap));
}

function getSessionMeta(sessionId) {
  const match = /^w(\d+)_(d1|d2)$/.exec(sessionId);
  if (!match) return null;
  const weekNum = Number(match[1]);
  const dayKey = match[2];
  const weekObj = trainingPlan.find((w) => w.week === weekNum);
  if (!weekObj) return null;
  const sessionObj = dayKey === 'd1' ? weekObj.day1 : weekObj.day2;
  return { weekObj, dayKey, sessionObj };
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

// ==================== SINCRONIZACIÓN HÍBRIDA ====================
function updateSyncBadge() {
  const dot = document.getElementById('syncDot');
  const label = document.getElementById('authBtnLabel');
  const mobileDot = document.getElementById('mobileSyncDot');
  const mobileLabel = document.getElementById('mobileAuthLabel');

  let stateClass = 'local';
  let desktopText = isFirebaseConfigured() ? 'Conectar nube' : 'Solo local';
  let mobileText = isFirebaseConfigured() ? 'Nube' : 'Local';

  if (!navigator.onLine) {
    stateClass = 'offline';
    desktopText = currentUser ? 'Sin red (local)' : 'Offline (local)';
    mobileText = 'Offline';
  } else if (currentUser) {
    stateClass = 'online';
    const shortName = currentUser.displayName || currentUser.email?.split('@')[0] || 'Nube';
    desktopText = `Nube · ${shortName}`;
    mobileText = 'Conectado';
  }

  if (dot && label) {
    dot.className = `sync-dot ${stateClass}`;
    label.textContent = desktopText;
  }
  if (mobileDot && mobileLabel) {
    mobileDot.className = `sync-dot ${stateClass}`;
    mobileLabel.textContent = mobileText;
  }
}

function mergeCloudWorkouts(cloudMap) {
  let changed = false;
  for (const [sessionId, cloudItem] of Object.entries(cloudMap)) {
    const localItem = workoutsMap[sessionId];
    const cloudTs = Number(cloudItem.updatedAt || 0);
    const localTs = Number(localItem?.updatedAt || 0);

    if (!localItem || cloudTs >= localTs) {
      workoutsMap[sessionId] = {
        ...cloudItem,
        sessionId,
        completed: true,
      };
      changed = true;
    }
  }
  if (changed) {
    persistLocalWorkouts();
    renderAll();
  }
}

async function handleCloudConnect(user) {
  currentUser = user;
  updateSyncBadge();
  renderAuthModalState();

  if (unsubscribeCloud) {
    unsubscribeCloud();
    unsubscribeCloud = null;
  }

  if (!user) return;

  try {
    // Subir entrenos locales que pudieran existir antes del login
    await syncLocalWorkoutsToCloud(user.uid, workoutsMap);
  } catch (err) {
    console.warn('No se pudieron subir los entrenos locales iniciales:', err);
  }

  unsubscribeCloud = subscribeWorkoutsFromCloud(
    user.uid,
    (cloudMap) => {
      mergeCloudWorkouts(cloudMap);
    },
    (err) => {
      console.warn('Error en suscripción Firestore:', err);
    }
  );
}

async function saveWorkoutHybrid(sessionId, payload) {
  workoutsMap[sessionId] = payload;
  persistLocalWorkouts();
  renderAll();

  if (currentUser && navigator.onLine) {
    try {
      await saveWorkoutToCloud(currentUser.uid, sessionId, payload);
      showToast('Entreno guardado y sincronizado en la nube');
      return;
    } catch (err) {
      console.warn('Fallo al sincronizar con Firestore:', err);
    }
  }
  showToast('Entreno guardado localmente');
}

async function deleteWorkoutHybrid(sessionId) {
  delete workoutsMap[sessionId];
  persistLocalWorkouts();
  renderAll();

  if (currentUser && navigator.onLine) {
    try {
      await deleteWorkoutFromCloud(currentUser.uid, sessionId);
      showToast('Registro eliminado (local y nube)');
      return;
    } catch (err) {
      console.warn('Fallo al borrar en Firestore:', err);
    }
  }
  showToast('Registro eliminado');
}

// ==================== DASHBOARD KPIs & GRÁFICA SVG ====================
function getSortedWorkoutsForMetrics(dayFilter = 'all') {
  return Object.entries(workoutsMap)
    .filter(([, w]) => w && w.completed !== false)
    .map(([sessionId, w]) => {
      const meta = getSessionMeta(sessionId);
      return {
        sessionId,
        week: meta?.weekObj?.week ?? 99,
        dayKey: meta?.dayKey ?? 'd1',
        typeLabel: meta?.sessionObj?.type ?? sessionId,
        ...w,
      };
    })
    .filter((w) => dayFilter === 'all' || w.dayKey === dayFilter)
    .sort((a, b) => {
      if (a.week !== b.week) return a.week - b.week;
      return a.dayKey.localeCompare(b.dayKey);
    });
}

function updateDashboard() {
  const totalSessions = trainingPlan.length * 2;
  const allWorkouts = getSortedWorkoutsForMetrics('all');
  const doneCount = allWorkouts.length;
  const pct = Math.round((doneCount / totalSessions) * 100);

  // Header progress (desktop y móvil compacto)
  document.getElementById('progressText').textContent = `${doneCount} / ${totalSessions} (${pct}%)`;
  document.getElementById('progressBar').style.width = `${pct}%`;
  const mobilePill = document.getElementById('mobileProgressPill');
  if (mobilePill) mobilePill.textContent = `${pct}%`;

  // KPI 1: Progreso
  document.getElementById('kpiPct').textContent = `${pct}%`;
  document.getElementById('kpiSessions').textContent = `${doneCount} / ${totalSessions} sesiones`;
  document.getElementById('kpiPctBar').style.width = `${pct}%`;

  // KPI 2: Km totales
  const withDist = allWorkouts.filter((w) => Number(w.distanceKm) > 0);
  const totalKm = withDist.reduce((acc, w) => acc + Number(w.distanceKm), 0);
  const avgKm = withDist.length > 0 ? totalKm / withDist.length : 0;
  document.getElementById('kpiTotalKm').textContent = `${totalKm.toFixed(1)} km`;
  document.getElementById('kpiAvgKm').textContent =
    withDist.length > 0 ? `Media ${avgKm.toFixed(1)} km` : 'Media -- km';

  // KPI 3: Ritmo medio global (ponderado por km si hay duración y distancia)
  const withPace = allWorkouts.filter((w) => Number(w.avgPaceSecPerKm) > 0);
  let avgPaceSec = 0;
  if (withPace.length > 0) {
    const withDurAndDist = withPace.filter((w) => Number(w.durationSec) > 0 && Number(w.distanceKm) > 0);
    if (withDurAndDist.length > 0) {
      const sumDur = withDurAndDist.reduce((s, w) => s + Number(w.durationSec), 0);
      const sumDist = withDurAndDist.reduce((s, w) => s + Number(w.distanceKm), 0);
      avgPaceSec = Math.round(sumDur / sumDist);
    } else {
      avgPaceSec = Math.round(
        withPace.reduce((s, w) => s + Number(w.avgPaceSecPerKm), 0) / withPace.length
      );
    }
  }
  document.getElementById('kpiAvgPace').textContent = avgPaceSec > 0 ? `${formatPace(avgPaceSec)} /km` : '--:--';

  // KPI 4: Pulso medio y RPE medio
  const withHr = allWorkouts.filter((w) => Number(w.avgHr) > 0);
  const avgHr = withHr.length > 0
    ? Math.round(withHr.reduce((s, w) => s + Number(w.avgHr), 0) / withHr.length)
    : null;
  const withRpe = allWorkouts.filter((w) => Number(w.rpe) > 0);
  const avgRpe = withRpe.length > 0
    ? (withRpe.reduce((s, w) => s + Number(w.rpe), 0) / withRpe.length).toFixed(1)
    : '--';

  document.getElementById('kpiAvgHr').textContent = avgHr ? `${avgHr} lpm` : '-- lpm';
  document.getElementById('kpiAvgRpe').textContent = `RPE ${avgRpe} / 10`;

  renderEvolutionChart();
  renderWeeklyVolumeChart();
}

function getThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  return {
    pace: styles.getPropertyValue('--chart-pace').trim() || '#38bdf8',
    hr: styles.getPropertyValue('--chart-hr').trim() || '#fb7185',
    target: styles.getPropertyValue('--chart-target').trim() || '#4ade80',
    grid: styles.getPropertyValue('--chart-grid').trim() || 'rgba(255,255,255,0.08)',
    axis: styles.getPropertyValue('--chart-axis').trim() || '#a1a1aa',
    dotStroke: styles.getPropertyValue('--chart-dot-stroke').trim() || '#0a0a0c',
    accent: styles.getPropertyValue('--accent').trim() || '#ff5714',
    success: styles.getPropertyValue('--success').trim() || '#22c55e',
    surface3: styles.getPropertyValue('--surface-3').trim() || '#24242c',
  };
}

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignorar storage bloqueado
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(theme, persist = false) {
  const resolved = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', resolved);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolved === 'light' ? '#fffcf5' : '#03050a');
  }

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // Ignorar
    }
  }

  const toggleBtn = document.getElementById('themeToggleBtn');
  if (toggleBtn) {
    const isLight = resolved === 'light';
    toggleBtn.setAttribute('aria-label', isLight ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    toggleBtn.setAttribute('aria-pressed', String(isLight));
    toggleBtn.querySelector('.icon-sun')?.classList.toggle('hidden', isLight);
    toggleBtn.querySelector('.icon-moon')?.classList.toggle('hidden', !isLight);
  }
}

function renderEvolutionChart() {
  const container = document.getElementById('evolutionChartContainer');
  const tooltip = document.getElementById('chartTooltip');
  if (!container) return;
  if (tooltip) tooltip.classList.add('hidden');

  const colors = getThemeColors();

  const points = getSortedWorkoutsForMetrics(currentChartFilter).filter(
    (w) => Number(w.avgPaceSecPerKm) > 0 || Number(w.avgHr) > 0
  );

  if (points.length === 0) {
    container.innerHTML = `
      <div class="chart-empty">
        Sin sesiones con ritmo o pulso todavía. Registra un entreno o importa un <code class="mono">.gpx</code> para ver la curva.
      </div>
    `;
    return;
  }

  const width = 760;
  const height = 250;
  const pad = { top: 20, right: 52, bottom: 34, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const paceVals = points.map((p) => Number(p.avgPaceSecPerKm)).filter((v) => v > 0);
  const hrVals = points.map((p) => Number(p.avgHr)).filter((v) => v > 0);

  // Escala ritmo: invertida (ritmos más rápidos arriba)
  const rawMinPace = paceVals.length ? Math.min(...paceVals) : 300;
  const rawMaxPace = paceVals.length ? Math.max(...paceVals) : 420;
  const minPace = Math.max(220, Math.floor((rawMinPace - 15) / 10) * 10);
  const maxPace = Math.min(540, Math.ceil((rawMaxPace + 15) / 10) * 10);

  // Escala pulso
  const rawMinHr = hrVals.length ? Math.min(...hrVals) : 135;
  const rawMaxHr = hrVals.length ? Math.max(...hrVals) : 185;
  const minHr = Math.max(100, Math.floor((rawMinHr - 8) / 5) * 5);
  const maxHr = Math.min(205, Math.ceil((rawMaxHr + 8) / 5) * 5);

  const xForIndex = (i) => {
    if (points.length === 1) return pad.left + plotW / 2;
    return pad.left + (i / (points.length - 1)) * plotW;
  };

  // Ritmo más bajo (más rápido) => arriba (menor Y)
  const yForPace = (sec) => {
    if (maxPace === minPace) return pad.top + plotH / 2;
    const ratio = (sec - minPace) / (maxPace - minPace);
    return pad.top + ratio * plotH;
  };

  // Pulso más alto => arriba (menor Y)
  const yForHr = (hr) => {
    if (maxHr === minHr) return pad.top + plotH / 2;
    const ratio = (hr - minHr) / (maxHr - minHr);
    return pad.top + plotH - ratio * plotH;
  };

  // Líneas guía horizontales (4 niveles)
  const gridTicks = [0, 0.33, 0.66, 1];
  const gridLinesSvg = gridTicks
    .map((t) => {
      const y = pad.top + t * plotH;
      const paceTick = minPace + t * (maxPace - minPace);
      const hrTick = maxHr - t * (maxHr - minHr);
      return `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="${colors.grid}" stroke-dasharray="4 4" stroke-width="1" />
        <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${colors.pace}" font-size="11" font-family="JetBrains Mono, monospace">${formatPace(paceTick)}</text>
        <text x="${width - pad.right + 8}" y="${(y + 4).toFixed(1)}" text-anchor="start" fill="${colors.hr}" font-size="11" font-family="JetBrains Mono, monospace">${Math.round(hrTick)}</text>
      `;
    })
    .join('');

  // Línea de ritmo objetivo 15K (5:30 = 330s) si entra en rango
  let targetPaceLine = '';
  if (330 >= minPace && 330 <= maxPace) {
    const ty = yForPace(330);
    targetPaceLine = `
      <line x1="${pad.left}" y1="${ty.toFixed(1)}" x2="${width - pad.right}" y2="${ty.toFixed(1)}" stroke="${colors.target}" stroke-opacity="0.55" stroke-dasharray="6 4" stroke-width="1.25" />
      <text x="${pad.left + 6}" y="${(ty - 5).toFixed(1)}" fill="${colors.target}" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">Obj 15K (05:30)</text>
    `;
  }

  // Polilíneas
  const paceCoords = points
    .map((p, i) => (Number(p.avgPaceSecPerKm) > 0 ? { x: xForIndex(i), y: yForPace(Number(p.avgPaceSecPerKm)), p, i } : null))
    .filter(Boolean);
  const hrCoords = points
    .map((p, i) => (Number(p.avgHr) > 0 ? { x: xForIndex(i), y: yForHr(Number(p.avgHr)), p, i } : null))
    .filter(Boolean);

  const pacePath = paceCoords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const hrPath = hrCoords.map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');

  // Etiquetas eje X (máximo ~10 para que no se solapen)
  const stepX = Math.max(1, Math.ceil(points.length / 9));
  const xLabelsSvg = points
    .map((p, i) => {
      if (i % stepX !== 0 && i !== points.length - 1) return '';
      const x = xForIndex(i);
      const shortLbl = `S${p.week}${p.dayKey === 'd1' ? '·1' : '·2'}`;
      return `<text x="${x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="${colors.axis}" font-size="11" font-family="JetBrains Mono, monospace">${shortLbl}</text>`;
    })
    .join('');

  // Puntos interactivos
  const paceDotsSvg = paceCoords
    .map(
      (c) =>
        `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${colors.pace}" stroke="${colors.dotStroke}" stroke-width="2" />`
    )
    .join('');

  const hrDotsSvg = hrCoords
    .map(
      (c) =>
        `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${colors.hr}" stroke="${colors.dotStroke}" stroke-width="2" />`
    )
    .join('');

  const hitTargetsSvg = points
    .map((p, i) => {
      const x = xForIndex(i);
      return `<rect class="chart-hit-target" data-idx="${i}" x="${(x - 14).toFixed(1)}" y="${pad.top}" width="28" height="${plotH}" fill="transparent" style="cursor:pointer;" />`;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Evolución Ritmo Medio vs Pulso Medio">
      ${gridLinesSvg}
      ${targetPaceLine}
      ${pacePath ? `<path d="${pacePath}" fill="none" stroke="${colors.pace}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
      ${hrPath ? `<path d="${hrPath}" fill="none" stroke="${colors.hr}" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" />` : ''}
      ${paceDotsSvg}
      ${hrDotsSvg}
      ${xLabelsSvg}
      ${hitTargetsSvg}
    </svg>
  `;

  // Eventos tooltip en desktop y móvil
  const svgEl = container.querySelector('svg');
  const hitEls = container.querySelectorAll('.chart-hit-target');
  hitEls.forEach((rect) => {
    const showForIdx = () => {
      const idx = Number(rect.getAttribute('data-idx'));
      const item = points[idx];
      if (!item || !tooltip || !svgEl) return;

      const paceStr = item.avgPaceSecPerKm ? `${formatPace(item.avgPaceSecPerKm)} /km` : '--';
      const hrStr = item.avgHr ? `${item.avgHr} lpm` : '--';
      const distStr = item.distanceKm ? `${Number(item.distanceKm).toFixed(2)} km` : '--';

      tooltip.innerHTML = `
        <div class="tooltip-title">Sem ${item.week} (${item.dayKey === 'd1' ? 'Día 1' : 'Día 2'})</div>
        <div class="tooltip-meta">${escapeHtml(item.date || '')} · ${distStr}</div>
        <div class="mono tooltip-pace">Ritmo: <strong>${paceStr}</strong></div>
        <div class="mono tooltip-hr">Pulso: <strong>${hrStr}</strong></div>
      `;

      const xSvg = xForIndex(idx);
      const wrapRect = container.getBoundingClientRect();
      const leftPx = (xSvg / width) * wrapRect.width;
      tooltip.style.left = `${Math.max(90, Math.min(wrapRect.width - 90, leftPx))}px`;
      tooltip.style.top = '18px';
      tooltip.classList.remove('hidden');
    };

    rect.addEventListener('mouseenter', showForIdx);
    rect.addEventListener('click', showForIdx);
  });

  container.addEventListener('mouseleave', () => {
    if (tooltip) tooltip.classList.add('hidden');
  });
}

function renderWeeklyVolumeChart() {
  const container = document.getElementById('weeklyVolumeChartContainer');
  const tooltip = document.getElementById('weeklyVolumeTooltip');
  const summaryEl = document.getElementById('weeklyVolumeSummary');
  if (!container) return;
  if (tooltip) tooltip.classList.add('hidden');

  const colors = getThemeColors();
  const weeklyData = trainingPlan.map((w) => {
    const w1 = workoutsMap[`w${w.week}_d1`];
    const w2 = workoutsMap[`w${w.week}_d2`];
    const d1Km = Number(w1?.distanceKm) > 0 ? Number(w1.distanceKm) : 0;
    const d2Km = Number(w2?.distanceKm) > 0 ? Number(w2.distanceKm) : 0;
    const sessionsDone = (w1 && w1.completed !== false ? 1 : 0) + (w2 && w2.completed !== false ? 1 : 0);
    return {
      week: w.week,
      dates: w.dates,
      km: Number((d1Km + d2Km).toFixed(2)),
      sessionsDone,
    };
  });

  const maxKm = Math.max(...weeklyData.map((d) => d.km), 0);
  const peakWeek = maxKm > 0 ? weeklyData.find((d) => d.km === maxKm) : null;

  if (summaryEl) {
    summaryEl.textContent = peakWeek
      ? `Pico: ${peakWeek.km.toFixed(1)} km (Sem ${peakWeek.week})`
      : '0.0 km registrados';
  }

  if (maxKm === 0) {
    container.innerHTML = `
      <div class="chart-empty">
        Sin kilómetros registrados. El volumen acumulado de las 18 semanas aparecerá aquí al registrar distancia.
      </div>
    `;
    return;
  }

  const width = 760;
  const height = 180;
  const pad = { top: 16, right: 16, bottom: 28, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const yCeiling = Math.max(10, Math.ceil((maxKm * 1.15) / 5) * 5);

  const gridLevels = [0, 0.5, 1];
  const gridSvg = gridLevels
    .map((t) => {
      const y = pad.top + (1 - t) * plotH;
      const val = Math.round(t * yCeiling);
      return `
        <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${width - pad.right}" y2="${y.toFixed(1)}" stroke="${colors.grid}" stroke-dasharray="4 4" stroke-width="1" />
        <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${colors.axis}" font-size="11" font-family="JetBrains Mono, monospace">${val}</text>
      `;
    })
    .join('');

  const slotW = plotW / weeklyData.length;
  const barW = Math.max(12, Math.min(26, slotW - 10));

  const barsSvg = weeklyData
    .map((d, i) => {
      const cx = pad.left + i * slotW + slotW / 2;
      const x = cx - barW / 2;
      const barH = d.km > 0 ? Math.max(4, (d.km / yCeiling) * plotH) : 4;
      const y = pad.top + plotH - barH;
      const fill = d.km === 0
        ? colors.surface3
        : d.km === maxKm
          ? colors.success
          : colors.accent;

      const labelSvg = (d.week === 1 || d.week % 3 === 0 || d.week === 18)
        ? `<text x="${cx.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="${colors.axis}" font-size="11" font-family="JetBrains Mono, monospace">S${d.week}</text>`
        : '';

      return `
        <rect class="volume-bar" data-widx="${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${fill}" />
        ${labelSvg}
      `;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Volumen semanal en kilómetros de la semana 1 a la 18">
      ${gridSvg}
      ${barsSvg}
    </svg>
  `;

  container.querySelectorAll('.volume-bar').forEach((bar) => {
    const showForWeek = () => {
      const idx = Number(bar.getAttribute('data-widx'));
      const item = weeklyData[idx];
      if (!item || !tooltip) return;

      tooltip.innerHTML = `
        <div class="tooltip-title">Semana ${item.week}</div>
        <div class="tooltip-meta">${escapeHtml(item.dates)}</div>
        <div class="mono accent-text">Volumen: <strong>${item.km.toFixed(2)} km</strong></div>
        <div class="muted-copy">Sesiones: ${item.sessionsDone} / 2</div>
      `;

      const cx = pad.left + idx * slotW + slotW / 2;
      const wrapRect = container.getBoundingClientRect();
      const leftPx = (cx / width) * wrapRect.width;
      tooltip.style.left = `${Math.max(88, Math.min(wrapRect.width - 88, leftPx))}px`;
      tooltip.style.top = '12px';
      tooltip.classList.remove('hidden');
    };

    bar.addEventListener('mouseenter', showForWeek);
    bar.addEventListener('click', showForWeek);
  });

  container.addEventListener('mouseleave', () => {
    if (tooltip) tooltip.classList.add('hidden');
  });
}

// ==================== RENDERIZADO DEL PLAN SEMANA A SEMANA ====================
function getZoneBadgeClass(color) {
  const map = {
    sky: 'badge-sky',
    emerald: 'badge-emerald',
    amber: 'badge-amber',
    rose: 'badge-rose',
  };
  return map[color] || 'badge-sky';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function parseTargetHrRule(session) {
  const text = `${session.main || ''} ${session.zone || ''}`;
  const rangeMatch = text.match(/(\d{3})\s*[–-]\s*(\d{3})\s*lpm/i);
  if (rangeMatch) {
    return {
      min: Number(rangeMatch[1]),
      max: Number(rangeMatch[2]),
      isIntervals: /\d+\s*x\s*\d+/i.test(session.type || ''),
    };
  }
  const capMatch = text.match(/[≤<]\s*(\d{3})\s*lpm/i);
  if (capMatch) {
    return { min: null, max: Number(capMatch[1]), isIntervals: false };
  }
  const zoneStr = session.zone || '';
  if (zoneStr.includes('Z1')) return { min: null, max: 140, isIntervals: false };
  if (zoneStr.includes('Z2')) return { min: null, max: 155, isIntervals: false };
  if (zoneStr.includes('Z3')) return { min: 156, max: 169, isIntervals: false };
  if (zoneStr.includes('Z4')) return { min: 170, max: 185, isIntervals: /\d+\s*x\s*\d+/i.test(session.type || '') };
  return null;
}

function parseTargetPaceRange(session) {
  const m = (session.zone || '').match(/(\d+:\d{2})\s*[–-]\s*(\d+:\d{2})/);
  if (!m) return null;
  const minPace = parsePaceToSeconds(m[1]);
  const maxPace = parsePaceToSeconds(m[2]);
  if (!minPace || !maxPace) return null;
  return { minPace, maxPace };
}

function evaluateZoneCompliance(session, workout) {
  if (!workout) return null;
  const hr = Number(workout.avgHr);
  const hrRule = parseTargetHrRule(session);

  if (Number.isFinite(hr) && hr > 0 && hrRule) {
    if (hrRule.min === null) {
      if (hr <= hrRule.max + 3) {
        return { status: 'ok', label: `Pulso en zona (≤ ${hrRule.max} lpm)` };
      }
      return { status: 'high', label: `Pulso elevado (+${hr - hrRule.max} lpm sobre ${hrRule.max})` };
    }

    const lowTolerance = hrRule.isIntervals ? 18 : 4;
    if (hr > hrRule.max + 3) {
      return { status: 'high', label: `Por encima de zona (+${hr - hrRule.max} lpm)` };
    }
    if (hr < hrRule.min - lowTolerance) {
      return { status: 'low', label: `Pulso conservador (${hr} lpm)` };
    }
    return { status: 'ok', label: 'En zona objetivo' };
  }

  const paceSec = Number(workout.avgPaceSecPerKm);
  const paceRange = parseTargetPaceRange(session);
  if (Number.isFinite(paceSec) && paceSec > 0 && paceRange) {
    if (paceSec < paceRange.minPace - 5) {
      return { status: 'high', label: 'Ritmo más vivo del objetivo' };
    }
    if (paceSec > paceRange.max + 8) {
      return { status: 'low', label: 'Ritmo más suave del objetivo' };
    }
    return { status: 'ok', label: 'Ritmo en zona objetivo' };
  }

  return null;
}

function renderSessionCard(weekNum, dayKey, session, nextSessionId = null) {
  const sessionId = `w${weekNum}_${dayKey}`;
  const workout = workoutsMap[sessionId];
  const isDone = !!(workout && workout.completed !== false);
  const isNext = !isDone && nextSessionId === sessionId;
  const badgeClass = getZoneBadgeClass(session.zoneColor);

  let actualBlockHtml = '';
  if (isDone) {
    const distVal = workout.distanceKm ? `${Number(workout.distanceKm).toFixed(2)} km` : '--';
    const durVal = workout.durationSec ? formatDuration(workout.durationSec) : '--:--';
    const paceVal = workout.avgPaceSecPerKm ? `${formatPace(workout.avgPaceSecPerKm)} /km` : '--:--';
    const hrVal = workout.avgHr ? `${workout.avgHr} lpm` : '--';
    const maxHrVal = workout.maxHr ? ` (máx ${workout.maxHr})` : '';
    const rpeVal = workout.rpe ? `RPE ${workout.rpe}/10` : 'RPE --';
    const sourceBadge = workout.source === 'gpx' ? 'GPX Zepp' : 'Manual';
    const compliance = evaluateZoneCompliance(session, workout);

    const complianceIcons = {
      ok: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
      high: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      low: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="8 12 12 16 16 12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>',
    };

    const complianceHtml = compliance
      ? `<div class="compliance-pill compliance-pill--${compliance.status}">${complianceIcons[compliance.status]}<span>${escapeHtml(compliance.label)}</span></div>`
      : '';

    actualBlockHtml = `
      <div class="session-actual-box">
        <div class="row-between">
          <span class="success-text" style="font-size: var(--text-sm);">
            Datos reales vs objetivo (${escapeHtml(workout.date || '')})
          </span>
          <span class="badge-pill badge-slate">${sourceBadge} · ${rpeVal}</span>
        </div>
        ${complianceHtml}

        <div class="session-actual-grid">
          <div class="actual-stat">
            <span class="actual-stat-label">Distancia</span>
            <span class="actual-stat-val mono">${distVal}</span>
          </div>
          <div class="actual-stat">
            <span class="actual-stat-label">Tiempo</span>
            <span class="actual-stat-val mono">${durVal}</span>
          </div>
          <div class="actual-stat">
            <span class="actual-stat-label">Ritmo medio</span>
            <span class="actual-stat-val mono accent-text">${paceVal}</span>
          </div>
          <div class="actual-stat">
            <span class="actual-stat-label">Pulso medio</span>
            <span class="actual-stat-val mono danger-text">${hrVal}${maxHrVal}</span>
          </div>
        </div>

        ${workout.notes ? `<div class="muted-copy" style="font-style:italic;">“${escapeHtml(workout.notes)}”</div>` : ''}
      </div>
    `;
  }

  const statusBadge = isDone
    ? `<span class="badge-pill badge-emerald"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>Completada</span>`
    : isNext
      ? '<span class="badge-pill badge-cyan">Siguiente</span>'
      : '<span class="badge-pill badge-slate">Pendiente</span>';

  return `
    <div id="session-${sessionId}" class="session-card ${isDone ? 'completed' : ''} ${isNext ? 'is-next' : ''}">
      <div>
        <div class="session-top-row">
          <span class="badge-pill ${badgeClass}">${escapeHtml(session.zone)}</span>
          ${statusBadge}
        </div>

        <h4 class="session-title">${escapeHtml(session.type)}</h4>

        <div class="session-details">
          <div><strong class="muted-copy">Calentamiento:</strong> ${escapeHtml(session.warmup)}</div>
          <div class="session-main-block">
            <strong class="accent-text" style="display:block; margin-bottom: var(--space-1);">Objetivo Bloque Principal:</strong>
            ${escapeHtml(session.main)}
          </div>
          <div><strong class="muted-copy">Vuelta a la calma:</strong> ${escapeHtml(session.cooldown)}</div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap: var(--space-3);">
        ${actualBlockHtml}
        <div class="session-actions">
          <span class="muted-copy">
            ${isDone ? 'Puedes editar datos o subir otro .gpx' : 'Sube .gpx de Zepp o registra manualmente'}
          </span>
          <button
            type="button"
            class="btn btn-sm ${isDone ? 'btn-emerald' : 'btn-primary'}"
            data-open-workout="${sessionId}"
          >
            ${isDone ? 'Editar entreno' : 'Registrar entreno'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderWeeks() {
  const container = document.getElementById('weeksContainer');
  if (!container) return;

  const phaseLabels = {
    1: 'Fase 1 · Base y Adaptación (Sem 1–5)',
    2: 'Fase 2 · Fondo 15K (Sem 6–11)',
    3: 'Fase 3 · Pico Específico (Sem 12–16)',
    4: 'Fase 4 · Tapering (Sem 17–18)',
  };

  const nextPending = findNextPendingSession();
  const nextSessionId = nextPending ? nextPending.sessionId : null;

  const filtered = trainingPlan.filter((w) => {
    const matchesPhase = currentPhaseFilter === 'all' || String(w.phase) === currentPhaseFilter;
    if (!matchesPhase) return false;

    const d1Done = !!workoutsMap[`w${w.week}_d1`];
    const d2Done = !!workoutsMap[`w${w.week}_d2`];
    if (currentStatusFilter === 'completed' && !d1Done && !d2Done) return false;
    if (currentStatusFilter === 'pending' && d1Done && d2Done) return false;

    if (!searchQuery) return true;
    const haystack = `semana ${w.week} ${w.dates} ${w.title} ${w.focus} ${w.day1.type} ${w.day1.main} ${w.day2.type} ${w.day2.main}`.toLowerCase();
    return haystack.includes(searchQuery.toLowerCase());
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align:center; color:var(--text-muted); padding:var(--space-8);">
        No se encontraron semanas con esos filtros${searchQuery ? ` para "${escapeHtml(searchQuery)}"` : ''}.
      </div>
    `;
    return;
  }

  // Agrupar semanas por fase para cabeceras pegajosas claras
  const phasesMap = new Map();
  for (const w of filtered) {
    if (!phasesMap.has(w.phase)) phasesMap.set(w.phase, []);
    phasesMap.get(w.phase).push(w);
  }

  container.innerHTML = Array.from(phasesMap.entries())
    .map(([phaseNum, weeks]) => {
      const totalPhaseWeeks = trainingPlan.filter((w) => w.phase === phaseNum);
      const totalPhaseSessions = totalPhaseWeeks.length * 2;
      const doneInPhase = totalPhaseWeeks.reduce((acc, w) => {
        return acc + (workoutsMap[`w${w.week}_d1`] ? 1 : 0) + (workoutsMap[`w${w.week}_d2`] ? 1 : 0);
      }, 0);

      const weeksHtml = weeks
        .map(
          (w) => `
          <article id="week-${w.week}" class="week-card ${w.highlight ? 'week-card--highlight' : ''}">
            <div class="week-header">
              <div>
                <div class="week-meta">
                  <span class="mono accent-text" style="font-weight:700; text-transform:uppercase;">Semana ${w.week}</span>
                  <span class="muted-copy">•</span>
                  <span class="muted-copy">${escapeHtml(w.dates)}</span>
                  ${w.badge ? `<span class="badge-pill badge-cyan">${escapeHtml(w.badge)}</span>` : ''}
                </div>
                <h3 class="section-heading" style="margin-top:var(--space-1);">${escapeHtml(w.title)}</h3>
                <p class="section-subheading">${escapeHtml(w.focus)}</p>
              </div>

              <div class="week-spacing-tag">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
                <span>${escapeHtml(w.spacingRule)}</span>
              </div>
            </div>

            <div class="sessions-grid">
              ${renderSessionCard(w.week, 'd1', w.day1, nextSessionId)}
              ${renderSessionCard(w.week, 'd2', w.day2, nextSessionId)}
            </div>
          </article>
        `
        )
        .join('');

      return `
        <div class="phase-group" data-phase-group="${phaseNum}">
          <div class="phase-sticky-header">
            <h3 class="phase-sticky-title">${phaseLabels[phaseNum]}</h3>
            <span class="mono muted-copy">${doneInPhase} / ${totalPhaseSessions} sesiones</span>
          </div>
          ${weeksHtml}
        </div>
      `;
    })
    .join('');
}

function findNextPendingSession() {
  for (const w of trainingPlan) {
    for (const dayKey of ['d1', 'd2']) {
      const sessionId = `w${w.week}_${dayKey}`;
      const existing = workoutsMap[sessionId];
      if (!existing || existing.completed === false) {
        return {
          sessionId,
          weekObj: w,
          dayKey,
          sessionObj: dayKey === 'd1' ? w.day1 : w.day2,
        };
      }
    }
  }
  return null;
}

function getHeroAnimeDecorHtml() {
  return `
    <svg class="hero-waves-luffy" viewBox="0 0 360 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 220 C56 176 98 158 148 164 C194 170 218 134 236 102 C256 66 296 42 332 52 C304 68 294 94 316 112 C336 128 352 118 360 108 L360 220 Z" fill="#1B5FA8" stroke="#14110F" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M98 220 C138 186 186 182 228 164 C264 148 288 118 326 118 C342 118 352 126 360 134 L360 220 Z" fill="#38BDF8" stroke="#14110F" stroke-width="2.5"/>
      <path d="M148 164 C172 152 198 148 220 120 C244 88 268 42 318 38 C340 36 352 46 346 58 C332 48 310 50 296 66 C282 82 288 102 308 106 C322 108 334 98 344 102 C336 118 316 124 294 114 C272 104 260 124 238 144 C216 164 184 174 148 164 Z" fill="#FFFFFF" stroke="#14110F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M56 196 C104 182 146 188 186 172" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <path d="M174 206 C228 192 276 172 328 170" stroke="#14110F" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="232" cy="52" r="5" fill="#FFFFFF" stroke="#14110F" stroke-width="2"/>
      <circle cx="256" cy="34" r="3.5" fill="#FFFFFF" stroke="#14110F" stroke-width="1.8"/>
      <circle cx="192" cy="112" r="4" fill="#FFFFFF" stroke="#14110F" stroke-width="2"/>
      <circle cx="154" cy="138" r="3.2" fill="#FFFFFF" stroke="#14110F" stroke-width="1.8"/>
    </svg>
    <svg class="hero-waves-luffy-left" viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M0 100 L0 48 C18 40 36 46 50 60 C68 78 96 72 118 82 C136 90 148 94 160 100 Z" fill="#1B5FA8" stroke="#14110F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0 50 C14 34 38 36 52 54 C64 68 82 68 96 76 C76 74 58 68 44 58 C30 48 14 52 0 60 Z" fill="#FFFFFF" stroke="#14110F" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="48" cy="34" r="3.5" fill="#FFFFFF" stroke="#14110F" stroke-width="1.8"/>
      <circle cx="72" cy="54" r="2.8" fill="#FFFFFF" stroke="#14110F" stroke-width="1.6"/>
    </svg>
    <svg class="hero-art-killua" viewBox="0 0 340 270" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g filter="url(#kanmuru-glow)">
        <polygon points="274,-8 250,42 269,50 222,126 244,134 178,220 202,226 146,278 190,221 168,213 229,129 208,121 253,48 234,40 264,-8" fill="#FFFFFF"/>
        <polygon points="322,14 294,76 318,90 278,168 302,182 254,274 291,179 267,165 304,88 282,74 314,14" fill="#FFFFFF"/>
        <polygon points="229,126 176,112 192,135 144,122 184,140 169,118 221,132" fill="#FFFFFF"/>
        <polygon points="252,48 202,64 214,76 168,94 208,73 196,62 246,52" fill="#FFFFFF"/>
        <polygon points="278,166 322,142 308,162 338,148 303,167 316,149 275,172" fill="#FFFFFF"/>
        <polygon points="196,218 140,202 156,220 118,214 150,224 136,208 189,224" fill="#FFFFFF"/>
        <polygon points="184,36 198,28 190,41" fill="#FFFFFF"/>
        <polygon points="150,164 166,154 157,169" fill="#FFFFFF"/>
        <polygon points="222,248 235,236 228,253" fill="#FFFFFF"/>
        <polygon points="310,38 325,29 316,44" fill="#FFFFFF"/>
        <polygon points="124,72 136,68 128,77" fill="#FFFFFF"/>
      </g>
    </svg>
    <svg class="hero-art-killua-left" viewBox="0 0 140 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g filter="url(#kanmuru-glow)">
        <polygon points="2,112 36,68 20,58 64,18 92,4 69,24 31,61 46,71 10,112" fill="#FFFFFF"/>
        <polygon points="37,68 68,78 52,65" fill="#FFFFFF"/>
        <polygon points="62,22 44,12 58,26" fill="#FFFFFF"/>
        <polygon points="86,44 98,38 90,49" fill="#FFFFFF"/>
      </g>
    </svg>
  `;
}

function renderNextSessionCard() {
  const container = document.getElementById('nextSessionCard');
  if (!container) return;

  const totalSessions = trainingPlan.length * 2;
  const doneCount = Object.values(workoutsMap).filter((w) => w && w.completed !== false).length;
  const pct = Math.round((doneCount / totalSessions) * 100);
  const next = findNextPendingSession();
  const decorHtml = getHeroAnimeDecorHtml();
  const sfxHtml = `
    <span class="hero-sfx hero-sfx--luffy" aria-hidden="true">GEAR 2 · DON!!</span>
    <span class="hero-sfx hero-sfx--killua" aria-hidden="true">KANMURU · BZZT!!</span>
  `;

  if (!next) {
    container.innerHTML = `
      ${decorHtml}
      <div class="row-between hoy-top-row">
        <div class="hoy-eyebrow">PLAN COMPLETADO · ${doneCount}/${totalSessions} (${pct}%)</div>
        ${sfxHtml}
      </div>
      <h2 class="hoy-title">Ciclo terminado</h2>
      <p class="hoy-presc">Todas las sesiones hasta la 15K Valencia del 25 de abril de 2027 están registradas.</p>
      <div class="hoy-actions">
        <button type="button" class="btn btn-primary hoy-cta-primary" data-jump-week="18">Ver semana de carrera</button>
      </div>
    `;
    return;
  }

  const badgeClass = getZoneBadgeClass(next.sessionObj.zoneColor);
  container.innerHTML = `
    ${decorHtml}
    <div class="row-between hoy-top-row">
      <span class="hoy-eyebrow">Próximo entreno · Sem ${next.weekObj.week} · ${escapeHtml(next.weekObj.dates)}</span>
      <div class="hoy-top-badges">
        <span class="badge-pill ${badgeClass}">${escapeHtml(next.sessionObj.zone)}</span>
        ${sfxHtml}
      </div>
    </div>

    <h2 class="hoy-title">${escapeHtml(next.sessionObj.type)}</h2>

    <p class="hoy-presc">${escapeHtml(next.sessionObj.main)}</p>

    <div class="muted-copy hoy-spacing">${escapeHtml(next.weekObj.spacingRule)}</div>

    <div class="hoy-actions">
      <button type="button" class="btn btn-primary hoy-cta-primary" data-open-workout="${next.sessionId}">
        Registrar entreno
      </button>
      <button type="button" class="btn btn-ghost hoy-cta-secondary" data-jump-week="${next.weekObj.week}">
        Ver semana ${next.weekObj.week}
      </button>
    </div>
  `;
}

function renderAll() {
  updateDashboard();
  renderNextSessionCard();
  renderWeeks();
}

// ==================== MODAL DE REGISTRO / GPX ====================
function buildRpeSelector() {
  const container = document.getElementById('rpeSelector');
  if (!container) return;
  container.innerHTML = Array.from({ length: 10 }, (_, idx) => {
    const val = idx + 1;
    return `<button type="button" class="rpe-btn" data-rpe-val="${val}" aria-pressed="${val === 6 ? 'true' : 'false'}" aria-label="RPE ${val} de 10">${val}</button>`;
  }).join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.rpe-btn');
    if (!btn) return;
    setSelectedRpe(Number(btn.getAttribute('data-rpe-val')));
  });
}

function setSelectedRpe(val) {
  const clamped = Math.max(1, Math.min(10, Number(val) || 6));
  document.getElementById('wfRpe').value = String(clamped);
  document.querySelectorAll('#rpeSelector .rpe-btn').forEach((btn) => {
    const active = Number(btn.getAttribute('data-rpe-val')) === clamped;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function autoComputePaceInput() {
  const dist = Number(document.getElementById('wfDistance').value);
  const durSec = parseDurationToSeconds(document.getElementById('wfDuration').value);
  const paceInput = document.getElementById('wfPace');
  if (Number.isFinite(dist) && dist > 0 && Number.isFinite(durSec) && durSec > 0) {
    paceInput.value = formatPace(durSec / dist);
  }
}

function openWorkoutModal(sessionId, triggerEl = null) {
  const meta = getSessionMeta(sessionId);
  if (!meta) return;

  lastFocusedElement = triggerEl || document.activeElement;
  activeSessionId = sessionId;
  const existing = workoutsMap[sessionId];
  currentGpxSource = existing?.source || 'manual';

  const zoneEl = document.getElementById('workoutModalZone');
  zoneEl.className = `badge-pill ${getZoneBadgeClass(meta.sessionObj.zoneColor)}`;
  zoneEl.textContent = meta.sessionObj.zone;

  document.getElementById('workoutModalTitle').textContent =
    `Semana ${meta.weekObj.week} · ${meta.sessionObj.type}`;
  document.getElementById('workoutModalTarget').textContent = meta.sessionObj.main;

  const gpxBanner = document.getElementById('gpxSummaryBanner');
  gpxBanner.classList.add('hidden');
  gpxBanner.textContent = '';
  document.getElementById('gpxFileInput').value = '';

  const todayIso = new Date().toISOString().slice(0, 10);
  document.getElementById('wfDate').value = existing?.date || todayIso;
  document.getElementById('wfDistance').value = existing?.distanceKm ?? '';
  document.getElementById('wfDuration').value = existing?.durationSec
    ? formatDuration(existing.durationSec)
    : '';
  document.getElementById('wfPace').value = existing?.avgPaceSecPerKm
    ? formatPace(existing.avgPaceSecPerKm)
    : '';
  document.getElementById('wfAvgHr').value = existing?.avgHr ?? '';
  document.getElementById('wfMaxHr').value = existing?.maxHr ?? '';
  document.getElementById('wfNotes').value = existing?.notes ?? '';
  setSelectedRpe(existing?.rpe ?? 6);

  const deleteBtn = document.getElementById('deleteWorkoutBtn');
  deleteBtn.classList.toggle('hidden', !existing);

  document.getElementById('workoutModal').classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.getElementById('closeWorkoutModalBtn')?.focus();
}

function closeWorkoutModal() {
  document.getElementById('workoutModal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  activeSessionId = null;
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

async function handleGpxUpload(file) {
  if (!file) return;
  const banner = document.getElementById('gpxSummaryBanner');
  try {
    const parsed = await parseGpxFile(file);
    currentGpxSource = 'gpx';

    document.getElementById('wfDate').value = parsed.date;
    document.getElementById('wfDistance').value = parsed.distanceKm;
    document.getElementById('wfDuration').value = parsed.durationFormatted;
    document.getElementById('wfPace').value = parsed.avgPaceFormatted;
    if (parsed.avgHr) document.getElementById('wfAvgHr').value = parsed.avgHr;
    if (parsed.maxHr) document.getElementById('wfMaxHr').value = parsed.maxHr;

    const hrDetail = parsed.avgHr
      ? `♥ ${parsed.avgHr} lpm media (máx ${parsed.maxHr || '--'})`
      : 'sin datos de pulso en el GPX';
    banner.textContent = `GPX cargado (${file.name}): ${parsed.distanceKm} km · ${parsed.durationFormatted} · ${parsed.avgPaceFormatted}/km · ${hrDetail} · +${parsed.elevationGainM} m`;
    banner.classList.remove('hidden');
    showToast('Datos extraídos del archivo .gpx');
  } catch (err) {
    banner.classList.add('hidden');
    showToast(err.message || 'No se pudo leer el archivo .gpx');
  }
}

// ==================== MODAL DE AUTH FIREBASE ====================
function openAuthModal() {
  lastFocusedElement = document.activeElement;
  renderAuthModalState();
  document.getElementById('authModal').classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.getElementById('closeAuthModalBtn')?.focus();
}

function closeAuthModal() {
  document.getElementById('authModal').classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

function renderAuthModalState() {
  const configured = isFirebaseConfigured();
  const notice = document.getElementById('firebaseNotConfiguredNotice');
  const signedOutView = document.getElementById('authSignedOutView');
  const signedInView = document.getElementById('authSignedInView');

  notice.classList.toggle('hidden', configured);

  if (currentUser) {
    signedOutView.classList.add('hidden');
    signedInView.classList.remove('hidden');
    document.getElementById('authUserEmail').textContent =
      currentUser.email || currentUser.displayName || 'Usuario conectado';
    document.getElementById('authUserUid').textContent = `UID: ${currentUser.uid}`;
  } else {
    signedOutView.classList.remove('hidden');
    signedInView.classList.add('hidden');
  }
}

function setAuthTab(mode) {
  authTabMode = mode;
  const isLogin = mode === 'login';
  const loginBtn = document.getElementById('authTabLogin');
  const regBtn = document.getElementById('authTabRegister');
  loginBtn.classList.toggle('active', isLogin);
  loginBtn.setAttribute('aria-pressed', String(isLogin));
  regBtn.classList.toggle('active', !isLogin);
  regBtn.setAttribute('aria-pressed', String(!isLogin));
  document.getElementById('emailAuthSubmitBtn').textContent =
    isLogin ? 'Entrar' : 'Crear cuenta y sincronizar';
  document.getElementById('authErrorMsg').classList.add('hidden');
}

// ==================== EXPORTAR / IMPORTAR JSON ====================
function exportBackupJson() {
  const payload = {
    app: '15k-valencia-noruego',
    version: 2,
    exportedAt: new Date().toISOString(),
    workouts: workoutsMap,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `respaldo-15k-valencia-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Copia .json descargada');
}

async function importBackupJson(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const incoming = parsed?.workouts && typeof parsed.workouts === 'object' ? parsed.workouts : parsed;

    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      throw new Error('Formato JSON inválido.');
    }

    let importedCount = 0;
    for (const [sessionId, data] of Object.entries(incoming)) {
      if (!/^w\d+_(d1|d2)$/.test(sessionId) || !data || typeof data !== 'object') continue;
      workoutsMap[sessionId] = {
        ...data,
        sessionId,
        completed: true,
        updatedAt: Number(data.updatedAt) || Date.now(),
      };
      importedCount += 1;
    }

    if (importedCount === 0) {
      throw new Error('No se encontraron sesiones válidas en el archivo.');
    }

    persistLocalWorkouts();
    renderAll();

    if (currentUser && navigator.onLine) {
      await syncLocalWorkoutsToCloud(currentUser.uid, workoutsMap);
    }
    showToast(`Importadas ${importedCount} sesiones correctamente`);
  } catch (err) {
    showToast(err.message || 'Error al importar JSON');
  }
}

// ==================== CALCULADORA DE PARCIALES 15K ====================
function updateCalculator() {
  const val = document.getElementById('targetTimeSelect').value;
  const mode = document.getElementById('pacingModeSelect').value;
  const [h, m, s] = val.split(':').map(Number);
  const totalSec = h * 3600 + m * 60 + s;
  const avgPace = totalSec / 15;

  // En negativo: Km 1-5 (+6 s/km), Km 6-10 (ritmo medio), Km 11-15 (-6 s/km)
  const pace1 = mode === 'negative' ? avgPace + 6 : avgPace;
  const pace2 = avgPace;
  const pace3 = mode === 'negative' ? avgPace - 6 : avgPace;

  document.getElementById('calcTotalTarget').textContent = val;
  document.getElementById('calcAvgPace').textContent = `${formatPace(avgPace)} /km`;
  document.getElementById('calcModeLabel').textContent =
    mode === 'negative' ? 'Estrategia: Progresiva en negativo' : 'Estrategia: Ritmo constante';

  document.getElementById('calcFirstBlock').textContent = `${formatPace(pace1)} /km`;
  document.getElementById('calcFirstSplit').textContent = `Paso Km 5: ${formatDuration(pace1 * 5)}`;

  document.getElementById('calcLastBlock').textContent = `${formatPace(pace3)} /km`;
  document.getElementById('calcLastSplit').textContent = `Último 5K: ${formatDuration(pace3 * 5)}`;

  const checkpoints = [
    {
      label: 'Km 5 (Primer tercio)',
      pace: pace1,
      cumSec: pace1 * 5,
      note:
        mode === 'negative'
          ? 'Salida contenida desde delante del cajón +1:15 (♥ ~158–166 lpm · Z3)'
          : 'Ritmo de crucero estable desde el principio (♥ ~162–169 lpm · Z3)',
    },
    {
      label: 'Km 10 (Dos tercios)',
      pace: pace2,
      cumSec: pace1 * 5 + pace2 * 5,
      note:
        mode === 'negative'
          ? 'Ya en ritmo medio objetivo, guardando piernas para el último 5K (♥ ~168–176 lpm · Z3–Z4)'
          : 'Manteniendo cadencia constante sin cebarte (♥ ~170–178 lpm · Z4)',
    },
    {
      label: 'Km 15 (META · Marina)',
      pace: pace3,
      cumSec: pace1 * 5 + pace2 * 5 + pace3 * 5,
      note:
        mode === 'negative'
          ? 'Aceleración progresiva en los últimos 5 km y vaciado final (♥ 178–190+ lpm · Z4–Z5)'
          : 'Sostener el ritmo hasta cruzar el arco de meta (♥ 178–188+ lpm · Z4–Z5)',
    },
  ];

  const tbody = document.getElementById('splitsTableBody');
  tbody.innerHTML = checkpoints
    .map(
      (cp) => `
      <tr>
        <td class="primary-strong">${cp.label}</td>
        <td class="accent-text">${formatPace(cp.pace)} /km</td>
        <td class="success-text" style="font-weight:700;">${formatDuration(cp.cumSec)}</td>
        <td class="muted-copy" style="font-family:var(--font-sans);">${cp.note}</td>
      </tr>
    `
    )
    .join('');
}

// ==================== EVENTOS E INICIALIZACIÓN ====================
function setupEvents() {
  buildRpeSelector();

  // Delegación para botones en la tarjeta Próxima Sesión
  document.getElementById('nextSessionCard')?.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-workout]');
    if (openBtn) {
      openWorkoutModal(openBtn.getAttribute('data-open-workout'), openBtn);
      return;
    }
    const jumpBtn = e.target.closest('[data-jump-week]');
    if (jumpBtn) {
      const weekNum = jumpBtn.getAttribute('data-jump-week');
      const target = document.getElementById(`week-${weekNum}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });

  // Delegación para botones "Registrar/Editar entreno"
  document.getElementById('weeksContainer').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-workout]');
    if (!btn) return;
    openWorkoutModal(btn.getAttribute('data-open-workout'), btn);
  });

  // Guía colapsable
  document.getElementById('toggleGuideBtn').addEventListener('click', (e) => {
    const body = document.getElementById('recoveryGuideBody');
    const chevron = document.getElementById('guideChevron');
    const isHidden = body.classList.toggle('hidden');
    chevron.textContent = isHidden ? 'Mostrar' : 'Ocultar';
    e.currentTarget.setAttribute('aria-expanded', String(!isHidden));
  });

  // Filtros de fase
  document.getElementById('phaseFilterGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-phase]');
    if (!btn) return;
    currentPhaseFilter = btn.getAttribute('data-phase');
    document.querySelectorAll('#phaseFilterGroup .filter-btn').forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    renderWeeks();
  });

  // Filtro de estado (segmented control + select oculto sincronizado) y búsqueda
  document.getElementById('statusFilterGroup')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-status]');
    if (!btn) return;
    currentStatusFilter = btn.getAttribute('data-status');
    document.querySelectorAll('#statusFilterGroup .filter-btn').forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    const sel = document.getElementById('statusFilterSelect');
    if (sel) sel.value = currentStatusFilter;
    renderWeeks();
  });

  document.getElementById('statusFilterSelect').addEventListener('change', (e) => {
    currentStatusFilter = e.target.value;
    renderWeeks();
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderWeeks();
  });

  // Filtro gráfica
  document.getElementById('chartFilterGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-chart-filter]');
    if (!btn) return;
    currentChartFilter = btn.getAttribute('data-chart-filter');
    document.querySelectorAll('#chartFilterGroup .chart-tab-btn').forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    renderEvolutionChart();
  });

  // Calculadora (chips + segmented control sincronizados con selects)
  document.getElementById('targetTimeChips')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-target-time]');
    if (!btn) return;
    const val = btn.getAttribute('data-target-time');
    document.getElementById('targetTimeSelect').value = val;
    document.querySelectorAll('#targetTimeChips .filter-btn').forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    updateCalculator();
  });

  document.getElementById('pacingModeGroup')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pacing-mode]');
    if (!btn) return;
    const mode = btn.getAttribute('data-pacing-mode');
    document.getElementById('pacingModeSelect').value = mode;
    document.querySelectorAll('#pacingModeGroup .filter-btn').forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    });
    updateCalculator();
  });

  document.getElementById('targetTimeSelect').addEventListener('change', updateCalculator);
  document.getElementById('pacingModeSelect').addEventListener('change', updateCalculator);

  // Modal entreno
  document.getElementById('closeWorkoutModalBtn').addEventListener('click', closeWorkoutModal);
  document.getElementById('cancelWorkoutBtn').addEventListener('click', closeWorkoutModal);
  document.getElementById('workoutModal').addEventListener('click', (e) => {
    if (e.target.id === 'workoutModal') closeWorkoutModal();
  });

  document.getElementById('wfDistance').addEventListener('input', autoComputePaceInput);
  document.getElementById('wfDuration').addEventListener('input', autoComputePaceInput);

  // Input & drag-and-drop GPX
  const gpxInput = document.getElementById('gpxFileInput');
  const gpxDropzone = document.getElementById('gpxDropzone');

  gpxInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleGpxUpload(e.target.files[0]);
  });

  gpxDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    gpxDropzone.classList.add('dragover');
  });
  gpxDropzone.addEventListener('dragleave', () => gpxDropzone.classList.remove('dragover'));
  gpxDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    gpxDropzone.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleGpxUpload(file);
  });

  // Guardar formulario entreno
  document.getElementById('workoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeSessionId) return;

    const distanceKm = Number(document.getElementById('wfDistance').value);
    const durationSec = parseDurationToSeconds(document.getElementById('wfDuration').value);
    let avgPaceSecPerKm = parsePaceToSeconds(document.getElementById('wfPace').value);

    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      showToast('Introduce una distancia válida en km');
      return;
    }
    if (!Number.isFinite(durationSec) || durationSec <= 0) {
      showToast('Introduce el tiempo como MM:SS o H:MM:SS');
      return;
    }
    if (!avgPaceSecPerKm) {
      avgPaceSecPerKm = Math.round(durationSec / distanceKm);
    }

    const avgHrVal = document.getElementById('wfAvgHr').value;
    const maxHrVal = document.getElementById('wfMaxHr').value;

    const payload = {
      sessionId: activeSessionId,
      completed: true,
      date: document.getElementById('wfDate').value || new Date().toISOString().slice(0, 10),
      distanceKm: Number(distanceKm.toFixed(2)),
      durationSec,
      avgPaceSecPerKm,
      avgHr: avgHrVal ? Number(avgHrVal) : null,
      maxHr: maxHrVal ? Number(maxHrVal) : null,
      rpe: Number(document.getElementById('wfRpe').value) || 6,
      notes: document.getElementById('wfNotes').value.trim(),
      source: currentGpxSource || 'manual',
      updatedAt: Date.now(),
    };

    const idToSave = activeSessionId;
    closeWorkoutModal();
    await saveWorkoutHybrid(idToSave, payload);
    const savedCard = document.getElementById(`session-${idToSave}`);
    if (savedCard) {
      savedCard.classList.add('just-saved');
      setTimeout(() => savedCard.classList.remove('just-saved'), 700);
    }
  });

  // Eliminar entreno
  document.getElementById('deleteWorkoutBtn').addEventListener('click', async () => {
    if (!activeSessionId) return;
    const idToDelete = activeSessionId;
    closeWorkoutModal();
    await deleteWorkoutHybrid(idToDelete);
  });

  // Exportar / Importar JSON
  const triggerImport = () => document.getElementById('importJsonInput').click();
  document.getElementById('exportJsonBtn').addEventListener('click', exportBackupJson);
  document.getElementById('footerExportBtn').addEventListener('click', exportBackupJson);
  document.getElementById('importJsonBtn').addEventListener('click', triggerImport);
  document.getElementById('footerImportBtn').addEventListener('click', triggerImport);

  // Barra inferior móvil (< 640px)
  document.getElementById('mobileRegisterBtn')?.addEventListener('click', (e) => {
    const next = findNextPendingSession();
    if (next) {
      openWorkoutModal(next.sessionId, e.currentTarget);
    } else {
      document.getElementById('weeksContainer')?.scrollIntoView({ behavior: 'smooth' });
      showToast('Todas las sesiones completadas');
    }
  });
  document.getElementById('mobileExportBtn')?.addEventListener('click', exportBackupJson);
  document.getElementById('mobileImportBtn')?.addEventListener('click', triggerImport);
  document.getElementById('mobileAuthBtn')?.addEventListener('click', openAuthModal);
  document.getElementById('importJsonInput').addEventListener('change', (e) => {
    if (e.target.files?.[0]) {
      importBackupJson(e.target.files[0]);
      e.target.value = '';
    }
  });

  // Reset progreso local
  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    if (!window.confirm('¿Seguro que quieres borrar todas las sesiones guardadas en este navegador?')) {
      return;
    }
    workoutsMap = {};
    persistLocalWorkouts();
    renderAll();
    showToast('Progreso local reiniciado');
  });

  // Modal Auth
  document.getElementById('authStatusBtn').addEventListener('click', openAuthModal);
  document.getElementById('closeAuthModalBtn').addEventListener('click', closeAuthModal);
  document.getElementById('authModal').addEventListener('click', (e) => {
    if (e.target.id === 'authModal') closeAuthModal();
  });

  document.getElementById('authTabLogin').addEventListener('click', () => setAuthTab('login'));
  document.getElementById('authTabRegister').addEventListener('click', () => setAuthTab('register'));

  document.getElementById('googleSignInBtn').addEventListener('click', async () => {
    const errBox = document.getElementById('authErrorMsg');
    errBox.classList.add('hidden');
    try {
      await signInWithGoogle();
      closeAuthModal();
      showToast('Sesión iniciada con Google');
    } catch (err) {
      errBox.textContent = err.message || 'No se pudo iniciar sesión con Google.';
      errBox.classList.remove('hidden');
    }
  });

  document.getElementById('emailAuthForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('authErrorMsg');
    errBox.classList.add('hidden');
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;

    try {
      if (authTabMode === 'login') {
        await signInWithEmail(email, password);
        showToast('Sesión iniciada');
      } else {
        await registerWithEmail(email, password);
        showToast('Cuenta creada y sincronizada');
      }
      closeAuthModal();
    } catch (err) {
      errBox.textContent = err.message || 'Error de autenticación.';
      errBox.classList.remove('hidden');
    }
  });

  document.getElementById('forceSyncBtn').addEventListener('click', async () => {
    if (!currentUser) return;
    try {
      const count = await syncLocalWorkoutsToCloud(currentUser.uid, workoutsMap);
      showToast(`Sincronizadas ${count} sesiones con Firestore`);
    } catch (err) {
      showToast(err.message || 'Error al sincronizar');
    }
  });

  document.getElementById('signOutBtn').addEventListener('click', async () => {
    await signOutUser();
    closeAuthModal();
    showToast('Sesión cerrada (modo local activo)');
  });

  // Cierre con Escape y focus trap (Tab / Shift+Tab) dentro del modal activo
  const getFocusableElements = (container) => {
    const selector = [
      'button:not([disabled]):not(.hidden)',
      '[href]',
      'input:not([disabled]):not([type="hidden"]):not(.hidden)',
      'select:not([disabled]):not(.hidden)',
      'textarea:not([disabled]):not(.hidden)',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');
    return Array.from(container.querySelectorAll(selector)).filter((el) => {
      if (el.closest('.hidden')) return false;
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
  };

  document.addEventListener('keydown', (e) => {
    const workoutModal = document.getElementById('workoutModal');
    const authModal = document.getElementById('authModal');
    const activeModal = !workoutModal.classList.contains('hidden')
      ? workoutModal
      : !authModal.classList.contains('hidden')
        ? authModal
        : null;

    if (!activeModal) return;

    if (e.key === 'Escape') {
      if (activeModal === workoutModal) closeWorkoutModal();
      else closeAuthModal();
      return;
    }

    if (e.key === 'Tab') {
      const panel = activeModal.querySelector('.modal-panel') || activeModal;
      const focusables = getFocusableElements(panel);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !panel.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Online / Offline
  window.addEventListener('online', async () => {
    updateSyncBadge();
    if (currentUser) {
      try {
        await syncLocalWorkoutsToCloud(currentUser.uid, workoutsMap);
        showToast('Conexión recuperada: datos sincronizados');
      } catch {
        // Ignorar
      }
    }
  });
  window.addEventListener('offline', updateSyncBadge);

  // Tema claro / oscuro
  applyTheme(getPreferredTheme(), false);
  document.getElementById('themeToggleBtn')?.addEventListener('click', (e) => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
    renderEvolutionChart();
    renderWeeklyVolumeChart();
    if (e.detail > 0) e.currentTarget.blur();
  });

  window.matchMedia?.('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    let hasSaved = false;
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      hasSaved = saved === 'light' || saved === 'dark';
    } catch {
      hasSaved = false;
    }
    if (!hasSaved) {
      applyTheme(e.matches ? 'light' : 'dark', false);
      renderEvolutionChart();
      renderWeeklyVolumeChart();
    }
  });

  // PWA Install Prompt
  const installBtn = document.getElementById('installPwaBtn');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.classList.add('hidden');
  });

  setupAutoHideHeader();
}

function setupAutoHideHeader() {
  const header = document.getElementById('appHeader');
  if (!header) return;

  const root = document.documentElement;
  const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastY = window.scrollY || 0;
  let ticking = false;
  const THRESHOLD = 10;

  const showHeader = () => root.classList.remove('header-hidden');

  const updateOnScroll = () => {
    ticking = false;
    const y = Math.max(0, window.scrollY || 0);
    const hasKeyboardFocus =
      header.contains(document.activeElement) &&
      Boolean(document.activeElement?.matches?.(':focus-visible'));

    if (
      reducedMotionMq.matches ||
      document.body.classList.contains('modal-open') ||
      hasKeyboardFocus ||
      y <= 12
    ) {
      showHeader();
      lastY = y;
      return;
    }

    const delta = y - lastY;
    if (Math.abs(delta) < THRESHOLD) return;

    if (delta > 0) {
      root.classList.add('header-hidden');
    } else {
      root.classList.remove('header-hidden');
    }
    lastY = y;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  header.addEventListener('focusin', (e) => {
    if (e.target?.matches?.(':focus-visible')) showHeader();
  });
  reducedMotionMq.addEventListener?.('change', () => {
    if (reducedMotionMq.matches) showHeader();
  });
}

async function initApp() {
  setupEvents();
  renderAll();
  updateCalculator();
  updateSyncBadge();

  // Registrar Service Worker para PWA
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('./sw.js');
    } catch (err) {
      console.warn('No se pudo registrar el Service Worker:', err);
    }
  }

  // Inicializar Firebase si hay credenciales configuradas
  const fbState = await initFirebase();
  if (fbState.ready) {
    subscribeAuthState((user) => {
      handleCloudConnect(user);
    });
  } else {
    updateSyncBadge();
  }
}

initApp();
