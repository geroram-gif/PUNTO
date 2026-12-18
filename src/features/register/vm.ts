import { missing } from '@/lib/format';
import { analyze, fmtShort, type GroupId, type PlayerId, type SetScore } from '@/lib/stats';
import type { Draft } from '@/lib/store/draft';

import type { AvatarVM, Ctx } from '../shared/ctx';

export type Team = 'A' | 'B';
export type WizardStep = 1 | 2 | 3;

export interface SlotVM {
  index: number;
  team: Team;
  filled: boolean;
  isNext: boolean;
  playerId: PlayerId | null;
  av: AvatarVM | null;
  text: string;
  aria: string;
}

export interface PickerItemVM {
  id: PlayerId;
  name: string;
  av: AvatarVM;
  guest: boolean;
  /** Pareja en la que ya está; null si está libre. */
  team: Team | null;
  /** Placa: '' si está libre (nunca «A» por tener índice −1). */
  tag: '' | Team;
  aria: string;
  hint: string;
}

export interface ShortcutVM {
  label: string;
  a: number;
  b: number;
  aria: string;
}

export interface SetRowVM {
  index: number;
  label: string;
  isSuper: boolean;
  a: number;
  b: number;
  err: string;
  ariaIncA: string;
  ariaDecA: string;
  ariaIncB: string;
  ariaDecB: string;
  /** Atajos de marcador completo (solo sets comunes); siempre editables, sin preselección. */
  shortcuts: ShortcutVM[];
  invertAria: string;
  canInvert: boolean;
}

export interface RegisterVM {
  title: string;
  editing: boolean;
  /** «Los del Jueves · Hoy» (encabezado del asistente). */
  context: string;
  groups: {
    id: GroupId;
    name: string;
    ini: string;
    bg: string;
    selected: boolean;
    locked: boolean;
  }[];
  dates: { mode: Draft['dateMode']; label: string; selected: boolean }[];
  showDateInput: boolean;
  slots: SlotVM[];
  slotsA: SlotVM[];
  slotsB: SlotVM[];
  picker: PickerItemVM[];
  filled: number;
  countLabel: string;
  /** Un solo mensaje local del paso 2: «Falta 1 jugador.» o «4 de 4». */
  courtMessage: string;
  playersOk: boolean;
  formats: { format: Draft['format']; label: string; selected: boolean }[];
  teamALabel: string;
  teamBLabel: string;
  setRows: SetRowVM[];
  /** Una sola indicación del paso 3 (qué falta, el error local o quién gana). */
  scoreHint: string;
  scoreHintKind: 'todo' | 'error' | 'ok';
  ok: boolean;
  review: {
    meta: string;
    a: string;
    b: string;
    winA: boolean;
    winB: boolean;
    setsA: number[];
    setsB: number[];
  } | null;
}

/** Títulos de cada paso (se anuncian una vez al llegar). */
export const STEP_TITLES: Readonly<Record<WizardStep, string>> = {
  1: '¿Dónde y cuándo?',
  2: '¿Quiénes jugaron?',
  3: '¿Cómo salió?',
};

/** Atajos de un set común: siempre a favor de la pareja A; «Invertir» los da vuelta. */
const SET_SHORTCUTS: readonly SetScore[] = [
  [6, 4],
  [6, 3],
  [7, 5],
  [7, 6],
];

const ORDINAL = ['primer', 'segundo', 'tercer'] as const;

/** Día anterior a `today` (YYYY-MM-DD). */
export function yesterdayOf(today: string): string {
  const p = today.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] - 1)).toISOString().slice(0, 10);
}

const teamOf = (i: number): Team => (i < 2 ? 'A' : 'B');

function slotVM(c: Ctx, dr: Draft, i: number): SlotVM {
  const id = dr.slots[i];
  const team = teamOf(i);
  if (id) {
    const p = c.pl(id);
    return {
      index: i,
      team,
      filled: true,
      isNext: false,
      playerId: id,
      av: c.av(id, true),
      text: p.name,
      aria: p.fullName + ', pareja ' + team + ', quitar de la cancha',
    };
  }
  const isNext = i === dr.slots.indexOf(null);
  return {
    index: i,
    team,
    filled: false,
    isNext,
    playerId: null,
    av: null,
    text: isNext ? 'Elegí abajo' : '',
    aria: isNext
      ? 'Próxima plaza, pareja ' + team + '. Elegí abajo.'
      : 'Plaza libre, pareja ' + team,
  };
}

function pickerVM(c: Ctx, dr: Draft, memberIds: readonly PlayerId[]): PickerItemVM[] {
  return memberIds.map((id) => {
    const p = c.pl(id);
    const at = dr.slots.indexOf(id);
    const team: Team | null = at < 0 ? null : teamOf(at);
    return {
      id,
      name: p.name,
      av: c.av(id, false),
      guest: p.isGuest,
      team,
      tag: at < 0 ? '' : at < 2 ? 'A' : 'B',
      aria: p.fullName + (p.isGuest ? ', invitado' : '') + (team ? ', pareja ' + team : ''),
      hint: team ? 'Ya está en la cancha. Para quitarlo, tocá su plaza.' : '',
    };
  });
}

function setRowVM(dr: Draft, i: number, err: string, aLabel: string, bLabel: string): SetRowVM {
  const isSuper = dr.format === 'st' && i === 2;
  const label = isSuper ? 'Súper' : 'Set ' + (i + 1);
  const unit = isSuper ? 'un punto' : 'un game';
  const [a, b] = dr.sets[i];
  return {
    index: i,
    label,
    isSuper,
    a,
    b,
    err,
    ariaIncA: 'Sumar ' + unit + ' a ' + aLabel + ' en ' + label,
    ariaDecA: 'Restar ' + unit + ' a ' + aLabel + ' en ' + label,
    ariaIncB: 'Sumar ' + unit + ' a ' + bLabel + ' en ' + label,
    ariaDecB: 'Restar ' + unit + ' a ' + bLabel + ' en ' + label,
    shortcuts: isSuper
      ? []
      : SET_SHORTCUTS.map(([x, y]) => ({
          label: x + '-' + y,
          a: x,
          b: y,
          aria: 'Poner ' + x + ' a ' + y + ' para ' + aLabel + ' en ' + label,
        })),
    invertAria: 'Invertir ' + label + ': ' + a + ' a ' + b + ' pasa a ' + b + ' a ' + a,
    canInvert: a !== b,
  };
}

/** La indicación única del paso 3. Nunca un número suelto. */
function scoreHintOf(
  dr: Draft,
  an: ReturnType<typeof analyze>,
  winnerLabel: string,
): Pick<RegisterVM, 'scoreHint' | 'scoreHintKind'> {
  if (an.ok) return { scoreHint: 'Ganan ' + winnerLabel + '.', scoreHintKind: 'ok' };
  for (let i = 0; i < an.visible; i++) {
    const [a, b] = dr.sets[i];
    if (a === 0 && b === 0) {
      const isSuper = dr.format === 'st' && i === 2;
      return {
        scoreHint: isSuper ? 'Completá el súper tie-break.' : 'Completá el ' + ORDINAL[i] + ' set.',
        scoreHintKind: 'todo',
      };
    }
    if (an.setErrs[i]) return { scoreHint: an.setErrs[i], scoreHintKind: 'error' };
  }
  return { scoreHint: 'El resultado todavía no define ganador.', scoreHintKind: 'todo' };
}

/** Registrar o corregir partido (asistente de tres pasos). Sin grupo válido: null. */
export function registerVM(c: Ctx, dr: Draft | null, editing: boolean): RegisterVM | null {
  const rg = dr ? c.gById(dr.groupId) : undefined;
  if (!dr || !rg) return null;
  const an = analyze(dr.format, dr.sets, dr.slots);
  const slots = [0, 1, 2, 3].map((i) => slotVM(c, dr, i));
  const filled = dr.slots.filter(Boolean).length;
  const teamALabel = dr.slots[0] && dr.slots[1] ? c.names([dr.slots[0], dr.slots[1]]) : 'Pareja A';
  const teamBLabel = dr.slots[2] && dr.slots[3] ? c.names([dr.slots[2], dr.slots[3]]) : 'Pareja B';
  const setRows: SetRowVM[] = [];
  for (let i = 0; i < an.visible; i++)
    setRows.push(setRowVM(dr, i, an.setErrs[i] || '', teamALabel, teamBLabel));
  const vs = dr.sets.slice(0, an.visible);
  const day = dr.dateMode === 'hoy' ? 'Hoy' : dr.dateMode === 'ayer' ? 'Ayer' : fmtShort(dr.date);
  return {
    title: editing ? 'Corregir partido' : 'Nuevo partido',
    editing,
    context: c.gname(rg) + ' · ' + day,
    groups: c.myGroups.map((x) => ({
      id: x.id,
      name: c.gname(x),
      ini: x.initials,
      bg: x.color,
      selected: x.id === dr.groupId,
      locked: editing && x.id !== dr.groupId,
    })),
    dates: (
      [
        ['hoy', 'Hoy'],
        ['ayer', 'Ayer'],
        ['otra', 'Otra fecha'],
      ] as const
    ).map(([mode, label]) => {
      const on = dr.dateMode === mode;
      return { mode, label: mode === 'otra' && on ? fmtShort(dr.date) : label, selected: on };
    }),
    showDateInput: dr.dateMode === 'otra',
    slots,
    slotsA: slots.slice(0, 2),
    slotsB: slots.slice(2),
    picker: pickerVM(c, dr, rg.memberIds),
    filled,
    countLabel: filled + ' de 4',
    courtMessage: filled === 4 ? '4 de 4' : missing(4 - filled, 'jugador', 'jugadores') + '.',
    playersOk: playersReady(dr),
    formats: (
      [
        ['one', '1 set'],
        ['bo3', 'Mejor de 3'],
        ['st', '2 + súper'],
      ] as const
    ).map(([format, label]) => ({ format, label, selected: dr.format === format })),
    teamALabel,
    teamBLabel,
    setRows,
    ...scoreHintOf(dr, an, an.winner === 'B' ? teamBLabel : teamALabel),
    ok: an.ok,
    review: an.ok
      ? {
          meta:
            (dr.dateMode === 'hoy' ? 'Hoy' : fmtShort(dr.date)) +
            ' · ' +
            c.gname(rg) +
            ' · ' +
            { one: '1 set', bo3: 'Mejor de 3', st: '2 sets + súper' }[dr.format],
          a: teamALabel,
          b: teamBLabel,
          winA: an.winner === 'A',
          winB: an.winner === 'B',
          setsA: vs.map((x) => x[0]),
          setsB: vs.map((x) => x[1]),
        }
      : null,
  };
}

/* ---------- Operaciones del borrador (puras: sin cambio devuelven el mismo objeto) ---------- */

/** Cuatro jugadores distintos en las cuatro plazas. */
export function playersReady(dr: Draft): boolean {
  const ids = dr.slots.filter((x): x is PlayerId => !!x);
  return ids.length === 4 && new Set(ids).size === 4;
}

export type PickOutcome = 'assign' | 'duplicate' | 'full';

/** Qué pasa al tocar a alguien del selector (para el pulso y el vuelo). */
export function pickOutcome(dr: Draft, id: PlayerId): PickOutcome {
  if (dr.slots.indexOf(id) >= 0) return 'duplicate';
  return dr.slots.indexOf(null) < 0 ? 'full' : 'assign';
}

/** Elegir un jugador del selector: va al primer lugar libre; avisa duplicados o lleno. */
export function pickPlayer(c: Ctx, dr: Draft, id: PlayerId): Draft {
  const at = dr.slots.indexOf(id);
  if (at >= 0)
    return {
      ...dr,
      notice:
        c.pl(id).name +
        ' ya está en la pareja ' +
        teamOf(at) +
        '. Para quitarlo, tocá su plaza en la cancha.',
    };
  const idx = dr.slots.indexOf(null);
  if (idx < 0) return { ...dr, notice: 'Ya están los 4. Tocá una plaza para liberarla.' };
  const slots = dr.slots.slice();
  slots[idx] = id;
  return { ...dr, slots, notice: '' };
}

/** Tocar un lugar ocupado lo libera. */
export function clearSlot(dr: Draft, i: number): Draft {
  if (!dr.slots[i]) return dr;
  const slots = dr.slots.slice();
  slots[i] = null;
  return { ...dr, slots, notice: '' };
}

const maxFor = (dr: Draft, i: number) => (dr.format === 'st' && i === 2 ? 25 : 7);

/** Sumar o restar un game (0 a 7 en sets, 0 a 25 en el súper tie-break). En el tope, sin cambio. */
export function bumpScore(dr: Draft, i: number, team: 0 | 1, delta: 1 | -1): Draft {
  const next = Math.max(0, Math.min(maxFor(dr, i), dr.sets[i][team] + delta));
  if (next === dr.sets[i][team]) return dr;
  const sets = dr.sets.map((x) => [x[0], x[1]] as SetScore);
  sets[i][team] = next;
  return { ...dr, sets };
}

/** Atajo de marcador completo para un set. */
export function setScore(dr: Draft, i: number, a: number, b: number): Draft {
  if (dr.sets[i][0] === a && dr.sets[i][1] === b) return dr;
  const sets = dr.sets.map((x, k) => (k === i ? ([a, b] as SetScore) : ([x[0], x[1]] as SetScore)));
  return { ...dr, sets };
}

/** Da vuelta un set (lo ganó la otra pareja). */
export function invertSet(dr: Draft, i: number): Draft {
  return setScore(dr, i, dr.sets[i][1], dr.sets[i][0]);
}

/** Cambiar el formato limpia el tercero: un set común y un súper no son compatibles. */
export function setFormat(dr: Draft, format: Draft['format']): Draft {
  if (format === dr.format) return dr;
  const sets = dr.sets.map((x, k) => (k === 2 ? ([0, 0] as SetScore) : ([x[0], x[1]] as SetScore)));
  return { ...dr, format, sets };
}

/** Al cambiar de grupo se borran parejas, resultado, avisos e invitado en curso (no la fecha). */
export function selectGroup(dr: Draft, groupId: GroupId, editing: boolean): Draft {
  if (groupId === dr.groupId || editing) return dr;
  return {
    ...dr,
    groupId,
    slots: [null, null, null, null],
    sets: [
      [0, 0],
      [0, 0],
      [0, 0],
    ],
    notice: '',
    addingGuest: false,
    guestName: '',
    guestErr: '',
  };
}

/** Cambiar de grupo pide confirmación si ya hay jugadores, sets o un invitado a medio cargar. */
export function groupChangeLosesData(dr: Draft): boolean {
  return (
    dr.slots.some(Boolean) ||
    dr.sets.some((s) => s[0] !== 0 || s[1] !== 0) ||
    dr.guestName.trim() !== ''
  );
}

/** Hay algo cargado respecto del borrador inicial (para confirmar antes de cerrar). */
export function isDirty(dr: Draft, base: Draft): boolean {
  const key = (d: Draft) =>
    JSON.stringify([d.groupId, d.dateMode, d.date, d.slots, d.format, d.sets, d.guestName.trim()]);
  return key(dr) !== key(base);
}

export function selectDate(dr: Draft, mode: Draft['dateMode'], today: string): Draft {
  const date = mode === 'hoy' ? today : mode === 'ayer' ? yesterdayOf(today) : dr.date;
  return { ...dr, dateMode: mode, date };
}

/** Validación del nombre de invitado; devuelve el error o '' si se puede sumar. */
export function guestError(c: Ctx, groupId: GroupId, name: string): string {
  const nm = name.trim();
  if (!nm) return 'Escribí un nombre.';
  const g = c.gById(groupId);
  const dup = !!g && g.memberIds.some((i) => c.pl(i).name.toLowerCase() === nm.toLowerCase());
  return dup ? 'Ya hay alguien con ese nombre en el grupo.' : '';
}

/** Borrador para corregir un partido existente. */
export function draftFromMatch(c: Ctx, matchId: string): Draft | null {
  const m = c.matches.find((x) => x.id === matchId);
  if (!m) return null;
  return {
    groupId: m.groupId,
    dateMode: m.date === c.today ? 'hoy' : 'otra',
    date: m.date,
    slots: [...m.teamA, ...m.teamB],
    format: m.format,
    sets: [0, 1, 2].map(
      (i) => (m.sets[i] ? [m.sets[i][0], m.sets[i][1]] : [0, 0]) as [number, number],
    ),
    notice: '',
    addingGuest: false,
    guestName: '',
    guestErr: '',
  };
}
