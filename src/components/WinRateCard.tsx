import { Pressable, View } from 'react-native';

import type { HomeVM } from '@/features/home/vm';
import type { StreakVM } from '@/features/shared/ctx';
import { colors, displayLineHeight, displayNumberSize, palette, radius, space } from '@/theme';

import { Bar } from './Bar';
import { Txt } from './ui';

/** % de victorias global en Inicio. Toca para ir al perfil. */
export function WinRateCard({
  win,
  streak,
  onPress,
}: {
  win: NonNullable<HomeVM['win']>;
  streak: StreakVM;
  onPress: () => void;
}) {
  const sub = colors.text.onLightSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${win.aria} Racha: ${streak.label}. ${streak.bestLabel}. Ver perfil.`}
      onPress={onPress}
      style={{
        backgroundColor: palette.cream,
        borderRadius: radius.hero,
        padding: space[4],
        gap: space[1],
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: space[0],
        }}
      >
        <Txt w={600} s={14}>
          Tu % de victorias
        </Txt>
        <View
          style={{
            backgroundColor: palette.navy,
            borderRadius: radius.chip,
            paddingVertical: space[0],
            paddingHorizontal: space[1],
          }}
        >
          <Txt w={600} s={12} c={palette.cream}>
            {win.scopeLabel}
          </Txt>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <Txt
          d
          w={800}
          s={displayNumberSize.homeWinRate}
          lh={displayLineHeight.number}
          tr={-0.05}
          num
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={{ flex: 1, minWidth: 0 }}
        >
          {win.pct}%
        </Txt>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt d w={700} s={22} num>
            {win.pj}
          </Txt>
          <Txt s={13} c={sub}>
            partidos
          </Txt>
        </View>
      </View>
      <View style={{ gap: space[0] }}>
        <Bar ratio={win.barRatio} height={10} track={palette.creamLine} fill={palette.navy} />
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: space[0],
          }}
        >
          <Txt s={13} c={sub} num>
            <Txt w={700} s={13} num>
              {win.g}
            </Txt>{' '}
            ganados
          </Txt>
          <Txt s={13} c={sub} num>
            <Txt w={700} s={13} num>
              {win.p}
            </Txt>{' '}
            perdidos
          </Txt>
        </View>
      </View>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: space[0],
          borderTopWidth: 1,
          borderTopColor: palette.creamLine,
          paddingTop: space[1],
        }}
      >
        <Txt w={600} s={13} num>
          Racha: {streak.label}
        </Txt>
        <Txt s={13} c={sub} num>
          {streak.bestLabel}
        </Txt>
      </View>
    </Pressable>
  );
}
