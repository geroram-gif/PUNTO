import { useState, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';

import { BottomSheet } from '@/components/BottomSheet';
import { ProvisionalBar } from '@/components/ProvisionalBar';
import {
  BouncingBalls,
  DotGrid,
  FadeUp,
  Label,
  PressScale,
  RollingNumber,
  Sparkline,
  TICK,
  Txt,
} from '@/components/ui';
import { colors, displayLineHeight, layout, palette, radius, timings } from '@/theme';

import { RECENT_WINDOW, type BentoVM, type BreakdownVM } from './vm';

const GAP = 10;
type Scope = 'total' | 'recent';

/**
 * Tablero del perfil (brand board) desde 5 partidos propios: victorias y partidos, tres
 * piezas crema, puesto contextual, racha de victorias y accesos. Siempre arranca en el
 * porcentaje global real; «Últimos 25 partidos» es una vista opcional desde el desglose.
 */
export function ProfileBento({
  b,
  breakdown,
  onOpenRank,
  onHistory,
  onRivals,
}: {
  b: BentoVM;
  breakdown: BreakdownVM;
  onOpenRank: (groupId: string) => void;
  onHistory: () => void;
  onRivals: () => void;
}) {
  const [sheet, setSheet] = useState(false);
  const [scope, setScope] = useState<Scope>('total');
  const recent = scope === 'recent' ? breakdown.recent : null;
  const pct = recent ? recent.pct : b.pct;
  const scopeLabel = recent ? 'Últimos ' + RECENT_WINDOW + ' partidos' : 'En total';
  let i = 0;

  return (
    <View style={{ gap: GAP }}>
      <FadeUp index={i++} style={{ flexDirection: 'row', gap: GAP }}>
        <PressScale
          kind="card"
          accessibilityRole="button"
          accessibilityLabel={
            recent
              ? pct +
                ' por ciento de victorias en los últimos ' +
                RECENT_WINDOW +
                ' partidos. Ver desglose.'
              : b.winAria
          }
          onPress={() => setSheet(true)}
          style={[tile(palette.lime), { minHeight: 170 }]}
        >
          <Label c={palette.navy}>Victorias</Label>
          <RollingNumber
            value={pct}
            suffix="%"
            s={56}
            lh={displayLineHeight.number}
            tr={-0.05}
            c={palette.navy}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          />
          <Txt w={600} s={13} c={palette.navy}>
            {scopeLabel}
          </Txt>
        </PressScale>
        <View
          accessible
          accessibilityLabel={b.pjAria}
          style={[tile(palette.lilac), { minHeight: 170 }]}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Label c={palette.navy}>Partidos</Label>
            <DotGrid size={34} color={palette.navy} />
          </View>
          <RollingNumber
            value={b.pj}
            s={56}
            lh={displayLineHeight.number}
            tr={-0.05}
            c={palette.navy}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
          />
          <Txt w={600} s={13} c={palette.navy}>
            En total
          </Txt>
        </View>
      </FadeUp>

      <FadeUp index={i++}>
        <View
          accessible
          accessibilityLabel={b.minisAria}
          style={{ flexDirection: 'row', gap: GAP }}
        >
          <Mini label="Ganados" value={b.g} />
          <Mini label="Perdidos" value={b.p} />
          <Mini label="Mejor racha" value={b.best} />
        </View>
      </FadeUp>

      {b.rank ? (
        <FadeUp index={i++}>
          <PressScale
            kind="card"
            accessibilityRole="button"
            accessibilityLabel={b.rank.aria}
            onPress={() => onOpenRank(b.rank!.groupId)}
            style={[tile(palette.navy2), { gap: 12 }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Txt w={600} s={13} c={colors.text.onDarkSecondary}>
                  {b.rank.groupName}
                </Txt>
                <Txt d w={800} s={32} lh={1.1} tr={-0.03} c={palette.cream} num>
                  {b.rank.label}
                </Txt>
              </View>
              {b.rank.points.length >= 2 ? <Sparkline positions={b.rank.points} /> : null}
            </View>
            {b.rank.provisional ? (
              <View style={{ gap: 6 }}>
                <ProvisionalBar played={b.rank.provisional.played} tone="dark" />
                <Txt s={13} c={colors.text.onDarkSecondary} num>
                  {b.rank.provisional.label}
                </Txt>
              </View>
            ) : b.rank.points.length >= 2 ? (
              <Txt s={12} c={colors.text.onDarkSecondary}>
                Puesto reconstruido con los integrantes actuales.
              </Txt>
            ) : null}
          </PressScale>
        </FadeUp>
      ) : null}

      {b.streak ? (
        <FadeUp index={i++}>
          <View
            accessible
            accessibilityLabel={b.streak.aria}
            style={[tile(palette.coral), { flexDirection: 'row', alignItems: 'center', gap: 8 }]}
          >
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              <Label c={palette.navy}>Racha de victorias</Label>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap' }}>
                <RollingNumber
                  value={b.streak.n}
                  duration={timings.counterStreak}
                  s={44}
                  lh={displayLineHeight.number}
                  tr={-0.04}
                  c={palette.navy}
                />
                <Txt d w={800} s={26} c={palette.navy}>
                  {' al hilo.'}
                </Txt>
              </View>
            </View>
            <BouncingBalls size={84} />
          </View>
        </FadeUp>
      ) : null}

      <FadeUp index={i++} style={{ flexDirection: 'row', gap: GAP }}>
        <QuickPill label="Historial" onPress={onHistory} hint="Todos tus partidos" />
        <QuickPill label="Rivales" onPress={onRivals} hint="Por rival y grupo" />
      </FadeUp>

      <BreakdownSheet
        visible={sheet}
        d={breakdown}
        scope={scope}
        onScope={(s) => {
          if (s !== scope) TICK();
          setScope(s);
        }}
        onClose={() => setSheet(false)}
      />
    </View>
  );
}

function tile(bg: string): ViewStyle {
  return {
    flex: 1,
    minWidth: 0,
    backgroundColor: bg,
    borderRadius: radius.postcard,
    padding: 16,
    justifyContent: 'space-between',
    gap: 8,
  };
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <View style={[tile(palette.cream), { padding: 14, minHeight: 96 }]}>
      <Txt w={600} s={12} c={colors.text.onLightSecondary}>
        {label}
      </Txt>
      <RollingNumber value={value} s={30} lh={displayLineHeight.number} tr={-0.03} />
    </View>
  );
}

export function QuickPill({
  label,
  hint,
  onPress,
}: {
  label: string;
  hint?: string;
  onPress: () => void;
}) {
  return (
    <PressScale
      kind="button"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={{
        flex: 1,
        height: 48,
        minHeight: layout.minTouch,
        borderRadius: radius.chip,
        borderWidth: 1.5,
        borderColor: palette.cream,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Txt w={600} s={15} c={palette.cream}>
        {label}
      </Txt>
    </PressScale>
  );
}

/** Desglose del balance: sets, mejor racha, racha actual (sobria) y alcance opcional. */
export function BreakdownSheet({
  visible,
  d,
  scope,
  onScope,
  onClose,
}: {
  visible: boolean;
  d: BreakdownVM;
  scope?: Scope;
  onScope?: (s: Scope) => void;
  onClose: () => void;
}) {
  const recent = scope === 'recent' && d.recent ? d.recent : null;
  return (
    <BottomSheet visible={visible} title="Tu balance" onClose={onClose}>
      {d.recent && onScope ? (
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
          <ScopeOption label="En total" on={scope !== 'recent'} onPress={() => onScope('total')} />
          <ScopeOption
            label={'Últimos ' + RECENT_WINDOW + ' partidos'}
            on={scope === 'recent'}
            onPress={() => onScope('recent')}
          />
        </View>
      ) : null}
      <Card>
        <Txt w={600} s={13} c={colors.text.onLightSecondary}>
          Victorias
        </Txt>
        <Txt d w={800} s={28} num>
          {recent ? recent.g + ' de ' + recent.n : d.g + ' de ' + d.pj}
        </Txt>
        <Txt s={13} c={colors.text.onLightSecondary}>
          {recent ? 'Últimos ' + RECENT_WINDOW + ' partidos' : 'En total'}
        </Txt>
      </Card>
      <Card accessibilityLabel={d.setsAria}>
        <Txt w={600} s={13} c={colors.text.onLightSecondary}>
          Sets
        </Txt>
        <Txt d w={800} s={28} num>
          {d.setsPct}%
        </Txt>
        <Txt s={13} c={colors.text.onLightSecondary} num>
          {d.setsW} ganados · {d.setsL} perdidos
        </Txt>
      </Card>
      <Card>
        <Txt w={600} s={15}>
          {d.bestLabel}
        </Txt>
        <Txt s={14} c={colors.text.onLightSecondary}>
          {d.currentLabel}
        </Txt>
      </Card>
    </BottomSheet>
  );
}

function ScopeOption({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <PressScale
      kind="button"
      haptic={false}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: layout.minTouch,
        borderRadius: radius.chip,
        borderWidth: 1.5,
        borderColor: palette.navy,
        backgroundColor: on ? palette.navy : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 10,
      }}
    >
      <Txt w={on ? 700 : 500} s={14} c={on ? palette.cream : palette.navy} align="center">
        {label}
      </Txt>
    </PressScale>
  );
}

function Card({
  children,
  accessibilityLabel,
}: {
  children: ReactNode;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      style={{
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.creamLine,
        borderRadius: radius.card,
        padding: 16,
        gap: 4,
      }}
    >
      {children}
    </View>
  );
}
