import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { colors, displayLineHeight } from '@/theme';
import { T, timings } from '@/theme/motion';

import { useReduceMotion } from './reduceMotion';
import { fontFor, Txt, type TxtProps } from './Txt';

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

export interface RollingNumberProps extends Omit<TxtProps, 'children' | 'style'> {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Duración del conteo (590 ms; 410 en rachas). */
  duration?: number;
  delay?: number;
  /** Lectura de VoiceOver: siempre el valor final. Por defecto, el texto final. */
  accessibilityLabel?: string;
  style?: ViewStyle;
}

/**
 * Cifra que cuenta de cero al valor final en el hilo de UI (sin setState por cuadro).
 * El texto final ocupa su lugar desde el primer cuadro (reserva el ancho y es lo único que
 * lee VoiceOver); el conteo se dibuja encima y desaparece al terminar. Cuenta una sola vez
 * por montaje: refrescar o corregir no lo repite. Con «reducir movimiento», valor final quieto.
 */
export function RollingNumber({
  value,
  prefix = '',
  suffix = '',
  duration = timings.counter,
  delay = timings.counterDelay,
  accessibilityLabel,
  style,
  d = true,
  w = 800,
  s = 15,
  c = colors.text.onLight,
  tr,
  lh,
  align,
  ...rest
}: RollingNumberProps) {
  const reduce = useReduceMotion();
  const [done, setDone] = useState(false);
  const counting = !reduce && !done;
  const started = useRef(false);
  const progress = useSharedValue(reduce ? 1 : 0);
  const target = useSharedValue(value);
  const final = prefix + value + suffix;

  useEffect(() => {
    target.value = value;
  }, [target, value]);

  useEffect(() => {
    if (reduce) {
      cancelAnimation(progress);
      progress.value = 1;
      return;
    }
    if (started.current) return;
    started.current = true;
    progress.value = withDelay(
      delay,
      withTiming(1, T(duration, Easing.out(Easing.cubic)), (finished) => {
        if (finished) scheduleOnRN(setDone, true);
      }),
    );
  }, [reduce, delay, duration, progress]);

  const animatedProps = useAnimatedProps(() => {
    const text = prefix + Math.round(target.value * progress.value) + suffix;
    return { text, defaultValue: text } as unknown as TextInputProps;
  });

  const lineHeight = lh
    ? Math.max(Math.round(lh * s * 100) / 100, Math.ceil(s * displayLineHeight.min))
    : undefined;

  return (
    <View style={style}>
      <Txt
        d={d}
        w={w}
        s={s}
        tr={tr}
        lh={lh}
        align={align}
        num
        c={counting ? 'transparent' : c}
        accessibilityLabel={accessibilityLabel ?? final}
        {...rest}
      >
        {final}
      </Txt>
      {counting ? (
        <AnimatedInput
          editable={false}
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          caretHidden
          defaultValue={prefix + '0' + suffix}
          animatedProps={animatedProps}
          style={[
            StyleSheet.absoluteFill,
            {
              padding: 0,
              margin: 0,
              fontFamily: fontFor(d, w),
              fontSize: s,
              lineHeight,
              letterSpacing: tr ? Math.round(tr * s * 100) / 100 : undefined,
              color: c,
              textAlign: align ?? 'left',
              fontVariant: ['tabular-nums'],
            },
          ]}
        />
      ) : null}
    </View>
  );
}
