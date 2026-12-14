import { Pressable, View } from 'react-native';

import type { GroupTab, GroupVM } from '@/features/group/vm';
import { GROUP_TABS } from '@/features/group/vm';
import { colors, palette, radius } from '@/theme';

import { GroupBadge } from './GroupCard';
import { MemberStack } from './MemberStack';
import { SectionTabs } from './SectionTabs';
import { Icon, Txt, useTopInset } from './ui';

/** Encabezado navy del grupo: volver, selector de grupo, opciones, miembros, invitar y pestañas. */
export function GroupHeader({
  g,
  tab,
  onTab,
  onBack,
  onInvite,
  onOptions,
  onSwitchGroup,
  canSwitchGroup = false,
}: {
  g: GroupVM;
  tab: GroupTab;
  onTab: (t: GroupTab) => void;
  onBack: () => void;
  onInvite: () => void;
  onOptions?: () => void;
  onSwitchGroup?: () => void;
  canSwitchGroup?: boolean;
}) {
  const top = useTopInset();
  const titleBlock = (
    <>
      <GroupBadge ini={g.ini} bg={g.bg} size={44} fontSize={16} r={radius.groupBadge} />
      <View style={{ flex: 1, minWidth: 0, gap: 2, paddingLeft: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Txt
            accessibilityRole="header"
            d
            w={800}
            s={22}
            lh={1.15}
            tr={-0.02}
            c={palette.cream}
            ell
            style={{ flexShrink: 1 }}
          >
            {g.name}
          </Txt>
          {canSwitchGroup ? (
            <View style={{ transform: [{ rotate: '90deg' }], marginTop: 2 }}>
              <Icon name="chevron" size={16} color={colors.text.onDarkSecondary} />
            </View>
          ) : null}
        </View>
        <Txt s={13} c={colors.text.onDarkSecondary} ell>
          {g.meta}
        </Txt>
      </View>
    </>
  );

  return (
    <View
      style={{
        backgroundColor: palette.navy,
        paddingTop: top,
        paddingHorizontal: 16,
        paddingBottom: 14,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={{
            width: 44,
            height: 44,
            marginLeft: -8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="back" color={palette.cream} />
        </Pressable>
        {canSwitchGroup && onSwitchGroup ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${g.name}. Cambiar de grupo`}
            onPress={onSwitchGroup}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {titleBlock}
          </Pressable>
        ) : (
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {titleBlock}
          </View>
        )}
        {onOptions ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Opciones del grupo"
            onPress={onOptions}
            style={{
              width: 44,
              height: 44,
              marginRight: -8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="settings" size={22} color={palette.cream} stroke={1.75} />
          </Pressable>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <MemberStack stack={g.stack} more={g.more} aria={g.membersAria} />
        <Txt s={13} c={colors.text.onDarkSecondary} ell style={{ flex: 1, paddingLeft: 8 }}>
          {g.guestsLabel}
        </Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Invitar"
          accessibilityHint="Abre la invitación del grupo"
          onPress={onInvite}
          style={{
            height: 44,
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
        </Pressable>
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
