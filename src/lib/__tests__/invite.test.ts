import { createBackend } from '../backend';
import { buildInviteMessage, buildInviteUrl, extractInviteCode, formatInviteCode } from '../invite';

describe('invite helpers', () => {
  const raw = '3FA912BC77D04E1A';

  it('formatea el código en bloques de 4', () => {
    expect(formatInviteCode(raw.toLowerCase())).toBe('3FA9-12BC-77D0-4E1A');
  });

  it('arma el link directo punto://join?code=…', () => {
    expect(buildInviteUrl('3fa9-12bc-77d0-4e1a')).toBe('punto://join?code=3FA912BC77D04E1A');
  });

  it('arma un mensaje compartible que incluye link y código', () => {
    const msg = buildInviteMessage('Los del Jueves', raw);
    expect(msg).toContain('Los del Jueves');
    expect(msg).toContain('punto://join?code=3FA912BC77D04E1A');
    expect(msg).toContain('3FA9-12BC-77D0-4E1A');
  });

  it('extrae el código desde link, mensaje de WhatsApp o código suelto', () => {
    expect(extractInviteCode('punto://join?code=3FA912BC77D04E1A')).toBe(raw);
    expect(extractInviteCode('https://punto.app/join?code=3fa9-12bc-77d0-4e1a')).toBe(raw);
    expect(extractInviteCode(buildInviteMessage('Los Pibes', raw))).toBe(raw);
    expect(extractInviteCode('  3fa9-12bc-77d0-4e1a  ')).toBe(raw);
    expect(extractInviteCode('no-es-un-codigo')).toBe('no-es-un-codigo');
    expect(extractInviteCode('   ')).toBe('');
  });
});

describe('createBackend (protección de producción)', () => {
  it('en desarrollo sin variables habilita modo demo', () => {
    expect(createBackend({}, true)).toEqual({});
  });

  it('en producción sin variables nunca habilita datos demo y marca missingConfig', () => {
    expect(createBackend({}, false)).toEqual({ missingConfig: true });
  });
});
