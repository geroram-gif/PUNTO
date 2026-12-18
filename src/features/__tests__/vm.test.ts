/** View-models: cada texto y cifra de los estados del prototipo. */
import type { Match } from '@/lib/stats';
import { blankDraft, initialState, type DemoScenario, type Draft } from '@/lib/store';

import { groupVM } from '../group/vm';
import { h2hVM } from '../h2h/vm';
import { homeVM } from '../home/vm';
import { matchSheetVM } from '../match/vm';
import { profileVM } from '../profile/vm';
import {
  bumpScore,
  clearSlot,
  draftFromMatch,
  groupChangeLosesData,
  guestError,
  invertSet,
  isDirty,
  pickOutcome,
  pickPlayer,
  playersReady,
  registerVM,
  selectDate,
  selectGroup,
  setFormat,
  setScore,
} from '../register/vm';
import { resultVM } from '../result/vm';
import { makeCtx } from '../shared/ctx';

const today = '2026-10-31';
const ctx = (scenario: DemoScenario = 'demo', longNames = false) =>
  makeCtx(initialState({ scenario, loading: false }), { me: 'tomi', today, longNames });

/** Solo «Los del Martes», sin partidos: el usuario todavía no jugó nada. */
const martesOnly = () => {
  const s = initialState({ scenario: 'grupo-sin-partidos', loading: false });
  s.groups = s.groups.filter((g) => g.id === 'martes');
  s.matches = [];
  return s;
};

const withMatch = (m: Partial<Match>) => {
  const s = martesOnly();
  s.matches.push({
    id: 'n1',
    groupId: 'martes',
    date: today,
    seq: 99,
    teamA: ['tomi', 'fran'],
    teamB: ['mati', 'bruno'],
    format: 'bo3',
    sets: [
      [6, 3],
      [4, 6],
      [7, 5],
    ],
    createdBy: 'tomi',
    edited: false,
    ...m,
  });
  return makeCtx(s, { me: 'tomi', today });
};

describe('Inicio', () => {
  it('demo: postal propia, grupos por actividad y diario sin repetir la postal', () => {
    const c = ctx();
    const vm = homeVM(c);
    expect(vm.dateLabel).toBe('Sábado 31 de octubre');
    expect(vm.meAvatar).toEqual(c.av('tomi', true));
    expect(vm.postcard).toMatchObject({
      id: 'm36',
      tone: 'win',
      outcome: 'Ganaste',
      kicker: 'Los del Jueves · Jue 29 oct',
      title: 'Ganaste con Fran.',
      top: { names: 'Vos y Fran', sets: [6, 6], won: true },
      bot: { names: 'Nico y Lean', sets: [4, 3], won: false },
    });
    expect(vm.postcard!.aria).toBe(
      'Ganaste con Fran. Ganaste: Vos y Fran ganaron a Nico y Lean 6 a 4 y 6 a 3. Los del Jueves, jueves 29 de octubre. Ver partido.',
    );
    // El id de la postal se filtra antes de tomar tres.
    expect(vm.diary.map((d) => [d.matchId, d.title, d.meta])).toEqual([
      ['m35', 'Ganaste con Bruno.', 'Los Pibes · Dom 25 oct'],
      ['m34', 'Ganaste con Mati.', 'Los del Jueves · Jue 22 oct'],
      ['m33', 'Perdiste con Facu.', 'Los Pibes · Dom 18 oct'],
    ]);
    expect(vm.groups.map((g) => [g.name, g.membersLabel, g.lastDateLabel])).toEqual([
      ['Los del Jueves', '8 miembros', 'Jue 29 oct'],
      ['Los Pibes', '10 miembros', 'Dom 25 oct'],
    ]);
    expect(vm.groupsAction).toBe('Ver todos');
    // Inicio no repite cifras del perfil.
    expect(Object.keys(vm)).not.toEqual(expect.arrayContaining(['win', 'streak', 'rival']));
  });
  it('usuario nuevo: sin cifras inventadas', () => {
    const vm = homeVM(ctx('usuario-nuevo'));
    expect([vm.hasData, vm.postcard, vm.groups, vm.diary]).toEqual([false, null, [], []]);
  });
  it('grupo sin partidos: «Sin partidos» y «Gestionar»', () => {
    const vm = homeVM(makeCtx(martesOnly(), { me: 'tomi', today }));
    const g = vm.groups[0];
    expect([g.name, g.membersLabel, g.lastDateLabel, g.aria]).toEqual([
      'Los del Martes',
      '5 miembros',
      'Sin partidos',
      'Los del Martes, 5 miembros, sin partidos todavía. Ver resumen.',
    ]);
    expect(vm.groupsAction).toBe('Gestionar');
    expect(vm.postcard).toBeNull();
  });
  it('debut ganado, debut perdido y partido de otros', () => {
    const won = homeVM(withMatch({})).postcard!;
    expect([won.title, won.tone, won.top.names, won.kicker]).toEqual([
      'Debut y victoria.',
      'win',
      'Vos y Fran',
      'Los del Martes · Hoy',
    ]);
    const lost = homeVM(withMatch({ sets: [[2, 6]], format: 'one', date: '2026-10-30' })).postcard!;
    expect([lost.title, lost.tone, lost.outcome, lost.top.names, lost.kicker]).toEqual([
      'Se viene revancha.',
      'loss',
      'Perdiste',
      'Mati y Bruno',
      'Los del Martes · Ayer',
    ]);
    const others = homeVM(withMatch({ teamA: ['caro', 'fran'] }));
    expect(others.postcard).toBeNull();
    expect(others.diary.map((d) => d.title)).toEqual(['Ganaron Caro y Fran.']);
  });
  it('fecha de otro año: con el año, sin cortar', () => {
    const c = ctx();
    expect([c.dayLabel('2026-10-31'), c.dayLabel('2026-10-30'), c.dayLabel('2025-12-20')]).toEqual([
      'Hoy',
      'Ayer',
      'Sáb 20 dic 2025',
    ]);
  });
});

describe('Grupo', () => {
  it('vacío: todos provisorios, sin ranking ni duplas', () => {
    const g = groupVM(ctx('grupo-sin-partidos'), 'martes')!;
    expect([g.isEmpty, g.place, g.duo, g.rivalry, g.ranking.length, g.showProvisional]).toEqual([
      true,
      null,
      null,
      null,
      0,
      true,
    ]);
    expect(g.provisional.map((r) => [r.name, r.meta, r.left])).toEqual([
      ['Bruno', 'Todavía no jugó', 'Faltan 5 partidos'],
      ['Caro', 'Todavía no jugó', 'Faltan 5 partidos'],
      ['Fran', 'Todavía no jugó', 'Faltan 5 partidos'],
      ['Mati', 'Todavía no jugó', 'Faltan 5 partidos'],
      ['Tomi', 'Todavía no jugó', 'Faltan 5 partidos'],
    ]);
    expect(g.emptyText).toBe(
      'Ya son 5. Cuando carguen el primer partido aparecen el ranking, las duplas y las rivalidades.',
    );
    expect(g.guestsLabel).toBe('1 invitado');
  });
  it('Los Pibes: provisorios con invitado y progreso', () => {
    const g = groupVM(ctx(), 'pibes')!;
    expect(g.provisional.map((r) => [r.name, r.guest, r.meta, r.left, r.played])).toEqual([
      ['Fede', true, '2 partidos · 1 ganado', 'Faltan 3 partidos', 2],
      ['Rama', false, '1 partido · 0 ganados', 'Faltan 4 partidos', 1],
    ]);
    expect(g.duos.map((d) => d.meta)).toEqual(['4 juntos · 3 G · 1 P · la del momento']);
    expect(g.more).toBe('+5');
    expect(g.provisional[0].aria).toBe(
      'Fede, invitado, 2 de 5 partidos para entrar al ranking. Ver cara a cara.',
    );
    expect(g.provisional[0].progressLabel).toBe('2 de 5 partidos');
  });
  it('ranking: encabezado del primer puesto y tabla desde el segundo', () => {
    const g = groupVM(ctx(), 'jueves')!;
    expect([g.leaderTitle, g.leaderLine]).toEqual(['#1', '#1 · Fran · 11 de 15 · 73%']);
    expect(g.leaders.map((r) => r.id)).toEqual(['fran']);
    expect(g.rest[0]).toMatchObject({ pos: '2', me: true });
    expect(g.rest).toHaveLength(g.ranking.length - 1);
  });
  it('empate por el primero: «Puesto compartido» y filas =1', () => {
    const s = initialState({ scenario: 'grupo-sin-partidos', loading: false });
    for (let i = 0; i < 5; i++)
      s.matches.push({
        id: 'e' + i,
        groupId: 'martes',
        date: '2026-10-0' + (i + 1),
        seq: i,
        teamA: ['tomi', 'fran'],
        teamB: ['mati', 'bruno'],
        format: 'one',
        sets: [[6, 2]],
        createdBy: 'tomi',
        edited: false,
      });
    const g = groupVM(makeCtx(s, { me: 'tomi', today }), 'martes')!;
    expect(g.leaderTitle).toBe('Puesto compartido');
    expect(g.leaders.map((r) => r.pos)).toEqual(['=1', '=1']);
    expect(g.rest.map((r) => r.pos)).toEqual(['=3', '=3']);
    expect(g.emptyText.startsWith('Ya son 5.')).toBe(true);
  });
  it('un solo integrante: «Ya estás en el grupo.» y singulares', () => {
    const s = initialState({ scenario: 'grupo-sin-partidos', loading: false });
    s.groups = s.groups.map((x) => (x.id === 'martes' ? { ...x, memberIds: ['tomi'] } : x));
    const g = groupVM(makeCtx(s, { me: 'tomi', today }), 'martes')!;
    expect(g.emptyText.startsWith('Ya estás en el grupo.')).toBe(true);
    expect(g.meta).toBe('1 miembro · sin partidos todavía');
  });
  it('sin grupo: null («Todavía no tenés grupos.»)', () => {
    expect(groupVM(ctx('usuario-nuevo'), null)).toBeNull();
  });
  it('nombres largos', () => {
    expect(groupVM(ctx('demo', true), 'jueves')!.name).toBe(
      'Los del Jueves de Olivos y alrededores',
    );
  });
});

describe('Cara a cara', () => {
  it('sin cruces (Fede en Los Pibes)', () => {
    const vm = h2hVM(ctx(), 'pibes', 'fede')!;
    expect([vm.hasHistory, vm.rvGuest, vm.emptyText, vm.chart, vm.meetings]).toEqual([
      false,
      true,
      'Todavía no compartieron cancha en Los Pibes. Cuando jueguen en lados opuestos, acá aparece el historial.',
      [],
      [],
    ]);
  });
  it('muestra chica (Pipo)', () => {
    const vm = h2hVM(ctx(), 'jueves', 'pipo')!;
    expect([vm.score, vm.title, vm.sub, vm.small, vm.together]).toEqual([
      '2-0',
      'Muestra chica.',
      '2 cruces. Todavía no hay veredicto.',
      true,
      'Como dupla: 1 partido juntos, 1 ganado.',
    ]);
    expect([vm.allLabel, vm.allTitle, vm.totalWord]).toEqual([
      'Ver los 2 cruces',
      'Los 2 cruces',
      'partidos',
    ]);
  });
  it('mano a mano (Gonza en Los Pibes) y tarjeta para compartir', () => {
    const vm = h2hVM(ctx(), 'pibes', 'gonza')!;
    expect([vm.score, vm.title]).toEqual(['3-2', 'Mano a mano.']);
    expect(vm.share.text).toBe('Tomi vs Gonza: 3-2 en Los Pibes. Mano a mano. PUNTO.');
  });
  it('gráfico: últimos 5 cruces del más viejo al más nuevo, sets desde mi lado', () => {
    const c = ctx();
    const vm = h2hVM(c, 'jueves', 'nico')!;
    expect(vm.total).toBeGreaterThan(5);
    expect(vm.chart).toHaveLength(5);
    // La lista completa va del más reciente al más antiguo; el gráfico la da vuelta.
    expect(vm.chart.map((b) => b.matchId)).toEqual(
      vm.meetings
        .slice(0, 5)
        .map((m) => m.matchId)
        .reverse(),
    );
    expect(vm.meetings).toHaveLength(vm.total);
    for (const b of vm.chart) {
      expect(b.label).toBe(b.mine + '-' + b.theirs);
      expect(b.mine > b.theirs).toBe(b.meWon);
      expect(Math.max(b.mine, b.theirs)).toBeLessThanOrEqual(2);
      expect(b.date).toMatch(/^\d{1,2} [a-z]{3}$/);
    }
    expect(vm.chartAria).toMatch(
      /^Sets de Tomi y Nico en los últimos 5 cruces, del más antiguo al más reciente\. /,
    );
    expect(vm.rivalLabel).toBe('Cambiar de rival. Actual, Nico');
    expect(vm.groupLabel).toBe('Cambiar de grupo. Actual, Los del Jueves');
  });
  it('un rival ajeno al grupo se descarta y se toma el primero disponible', () => {
    const vm = h2hVM(ctx(), 'pibes', 'nico')!;
    expect(vm.rivalId).not.toBe('nico');
    expect(vm.rivals.some((r) => r.id === vm.rivalId)).toBe(true);
  });
  it('único integrante: «Todavía no hay rivales en este grupo.» sin llamar al motor', () => {
    const s = martesOnly();
    s.groups = s.groups.map((g) => ({ ...g, memberIds: ['tomi'] }));
    const vm = h2hVM(makeCtx(s, { me: 'tomi', today }), 'martes', null)!;
    expect([vm.noRivals, vm.rivalId, vm.title, vm.total]).toEqual([
      true,
      null,
      'Todavía no hay rivales en este grupo.',
      0,
    ]);
  });
  it('sin grupos: null («Sin rivales todavía.»)', () => {
    expect(h2hVM(ctx('usuario-nuevo'), null, 'nico')).toBeNull();
  });
});

describe('Perfil', () => {
  it('demo: tablero completo desde el % global real', () => {
    const vm = profileVM(ctx(), 'jueves');
    expect([vm.scope, vm.since, vm.stage]).toEqual([
      'Perfil global · 2 grupos',
      'Desde julio de 2026',
      'full',
    ]);
    expect(vm.bento).toMatchObject({ pct: 64, pj: 22, g: 14, p: 8, best: 5, streak: { n: 3 } });
    expect(vm.bento!.rank).toMatchObject({
      groupId: 'jueves',
      groupName: 'Los del Jueves',
      label: '#2 de 7',
      provisional: null,
    });
    expect(vm.bento!.rank!.points).toHaveLength(8);
    expect(vm.breakdown).toMatchObject({ setsPct: 62, recent: null });
    expect(vm.breakdown!.setsAria).toBe('Sets: 32 ganados, 20 perdidos, 62 por ciento');
    // Historial completo, no los últimos 5.
    expect(vm.history).toHaveLength(22);
    expect(vm.history[3]).toMatchObject({
      won: false,
      title: 'Con Facu vs Bruno y Gonza',
      score: '3-6 4-6',
    });
    // Rivales por rival y grupo, con su ámbito.
    expect(vm.rivals.slice(0, 2).map((r) => [r.key, r.meta, r.score])).toEqual([
      ['nico@jueves', 'Los del Jueves · 10 cruces', '8-2'],
      ['lean@jueves', 'Los del Jueves · 5 cruces', '4-1'],
    ]);
    expect(vm.groups.map((g) => [g.meta, g.badge])).toEqual([
      ['14 PJ · 9 G · 64%', '#2'],
      ['8 PJ · 5 G · 63%', '#3'],
    ]);
  });
  it('usuario nuevo', () => {
    const vm = profileVM(ctx('usuario-nuevo'));
    expect([vm.hasData, vm.stage, vm.since, vm.scope, vm.bento]).toEqual([
      false,
      'empty',
      'Todavía sin partidos',
      'Perfil global · 0 grupos',
      null,
    ]);
  });
  it('1 partido: sin anillo, récord ni racha de uno', () => {
    const vm = profileVM(withMatch({}));
    expect(vm.stage).toBe('one');
    expect(vm.one).toMatchObject({
      title: '1 partido',
      line: 'Con Fran · Los del Martes',
      date: 'Hoy',
    });
    expect([vm.bento, vm.few, vm.breakdown]).toEqual([null, null, null]);
    expect(vm.groups[0]).toMatchObject({ meta: '1 partido · 1 ganado', badge: '1/5' });
  });
  it('2 a 4 partidos: balance compacto', () => {
    const s = martesOnly();
    const add = (id: string, seq: number, aWins: boolean) =>
      s.matches.push({
        id,
        groupId: 'martes',
        date: '2026-10-2' + seq,
        seq,
        teamA: ['tomi', 'fran'],
        teamB: ['mati', 'bruno'],
        format: 'one',
        sets: [aWins ? [6, 2] : [2, 6]],
        createdBy: 'tomi',
        edited: false,
      });
    add('a', 1, true);
    add('b', 2, false);
    add('c', 3, true);
    expect(profileVM(makeCtx(s, { me: 'tomi', today })).few!.title).toBe('Ganaste 2 de 3.');
    add('d', 4, true);
    expect(profileVM(makeCtx(s, { me: 'tomi', today })).few!.title).toBe('2 al hilo.');
    const lost = martesOnly();
    lost.matches = s.matches.slice(0, 2).map((m) => ({ ...m, sets: [[2, 6]] }));
    expect(profileVM(makeCtx(lost, { me: 'tomi', today })).few!.title).toBe('Jugaste 2 partidos.');
  });
});

describe('Registrar', () => {
  const c = ctx();
  const full = () => {
    let d = blankDraft('jueves', today);
    for (const p of ['tomi', 'fran', 'nico', 'lean']) d = pickPlayer(c, d, p);
    return d;
  };
  it('borrador vacío: pide jugadores y el primer set, sin placas falsas', () => {
    const vm = registerVM(c, blankDraft('jueves', today), false)!;
    expect([vm.title, vm.context, vm.countLabel, vm.courtMessage, vm.ok, vm.playersOk]).toEqual([
      'Nuevo partido',
      'Los del Jueves · Hoy',
      '0 de 4',
      'Faltan 4 jugadores.',
      false,
      false,
    ]);
    expect([vm.scoreHint, vm.scoreHintKind]).toEqual(['Completá el primer set.', 'todo']);
    expect(vm.slots.map((s) => s.text)).toEqual(['Elegí abajo', '', '', '']);
    expect(vm.slots.map((s) => s.isNext)).toEqual([true, false, false, false]);
    // Nadie libre recibe «A» por tener índice −1.
    expect(vm.picker.every((p) => p.tag === '' && p.team === null)).toBe(true);
  });
  it('placas A y B según la plaza; mensaje local «Falta 1 jugador.» y «4 de 4»', () => {
    let d = blankDraft('jueves', today);
    for (const p of ['tomi', 'fran', 'nico']) d = pickPlayer(c, d, p);
    let vm = registerVM(c, d, false)!;
    const tag = (id: string) => vm.picker.find((p) => p.id === id)!.tag;
    expect([tag('tomi'), tag('fran'), tag('nico'), tag('lean')]).toEqual(['A', 'A', 'B', '']);
    expect(vm.courtMessage).toBe('Falta 1 jugador.');
    expect(vm.picker.find((p) => p.id === 'nico')!.aria).toBe('Nicolás Ruiz, pareja B');
    expect(vm.slots[2].aria).toBe('Nicolás Ruiz, pareja B, quitar de la cancha');
    expect(vm.slots[3].aria).toBe('Próxima plaza, pareja B. Elegí abajo.');
    vm = registerVM(c, pickPlayer(c, d, 'lean'), false)!;
    expect([vm.courtMessage, vm.playersOk]).toEqual(['4 de 4', true]);
  });
  it('lleno: pide liberar una plaza; repetido: dice en qué pareja está y cómo quitarlo', () => {
    const d = full();
    expect(pickOutcome(d, 'mati')).toBe('full');
    expect(pickOutcome(d, 'nico')).toBe('duplicate');
    expect(pickPlayer(c, d, 'mati').notice).toBe('Ya están los 4. Tocá una plaza para liberarla.');
    expect(pickPlayer(c, d, 'nico').notice).toBe(
      'Nico ya está en la pareja B. Para quitarlo, tocá su plaza en la cancha.',
    );
    expect(clearSlot(d, 1).slots).toEqual(['tomi', null, 'nico', 'lean']);
    expect(playersReady(clearSlot(d, 1))).toBe(false);
  });
  it('marcador: sin cambio en los topes, atajos, invertir y una sola indicación', () => {
    let d = full();
    expect(bumpScore(d, 0, 0, -1)).toBe(d);
    d = setScore(d, 0, 6, 4);
    expect(setScore(d, 0, 6, 4)).toBe(d);
    let vm = registerVM(c, d, false)!;
    expect(vm.scoreHint).toBe('Completá el segundo set.');
    expect(vm.setRows[0].shortcuts.map((s) => s.label)).toEqual(['6-4', '6-3', '7-5', '7-6']);
    expect(vm.setRows[0].shortcuts[0].aria).toBe('Poner 6 a 4 para Tomi y Fran en Set 1');
    d = invertSet(setScore(d, 1, 6, 3), 1);
    vm = registerVM(c, d, false)!;
    expect(d.sets[1]).toEqual([3, 6]);
    expect([vm.setRows.length, vm.scoreHint]).toEqual([3, 'Completá el tercer set.']);
    d = setScore(d, 2, 6, 5);
    vm = registerVM(c, d, false)!;
    expect([vm.scoreHint, vm.scoreHintKind]).toEqual([
      '6-5 no cierra un set. Valen 6-0 a 6-4, 7-5 o 7-6.',
      'error',
    ]);
    vm = registerVM(c, setScore(d, 2, 4, 6), false)!;
    expect([vm.ok, vm.scoreHint, vm.scoreHintKind]).toEqual([true, 'Ganan Nico y Lean.', 'ok']);
    for (let i = 0; i < 7; i++) d = bumpScore(d, 0, 0, 1);
    expect(bumpScore(d, 0, 0, 1)).toBe(d);
  });
  it('cambiar de formato limpia el tercero incompatible', () => {
    let d = setScore(setScore(setScore(full(), 0, 6, 4), 1, 3, 6), 2, 7, 5);
    d = setFormat(d, 'st');
    expect(d.sets).toEqual([
      [6, 4],
      [3, 6],
      [0, 0],
    ]);
    const vm = registerVM(c, d, false)!;
    expect([vm.setRows[2].label, vm.setRows[2].shortcuts, vm.scoreHint]).toEqual([
      'Súper',
      [],
      'Completá el súper tie-break.',
    ]);
    expect(setFormat(d, 'st')).toBe(d);
  });
  it('súper tie-break: tope 25, anuncia puntos', () => {
    let d: Draft = {
      ...blankDraft('jueves', today),
      format: 'st',
      sets: [
        [6, 3],
        [4, 6],
        [0, 0],
      ],
    };
    for (let i = 0; i < 30; i++) d = bumpScore(d, 2, 0, 1);
    const vm = registerVM(c, d, false)!;
    expect(vm.setRows.map((r) => r.label)).toEqual(['Set 1', 'Set 2', 'Súper']);
    expect(vm.setRows[2].a).toBe(25);
    expect(vm.setRows[2].ariaIncA).toBe('Sumar un punto a Pareja A en Súper');
    expect(vm.setRows[2].err).toBe(
      '25-0 no cierra el súper tie-break. Se gana llegando a 10 con 2 de diferencia.',
    );
  });
  it('cambiar de grupo borra parejas, resultado, avisos e invitado, no la fecha', () => {
    const d0 = { ...setScore(full(), 0, 6, 4), guestName: 'Lu', addingGuest: true };
    const dated = selectDate(d0, 'ayer', today);
    expect(groupChangeLosesData(dated)).toBe(true);
    expect(groupChangeLosesData(blankDraft('jueves', today))).toBe(false);
    const d = selectGroup(dated, 'pibes', false);
    expect([d.groupId, d.slots, d.sets[0], d.guestName, d.addingGuest, d.date]).toEqual([
      'pibes',
      [null, null, null, null],
      [0, 0],
      '',
      false,
      '2026-10-30',
    ]);
    expect(selectGroup(dated, 'pibes', true)).toBe(dated);
    expect(isDirty(d, blankDraft('pibes', today))).toBe(true);
    expect(isDirty(blankDraft('pibes', today), blankDraft('pibes', today))).toBe(false);
  });
  it('fechas e invitados', () => {
    expect(selectDate(blankDraft('jueves', today), 'ayer', today).date).toBe('2026-10-30');
    expect(
      registerVM(c, selectDate(blankDraft('jueves', today), 'ayer', today), false)!.context,
    ).toBe('Los del Jueves · Ayer');
    expect(guestError(c, 'jueves', ' ')).toBe('Escribí un nombre.');
    expect(guestError(c, 'jueves', 'pipo')).toBe('Ya hay alguien con ese nombre en el grupo.');
    expect(guestError(c, 'jueves', 'Lucho')).toBe('');
  });
  it('corregir: bloquea el cambio de grupo', () => {
    const vm = registerVM(c, draftFromMatch(c, 'm36'), true)!;
    expect([vm.title, vm.ok, vm.groups.map((g) => g.locked)]).toEqual([
      'Corregir partido',
      true,
      [false, true],
    ]);
    expect(vm.review!.meta).toBe('Jue 29 oct · Los del Jueves · Mejor de 3');
  });
});

describe('Resultado', () => {
  const demoWith = (m: Partial<Match>) => {
    const s = initialState({ scenario: 'demo', loading: false });
    s.matches.push({
      id: 'n1',
      groupId: 'jueves',
      date: today,
      seq: 99,
      teamA: ['tomi', 'fran'],
      teamB: ['nico', 'lean'],
      format: 'one',
      sets: [[6, 2]],
      createdBy: 'tomi',
      edited: false,
      ...m,
    });
    return resultVM(makeCtx(s, { me: 'tomi', today }), 'n1')!;
  };
  it('derrota: revancha, sin corona ni cargada', () => {
    const vm = demoWith({ teamA: ['nico', 'lean'], teamB: ['tomi', 'fran'] });
    expect([vm.groupName, vm.dateLabel, vm.winnerNames, vm.loserNames, vm.sets]).toEqual([
      'Los del Jueves',
      'Hoy',
      'Nico y Lean',
      'Tomi y Fran',
      ['6-2'],
    ]);
    expect([vm.scoreRows, vm.scoreSize]).toEqual([[['6-2']], 94]);
    expect([vm.outcome, vm.headline, vm.detail, vm.art, vm.streak]).toEqual([
      'loss',
      'Se viene revancha.',
      'Venías de 3 al hilo. La próxima es tuya.',
      'ball',
      0,
    ]);
    expect(vm.h2h!.label).toBe('Cara a cara con Nico · 8-3');
  });
  it('racha real: «4 al hilo.» con pelotas', () => {
    const vm = demoWith({});
    expect([vm.outcome, vm.headline, vm.detail, vm.art, vm.streak]).toEqual([
      'win',
      '4 al hilo.',
      'Sumaste 4 victorias seguidas.',
      'balls',
      4,
    ]);
  });
  it('si ganó B se invierte cada set; un súper de dos cifras pasa a dos filas', () => {
    const vm = demoWith({
      teamA: ['nico', 'lean'],
      teamB: ['tomi', 'fran'],
      format: 'st',
      sets: [
        [6, 4],
        [3, 6],
        [10, 12],
      ],
    });
    expect(vm.sets).toEqual(['4-6', '6-3', '12-10']);
    expect([vm.scoreRows, vm.scoreSize]).toEqual([[['4-6', '6-3'], ['12-10']], 52]);
    expect(vm.scoreAria).toBe('Tomi y Fran ganaron 4 a 6, 6 a 3, 12 a 10');
  });
  it('partido atrasado: sin la racha de hoy, solo el resultado', () => {
    const vm = demoWith({ date: '2026-09-01' });
    expect([vm.backdated, vm.headline, vm.art, vm.streak]).toEqual([
      true,
      'Ganaron Tomi y Fran.',
      'ball',
      0,
    ]);
    expect(vm.detail).toBe('Partido del Mar 1 sep. Las cifras ya se recalcularon.');
  });
  it('debut y victoria', () => {
    const vm = resultVM(withMatch({}), 'n1')!;
    expect([vm.headline, vm.detail, vm.art, vm.scoreSize]).toEqual([
      'Debut y victoria.',
      'Ganaste tu primer partido.',
      'ball',
      40,
    ]);
  });
  it('«Arriba de todos.» al quedar #1 sin empate', () => {
    const s = martesOnly();
    const add = (id: string, teamA: [string, string], teamB: [string, string], seq: number) =>
      s.matches.push({
        id,
        groupId: 'martes',
        date: today,
        seq,
        teamA,
        teamB,
        format: 'one',
        sets: [[6, 2]],
        createdBy: 'tomi',
        edited: false,
      });
    for (let i = 0; i < 5; i++) add('p' + i, ['tomi', 'fran'], ['mati', 'bruno'], i + 1);
    add('n1', ['tomi', 'mati'], ['fran', 'bruno'], 10);
    const vm = resultVM(makeCtx(s, { me: 'tomi', today }), 'n1')!;
    expect([vm.headline, vm.detail, vm.art]).toEqual([
      'Arriba de todos.',
      'Quedaste #1 en Los del Martes.',
      'crown',
    ]);
  });
  it('partido sin Tomi: «Ganaron…», sin consecuencias personales', () => {
    const vm = demoWith({
      date: '2026-10-30',
      teamA: ['nico', 'lean'],
      teamB: ['mati', 'fran'],
    });
    expect([vm.dateLabel, vm.outcome, vm.headline, vm.detail, vm.h2h]).toEqual([
      'Ayer',
      'third',
      'Ganaron Nico y Lean.',
      'Es el partido 25 de Los del Jueves.',
      null,
    ]);
  });
});

describe('Detalle de partido', () => {
  it('permisos: miembro común no corrige lo que cargó otro', () => {
    const vm = matchSheetVM(ctx(), 'm33')!;
    expect([vm.canEdit, vm.permNote]).toEqual([
      false,
      'Solo quien lo cargó (Gonza) o un admin del grupo puede corregirlo.',
    ]);
  });
  it('borrado: texto e impacto', () => {
    const vm = matchSheetVM(ctx(), 'm36')!;
    expect(vm.meta).toBe('Jueves 29 de octubre · Los del Jueves');
    expect(vm.del.text).toBe(
      'Tomi y Fran 6-4 6-3 a Nico y Lean, jueves 29 de octubre. Se recalculan el ranking, las rachas, las duplas y los cara a cara de los 4 jugadores. No se puede deshacer.',
    );
    expect(vm.del.impact).toBe(
      'En Los del Jueves pasarías de 64% a 62%. Tu racha actual quedaría en 2 ganados.',
    );
  });
  it('sin Tomi en la cancha: no muestra impacto', () => {
    expect(matchSheetVM(ctx(), 'm01')!.del.impact).toBeNull();
  });
});
