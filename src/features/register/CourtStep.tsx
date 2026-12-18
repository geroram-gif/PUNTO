import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';

import { GuestPlayerForm } from '@/components/GuestPlayerForm';
import { PlayerSelector } from '@/components/PlayerSelector';
import { slotCenter, TeamAssignment, type SlotSignals } from '@/components/TeamAssignment';
import { AVISO, Icon, L, Txt, useReduceMotion } from '@/components/ui';
import type { PlayerId } from '@/lib/stats';
import type { Draft } from '@/lib/store';
import { palette, protoColors, radius } from '@/theme';

import { centerOf, measureIn, PlayerFlight, type Flight, type ViewNode } from './PlayerFlight';
import { pickOutcome, STEP_TITLES, type RegisterVM } from './vm';

const AV = 45;
const NONE: SlotSignals = { hidden: false, popKey: 0, flashKey: 0 };

/** Vuelo pedido: `ready` llega cuando se pudieron medir origen y destino. */
interface InFlight {
  key: number;
  slot: number;
  signal: number;
  ready: Flight | null;
}

export interface CourtStepProps {
  vm: RegisterVM;
  draft: Draft;
  /** Cambia cuando empieza un scroll: el vuelo en curso se cancela. */
  scrollSignal: number;
  onPick: (id: PlayerId) => void;
  onClear: (i: number) => void;
  onToggleGuest: () => void;
  onGuestName: (v: string) => void;
  /** Suma el invitado y devuelve la plaza que ocupó (null si falló o no había lugar). */
  onAddGuest: () => Promise<number | null>;
}

function Dots({ filled }: { filled: number }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ flexDirection: 'row', gap: 6 }}
    >
      {[0, 1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            borderWidth: 1.5,
            borderColor: palette.navy,
            backgroundColor: i < filled ? palette.navy : 'transparent',
          }}
        />
      ))}
    </View>
  );
}

/** Paso 2 · Cancha y cuatro jugadores. Sin avance automático al completar el cuarto. */
export function CourtStep({
  vm,
  draft,
  scrollSignal,
  onPick,
  onClear,
  onToggleGuest,
  onGuestName,
  onAddGuest,
}: CourtStepProps) {
  const reduce = useReduceMotion();
  const container = useRef<ViewNode>(null);
  const court = useRef<ViewNode>(null);
  const cells = useRef(new Map<string, ViewNode | null>());
  /**
   * Vuelo en curso. Vale solo mientras no hubo scroll desde que empezó (`signal`): un scroll lo
   * deja vencido, el clon se desmonta y la plaza muestra su valor real.
   */
  const [flight, setFlight] = useState<InFlight | null>(null);
  const seq = useRef(0);
  const alive = useRef(true);
  const [signals, setSignals] = useState<Record<number, SlotSignals>>({});

  useEffect(
    () => () => {
      alive.current = false;
    },
    [],
  );

  const active = flight && flight.signal === scrollSignal ? flight : null;

  const pop = useCallback(
    (i: number) =>
      setSignals((all) => {
        const s = all[i] ?? NONE;
        return { ...all, [i]: { ...s, popKey: s.popKey + 1 } };
      }),
    [],
  );
  const flash = (i: number) =>
    setSignals((all) => {
      const s = all[i] ?? NONE;
      return { ...all, [i]: { ...s, flashKey: s.flashKey + 1 } };
    });

  const onLand = useCallback(
    (key: number, slot: number) => {
      setFlight((f) => (f && f.key === key ? null : f));
      pop(slot);
    },
    [pop],
  );

  const fly = async (id: PlayerId, slot: number) => {
    const token = ++seq.current;
    setFlight({ key: token, slot, signal: scrollSignal, ready: null });
    const [cell, courtBox] = await Promise.all([
      measureIn(cells.current.get(id) ?? null, container),
      measureIn(court.current, container),
    ]);
    if (!alive.current || token !== seq.current) return;
    const item = vm.picker.find((p) => p.id === id);
    if (!cell || !courtBox || !item) {
      setFlight((f) => (f && f.key === token ? null : f));
      pop(slot);
      return;
    }
    const local = slotCenter(slot, courtBox.width, courtBox.height);
    const ready: Flight = {
      key: token,
      slot,
      av: item.av,
      from: centerOf(cell),
      to: { x: courtBox.x + local.x, y: courtBox.y + local.y },
      size: AV,
    };
    setFlight((f) => (f && f.key === token ? { ...f, ready } : f));
  };

  const pick = (id: PlayerId) => {
    const outcome = pickOutcome(draft, id);
    if (outcome !== 'assign') {
      AVISO();
      if (outcome === 'duplicate') flash(draft.slots.indexOf(id));
      onPick(id);
      return;
    }
    const slot = draft.slots.indexOf(null);
    L();
    onPick(id);
    const name = vm.picker.find((p) => p.id === id)?.name ?? '';
    AccessibilityInfo.announceForAccessibility(
      name + ', pareja ' + (slot < 2 ? 'A' : 'B') + '. ' + (vm.filled + 1) + ' de 4',
    );
    if (reduce) return;
    void fly(id, slot);
  };

  const clear = (i: number) => {
    // Tocar otra plaza durante el vuelo lo cancela y revela el valor real.
    seq.current++;
    setFlight(null);
    onClear(i);
  };

  const slotSignals: Record<number, SlotSignals> = {};
  for (const i of [0, 1, 2, 3])
    slotSignals[i] = { ...(signals[i] ?? NONE), hidden: active?.slot === i };

  const addGuest = async () => {
    const slot = await onAddGuest();
    if (slot === null || !alive.current) return;
    L();
    pop(slot);
  };

  return (
    <View ref={container} collapsable={false} style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt accessibilityRole="header" d w={800} s={28} tr={-0.03}>
          {STEP_TITLES[2]}
        </Txt>
        <Dots filled={vm.filled} />
      </View>
      <View ref={court} collapsable={false}>
        <TeamAssignment slots={vm.slots} signals={slotSignals} onRemove={clear} />
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 44,
        }}
      >
        <Txt accessibilityRole="header" d w={700} s={18}>
          Jugadores
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          {vm.playersOk ? <Icon name="check" size={16} color={palette.navy} stroke={2.5} /> : null}
          <Txt accessibilityLiveRegion="polite" w={700} s={14} num>
            {vm.courtMessage}
          </Txt>
        </View>
      </View>
      <PlayerSelector
        picker={vm.picker}
        guestOpen={draft.addingGuest}
        cellRef={(id) => (node: ViewNode | null) => {
          cells.current.set(id, node);
        }}
        onPick={pick}
        onToggleGuest={onToggleGuest}
      />
      {draft.addingGuest ? (
        <GuestPlayerForm
          name={draft.guestName}
          error={draft.guestErr}
          onChange={onGuestName}
          onSubmit={() => void addGuest()}
        />
      ) : null}
      {draft.notice ? (
        <View
          accessibilityLiveRegion="polite"
          style={{
            flexDirection: 'row',
            gap: 8,
            alignItems: 'flex-start',
            backgroundColor: palette.cream2,
            borderWidth: 1,
            borderColor: protoColors.creamEdge,
            borderRadius: radius.input,
            paddingVertical: 10,
            paddingHorizontal: 12,
          }}
        >
          <Icon name="info" size={18} color={palette.navy} stroke={1.75} />
          <Txt s={14} lh={1.4} style={{ flex: 1 }}>
            {draft.notice}
          </Txt>
        </View>
      ) : null}
      <PlayerFlight flight={active?.ready ?? null} onLand={onLand} />
    </View>
  );
}
