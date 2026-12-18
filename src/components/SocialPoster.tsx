import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import type { AvatarVM } from '@/features/shared/ctx';
import { colors, displayLineHeight, palette, radius } from '@/theme';

import { PlayerAvatar } from './PlayerAvatar';
import { DotGrid, Icon, PressScale, RollingNumber, Txt, Wordmark } from './ui';

export type PosterVariant = 'card' | 'share';

export interface ResultPosterVM {
  groupName: string;
  dateLabel: string;
  winners: AvatarVM[];
  losers: AvatarVM[];
  winnerNames: string;
  loserNames: string;
  scoreRows: string[][];
  scoreSize: number;
  scoreAria: string;
}

function Avatars({
  list,
  size,
  ring,
  overlap,
}: {
  list: AvatarVM[];
  size: number;
  ring: string;
  overlap: number;
}) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ flexDirection: 'row' }}
    >
      {list.map((a, i) => (
        <PlayerAvatar
          key={i}
          av={a}
          size={size}
          fontSize={Math.round(size * 0.3)}
          display={size >= 48}
          ring={ring}
          ringWidth={3}
          style={{ marginLeft: i ? -overlap : 0 }}
        />
      ))}
    </View>
  );
}

/**
 * Póster vertical del resultado: marca, grupo y fecha; ganadores con avatar doble, «Ganaron»,
 * marcador Sora centrado desde el lado ganador y rivales debajo. En `card` es la tarjeta de
 * la pantalla; en `share`, el contenido a sangre de la imagen (sin bordes ni controles).
 */
export function SocialPoster({
  vm,
  variant = 'card',
  crown,
  corner,
  style,
  scoreStyle,
}: {
  vm: ResultPosterVM;
  variant?: PosterVariant;
  /** Dibujo sobre los ganadores (corona del #1). */
  crown?: ReactNode;
  /** Dibujo en la esquina (pelotas de racha o pelota suelta). */
  corner?: ReactNode;
  style?: StyleProp<AnimatedStyle<ViewStyle>>;
  scoreStyle?: StyleProp<AnimatedStyle<ViewStyle>>;
}) {
  const card = variant === 'card';
  const ink = palette.navy;
  const soft = colors.text.onLightSecondary;
  return (
    <Animated.View
      style={[
        card
          ? {
              backgroundColor: palette.cream,
              borderRadius: radius.hero,
              paddingTop: 20,
              paddingHorizontal: 20,
              paddingBottom: 24,
            }
          : { flex: 1, justifyContent: 'space-between' },
        { gap: card ? 16 : 10 },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Wordmark size={20} color={ink} dot={palette.coral} />
        <View style={{ flexShrink: 1, alignItems: 'flex-end' }}>
          <Txt w={700} s={13} align="right" numberOfLines={2}>
            {vm.groupName}
          </Txt>
          <Txt s={13} c={soft}>
            {vm.dateLabel}
          </Txt>
        </View>
      </View>
      {corner ? (
        <View pointerEvents="none" style={{ position: 'absolute', right: card ? 14 : 0, top: 58 }}>
          {corner}
        </View>
      ) : null}
      <View style={{ alignItems: 'center', gap: 6 }}>
        {crown ? <View style={{ height: 40, justifyContent: 'flex-end' }}>{crown}</View> : null}
        <Avatars list={vm.winners} size={card ? 58 : 48} ring={palette.cream} overlap={14} />
        <Txt w={600} s={14} c={soft} style={{ marginTop: 4 }}>
          Ganaron
        </Txt>
        <Txt
          accessibilityRole="header"
          d
          w={800}
          s={card ? 26 : 22}
          lh={1.15}
          tr={-0.03}
          align="center"
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {vm.winnerNames}
        </Txt>
      </View>
      <Animated.View
        accessible
        accessibilityRole="text"
        accessibilityLabel={vm.scoreAria}
        style={[{ alignItems: 'center', gap: 2 }, scoreStyle]}
      >
        {vm.scoreRows.map((row, k) => (
          <Txt
            key={k}
            d
            w={800}
            s={card ? vm.scoreSize : Math.round(vm.scoreSize * 0.82)}
            lh={displayLineHeight.number}
            tr={-0.04}
            num
            align="center"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={{ maxWidth: '100%' }}
          >
            {row.join('  ')}
          </Txt>
        ))}
      </Animated.View>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: palette.creamLine }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' }}>
          <Avatars list={vm.losers} size={28} ring={palette.cream} overlap={8} />
          <Txt w={600} s={15} c={soft} numberOfLines={2} style={{ flexShrink: 1 }}>
            {'a ' + vm.loserNames}
          </Txt>
        </View>
      </View>
    </Animated.View>
  );
}

export interface DuelPosterVM {
  meName: string;
  meAv: AvatarVM;
  rvName: string;
  rv: AvatarVM;
  total: number;
  aW: number;
  bW: number;
  title: string;
  sub: string;
  emptyText: string;
}

/** Tamaño del marcador grande del duelo: hasta 132 pt para «8-2», menos si suma cifras. */
function duelScoreSize(aW: number, bW: number, share: boolean): number {
  const chars = String(aW).length + String(bW).length + 1;
  const base = chars <= 3 ? 132 : chars === 4 ? 104 : 84;
  return share ? Math.round(base * 0.72) : base;
}

function Side({ av, name, children }: { av: AvatarVM; name: string; children?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
      <PlayerAvatar
        av={av}
        size={42}
        fontSize={14}
        ring={palette.navy}
        background={palette.coral}
      />
      <Txt d w={700} s={19} tr={-0.035} numberOfLines={1} style={{ flexShrink: 1 }}>
        {name}
      </Txt>
      {children}
    </View>
  );
}

/**
 * Póster coral del cara a cara: marca, seis puntos, las dos caras (yo siempre a la izquierda,
 * aun si el rival lidera), el marcador grande, el titular del motor y «La cancha tiene
 * memoria.». Sin cruces no hay marcador. En pantalla, el nombre del rival abre la selección.
 */
export function DuelPoster({
  vm,
  variant = 'card',
  animated = false,
  rivalLabel,
  onPickRival,
}: {
  vm: DuelPosterVM;
  variant?: PosterVariant;
  /** Marcador que cuenta desde cero (una vez por montaje). */
  animated?: boolean;
  rivalLabel?: string;
  onPickRival?: () => void;
}) {
  const card = variant === 'card';
  const share = !card;
  const size = duelScoreSize(vm.aW, vm.bW, share);
  const scoreAria = vm.meName + ' ' + vm.aW + ', ' + vm.rvName + ' ' + vm.bW;
  const rival = <Side av={vm.rv} name={vm.rvName} />;
  return (
    <View
      style={[
        card
          ? {
              backgroundColor: palette.coral,
              borderRadius: 27,
              paddingTop: 19,
              paddingHorizontal: 20,
              paddingBottom: 22,
            }
          : { flex: 1, justifyContent: 'space-between' },
        { alignItems: 'center', gap: 6 },
      ]}
    >
      <View
        style={{
          alignSelf: 'stretch',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Wordmark size={21} color={palette.navy} dot={palette.navy} />
        <DotGrid size={41} color={palette.navy} />
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          marginTop: 12,
          maxWidth: '100%',
        }}
      >
        <Side av={vm.meAv} name={vm.meName} />
        <Txt w={700} s={14}>
          vs.
        </Txt>
        {onPickRival ? (
          <PressScale
            kind="button"
            haptic="L"
            accessibilityRole="button"
            accessibilityLabel={rivalLabel ?? vm.rvName}
            onPress={onPickRival}
            style={{
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              flexShrink: 1,
            }}
          >
            {rival}
            <Icon name="down" size={16} color={palette.navy} stroke={2.25} />
          </PressScale>
        ) : (
          rival
        )}
      </View>
      {vm.total > 0 ? (
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={scoreAria}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
        >
          {animated ? (
            <RollingNumber value={vm.aW} s={size} lh={1.06} tr={-0.09} c={palette.navy} />
          ) : (
            <Txt d w={800} s={size} lh={1.06} tr={-0.09} num>
              {String(vm.aW)}
            </Txt>
          )}
          <Txt d w={800} s={size} lh={1.06} style={{ paddingHorizontal: size * 0.07 }}>
            -
          </Txt>
          {animated ? (
            <RollingNumber value={vm.bW} s={size} lh={1.06} tr={-0.09} c={palette.navy} />
          ) : (
            <Txt d w={800} s={size} lh={1.06} tr={-0.09} num>
              {String(vm.bW)}
            </Txt>
          )}
        </View>
      ) : null}
      <Txt
        accessibilityRole="header"
        d
        w={800}
        s={vm.total > 0 ? 34 : 30}
        lh={1.1}
        tr={-0.06}
        align="center"
        style={{ marginTop: vm.total > 0 ? 0 : 18 }}
      >
        {vm.title}
      </Txt>
      {vm.total === 0 ? (
        <Txt s={15} lh={1.4} align="center" style={{ marginTop: 4 }}>
          {vm.emptyText}
        </Txt>
      ) : vm.sub ? (
        <Txt w={600} s={15} lh={1.35} align="center">
          {vm.sub}
        </Txt>
      ) : null}
      <Txt w={700} s={11} tr={0.14} upper align="center" style={{ marginTop: 14 }}>
        La cancha tiene memoria.
      </Txt>
    </View>
  );
}
