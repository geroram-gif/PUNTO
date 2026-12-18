import { plural } from '@/lib/format';
import {
  analyze,
  chrono,
  h2h,
  playerStats,
  rankOf,
  sideOf,
  winnerOf,
  type Match,
  type MatchId,
} from '@/lib/stats';

import type { AvatarVM, Ctx } from '../shared/ctx';

export type ResultArt = 'crown' | 'balls' | 'ball';

export interface ResultVM {
  matchId: MatchId;
  groupId: string;
  groupName: string;
  dateLabel: string;
  winners: AvatarVM[];
  losers: AvatarVM[];
  winnerNames: string;
  loserNames: string;
  /** Sets desde el lado ganador («6-4»): si ganó B se invierte cada set. */
  sets: string[];
  /** Filas del marcador: una sola, o dos tabulares si hay un súper de dos cifras (12-10). */
  scoreRows: string[][];
  scoreSize: number;
  scoreAria: string;
  /** Quién cargó y cómo le fue: festejo, revancha o partido ajeno. */
  outcome: 'win' | 'loss' | 'third';
  /** Una sola historia debajo del póster. */
  headline: string;
  detail: string;
  art: ResultArt;
  /** Racha ganadora real al momento del partido (0 si no corresponde). */
  streak: number;
  /** Partido cargado con fecha anterior a otros propios: sin consecuencias de hoy. */
  backdated: boolean;
  h2h: { rivalId: string; label: string } | null;
  share: { text: string; aria: string };
}

/** Tamaño del marcador según cuántos sets entran en una fila (94 / 62 / 40; 52 en dos filas). */
const SCORE_SIZE = { 1: 94, 2: 62, 3: 40, twoRows: 52 } as const;

function scoreLayout(sets: string[]): Pick<ResultVM, 'scoreRows' | 'scoreSize'> {
  const wide = sets.some((s) => s.length > 3);
  if (wide && sets.length > 1)
    return { scoreRows: [sets.slice(0, 2), sets.slice(2)], scoreSize: SCORE_SIZE.twoRows };
  const n = Math.min(3, Math.max(1, sets.length)) as 1 | 2 | 3;
  return { scoreRows: [sets], scoreSize: SCORE_SIZE[n] };
}

/** Racha ganadora real hasta este partido y lo que cambió para «yo», reconstruido en orden. */
function personalStory(c: Ctx, rm: Match, gname: string) {
  const { me } = c;
  const mine = chrono(c.myMatches);
  const idx = mine.findIndex((m) => m.id === rm.id);
  const before = mine.slice(0, idx);
  const upTo = mine.slice(0, idx + 1);
  const b0 = playerStats(before, me);
  const a0 = playerStats(upTo, me);
  const group = c.gById(rm.groupId)!;
  const inGroup = (ms: Match[]) => ms.filter((m) => m.groupId === rm.groupId);
  const rkB = rankOf(inGroup(before), group, c.players, me);
  const rkA = rankOf(inGroup(upTo), group, c.players, me);
  const backdated = mine.slice(idx + 1).some((m) => !!sideOf(m, me));
  return {
    b0,
    a0,
    backdated,
    soloTopNow: !!rkA && rkA.pos === 1 && !rkA.row.tied,
    soloTopBefore: !!rkB && rkB.pos === 1 && !rkB.row.tied,
    pctLine:
      b0.pct === a0.pct
        ? 'Tu % global se mantiene en ' + a0.pct + '% · ' + plural(a0.pj, 'partido', 'partidos')
        : 'Tu % global: ' +
          b0.pct +
          '% → ' +
          a0.pct +
          '% · ' +
          plural(a0.pj, 'partido', 'partidos'),
    gname,
  };
}

type Story = Pick<ResultVM, 'headline' | 'detail' | 'art' | 'streak'>;

function winStory(p: ReturnType<typeof personalStory>): Story {
  const n = p.a0.streak.type === 'W' ? p.a0.streak.n : 0;
  if (p.b0.pj === 0)
    return {
      headline: 'Debut y victoria.',
      detail: 'Ganaste tu primer partido.',
      art: 'ball',
      streak: n,
    };
  if (p.soloTopNow && !p.soloTopBefore)
    return {
      headline: 'Arriba de todos.',
      detail: 'Quedaste #1 en ' + p.gname + '.',
      art: 'crown',
      streak: n,
    };
  if (n >= 2)
    return {
      headline: n + ' al hilo.',
      detail: 'Sumaste ' + plural(n, 'victoria seguida', 'victorias seguidas') + '.',
      art: 'balls',
      streak: n,
    };
  const prevL = p.b0.streak.type === 'L' ? p.b0.streak.n : 0;
  return {
    headline: prevL >= 2 ? 'Cortaste la mala racha.' : 'Volviste a ganar.',
    detail: p.pctLine,
    art: 'ball',
    streak: n,
  };
}

function lossStory(p: ReturnType<typeof personalStory>): Story {
  const prevW = p.b0.streak.type === 'W' ? p.b0.streak.n : 0;
  return {
    headline: 'Se viene revancha.',
    detail:
      prevW >= 2
        ? 'Venías de ' + prevW + ' al hilo. La próxima es tuya.'
        : 'Queda en el historial. La próxima es tuya.',
    art: 'ball',
    streak: 0,
  };
}

/** Resultado: póster del partido y una sola historia. */
export function resultVM(c: Ctx, id: MatchId | null): ResultVM | null {
  const rm = c.matches.find((m) => m.id === id);
  if (!rm) return null;
  const { me } = c;
  const rgrp = c.gById(rm.groupId);
  if (!rgrp) return null;
  const gname = c.gname(rgrp);
  const w = winnerOf(rm);
  const winT = w === 'B' ? rm.teamB : rm.teamA;
  const losT = w === 'B' ? rm.teamA : rm.teamB;
  const vis = analyze(rm.format, rm.sets).visible;
  const sets = rm.sets
    .slice(0, vis)
    .map((x) => (w === 'B' ? x[1] + '-' + x[0] : x[0] + '-' + x[1]));
  const winnerNames = c.names(winT);
  const loserNames = c.names(losT);
  const side = sideOf(rm, me);
  const gA = c.gm(rm.groupId);

  let story: Story;
  let outcome: ResultVM['outcome'] = 'third';
  let backdated = false;
  if (!side) {
    story = {
      headline: 'Ganaron ' + winnerNames + '.',
      detail: 'Es el partido ' + gA.length + ' de ' + gname + '.',
      art: 'ball',
      streak: 0,
    };
  } else {
    const p = personalStory(c, rm, gname);
    backdated = p.backdated;
    outcome = side === w ? 'win' : 'loss';
    story = backdated
      ? {
          headline: 'Ganaron ' + winnerNames + '.',
          detail: 'Partido del ' + c.dayLabel(rm.date) + '. Las cifras ya se recalcularon.',
          art: 'ball',
          streak: 0,
        }
      : outcome === 'win'
        ? winStory(p)
        : lossStory(p);
  }

  let h2hLink: ResultVM['h2h'] = null;
  if (side) {
    const opp = losT.indexOf(me) >= 0 ? winT : losT;
    const rivalId = opp.slice().sort((x, y) => h2h(gA, me, y).total - h2h(gA, me, x).total)[0];
    const hh = h2h(gA, me, rivalId);
    h2hLink = {
      rivalId,
      label: 'Cara a cara con ' + c.pl(rivalId).name + ' · ' + hh.aW + '-' + hh.bW,
    };
  }

  const scoreAria = winnerNames + ' ganaron ' + sets.map((s) => s.replace('-', ' a ')).join(', ');
  return {
    matchId: rm.id,
    groupId: rm.groupId,
    groupName: gname,
    dateLabel: c.dayLabel(rm.date),
    winners: winT.map((pid) => c.av(pid, false)),
    losers: losT.map((pid) => c.av(pid, false)),
    winnerNames,
    loserNames,
    sets,
    ...scoreLayout(sets),
    scoreAria,
    outcome,
    ...story,
    backdated,
    h2h: h2hLink,
    share: {
      text: winnerNames + ' ganaron ' + sets.join(' ') + ' en ' + gname + '. PUNTO.',
      aria:
        'PUNTO. ' + gname + ', ' + c.dayAria(rm.date) + '. ' + scoreAria + ' a ' + loserNames + '.',
    },
  };
}
