/**
 * Recorrido del sprint 02 sobre la app real (rutas de app/ y store demo):
 * Inicio → Grupo → Registrar partido → Resultado → Grupo actualizado → Cara a cara → Perfil.
 */
import { fireEvent, renderRouter, screen, waitFor, within } from 'expo-router/testing-library';

const APP_DIR = './app';
const press = (name: string | RegExp, role: 'button' | 'tab' | 'radio' = 'button') =>
  fireEvent.press(screen.getByRole(role, { name }));

/** Paso 2: arma Tomi y Fran contra Nico y Lean y pasa al resultado. */
async function pickTomiFranVsNicoLean() {
  for (const n of ['Tomás González', 'Francisco Pérez', 'Nicolás Ruiz', 'Leandro Sosa'])
    await press(n);
  expect(screen.getByText('4 de 4')).toBeVisible();
  await press('Seguir al resultado');
  expect(screen.getByText('Paso 3 de 3')).toBeVisible();
}

/** Paso 3: carga los sets que falten y abre la revisión. */
async function scoreAndReview({ set1 = true } = {}) {
  if (set1) for (let i = 0; i < 6; i++) await press('Sumar un game a Tomi y Fran en Set 1');
  for (let i = 0; i < 6; i++) await press('Sumar un game a Tomi y Fran en Set 2');
  expect(screen.getByText('Ganan Tomi y Fran.')).toBeVisible();
  await press('Revisar partido');
  expect(screen.getByText('¿Está todo bien?')).toBeVisible();
}

async function registerTomiFranVsNicoLean() {
  await press('Elegir jugadores');
  await pickTomiFranVsNicoLean();
  await scoreAndReview();
}

afterEach(() => {
  delete process.env.EXPO_PUBLIC_DEMO_ERROR_DE_RED;
});

describe('recorrido completo', () => {
  it('registrar un partido actualiza grupo, cara a cara y perfil', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    expect(screen.getByText('Hola, Tomi.')).toBeVisible();
    // Inicio cuenta lo último que pasó; las cifras viven en el perfil.
    expect(
      screen.getByRole('button', { name: /^Ganaste con Fran\. Ganaste: Vos y Fran/ }),
    ).toBeVisible();
    expect(screen.getByRole('header', { name: 'Tus grupos' })).toBeVisible();
    expect(screen.getByRole('header', { name: 'Diario' })).toBeVisible();
    expect(screen.queryByText('64%')).toBeNull();

    // Inicio → Grupo
    await press(/^Los del Jueves, 8 miembros/);
    expect(screen).toHavePathname('/groups');
    expect(screen.getByText('8 miembros · 24 partidos')).toBeVisible();
    expect(screen.getByText('64% · 9 ganados de 14')).toBeVisible();

    // Grupo → Registrar (con el grupo preseleccionado)
    await press('Partido: registrar un partido en Los del Jueves');
    expect(screen).toHavePathname('/match/new');
    expect(screen.getByRole('radio', { name: 'Los del Jueves' })).toBeChecked();
    expect(screen.getByText('Paso 1 de 3')).toBeVisible();
    await press('Elegir jugadores');
    expect(screen.getByText('Paso 2 de 3')).toBeVisible();

    // Jugador repetido: aviso, no se suma dos veces; se saca tocando su plaza
    await press('Tomás González');
    await press('Tomás González, pareja A');
    expect(
      screen.getByText('Tomi ya está en la pareja A. Para quitarlo, tocá su plaza en la cancha.'),
    ).toBeVisible();
    await press('Tomás González, pareja A, quitar de la cancha');
    expect(screen.getByRole('button', { name: 'Tomás González' })).toBeVisible();

    await pickTomiFranVsNicoLean();
    await scoreAndReview();
    await press('Confirmar y guardar');
    await waitFor(() => expect(screen).toHavePathname('/result/n1'), { timeout: 3000 });

    // Resultado: un solo titular con la racha y el cara a cara recalculado
    await waitFor(() => expect(screen.getByText('4 al hilo.')).toBeVisible());
    expect(screen.getByText('Sumaste 4 victorias seguidas.')).toBeVisible();
    expect(screen.getByLabelText(/^Tomi y Fran ganaron 6 a 0, 6 a 0/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cara a cara con Nico · 9-2' })).toBeVisible();

    // Resultado → Grupo actualizado
    await press('Ver el grupo');
    expect(screen).toHavePathname('/groups');
    expect(screen.getByText('8 miembros · 25 partidos')).toBeVisible();
    expect(screen.getByText('67% · 10 ganados de 15')).toBeVisible();
    expect(screen.getByText('Ranking, duplas y cara a cara actualizados.')).toBeVisible();
    await press('Ranking', 'tab');
    expect(screen.getByText('Desde 5 partidos · Ordenado por % de victorias.')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Vos, Tomi, puesto 2, 67 por ciento, 10 ganados de 15' }),
    ).toBeVisible();
    await press('Duplas', 'tab');
    expect(screen.getByText('Desde 3 partidos juntos.')).toBeVisible();
    await press('Partidos', 'tab');
    expect(screen.getByText('25 partidos en el grupo')).toBeVisible();

    // Grupo → Cara a cara
    await press('Resumen', 'tab');
    await press(/^La rivalidad del grupo\. Tomi vs Nico · 11 cruces directos/);
    expect(screen).toHavePathname('/groups/h2h');
    expect(screen.getByLabelText('Tomi 9, Nico 2')).toBeVisible();
    expect(screen.getByText('Tomi ganó 9 de los 11 cruces.')).toBeVisible();
    // Pantalla inmersiva: sin barra inferior
    expect(screen.queryByRole('tab', { name: 'Grupos' })).toBeNull();

    // Cara a cara → Grupo → Perfil
    await press('Volver');
    expect(screen).toHavePathname('/groups');
    await press('Perfil', 'tab');
    expect(screen).toHavePathname('/profile');
    expect(screen.getByText('65%')).toBeVisible();
    expect(screen.getByText('15 PJ · 10 G · 67%')).toBeVisible();
    expect(screen.getByLabelText('Racha de victorias: 4 al hilo.')).toBeVisible();
    await press(/por ciento de victorias/);
    expect(
      screen.getByLabelText(/^Sets: \d+ ganados, \d+ perdidos, \d+ por ciento$/),
    ).toBeVisible();
    await press('Cerrar');
    expect(screen.getByText(/^Tu historial global es privado/)).toBeVisible();
  });

  it('Inicio abre el detalle del diario sin repetir la postal', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    // El partido de la postal no se repite en el diario.
    expect(
      screen.queryByRole('button', { name: /^Tomi y Fran le ganaron a Nico y Lean/ }),
    ).toBeNull();
    await press(/^Tomi y Bruno le ganaron a Gonza y Facu en Los Pibes/);
    expect(screen.getByText('Detalle del partido')).toBeVisible();
    await fireEvent.press(
      within(screen.getByLabelText('Detalle del partido')).getByRole('button', { name: 'Cerrar' }),
    );
    expect(screen).toHavePathname('/');
  });

  it('corregir y borrar desde el detalle recalcula todo', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    await press(/^Ganaste con Fran\./);
    expect(screen.getByText('Detalle del partido')).toBeVisible();
    expect(
      screen.getByText(
        'Sos admin del grupo: podés corregirlo o borrarlo. Las estadísticas se recalculan solas.',
      ),
    ).toBeVisible();

    await press('Borrar');
    expect(screen.getByText('¿Borrar este partido?')).toBeVisible();
    expect(
      screen.getByText(
        'En Los del Jueves pasarías de 64% a 62%. Tu racha actual quedaría en 2 ganados.',
      ),
    ).toBeVisible();
    await press('Sí, borrar partido');
    expect(screen.getByText('Partido borrado. Las estadísticas se recalcularon.')).toBeVisible();
    // La postal pasa al partido anterior.
    expect(screen.getByRole('button', { name: /^Ganaste con Bruno\./ })).toBeVisible();

    // Corregir el último que queda (Tomi y Bruno en Los Pibes, cargado por Tomi): pasa a perderlo
    await press(/^Ganaste con Bruno\./);
    await press('Corregir');
    expect(screen).toHavePathname('/match/new');
    expect(screen.getByText('Corregir partido')).toBeVisible();
    // El borrador llega completo: se avanza directo al resultado
    await press('Elegir jugadores');
    await press('Seguir al resultado');
    for (let i = 0; i < 3; i++) await press('Restar un punto a Tomi y Bruno en Súper');
    for (let i = 0; i < 3; i++) await press('Sumar un punto a Gonza y Facu en Súper');
    expect(screen.getByText('Ganan Gonza y Facu.')).toBeVisible();
    await press('Revisar partido');
    await press('Guardar corrección');
    await waitFor(() => expect(screen).toHavePathname('/'), { timeout: 3000 });
    expect(
      screen.getByText('Partido corregido. Ranking, rachas y duplas recalculados.'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: /^Ganaron Gonza y Facu\. Perdiste:/ })).toBeVisible();
  });

  it('resultado inválido no deja revisar y el error de red conserva lo cargado', async () => {
    process.env.EXPO_PUBLIC_DEMO_ERROR_DE_RED = '1';
    await renderRouter(APP_DIR, { initialUrl: '/match/new?group=jueves' });
    await press('Elegir jugadores');
    await pickTomiFranVsNicoLean();
    for (let i = 0; i < 6; i++) await press('Sumar un game a Tomi y Fran en Set 1');
    for (let i = 0; i < 5; i++) await press('Sumar un game a Nico y Lean en Set 1');
    expect(
      screen.getAllByText(/6-5 no cierra un set\. Valen 6-0 a 6-4, 7-5 o 7-6\./)[0],
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Revisar partido' })).toBeDisabled();
    for (let i = 0; i < 5; i++) await press('Restar un game a Nico y Lean en Set 1');

    await scoreAndReview({ set1: false });
    await press('Confirmar y guardar');
    await waitFor(() => expect(screen.getByText('No se pudo guardar.')).toBeVisible(), {
      timeout: 3000,
    });
    expect(screen).toHavePathname('/match/new');
    await press('Reintentar');
    await waitFor(() => expect(screen).toHavePathname('/result/n1'), { timeout: 3000 });
  });

  it('sumar un invitado lo agrega al grupo y a la pareja', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/match/new?group=jueves' });
    await press('Elegir jugadores');
    await press('Sumar invitado al grupo');
    await press('Sumar invitado');
    expect(screen.getByText('Escribí un nombre.')).toBeVisible();
    await fireEvent.changeText(screen.getByLabelText('Nombre del invitado'), 'Fran');
    await press('Sumar invitado');
    expect(screen.getByText('Ya hay alguien con ese nombre en el grupo.')).toBeVisible();
    await fireEvent.changeText(screen.getByLabelText('Nombre del invitado'), 'Lucho');
    await press('Sumar invitado');
    expect(screen.getByText('Lucho se sumó a Los del Jueves como invitado.')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Lucho, pareja A, quitar de la cancha' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Lucho, invitado, pareja A' })).toBeVisible();
  });

  it('el detalle de un partido ajeno no deja corregir', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/profile' });
    await press('Historial');
    await press(/^Perdido con Facu contra Bruno y Gonza/);
    expect(
      screen.getByText('Solo quien lo cargó (Gonza) o un admin del grupo puede corregirlo.'),
    ).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Corregir' })).toBeNull();
    const sheet = screen.getByText('Detalle del partido');
    expect(within(sheet).queryByText('Borrar')).toBeNull();
  });

  it('borrar el partido desde Resultado vuelve al grupo con todo recalculado', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/match/new?group=jueves' });
    await registerTomiFranVsNicoLean();
    await press('Confirmar y guardar');
    await waitFor(() => expect(screen).toHavePathname('/result/n1'), { timeout: 3000 });
    await press('Ver detalle');
    await press('Borrar');
    await press('Sí, borrar partido');
    await waitFor(() => expect(screen).toHavePathname('/groups'));
    await waitFor(() => expect(screen.getByText('8 miembros · 24 partidos')).toBeVisible());
    expect(screen.getByText('Partido borrado. Las estadísticas se recalcularon.')).toBeVisible();
  });

  it('borrar desde Inicio se queda en Inicio', async () => {
    await renderRouter(APP_DIR, { initialUrl: '/' });
    await press(/^Ganaste con Fran\./);
    await press('Borrar');
    await press('Sí, borrar partido');
    expect(screen.getByText('Partido borrado. Las estadísticas se recalcularon.')).toBeVisible();
    expect(screen).toHavePathname('/');
  });
});
