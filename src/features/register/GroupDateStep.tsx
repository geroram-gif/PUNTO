import DateTimePicker from '@react-native-community/datetimepicker';
import { View } from 'react-native';

import { GroupBadge } from '@/components/GroupCard';
import { Icon, Label, PressScale, Txt } from '@/components/ui';
import type { GroupId, ISODate } from '@/lib/stats';
import type { Draft } from '@/lib/store';
import { colors, palette, protoColors, radius } from '@/theme';

import { STEP_TITLES, type RegisterVM } from './vm';

const toLocalDate = (iso: string) => {
  const p = iso.split('-');
  return new Date(+p[0], +p[1] - 1, +p[2]);
};
const toISO = (d: Date) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');

function Chip({
  label,
  selected,
  onPress,
  disabled,
  badge,
  flex,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  badge?: { ini: string; bg: string };
  flex?: boolean;
}) {
  return (
    <PressScale
      kind="button"
      haptic={false}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={{
        flex: flex ? 1 : undefined,
        minHeight: 48,
        paddingLeft: badge ? 7 : 12,
        paddingRight: badge ? 16 : 12,
        borderRadius: radius.chip,
        borderWidth: 1.5,
        borderColor: selected ? palette.navy : protoColors.creamEdge,
        backgroundColor: selected ? palette.navy : palette.white,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {badge ? <GroupBadge ini={badge.ini} bg={badge.bg} size={32} fontSize={11} r={10} /> : null}
      <Txt w={600} s={15} c={selected ? palette.cream : palette.navy}>
        {label}
      </Txt>
      {disabled ? <Icon name="lock" size={14} color={palette.slate} /> : null}
    </PressScale>
  );
}

/** Paso 1 · Grupo y fecha. En una corrección el grupo queda bloqueado. */
export function GroupDateStep({
  vm,
  draft,
  today,
  onSelectGroup,
  onSelectDate,
  onPickDate,
}: {
  vm: RegisterVM;
  draft: Draft;
  today: ISODate;
  onSelectGroup: (id: GroupId) => void;
  onSelectDate: (mode: Draft['dateMode']) => void;
  onPickDate: (iso: ISODate) => void;
}) {
  return (
    <View style={{ gap: 24 }}>
      <Txt accessibilityRole="header" d w={800} s={28} tr={-0.03}>
        {STEP_TITLES[1]}
      </Txt>
      <View style={{ gap: 10 }}>
        <Label c={colors.text.onLightSecondary}>Grupo</Label>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Grupo"
          style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}
        >
          {vm.groups.map((g) => (
            <Chip
              key={g.id}
              label={g.name}
              selected={g.selected}
              disabled={g.locked}
              badge={{ ini: g.ini, bg: g.bg }}
              onPress={() => onSelectGroup(g.id)}
            />
          ))}
        </View>
        {vm.editing ? (
          <Txt s={13} c={colors.text.onLightSecondary}>
            Un partido corregido se queda en su grupo.
          </Txt>
        ) : null}
      </View>
      <View style={{ gap: 10 }}>
        <Label c={colors.text.onLightSecondary}>Fecha</Label>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Fecha del partido"
          style={{ flexDirection: 'row', gap: 8 }}
        >
          {vm.dates.map((d) => (
            <Chip
              key={d.mode}
              flex
              label={d.label}
              selected={d.selected}
              onPress={() => onSelectDate(d.mode)}
            />
          ))}
        </View>
        {vm.showDateInput ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              backgroundColor: palette.white,
              borderWidth: 1,
              borderColor: protoColors.creamEdge,
              borderRadius: radius.input,
              paddingVertical: 6,
              paddingRight: 6,
              paddingLeft: 14,
            }}
          >
            <Txt w={600} s={14}>
              Fecha del partido
            </Txt>
            <DateTimePicker
              accessibilityLabel="Fecha del partido"
              mode="date"
              display="compact"
              value={toLocalDate(draft.date)}
              maximumDate={toLocalDate(today)}
              locale="es-AR"
              onChange={(_, d) => {
                if (!d) return;
                const v = toISO(d);
                if (v <= today) onPickDate(v);
              }}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
