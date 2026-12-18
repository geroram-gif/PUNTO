import { useEffect, useRef } from 'react';
import { type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type WithSpringConfig,
} from 'react-native-reanimated';

import { radius as radii } from '@/theme';
import { springs } from '@/theme/motion';

import { useReduceMotion } from './reduceMotion';

export interface PillLayout {
  x: number;
  width: number;
}

/** Medidas de los elementos de una fila, por clave, a partir de `onLayout`. */
export function layoutOf(e: LayoutChangeEvent): PillLayout {
  const { x, width } = e.nativeEvent.layout;
  return { x, width };
}

/**
 * Indicador que se desliza entre elementos medidos (x y ancho) con un resorte. El primer
 * destino se fija sin animar; con «reducir movimiento» salta sin viajar. Decorativo: la
 * selección se comunica con el estado accesible y el peso del texto, nunca solo con esto.
 */
export function SlidingPill({
  target,
  color,
  height,
  top = 0,
  radius = radii.chip,
  spring = springs.selector,
  style,
}: {
  target: PillLayout | null;
  color: string;
  height: number;
  top?: number;
  radius?: number;
  spring?: WithSpringConfig;
  style?: ViewStyle;
}) {
  const reduce = useReduceMotion();
  const x = useSharedValue(target?.x ?? 0);
  const w = useSharedValue(target?.width ?? 0);
  const placed = useRef(!!target);

  useEffect(() => {
    if (!target) return;
    if (!placed.current || reduce) {
      x.value = target.x;
      w.value = target.width;
      placed.current = true;
      return;
    }
    x.value = withSpring(target.x, spring);
    w.value = withSpring(target.width, spring);
  }, [target, reduce, spring, x, w]);

  const animated = useAnimatedStyle(() => ({
    width: w.value,
    transform: [{ translateX: x.value }],
  }));

  if (!target) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          position: 'absolute',
          left: 0,
          top,
          height,
          borderRadius: radius,
          backgroundColor: color,
        },
        animated,
        style,
      ]}
    />
  );
}
