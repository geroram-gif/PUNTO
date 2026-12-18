import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';

import { CourtArt } from '@/components/CourtArt';
import { EmptyState } from '@/components/EmptyState';
import { GroupBadge, GroupBentoCard } from '@/components/GroupCard';
import { GroupSwitcherSheet } from '@/components/GroupOptionsSheet';
import { LoadingState } from '@/components/LoadingState';
import { MatchPostcard } from '@/components/MatchPostcard';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import {
  Button,
  FadeUp,
  Icon,
  LimeSwipe,
  PressScale,
  Txt,
  useTopInset,
  Wordmark,
} from '@/components/ui';
import { usePunto } from '@/lib/store';
import { colors, layout, palette, radius, space } from '@/theme';

import { openGroup } from '../navigation';
import { useCtx } from '../useCtx';
import { homeVM, type DiaryVM } from './vm';

const SOON = 'Primeros pasos (crear o unirte a un grupo) se diseña en la próxima iteración.';
const GREETING_SIZE = 35;

/** 01 · Inicio: la última postal, accesos a grupos y el diario privado. */
export function HomeScreen() {
  const { state, actions, isRemote } = usePunto();
  const c = useCtx();
  const vm = useMemo(() => homeVM(c), [c]);
  const top = useTopInset();
  const [refreshing, setRefreshing] = useState(false);
  const [switcher, setSwitcher] = useState(false);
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
  const hasGroups = vm.groups.length > 0;
  const createGroup = () =>
    isRemote ? router.push('/group/new' as Href) : actions.showToast(SOON);
  const joinGroup = () => (isRemote ? router.push('/join' as Href) : actions.showToast(SOON));
  let i = 1;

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
          gap: space[4],
        }}
      >
        <View style={{ gap: space[2] }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: layout.minTouch,
            }}
          >
            <Wordmark />
            <PressScale
              kind="button"
              accessibilityRole="button"
              accessibilityLabel="Ir a tu perfil"
              onPress={() => router.navigate('/profile')}
              style={{
                width: layout.minTouch,
                height: layout.minTouch,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PlayerAvatar av={vm.meAvatar} size={40} fontSize={14} background={palette.navy} />
            </PressScale>
          </View>
          <FadeUp index={0} style={{ gap: 4 }}>
            <Txt s={15} c={colors.text.onDarkSecondary}>
              {vm.dateLabel}
            </Txt>
            <Greeting name={vm.meName} />
          </FadeUp>
        </View>

        {!hasGroups ? (
          <FadeUp index={i++}>
            <EmptyState
              tone="dark"
              card={false}
              title="¿Con quién jugás?"
              titleSize={30}
              text="Armá un grupo con los tuyos o sumate con una invitación."
              art={<CourtArt variant="home" />}
              style={{ gap: space[3] }}
            >
              <Button label="Crear un grupo" onPress={createGroup} />
              <Button label="Tengo una invitación" tone="outlineLight" onPress={joinGroup} />
              <Txt s={13} c={colors.text.onDarkSecondary} align="center">
                ¿Alguno no tiene la app? Lo sumás como invitado.
              </Txt>
            </EmptyState>
          </FadeUp>
        ) : null}

        {hasGroups && vm.postcard ? (
          <FadeUp index={i++}>
            <MatchPostcard p={vm.postcard} onPress={() => actions.openMatch(vm.postcard!.id)} />
          </FadeUp>
        ) : null}

        {hasGroups && !vm.postcard ? (
          <FadeUp index={i++}>
            <EmptyState
              tone="dark"
              title="La cancha está lista."
              text="Tu historia arranca con el primer partido. Cuando lo carguen, acá aparece la postal."
              art={<CourtArt variant="group" />}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Txt w={600} s={14} c={palette.cream}>
                  Usá el botón Partido de abajo
                </Txt>
                <Icon name="arrowDown" size={18} color={palette.coral} stroke={2.25} />
              </View>
            </EmptyState>
          </FadeUp>
        ) : null}

        {hasGroups ? (
          <FadeUp index={i++} style={{ gap: space[1] }}>
            <SectionHeader
              title="Tus grupos"
              action={vm.groupsAction}
              actionAria={vm.groupsActionAria}
              onAction={() => setSwitcher(true)}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {vm.groups.slice(0, 2).map((g) => (
                <GroupBentoCard
                  key={g.id}
                  g={g}
                  wide={vm.groups.length === 1}
                  onPress={() => openGroup(actions, g.id, 'resumen')}
                />
              ))}
            </View>
          </FadeUp>
        ) : null}

        {vm.diary.length ? (
          <FadeUp index={i++} style={{ gap: space[1] }}>
            <SectionHeader title="Diario" />
            <View
              style={{
                backgroundColor: palette.navy2,
                borderRadius: radius.card,
                paddingHorizontal: space[3],
              }}
            >
              {vm.diary.map((d, k) => (
                <DiaryRow
                  key={d.matchId}
                  d={d}
                  first={k === 0}
                  onPress={() => actions.openMatch(d.matchId)}
                />
              ))}
            </View>
          </FadeUp>
        ) : null}
      </ScrollView>
      <GroupSwitcherSheet
        visible={switcher}
        groups={c.myGroups.slice()}
        currentId={state.groupId ?? ''}
        onSelect={(id) => openGroup(actions, id, 'resumen')}
        onClose={() => setSwitcher(false)}
      />
    </View>
  );
}

/**
 * «Hola, Gero.» en Sora 800 con el trazo lime detrás del nombre. Se mide el ancho del saludo
 * y del nombre para ubicar el trazo debajo; si el texto ocupa más de una línea, se omite.
 */
function Greeting({ name }: { name: string }) {
  const [hello, setHello] = useState(0);
  const [nameW, setNameW] = useState(0);
  const [lines, setLines] = useState(1);
  const ghost = {
    position: 'absolute' as const,
    opacity: 0,
    left: 0,
    top: 0,
  };
  const showSwipe = hello > 0 && nameW > 0 && lines === 1;
  return (
    <View>
      <Txt
        d
        w={800}
        s={GREETING_SIZE}
        tr={-0.03}
        style={ghost}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        onLayout={(e) => setHello(e.nativeEvent.layout.width)}
      >
        {'Hola, '}
      </Txt>
      <Txt
        d
        w={800}
        s={GREETING_SIZE}
        tr={-0.03}
        style={ghost}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        onLayout={(e) => setNameW(e.nativeEvent.layout.width)}
      >
        {name}
      </Txt>
      {showSwipe ? (
        <LimeSwipe
          size={Math.max(48, nameW + 8)}
          style={{
            position: 'absolute',
            left: hello - 4,
            top: GREETING_SIZE * 0.72,
            transform: [{ rotate: '3deg' }, { scaleY: 0.63 }],
          }}
        />
      ) : null}
      <Txt
        accessibilityRole="header"
        d
        w={800}
        s={GREETING_SIZE}
        lh={1.12}
        tr={-0.03}
        c={palette.cream}
        onTextLayout={(e) => setLines(e.nativeEvent.lines.length)}
      >
        Hola, {name}.
      </Txt>
    </View>
  );
}

function SectionHeader({
  title,
  action,
  actionAria,
  onAction,
}: {
  title: string;
  action?: string;
  actionAria?: string;
  onAction?: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        minHeight: layout.minTouch,
      }}
    >
      <Txt accessibilityRole="header" d w={700} s={18} c={palette.cream}>
        {title}
      </Txt>
      {action && onAction ? (
        <PressScale
          kind="button"
          accessibilityRole="button"
          accessibilityLabel={actionAria ?? action}
          onPress={onAction}
          style={{
            minHeight: layout.minTouch,
            minWidth: layout.minTouch,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 2,
            paddingLeft: 8,
          }}
        >
          <Txt w={600} s={14} c={palette.cream}>
            {action}
          </Txt>
          <Icon name="chevron" size={16} color={palette.cream} />
        </PressScale>
      ) : null}
    </View>
  );
}

function DiaryRow({ d, first, onPress }: { d: DiaryVM; first: boolean; onPress: () => void }) {
  return (
    <PressScale
      kind="card"
      accessibilityRole="button"
      accessibilityLabel={d.aria}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[2],
        minHeight: 56,
        paddingVertical: space[1],
        borderTopWidth: first ? 0 : 1,
        borderTopColor: palette.navyLine,
      }}
    >
      <GroupBadge ini={d.gini} bg={d.gbg} size={32} fontSize={11} r={radius.input} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt w={600} s={14} c={palette.cream}>
          {d.title}
        </Txt>
        <Txt s={12} c={colors.text.onDarkSecondary}>
          {d.meta}
        </Txt>
      </View>
      <Txt d w={700} s={13} c={palette.cream} num style={{ maxWidth: '38%' }}>
        {d.score}
      </Txt>
    </PressScale>
  );
}
