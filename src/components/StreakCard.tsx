import { View } from 'react-native';

import type { StreakVM } from '@/features/shared/ctx';
import { colors, displayLineHeight, displayNumberSize, space } from '@/theme';

import { Txt } from './ui';

/** Racha actual y mejor racha en Perfil. */
export function StreakCard({ s }: { s: StreakVM }) {
  return (
    <View
      accessible
      accessibilityLabel={`Racha: ${s.label}. ${s.bestLabel}.`}
      style={{ flex: 1, minWidth: 0, gap: space[0] }}
    >
      <Txt w={600} s={13} c={colors.text.onLightSecondary}>
        Racha
      </Txt>
      <Txt
        d
        w={800}
        s={displayNumberSize.compactMetric}
        lh={displayLineHeight.number}
        num
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
      >
        {s.label}
      </Txt>
      <Txt s={13} c={colors.text.onLightSecondary} num>
        {s.bestLabel}
      </Txt>
    </View>
  );
}
