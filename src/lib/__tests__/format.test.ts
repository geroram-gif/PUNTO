import { groupWelcome, missing, plural, pluralWord } from '../format';

describe('plural', () => {
  it.each([
    [0, 'partido', 'partidos', '0 partidos'],
    [1, 'partido', 'partidos', '1 partido'],
    [2, 'partido', 'partidos', '2 partidos'],
    [1, 'ganado', 'ganados', '1 ganado'],
    [1, 'perdido', 'perdidos', '1 perdido'],
    [1, 'victoria', 'victorias', '1 victoria'],
    [2, 'victoria', 'victorias', '2 victorias'],
    [1, 'set ganado', 'sets ganados', '1 set ganado'],
    [2, 'set ganado', 'sets ganados', '2 sets ganados'],
    [1, 'cruce', 'cruces', '1 cruce'],
    [2, 'cruce', 'cruces', '2 cruces'],
    [1, 'grupo', 'grupos', '1 grupo'],
    [2, 'grupo', 'grupos', '2 grupos'],
    [1, 'miembro', 'miembros', '1 miembro'],
    [2, 'miembro', 'miembros', '2 miembros'],
    [1, 'invitado', 'invitados', '1 invitado'],
    [2, 'invitado', 'invitados', '2 invitados'],
    [1, 'dupla', 'duplas', '1 dupla'],
    [2, 'dupla', 'duplas', '2 duplas'],
  ])('%i %s → %s', (n, s, p, expected) => {
    expect(plural(n, s, p)).toBe(expected);
  });

  it('solo la palabra', () => {
    expect(pluralWord(1, 'partido', 'partidos')).toBe('partido');
    expect(pluralWord(0, 'partido', 'partidos')).toBe('partidos');
  });

  it('lo que falta', () => {
    expect(missing(1, 'jugador', 'jugadores')).toBe('Falta 1 jugador');
    expect(missing(2, 'jugador', 'jugadores')).toBe('Faltan 2 jugadores');
    expect(missing(1, 'partido', 'partidos')).toBe('Falta 1 partido');
  });

  it('bienvenida del grupo', () => {
    expect(groupWelcome(1)).toBe('Ya estás en el grupo.');
    expect(groupWelcome(4)).toBe('Ya son 4.');
  });
});
