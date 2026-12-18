import { useEffect } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { SlotVM } from '@/features/register/vm';
import { palette, protoColors } from '@/theme';
import { springs, T, timings } from '@/theme/motion';

import { COURT, PadelCourt } from './CourtArt';
import { PlayerAvatar } from './PlayerAvatar';
import { TICK, Txt, useReduceMotion } from './ui';

const AV = 45;
/** Plazas en unidades de la cancha 350×194: A a la izquierda, B a la derecha, de arriba abajo. */
const SLOT = { leftA: 55, leftB: 201, top1: 18, top2: 103, width: 94, height: 73 } as const;
const pct = (v: number, of: number) => `${(v / of) * 100}%` as const;

const slotBox = (i: number): ViewStyle => ({
  position: 'absolute',
  left: pct(i < 2 ? SLOT.leftA : SLOT.leftB, COURT.width),
  top: pct(i % 2 === 0 ? SLOT.top1 : SLOT.top2, COURT.height),
  width: pct(SLOT.width, COURT.width),
  height: pct(SLOT.height, COURT.height),
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
});

/** Alto del contenido de una plaza: avatar, separación y rótulo del nombre. */
const SLOT_CONTENT = AV + 3 + 18;

/**
 * Centro del avatar de la plaza `i` dentro de una cancha de `width`×`height` pt. Se calcula
 * con la geometría fija (la plaza puede remontarse al llenarse, la cancha no).
 */
export function slotCenter(i: number, width: number, height: number): { x: number; y: number } {
  const left = i < 2 ? SLOT.leftA : SLOT.leftB;
  const top = i % 2 === 0 ? SLOT.top1 : SLOT.top2;
  const boxTop = (height * top) / COURT.height;
  const boxH = (height * SLOT.height) / COURT.height;
  return {
    x: (width * (left + SLOT.width / 2)) / COURT.width,
    y: boxTop + (boxH - SLOT_CONTENT) / 2 + AV / 2,
  };
}

const accentOf = (s: SlotVM) => (s.team === 'A' ? palette.lime : palette.lilac);

export interface SlotSignals {
  /** Mientras vuela el clon hacia esta plaza, el avatar real no se ve. */
  hidden: boolean;
  /** Cambia para disparar el «pop» de aterrizaje. */
  popKey: number;
  /** Cambia para remarcar el contorno (duplicado). */
  flashKey: number;
}

function Slot({
  s,
  signals,
  onRemove,
}: {
  s: SlotVM;
  signals: SlotSignals;
  onRemove: (i: number) => void;
}) {
  const reduce = useReduceMotion();
  const scale = useSharedValue(1);
  const flash = useSharedValue(0);

  useEffect(() => {
    scale.set(1);
  }, [s.playerId, scale]);

  useEffect(() => {
    if (!signals.popKey || reduce) return;
    scale.set(0.86);
    scale.set(withSpring(1, springs.landing));
  }, [signals.popKey, reduce, scale]);

  useEffect(() => {
    if (!signals.flashKey || reduce) return;
    flash.set(
      withSequence(
        withTiming(1, T(timings.duplicateFlash)),
        withDelay(600, withTiming(0, T(timings.duplicateFlash))),
      ),
    );
  }, [signals.flashKey, reduce, flash]);

  const avatarStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.get() }));

  const ring = (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: AV + 10,
          height: AV + 10,
          borderRadius: (AV + 10) / 2,
          borderWidth: 3,
          borderColor: palette.coral,
        },
        flashStyle,
      ]}
    />
  );

  if (!s.filled || !s.av) {
    return (
      <View accessible accessibilityLabel={s.aria} style={slotBox(s.index)}>
        <View
          style={{
            width: AV,
            height: AV,
            borderRadius: AV / 2,
            borderWidth: s.isNext ? 2.5 : 1.5,
            borderStyle: 'dashed',
            borderColor: s.isNext ? palette.coral : protoColors.steel,
          }}
        />
        {s.text ? (
          <Txt w={700} s={12} c={palette.cream} numberOfLines={1}>
            {s.text}
          </Txt>
        ) : null}
      </View>
    );
  }

  const remove = () => {
    TICK();
    if (reduce) return onRemove(s.index);
    scale.set(
      withTiming(0.82, T(timings.slotRemove), (done) => {
        if (done) scheduleOnRN(onRemove, s.index);
      }),
    );
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={s.aria}
      onPress={remove}
      style={slotBox(s.index)}
    >
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        {ring}
        <Animated.View style={[avatarStyle, { opacity: signals.hidden ? 0 : 1 }]}>
          <PlayerAvatar av={s.av} size={AV} fontSize={15} ring={accentOf(s)} ringWidth={2} />
        </Animated.View>
      </View>
      <View
        style={{
          backgroundColor: palette.navy,
          borderRadius: 5,
          paddingHorizontal: 5,
          maxWidth: '100%',
        }}
      >
        <Txt w={700} s={13} c={palette.cream} numberOfLines={1}>
          {s.text}
        </Txt>
      </View>
    </Pressable>
  );
}

function TeamLetter({ team }: { team: 'A' | 'B' }) {
  return (
    <View
      style={{
        position: 'absolute',
        top: pct(84, COURT.height),
        left: team === 'A' ? pct(24, COURT.width) : undefined,
        right: team === 'B' ? pct(24, COURT.width) : undefined,
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: team === 'A' ? palette.lime : palette.lilac,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt d w={800} s={14} c={palette.navy}>
        {team}
      </Txt>
    </View>
  );
}

const NO_SIGNALS: SlotSignals = { hidden: false, popKey: 0, flashKey: 0 };

/**
 * Cancha apaisada con las cuatro plazas (A1, A2 a la izquierda; B1, B2 a la derecha).
 * Solo la próxima plaza libre lleva contorno coral y «Elegí abajo». Las vacías informan
 * (no son botones); tocar una ocupada la libera con una escala corta.
 */
export function TeamAssignment({
  slots,
  signals,
  onRemove,
}: {
  slots: SlotVM[];
  signals?: Partial<Record<number, SlotSignals>>;
  onRemove: (i: number) => void;
}) {
  return (
    <PadelCourt>
      <View
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <TeamLetter team="A" />
        <TeamLetter team="B" />
        <View
          style={{
            position: 'absolute',
            top: pct(84, COURT.height),
            left: pct(158, COURT.width),
            width: pct(34, COURT.width),
            height: 26,
            borderRadius: 13,
            backgroundColor: palette.navy,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Txt d w={800} s={12} c={palette.cream}>
            VS
          </Txt>
        </View>
      </View>
      {slots.map((s) => (
        <Slot key={s.index} s={s} signals={signals?.[s.index] ?? NO_SIGNALS} onRemove={onRemove} />
      ))}
    </PadelCourt>
  );
}
