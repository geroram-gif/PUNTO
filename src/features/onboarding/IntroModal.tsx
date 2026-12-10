import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, Label, Txt, Wordmark, type IconName } from '@/components/ui';
import { colors, palette, radius } from '@/theme';

interface IntroSlide {
  step: string;
  icon: IconName;
  accent: string;
  accentFg: string;
  title: string;
  text: string;
}

const SLIDES: readonly IntroSlide[] = [
  {
    step: 'Paso 1 de 3',
    icon: 'invite',
    accent: palette.lime,
    accentFg: palette.navy,
    title: 'Armá tu grupo.',
    text: 'Creá el grupo de tu partida o sumate con un link. Si un amigo no tiene la app, lo cargás como invitado.',
  },
  {
    step: 'Paso 2 de 3',
    icon: 'plus',
    accent: palette.coral,
    accentFg: palette.navy,
    title: 'Cargá cada partido en segundos.',
    text: 'Tocá el botón coral Partido de abajo, elegí las parejas y anotá los sets. Nada más.',
  },
  {
    step: 'Paso 3 de 3',
    icon: 'check',
    accent: palette.lilac,
    accentFg: palette.navy,
    title: 'Tu historia se arma sola.',
    text: 'Ranking del grupo, mejores duplas, racha y tu cara a cara con cada rival, siempre al día.',
  },
];

/** Mini introducción de 3 pasos: se muestra una vez al entrar y se puede volver a ver desde Ajustes. */
export function IntroModal({ visible, onDone }: { visible: boolean; onDone: () => void }) {
  if (!visible) return null;
  return <IntroModalContent onDone={onDone} />;
}

function IntroModalContent({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const insets = useSafeAreaInsets();

  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <Modal
      visible
      transparent={false}
      animationType="fade"
      onRequestClose={onDone}
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: palette.navy,
          paddingTop: Math.max(insets.top, 20) + 12,
          paddingBottom: Math.max(insets.bottom, 20) + 12,
          paddingHorizontal: 24,
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 44,
          }}
        >
          <Wordmark size={22} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Saltar introducción"
            onPress={onDone}
            style={{
              minWidth: 44,
              minHeight: 44,
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
          >
            <Txt w={600} s={15} c={colors.text.onDarkSecondary}>
              Saltar
            </Txt>
          </Pressable>
        </View>

        <View style={{ gap: 22 }}>
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 22,
              backgroundColor: slide.accent,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          >
            <Icon name={slide.icon} size={30} color={slide.accentFg} stroke={2.25} />
          </View>

          <View style={{ gap: 10 }}>
            <Label c={colors.text.onDarkSecondary}>{slide.step}</Label>
            <Txt accessibilityRole="header" d w={800} s={32} lh={1.12} tr={-0.02} c={palette.cream}>
              {slide.title}
            </Txt>
            <Txt s={16} lh={1.5} c={colors.text.onDarkSecondary}>
              {slide.text}
            </Txt>
          </View>

          <View
            accessible
            accessibilityLabel={`Paso ${index + 1} de ${SLIDES.length}`}
            style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}
          >
            {SLIDES.map((s, i) => (
              <View
                key={s.step}
                style={{
                  height: 6,
                  width: i === index ? 28 : 8,
                  borderRadius: radius.chip,
                  backgroundColor: i === index ? palette.coral : palette.navyLine,
                }}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Button
            label={isLast ? 'Empezar' : 'Siguiente'}
            height={56}
            size={17}
            onPress={() => (isLast ? onDone() : setIndex((n) => n + 1))}
          />
          {index > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Paso anterior"
              onPress={() => setIndex((n) => Math.max(0, n - 1))}
              style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
            >
              <Txt w={600} s={15} c={colors.text.onDarkSecondary}>
                Anterior
              </Txt>
            </Pressable>
          ) : (
            <View style={{ height: 44 }} />
          )}
        </View>
      </View>
    </Modal>
  );
}
