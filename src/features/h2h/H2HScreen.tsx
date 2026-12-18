import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/BottomSheet';
import { CourtArt } from '@/components/CourtArt';
import { EmptyState } from '@/components/EmptyState';
import { MeetingsChart } from '@/components/MeetingsChart';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { ShareCardSheet, shareCardTheme } from '@/components/ShareCard';
import { DuelPoster } from '@/components/SocialPoster';
import { GuestTag, Icon, PressScale, TICK, Txt, useTopInset } from '@/components/ui';
import type { AvatarVM } from '@/features/shared/ctx';
import { usePunto } from '@/lib/store';
import { colors, palette, protoColors, radius } from '@/theme';

import { goBack } from '../navigation';
import { useCtx } from '../useCtx';
import { defaultH2HGroup, h2hVM, type H2HVM } from './vm';

type SheetKind = 'group' | 'rival' | 'all' | null;

function HeaderButton({
  label,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: 'back' | 'share';
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon
        name={icon}
        size={icon === 'share' ? 22 : 24}
        color={disabled ? protoColors.steel : palette.cream}
      />
    </Pressable>
  );
}

function Split({ value, label, bg }: { value: string; label: string; bg: string }) {
  return (
    <View
      accessible
      accessibilityLabel={value + ' ' + label}
      style={{
        flex: 1,
        minWidth: 0,
        backgroundColor: bg,
        borderRadius: radius.card,
        paddingVertical: 14,
        paddingHorizontal: 8,
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Txt d w={800} s={28} tr={-0.065} num>
        {value}
      </Txt>
      <Txt w={600} s={13} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

function Option({
  label,
  selected,
  av,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  av?: AvatarVM;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: palette.creamLine,
      }}
    >
      {av ? <PlayerAvatar av={av} size={36} fontSize={12} /> : null}
      <Txt w={selected ? 700 : 500} s={16} style={{ flex: 1 }} numberOfLines={2}>
        {label}
      </Txt>
      {children}
      {selected ? <Icon name="check" size={20} color={palette.navy} stroke={2.5} /> : null}
    </Pressable>
  );
}

function History({ vm, onAll }: { vm: H2HVM; onAll: () => void }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Split
          value={vm.small ? String(vm.aW) : vm.aPct + '%'}
          label={vm.meName}
          bg={palette.lime}
        />
        <Split value={String(vm.total)} label={vm.totalWord} bg={palette.cream} />
        <Split
          value={vm.small ? String(vm.bW) : vm.bPct + '%'}
          label={vm.rvName}
          bg={palette.lilac}
        />
      </View>
      {vm.chart.length ? (
        <MeetingsChart bars={vm.chart} aria={vm.chartAria} meName={vm.meName} rvName={vm.rvName} />
      ) : null}
      <Txt s={13} lh={1.4} c={colors.text.onDarkSecondary}>
        {vm.together}
      </Txt>
      <PressScale
        kind="button"
        accessibilityRole="button"
        accessibilityLabel={vm.allLabel}
        onPress={onAll}
        style={{
          minHeight: 49,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 4,
        }}
      >
        <Txt w={700} s={14} c={palette.cream}>
          {vm.allLabel}
        </Txt>
        <Icon name="chevron" size={19} color={palette.cream} />
      </PressScale>
    </View>
  );
}

/** 06 · Cara a cara: póster coral inmersivo (sin barra inferior) dentro de la pestaña Grupos. */
export function H2HScreen() {
  const params = useLocalSearchParams<{ rival?: string; group?: string; from?: string }>();
  const { actions } = usePunto();
  const c = useCtx();
  const [rival, setRival] = useState<string | null>(params.rival ?? null);
  const [groupId, setGroupId] = useState<string | null>(
    () =>
      params.group ??
      (params.rival ? defaultH2HGroup(c, params.rival) : (c.myGroups[0]?.id ?? null)),
  );
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [share, setShare] = useState(false);
  const openAfterClose = useRef<string | null>(null);
  const vm = useMemo(() => h2hVM(c, groupId, rival), [c, groupId, rival]);
  const top = useTopInset(54);
  const insets = useSafeAreaInsets();

  const back = () => {
    if (params.from === 'home') router.navigate('/');
    else if (params.from === 'profile') router.navigate('/profile');
    else goBack();
  };
  const canShare = !!vm && vm.total > 0;

  const pickGroup = (id: string) => {
    setSheet(null);
    if (id === groupId) return;
    TICK();
    const g = c.gById(id);
    // Un rival que no está en el grupo nuevo se descarta (el VM toma el primero disponible).
    if (rival && g && g.memberIds.indexOf(rival) < 0) setRival(null);
    setGroupId(id);
  };
  const pickRival = (id: string) => {
    setSheet(null);
    if (id === vm?.rivalId) return;
    TICK();
    setRival(id);
  };

  const content = () => {
    if (!vm)
      return (
        <EmptyState
          tone="dark"
          card={false}
          title="Sin rivales todavía."
          text="Los cara a cara aparecen cuando juegues partidos en un grupo."
          style={{ paddingTop: 40, gap: 12 }}
        />
      );
    if (vm.noRivals)
      return (
        <EmptyState
          tone="dark"
          card={false}
          titleSize={26}
          title={vm.title}
          text={vm.emptyText}
          art={<CourtArt variant="h2h" />}
          center
          style={{ alignItems: 'center', paddingVertical: 24 }}
        />
      );
    return (
      <View style={{ gap: 12 }}>
        <DuelPoster
          vm={vm}
          animated
          rivalLabel={vm.rivalLabel}
          onPickRival={vm.rivals.length > 1 ? () => setSheet('rival') : undefined}
        />
        {vm.rvGuest ? (
          <View style={{ alignSelf: 'center' }}>
            <GuestTag onDark />
          </View>
        ) : null}
        {vm.hasHistory ? <History vm={vm} onAll={() => setSheet('all')} /> : null}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.navy }}>
      <View
        style={{
          paddingTop: top - 6,
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <HeaderButton label="Volver" icon="back" onPress={back} />
        <Txt accessibilityRole="header" d w={700} s={19} tr={-0.035} c={palette.cream}>
          Cara a cara
        </Txt>
        <HeaderButton
          label="Compartir cara a cara"
          icon="share"
          disabled={!canShare}
          onPress={() => setShare(true)}
        />
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 16) + 24,
          gap: 6,
        }}
      >
        {vm ? (
          vm.groups.length > 1 ? (
            <PressScale
              kind="button"
              haptic="L"
              accessibilityRole="button"
              accessibilityLabel={vm.groupLabel}
              onPress={() => setSheet('group')}
              style={{
                alignSelf: 'center',
                minHeight: 44,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 8,
              }}
            >
              <Txt w={700} s={14} c={colors.text.onDarkSecondary}>
                {vm.groupName}
              </Txt>
              <Icon name="down" size={16} color={colors.text.onDarkSecondary} />
            </PressScale>
          ) : (
            <View style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}>
              <Txt w={700} s={14} c={colors.text.onDarkSecondary}>
                {vm.groupName}
              </Txt>
            </View>
          )
        ) : null}
        {content()}
      </ScrollView>

      {vm ? (
        <>
          <BottomSheet
            visible={sheet === 'group'}
            title="Elegí el grupo"
            onClose={() => setSheet(null)}
          >
            <View accessibilityRole="radiogroup" accessibilityLabel="Grupo de la comparación">
              {vm.groups.map((g) => (
                <Option
                  key={g.id}
                  label={g.name}
                  selected={g.selected}
                  onPress={() => pickGroup(g.id)}
                />
              ))}
            </View>
          </BottomSheet>
          <BottomSheet
            visible={sheet === 'rival'}
            title={vm.meName + ' contra'}
            onClose={() => setSheet(null)}
          >
            <View accessibilityRole="radiogroup" accessibilityLabel="Elegí rival">
              {vm.rivals.map((r) => (
                <Option
                  key={r.id}
                  label={r.name}
                  av={r.av}
                  selected={r.selected}
                  onPress={() => pickRival(r.id)}
                >
                  {r.guest ? <GuestTag /> : null}
                </Option>
              ))}
            </View>
          </BottomSheet>
          <BottomSheet
            visible={sheet === 'all'}
            title={vm.allTitle}
            onClose={() => setSheet(null)}
            onDismissed={() => {
              const id = openAfterClose.current;
              openAfterClose.current = null;
              if (id) actions.openMatch(id);
            }}
          >
            {vm.meetings.map((m) => (
              <Pressable
                key={m.matchId}
                accessibilityRole="button"
                accessibilityLabel={m.aria}
                onPress={() => {
                  openAfterClose.current = m.matchId;
                  setSheet(null);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 60,
                  borderBottomWidth: 1,
                  borderBottomColor: palette.creamLine,
                }}
              >
                <View
                  style={{
                    maxWidth: '40%',
                    paddingVertical: 4,
                    paddingHorizontal: 8,
                    borderRadius: 8,
                    backgroundColor: m.meWon ? palette.lime : palette.lilac,
                  }}
                >
                  <Txt w={700} s={12} align="center" numberOfLines={2}>
                    {'Ganó ' + m.who}
                  </Txt>
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Txt w={600} s={14} numberOfLines={1}>
                    {m.pairs}
                  </Txt>
                  <Txt s={12} c={colors.text.onLightSecondary}>
                    {m.date}
                  </Txt>
                </View>
                <Txt d w={700} s={13} num>
                  {m.score}
                </Txt>
              </Pressable>
            ))}
            <Txt s={13} c={colors.text.onLightSecondary}>
              Marcador desde el lado de {vm.meName}.
            </Txt>
          </BottomSheet>
          <ShareCardSheet
            visible={share && canShare}
            title="Compartir cara a cara"
            onClose={() => setShare(false)}
            card={{
              ...shareCardTheme.h2h,
              kicker: vm.share.kicker,
              big: [vm.share.big],
              size: 96,
              line: vm.share.line,
              text: vm.share.text,
            }}
            renderCard={() => <DuelPoster vm={vm} variant="share" />}
          />
        </>
      ) : null}
    </View>
  );
}
