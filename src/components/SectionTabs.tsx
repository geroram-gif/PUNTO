import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { layout, palette, protoColors, radius } from '@/theme';
import { springs } from '@/theme/motion';

import { layoutOf, SlidingPill, TICK, Txt, type PillLayout } from './ui';

const PAD = 4;
const ITEM_HEIGHT = layout.minTouch;

/**
 * Pestañas internas (segmentado). Una pastilla crema se desliza entre las medidas de cada
 * pestaña; la etiqueta nueva queda activa desde el toque y suena un TICK al cambiar.
 */
export function SectionTabs<K extends string>({
  tabs,
  value,
  onChange,
  accessibilityLabel,
}: {
  tabs: readonly (readonly [K, string])[];
  value: K;
  onChange: (k: K) => void;
  accessibilityLabel: string;
}) {
  const [layouts, setLayouts] = useState<Partial<Record<K, PillLayout>>>({});
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        gap: 4,
        backgroundColor: palette.navy2,
        borderRadius: radius.chip,
        padding: PAD,
      }}
    >
      <SlidingPill
        target={layouts[value] ?? null}
        color={palette.cream}
        height={ITEM_HEIGHT}
        top={PAD}
        spring={springs.selector}
      />
      {tabs.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            onLayout={(e) => {
              const next = layoutOf(e);
              setLayouts((prev) => ({ ...prev, [k]: next }));
            }}
            onPress={() => {
              if (on) return;
              TICK();
              onChange(k);
            }}
            style={{
              flex: 1,
              height: ITEM_HEIGHT,
              borderRadius: radius.chip,
              backgroundColor: on && !layouts[k] ? palette.cream : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt w={on ? 700 : 500} s={14} c={on ? palette.navy : protoColors.sand}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
