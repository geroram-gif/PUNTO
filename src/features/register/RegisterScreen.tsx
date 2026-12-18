import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, {
  ReduceMotion,
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/BottomSheet';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { MatchSummary } from '@/components/MatchSummary';
import {
  AVISO,
  Button,
  ERROR,
  Icon,
  OK,
  TICK,
  Txt,
  useAnnounce,
  useReduceMotion,
  useTopInset,
} from '@/components/ui';
import type { GroupId, PlayerId } from '@/lib/stats';
import { blankDraft, usePunto, type Draft } from '@/lib/store';
import { toRemoteError } from '@/lib/supabase/errors';
import { colors, palette, protoColors } from '@/theme';
import { stepSpring, T, timings } from '@/theme/motion';

import { markCelebration } from '../result/celebration';
import { useCtx } from '../useCtx';
import { CourtStep } from './CourtStep';
import { GroupDateStep } from './GroupDateStep';
import { ScoreStep } from './ScoreStep';
import {
  bumpScore,
  clearSlot,
  draftFromMatch,
  groupChangeLosesData,
  guestError,
  invertSet,
  isDirty,
  pickPlayer,
  registerVM,
  selectDate,
  selectGroup,
  setFormat,
  setScore,
  STEP_TITLES,
  type WizardStep,
} from './vm';

/** Mientras dura el deslizamiento entre pasos se ignora un segundo avance. */
const STEP_LOCK_MS = 420;

/** Deslizamiento entre pasos: resorte S(29, 320, .86) sin rebote, invertido al volver. */
const slide = <B extends typeof SlideInRight | typeof SlideOutLeft>(b: B) =>
  b
    .springify()
    .damping(stepSpring.damping)
    .stiffness(stepSpring.stiffness)
    .mass(stepSpring.mass)
    .overshootClamping(1)
    .reduceMotion(ReduceMotion.System);
const ENTER_FORWARD = slide(SlideInRight);
const EXIT_FORWARD = slide(SlideOutLeft);
const ENTER_BACK = slide(SlideInLeft);
const EXIT_BACK = slide(SlideOutRight);

type Confirm = { kind: 'discard' } | { kind: 'group'; groupId: GroupId } | null;

function NoGroupYet({ isRemote, top }: { isRemote: boolean; top: number }) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.navy,
        paddingTop: top + 5,
        paddingHorizontal: 20,
        paddingBottom: 24,
        justifyContent: 'center',
      }}
    >
      <EmptyState
        tone="dark"
        card={false}
        titleSize={28}
        title="Primero, un grupo."
        text="Cada partido pertenece a un grupo. Cuando tengas uno, lo cargás desde acá en un toque."
      >
        {isRemote ? (
          <>
            <Button label="Crear un grupo" onPress={() => router.replace('/group/new' as Href)} />
            <Button
              label="Tengo una invitación"
              tone="outlineLight"
              onPress={() => router.replace('/join' as Href)}
            />
          </>
        ) : null}
        <Button
          label="Volver"
          tone="outlineLight"
          height={52}
          weight={600}
          onPress={() => router.back()}
        />
      </EmptyState>
    </View>
  );
}

function HeaderButton({
  icon,
  label,
  onPress,
}: {
  icon: 'back' | 'close';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} color={palette.navy} />
    </Pressable>
  );
}

function ProgressBar({ step }: { step: WizardStep }) {
  const reduce = useReduceMotion();
  const p = useSharedValue(step / 3);
  useEffect(() => {
    p.value = reduce ? step / 3 : withTiming(step / 3, T(timings.stepProgress));
  }, [step, reduce, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.value * 100}%` }));
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ height: 6, borderRadius: 10, backgroundColor: protoColors.navyTrack }}
    >
      <Animated.View
        style={[{ height: 6, borderRadius: 10, backgroundColor: palette.navy }, fill]}
      />
    </View>
  );
}

/**
 * 03 · Registrar partido (o corregir uno, con `?edit=<id>`). Un solo borrador en el padre y
 * tres pasos efímeros: grupo y fecha, cancha y jugadores, formato y sets. Se avanza con el
 * botón (nunca solo), se vuelve sin perder nada y al cerrar con cambios se confirma.
 */
export function RegisterScreen() {
  const { state, actions, today, isRemote } = usePunto();
  const c = useCtx();
  const params = useLocalSearchParams<{ group?: string; edit?: string }>();
  const editingId = params.edit ?? null;
  const top = useTopInset(54);
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();

  const [initial] = useState<Draft | null>(() => {
    if (editingId) return draftFromMatch(c, editingId);
    const valid = (id?: string | null) => (id && c.myGroups.some((g) => g.id === id) ? id : null);
    const gid = valid(params.group) ?? valid(state.groupId) ?? c.myGroups[0]?.id ?? null;
    return gid ? blankDraft(gid, today) : null;
  });
  const [draft, setDraft] = useState<Draft | null>(initial);
  const [step, setStep] = useState<WizardStep>(1);
  const [dir, setDir] = useState<1 | -1>(1);
  const [review, setReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<{ message: string; network: boolean } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [scrollSignal, setScrollSignal] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const lockUntil = useRef(0);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const vm = useMemo(() => registerVM(c, draft, !!editingId), [c, draft, editingId]);
  useAnnounce(vm ? 'Paso ' + step + ' de 3. ' + STEP_TITLES[step] : null);

  if (!vm || !draft || !initial) return <NoGroupYet isRemote={isRemote} top={top} />;

  const update = (f: (d: Draft) => Draft) => setDraft((d) => (d ? f(d) : d));
  /** Cambios de marcador y formato: pulso TICK solo si de verdad cambió algo. */
  const change = (f: (d: Draft) => Draft) => {
    const next = f(draft);
    if (next === draft) return;
    TICK();
    setDraft(next);
  };

  const goTo = (next: WizardStep) => {
    const now = Date.now();
    if (next === step || now < lockUntil.current) return;
    const d = next > step ? 1 : -1;
    TICK();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (reduce) {
      setDir(d);
      setStep(next);
      return;
    }
    lockUntil.current = now + STEP_LOCK_MS;
    // El panel saliente toma su salida del último render: primero la dirección, después el paso.
    setDir(d);
    requestAnimationFrame(() => {
      if (alive.current) setStep(next);
    });
  };

  const dirty = isDirty(draft, initial);
  const requestClose = () => {
    if (saving) return;
    if (!dirty) return router.back();
    AVISO();
    setConfirm({ kind: 'discard' });
  };

  const onSelectGroup = (gid: GroupId) => {
    if (gid === draft.groupId || vm.editing) return;
    if (groupChangeLosesData(draft)) {
      AVISO();
      setConfirm({ kind: 'group', groupId: gid });
      return;
    }
    TICK();
    update((d) => selectGroup(d, gid, false));
  };

  const addGuest = async (): Promise<number | null> => {
    const err = guestError(c, draft.groupId, draft.guestName);
    if (err) {
      update((d) => ({ ...d, guestErr: err }));
      return null;
    }
    const name = draft.guestName.trim();
    let id: PlayerId;
    try {
      id = await actions.addGuest(draft.groupId, name);
    } catch (e) {
      update((d) => ({ ...d, guestErr: toRemoteError(e).message }));
      return null;
    }
    const slot = draft.slots.indexOf(null);
    update((d) => {
      const slots = d.slots.slice();
      const idx = slots.indexOf(null);
      if (idx >= 0) slots[idx] = id;
      return { ...d, slots, addingGuest: false, guestName: '', guestErr: '', notice: '' };
    });
    const g = c.gById(draft.groupId);
    actions.showToast(name + ' se sumó a ' + (g ? c.gname(g) : '') + ' como invitado.');
    return slot >= 0 ? slot : null;
  };

  const confirmSave = async () => {
    if (saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      if (editingId) {
        await actions.editMatch(editingId, draft);
        OK();
        setReview(false);
        router.back();
        actions.showToast('Partido corregido. Ranking, rachas y duplas recalculados.');
      } else {
        const id = await actions.addMatch(draft);
        OK();
        markCelebration(id);
        setReview(false);
        router.replace(`/result/${id}` as Href);
      }
    } catch (e) {
      ERROR();
      const err = toRemoteError(e);
      setSaveError({ message: err.message, network: err.kind === 'network' });
    } finally {
      if (alive.current) setSaving(false);
    }
  };

  const confirmLabel = saving
    ? 'Guardando…'
    : saveError
      ? 'Reintentar'
      : editingId
        ? 'Guardar corrección'
        : 'Confirmar y guardar';

  const panel = () => {
    if (step === 1)
      return (
        <GroupDateStep
          vm={vm}
          draft={draft}
          today={today}
          onSelectGroup={onSelectGroup}
          onSelectDate={(mode) => change((d) => selectDate(d, mode, today))}
          onPickDate={(v) => update((x) => ({ ...x, date: v }))}
        />
      );
    if (step === 2)
      return (
        <CourtStep
          vm={vm}
          draft={draft}
          scrollSignal={scrollSignal}
          onPick={(id) => update((d) => pickPlayer(c, d, id))}
          onClear={(i) => update((d) => clearSlot(d, i))}
          onToggleGuest={() => update((d) => ({ ...d, addingGuest: !d.addingGuest, guestErr: '' }))}
          onGuestName={(v) => update((d) => ({ ...d, guestName: v, guestErr: '' }))}
          onAddGuest={addGuest}
        />
      );
    return (
      <ScoreStep
        vm={vm}
        onFormat={(f) => change((d) => setFormat(d, f))}
        onBump={(i, team, delta) => change((d) => bumpScore(d, i, team, delta))}
        onShortcut={(i, a, b) => change((d) => setScore(d, i, a, b))}
        onInvert={(i) => change((d) => invertSet(d, i))}
      />
    );
  };

  const footer = () => {
    if (step === 1)
      return <Button label="Elegir jugadores" height={56} size={17} onPress={() => goTo(2)} />;
    if (step === 2)
      return (
        <Button
          label="Seguir al resultado"
          tone={vm.playersOk ? 'primary' : 'disabled'}
          height={56}
          size={17}
          disabled={!vm.playersOk}
          onPress={() => goTo(3)}
        />
      );
    return (
      <>
        <Txt
          accessibilityLiveRegion="polite"
          accessibilityRole={vm.scoreHintKind === 'error' ? 'alert' : undefined}
          w={vm.scoreHintKind === 'todo' ? 500 : 700}
          s={14}
          lh={1.35}
          align="center"
          style={{ minHeight: 19 }}
        >
          {vm.scoreHint}
        </Txt>
        <Button
          label="Revisar partido"
          tone={vm.ok ? 'primary' : 'disabled'}
          height={56}
          size={17}
          disabled={!vm.ok}
          onPress={() => {
            setSaveError(null);
            setReview(true);
          }}
        />
      </>
    );
  };

  const currentGroup = vm.groups.find((g) => g.selected)?.name ?? '';
  const pendingGroup =
    confirm?.kind === 'group' ? vm.groups.find((g) => g.id === confirm.groupId) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: palette.cream }}>
      <StatusBar style="dark" />
      <View style={{ paddingTop: top - 6, paddingHorizontal: 16, gap: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 46,
          }}
        >
          {step > 1 ? (
            <HeaderButton
              icon="back"
              label={'Volver al paso ' + (step - 1)}
              onPress={() => goTo((step - 1) as WizardStep)}
            />
          ) : (
            <View style={{ width: 44 }} />
          )}
          <Txt accessibilityRole="header" d w={700} s={19} tr={-0.035}>
            {vm.title}
          </Txt>
          <HeaderButton icon="close" label="Cancelar" onPress={requestClose} />
        </View>
        <View
          accessible
          accessibilityLabel={'Paso ' + step + ' de 3. ' + vm.context}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            paddingHorizontal: 4,
          }}
        >
          <Txt w={700} s={13}>
            {'Paso ' + step + ' de 3'}
          </Txt>
          <Txt s={13} c={colors.text.onLightSecondary} numberOfLines={1} style={{ flexShrink: 1 }}>
            {vm.context}
          </Txt>
        </View>
        <View style={{ paddingHorizontal: 4 }}>
          <ProgressBar step={step} />
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => setScrollSignal((n) => n + 1)}
        contentContainerStyle={{ paddingTop: 20, paddingHorizontal: 20, paddingBottom: 24 }}
      >
        <Animated.View
          key={step}
          entering={reduce ? undefined : dir > 0 ? ENTER_FORWARD : ENTER_BACK}
          exiting={reduce ? undefined : dir > 0 ? EXIT_FORWARD : EXIT_BACK}
        >
          {panel()}
        </Animated.View>
      </ScrollView>

      <View
        style={{
          backgroundColor: palette.cream,
          borderTopWidth: 1,
          borderTopColor: palette.creamLine,
          paddingTop: 12,
          paddingHorizontal: 20,
          paddingBottom: Math.max(insets.bottom, 12),
          gap: 10,
        }}
      >
        {footer()}
      </View>

      <BottomSheet
        visible={review && !!vm.review}
        title="¿Está todo bien?"
        locked={saving}
        onClose={() => {
          setReview(false);
          setSaveError(null);
        }}
      >
        {vm.review ? (
          <>
            <MatchSummary
              meta={vm.review.meta}
              winLabel="GANAN"
              rows={[
                { name: vm.review.a, win: vm.review.winA, sets: vm.review.setsA },
                { name: vm.review.b, win: vm.review.winB, sets: vm.review.setsB },
              ]}
            />
            {saveError ? (
              <ErrorState message={saveError.network ? undefined : saveError.message} />
            ) : null}
            <Button
              label={confirmLabel}
              height={56}
              size={17}
              loading={saving}
              disabled={saving}
              onPress={() => void confirmSave()}
            />
            <Button
              label="Editar"
              tone="outline"
              height={50}
              disabled={saving}
              onPress={() => {
                setReview(false);
                setSaveError(null);
              }}
            />
          </>
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={confirm?.kind === 'discard'}
        title="¿Descartar el partido?"
        onClose={() => setConfirm(null)}
      >
        <Txt s={15} lh={1.4}>
          Lo que cargaste hasta ahora se pierde.
        </Txt>
        <Button label="Seguir cargando" tone="dark" onPress={() => setConfirm(null)} />
        <Button
          label="Descartar"
          tone="outline"
          height={50}
          onPress={() => {
            setConfirm(null);
            router.back();
          }}
        />
      </BottomSheet>

      <BottomSheet
        visible={confirm?.kind === 'group'}
        title="¿Cambiar de grupo?"
        onClose={() => setConfirm(null)}
      >
        <Txt s={15} lh={1.4}>
          Al cambiar de grupo se borran las parejas y el resultado.
        </Txt>
        <Button
          label={'Cambiar a ' + (pendingGroup?.name ?? 'otro grupo')}
          tone="dark"
          onPress={() => {
            if (confirm?.kind === 'group') {
              const gid = confirm.groupId;
              update((d) => selectGroup(d, gid, false));
            }
            setConfirm(null);
          }}
        />
        <Button
          label={'Seguir en ' + currentGroup}
          tone="outline"
          height={50}
          onPress={() => setConfirm(null)}
        />
      </BottomSheet>
    </View>
  );
}
