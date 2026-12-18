import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ShareCardSheet, shareCardTheme } from '@/components/ShareCard';
import { SocialPoster } from '@/components/SocialPoster';
import {
  Ball,
  BouncingBalls,
  Button,
  Crown,
  Icon,
  Txt,
  useReduceMotion,
  useTopInset,
} from '@/components/ui';
import { usePunto } from '@/lib/store';
import { colors, palette } from '@/theme';
import { springs, T, timings } from '@/theme/motion';

import { goBack } from '../navigation';
import { useCtx } from '../useCtx';
import { consumeCelebration } from './celebration';
import { resultVM, type ResultArt } from './vm';

/** Posiciones de partida de la coreografía (pt y grados). */
const FROM = {
  posterScale: 0.88,
  posterY: 28,
  score: 0.74,
  ballY: -42,
  ballBounceY: -17,
  crownY: -24,
  crownRot: -18,
  crownRotLand: -8,
  footerY: 12,
} as const;

/**
 * Coreografía de un alta recién confirmada: póster, marcador, pelota (o corona del #1) y pie.
 * Corre una sola vez; con «reducir movimiento» o en una apertura histórica todo está quieto.
 */
function useCelebration(play: boolean, art: ResultArt) {
  const reduce = useReduceMotion();
  const on = play && !reduce;
  const posterT = useSharedValue(on ? 0 : 1);
  const score = useSharedValue(on ? FROM.score : 1);
  const artY = useSharedValue(on ? (art === 'crown' ? FROM.crownY : FROM.ballY) : 0);
  const artRot = useSharedValue(on && art === 'crown' ? FROM.crownRot : 0);
  const artOpacity = useSharedValue(on ? 0 : 1);
  const footer = useSharedValue(on ? 0 : 1);

  useEffect(() => {
    if (!on) return;
    posterT.value = withSpring(1, springs.poster);
    score.value = withDelay(timings.scoreDelay, withSpring(1, springs.score));
    artOpacity.value = withDelay(timings.ballDelay, withTiming(1, T(80)));
    if (art === 'crown') {
      artY.value = withDelay(timings.ballDelay, withSpring(0, springs.crown));
      artRot.value = withDelay(
        timings.ballDelay,
        withSequence(withTiming(FROM.crownRotLand, T(120)), withSpring(0, springs.crown)),
      );
    } else {
      artY.value = withDelay(
        timings.ballDelay,
        withSequence(
          withTiming(0, T(timings.ballDrop, Easing.in(Easing.quad))),
          withTiming(FROM.ballBounceY, T(timings.ballBounce, Easing.out(Easing.quad))),
          withSpring(0, springs.ballSettle),
        ),
      );
    }
    footer.value = withDelay(timings.footerDelay, withTiming(1, T(timings.footer)));
    // Una sola vez por montaje: el festejo no se repite al refrescar ni al volver de Compartir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const poster = useAnimatedStyle(() => ({
    opacity: posterT.value,
    transform: [
      { translateY: (1 - posterT.value) * FROM.posterY },
      { scale: FROM.posterScale + (1 - FROM.posterScale) * posterT.value },
    ],
  }));
  const scoreStyle = useAnimatedStyle(() => ({ transform: [{ scale: score.value }] }));
  const artStyle = useAnimatedStyle(() => ({
    opacity: artOpacity.value,
    transform: [{ translateY: artY.value }, { rotate: `${artRot.value}deg` }],
  }));
  const footerStyle = useAnimatedStyle(() => ({
    opacity: footer.value,
    transform: [{ translateY: (1 - footer.value) * FROM.footerY }],
  }));
  return { poster, scoreStyle, artStyle, footerStyle };
}

/** 04 · Resultado: póster del partido sobre navy, una historia y acciones secundarias. */
export function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actions } = usePunto();
  const c = useCtx();
  const vm = useMemo(() => resultVM(c, id ?? null), [c, id]);
  const [celebrate] = useState(() => consumeCelebration(id));
  const [share, setShare] = useState(false);
  const top = useTopInset(54);
  const insets = useSafeAreaInsets();
  const motion = useCelebration(celebrate, vm?.art ?? 'ball');

  const toGroup = () => {
    if (vm) actions.selectGroup(vm.groupId);
    router.dismissAll();
    router.navigate('/groups' as Href);
    actions.showToast('Ranking, duplas y cara a cara actualizados.');
  };

  // Si el partido deja de existir (se borró desde el detalle), esta pantalla ya no tiene sentido:
  // se vuelve al grupo. No depende de la ruta, solo de los datos.
  const gone = !vm;
  useEffect(() => {
    if (!gone) return;
    router.dismissAll();
    router.navigate('/groups' as Href);
  }, [gone]);

  if (!vm) {
    return (
      <View
        style={{ flex: 1, backgroundColor: palette.navy, justifyContent: 'center', padding: 20 }}
      >
        <Button label="Ver el grupo" onPress={toGroup} />
      </View>
    );
  }

  const art =
    vm.art === 'balls' ? (
      <BouncingBalls size={70} />
    ) : vm.art === 'ball' ? (
      <Ball size={34} />
    ) : (
      <Crown size={50} />
    );
  const animatedArt = <Animated.View style={motion.artStyle}>{art}</Animated.View>;

  const openH2H = () => {
    const h = vm.h2h;
    if (!h) return;
    actions.selectGroup(vm.groupId);
    router.dismissAll();
    router.navigate('/groups' as Href);
    router.push(`/groups/h2h?rival=${h.rivalId}&group=${vm.groupId}&from=result` as Href);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.navy }}>
      <StatusBar style="light" />
      <View
        style={{
          paddingTop: top - 6,
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: top + 40,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={goBack}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="back" color={palette.cream} />
        </Pressable>
        <Txt accessibilityRole="header" d w={700} s={19} tr={-0.035} c={palette.cream}>
          Resultado
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Compartir"
          onPress={() => setShare(true)}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="share" size={22} color={palette.cream} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingTop: 10,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 16) + 16,
          gap: 18,
        }}
      >
        <View style={{ width: '100%', maxWidth: 350, alignSelf: 'center' }}>
          <SocialPoster
            vm={vm}
            style={motion.poster}
            scoreStyle={motion.scoreStyle}
            crown={vm.art === 'crown' ? animatedArt : undefined}
            corner={vm.art !== 'crown' ? animatedArt : undefined}
          />
        </View>

        <Animated.View style={[{ gap: 14 }, motion.footerStyle]}>
          <View accessible accessibilityLiveRegion="polite" style={{ gap: 4 }}>
            <Txt d w={800} s={28} tr={-0.03} c={palette.cream}>
              {vm.headline}
            </Txt>
            <Txt s={15} lh={1.4} c={colors.text.onDarkSecondary}>
              {vm.detail}
            </Txt>
          </View>
          <Button
            label="Compartir resultado"
            icon={<Icon name="share" size={20} color={palette.navy} />}
            onPress={() => setShare(true)}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              label="Ver el grupo"
              tone="outlineLight"
              height={50}
              size={15}
              onPress={toGroup}
              style={{ flex: 1 }}
            />
            <Button
              label="Ver detalle"
              tone="outlineLight"
              height={50}
              size={15}
              onPress={() => actions.openMatch(vm.matchId)}
              style={{ flex: 1 }}
            />
          </View>
          {vm.h2h ? (
            <Button label={vm.h2h.label} tone="lilac" height={50} size={15} onPress={openH2H} />
          ) : null}
        </Animated.View>
      </ScrollView>

      <ShareCardSheet
        visible={share}
        title="Compartir resultado"
        onClose={() => setShare(false)}
        card={{
          ...shareCardTheme.result,
          bg: palette.cream,
          kicker: vm.groupName,
          big: vm.sets,
          size: 52,
          line: vm.winnerNames + ' ganaron.',
          text: vm.share.text,
        }}
        renderCard={() => <SocialPoster vm={vm} variant="share" />}
      />
    </View>
  );
}
