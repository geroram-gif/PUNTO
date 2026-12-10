import AsyncStorage from '@react-native-async-storage/async-storage';

export const INTRO_SEEN_KEY = 'punto.intro.seen.v1';

/** Lee si la persona ya vio la introducción inicial. Si falla el storage, no bloquea el uso. */
export async function hasSeenIntro(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(INTRO_SEEN_KEY)) === '1';
  } catch {
    return true;
  }
}

export async function markIntroSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Si falla el storage local, no frenamos al usuario.
  }
}
