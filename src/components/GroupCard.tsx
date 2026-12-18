import { View } from 'react-native';

import type { GroupCardVM } from '@/features/home/vm';
import { colors, palette, radius } from '@/theme';

import { MemberStack } from './MemberStack';
import { PressScale, Txt } from './ui';

/** Insignia cuadrada del grupo con sus iniciales. */
export function GroupBadge({
  ini,
  bg,
  size,
  fontSize,
  r,
}: {
  ini: string;
  bg: string;
  size: number;
  fontSize: number;
  r: number;
}) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt d w={800} s={fontSize} c={palette.navy}>
        {ini}
      </Txt>
    </View>
  );
}

/**
 * Acceso directo a un grupo en Inicio (bento crema). Nombre completo, avatares, integrantes
 * y última fecha en renglones separados: nada se trunca. `wide` cuando es el único grupo.
 */
export function GroupBentoCard({
  g,
  wide = false,
  onPress,
}: {
  g: GroupCardVM;
  wide?: boolean;
  onPress: () => void;
}) {
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={g.aria}
      onPress={onPress}
      style={{
        flex: 1,
        minWidth: 0,
        backgroundColor: palette.cream,
        borderRadius: radius.card,
        padding: 16,
        gap: 12,
      }}
    >
      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          gap: 12,
          alignItems: wide ? 'center' : 'flex-start',
        }}
      >
        <GroupBadge ini={g.ini} bg={g.bg} size={40} fontSize={15} r={radius.groupBadge} />
        <Txt d w={800} s={17} lh={1.2} tr={-0.01} style={{ flexShrink: 1 }}>
          {g.name}
        </Txt>
      </View>
      <MemberStack stack={g.stack} more={g.more} ring={palette.cream} size={26} />
      <View style={{ gap: 2 }}>
        <Txt s={13} c={colors.text.onLightSecondary} num>
          {g.membersLabel}
        </Txt>
        <Txt w={600} s={13} num>
          {g.lastDateLabel}
        </Txt>
      </View>
    </PressScale>
  );
}

/** Tarjeta de grupo compacta de Perfil (blanca con borde): nombre, cifras y puesto. */
export function GroupCard({
  ini,
  bg,
  name,
  meta,
  badge,
  aria,
  onPress,
}: {
  ini: string;
  bg: string;
  name: string;
  meta: string;
  badge: string;
  aria: string;
  onPress: () => void;
}) {
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={aria}
      onPress={onPress}
      style={{
        backgroundColor: palette.navy2,
        borderRadius: radius.card,
        paddingVertical: 14,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <GroupBadge ini={ini} bg={bg} size={44} fontSize={15} r={radius.groupBadge} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt w={700} s={15} c={palette.cream}>
          {name}
        </Txt>
        <Txt s={13} c={colors.text.onDarkSecondary} num>
          {meta}
        </Txt>
      </View>
      <Txt d w={800} s={20} c={palette.cream}>
        {badge}
      </Txt>
    </PressScale>
  );
}
