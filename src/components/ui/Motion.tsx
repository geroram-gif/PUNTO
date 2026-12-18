import { useEffect, useMemo, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
  type SharedValue,
} from 'react-native-reanimated';

import { motion, palette } from '@/theme';
import { enterSpring, stagger } from '@/theme/motion';

import { useReduceMotion } from './reduceMotion';

/**
 * Entradas memoizadas fuera de las filas (una por índice): bloque i entra desde +20 con
 * `FadeInDown.springify()` y demora i × 55 ms. Solo corren al montar de verdad: refrescar,
 * volver de un detalle o remontar celdas no las repite porque el nodo ya está montado.
 */
const ENTER_DOWN = Array.from({ length: stagger.maxIndex + 1 }, (_, i) =>
  FadeInDown.springify()
    .damping(enterSpring.damping)
    .stiffness(enterSpring.stiffness)
    .mass(enterSpring.mass)
    .delay(i * stagger.step)
    .reduceMotion(ReduceMotion.System),
);

export function enterDown(index: number) {
  return ENTER_DOWN[Math.min(Math.max(0, index), stagger.maxIndex)];
}

/**
 * Bloque que entra escalonado. Con «reducir movimiento» aparece quieto. Nunca esconde
 * contenido: la animación de entrada siempre termina en su valor final.
 */
export function FadeUp({
  children,
  delay = 0,
  index,
  style,
}: {
  children: ReactNode;
  /** Demora en ms (compatibilidad); `index` usa la escala de 55 ms. */
  delay?: number;
  index?: number;
  style?: ViewStyle;
}) {
  const reduce = useReduceMotion();
  const i = index ?? Math.round(delay / stagger.step);
  return (
    <Animated.View entering={reduce ? undefined : enterDown(i)} style={style}>
      {children}
    </Animated.View>
  );
}

const popEntering = (delay: number) =>
  ZoomIn.springify()
    .damping(14)
    .stiffness(260)
    .mass(0.72)
    .delay(delay)
    .reduceMotion(ReduceMotion.System);

/** Entra con un «pop» corto. Con «reducir movimiento» aparece quieto. */
export function Pop({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  const reduce = useReduceMotion();
  const entering = useMemo(() => popEntering(delay), [delay]);
  return (
    <Animated.View entering={reduce ? undefined : entering} style={style}>
      {children}
    </Animated.View>
  );
}

const DOTS = [
  { dx: -60, dy: -50, size: 14, color: palette.navy, left: '60%', top: 40 },
  { dx: 70, dy: -30, size: 10, color: palette.lime, left: '62%', top: 44 },
  { dx: 40, dy: 60, size: 18, color: palette.cream, left: '58%', top: 50 },
  { dx: -40, dy: 70, size: 8, color: palette.lilac, left: '60%', top: 46 },
  { dx: 100, dy: 30, size: 12, color: palette.navy, left: '61%', top: 48 },
] as const;

function Dot({ d, t }: { d: (typeof DOTS)[number]; t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const v = t.value;
    return {
      opacity: v < 0.3 ? v / 0.3 : 1 - (v - 0.3) / 0.7,
      transform: [{ translateX: d.dx * v }, { translateY: d.dy * v }, { scale: 0.4 + 0.6 * v }],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: d.left,
          top: d.top,
          width: d.size,
          height: d.size,
          borderRadius: d.size / 2,
          backgroundColor: d.color,
        },
        style,
      ]}
    />
  );
}

/** Puntos de la celebración (1,2 s). Decorativos: no se muestran con «reducir movimiento». */
export function CelebrationDots() {
  const reduce = useReduceMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(
      250,
      withTiming(1, {
        duration: motion.celebration.dotsDuration,
        easing: Easing.out(Easing.ease),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [reduce, t]);
  if (reduce) return null;
  return (
    <View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 160 }}
    >
      {DOTS.map((d, i) => (
        <Dot key={i} d={d} t={t} />
      ))}
    </View>
  );
}
