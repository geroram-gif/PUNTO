import { router, type Href } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, fontFamily, palette, radius, shadow, typography } from '@/theme';
import { springs, T, timings } from '@/theme/motion';

import { layoutOf, PressScale, SlidingPill, TICK, useReduceMotion, type PillLayout } from './ui';

/**
 * Barra inferior (prototipo: `data-component="AppTabBar"`). Superficie crema con esquinas
 * superiores de 26 pt. Inicio, Grupos y Perfil son pestañas con una pastilla navy que se
 * desliza detrás del ícono activo (pasa por detrás del + sin elegirlo) y rótulo persistente.
 * «Partido» no es una pantalla: es la única acción principal y abre el registro como modal.
 */

type RouteName = 'index' | 'groups' | 'profile';
type RouteItem = { kind: 'route'; route: RouteName; label: string };
type ActionItem = { kind: 'register'; label: string };

const HREF: Record<RouteName, Href> = { index: '/', groups: '/groups', profile: '/profile' };

const ITEMS: readonly (RouteItem | ActionItem)[] = [
  { kind: 'route', route: 'index', label: 'Inicio' },
  { kind: 'route', route: 'groups', label: 'Grupos' },
  { kind: 'register', label: 'Partido' },
  { kind: 'route', route: 'profile', label: 'Perfil' },
];

const PADDING_TOP = 8;
const ITEM_PAD = 2;
const ITEM_HEIGHT = 52;
const PILL = { width: 56, height: 32 } as const;
const ICON_SIZE = 24;

export type AppTabBarProps = BottomTabBarProps & {
  /** Abre el registro de partido. */
  onRegister: () => void;
  /** Etiqueta accesible del botón «Partido» (p. ej. con el grupo actual). */
  registerAccessibilityLabel?: string;
};

export function AppTabBar({
  state,
  emitter,
  insets,
  onRegister,
  registerAccessibilityLabel = 'Partido: registrar un partido',
}: AppTabBarProps) {
  const focused = state.routes[state.index];
  const focusedName = focused?.name;
  const [items, setItems] = useState<Partial<Record<RouteName, PillLayout>>>({});
  const measured = focusedName ? items[focusedName as RouteName] : undefined;
  const pill = measured
    ? { x: measured.x + (measured.width - PILL.width) / 2, width: PILL.width }
    : null;
  // Detrás de las esquinas redondeadas se ve el fondo de la pantalla activa.
  type NestedState = { index?: number; routes: { name: string }[] };
  const nested = (focused as { state?: NestedState } | undefined)?.state;
  const onGroupRoot =
    focusedName === 'groups' && (!nested || nested.routes[nested.index ?? 0]?.name === 'index');
  const backdrop = onGroupRoot ? palette.cream : palette.navy;

  return (
    <View style={{ backgroundColor: backdrop }}>
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Navegación principal"
        style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}
      >
        <SlidingPill
          target={pill}
          color={palette.navy}
          height={PILL.height}
          top={PADDING_TOP + ITEM_PAD}
          spring={springs.tabPill}
        />
        {ITEMS.map((item) => {
          if (item.kind === 'register') {
            return (
              <PressScale
                key="register"
                kind="button"
                haptic="L"
                accessibilityRole="button"
                accessibilityLabel={registerAccessibilityLabel}
                onPress={onRegister}
                style={styles.item}
              >
                <View style={[styles.iconBox, { backgroundColor: colors.action.primary }]}>
                  <PlusIcon />
                </View>
                <Text style={[styles.label, styles.labelStrong]}>{item.label}</Text>
              </PressScale>
            );
          }
          const route = state.routes.find((r) => r.name === item.route);
          if (!route) return null;
          const isFocused = focusedName === item.route;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (event.defaultPrevented) return;
            if (!isFocused) TICK();
            // Como `tab()` del prototipo: cada pestaña vuelve a su pantalla raíz.
            router.navigate(HREF[item.route]);
          };
          const onLongPress = () => emitter.emit({ type: 'tabLongPress', target: route.key });
          return (
            <TabItem
              key={route.key}
              label={item.label}
              route={item.route}
              focused={isFocused}
              showFallbackPill={isFocused && !pill}
              onPress={onPress}
              onLongPress={onLongPress}
              onMeasure={(l) => setItems((prev) => ({ ...prev, [item.route]: l }))}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabItem({
  label,
  route,
  focused,
  showFallbackPill,
  onPress,
  onLongPress,
  onMeasure,
}: {
  label: string;
  route: RouteName;
  focused: boolean;
  showFallbackPill: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onMeasure: (l: PillLayout) => void;
}) {
  const reduce = useReduceMotion();
  const scale = useSharedValue(1);
  const wasFocused = useRef(focused);
  useEffect(() => {
    if (focused && !wasFocused.current && !reduce)
      scale.value = withSequence(
        withTiming(1.12, T(timings.tabIconUp)),
        withSpring(1, springs.tabIcon),
      );
    wasFocused.current = focused;
  }, [focused, reduce, scale]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const iconColor = focused ? palette.cream : palette.graphite;
  return (
    <PressScale
      kind="button"
      haptic={false}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      onLongPress={onLongPress}
      onLayout={(e) => onMeasure(layoutOf(e))}
      style={styles.item}
    >
      <View style={[styles.iconBox, showFallbackPill ? { backgroundColor: palette.navy } : null]}>
        <Animated.View style={reduce ? null : iconStyle}>
          <TabIcon route={route} color={iconColor} />
        </Animated.View>
      </View>
      <Text
        style={[
          styles.label,
          focused ? styles.labelStrong : null,
          { color: focused ? palette.navy : palette.graphite },
        ]}
      >
        {label}
      </Text>
    </PressScale>
  );
}

function TabIcon({ route, color }: { route: RouteName; color: string }) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    <Svg width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" aria-hidden>
      {route === 'index' && (
        <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" {...stroke} />
      )}
      {route === 'groups' && (
        <>
          <Circle cx={9} cy={8} r={3.5} {...stroke} />
          <Path
            d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.7 3.1 2.5 3.5 5.2"
            {...stroke}
          />
        </>
      )}
      {route === 'profile' && (
        <>
          <Circle cx={12} cy={8} r={4} {...stroke} />
          <Path d="M4 21c1-4 4.2-6 8-6s7 2 8 6" {...stroke} />
        </>
      )}
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
      <Path
        d="M12 5v14M5 12h14"
        stroke={colors.action.primaryText}
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    paddingTop: PADDING_TOP,
    paddingHorizontal: 12,
    backgroundColor: palette.cream,
    borderTopLeftRadius: radius.tabBar,
    borderTopRightRadius: radius.tabBar,
    boxShadow: shadow.card,
  },
  item: {
    flex: 1,
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: ITEM_PAD,
    gap: 3,
  },
  iconBox: {
    width: PILL.width,
    height: PILL.height,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.tab,
    fontFamily: fontFamily.ui[500],
    color: palette.navy,
  },
  labelStrong: {
    fontFamily: fontFamily.ui[700],
  },
});
