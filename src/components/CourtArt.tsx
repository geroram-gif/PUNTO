import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { palette } from '@/theme';

/** Proporción de la cancha apaisada del registro (viewBox 350×194, margen interior 13). */
export const COURT = { width: 350, height: 194, inset: 13 } as const;

/**
 * Cancha de pádel apaisada (`.court > svg` del diseño): fondo navy, líneas crema y red
 * discontinua vertical al centro. El dibujo es decorativo; las plazas van como controles
 * nativos encima (`children`, posicionados en proporción a 350×194).
 */
export function PadelCourt({ children, style }: { children?: ReactNode; style?: ViewStyle }) {
  const line = { stroke: palette.cream, fill: 'none', strokeOpacity: 0.52 };
  return (
    <View
      style={[
        {
          width: '100%',
          aspectRatio: COURT.width / COURT.height,
          backgroundColor: palette.navy,
          borderRadius: 22,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${COURT.width} ${COURT.height}`}>
          <Rect x={13} y={13} width={324} height={168} rx={5} strokeWidth={1.6} {...line} />
          <Path d="M62 13V181M288 13V181M54 97H296" strokeWidth={1.5} {...line} />
          <Path d="M175 10V184" stroke={palette.cream} strokeWidth={2.3} strokeDasharray="4 3" />
          <Path
            d="M170 12h10M170 182h10"
            stroke={palette.cream}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </Svg>
      </View>
      {children}
    </View>
  );
}

/** Ilustraciones de cancha de los estados vacíos (decorativas). */
export function CourtArt({ variant }: { variant: 'home' | 'group' | 'h2h' }) {
  const line = palette.navyLine;
  if (variant === 'home')
    return (
      <Svg width="100%" height={180} viewBox="0 0 350 190" aria-hidden>
        <Rect
          x={6}
          y={6}
          width={338}
          height={178}
          rx={6}
          stroke={line}
          strokeWidth={2}
          fill="none"
        />
        <Path d="M175 6v178M6 95h338M90 6v178M260 6v178" stroke={line} strokeWidth={2} />
        <Circle cx={175} cy={95} r={22} fill={palette.coral} />
        <Circle cx={120} cy={60} r={6} fill={palette.lime} />
        <Circle cx={232} cy={134} r={8} fill={palette.lilac} />
      </Svg>
    );
  if (variant === 'group')
    return (
      <Svg width={140} height={80} viewBox="0 0 140 80" aria-hidden>
        <Rect
          x={3}
          y={3}
          width={134}
          height={74}
          rx={4}
          stroke={line}
          strokeWidth={2}
          fill="none"
        />
        <Path d="M70 3v74M3 40h134" stroke={line} strokeWidth={2} />
        <Circle cx={70} cy={40} r={10} fill={palette.coral} />
      </Svg>
    );
  return (
    <Svg width={160} height={96} viewBox="0 0 160 96" aria-hidden>
      <Rect x={4} y={4} width={152} height={88} rx={4} stroke={line} strokeWidth={2} fill="none" />
      <Path d="M80 4v88M4 48h152" stroke={line} strokeWidth={2} />
      <Circle cx={44} cy={48} r={8} fill={palette.coral} />
      <Circle
        cx={116}
        cy={48}
        r={8}
        stroke={palette.mist}
        strokeWidth={2}
        strokeDasharray="3 3"
        fill="none"
      />
    </Svg>
  );
}
