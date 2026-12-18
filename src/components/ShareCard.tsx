import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, Share, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { displayLineHeight, palette, radius, space } from '@/theme';

import { BottomSheet } from './BottomSheet';
import { Button, TICK, Txt, Wordmark } from './ui';

export interface ShareCardVM {
  bg: string;
  fg: string;
  dot: string;
  accent: string;
  accent2: string;
  kicker: string;
  big: string[];
  size: number;
  line: string;
  foot: string;
  /** Texto alternativo: se comparte si la imagen no se puede generar. */
  text: string;
}

export type ShareFormat = 'post' | 'story';

/** Exportación común: PNG 1080×1350 (4:5) o «Historia» 1080×1920 (9:16). */
export const SHARE_SIZE: Readonly<Record<ShareFormat, { width: number; height: number }>> = {
  post: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
};

/** Márgenes de la pieza en px de la exportación: 84 a los lados y 250 arriba y abajo en Historia. */
const SAFE = { side: 84, storyEdge: 250 } as const;
/** Ancho de la vista previa en la hoja (la Historia es más angosta para entrar sin scroll). */
const PREVIEW = { post: 310, story: 236 } as const;

function DefaultCard({ card }: { card: ShareCardVM }) {
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Wordmark size={18} color={card.fg} dot={card.dot} />
      <Txt w={700} s={12} tr={0.08} upper c={card.accent}>
        {card.kicker}
      </Txt>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        {card.big.map((b, i) => (
          <Txt
            key={i}
            d
            w={800}
            s={card.size}
            lh={displayLineHeight.number}
            tr={-0.04}
            c={card.fg}
            num
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={{ flexShrink: 1, minWidth: 0 }}
          >
            {b}
          </Txt>
        ))}
      </View>
      <Txt d w={700} s={22} c={card.fg}>
        {card.line}
      </Txt>
      <Txt w={700} s={11} tr={0.08} upper c={card.accent2}>
        {card.foot}
      </Txt>
    </View>
  );
}

function FormatOption({
  label,
  aria,
  selected,
  onPress,
}: {
  label: string;
  aria: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={aria}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={{
        flex: 1,
        height: 44,
        borderRadius: radius.chip,
        backgroundColor: selected ? palette.navy : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt w={700} s={14} c={selected ? palette.cream : palette.navy}>
        {label}
      </Txt>
    </Pressable>
  );
}

/**
 * Vista previa y exportación de un compartible (resultado o cara a cara). Cada formato se
 * dibuja en su propia proporción, con el fondo a sangre y sus márgenes de resguardo. Se
 * exporta solo al tocar «Compartir…»; si la captura falla, se comparte el texto. Cancelar el
 * menú de iOS no muestra éxito.
 */
export function ShareCardSheet({
  visible,
  title,
  card,
  onClose,
  renderCard,
}: {
  visible: boolean;
  title: string;
  card: ShareCardVM;
  onClose: () => void;
  /** Contenido propio de la pieza (póster); sin él se usa la tarjeta simple. */
  renderCard?: (format: ShareFormat) => ReactNode;
}) {
  const { width: screenW } = useWindowDimensions();
  const [format, setFormat] = useState<ShareFormat>('post');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const close = () => {
    setMsg('');
    onClose();
  };
  const pick = (f: ShareFormat) => {
    if (f === format) return;
    TICK();
    setFormat(f);
    setMsg('');
  };

  const share = async () => {
    setBusy(true);
    setMsg('');
    try {
      let uri: string | null = null;
      try {
        if (cardRef.current) {
          uri = await captureRef(cardRef, {
            format: 'png',
            quality: 1,
            result: 'tmpfile',
            ...SHARE_SIZE[format],
          });
        }
      } catch {
        uri = null; // sin imagen: se comparte el texto
      }
      const r = await Share.share(uri ? { url: uri } : { message: card.text });
      setMsg(r.action === Share.sharedAction ? 'Listo, compartido.' : '');
    } catch {
      setMsg('No se pudo abrir el menú de compartir.');
    } finally {
      setBusy(false);
    }
  };

  const size = SHARE_SIZE[format];
  const w = Math.min(PREVIEW[format], screenW - 40);
  const h = (w * size.height) / size.width;
  const px = w / size.width;
  const padH = SAFE.side * px;
  const padV = format === 'story' ? SAFE.storyEdge * px : SAFE.side * px;

  return (
    <BottomSheet visible={visible} title={title} onClose={close}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Formato de la imagen"
        style={{
          flexDirection: 'row',
          gap: 4,
          padding: 4,
          borderRadius: radius.chip,
          backgroundColor: palette.cream2,
        }}
      >
        <FormatOption
          label="4:5"
          aria="Formato 4:5, publicación"
          selected={format === 'post'}
          onPress={() => pick('post')}
        />
        <FormatOption
          label="Historia"
          aria="Formato Historia, 9:16"
          selected={format === 'story'}
          onPress={() => pick('story')}
        />
      </View>
      <View style={{ alignItems: 'center' }}>
        <View style={{ borderRadius: 24, overflow: 'hidden' }}>
          <View
            ref={cardRef}
            collapsable={false}
            accessible
            accessibilityLabel={card.text}
            style={{
              width: w,
              height: h,
              backgroundColor: card.bg,
              paddingHorizontal: padH,
              paddingVertical: padV,
              justifyContent: 'center',
            }}
          >
            {renderCard ? renderCard(format) : <DefaultCard card={card} />}
          </View>
        </View>
      </View>
      <Button
        label="Compartir…"
        tone="dark"
        loading={busy}
        disabled={busy}
        onPress={() => void share()}
      />
      {msg ? (
        <Txt accessibilityLiveRegion="polite" s={14} lh={1.4} align="center">
          {msg}
        </Txt>
      ) : null}
    </BottomSheet>
  );
}

/** Variantes: resultado (navy) y cara a cara (coral). */
export const shareCardTheme = {
  result: {
    bg: palette.navy,
    fg: palette.cream,
    dot: palette.coral,
    accent: palette.lime,
    accent2: palette.coral,
    foot: 'La cancha tiene memoria.',
  },
  h2h: {
    bg: palette.coral,
    fg: palette.navy,
    dot: palette.navy,
    accent: palette.navy,
    accent2: palette.navy,
    foot: 'La cancha tiene memoria.',
  },
} as const;
