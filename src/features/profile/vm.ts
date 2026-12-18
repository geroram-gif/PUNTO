import { plural } from '@/lib/format';
import {
  fmtMonthYear,
  MIN_RANK,
  newestFirst,
  partnersAndRivals,
  playerStats,
  rankHistory,
  rankOf,
  sideOf,
  winnerOf,
  type Group,
  type GroupId,
  type Match,
  type PlayerId,
  type PlayerStats,
} from '@/lib/stats';

import type { AvatarVM, Ctx } from '../shared/ctx';

/** Presentación progresiva del perfil según participaciones personales únicas. */
export type ProfileStage = 'empty' | 'one' | 'few' | 'full';

/** Muestra de forma reciente: solo se ofrece con más partidos que esto. */
export const RECENT_WINDOW = 25;

export interface HistoryRowVM {
  matchId: string;
  won: boolean;
  title: string;
  meta: string;
  score: string;
  aria: string;
}

export interface RivalRowVM {
  key: string;
  id: string;
  groupId: GroupId;
  av: AvatarVM;
  name: string;
  meta: string;
  score: string;
  aria: string;
}

export interface BreakdownVM {
  pj: number;
  g: number;
  p: number;
  setsW: number;
  setsL: number;
  setsPct: number;
  setsAria: string;
  bestLabel: string;
  /** Racha actual en tono sobrio (también si es de derrotas). */
  currentLabel: string;
  /** «Últimos 25 partidos»: solo con más de 25 partidos. */
  recent: { pct: number; g: number; n: number } | null;
}

export interface RankCardVM {
  groupId: GroupId;
  groupName: string;
  /** «#2 de 5» (o «=2 de 5»); el denominador cuenta solo clasificados. */
  label: string;
  /** Puestos reconstruidos (1 = mejor); con menos de dos no hay trazo. */
  points: number[];
  provisional: { played: number; label: string } | null;
  aria: string;
}

export interface BentoVM {
  pct: number;
  pj: number;
  g: number;
  p: number;
  best: number;
  winAria: string;
  pjAria: string;
  minisAria: string;
  /** Racha de victorias: solo desde dos consecutivas. */
  streak: { n: number; aria: string } | null;
  rank: RankCardVM | null;
}

export interface ProfileVM {
  name: string;
  fullName: string;
  meAvatar: AvatarVM;
  scope: string;
  since: string;
  stage: ProfileStage;
  hasData: boolean;
  one: { matchId: string; title: string; line: string; date: string; aria: string } | null;
  few: { title: string; sub: string; aria: string } | null;
  bento: BentoVM | null;
  breakdown: BreakdownVM | null;
  groups: {
    id: string;
    ini: string;
    bg: string;
    name: string;
    meta: string;
    badge: string;
    aria: string;
  }[];
  partners: { id: string; av: AvatarVM; name: string; group: string; meta: string }[];
  rivals: RivalRowVM[];
  history: HistoryRowVM[];
}

/** Perfil global (todos los grupos, cada partido una sola vez). */
export function profileVM(c: Ctx, activeGroupId?: GroupId | null): ProfileVM {
  const { me } = c;
  const gs = playerStats(c.myMatches, me);
  const n = c.myGroups.length;
  const meP = c.pl(me);
  const stage: ProfileStage =
    gs.pj === 0 ? 'empty' : gs.pj === 1 ? 'one' : gs.pj < MIN_RANK ? 'few' : 'full';
  const vm: ProfileVM = {
    name: meP.name,
    fullName: meP.fullName,
    meAvatar: c.av(me, true),
    scope: 'Perfil global · ' + plural(n, 'grupo', 'grupos'),
    since: gs.first
      ? 'Desde ' + fmtMonthYear(gs.first).replace(' ', ' de ')
      : 'Todavía sin partidos',
    stage,
    hasData: gs.pj > 0,
    one: null,
    few: null,
    bento: null,
    breakdown: null,
    groups: groupRows(c),
    partners: [],
    rivals: [],
    history: [],
  };
  if (!gs.pj) return vm;
  vm.history = newestFirst(gs.matches).map((m) => historyRow(c, m));
  vm.rivals = rivalRows(c);
  vm.partners = partnerRows(c);
  if (stage === 'one') vm.one = oneVM(c, gs.matches[0]);
  else vm.breakdown = breakdownVM(gs, me);
  if (stage === 'few') vm.few = fewVM(c, gs);
  if (stage === 'full') vm.bento = bentoVM(c, gs, activeGroupId);
  return vm;
}

function partnerOf(c: Ctx, m: Match): string {
  const sd = sideOf(m, c.me);
  const mine = sd === 'A' ? m.teamA : m.teamB;
  const partner = mine.find((x) => x !== c.me);
  return partner ? c.pl(partner).name : '';
}

function oneVM(c: Ctx, m: Match): NonNullable<ProfileVM['one']> {
  const g = c.gById(m.groupId);
  const won = winnerOf(m) === sideOf(m, c.me);
  const line = 'Con ' + partnerOf(c, m) + (g ? ' · ' + c.gname(g) : '');
  return {
    matchId: m.id,
    title: '1 partido',
    line,
    date: c.dayLabel(m.date),
    aria:
      '1 partido. ' +
      (won ? 'Ganaste' : 'Perdiste') +
      ' ' +
      line.charAt(0).toLowerCase() +
      line.slice(1) +
      ', ' +
      c.dayAria(m.date) +
      '. Ver sets y rival.',
  };
}

function fewVM(c: Ctx, gs: PlayerStats): NonNullable<ProfileVM['few']> {
  const groupsPlayed = new Set(gs.matches.map((m) => m.groupId)).size;
  const title =
    gs.streak.type === 'W' && gs.streak.n >= 2
      ? gs.streak.n + ' al hilo.'
      : gs.g > 0
        ? 'Ganaste ' + gs.g + ' de ' + gs.pj + '.'
        : 'Jugaste ' + plural(gs.pj, 'partido', 'partidos') + '.';
  const sub =
    plural(gs.pj, 'partido', 'partidos') + ' · ' + plural(groupsPlayed, 'grupo', 'grupos');
  return { title, sub, aria: title + ' ' + sub + '. Ver desglose.' };
}

function breakdownVM(gs: PlayerStats, me: PlayerId): BreakdownVM {
  const { n, type } = gs.streak;
  const recent = gs.pj > RECENT_WINDOW ? playerStats(gs.matches.slice(-RECENT_WINDOW), me) : null;
  return {
    pj: gs.pj,
    g: gs.g,
    p: gs.p,
    setsW: gs.setsW,
    setsL: gs.setsL,
    setsPct: gs.setsPct,
    setsAria:
      'Sets: ' +
      plural(gs.setsW, 'ganado', 'ganados') +
      ', ' +
      plural(gs.setsL, 'perdido', 'perdidos') +
      ', ' +
      gs.setsPct +
      ' por ciento',
    bestLabel: 'Mejor racha: ' + plural(gs.best, 'victoria', 'victorias'),
    currentLabel:
      'Racha actual: ' +
      (type === 'W' ? plural(n, 'ganado', 'ganados') : plural(n, 'perdido', 'perdidos')),
    recent: recent ? { pct: recent.pct, g: recent.g, n: recent.pj } : null,
  };
}

function bentoVM(c: Ctx, gs: PlayerStats, activeGroupId?: GroupId | null): BentoVM {
  const streakN = gs.streak.type === 'W' ? gs.streak.n : 0;
  return {
    pct: gs.pct,
    pj: gs.pj,
    g: gs.g,
    p: gs.p,
    best: gs.best,
    winAria:
      gs.pct +
      ' por ciento de victorias en total: ' +
      plural(gs.g, 'ganado', 'ganados') +
      ' de ' +
      plural(gs.pj, 'partido', 'partidos') +
      '. Ver desglose.',
    pjAria: plural(gs.pj, 'partido', 'partidos') + ' en total',
    minisAria:
      plural(gs.g, 'ganado', 'ganados') +
      ', ' +
      plural(gs.p, 'perdido', 'perdidos') +
      ', mejor racha de ' +
      plural(gs.best, 'victoria', 'victorias'),
    streak:
      streakN >= 2 ? { n: streakN, aria: 'Racha de victorias: ' + streakN + ' al hilo.' } : null,
    rank: rankCard(c, activeGroupId),
  };
}

/**
 * Puesto contextual: el grupo activo si tiene puesto, si no el primero con puesto; si no
 * clasifica en ninguno, el progreso del grupo activo (o del primero donde jugó).
 */
function rankCard(c: Ctx, activeGroupId?: GroupId | null): RankCardVM | null {
  const { me } = c;
  const ranked = (g: Group) => rankOf(c.gm(g.id), g, c.players, me);
  const active = c.myGroups.find((g) => g.id === activeGroupId);
  const withRank =
    (active && ranked(active) ? active : undefined) ?? c.myGroups.find((g) => ranked(g));
  if (withRank) {
    const r = ranked(withRank)!;
    const pos = (r.row.tied ? '=' : '#') + r.pos;
    const name = c.gname(withRank);
    return {
      groupId: withRank.id,
      groupName: name,
      label: pos + ' de ' + r.of,
      points: rankHistory(c.gm(withRank.id), withRank, c.players, me).map((p) => p.pos),
      provisional: null,
      aria:
        name +
        ': puesto ' +
        r.pos +
        (r.row.tied ? ' compartido' : '') +
        ' de ' +
        plural(r.of, 'clasificado', 'clasificados') +
        '. Puesto reconstruido con los integrantes actuales. Ver ranking.',
    };
  }
  const played = (g: Group) => playerStats(c.gm(g.id), me).pj;
  const target =
    (active && played(active) > 0 ? active : undefined) ?? c.myGroups.find((g) => played(g) > 0);
  if (!target) return null;
  const pj = played(target);
  const name = c.gname(target);
  return {
    groupId: target.id,
    groupName: name,
    label: 'Provisorio',
    points: [],
    provisional: { played: pj, label: pj + ' de ' + MIN_RANK + ' partidos' },
    aria: name + ': provisorio, ' + pj + ' de ' + MIN_RANK + ' partidos para entrar al ranking.',
  };
}

function groupRows(c: Ctx): ProfileVM['groups'] {
  const { me } = c;
  return c.myGroups.map((x) => {
    const ms = c.gm(x.id);
    const ps = playerStats(ms, me);
    const rk = rankOf(ms, x, c.players, me);
    const meta =
      ps.pj >= MIN_RANK
        ? ps.pj + ' PJ · ' + ps.g + ' G · ' + ps.pct + '%'
        : ps.pj
          ? plural(ps.pj, 'partido', 'partidos') + ' · ' + plural(ps.g, 'ganado', 'ganados')
          : 'Sin partidos todavía';
    return {
      id: x.id,
      ini: x.initials,
      bg: x.color,
      name: c.gname(x),
      meta,
      badge: rk ? (rk.row.tied ? '=' : '#') + rk.pos : ps.pj ? ps.pj + '/' + MIN_RANK : '—',
      aria:
        c.gname(x) +
        ': ' +
        (ps.pj ? plural(ps.pj, 'partido', 'partidos') : 'sin partidos todavía') +
        (ps.pj >= MIN_RANK ? ', ' + ps.pct + ' por ciento' : '') +
        (rk
          ? ', puesto ' + rk.pos + (rk.row.tied ? ' compartido' : '')
          : ps.pj
            ? ', provisorio'
            : '') +
        '. Ver grupo.',
    };
  });
}

function partnerRows(c: Ctx): ProfileVM['partners'] {
  const pr = partnersAndRivals(c.myMatches, c.me);
  return pr.partners.slice(0, 3).map((p) => ({
    id: p.id,
    av: c.av(p.id, true),
    name: c.pl(p.id).name,
    group: p.groupIds
      .map((i) => {
        const x = c.gById(i);
        return x ? c.gname(x) : '';
      })
      .join(' · '),
    meta: 'Jugaron ' + plural(p.n, 'partido', 'partidos') + ' juntos · ' + p.w + ' G',
  }));
}

/** Rivales agrupados por rival y grupo: cada fila dice su ámbito y abre ese duelo. */
function rivalRows(c: Ctx): RivalRowVM[] {
  const rows: (RivalRowVM & { n: number; w: number })[] = [];
  c.myGroups.forEach((g) => {
    partnersAndRivals(c.gm(g.id), c.me).rivals.forEach((r) => {
      const name = c.pl(r.id).name;
      const gname = c.gname(g);
      rows.push({
        key: r.id + '@' + g.id,
        id: r.id,
        groupId: g.id,
        av: c.av(r.id, false),
        name,
        meta: gname + ' · ' + plural(r.n, 'cruce', 'cruces'),
        score: r.w + '-' + (r.n - r.w),
        aria:
          'Cara a cara con ' +
          name +
          ' en ' +
          gname +
          ': ' +
          r.w +
          ' a ' +
          (r.n - r.w) +
          ', ' +
          plural(r.n, 'cruce', 'cruces') +
          '.',
        n: r.n,
        w: r.w,
      });
    });
  });
  rows.sort((a, b) => b.n - a.n || b.w - a.w || (a.key < b.key ? -1 : 1));
  return rows.map(({ n: _n, w: _w, ...rest }) => rest);
}

function historyRow(c: Ctx, m: Match): HistoryRowVM {
  const sd = sideOf(m, c.me);
  const won = winnerOf(m) === sd;
  const oth = sd === 'A' ? m.teamB : m.teamA;
  const partner = partnerOf(c, m);
  const g = c.gById(m.groupId);
  const score = c.scoreFor(m, sd);
  return {
    matchId: m.id,
    won,
    title: 'Con ' + partner + ' vs ' + c.names(oth),
    meta: c.dayLabel(m.date) + ' · ' + (g ? c.gname(g) : ''),
    score,
    aria:
      (won ? 'Ganado' : 'Perdido') +
      ' con ' +
      partner +
      ' contra ' +
      c.names(oth) +
      ', ' +
      score +
      (g ? ', ' + c.gname(g) : '') +
      '. Ver detalle.',
  };
}
