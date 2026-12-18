import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { G, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { MeetingBarVM } from '@/features/h2h/vm';
import { colors, palette, protoColors, radius } from '@/theme';
import { stagger, T, timings } from '@/theme/motion';

import { fontFor, Txt, useReduceMotion } from './ui';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

/** Geometría del viewBox 314×100: línea base en 74, escala común 0–2 sets en 50 unidades. */
const VB = { width: 314, height: 100, base: 74, perSet: 25, maxSets: 2, col: 63, bar: 16 } as const;

function Bar({ x, sets, color, index }: { x: number; sets: number; color: string; index: number }) {
  const reduce = useReduceMotion();
  const target = Math.min(sets, VB.maxSets) * VB.perSet;
  const h = useSharedValue(reduce ? target : 0);
  useEffect(() => {
    h.value = reduce
      ? target
      : withDelay(index * stagger.step, withTiming(target, T(timings.bars)));
  }, [reduce, target, index, h]);
  const props = useAnimatedProps(() => ({ height: h.value, y: VB.base - h.value }));
  // Un cero no tiene barra ficticia.
  if (!sets) return null;
  return <AnimatedRect x={x} width={VB.bar} rx={3} fill={color} animatedProps={props} />;
}

/**
 * Barras pareadas de los últimos cruces (del más viejo al más nuevo): sets ganados por mí
 * (lime) y por el rival (lilac) sobre una escala común de 0 a 2, con el marcador y la fecha
 * quietos. Las barras crecen desde la base en T(390) con demoras de 55 ms. VoiceOver lee el
 * resumen equivalente (`aria`), no el dibujo.
 */
export function MeetingsChart({
  bars,
  aria,
  meName,
  rvName,
}: {
  bars: MeetingBarVM[];
  aria: string;
  meName: string;
  rvName: string;
}) {
  const n = bars.length;
  const centerX = (i: number) => VB.width / 2 + (i - (n - 1) / 2) * VB.col;
  const label = { fill: palette.cream, textAnchor: 'middle' as const };
  return (
    <View
      style={{
        backgroundColor: colors.surface.raised,
        borderRadius: radius.card,
        paddingTop: 15,
        paddingHorizontal: 18,
        paddingBottom: 12,
        gap: 8,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt accessibilityRole="header" d w={700} s={16} c={palette.cream}>
          {n === 1 ? 'Último cruce' : 'Últimos ' + n + ' cruces'}
        </Txt>
        <Txt s={12} c={colors.text.onDarkSecondary}>
          Sets ganados
        </Txt>
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={aria}
        style={{ width: '100%', aspectRatio: VB.width / VB.height }}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${VB.width} ${VB.height}`}>
          <Path d={`M0 ${VB.base}H${VB.width}`} stroke={protoColors.creamBaseline} />
          {bars.map((b, i) => (
            <G key={b.matchId} transform={`translate(${centerX(i)} 0)`}>
              <Bar x={-18} sets={b.mine} color={palette.lime} index={i} />
              <Bar x={2} sets={b.theirs} color={palette.lilac} index={i} />
              <SvgText {...label} y={17} fontSize={13} fontFamily={fontFor(false, 700)}>
                {b.label}
              </SvgText>
              <SvgText {...label} y={94} fontSize={12} fontFamily={fontFor(false, 400)}>
                {b.date}
              </SvgText>
            </G>
          ))}
        </Svg>
      </View>
      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={{ flexDirection: 'row', gap: 16 }}
      >
        {[
          { c: palette.lime, t: meName },
          { c: palette.lilac, t: rvName },
        ].map((k) => (
          <View key={k.t} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: k.c }} />
            <Txt s={12} c={palette.cream}>
              {k.t}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}
