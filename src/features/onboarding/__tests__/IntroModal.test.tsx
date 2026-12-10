import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { IntroModal } from '../IntroModal';
import { hasSeenIntro, INTRO_SEEN_KEY, markIntroSeen } from '../storage';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

describe('IntroModal y storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('recorre los 3 pasos, permite volver atrás y termina en Empezar', async () => {
    const onDone = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <IntroModal visible onDone={onDone} />
      </SafeAreaProvider>,
    );

    expect(screen.getByText('Armá tu grupo.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('Cargá cada partido en segundos.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Paso anterior' }));
    expect(screen.getByText('Armá tu grupo.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Siguiente' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText('Tu historia se arma sola.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Empezar' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('permite saltar desde el primer paso', async () => {
    const onDone = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <IntroModal visible onDone={onDone} />
      </SafeAreaProvider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Saltar introducción' }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('persiste en AsyncStorage que la intro ya se vio', async () => {
    expect(await hasSeenIntro()).toBe(false);
    await markIntroSeen();
    expect(await AsyncStorage.getItem(INTRO_SEEN_KEY)).toBe('1');
    expect(await hasSeenIntro()).toBe(true);
  });
});
