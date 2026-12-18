import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import type { SetRowVM } from '@/features/register/vm';
import { palette, protoColors } from '@/theme';
import { springs } from '@/theme/motion';

import { Icon, Txt, useReduceMotion } from './ui';

function Step({
  kind,
  label,
  onPress,
}: {
  kind: 'minus' | 'plus';
  label: string;
  onPress: () => void;
}) {
  const plus = kind === 'plus';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={2}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: plus ? 0 : 1.5,
        borderColor: palette.navy,
        backgroundColor: plus ? palette.navy : pressed ? palette.cream2 : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Icon name={kind} size={16} color={plus ? palette.cream : palette.navy} stroke={2.25} />
    </Pressable>
  );
}

/**
 * Cifra del marcador: la cifra real cambia al instante y además sube (o baja) 8 pt con un
 * resorte de 1.16 → 1. Un toque nuevo reemplaza al resorte anterior.
 */
function Digit({ value }: { value: number }) {
  const reduce = useReduceMotion();
  const prev = useRef(value);
  const y = useSharedValue(0);
  const scale = useSharedValue(1);
  useEffect(() => {
    const dir = Math.sign(value - prev.current);
    prev.current = value;
    if (!dir || reduce) return;
    y.value = dir * 8;
    scale.value = 1.16;
    y.value = withSpring(0, springs.digit);
    scale.value = withSpring(1, springs.digit);
  }, [value, reduce, y, scale]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: scale.value }],
  }));
  return (
    <Animated.View style={[{ width: 34, alignItems: 'center' }, style]}>
      <Txt d w={800} s={26} num align="center">
        {value}
      </Txt>
    </Animated.View>
  );
}

function Shortcut({ label, aria, onPress }: { label: string; aria: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={aria}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minWidth: 0,
        height: 44,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: protoColors.navyHairline,
        backgroundColor: pressed ? palette.cream2 : palette.white,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Txt w={700} s={14} num>
        {label}
      </Txt>
    </Pressable>
  );
}

/**
 * Un set: games de cada pareja con − y + de 44 pt, atajos de marcador completo («6-4», «6-3»,
 * «7-5», «7-6», siempre para la pareja A) e «Invertir» para darlo vuelta. El ganador nunca se
 * elige: lo deriva `analyze` de los sets.
 */
export function SetScoreInput({
  r,
  onBump,
  onShortcut,
  onInvert,
}: {
  r: SetRowVM;
  onBump: (team: 0 | 1, delta: 1 | -1) => void;
  onShortcut: (a: number, b: number) => void;
  onInvert: () => void;
}) {
  const side = (team: 0 | 1) => (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
      <Step
        kind="minus"
        label={team === 0 ? r.ariaDecA : r.ariaDecB}
        onPress={() => onBump(team, -1)}
      />
      <Digit value={team === 0 ? r.a : r.b} />
      <Step
        kind="plus"
        label={team === 0 ? r.ariaIncA : r.ariaIncB}
        onPress={() => onBump(team, 1)}
      />
    </View>
  );
  return (
    <View
      style={{
        backgroundColor: palette.white,
        borderWidth: 1.5,
        borderColor: r.err ? palette.navy : palette.creamLine,
        borderRadius: 18,
        paddingVertical: 10,
        paddingHorizontal: 10,
        gap: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Txt w={700} s={14} style={{ width: 48 }} numberOfLines={1}>
          {r.label}
        </Txt>
        {side(0)}
        {side(1)}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {r.shortcuts.map((s) => (
          <Shortcut
            key={s.label}
            label={s.label}
            aria={s.aria}
            onPress={() => onShortcut(s.a, s.b)}
          />
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={r.invertAria}
          accessibilityState={{ disabled: !r.canInvert }}
          disabled={!r.canInvert}
          onPress={onInvert}
          style={{
            flex: r.shortcuts.length ? undefined : 1,
            minWidth: 44,
            height: 44,
            paddingHorizontal: r.shortcuts.length ? 0 : 14,
            borderRadius: 22,
            backgroundColor: palette.cream2,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: r.canInvert ? 1 : 0.5,
          }}
        >
          <Icon name="swap" size={18} color={palette.navy} />
          {r.shortcuts.length ? null : (
            <Txt w={700} s={14}>
              Invertir
            </Txt>
          )}
        </Pressable>
      </View>
    </View>
  );
}
