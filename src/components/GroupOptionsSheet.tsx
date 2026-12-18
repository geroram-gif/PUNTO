import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { plural } from '@/lib/format';
import type { Group } from '@/lib/stats';
import { usePunto } from '@/lib/store';
import { toRemoteError } from '@/lib/supabase/errors';
import { colors, layout, palette, protoColors } from '@/theme';

import { BottomSheet } from './BottomSheet';
import { GroupBadge } from './GroupCard';
import { AVISO, Button, ERROR, Icon, TICK, Txt, useAnnounce } from './ui';

type Step = 'menu' | 'leave';

const card = {
  backgroundColor: palette.white,
  borderWidth: 1,
  borderColor: palette.creamLine,
  borderRadius: 16,
  paddingVertical: 4,
  paddingHorizontal: 16,
} as const;

const rowStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  minHeight: 52,
  borderBottomWidth: 1,
  borderBottomColor: protoColors.creamRule,
} as const;

/** Opciones del grupo actual: invitar, cambiar/crear grupo y salir del grupo con confirmación. */
export function GroupOptionsSheet({
  visible,
  groupId,
  groupName,
  isOnlyAdmin,
  canSwitchGroup,
  onInvite,
  onSwitchGroup,
  onLeft,
  onClose,
}: {
  visible: boolean;
  groupId: string;
  groupName: string;
  isOnlyAdmin: boolean;
  canSwitchGroup: boolean;
  onInvite: () => void;
  onSwitchGroup: () => void;
  onLeft: () => void;
  onClose: () => void;
}) {
  const { actions, isRemote } = usePunto();
  const [step, setStep] = useState<Step>('menu');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useAnnounce(error);

  const close = () => {
    setStep('menu');
    setError('');
    onClose();
  };

  const leave = async () => {
    setBusy(true);
    setError('');
    try {
      await actions.leaveGroup(groupId);
      setStep('menu');
      onClose();
      onLeft();
      actions.showToast(`Saliste de ${groupName}.`);
    } catch (e) {
      ERROR();
      setError(toRemoteError(e).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      title={step === 'leave' ? `¿Salir de ${groupName}?` : 'Opciones del grupo'}
      onClose={close}
    >
      {step === 'menu' ? (
        <View style={card}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Invitar al grupo"
            onPress={() => {
              close();
              onInvite();
            }}
            style={rowStyle}
          >
            <Txt w={500} s={15}>
              Invitar al grupo
            </Txt>
            <Icon name="chevron" size={18} color={palette.navy} />
          </Pressable>
          {canSwitchGroup ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cambiar de grupo"
              onPress={() => {
                close();
                onSwitchGroup();
              }}
              style={rowStyle}
            >
              <Txt w={500} s={15}>
                Cambiar de grupo
              </Txt>
              <Icon name="chevron" size={18} color={palette.navy} />
            </Pressable>
          ) : null}
          {isRemote ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Crear un grupo"
                onPress={() => {
                  close();
                  router.push('/group/new' as Href);
                }}
                style={rowStyle}
              >
                <Txt w={500} s={15}>
                  Crear un grupo
                </Txt>
                <Icon name="chevron" size={18} color={palette.navy} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tengo una invitación"
                onPress={() => {
                  close();
                  router.push('/join' as Href);
                }}
                style={rowStyle}
              >
                <Txt w={500} s={15}>
                  Tengo una invitación
                </Txt>
                <Icon name="chevron" size={18} color={palette.navy} />
              </Pressable>
            </>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Salir del grupo"
            onPress={() => {
              AVISO();
              setStep('leave');
            }}
            style={[rowStyle, { borderBottomWidth: 0 }]}
          >
            <Txt w={700} s={15}>
              Salir del grupo
            </Txt>
            <Icon name="chevron" size={18} color={palette.navy} />
          </Pressable>
        </View>
      ) : (
        <>
          <Txt s={15} lh={1.45} c={colors.text.onLightSecondary}>
            Vas a dejar de ver este grupo y su ranking. Los partidos que ya jugaste quedan en el
            historial del grupo.
            {isOnlyAdmin
              ? ' Como sos el único admin, la administración pasa automáticamente a otro integrante con cuenta.'
              : ''}
          </Txt>
          {error ? (
            <Txt accessibilityRole="alert" w={600} s={14}>
              {error}
            </Txt>
          ) : null}
          <Button
            label="Sí, salir del grupo"
            tone="dark"
            loading={busy}
            disabled={busy}
            onPress={() => void leave()}
          />
          <Button
            label="Cancelar"
            tone="outline"
            height={50}
            disabled={busy}
            onPress={() => {
              setError('');
              setStep('menu');
            }}
          />
        </>
      )}
    </BottomSheet>
  );
}

/** Selector rápido para pasar de un grupo a otro sin volver a Inicio. */
export function GroupSwitcherSheet({
  visible,
  groups,
  currentId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  groups: Group[];
  currentId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { isRemote } = usePunto();
  return (
    <BottomSheet visible={visible} title="Tus grupos" onClose={onClose}>
      <View style={card}>
        {groups.map((g, i) => {
          const active = g.id === currentId;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${g.name}, ${plural(g.memberIds.length, 'integrante', 'integrantes')}`}
              onPress={() => {
                if (!active) TICK();
                onSelect(g.id);
                onClose();
              }}
              style={[
                rowStyle,
                {
                  minHeight: Math.max(layout.minTouch, 56),
                  borderBottomWidth: i === groups.length - 1 ? 0 : 1,
                },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <GroupBadge ini={g.initials} bg={g.color} size={36} fontSize={13} r={10} />
                <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
                  <Txt w={active ? 700 : 600} s={15} ell>
                    {g.name}
                  </Txt>
                  <Txt s={12} c={colors.text.onLightSecondary}>
                    {plural(g.memberIds.length, 'integrante', 'integrantes')}
                  </Txt>
                </View>
              </View>
              {active ? <Icon name="check" size={18} color={palette.navy} /> : null}
            </Pressable>
          );
        })}
      </View>
      {isRemote ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            label="Crear grupo"
            tone="dark"
            height={50}
            size={15}
            style={{ flex: 1 }}
            onPress={() => {
              onClose();
              router.push('/group/new' as Href);
            }}
          />
          <Button
            label="Invitación"
            tone="outline"
            height={50}
            size={15}
            style={{ flex: 1 }}
            onPress={() => {
              onClose();
              router.push('/join' as Href);
            }}
          />
        </View>
      ) : null}
    </BottomSheet>
  );
}
