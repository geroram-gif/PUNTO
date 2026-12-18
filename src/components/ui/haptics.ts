/**
 * Pulsos hápticos de la coreografía (§6). Cada uno es una única llamada desde el evento JS,
 * sin esperar para navegar y con el rechazo capturado: si iOS no entrega el pulso, el gesto
 * se completa igual. Con «reducir movimiento» activo se silencian (decisión conservadora).
 */
import { AccessibilityInfo } from 'react-native';
import * as Haptics from 'expo-haptics';

let muted = false;

/** Lo actualiza `useReduceMotion` y el listener de abajo. */
export function setHapticsMuted(value: boolean): void {
  muted = value;
}

export function isHapticsMuted(): boolean {
  return muted;
}

AccessibilityInfo.isReduceMotionEnabled?.().then(
  (v) => setHapticsMuted(v),
  () => {},
);
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => setHapticsMuted(v));

const swallow = (): void => {};

function fire(call: () => Promise<void>): void {
  if (muted) return;
  try {
    void call().catch(swallow);
  } catch {
    // Un módulo nativo ausente no interrumpe el gesto.
  }
}

/** L · impacto liviano: botón, Partido, tarjeta táctil, abrir hoja. */
export const L = (): void => fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));

/** TICK · selección: cambiar pestaña, sección, grupo, marcador. */
export const TICK = (): void => fire(() => Haptics.selectionAsync());

/** OK · alta confirmada. */
export const OK = (): void =>
  fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));

/** AVISO · confirmación destructiva o duplicado. */
export const AVISO = (): void =>
  fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));

/** ERROR · falló un guardado. */
export const ERROR = (): void =>
  fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));

export const haptics = { L, TICK, OK, AVISO, ERROR } as const;
export type HapticName = keyof typeof haptics;
