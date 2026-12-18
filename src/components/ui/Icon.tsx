import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Engranaje de ocho dientes (§5): contorno cerrado de un solo trazo y círculo central r3,5.
 * Ocho sectores de 45° con ángulos −22,5°, −14°, −9°, 9°, 14° y radios 8,05 / 10,45.
 */
const GEAR =
  'M8.92 4.56L10.05 4.19L10.37 1.68L13.63 1.68L13.95 4.19L15.08 4.56L16.15 5.1L18.14 3.55L20.45 5.86L18.9 7.85L19.44 8.92L19.81 10.05L22.32 10.37L22.32 13.63L19.81 13.95L19.44 15.08L18.9 16.15L20.45 18.14L18.14 20.45L16.15 18.9L15.08 19.44L13.95 19.81L13.63 22.32L10.37 22.32L10.05 19.81L8.92 19.44L7.85 18.9L5.86 20.45L3.55 18.14L5.1 16.15L4.56 15.08L4.19 13.95L1.68 13.63L1.68 10.37L4.19 10.05L4.56 8.92L5.1 7.85L3.55 5.86L5.86 3.55L7.85 5.1Z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0Z';
const GEAR_STROKE = 1.85;

/** Íconos del prototipo (trazos 24×24). Siempre decorativos: el texto accesible va en el botón. */
export type IconName =
  | 'back'
  | 'chevron'
  | 'close'
  | 'plus'
  | 'minus'
  | 'share'
  | 'info'
  | 'check'
  | 'lock'
  | 'settings'
  | 'invite'
  | 'arrowDown'
  | 'swap'
  | 'down';

export function Icon({
  name,
  size = 24,
  color,
  stroke = 2,
}: {
  name: IconName;
  size?: number;
  color: string;
  stroke?: number;
}) {
  const p = {
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...p} />}
      {name === 'chevron' && <Path d="M9 5l7 7-7 7" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6 6 18" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'minus' && <Path d="M5 12h14" {...p} />}
      {name === 'share' && (
        <>
          <Path d="M12 3v12M7 8l5-5 5 5" {...p} />
          <Path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" {...p} />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 7.5v5.5M12 16.5v.01" {...p} />
        </>
      )}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'lock' && (
        <>
          <Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...p} />
          <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...p} />
        </>
      )}
      {name === 'settings' && (
        <Path d={GEAR} {...p} strokeWidth={stroke === 2 ? GEAR_STROKE : stroke} />
      )}
      {name === 'invite' && (
        <>
          <Circle cx={9} cy={8} r={3.5} {...p} />
          <Path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M19 8v6M16 11h6" {...p} />
        </>
      )}
      {name === 'arrowDown' && <Path d="M12 5v14M6 13l6 6 6-6" {...p} />}
      {name === 'swap' && <Path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" {...p} />}
      {name === 'down' && <Path d="M6 9.5l6 6 6-6" {...p} />}
    </Svg>
  );
}
