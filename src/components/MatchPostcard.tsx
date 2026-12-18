import { View } from 'react-native';

import type { PostcardRowVM, PostcardVM } from '@/features/home/vm';
import { colors, displayLineHeight, palette, radius } from '@/theme';

import { PlayerAvatar } from './PlayerAvatar';
import { Label, PressScale, RacketArt, Txt, WinTag } from './ui';

const NOTCH = 10;
const SET_W = 26;

/**
 * Postal del último partido propio: entrada de club con corte discontinuo y dos muescas.
 * Mitad superior lime (ganaste) o lilac (perdiste) con grupo, día, titular y paleta; mitad
 * crema con las cuatro identidades y los sets. Un único toque y una sola lectura.
 */
export function MatchPostcard({
  p,
  backdrop = palette.navy,
  onPress,
}: {
  p: PostcardVM;
  /** Color de la pantalla detrás (las muescas lo dejan ver). */
  backdrop?: string;
  onPress: () => void;
}) {
  const topBg = p.tone === 'win' ? palette.lime : palette.lilac;
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={p.aria}
      onPress={onPress}
      style={{ borderRadius: radius.postcard, overflow: 'hidden' }}
    >
      <View
        style={{
          backgroundColor: topBg,
          paddingTop: 18,
          paddingHorizontal: 20,
          paddingBottom: 20,
          flexDirection: 'row',
          gap: 8,
        }}
      >
        <View style={{ flex: 1, minWidth: 0, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <View
              style={{
                backgroundColor: palette.navy,
                borderRadius: radius.chip,
                paddingVertical: 3,
                paddingHorizontal: 9,
              }}
            >
              <Txt w={700} s={12} c={palette.cream}>
                {p.outcome}
              </Txt>
            </View>
            <Label c={palette.navy} style={{ flexShrink: 1 }}>
              {p.kicker}
            </Label>
          </View>
          <Txt d w={800} s={34} lh={1.08} tr={-0.03} c={palette.navy} numberOfLines={3}>
            {p.title}
          </Txt>
        </View>
        <RacketArt size={96} style={{ marginRight: -12, marginTop: -4 }} />
      </View>
      <CutLine top={topBg} backdrop={backdrop} />
      <View
        style={{
          backgroundColor: palette.cream,
          paddingTop: 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          gap: 12,
        }}
      >
        <Row r={p.top} />
        <Row r={p.bot} />
        <Txt w={700} s={14} style={{ textDecorationLine: 'underline', alignSelf: 'flex-start' }}>
          Ver partido →
        </Txt>
      </View>
    </PressScale>
  );
}

function Row({ r }: { r: PostcardRowVM }) {
  const fg = r.won ? colors.text.onLight : colors.text.onLightSecondary;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flexDirection: 'row' }}>
        <PlayerAvatar av={r.avatars[0]} size={32} ring={palette.cream} />
        <PlayerAvatar
          av={r.avatars[1]}
          size={32}
          ring={palette.cream}
          style={{ marginLeft: -10 }}
        />
      </View>
      <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Txt w={r.won ? 700 : 500} s={15} c={fg} style={{ flexShrink: 1 }}>
          {r.names}
        </Txt>
        {r.won ? <WinTag /> : null}
      </View>
      {r.sets.map((v, i) => (
        <Txt
          key={i}
          d
          w={r.won ? 800 : 600}
          s={20}
          lh={displayLineHeight.number}
          c={fg}
          num
          align="center"
          style={{ width: SET_W }}
        >
          {v}
        </Txt>
      ))}
    </View>
  );
}

/** Corte de entrada: línea discontinua entre las dos mitades y una muesca a cada lado. */
function CutLine({ top, backdrop }: { top: string; backdrop: string }) {
  const notch = {
    position: 'absolute' as const,
    top: -NOTCH,
    width: NOTCH * 2,
    height: NOTCH * 2,
    borderRadius: NOTCH,
    backgroundColor: backdrop,
  };
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ height: 0, zIndex: 2, backgroundColor: top }}
    >
      <View
        style={{
          position: 'absolute',
          left: NOTCH + 8,
          right: NOTCH + 8,
          top: -1,
          borderTopWidth: 2,
          borderStyle: 'dashed',
          borderColor: palette.navy,
          opacity: 0.35,
        }}
      />
      <View style={[notch, { left: -NOTCH }]} />
      <View style={[notch, { right: -NOTCH }]} />
    </View>
  );
}
