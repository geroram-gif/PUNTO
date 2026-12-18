import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { GroupCard } from '@/components/GroupCard';
import { LoadingState } from '@/components/LoadingState';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { SettingsSheet } from '@/components/SettingsSheet';
import { FadeUp, Icon, Label, PressScale, Txt, useTopInset } from '@/components/ui';
import { usePunto } from '@/lib/store';
import { colors, layout, palette, radius, space } from '@/theme';

import { openGroup, openH2H } from '../navigation';
import { useCtx } from '../useCtx';
import { BreakdownSheet, ProfileBento, QuickPill } from './ProfileBento';
import { ProfileHistorySheet } from './ProfileHistorySheet';
import { profileVM } from './vm';

function H2({ children }: { children: string }) {
  return (
    <Txt accessibilityRole="header" d w={700} s={20} c={palette.cream} style={{ marginTop: 10 }}>
      {children}
    </Txt>
  );
}

/** 05 · Perfil global y privado (todos los grupos, cada partido una sola vez). */
export function ProfileScreen() {
  const { state, actions, isRemote } = usePunto();
  const c = useCtx();
  const vm = useMemo(() => profileVM(c, state.groupId), [c, state.groupId]);
  const [settings, setSettings] = useState(false);
  const [sheet, setSheet] = useState<'history' | 'rivals' | null>(null);
  const [breakdown, setBreakdown] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const top = useTopInset();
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
  const openMatchFromSheet = (id: string) => {
    setSheet(null);
    actions.openMatch(id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.navy }}>
      <ScrollView
        style={{ flex: 1 }}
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
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <PlayerAvatar
            av={vm.meAvatar}
            size={64}
            fontSize={22}
            display
            background={palette.navy}
          />
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Txt accessibilityRole="header" d w={800} s={26} lh={1.15} tr={-0.02} c={palette.cream}>
              {vm.fullName}
            </Txt>
            <Txt s={14} c={colors.text.onDarkSecondary}>
              {vm.since}
            </Txt>
            <Txt w={600} s={13} c={palette.lime}>
              {vm.scope}
            </Txt>
          </View>
          <PressScale
            kind="button"
            accessibilityRole="button"
            accessibilityLabel="Ajustes"
            onPress={() => setSettings(true)}
            style={{
              width: layout.minTouch,
              height: layout.minTouch,
              marginRight: -10,
              alignSelf: 'flex-start',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="settings" color={palette.cream} />
          </PressScale>
        </View>

        {vm.stage === 'empty' ? (
          <FadeUp index={0}>
            <EmptyState
              tone="dark"
              title="Tu historia arranca con el primer partido."
              text="Acá vas a ver los partidos de todos tus grupos. Nadie más ve este perfil."
            />
          </FadeUp>
        ) : null}

        {vm.one ? (
          <FadeUp index={0}>
            <PressScale
              kind="card"
              accessibilityRole="button"
              accessibilityLabel={vm.one.aria}
              onPress={() => actions.openMatch(vm.one!.matchId)}
              style={{
                backgroundColor: palette.lilac,
                borderRadius: radius.postcard,
                padding: 20,
                gap: 6,
              }}
            >
              <Txt d w={800} s={44} lh={1.08} tr={-0.04}>
                {vm.one.title}
              </Txt>
              <Txt w={600} s={15}>
                {vm.one.line}
              </Txt>
              <Txt s={14} c={palette.graphite}>
                {vm.one.date}
              </Txt>
            </PressScale>
          </FadeUp>
        ) : null}

        {vm.few ? (
          <FadeUp index={0} style={{ gap: space[2] }}>
            <PressScale
              kind="card"
              accessibilityRole="button"
              accessibilityLabel={vm.few.aria}
              onPress={() => setBreakdown(true)}
              style={{
                backgroundColor: palette.lilac,
                borderRadius: radius.postcard,
                padding: 20,
                gap: 6,
              }}
            >
              <Txt d w={800} s={40} lh={1.08} tr={-0.04}>
                {vm.few.title}
              </Txt>
              <Txt w={600} s={15}>
                {vm.few.sub}
              </Txt>
            </PressScale>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <QuickPill
                label="Historial"
                hint="Todos tus partidos"
                onPress={() => setSheet('history')}
              />
              <QuickPill
                label="Rivales"
                hint="Por rival y grupo"
                onPress={() => setSheet('rivals')}
              />
            </View>
          </FadeUp>
        ) : null}

        {vm.bento && vm.breakdown ? (
          <ProfileBento
            b={vm.bento}
            breakdown={vm.breakdown}
            onOpenRank={(gid) => openGroup(actions, gid, 'ranking')}
            onHistory={() => setSheet('history')}
            onRivals={() => setSheet('rivals')}
          />
        ) : null}

        {vm.one ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <QuickPill
              label="Historial"
              hint="Todos tus partidos"
              onPress={() => setSheet('history')}
            />
          </View>
        ) : null}

        {vm.groups.length ? (
          <View style={{ gap: space[1] }}>
            <H2>Por grupo</H2>
            {vm.groups.map((g) => (
              <GroupCard key={g.id} {...g} onPress={() => openGroup(actions, g.id)} />
            ))}
          </View>
        ) : null}

        {vm.partners.length ? (
          <View
            style={{
              backgroundColor: palette.navy2,
              borderRadius: radius.card,
              padding: 16,
              gap: 6,
            }}
          >
            <Label accessibilityRole="header" c={colors.text.onDarkSecondary}>
              Compañeros frecuentes
            </Label>
            {vm.partners.map((p) => (
              <View
                key={p.id}
                accessible
                accessibilityLabel={p.name + ', ' + p.group + '. ' + p.meta}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 }}
              >
                <PlayerAvatar av={p.av} size={34} background={palette.navy2} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Txt w={600} s={15} c={palette.cream}>
                    {p.name}
                  </Txt>
                  <Txt s={12} c={colors.text.onDarkSecondary}>
                    {p.group}
                  </Txt>
                </View>
                <Txt s={13} c={palette.cream} num style={{ maxWidth: '45%' }} align="right">
                  {p.meta}
                </Txt>
              </View>
            ))}
          </View>
        ) : null}

        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            alignItems: 'flex-start',
            paddingVertical: 6,
            paddingHorizontal: 4,
          }}
        >
          <Icon name="lock" size={18} color={palette.mist} stroke={1.75} />
          <Txt s={13} lh={1.45} c={colors.text.onDarkSecondary} style={{ flex: 1 }}>
            Tu historial global es privado. En cada grupo ven solo lo que jugaste ahí.
          </Txt>
        </View>
      </ScrollView>

      {settings ? <SettingsSheet visible onClose={() => setSettings(false)} /> : null}
      <ProfileHistorySheet
        mode={sheet}
        history={vm.history}
        rivals={vm.rivals}
        onOpenMatch={openMatchFromSheet}
        onOpenRival={(rid, gid) => {
          setSheet(null);
          openH2H(rid, gid, 'profile');
        }}
        onClose={() => setSheet(null)}
      />
      {vm.breakdown ? (
        <BreakdownSheet visible={breakdown} d={vm.breakdown} onClose={() => setBreakdown(false)} />
      ) : null}
    </View>
  );
}
