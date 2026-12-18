import { plural } from '@/lib/format';
import {
  fmtLong,
  newestFirst,
  playerStats,
  sideOf,
  winnerOf,
  type Match,
  type PlayerId,
} from '@/lib/stats';

import { capitalize, type AvatarVM, type Ctx } from '../shared/ctx';

/** Una fila de la postal: dos identidades, sus nombres y los games de cada set. */
export interface PostcardRowVM {
  names: string;
  avatars: [AvatarVM, AvatarVM];
  sets: number[];
  won: boolean;
}

/** Postal del último partido propio (Inicio). La pareja ganadora siempre va arriba. */
export interface PostcardVM {
  id: string;
  /** `win` → mitad superior lime; `loss` → lilac. */
  tone: 'win' | 'loss';
  /** Grupo y día en una línea propia. */
  kicker: string;
  /** Titular de dos líneas, sin inventar cómo se vivió el partido. */
  title: string;
  /** «Ganaste» / «Perdiste»: el resultado nunca se comunica solo con color. */
  outcome: string;
  top: PostcardRowVM;
  bot: PostcardRowVM;
  aria: string;
}

export interface GroupCardVM {
  id: string;
  ini: string;
  bg: string;
  name: string;
  stack: AvatarVM[];
  more: string | null;
  membersLabel: string;
  /** «Hoy», «Ayer», «Jue 29 oct» o «Sin partidos». */
  lastDateLabel: string;
  lastDateAria: string;
  aria: string;
}

export interface DiaryVM {
  matchId: string;
  gini: string;
  gbg: string;
  title: string;
  meta: string;
  score: string;
  aria: string;
}

export interface HomeVM {
  meName: string;
  meAvatar: AvatarVM;
  dateLabel: string;
  /** Jugó al menos un partido propio. */
  hasData: boolean;
  postcard: PostcardVM | null;
  groups: GroupCardVM[];
  /** «Ver todos» con varios grupos; «Gestionar» con uno (mismas acciones). */
  groupsAction: string;
  groupsActionAria: string;
  diary: DiaryVM[];
}

const DIARY_MAX = 3;
const STACK_MAX = 4;

/** Inicio: qué pasó en la cancha. Sin porcentajes, rachas ni progreso al ranking. */
export function homeVM(c: Ctx): HomeVM {
  const { me } = c;
  const gs = playerStats(c.myMatches, me);
  const lastMine = newestFirst(gs.matches)[0] ?? null;
  const groups = groupCards(c);
  const one = groups.length === 1;
  return {
    meName: c.pl(me).name,
    meAvatar: c.av(me, true),
    dateLabel: capitalize(fmtLong(c.today)),
    hasData: gs.pj > 0,
    postcard: lastMine ? postcard(c, lastMine, gs.pj === 1) : null,
    groups,
    groupsAction: one ? 'Gestionar' : 'Ver todos',
    groupsActionAria: one
      ? 'Gestionar grupos: cambiar, crear o unirte'
      : 'Ver todos tus grupos, crear o unirte',
    // El id de la postal se filtra antes de tomar tres: nunca se repite el mismo partido.
    diary: newestFirst(c.myMatches)
      .filter((m) => m.id !== lastMine?.id)
      .slice(0, DIARY_MAX)
      .map((m) => diaryRow(c, m)),
  };
}

function teamNames(c: Ctx, team: readonly PlayerId[]): string {
  const { me } = c;
  if (team.includes(me)) {
    const partner = team.find((x) => x !== me);
    return 'Vos y ' + (partner ? c.pl(partner).name : '');
  }
  return c.names(team);
}

function setsAria(sets: number[][]): string {
  const parts = sets.map(([a, b]) => a + ' a ' + b);
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' y ' + parts.at(-1) : parts[0];
}

function postcard(c: Ctx, m: Match, debut: boolean): PostcardVM {
  const { me } = c;
  const w = winnerOf(m);
  const side = sideOf(m, me);
  const won = side === w;
  const winT = w === 'B' ? m.teamB : m.teamA;
  const losT = w === 'B' ? m.teamA : m.teamB;
  const card = c.card(m);
  const g = c.gById(m.groupId);
  const gname = g ? c.gname(g) : '';
  const partner = (side === 'A' ? m.teamA : m.teamB).find((x) => x !== me);
  const partnerName = partner ? c.pl(partner).name : '';
  const winners = winT.map((x) => c.pl(x).name).join(' y ');
  const title = debut
    ? won
      ? 'Debut y victoria.'
      : 'Se viene revancha.'
    : won
      ? 'Ganaste con ' + partnerName + '.'
      : 'Ganaron ' + winners + '.';
  const sets = card.topSets.map((v, i) => [v, card.botSets[i]]);
  const top = teamNames(c, winT);
  const bot = teamNames(c, losT);
  return {
    id: m.id,
    tone: won ? 'win' : 'loss',
    kicker: gname + ' · ' + c.dayLabel(m.date),
    title,
    outcome: won ? 'Ganaste' : 'Perdiste',
    top: {
      names: top,
      avatars: [c.av(winT[0], false), c.av(winT[1], false)],
      sets: card.topSets,
      won: true,
    },
    bot: {
      names: bot,
      avatars: [c.av(losT[0], false), c.av(losT[1], false)],
      sets: card.botSets,
      won: false,
    },
    aria:
      title +
      ' ' +
      (won ? 'Ganaste' : 'Perdiste') +
      ': ' +
      top +
      ' ganaron a ' +
      bot +
      ' ' +
      setsAria(sets) +
      '. ' +
      gname +
      ', ' +
      c.dayAria(m.date) +
      '. Ver partido.',
  };
}

function diaryRow(c: Ctx, m: Match): DiaryVM {
  const { me } = c;
  const w = winnerOf(m);
  const side = sideOf(m, me);
  const top = w === 'B' ? m.teamB : m.teamA;
  const bot = w === 'B' ? m.teamA : m.teamB;
  const g = c.gById(m.groupId)!;
  const mine = side === 'A' ? m.teamA : m.teamB;
  const partner = mine.find((x) => x !== me);
  const partnerName = partner ? c.pl(partner).name : '';
  // Si participó, en segunda persona; si no, en tercera.
  const title = !side
    ? 'Ganaron ' + c.names(top) + '.'
    : side === w
      ? 'Ganaste con ' + partnerName + '.'
      : 'Perdiste con ' + partnerName + '.';
  return {
    matchId: m.id,
    gini: g.initials,
    gbg: g.color,
    title,
    meta: c.gname(g) + ' · ' + c.dayLabel(m.date),
    score: c.scoreFor(m, w),
    aria:
      c.names(top) +
      ' le ganaron a ' +
      c.names(bot) +
      ' en ' +
      c.gname(g) +
      ', ' +
      c.dayAria(m.date) +
      ', ' +
      c.scoreFor(m, w) +
      '. Ver detalle.',
  };
}

/** Accesos a grupos ordenados por actividad reciente (los sin partidos, al final). */
function groupCards(c: Ctx): GroupCardVM[] {
  const rows = c.myGroups.map((g, order) => {
    const last = newestFirst(c.gm(g.id))[0];
    const n = g.memberIds.length;
    const membersLabel = plural(n, 'miembro', 'miembros');
    const lastDateLabel = last ? c.dayLabel(last.date) : 'Sin partidos';
    const lastDateAria = last ? 'último partido ' + c.dayAria(last.date) : 'sin partidos todavía';
    const vm: GroupCardVM = {
      id: g.id,
      ini: g.initials,
      bg: g.color,
      name: c.gname(g),
      stack: g.memberIds.slice(0, STACK_MAX).map((i) => c.av(i, false)),
      more: n > STACK_MAX ? '+' + (n - STACK_MAX) : null,
      membersLabel,
      lastDateLabel,
      lastDateAria,
      aria: c.gname(g) + ', ' + membersLabel + ', ' + lastDateAria + '. Ver resumen.',
    };
    return { vm, key: last ? last.date + ':' + String(last.seq).padStart(6, '0') : '', order };
  });
  rows.sort((a, b) => (a.key === b.key ? a.order - b.order : a.key < b.key ? 1 : -1));
  return rows.map((r) => r.vm);
}
