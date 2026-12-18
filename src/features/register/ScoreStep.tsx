import { View } from 'react-native';
import Animated, { FadeInDown, FadeOut, ReduceMotion } from 'react-native-reanimated';

import { MatchFormatSelector } from '@/components/MatchFormatSelector';
import { SetScoreInput } from '@/components/SetScoreInput';
import { Txt, useReduceMotion } from '@/components/ui';
import type { MatchFormat } from '@/lib/stats';
import { colors, palette } from '@/theme';
import { insertSpring, timings } from '@/theme/motion';

import { STEP_TITLES, type RegisterVM } from './vm';

/** El desempate entra desde +14 con S(20, 280, .8) y se va en T(180). */
const THIRD_IN = FadeInDown.springify()
  .damping(insertSpring.damping)
  .stiffness(insertSpring.stiffness)
  .mass(insertSpring.mass)
  .withInitialValues({ opacity: 0, transform: [{ translateY: insertSpring.fromY }] })
  .reduceMotion(ReduceMotion.System);
const THIRD_OUT = FadeOut.duration(timings.rowHide).reduceMotion(ReduceMotion.System);

function TeamKey({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View
        style={{
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: color,
          borderWidth: 1,
          borderColor: palette.navy,
        }}
      />
      <Txt w={700} s={13} numberOfLines={2} style={{ flexShrink: 1 }}>
        {label}
      </Txt>
    </View>
  );
}

/** Paso 3 · Formato y sets. La indicación única va en el pie, junto a «Revisar partido». */
export function ScoreStep({
  vm,
  onFormat,
  onBump,
  onShortcut,
  onInvert,
}: {
  vm: RegisterVM;
  onFormat: (f: MatchFormat) => void;
  onBump: (set: number, team: 0 | 1, delta: 1 | -1) => void;
  onShortcut: (set: number, a: number, b: number) => void;
  onInvert: (set: number) => void;
}) {
  const reduce = useReduceMotion();
  return (
    <View style={{ gap: 18 }}>
      <Txt accessibilityRole="header" d w={800} s={28} tr={-0.03}>
        {STEP_TITLES[3]}
      </Txt>
      <MatchFormatSelector formats={vm.formats} onPick={onFormat} />
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 4 }}>
          <TeamKey label={vm.teamALabel} color={palette.lime} />
          <TeamKey label={vm.teamBLabel} color={palette.lilac} />
        </View>
        <Txt s={12} c={colors.text.onLightSecondary} style={{ paddingHorizontal: 4 }}>
          Los atajos ponen el set a favor de la izquierda. «Invertir» lo da vuelta.
        </Txt>
      </View>
      {vm.setRows.map((r) => (
        <Animated.View
          key={vm.formats.find((f) => f.selected)?.format + ':' + r.index}
          entering={r.index === 2 && !reduce ? THIRD_IN : undefined}
          exiting={r.index === 2 && !reduce ? THIRD_OUT : undefined}
        >
          <SetScoreInput
            r={r}
            onBump={(team, delta) => onBump(r.index, team, delta)}
            onShortcut={(a, b) => onShortcut(r.index, a, b)}
            onInvert={() => onInvert(r.index)}
          />
        </Animated.View>
      ))}
    </View>
  );
}
