import { View } from 'react-native';

import type { AvatarVM } from '@/features/shared/ctx';
import { palette } from '@/theme';

import { Txt } from './ui';

/**
 * Avatar de jugador: iniciales sobre su color. Los invitados van sin fondo y con borde
 * punteado. `ring` dibuja el aro que separa avatares superpuestos (box-shadow del prototipo).
 * Si el color del avatar coincide con el fondo (`background`) o con el aro, el aro exterior
 * pasa a un color de contraste para que la identidad no se pierda (coral sobre coral).
 */
export function PlayerAvatar({
  av,
  size = 36,
  fontSize = 12,
  display = false,
  ring,
  ringWidth = 2,
  background,
  style,
}: {
  av: AvatarVM;
  size?: number;
  fontSize?: number;
  /** Iniciales en Sora 800 (avatares grandes). */
  display?: boolean;
  ring?: string;
  ringWidth?: number;
  /** Color de la superficie sobre la que se dibuja. */
  background?: string;
  style?: object;
}) {
  const surface = ring ?? background;
  const clash = !av.dashed && !!surface && av.bg.toLowerCase() === surface.toLowerCase();
  const contrast = av.bg === palette.navy ? palette.cream : palette.navy;
  const outer = clash ? contrast : ring;
  const inner = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: av.bg,
        borderWidth: av.dashed ? 1.5 : 0,
        borderStyle: av.dashed ? 'dashed' : 'solid',
        borderColor: av.dashed ?? 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt d={display} w={display ? 800 : 700} s={fontSize} c={av.fg}>
        {av.ini}
      </Txt>
    </View>
  );
  if (!outer) return <View style={style}>{inner}</View>;
  return (
    <View
      style={[
        {
          borderRadius: (size + ringWidth * 2) / 2,
          borderWidth: ringWidth,
          borderColor: outer,
          backgroundColor: outer,
        },
        style,
      ]}
    >
      {inner}
    </View>
  );
}
