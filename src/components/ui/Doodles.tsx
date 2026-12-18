/**
 * Dibujos de la marca (§5). Puros y decorativos: nunca reciben foco ni toques. Si un dibujo
 * acompaña un dato (racha, puesto), el contenedor padre lo narra en texto.
 * Proporciones de viewBox, extremos y uniones redondos, sin filtros ni sombras.
 */
import { useEffect, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { palette } from '@/theme';
import { T, timings } from '@/theme/motion';

import { useReduceMotion } from './reduceMotion';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface DoodleProps {
  /** Ancho en pt; el alto sale de la proporción del viewBox. */
  size?: number;
  style?: ViewStyle;
}

/** Contenedor no accesible y sin toques para todos los dibujos. */
function DoodleBox({ style, children }: { style?: ViewStyle; children: ReactNode }) {
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={style}
    >
      {children}
    </View>
  );
}

const round = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Corona · 52×40. Relleno coral y trazo navy; sobre navy, solo contorno. */
export function Crown({
  size = 50,
  style,
  onDark = false,
  outline = palette.cream,
}: DoodleProps & { onDark?: boolean; outline?: string }) {
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 40) / 52} viewBox="0 0 52 40">
        <G transform="rotate(-8 26 20)">
          <Path
            d="M8 34 3 10 18 22 24 4 33 20 48 6 43 31Q24 31 8 34Z"
            fill={onDark ? 'none' : palette.coral}
            stroke={onDark ? outline : palette.navy}
            strokeWidth={3.2}
            {...round}
          />
        </G>
      </Svg>
    </DoodleBox>
  );
}

/** Pelota de pádel · 60×60 (también se usa dentro de otros dibujos). */
function BallShape() {
  const p = { stroke: palette.navy, strokeWidth: 2.6, ...round };
  return (
    <>
      <Circle cx={30} cy={30} r={27.5} fill={palette.lime} {...p} />
      <Path d="M5 40Q26 37 26 3M34 57Q34 26 55 21" fill="none" {...p} />
    </>
  );
}

export function Ball({ size = 44, style }: DoodleProps) {
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <BallShape />
      </Svg>
    </DoodleBox>
  );
}

/** Pelotas que rebotan · 108×118. Los ecos son movimiento, no cantidad de triunfos. */
export function BouncingBalls({ size = 92, style }: DoodleProps) {
  const p = { fill: 'none', stroke: palette.navy, strokeWidth: 2.8, ...round };
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 118) / 108} viewBox="0 0 108 118">
        <Path d="M66 22A18 18 0 0 1 101 21" strokeDasharray="9 6" {...p} />
        <Path d="M55 39A22 22 0 0 1 98 43M42 57A25 25 0 0 1 91 65M26 72A28 28 0 0 1 81 84" {...p} />
        <G transform={`translate(4 50) scale(${67 / 60})`}>
          <BallShape />
        </G>
      </Svg>
    </DoodleBox>
  );
}

/** Trazo lime detrás del nombre del saludo · 112×27. */
export function LimeSwipe({ size = 91, style }: DoodleProps) {
  const p = { fill: 'none', stroke: palette.lime, strokeWidth: 6, ...round };
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 27) / 112} viewBox="0 0 112 27">
        <Path d="M7 18Q43 7 101 4M4 24Q52 10 108 9M24 22Q55 14 103 15" {...p} />
      </Svg>
    </DoodleBox>
  );
}

/** Firma de seis puntos · 40×26. Coral sobre navy, navy sobre lilac o coral. */
export function DotGrid({
  size = 41,
  style,
  color = palette.navy,
}: DoodleProps & { color?: string }) {
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 26) / 40} viewBox="0 0 40 26">
        {[6, 20, 34].flatMap((x) =>
          [6, 20].map((y) => <Circle key={x + ':' + y} cx={x} cy={y} r={4} fill={color} />),
        )}
      </Svg>
    </DoodleBox>
  );
}

const SPARK = { x0: 4, x1: 115, yBest: 5, yWorst: 43, yFlat: 24, arm: 12 } as const;

export interface SparkGeometry {
  line: string;
  arrow: string;
  length: number;
}

/**
 * Geometría del trazo a partir de puestos (1 = mejor, arriba). x reparte 4…115 y la y va de
 * 5 (mejor puesto) a 43; si todos empatan queda en 24. La punta sigue el último tramo.
 */
export function sparkGeometry(positions: readonly number[]): SparkGeometry | null {
  if (positions.length < 2) return null;
  const best = Math.min(...positions);
  const worst = Math.max(...positions);
  const n = positions.length;
  const pts = positions.map((p, i) => {
    const x = SPARK.x0 + ((SPARK.x1 - SPARK.x0) * i) / (n - 1);
    const y =
      best === worst
        ? SPARK.yFlat
        : SPARK.yBest + ((p - best) / (worst - best)) * (SPARK.yWorst - SPARK.yBest);
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as const;
  });
  let length = 0;
  for (let i = 1; i < n; i++)
    length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const [lx, ly] = pts[n - 1];
  const [px, py] = pts[n - 2];
  const seg = Math.hypot(lx - px, ly - py) || 1;
  const ux = (px - lx) / seg;
  const uy = (py - ly) / seg;
  const clampX = (v: number) => Math.min(119, Math.max(1, Math.round(v * 10) / 10));
  const clampY = (v: number) => Math.min(49, Math.max(1, Math.round(v * 10) / 10));
  const arm = (deg: number) => {
    const r = (deg * Math.PI) / 180;
    const ax = ux * Math.cos(r) - uy * Math.sin(r);
    const ay = ux * Math.sin(r) + uy * Math.cos(r);
    return clampX(lx + ax * SPARK.arm) + ' ' + clampY(ly + ay * SPARK.arm);
  };
  return {
    line: 'M' + pts.map(([x, y]) => x + ' ' + y).join(' '),
    arrow: 'M' + arm(40) + ' ' + lx + ' ' + ly + ' ' + arm(-40),
    length: Math.round(length * 10) / 10,
  };
}

/** Trazo del puesto · 120×50. Recibe puestos reales del VM; con menos de dos, nada. */
export function Sparkline({
  positions,
  size = 123,
  style,
  color = palette.lime,
}: DoodleProps & { positions: readonly number[]; color?: string }) {
  const reduce = useReduceMotion();
  const geo = sparkGeometry(positions);
  const len = geo?.length ?? 0;
  const offset = useSharedValue(reduce ? 0 : len);
  const tip = useSharedValue(reduce ? 1 : 0);

  useEffect(() => {
    if (reduce) {
      offset.value = 0;
      tip.value = 1;
      return;
    }
    offset.value = withTiming(0, T(timings.sparkline));
    tip.value = withDelay(timings.sparkline - 90, withTiming(1, T(90, Easing.linear)));
  }, [reduce, offset, tip]);

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  const tipProps = useAnimatedProps(() => ({ strokeOpacity: tip.value }));

  if (!geo) return null;
  const p = { fill: 'none', stroke: color, strokeWidth: 3.5, ...round };
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 50) / 120} viewBox="0 0 120 50">
        <AnimatedPath d={geo.line} strokeDasharray={[len, len]} animatedProps={lineProps} {...p} />
        <AnimatedPath d={geo.arrow} animatedProps={tipProps} {...p} />
      </Svg>
    </DoodleBox>
  );
}

/** Paleta ilustrada de la postal (debut y partidos destacados) · 140×150. */
export function RacketArt({ size = 120, style }: DoodleProps) {
  const holes: [number, number][] = [];
  const rows: [number, number[]][] = [
    [13, [60.2, 69, 77.8]],
    [21.4, [51.4, 60.2, 69, 77.8, 86.6]],
    [29.8, [42.6, 51.4, 60.2, 69, 77.8, 86.6, 95.4]],
    [38.2, [42.6, 51.4, 60.2, 69, 77.8, 86.6, 95.4]],
    [46.6, [42.6, 51.4, 60.2, 69, 77.8, 86.6, 95.4]],
    [55, [51.4, 60.2, 69, 77.8, 86.6]],
    [63.4, [60.2, 69, 77.8]],
  ];
  rows.forEach(([y, xs]) => xs.forEach((x) => holes.push([x, y])));
  const line = { stroke: palette.navy, strokeWidth: 3, strokeLinejoin: 'round' as const };
  return (
    <DoodleBox style={style}>
      <Svg width={size} height={(size * 150) / 140} viewBox="0 0 140 150">
        <G transform="rotate(32 73 74)" {...line}>
          <Path
            d="M68 89Q29 62 35 34C42-5 103-4 110 35Q115 63 78 89L77 103H68Z"
            fill={palette.cream}
          />
          <Path
            d="M66 89Q27 61 31 34C38-5 99-4 106 35Q112 61 75 89L75 102H66Z"
            fill={palette.coral}
          />
          <Path d="M63 96H78V135H63Z" fill={palette.navy} />
          <Path d="M61 133H80V139H61Z" fill={palette.cream} />
          <Path
            d="M64 105 77 102M64 113 77 110M64 121 77 118M64 129 77 126"
            stroke={palette.cream}
            strokeWidth={2}
          />
          <Path d="M59 70 80 70 70 83Z" fill={palette.lime} />
        </G>
        <G transform="rotate(32 73 74)">
          {holes.map(([x, y]) => (
            <Circle key={x + ':' + y} cx={x} cy={y} r={2.75} fill={palette.navy} />
          ))}
        </G>
        <G transform={`translate(84 89) scale(${44 / 60})`}>
          <BallShape />
        </G>
        <Path
          d="M30 18 20 6M22 28 6 24M21 39 9 42M91 139q16 4 38-3"
          fill="none"
          stroke={palette.navy}
          strokeWidth={2.7}
          strokeLinecap="round"
        />
      </Svg>
    </DoodleBox>
  );
}
