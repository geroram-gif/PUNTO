import { useEffect, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PlayerAvatar } from '@/components/PlayerAvatar';
import type { AvatarVM } from '@/features/shared/ctx';
import { T, timings } from '@/theme/motion';

export type ViewNode = ComponentRef<typeof View>;

export interface Point {
  x: number;
  y: number;
}

export interface Flight {
  key: number;
  slot: number;
  av: AvatarVM;
  from: Point;
  to: Point;
  size: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function measureBox(node: ViewNode | null): Promise<Box | null> {
  return new Promise((resolve) => {
    if (!node || typeof node.measureInWindow !== 'function') return resolve(null);
    try {
      node.measureInWindow((x, y, width, height) =>
        resolve(width > 0 && height > 0 ? { x, y, width, height } : null),
      );
    } catch {
      resolve(null);
    }
  });
}

/**
 * Caja de `target` relativa a `container`, medidas en la misma ventana (sin restar dos veces
 * scroll ni área segura). null si no se puede medir: entonces solo hay «pop» local.
 */
export async function measureIn(
  target: ViewNode | null,
  container: RefObject<ViewNode | null>,
): Promise<Box | null> {
  const [t, c] = await Promise.all([measureBox(target), measureBox(container.current)]);
  if (!t || !c) return null;
  return { x: t.x - c.x, y: t.y - c.y, width: t.width, height: t.height };
}

export const centerOf = (b: Box): Point => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

function Clone({
  flight,
  onLand,
}: {
  flight: Flight;
  onLand: (key: number, slot: number) => void;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(
      withTiming(1, T(timings.flight), (done) => {
        if (done) scheduleOnRN(onLand, flight.key, flight.slot);
      }),
    );
    return () => cancelAnimation(t);
  }, [flight.key, flight.slot, onLand, t]);
  const { from, to, size } = flight;
  const style = useAnimatedStyle(() => {
    const p = t.get();
    return {
      transform: [
        { translateX: from.x + (to.x - from.x) * p - size / 2 },
        {
          translateY: from.y + (to.y - from.y) * p - 4 * timings.flightArc * p * (1 - p) - size / 2,
        },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ position: 'absolute', left: 0, top: 0, zIndex: 10, elevation: 10 }, style]}
    >
      <PlayerAvatar av={flight.av} size={size} fontSize={15} />
    </Animated.View>
  );
}

/**
 * Clon no accesible del avatar que viaja en parábola desde el selector hasta la plaza
 * (x lineal, y con un arco de 32 pt) en T(295). Al aterrizar avisa con `onLand` para que la
 * plaza haga su «pop». Desmontarlo (scroll, cambio de paso, otra plaza) cancela el vuelo.
 */
export function PlayerFlight({
  flight,
  onLand,
}: {
  flight: Flight | null;
  onLand: (key: number, slot: number) => void;
}) {
  if (!flight) return null;
  return <Clone key={flight.key} flight={flight} onLand={onLand} />;
}
