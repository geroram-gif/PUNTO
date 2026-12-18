import { View } from 'react-native';

import type { AvatarVM } from '@/features/shared/ctx';
import { palette } from '@/theme';

import { PlayerAvatar } from './PlayerAvatar';
import { Txt } from './ui';

/** Hasta 5 avatares superpuestos y «+n», con borde del color de la superficie. */
export function MemberStack({
  stack,
  more,
  aria,
  ring = palette.navy,
  size = 30,
}: {
  stack: AvatarVM[];
  more: string | null;
  /** Lectura completa; sin ella el grupo de avatares no se expone (lo narra el padre). */
  aria?: string;
  /** Color de la superficie (borde que separa los avatares). */
  ring?: string;
  size?: number;
}) {
  const onDark = ring === palette.navy || ring === palette.navy2;
  return (
    <View
      accessible={!!aria}
      accessibilityRole={aria ? 'image' : undefined}
      accessibilityLabel={aria}
      importantForAccessibility={aria ? 'yes' : 'no-hide-descendants'}
      style={{ flexDirection: 'row', alignItems: 'center' }}
    >
      {stack.map((a, i) => (
        <PlayerAvatar
          key={i}
          av={a}
          size={size}
          fontSize={Math.round(size / 3)}
          ring={ring}
          style={{ marginRight: -Math.round(size / 3) }}
        />
      ))}
      {more ? (
        <View style={{ borderRadius: size / 2 + 2, borderWidth: 2, borderColor: ring }}>
          <View
            style={{
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: onDark ? palette.navyLine : palette.cream2,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Txt w={700} s={Math.round(size / 2.7)} c={onDark ? palette.cream : palette.navy}>
              {more}
            </Txt>
          </View>
        </View>
      ) : null}
    </View>
  );
}
