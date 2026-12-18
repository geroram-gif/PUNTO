import { forwardRef, type ComponentRef } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { pressScale, springs } from '@/theme/motion';

import { haptics, type HapticName } from './haptics';
import { useReduceMotion } from './reduceMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressScaleProps extends Omit<PressableProps, 'style'> {
  /** Botón (.955) o tarjeta (.978). */
  kind?: keyof typeof pressScale;
  /** Pulso al aceptar el toque; `false` para ninguno. */
  haptic?: HapticName | false;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tocable que responde con escala (la caja táctil no se mueve) y un único pulso en `onPress`.
 * Cancelación, scroll o disabled: sin pulso. Con «reducir movimiento» no escala.
 */
export const PressScale = forwardRef<ComponentRef<typeof Pressable>, PressScaleProps>(
  function PressScale(
    { kind = 'button', haptic = 'L', style, onPressIn, onPressOut, onPress, disabled, ...rest },
    ref,
  ) {
    const reduce = useReduceMotion();
    const scale = useSharedValue(1);
    const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    const pressIn = (e: GestureResponderEvent) => {
      if (!reduce) scale.value = withSpring(pressScale[kind], springs.pressIn);
      onPressIn?.(e);
    };
    const pressOut = (e: GestureResponderEvent) => {
      if (!reduce) scale.value = withSpring(1, springs.pressOut);
      onPressOut?.(e);
    };
    const press = (e: GestureResponderEvent) => {
      if (haptic) haptics[haptic]();
      onPress?.(e);
    };
    return (
      <AnimatedPressable
        ref={ref}
        disabled={disabled}
        onPressIn={pressIn}
        onPressOut={pressOut}
        onPress={onPress ? press : undefined}
        style={[style, reduce ? null : animated]}
        {...rest}
      />
    );
  },
);
