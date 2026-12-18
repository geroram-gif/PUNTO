/** Movimiento, hápticos y dibujos: nada esconde contenido y nada roba el foco. */
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { Text, View } from 'react-native';

import { ProvisionalBar } from '../ProvisionalBar';
import {
  BouncingBalls,
  Crown,
  DotGrid,
  LimeSwipe,
  RacketArt,
  Sparkline,
  sparkGeometry,
} from '../ui/Doodles';
import { L, OK, TICK, isHapticsMuted, setHapticsMuted } from '../ui/haptics';
import { FadeUp } from '../ui/Motion';
import { PressScale } from '../ui/PressScale';
import { RollingNumber } from '../ui/RollingNumber';

const flush = () => act(async () => {});

describe('hápticos', () => {
  beforeEach(async () => {
    // El listener del módulo lee «reducir movimiento» (activo en los tests) al importarse.
    await flush();
    setHapticsMuted(false);
    jest.clearAllMocks();
  });
  afterAll(() => setHapticsMuted(true));

  it('cada pulso es una única llamada al módulo nativo', () => {
    L();
    TICK();
    OK();
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith(
      Haptics.NotificationFeedbackType.Success,
    );
  });

  it('si iOS rechaza o el módulo falla, el gesto sigue igual', async () => {
    (Haptics.impactAsync as jest.Mock).mockRejectedValueOnce(new Error('sin motor háptico'));
    expect(() => L()).not.toThrow();
    (Haptics.selectionAsync as jest.Mock).mockImplementationOnce(() => {
      throw new Error('módulo ausente');
    });
    expect(() => TICK()).not.toThrow();
    await flush();
  });

  it('con «reducir movimiento» quedan en silencio', () => {
    setHapticsMuted(true);
    expect(isHapticsMuted()).toBe(true);
    L();
    TICK();
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('PressScale da un solo pulso al aceptar el toque, y ninguno si se pide', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <PressScale accessibilityRole="button" accessibilityLabel="Con pulso" onPress={onPress} />
        <PressScale
          accessibilityRole="button"
          accessibilityLabel="Sin pulso"
          haptic={false}
          onPress={onPress}
        />
      </>,
    );
    // Al montar, el hook de «reducir movimiento» los silencia: se reactivan para medir.
    await flush();
    setHapticsMuted(false);
    await fireEvent.press(screen.getByRole('button', { name: 'Con pulso' }));
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Sin pulso' }));
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(2);
  });
});

describe('movimiento con «reducir movimiento»', () => {
  it('las entradas no esconden el contenido', async () => {
    await render(
      <FadeUp index={3}>
        <Text>Hola, Tomi.</Text>
      </FadeUp>,
    );
    expect(screen.getByText('Hola, Tomi.')).toBeVisible();
  });

  it('el contador muestra el valor final quieto y VoiceOver lee solo ese valor', async () => {
    await render(<RollingNumber value={64} suffix="%" accessibilityLabel="64 por ciento" />);
    expect(screen.getByText('64%')).toBeVisible();
    expect(screen.getByLabelText('64 por ciento')).toBeVisible();
  });
});

describe('dibujos', () => {
  it('son decorativos: sin foco, sin toques y fuera de VoiceOver', async () => {
    await render(
      <View testID="dibujos">
        <Crown />
        <Crown onDark />
        <BouncingBalls />
        <LimeSwipe />
        <DotGrid />
        <RacketArt />
        <Sparkline positions={[3, 2, 2, 1]} />
      </View>,
    );
    const boxes = screen.getByTestId('dibujos').children as unknown as {
      props: Record<string, unknown>;
    }[];
    expect(boxes).toHaveLength(7);
    for (const b of boxes)
      expect(b.props).toMatchObject({
        pointerEvents: 'none',
        accessible: false,
        accessibilityElementsHidden: true,
        importantForAccessibility: 'no-hide-descendants',
      });
  });

  it('la línea del puesto va de abajo (peor) hacia arriba (mejor)', () => {
    expect(sparkGeometry([])).toBeNull();
    expect(sparkGeometry([2])).toBeNull();
    const g = sparkGeometry([3, 2, 1])!;
    expect(g.line).toBe('M4 43 59.5 24 115 5');
    expect(g.length).toBeGreaterThan(111);
    expect(g.arrow).toContain('115 5');
  });

  it('si el puesto no cambia, la línea queda plana al medio', () => {
    expect(sparkGeometry([2, 2, 2])!.line).toBe('M4 24 59.5 24 115 24');
  });
});

describe('ProvisionalBar', () => {
  it('cinco segmentos, llenos según los partidos jugados, con lectura accesible', async () => {
    await render(<ProvisionalBar played={3} accessibilityLabel="3 de 5 partidos" />);
    const bar = screen.getByRole('progressbar', { name: '3 de 5 partidos' });
    expect(bar).toHaveProp('accessibilityValue', { min: 0, max: 5, now: 3 });
    expect(screen.getAllByTestId('segmento-lleno')).toHaveLength(3);
  });

  it('no se pasa de cinco ni baja de cero', async () => {
    await render(<ProvisionalBar played={8} />);
    expect(screen.getAllByTestId('segmento-lleno')).toHaveLength(5);
    await screen.rerender(<ProvisionalBar played={-2} />);
    expect(screen.queryAllByTestId('segmento-lleno')).toHaveLength(0);
  });

  it('sumar un partido llena un segmento más, y sin etiqueta no recibe foco', async () => {
    await render(<ProvisionalBar played={2} />);
    await screen.rerender(<ProvisionalBar played={3} />);
    expect(screen.getAllByTestId('segmento-lleno')).toHaveLength(3);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
