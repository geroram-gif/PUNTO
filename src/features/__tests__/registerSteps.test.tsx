/**
 * Registro en 3 pasos sobre las rutas reales: navegación, borrador compartido entre pasos,
 * confirmación al cambiar de grupo, armado de la cancha, atajos de sets y salida con cambios.
 */
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

const APP_DIR = './app';
const press = (name: string | RegExp, role: 'button' | 'radio' = 'button') =>
  fireEvent.press(screen.getByRole(role, { name }));
const button = (name: string | RegExp) => screen.getByRole('button', { name });

const PLAYERS = ['Tomás González', 'Francisco Pérez', 'Nicolás Ruiz', 'Leandro Sosa'];
const SLOT = /, pareja [AB], quitar de la cancha$/;

async function openOnJueves() {
  await renderRouter(APP_DIR, { initialUrl: '/match/new?group=jueves' });
}

async function toScoreStep() {
  await press('Elegir jugadores');
  for (const n of PLAYERS) await press(n);
  await press('Seguir al resultado');
}

describe('registro en 3 pasos', () => {
  it('avanza solo con el botón y muestra en qué paso está', async () => {
    await openOnJueves();
    expect(screen.getByText('Paso 1 de 3')).toBeVisible();
    expect(screen.getByText('¿Dónde y cuándo?')).toBeVisible();
    expect(screen.getByRole('radio', { name: 'Los del Jueves' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Hoy' })).toBeChecked();
    expect(screen.queryByRole('button', { name: /^Volver al paso/ })).toBeNull();

    await press('Elegir jugadores');
    expect(screen.getByText('Paso 2 de 3')).toBeVisible();
    expect(screen.getByText('¿Quiénes jugaron?')).toBeVisible();
    expect(screen.getByLabelText('Paso 2 de 3. Los del Jueves · Hoy')).toBeVisible();

    await press('Volver al paso 1');
    expect(screen.getByText('Paso 1 de 3')).toBeVisible();
  });

  it('arma la cancha de a una plaza, sin avanzar solo al completar los 4', async () => {
    await openOnJueves();
    await press('Elegir jugadores');
    expect(screen.getByText('Faltan 4 jugadores.')).toBeVisible();
    expect(screen.getByLabelText('Próxima plaza, pareja A. Elegí abajo.')).toBeVisible();
    expect(button('Seguir al resultado')).toBeDisabled();

    for (const n of PLAYERS.slice(0, 3)) await press(n);
    expect(screen.getByText('Falta 1 jugador.')).toBeVisible();
    expect(screen.getByLabelText('Próxima plaza, pareja B. Elegí abajo.')).toBeVisible();
    expect(button('Francisco Pérez, pareja A')).toBeVisible();
    expect(button('Nicolás Ruiz, pareja B')).toBeVisible();
    expect(button('Seguir al resultado')).toBeDisabled();

    await press(PLAYERS[3]);
    expect(screen.getByText('4 de 4')).toBeVisible();
    expect(screen.getAllByRole('button', { name: SLOT })).toHaveLength(4);
    expect(button('Seguir al resultado')).toBeEnabled();
    expect(screen.getByText('Paso 2 de 3')).toBeVisible();

    // Con los 4 puestos, un quinto no entra: aviso y nada cambia.
    await press('Matías Díaz');
    expect(screen.getByText('Ya están los 4. Tocá una plaza para liberarla.')).toBeVisible();
    expect(screen.getAllByRole('button', { name: SLOT })).toHaveLength(4);

    // Tocar una plaza ocupada la libera y vuelve a ser la próxima.
    await press('Francisco Pérez, pareja A, quitar de la cancha');
    expect(screen.getByText('Falta 1 jugador.')).toBeVisible();
    expect(screen.getByLabelText('Próxima plaza, pareja A. Elegí abajo.')).toBeVisible();
    expect(button('Francisco Pérez')).toBeVisible();
  });

  it('volver atrás conserva el borrador', async () => {
    await openOnJueves();
    await toScoreStep();
    expect(screen.getByText('¿Cómo salió?')).toBeVisible();
    await press('Poner 6 a 4 para Tomi y Fran en Set 1');

    await press('Volver al paso 2');
    expect(screen.getAllByRole('button', { name: SLOT })).toHaveLength(4);
    await press('Volver al paso 1');
    expect(screen.getByRole('radio', { name: 'Los del Jueves' })).toBeChecked();

    await press('Elegir jugadores');
    await press('Seguir al resultado');
    expect(button('Invertir Set 1: 6 a 4 pasa a 4 a 6')).toBeVisible();
    expect(screen.getByText('Completá el segundo set.')).toBeVisible();
  });

  it('cambiar de grupo sin nada cargado no pregunta', async () => {
    await openOnJueves();
    await press('Los Pibes', 'radio');
    expect(screen.queryByText('¿Cambiar de grupo?')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Los Pibes' })).toBeChecked();
  });

  it('cambiar de grupo con jugadores pide confirmación y borra las parejas', async () => {
    await openOnJueves();
    await press('Elegir jugadores');
    await press('Tomás González');
    await press('Volver al paso 1');

    await press('Los Pibes', 'radio');
    expect(screen.getByText('¿Cambiar de grupo?')).toBeVisible();
    expect(
      screen.getByText('Al cambiar de grupo se borran las parejas y el resultado.'),
    ).toBeVisible();
    await press('Seguir en Los del Jueves');
    expect(screen.getByRole('radio', { name: 'Los del Jueves' })).toBeChecked();

    await press('Los Pibes', 'radio');
    await press('Cambiar a Los Pibes');
    expect(screen.getByRole('radio', { name: 'Los Pibes' })).toBeChecked();
    await press('Elegir jugadores');
    expect(screen.queryAllByRole('button', { name: SLOT })).toHaveLength(0);
    expect(screen.getByText('Faltan 4 jugadores.')).toBeVisible();
  });

  it('los atajos y «Invertir» cargan sets, y el tercero aparece solo con 1-1', async () => {
    await openOnJueves();
    await toScoreStep();
    expect(screen.getByText('Completá el primer set.')).toBeVisible();
    expect(button('Revisar partido')).toBeDisabled();

    await press('Poner 6 a 4 para Tomi y Fran en Set 1');
    await press('Poner 6 a 3 para Tomi y Fran en Set 2');
    expect(screen.getByText('Ganan Tomi y Fran.')).toBeVisible();
    expect(screen.queryByRole('button', { name: /en Set 3$/ })).toBeNull();
    expect(button('Revisar partido')).toBeEnabled();

    await press('Invertir Set 2: 6 a 3 pasa a 3 a 6');
    expect(screen.getByText('Completá el tercer set.')).toBeVisible();
    expect(button('Sumar un game a Tomi y Fran en Set 3')).toBeVisible();
    expect(button('Revisar partido')).toBeDisabled();

    await press('Poner 7 a 5 para Tomi y Fran en Set 3');
    expect(screen.getByText('Ganan Tomi y Fran.')).toBeVisible();

    // Volver a 2-0 saca el tercer set incompatible.
    await press('Invertir Set 2: 3 a 6 pasa a 6 a 3');
    expect(screen.queryByRole('button', { name: /en Set 3$/ })).toBeNull();
    expect(screen.getByText('Ganan Tomi y Fran.')).toBeVisible();

    await press('Revisar partido');
    expect(screen.getByText('¿Está todo bien?')).toBeVisible();
    await press('Editar');
    expect(screen.getByText('Paso 3 de 3')).toBeVisible();
  });

  it('un set que no cierra lo explica y no deja revisar', async () => {
    await openOnJueves();
    await toScoreStep();
    for (let i = 0; i < 6; i++) await press('Sumar un game a Tomi y Fran en Set 1');
    for (let i = 0; i < 5; i++) await press('Sumar un game a Nico y Lean en Set 1');
    expect(screen.getAllByText(/6-5 no cierra un set/)[0]).toBeVisible();
    expect(button('Revisar partido')).toBeDisabled();
    await press('Sumar un game a Tomi y Fran en Set 1');
    expect(screen.queryAllByText(/no cierra un set/)).toHaveLength(0);
    expect(screen.getByText('Completá el segundo set.')).toBeVisible();
  });

  it('salir con cambios pide confirmación; sin cambios, sale directo', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/profile' });
    await press('Partido: registrar un partido');
    expect(screen).toHavePathname('/match/new');
    await press('Elegir jugadores');
    await press('Tomás González');

    await press('Cancelar');
    expect(screen.getByText('¿Descartar el partido?')).toBeVisible();
    await press('Seguir cargando');
    expect(screen).toHavePathname('/match/new');
    expect(button('Tomás González, pareja A')).toBeVisible();

    await press('Cancelar');
    await press('Descartar');
    expect(screen).toHavePathname('/profile');

    await press('Partido: registrar un partido');
    await press('Cancelar');
    expect(screen.queryByText('¿Descartar el partido?')).toBeNull();
    expect(screen).toHavePathname('/profile');
  });
});
