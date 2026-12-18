import { View } from 'react-native';

import type { GroupVM } from '@/features/group/vm';
import { colors, displayLineHeight, palette, radius } from '@/theme';

import { ProvisionalBar } from './ProvisionalBar';
import { Label, Txt } from './ui';

/** Tu lugar en el grupo (o tu progreso hacia el ranking si todavía sos provisorio). */
export function PlayerStatCard({ place }: { place: NonNullable<GroupVM['place']> }) {
  return (
    <View
      accessible
      accessibilityLabel={place.label + ': ' + place.big + '. ' + place.line1 + '. ' + place.line2}
      style={{
        backgroundColor: palette.navy,
        borderRadius: radius.card,
        paddingVertical: 16,
        paddingHorizontal: 20,
        gap: 14,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Txt
          d
          w={800}
          s={place.size}
          lh={displayLineHeight.number}
          tr={-0.04}
          c={palette.cream}
          num
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={{ maxWidth: '40%' }}
        >
          {place.big}
        </Txt>
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Label c={colors.text.onDarkSecondary}>{place.label}</Label>
          <Txt w={600} s={15} c={palette.cream} num>
            {place.line1}
          </Txt>
          <Txt s={13} c={colors.text.onDarkSecondary}>
            {place.line2}
          </Txt>
        </View>
      </View>
      {place.played !== undefined ? <ProvisionalBar played={place.played} tone="dark" /> : null}
    </View>
  );
}
