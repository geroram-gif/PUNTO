import { Pressable, View } from 'react-native';

import { colors, layout, palette, radius, space } from '@/theme';

import { Icon, Label, Txt } from './ui';

/**
 * Resumen de rivalidad para Inicio y Grupo.
 */
export function HeadToHeadSummary({
  variant,
  kicker,
  title,
  text,
  score,
  onPress,
}: {
  variant: 'home' | 'group';
  kicker?: string;
  title: string;
  text: string;
  score: string;
  onPress: () => void;
}) {
  const home = variant === 'home';
  const fg = home ? colors.text.onDark : colors.text.onLight;
  const sub = home ? colors.text.onDarkSecondary : colors.text.onLightSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[kicker, title, text, score, 'Ver cara a cara']
        .filter(Boolean)
        .map((x) => (/[.!?]$/.test(x!) ? x : x + '.'))
        .join(' ')}
      onPress={onPress}
      style={{
        backgroundColor: home ? palette.navy2 : palette.lilac,
        borderRadius: radius.card,
        minHeight: layout.minTouch,
        paddingVertical: home ? space[2] : space[3],
        paddingLeft: home ? space[3] : space[4],
        paddingRight: space[2],
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[2],
      }}
    >
      <View style={{ flex: 1, minWidth: 0, gap: home ? 4 : 2 }}>
        {kicker ? (
          <Label c={sub} ell>
            {kicker}
          </Label>
        ) : null}
        {home ? null : (
          <Txt d w={700} s={18}>
            {title}
          </Txt>
        )}
        <Txt w={home ? 600 : 400} s={14} c={fg} ell={!home}>
          {text}
        </Txt>
      </View>
      <Txt
        d
        w={800}
        s={home ? 24 : 28}
        c={fg}
        num
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={{ maxWidth: '35%' }}
      >
        {score}
      </Txt>
      <Icon name="chevron" size={20} color={fg} />
    </Pressable>
  );
}
