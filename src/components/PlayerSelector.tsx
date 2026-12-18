import type { ComponentRef, Ref } from 'react';
import { useWindowDimensions, View } from 'react-native';

import type { PickerItemVM } from '@/features/register/vm';
import { colors, layout, palette, protoColors } from '@/theme';

import { PlayerAvatar } from './PlayerAvatar';
import { Icon, PressScale, Txt } from './ui';

const GAP = 8;
/** Con letra grande, dos columnas: los nombres nunca se cortan. */
const LARGE_TEXT = 1.3;

function Cell({
  p,
  width,
  avatarRef,
  onPick,
}: {
  p: PickerItemVM;
  width: number;
  avatarRef: Ref<ComponentRef<typeof View>>;
  onPick: (id: string) => void;
}) {
  const bg = p.team === 'A' ? protoColors.limeTint : p.team === 'B' ? protoColors.lilacTint : null;
  return (
    <PressScale
      kind="card"
      haptic={false}
      accessibilityRole="button"
      accessibilityLabel={p.aria}
      accessibilityHint={p.hint || undefined}
      accessibilityState={{ selected: !!p.team }}
      onPress={() => onPick(p.id)}
      style={{
        width,
        minHeight: 92,
        borderRadius: 17,
        borderWidth: p.team ? 2 : 1.5,
        borderColor: p.team ? palette.navy : protoColors.navyHairline,
        backgroundColor: bg ?? palette.white,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 6,
      }}
    >
      <View ref={avatarRef} collapsable={false}>
        <PlayerAvatar av={p.av} size={39} fontSize={13} />
      </View>
      <Txt w={600} s={14} align="center" numberOfLines={2} lh={1.2}>
        {p.name}
      </Txt>
      {p.guest ? (
        <Txt w={600} s={11} c={colors.text.onLightTertiary}>
          Invitado
        </Txt>
      ) : null}
      {p.tag ? (
        <View
          style={{
            position: 'absolute',
            top: 5,
            right: 5,
            width: 21,
            height: 21,
            borderRadius: 11,
            borderWidth: 1,
            borderColor: palette.navy,
            backgroundColor: p.tag === 'A' ? palette.lime : palette.lilac,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Txt d w={800} s={11} c={palette.navy}>
            {p.tag}
          </Txt>
        </View>
      ) : null}
    </PressScale>
  );
}

/**
 * Grilla de 3 columnas (≈111 pt) con los integrantes del grupo: avatar, nombre de hasta dos
 * líneas y placa A o B al estar en la cancha. Los elegidos siguen legibles (borde navy, sin
 * opacidad). Debajo, «Sumar invitado» abre el formulario existente.
 */
export function PlayerSelector({
  picker,
  guestOpen,
  cellRef,
  onPick,
  onToggleGuest,
}: {
  picker: PickerItemVM[];
  guestOpen: boolean;
  cellRef?: (id: string) => Ref<ComponentRef<typeof View>>;
  onPick: (id: string) => void;
  onToggleGuest: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const cols = fontScale >= LARGE_TEXT ? 2 : 3;
  const cell = Math.floor((width - layout.screenGutter * 2 - GAP * (cols - 1)) / cols);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
        {picker.map((p) => (
          <Cell
            key={p.id}
            p={p}
            width={cell}
            avatarRef={cellRef ? cellRef(p.id) : null}
            onPick={onPick}
          />
        ))}
      </View>
      <PressScale
        kind="button"
        accessibilityRole="button"
        accessibilityLabel="Sumar invitado al grupo"
        accessibilityHint="Suma un jugador sin cuenta a este grupo"
        accessibilityState={{ expanded: guestOpen }}
        onPress={onToggleGuest}
        style={{
          height: 56,
          borderRadius: 17,
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: palette.slate,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
        }}
      >
        <Icon name="plus" size={18} color={palette.navy} />
        <Txt w={700} s={14}>
          Sumar invitado
        </Txt>
      </PressScale>
    </View>
  );
}
