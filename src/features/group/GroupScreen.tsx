import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import Animated, { FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { RefreshControl, ScrollView, View } from 'react-native';

import { CourtArt } from '@/components/CourtArt';
import { DuoHighlightCard, DuoStatCard, ProvisionalDuoRow } from '@/components/DuoStatCard';
import { EmptyState } from '@/components/EmptyState';
import { GroupHeader } from '@/components/GroupHeader';
import { GroupOptionsSheet, GroupSwitcherSheet } from '@/components/GroupOptionsSheet';
import { HeadToHeadSummary } from '@/components/HeadToHeadSummary';
import { InviteSheet } from '@/components/InviteSheet';
import { RemoteInviteSheet } from '@/components/RemoteInviteSheet';
import { LoadingState } from '@/components/LoadingState';
import { MatchCard } from '@/components/MatchCard';
import { PlayerStatCard } from '@/components/PlayerStatCard';
import { LeaderCard, ProvisionalRankingRow, RankingTable } from '@/components/RankingRow';
import {
  Button,
  FadeUp,
  Icon,
  PressScale,
  Txt,
  useReduceMotion,
  useTopInset,
} from '@/components/ui';
import { plural } from '@/lib/format';
import { usePunto } from '@/lib/store';
import { colors, layout, palette, radius, space } from '@/theme';
import { springs } from '@/theme/motion';

import { openH2H } from '../navigation';
import { useCtx } from '../useCtx';
import { GROUP_TABS, groupVM, type GroupTab } from './vm';

const isTab = (t: unknown): t is GroupTab => GROUP_TABS.some(([k]) => k === t);

function SubTitle({ children }: { children: string }) {
  return (
    <Txt accessibilityRole="header" d w={700} s={16}>
      {children}
    </Txt>
  );
}

function LinkButton({
  label,
  onPress,
  expanded,
}: {
  label: string;
  onPress: () => void;
  expanded?: boolean;
}) {
  return (
    <PressScale
      kind="button"
      accessibilityRole="button"
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      onPress={onPress}
      style={{
        minHeight: layout.minTouch,
        minWidth: layout.minTouch,
        justifyContent: 'center',
        paddingHorizontal: 2,
        alignSelf: 'flex-start',
      }}
    >
      <Txt w={600} s={14} style={{ textDecorationLine: 'underline' }}>
        {label}
      </Txt>
    </PressScale>
  );
}

/** Entradas de una sección según hacia dónde se movió la pestaña (memoizadas). */
const enterFrom = (dir: 1 | -1) =>
  (dir > 0 ? FadeInRight : FadeInLeft)
    .springify()
    .damping(springs.content.damping ?? 21)
    .stiffness(springs.content.stiffness ?? 300)
    .mass(springs.content.mass ?? 0.8)
    .reduceMotion(ReduceMotion.System);
const ENTER_RIGHT = enterFrom(1);
const ENTER_LEFT = enterFrom(-1);

function TabPanel({ dir, children }: { dir: 1 | -1 | 0; children: ReactNode }) {
  const reduce = useReduceMotion();
  const entering = reduce || dir === 0 ? undefined : dir > 0 ? ENTER_RIGHT : ENTER_LEFT;
  return (
    <Animated.View entering={entering} style={{ gap: space[2] }}>
      {children}
    </Animated.View>
  );
}

/** Entrada escalonada del Resumen: solo al montar de verdad, no al cambiar de pestaña. */
function Stagger({ i, on, children }: { i: number; on: boolean; children: ReactNode }) {
  return on ? <FadeUp index={i}>{children}</FadeUp> : <>{children}</>;
}

/** 02 · Grupo (Resumen, Ranking, Partidos, Duplas). Cambiar de grupo reinicia la pestaña. */
export function GroupScreen() {
  const { state } = usePunto();
  const params = useLocalSearchParams<{ tab?: string }>();
  const initialTab = isTab(params.tab) ? params.tab : 'resumen';
  return <GroupBody key={(state.groupId ?? '') + ':' + initialTab} initialTab={initialTab} />;
}

function GroupBody({ initialTab }: { initialTab: GroupTab }) {
  const { state, actions, isRemote } = usePunto();
  const c = useCtx();
  // La dirección del cambio decide desde qué lado entra la sección (0 = primer montaje).
  const [nav, setNav] = useState<{ tab: GroupTab; dir: 1 | -1 | 0 }>({ tab: initialTab, dir: 0 });
  const { tab, dir } = nav;
  const setTab = (t: GroupTab) => {
    const from = GROUP_TABS.findIndex(([k]) => k === tab);
    const to = GROUP_TABS.findIndex(([k]) => k === t);
    setNav({ tab: t, dir: to > from ? 1 : to < from ? -1 : 0 });
  };
  const [showAllDuos, setShowAllDuos] = useState(false);
  const [invite, setInvite] = useState(false);
  const [options, setOptions] = useState(false);
  const [switcher, setSwitcher] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const top = useTopInset();

  const g = useMemo(() => groupVM(c, state.groupId, showAllDuos), [c, state.groupId, showAllDuos]);
  if (state.loading) return <LoadingState />;

  if (!g)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.navy,
          paddingTop: top,
          paddingHorizontal: 20,
          paddingBottom: 24,
          justifyContent: 'center',
        }}
      >
        <EmptyState
          tone="dark"
          card={false}
          titleSize={28}
          title="Todavía no tenés grupos."
          text="Cuando crees uno o aceptes una invitación, acá vas a ver el ranking, los partidos y las duplas."
        >
          {isRemote ? (
            <>
              <Button label="Crear un grupo" onPress={() => router.push('/group/new' as Href)} />
              <Button
                label="Tengo una invitación"
                tone="outlineLight"
                onPress={() => router.push('/join' as Href)}
              />
            </>
          ) : null}
        </EmptyState>
      </View>
    );

  const sub = colors.text.onLightSecondary;
  const rawGroup = state.groups.find((x) => x.id === g.id);
  const isAdmin = !!rawGroup?.adminIds.includes(state.me);
  const isOnlyAdmin = isAdmin && (rawGroup?.adminIds.length ?? 0) === 1;
  const canSwitchGroup = state.groups.length > 1;
  const pending = state.pendingRequests.filter((r) => r.groupId === g.id);
  const h2hTo = (id: string) => openH2H(id, g.id, 'group');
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

  return (
    <View style={{ flex: 1, backgroundColor: palette.cream }}>
      <GroupHeader
        g={g}
        tab={tab}
        onTab={setTab}
        onInvite={() => setInvite(true)}
        onOptions={() => setOptions(true)}
        onSwitchGroup={() => setSwitcher(true)}
        canSwitchGroup={canSwitchGroup}
      />
      <ScrollView
        accessibilityLabel={GROUP_TABS.find(([k]) => k === tab)![1]}
        style={{ flex: 1 }}
        refreshControl={
          isRemote ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void onRefresh()}
              tintColor={palette.navy}
            />
          ) : undefined
        }
        contentContainerStyle={{
          paddingTop: space[2],
          paddingHorizontal: layout.screenGutter,
          paddingBottom: space[5],
          gap: space[2],
        }}
      >
        <TabPanel key={tab} dir={dir}>
          {tab === 'resumen' ? (
            <>
              {isRemote && isAdmin && pending.length ? (
                <PressScale
                  kind="card"
                  accessibilityRole="button"
                  accessibilityLabel={`${plural(pending.length, 'pedido', 'pedidos')} para unirse. Revisalos.`}
                  onPress={() => setInvite(true)}
                  style={{
                    backgroundColor: palette.cream2,
                    borderRadius: radius.card,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    minHeight: 56,
                  }}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt d w={700} s={16}>
                      {plural(pending.length, 'pedido', 'pedidos')} para unirse
                    </Txt>
                    <Txt s={13} c={sub}>
                      Revisalos para sumarlos al grupo.
                    </Txt>
                  </View>
                  <Icon name="chevron" size={18} color={palette.navy} />
                </PressScale>
              ) : null}
              {g.place ? (
                <Stagger i={0} on={dir === 0}>
                  <PlayerStatCard place={g.place} />
                </Stagger>
              ) : null}
              {g.duo ? (
                <Stagger i={1} on={dir === 0}>
                  <DuoHighlightCard {...g.duo} onPress={() => setTab('duplas')} />
                </Stagger>
              ) : null}
              {g.rivalry ? (
                <Stagger i={2} on={dir === 0}>
                  <HeadToHeadSummary
                    variant="group"
                    title="La rivalidad del grupo."
                    text={g.rivalry.text}
                    score={g.rivalry.score}
                    onPress={() => h2hTo(g.rivalry!.rivalId)}
                  />
                </Stagger>
              ) : null}
              {g.last ? (
                <Stagger i={3} on={dir === 0}>
                  <View style={{ gap: space[0], paddingTop: space[0] }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: space[1],
                      }}
                    >
                      <Txt accessibilityRole="header" d w={700} s={18}>
                        Último partido
                      </Txt>
                      <LinkButton label={g.seeAll} onPress={() => setTab('partidos')} />
                    </View>
                    <MatchCard m={g.last} onPress={() => actions.openMatch(g.last!.id)} />
                  </View>
                </Stagger>
              ) : null}
              {g.isEmpty ? (
                <EmptyState
                  tone="dark"
                  title="La cancha está lista."
                  text={g.emptyText}
                  art={<CourtArt variant="group" />}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Txt w={600} s={14} c={palette.cream}>
                      Usá el botón Partido de abajo
                    </Txt>
                    <Icon name="arrowDown" size={18} color={palette.coral} stroke={2.25} />
                  </View>
                </EmptyState>
              ) : null}
            </>
          ) : null}

          {tab === 'ranking' ? (
            g.ranking.length ? (
              <>
                <Txt s={13} c={sub}>
                  Desde 5 partidos · Ordenado por % de victorias.
                </Txt>
                <LeaderCard
                  title={g.leaderTitle}
                  line={g.leaderLine}
                  aria={g.leaderAria}
                  leaders={g.leaders}
                  onOpen={h2hTo}
                />
                <RankingTable rows={g.rest} onOpen={h2hTo} />
                {g.showProvisional ? (
                  <View style={{ gap: space[1], paddingTop: space[0] }}>
                    <SubTitle>Provisorios</SubTitle>
                    {g.provisional.map((r) => (
                      <ProvisionalRankingRow key={r.id} r={r} onPress={() => h2hTo(r.id)} />
                    ))}
                  </View>
                ) : null}
              </>
            ) : (
              // Nadie clasifica todavía: se empieza por los provisorios, sin podio vacío.
              <View style={{ gap: space[1] }}>
                <SubTitle>Provisorios</SubTitle>
                <Txt s={13} c={sub}>
                  Con 5 partidos en el grupo se entra al ranking. Todavía nadie llegó.
                </Txt>
                {g.provisional.map((r) => (
                  <ProvisionalRankingRow key={r.id} r={r} onPress={() => h2hTo(r.id)} />
                ))}
              </View>
            )
          ) : null}

          {tab === 'partidos' ? (
            g.isEmpty ? (
              <EmptyState
                tone="card"
                title="Sin partidos todavía."
                text="Cada partido que carguen queda acá, con fecha, parejas y sets."
              />
            ) : (
              <>
                <Txt s={13} c={sub}>
                  {g.matchesLabel}
                </Txt>
                {g.matches.map((m) => (
                  <MatchCard key={m.id} m={m} onPress={() => actions.openMatch(m.id)} />
                ))}
              </>
            )
          ) : null}

          {tab === 'duplas' ? (
            g.isEmpty ? (
              <EmptyState
                tone="card"
                title="Las duplas vienen después."
                text="Aparecen cuando dos jugadores comparten lado en un partido."
              />
            ) : (
              <>
                <Txt s={13} c={sub}>
                  Desde 3 partidos juntos.
                </Txt>
                {g.duos.map((d) => (
                  <DuoStatCard key={d.pairId} {...d} />
                ))}
                {g.provDuosTotal > 0 ? (
                  <View style={{ gap: space[1], paddingTop: space[0] }}>
                    <SubTitle>Provisorias</SubTitle>
                    {g.provDuos.map((d) => (
                      <ProvisionalDuoRow key={d.pairId} names={d.names} meta={d.meta} />
                    ))}
                    {g.provDuosTotal > 3 ? (
                      <LinkButton
                        label={g.provMoreLabel}
                        expanded={showAllDuos}
                        onPress={() => setShowAllDuos(!showAllDuos)}
                      />
                    ) : null}
                  </View>
                ) : null}
              </>
            )
          ) : null}
        </TabPanel>
      </ScrollView>
      {isRemote && invite ? (
        <RemoteInviteSheet
          visible={invite}
          groupId={g.id}
          groupName={g.name}
          isAdmin={isAdmin}
          requests={pending}
          onClose={() => setInvite(false)}
        />
      ) : isRemote ? null : (
        <InviteSheet
          visible={invite}
          groupId={g.id}
          groupName={g.name}
          onClose={() => setInvite(false)}
        />
      )}
      <GroupOptionsSheet
        visible={options}
        groupId={g.id}
        groupName={g.name}
        isOnlyAdmin={isOnlyAdmin}
        canSwitchGroup={canSwitchGroup}
        onInvite={() => setInvite(true)}
        onSwitchGroup={() => setSwitcher(true)}
        onLeft={() => {
          if (state.groups.length <= 1) router.navigate('/' as Href);
        }}
        onClose={() => setOptions(false)}
      />
      <GroupSwitcherSheet
        visible={switcher}
        groups={state.groups}
        currentId={g.id}
        onSelect={(id) => actions.selectGroup(id)}
        onClose={() => setSwitcher(false)}
      />
    </View>
  );
}
