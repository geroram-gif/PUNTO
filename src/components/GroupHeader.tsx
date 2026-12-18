import { View } from 'react-native';

import type { GroupTab, GroupVM } from '@/features/group/vm';
import { GROUP_TABS } from '@/features/group/vm';
import { colors, layout, palette, radius } from '@/theme';

import { GroupBadge } from './GroupCard';
import { MemberStack } from './MemberStack';
import { SectionTabs } from './SectionTabs';
import { Icon, PressScale, Txt, useTopInset } from './ui';

const TOOL = layout.minTouch;

/**
 * Encabezado navy del grupo. Herramientas arriba a la derecha (Invitar y engranaje, 44×44
 * cada una), el nombre completo debajo (multilínea, con chevrón si hay más de un grupo),
 * los integrantes apilados con sus recuentos y las cuatro secciones.
 */
export function GroupHeader({
  g,
  tab,
  onTab,
  onInvite,
  onOptions,
  onSwitchGroup,
  canSwitchGroup = false,
}: {
  g: GroupVM;
  tab: GroupTab;
  onTab: (t: GroupTab) => void;
  onInvite: () => void;
  onOptions?: () => void;
  onSwitchGroup?: () => void;
  canSwitchGroup?: boolean;
}) {
  const top = useTopInset();
  const name = (
    <Txt accessibilityRole="header" d w={800} s={26} lh={1.15} tr={-0.02} c={palette.cream}>
      {g.name}
    </Txt>
  );

  return (
    <View
      style={{
        backgroundColor: palette.navy,
        paddingTop: top,
        paddingHorizontal: 20,
        paddingBottom: 14,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: TOOL }}>
        <GroupBadge ini={g.ini} bg={g.bg} size={40} fontSize={15} r={radius.groupBadge} />
        <View style={{ flex: 1 }} />
        <PressScale
          kind="button"
          accessibilityRole="button"
          accessibilityLabel="Invitar"
          accessibilityHint="Abre la invitación del grupo"
          onPress={onInvite}
          style={{
            height: TOOL,
            paddingLeft: 12,
            paddingRight: 16,
            borderRadius: radius.chip,
            borderWidth: 1.5,
            borderColor: palette.cream,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Icon name="invite" size={18} color={palette.cream} />
          <Txt w={600} s={15} c={palette.cream}>
            Invitar
          </Txt>
        </PressScale>
        {onOptions ? (
          <PressScale
            kind="button"
            accessibilityRole="button"
            accessibilityLabel="Opciones del grupo"
            accessibilityHint={'Opciones de ' + g.name}
            onPress={onOptions}
            style={{
              width: TOOL,
              height: TOOL,
              marginRight: -8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="settings" size={24} color={palette.cream} />
          </PressScale>
        ) : null}
      </View>

      {canSwitchGroup && onSwitchGroup ? (
        <PressScale
          kind="card"
          haptic="L"
          accessibilityRole="button"
          accessibilityLabel={'Cambiar de grupo. Actual, ' + g.name}
          onPress={onSwitchGroup}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: TOOL }}
        >
          <View style={{ flexShrink: 1 }}>{name}</View>
          <View style={{ transform: [{ rotate: '90deg' }] }}>
            <Icon name="chevron" size={18} color={palette.cream} />
          </View>
        </PressScale>
      ) : (
        <View style={{ minHeight: TOOL, justifyContent: 'center' }}>{name}</View>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <MemberStack stack={g.stack} more={g.more} aria={g.membersAria} />
        <View style={{ flex: 1, minWidth: 0, paddingLeft: 6 }}>
          <Txt s={13} c={palette.cream} num>
            {g.meta}
          </Txt>
          <Txt s={13} c={colors.text.onDarkSecondary}>
            {g.guestsLabel}
          </Txt>
        </View>
      </View>
      <SectionTabs
        tabs={GROUP_TABS}
        value={tab}
        onChange={onTab}
        accessibilityLabel="Secciones del grupo"
      />
    </View>
  );
}
