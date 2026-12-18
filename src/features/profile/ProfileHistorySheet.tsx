import { View } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { MatchHistoryRow } from '@/components/MatchHistoryRow';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { Icon, PressScale, Txt } from '@/components/ui';
import { colors, palette, radius } from '@/theme';

import type { HistoryRowVM, RivalRowVM } from './vm';

const listCard = {
  backgroundColor: palette.white,
  borderWidth: 1,
  borderColor: palette.creamLine,
  borderRadius: radius.card,
  paddingVertical: 2,
  paddingHorizontal: 16,
} as const;

/**
 * Hoja privada del perfil. «Historial»: todos los partidos propios, de los más recientes a
 * los más viejos, sin tope. «Rivales»: agrupados por rival y grupo; cada fila dice su ámbito
 * y abre el duelo de ese grupo (nunca un total entre grupos).
 */
export function ProfileHistorySheet({
  mode,
  history,
  rivals,
  onOpenMatch,
  onOpenRival,
  onClose,
}: {
  mode: 'history' | 'rivals' | null;
  history: HistoryRowVM[];
  rivals: RivalRowVM[];
  onOpenMatch: (matchId: string) => void;
  onOpenRival: (rivalId: string, groupId: string) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheet
      visible={mode !== null}
      title={mode === 'rivals' ? 'Rivales' : 'Historial'}
      onClose={onClose}
    >
      {mode === 'history' ? (
        <View style={listCard}>
          {history.map((m) => (
            <MatchHistoryRow key={m.matchId} {...m} onPress={() => onOpenMatch(m.matchId)} />
          ))}
        </View>
      ) : null}
      {mode === 'rivals' ? (
        rivals.length ? (
          <View style={listCard}>
            {rivals.map((r) => (
              <PressScale
                key={r.key}
                kind="card"
                accessibilityRole="button"
                accessibilityLabel={r.aria}
                accessibilityHint="Abre el cara a cara de ese grupo"
                onPress={() => onOpenRival(r.id, r.groupId)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 56,
                  borderBottomWidth: 1,
                  borderBottomColor: palette.creamLine,
                }}
              >
                <PlayerAvatar av={r.av} size={34} background={palette.white} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt w={600} s={15}>
                    {r.name}
                  </Txt>
                  <Txt s={12} c={colors.text.onLightSecondary}>
                    {r.meta}
                  </Txt>
                </View>
                <Txt d w={800} s={18} num>
                  {r.score}
                </Txt>
                <Icon name="chevron" size={16} color={palette.navy} />
              </PressScale>
            ))}
          </View>
        ) : (
          <Txt s={14} c={colors.text.onLightSecondary}>
            Todavía no te cruzaste con nadie en lados opuestos.
          </Txt>
        )
      ) : null}
    </BottomSheet>
  );
}
