import { View } from 'react-native';

import { rankingRowColors, type ProvisionalRowVM, type RankingRowVM } from '@/features/group/vm';
import { colors, displayLineHeight, palette, radius } from '@/theme';

import { Bar } from './Bar';
import { PlayerAvatar } from './PlayerAvatar';
import { ProvisionalBar } from './ProvisionalBar';
import { Crown, GuestTag, Icon, MeTag, PressScale, Txt } from './ui';

/** Fila del ranking (≥ 52 pt). La tuya va resaltada, subrayada y no abre cara a cara. */
export function RankingRow({ r, onPress }: { r: RankingRowVM; onPress: () => void }) {
  const k = rankingRowColors(r.me);
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={r.aria}
      accessibilityState={{ disabled: r.me }}
      disabled={r.me}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 14,
        backgroundColor: k.rowBg,
      }}
    >
      <Txt d w={800} s={16} c={k.fg} num style={{ width: 30 }} align="center">
        {r.pos}
      </Txt>
      <PlayerAvatar av={r.av} size={36} background={palette.cream} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            minWidth: 0,
            flexWrap: 'wrap',
          }}
        >
          <Txt
            w={700}
            s={15}
            c={k.fg}
            style={r.me ? { textDecorationLine: 'underline' } : undefined}
          >
            {r.name}
          </Txt>
          {r.me ? <MeTag onDark={false} /> : null}
          {r.guest ? <GuestTag /> : null}
        </View>
        <Txt s={13} c={k.sub} num>
          {r.pj} PJ · {r.g} G
        </Txt>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 5 }}>
        <Txt d w={800} s={20} lh={displayLineHeight.number} c={k.fg} num>
          {r.pct}%
        </Txt>
        <Bar ratio={r.pct / 100} width={48} height={4} track={k.track} fill={k.fill} />
      </View>
      <View style={{ width: 16, alignItems: 'flex-end', opacity: r.me ? 0 : 1 }}>
        <Icon name="chevron" size={16} color={k.fg} />
      </View>
    </PressScale>
  );
}

/**
 * Encabezado lilac del primer puesto, con corona coral solo si hay un único líder.
 * En empate: «Puesto compartido» y una fila =1 con idéntico peso para cada líder.
 */
export function LeaderCard({
  title,
  line,
  aria,
  leaders,
  onOpen,
}: {
  title: string;
  line: string;
  aria: string;
  leaders: RankingRowVM[];
  onOpen: (id: string) => void;
}) {
  const single = leaders.length === 1;
  return (
    <View
      style={{
        backgroundColor: palette.lilac,
        borderRadius: radius.postcard,
        padding: 18,
        gap: 12,
        overflow: 'hidden',
      }}
    >
      {single ? <Crown size={50} style={{ position: 'absolute', right: 18, top: 14 }} /> : null}
      <View accessible accessibilityRole="header" accessibilityLabel={aria} style={{ gap: 4 }}>
        <Txt w={700} s={12} tr={0.08} upper c={palette.navy}>
          {single ? 'Primer puesto' : title}
        </Txt>
        <Txt
          d
          w={800}
          s={24}
          lh={1.15}
          tr={-0.02}
          c={palette.navy}
          style={{ paddingRight: single ? 56 : 0 }}
        >
          {line}
        </Txt>
      </View>
      <View style={{ gap: 6 }}>
        {leaders.map((r) => (
          <PressScale
            key={r.id}
            kind="card"
            accessibilityRole="button"
            accessibilityLabel={r.aria}
            accessibilityState={{ disabled: r.me }}
            disabled={r.me}
            onPress={() => onOpen(r.id)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              minHeight: 52,
              backgroundColor: palette.cream,
              borderRadius: 16,
              paddingHorizontal: 12,
            }}
          >
            {!single ? (
              <Txt d w={800} s={16} num style={{ width: 28 }} align="center">
                {r.pos}
              </Txt>
            ) : null}
            <PlayerAvatar av={r.av} size={34} background={palette.cream} />
            <View
              style={{
                flex: 1,
                minWidth: 0,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <Txt w={700} s={15} style={r.me ? { textDecorationLine: 'underline' } : undefined}>
                {r.name}
              </Txt>
              {r.me ? <MeTag onDark={false} /> : null}
              {r.guest ? <GuestTag /> : null}
            </View>
            <Txt s={13} c={colors.text.onLightSecondary} num>
              {r.pj} PJ · {r.g} G
            </Txt>
            <Txt d w={800} s={18} num>
              {r.pct}%
            </Txt>
            <View style={{ width: 16, alignItems: 'flex-end', opacity: r.me ? 0 : 1 }}>
              <Icon name="chevron" size={16} color={palette.navy} />
            </View>
          </PressScale>
        ))}
      </View>
    </View>
  );
}

/** Tabla crema del ranking desde el segundo puesto. */
export function RankingTable({
  rows,
  onOpen,
}: {
  rows: RankingRowVM[];
  onOpen: (id: string) => void;
}) {
  if (!rows.length) return null;
  return (
    <View
      style={{
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.creamLine,
        borderRadius: radius.card,
        padding: 6,
        gap: 2,
      }}
    >
      {rows.map((r) => (
        <RankingRow key={r.id} r={r} onPress={() => onOpen(r.id)} />
      ))}
    </View>
  );
}

/** Fila de un jugador provisorio: cinco segmentos, «3 de 5 partidos» y ningún puesto. */
export function ProvisionalRankingRow({
  r,
  onPress,
}: {
  r: ProvisionalRowVM;
  onPress: () => void;
}) {
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={r.aria}
      accessibilityState={{ disabled: r.me }}
      disabled={r.me}
      onPress={onPress}
      style={{
        backgroundColor: colors.state.provisional,
        borderRadius: radius.card,
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 10,
        minHeight: 60,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <PlayerAvatar av={r.av} size={36} background={colors.state.provisional} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minWidth: 0,
              flexWrap: 'wrap',
            }}
          >
            <Txt w={700} s={15} style={r.me ? { textDecorationLine: 'underline' } : undefined}>
              {r.name}
            </Txt>
            {r.me ? <MeTag onDark={false} /> : null}
            {r.guest ? <GuestTag /> : null}
          </View>
          <Txt s={13} c={colors.text.onLightSecondary} num>
            {r.meta}
          </Txt>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Txt w={700} s={13} num>
            {r.progressLabel}
          </Txt>
          <Txt s={12} c={colors.text.onLightSecondary}>
            {r.left}
          </Txt>
        </View>
      </View>
      <ProvisionalBar played={r.played} tone="light" />
    </PressScale>
  );
}
