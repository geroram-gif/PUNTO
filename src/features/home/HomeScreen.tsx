import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { CourtArt } from '@/components/CourtArt';
import { EmptyState } from '@/components/EmptyState';
import { GroupBadge, GroupCard } from '@/components/GroupCard';
import { HeadToHeadSummary } from '@/components/HeadToHeadSummary';
import { LoadingState } from '@/components/LoadingState';
import { MatchCard } from '@/components/MatchCard';
import { Button, Txt, useTopInset, Wordmark } from '@/components/ui';
import { WinRateCard } from '@/components/WinRateCard';
import { usePunto } from '@/lib/store';
import { colors, layout, palette, radius, space } from '@/theme';

import { openGroup, openH2H } from '../navigation';
import { useCtx } from '../useCtx';
import { homeVM } from './vm';

const SOON = 'Primeros pasos (crear o unirte a un grupo) se diseña en la próxima iteración.';

/** 01 · Inicio */
export function HomeScreen() {
  const { state, actions, isRemote } = usePunto();
  const c = useCtx();
  const vm = useMemo(() => homeVM(c), [c]);
  const top = useTopInset();
  const [refreshing, setRefreshing] = useState(false);
  if (state.loading) return <LoadingState />;
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await actions.refresh();
    } catch {
      // el store ya refleja el error si corresponde
    } finally {
      setRefreshing(false);
    }
  };
  const goProfile = () => router.navigate('/profile');
  const { last, rival } = vm;
  const hasGroups = vm.groups.length > 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.navy }}
      refreshControl={
        isRemote ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            tintColor={palette.cream}
          />
        ) : undefined
      }
      contentContainerStyle={{
        paddingTop: top,
        paddingHorizontal: layout.screenGutter,
        paddingBottom: space[5],
        gap: space[3],
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: layout.minTouch,
        }}
      >
        <Wordmark />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ir a tu perfil"
          onPress={goProfile}
          style={{
            width: layout.minTouch,
            height: layout.minTouch,
            borderRadius: radius.chip,
            backgroundColor: palette.coral,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Txt w={700} s={15} c={palette.navy}>
            {vm.meInitials}
          </Txt>
        </Pressable>
      </View>
      <View style={{ gap: 4, paddingTop: 4, paddingBottom: 2 }}>
        <Txt s={15} c={colors.text.onDarkSecondary}>
          {vm.dateLabel}
        </Txt>
        <Txt accessibilityRole="header" d w={700} s={32} tr={-0.02} c={palette.cream}>
          Hola, {vm.meName}.
        </Txt>
      </View>

      {vm.win && vm.streak ? (
        <WinRateCard win={vm.win} streak={vm.streak} onPress={goProfile} />
      ) : null}

      {hasGroups ? (
        <View style={{ gap: space[1] }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              paddingTop: space[0],
            }}
          >
            <Txt accessibilityRole="header" d w={700} s={18} c={palette.cream}>
              Tus grupos
            </Txt>
            <Txt s={13} c={colors.text.onDarkSecondary}>
              {vm.groupsCount}
            </Txt>
          </View>
          {vm.groups.map((g) => (
            <GroupCard key={g.id} {...g} onPress={() => openGroup(actions, g.id)} />
          ))}
          {isRemote ? (
            <View style={{ flexDirection: 'row', gap: 10, paddingTop: 4 }}>
              <Button
                label="Crear un grupo"
                tone="outlineLight"
                height={50}
                size={15}
                style={{ flex: 1 }}
                onPress={() => router.push('/group/new')}
              />
              <Button
                label="Tengo una invitación"
                tone="outlineLight"
                height={50}
                size={15}
                style={{ flex: 1 }}
                onPress={() => router.push('/join')}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      {!vm.hasData ? (
        <EmptyState
          tone="dark"
          card={false}
          title="Tu historia arranca con el primer partido."
          titleSize={30}
          text={
            hasGroups
              ? 'Cuando cargues tu primer resultado, acá vas a ver tus estadísticas.'
              : 'Armá un grupo con los tuyos o sumate con una invitación.'
          }
          art={hasGroups ? undefined : <CourtArt variant="home" />}
          style={{ gap: space[3], paddingTop: space[1] }}
        >
          {!hasGroups || !isRemote ? (
            <>
              <Button
                label="Crear un grupo"
                onPress={() => (isRemote ? router.push('/group/new') : actions.showToast(SOON))}
              />
              <Button
                label="Tengo una invitación"
                tone="outlineLight"
                onPress={() => (isRemote ? router.push('/join') : actions.showToast(SOON))}
              />
            </>
          ) : null}
          <Txt s={13} c={colors.text.onDarkSecondary} align="center">
            ¿Alguno no tiene la app? Lo sumás como invitado.
          </Txt>
        </EmptyState>
      ) : null}

      {last || vm.activity.length ? (
        <View style={{ gap: space[1], paddingTop: space[0] }}>
          <Txt accessibilityRole="header" d w={700} s={18} c={palette.cream}>
            Últimos partidos
          </Txt>
          {last ? (
            <MatchCard m={last} variant="dark" onPress={() => actions.openMatch(last.id)} />
          ) : null}
          {vm.activity.length ? (
            <View
              style={{
                backgroundColor: palette.navy2,
                borderRadius: radius.card,
                paddingHorizontal: space[3],
              }}
            >
              {vm.activity.map((a, i) => (
                <Pressable
                  key={a.matchId}
                  accessibilityRole="button"
                  accessibilityLabel={a.aria}
                  onPress={() => actions.openMatch(a.matchId)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: space[2],
                    minHeight: layout.minTouch,
                    paddingVertical: space[1],
                    borderTopWidth: i > 0 ? 1 : 0,
                    borderTopColor: palette.navyLine,
                  }}
                >
                  <GroupBadge ini={a.gini} bg={a.gbg} size={32} fontSize={11} r={radius.input} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Txt w={600} s={14} c={palette.cream} numberOfLines={2}>
                      {a.title}
                    </Txt>
                    <Txt s={12} c={colors.text.onDarkSecondary} ell>
                      {a.meta}
                    </Txt>
                  </View>
                  <Txt d w={700} s={13} c={palette.cream} num style={{ maxWidth: '35%' }}>
                    {a.score}
                  </Txt>
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {rival ? (
        <HeadToHeadSummary
          variant="home"
          kicker={'Cara a cara · ' + rival.group}
          title={rival.title}
          text={rival.text}
          score={rival.score}
          onPress={() => openH2H(rival.rivalId, rival.groupId, 'home')}
        />
      ) : null}
    </ScrollView>
  );
}
