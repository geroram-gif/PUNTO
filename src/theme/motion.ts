/**
 * Coreografía táctil (especificación nativa del rediseño, §6).
 * `S(d, k, m)` = resorte con damping, stiffness y masa; `T(ms)` = timing con la curva de la
 * marca. Ambos respetan «reducir movimiento» del sistema (`ReduceMotion.System`): nunca se
 * fuerza `ReduceMotion.Never`.
 */
import {
  Easing,
  ReduceMotion,
  type WithSpringConfig,
  type WithTimingConfig,
} from 'react-native-reanimated';

/** Curva de la marca: cubic-bezier(.2, .8, .2, 1). */
export const BRAND_BEZIER = [0.2, 0.8, 0.2, 1] as const;

export function S(damping: number, stiffness: number, mass: number): WithSpringConfig {
  return { damping, stiffness, mass, reduceMotion: ReduceMotion.System };
}

export function T(
  duration: number,
  easing: WithTimingConfig['easing'] = Easing.bezier(...BRAND_BEZIER),
): WithTimingConfig {
  return { duration, easing, reduceMotion: ReduceMotion.System };
}

/** Resortes y tiempos con nombre, uno por evento de la tabla de coreografía. */
export const springs = {
  /** Al presionar un botón o una tarjeta. */
  pressIn: S(25, 620, 0.62),
  /** Al soltar o cancelar. */
  pressOut: S(15, 410, 0.64),
  /** Pastilla de las pestañas del grupo y selectores (grupo, fecha, rival, formato). */
  selector: S(20, 345, 0.78),
  /** Contenido entrante al cambiar de pestaña o de selección. */
  content: S(21, 300, 0.8),
  /** Pastilla navy de la barra inferior. */
  tabPill: S(21, 380, 0.82),
  /** Rebote del ícono elegido en la barra inferior. */
  tabIcon: S(16, 415, 0.62),
  /** Hoja propia que sube. */
  sheet: S(27, 315, 0.92),
  /** Nuevo segmento del progreso provisorio. */
  provisional: S(19, 330, 0.7),
  /** Cifra del marcador al sumar o restar (±8 pt y 1.16 → 1). */
  digit: S(15, 440, 0.58),
  /** Avatar que aterriza en su plaza (.86 → 1.12 → 1). */
  landing: S(14, 380, 0.62),
  /** Fila del desempate que se inserta desde +14. */
  /** Póster del resultado recién guardado. */
  poster: S(18, 235, 0.85),
  /** Marcador del póster. */
  score: S(14, 260, 0.72),
  /** Pelota que vuelve a reposo después del rebote. */
  ballSettle: S(13, 355, 0.55),
  /** Corona que cae sobre el #1. */
  crown: S(13, 250, 0.68),
} as const;

/** Paso siguiente / volver del registro: resorte sin rebote de los builders de deslizamiento. */
export const stepSpring = { damping: 29, stiffness: 320, mass: 0.86 } as const;

/** Fila del desempate (builder de entrada): S(20, 280, .8) desde +14. */
export const insertSpring = { damping: 20, stiffness: 280, mass: 0.8, fromY: 14 } as const;

export const timings = {
  tabIconUp: 100,
  sheetBackdrop: 210,
  sheetClose: 225,
  counter: 590,
  counterStreak: 410,
  counterDelay: 95,
  sparkline: 640,
  /** Barra de progreso del registro (paso / 3). */
  stepProgress: 310,
  /** Vuelo del avatar desde el selector hasta la plaza. */
  flight: 295,
  /** Altura del arco del vuelo (pt). */
  flightArc: 32,
  /** Quitar a alguien de la cancha (escala 1 → .82). */
  slotRemove: 115,
  /** Remarcar el contorno de un duplicado. */
  duplicateFlash: 240,
  /** Ocultar la fila del desempate. */
  rowHide: 180,
  /** Barras del gráfico de cruces. */
  bars: 390,
  /** Coreografía del resultado recién guardado (demoras y tramos). */
  scoreDelay: 110,
  ballDelay: 215,
  ballDrop: 185,
  ballBounce: 130,
  footerDelay: 480,
  footer: 250,
} as const;

/** Escala al presionar: botón y tarjeta (la caja táctil no se mueve). */
export const pressScale = { button: 0.955, card: 0.978 } as const;

/** Entrada escalonada de bloques (Inicio, Perfil, Resumen): demora por índice y tope. */
export const stagger = { step: 55, maxIndex: 4, fromY: 20 } as const;

/** Resorte de la entrada `FadeInDown.springify()` de los bloques. */
export const enterSpring = { damping: 18, stiffness: 220, mass: 0.82 } as const;
