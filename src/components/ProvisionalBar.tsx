import { useEffect, useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { MIN_RANK } from '@/lib/stats';
import { palette } from '@/theme';
import { springs } from '@/theme/motion';

import { useReduceMotion } from './ui';

const GAP = 4;

/**
 * Progreso hacia el ranking: cinco segmentos iguales con 4 pt entre ellos, sin puesto.
 * Lime sobre oscuro, navy sobre claro. Cuando se suma un partido, solo el segmento nuevo
 * crece desde la izquierda (nunca al montar). La lectura va en `accessibilityLabel`.
 */
export function ProvisionalBar({
  played,
  tone = 'light',
  height = 6,
  accessibilityLabel,
  style,
}: {
  played: number;
  tone?: 'light' | 'dark';
  height?: number;
  accessibilityLabel?: string;
  style?: ViewStyle;
}) {
  const reduce = useReduceMotion();
  const filled = Math.max(0, Math.min(MIN_RANK, played));
  const [prev, setPrev] = useState(filled);
  const [fresh, setFresh] = useState(-1);
  const grow = useSharedValue(1);
  if (filled !== prev) {
    setPrev(filled);
    setFresh(filled > prev ? filled - 1 : -1);
  }

  useEffect(() => {
    if (fresh < 0 || reduce) return;
    grow.value = 0;
    grow.value = withSpring(1, springs.provisional);
  }, [fresh, reduce, grow]);

  const growStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: grow.value }] }));
  const fill = tone === 'dark' ? palette.lime : palette.navy;
  const track = tone === 'dark' ? palette.navyLine : palette.creamLine;

  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'progressbar' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: MIN_RANK, now: filled }}
      style={[{ flexDirection: 'row', gap: GAP }, style]}
    >
      {Array.from({ length: MIN_RANK }, (_, i) => (
        <View key={i} style={{ flex: 1, height, borderRadius: height / 2, backgroundColor: track }}>
          {i < filled ? (
            <Animated.View
              testID="segmento-lleno"
              style={[
                {
                  flex: 1,
                  borderRadius: height / 2,
                  backgroundColor: fill,
                  transformOrigin: 'left',
                },
                i === fresh && !reduce ? growStyle : null,
              ]}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
}
