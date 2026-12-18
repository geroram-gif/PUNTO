import { AccessibilityInfo } from 'react-native';

// Demo sin esqueleto de carga en los tests (los que lo prueban lo activan a mano).
process.env.EXPO_PUBLIC_DEMO_CARGA = '0';

// AsyncStorage es un módulo nativo: en Jest se usa el mock oficial en memoria.
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// react-native-view-shot es nativo: en Jest devuelve una imagen de mentira.
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///tmp/tarjeta.png'),
}));

// Reanimated y worklets corren en el hilo de UI: en Jest se reemplazan por un mock liviano
// (el oficial inicializa el módulo nativo). Los valores llegan a su destino al instante y
// «reducir movimiento» está activo, así que ninguna entrada ni contador esconde contenido.
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: (fn: (...a: unknown[]) => unknown, ...args: unknown[]) => fn(...args),
  scheduleOnUI: (fn: (...a: unknown[]) => unknown, ...args: unknown[]) => fn(...args),
}));
jest.mock('react-native-reanimated', () => {
  const RN = jest.requireActual('react-native');
  const id = <T>(x: T) => x;
  const done = (to: unknown, _c?: unknown, cb?: (f: boolean) => void) => {
    cb?.(true);
    return to;
  };
  // Builders de entrada/salida: cualquier método encadenado devuelve el mismo builder.
  const builder: object = new Proxy({}, { get: () => () => builder });
  const Animated = {
    View: RN.View,
    Text: RN.Text,
    ScrollView: RN.ScrollView,
    createAnimatedComponent: id,
  };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    Easing: RN.Easing,
    ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    useReducedMotion: () => true,
    useSharedValue: <T>(v: T) => {
      const ref = jest.requireActual('react').useRef({
        value: v,
        get() {
          return this.value;
        },
        set(x: unknown) {
          this.value = (typeof x === 'function' ? x(this.value) : x) as T;
        },
      });
      return ref.current;
    },
    useAnimatedStyle: (f: () => object) => f(),
    useAnimatedProps: (f: () => object) => f(),
    useDerivedValue: (f: () => unknown) => ({ value: f() }),
    useAnimatedReaction: () => {},
    withSpring: done,
    withTiming: done,
    withDelay: (_d: number, a: unknown) => a,
    withSequence: (...a: unknown[]) => a[a.length - 1],
    cancelAnimation: () => {},
    interpolate: (x: number, i: number[], o: number[]) =>
      o[0] + ((x - i[0]) / (i[1] - i[0] || 1)) * (o[1] - o[0]),
    runOnJS: id,
    FadeIn: builder,
    FadeInDown: builder,
    FadeInLeft: builder,
    FadeInRight: builder,
    FadeOut: builder,
    ZoomIn: builder,
    SlideInLeft: builder,
    SlideInRight: builder,
    SlideOutLeft: builder,
    SlideOutRight: builder,
  };
});

// expo-router/testing-library registra el mock oficial de Reanimated, que en Jest falla y deja
// un módulo vacío. Se conservan sus otros mocks y se deja el liviano de arriba.
jest.mock('expo-router/build/testing-library/mocks', () => {
  try {
    require('react-native-gesture-handler/jestSetup');
  } catch {}
  jest.mock('expo-linking', () => ({
    ...jest.requireActual('expo-linking'),
    createURL: (path: string) => 'yourscheme://' + path,
    resolveScheme: () => 'yourscheme',
    addEventListener: () => ({ remove: () => {} }),
  }));
  return {};
});

// Hápticos: módulo nativo. Cada llamada devuelve una promesa resuelta (los tests pueden rechazarla).
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

// Los tests corren con «reducir movimiento» activo: las animaciones de entrada no esconden nada.
// (Los componentes de movimiento se prueban en ese modo; el de movimiento normal es solo visual.)
jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
