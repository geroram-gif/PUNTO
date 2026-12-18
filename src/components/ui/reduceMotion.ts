import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { setHapticsMuted } from './haptics';

/**
 * «Reducir movimiento» del sistema. El valor inicial es sincrónico (`useReducedMotion` de
 * Reanimated), así la entrada del primer montaje corre si está apagado y nunca se arranca
 * una animación si está prendido. El listener de `AccessibilityInfo` sigue los cambios en vivo.
 * Nunca esconde contenido: con reducción activa todo aparece quieto, en su valor final.
 */
export function useReduceMotion(): boolean {
  const initial = useReducedMotion();
  const [reduce, setReduce] = useState(initial);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then(
      (v) => {
        if (!alive) return;
        setReduce(v);
        setHapticsMuted(v);
      },
      () => {},
    );
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
      setReduce(v);
      setHapticsMuted(v);
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/** Compatibilidad: el valor ya se conoce desde el primer render. */
export function useReduceMotionState(): { reduce: boolean; known: boolean } {
  return { reduce: useReduceMotion(), known: true };
}
