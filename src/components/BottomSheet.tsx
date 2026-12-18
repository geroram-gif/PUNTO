import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { palette, protoColors, radius } from '@/theme';
import { springs, T, timings } from '@/theme/motion';

import { Icon, Txt, useReduceMotion } from './ui';

export interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Mientras se guarda no se cierra (ni con el fondo ni con la cruz). */
  locked?: boolean;
  /** Se llama cuando la hoja terminó de irse (para abrir otra hoja o navegar sin solaparlas). */
  onDismissed?: () => void;
  children: ReactNode;
}

/**
 * Hoja modal crema que sube desde su altura medida hasta 0 con un resorte S(27, 315, .92);
 * el fondo navy llega al 60% en T(210) y el cierre baja en T(225). El `Modal` no tiene
 * transición nativa (`animationType="none"`): hay una sola animación. Con «reducir
 * movimiento» aparece y se va quieta. Tocar el fondo cierra, salvo con `locked`.
 */
export function BottomSheet({
  visible,
  title,
  onClose,
  locked = false,
  onDismissed,
  children,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const [mounted, setMounted] = useState(visible);
  const offscreen = Dimensions.get('window').height;
  const y = useSharedValue(reduce ? 0 : offscreen);
  const fade = useSharedValue(reduce ? 1 : 0);
  const sheetHeight = useRef(0);
  const pendingOpen = useRef(visible);
  const dismissed = useRef(onDismissed);
  useEffect(() => {
    dismissed.current = onDismissed;
  });
  const wasOpen = useRef(visible);
  // Montar al abrir y, con «reducir movimiento», desmontar al cerrar: ajuste de estado durante
  // el render (sin efecto). Con movimiento, el desmontaje espera al final de la bajada.
  if (visible && !mounted) setMounted(true);
  if (!visible && mounted && reduce) setMounted(false);

  const finish = () => {
    setMounted(false);
    dismissed.current?.();
  };

  useEffect(() => {
    if (visible) {
      wasOpen.current = true;
      if (reduce) {
        cancelAnimation(y);
        cancelAnimation(fade);
        y.set(0);
        fade.set(1);
        return;
      }
      fade.set(withTiming(1, T(timings.sheetBackdrop)));
      // Si ya se conoce la altura (reabrir durante el cierre), sube desde donde está.
      if (sheetHeight.current > 0 && !pendingOpen.current) y.set(withSpring(0, springs.sheet));
      else pendingOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    pendingOpen.current = false;
    if (reduce) {
      dismissed.current?.();
      return;
    }
    fade.set(withTiming(0, T(timings.sheetClose)));
    y.set(
      withTiming(sheetHeight.current || offscreen, T(timings.sheetClose), (done) => {
        if (done) scheduleOnRN(finish);
      }),
    );
    // `finish` y los valores compartidos son estables a efectos de la animación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduce]);

  const onLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    sheetHeight.current = h;
    if (!pendingOpen.current || reduce) return;
    pendingOpen.current = false;
    y.set(h);
    y.set(withSpring(0, springs.sheet));
  };

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: fade.get() }));

  const close = () => {
    if (!locked) onClose();
  };

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            disabled={locked}
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={title}
          onLayout={onLayout}
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 34) }, sheetStyle]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Txt accessibilityRole="header" d w={700} s={22} style={{ flex: 1 }}>
              {title}
            </Txt>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              disabled={locked}
              onPress={close}
              style={styles.close}
            >
              <Icon name="close" size={22} color={palette.navy} />
            </Pressable>
          </View>
          <ScrollView
            bounces={false}
            contentContainerStyle={{ gap: 14 }}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: protoColors.backdrop },
  sheet: {
    maxHeight: '88%',
    backgroundColor: palette.cream,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 10,
    paddingHorizontal: 20,
    gap: 14,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: radius.chip,
    backgroundColor: protoColors.creamEdge,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  close: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
