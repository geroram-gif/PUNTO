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
} as const;

export const timings = {
  tabIconUp: 100,
  sheetBackdrop: 210,
  sheetClose: 225,
  counter: 590,
  counterStreak: 410,
  counterDelay: 95,
  sparkline: 640,
} as const;

/** Escala al presionar: botón y tarjeta (la caja táctil no se mueve). */
export const pressScale = { button: 0.955, card: 0.978 } as const;

/** Entrada escalonada de bloques (Inicio, Perfil, Resumen): demora por índice y tope. */
export const stagger = { step: 55, maxIndex: 4, fromY: 20 } as const;

/** Resorte de la entrada `FadeInDown.springify()` de los bloques. */
export const enterSpring = { damping: 18, stiffness: 220, mass: 0.82 } as const;
