import { plural, pluralWord } from '@/lib/format';
import {
  fmtLong,
  fmtShort,
  h2h,
  h2hHeadline,
  setsFor,
  sideOf,
  type GroupId,
  type H2HMeeting,
  type PlayerId,
} from '@/lib/stats';

import type { AvatarVM, Ctx } from '../shared/ctx';

/** Cruces que entran en el gráfico (los más recientes, dibujados del más viejo al más nuevo). */
export const CHART_MEETINGS = 5;

export interface MeetingBarVM {
  matchId: string;
  /** «29 oct» (sin día de la semana, para que entre bajo la barra). */
  date: string;
  /** Sets ganados por mí y por el rival (el súper cuenta como set). */
  mine: number;
  theirs: number;
  label: string;
  meWon: boolean;
}

export interface MeetingRowVM {
  matchId: string;
  who: string;
  meWon: boolean;
  pairs: string;
  date: string;
  score: string;
  aria: string;
}

export interface H2HVM {
  groupId: GroupId;
  groupName: string;
  groups: { id: GroupId; name: string; selected: boolean }[];
  /** El único integrante del grupo soy yo: no hay con quién compararse. */
  noRivals: boolean;
  rivalId: PlayerId | null;
  meName: string;
  meAv: AvatarVM;
  rivals: { id: PlayerId; name: string; selected: boolean; guest: boolean; av: AvatarVM }[];
  rv: AvatarVM;
  rvName: string;
  rvGuest: boolean;
  hasHistory: boolean;
  total: number;
  totalWord: string;
  aW: number;
  bW: number;
  score: string;
  title: string;
  sub: string;
  small: boolean;
  aPct: number;
  bPct: number;
  aria: string;
  rivalLabel: string;
  groupLabel: string;
  together: string;
  emptyText: string;
  chart: MeetingBarVM[];
  chartAria: string;
  /** Todos los cruces del grupo, del más reciente al más antiguo. */
  meetings: MeetingRowVM[];
  allLabel: string;
  allTitle: string;
  share: { kicker: string; big: string; line: string; text: string };
}

const chartDate = (iso: string) => fmtShort(iso).split(' ').slice(1).join(' ');

function meetingRow(c: Ctx, x: H2HMeeting, me: PlayerId, meName: string, rvName: string) {
  const m = x.m;
  const sd = sideOf(m, me);
  const mine = sd === 'A' ? m.teamA : m.teamB;
  const oth = sd === 'A' ? m.teamB : m.teamA;
  const partner = mine.filter((y) => y !== me)[0];
  const who = x.aWon ? meName : rvName;
  const score = c.scoreFor(m, sd);
  return {
    matchId: m.id,
    who,
    meWon: x.aWon,
    pairs: 'Con ' + c.pl(partner).name + ' vs ' + c.names(oth),
    date: fmtShort(m.date),
    score,
    aria: 'Ganó ' + who + ', ' + fmtShort(m.date) + ', ' + score + '. Ver detalle.',
  };
}

function chartOf(meetings: H2HMeeting[], me: PlayerId): MeetingBarVM[] {
  return meetings
    .slice(0, CHART_MEETINGS)
    .reverse()
    .map((x) => {
      const s = setsFor(x.m, sideOf(x.m, me));
      return {
        matchId: x.m.id,
        date: chartDate(x.m.date),
        mine: s.w,
        theirs: s.l,
        label: s.w + '-' + s.l,
        meWon: x.aWon,
      };
    });
}

function chartAriaOf(c: Ctx, meetings: H2HMeeting[], meName: string, rvName: string): string {
  const shown = meetings.slice(0, CHART_MEETINGS).reverse();
  if (!shown.length) return '';
  const parts = shown.map((x) => {
    const s = setsFor(x.m, sideOf(x.m, c.me));
    return (
      fmtLong(x.m.date) +
      ': ' +
      meName +
      ' ' +
      plural(s.w, 'set', 'sets') +
      ', ' +
      rvName +
      ' ' +
      plural(s.l, 'set', 'sets') +
      ', ganó ' +
      (x.aWon ? meName : rvName)
    );
  });
  return (
    'Sets de ' +
    meName +
    ' y ' +
    rvName +
    ' en ' +
    (shown.length === 1 ? 'el último cruce' : 'los últimos ' + shown.length + ' cruces') +
    ', del más antiguo al más reciente. ' +
    parts.join('. ') +
    '.'
  );
}

/** Cara a cara (póster coral). Sin grupo devuelve null («Sin rivales todavía.»). */
export function h2hVM(c: Ctx, groupId: GroupId | null, rival: PlayerId | null): H2HVM | null {
  const hg = c.gById(groupId);
  if (!hg) return null;
  const { me } = c;
  const meName = c.pl(me).name;
  const gname = c.gname(hg);
  const hms = c.gm(hg.id);
  const rivalIds = hg.memberIds.filter((i) => i !== me);
  const rid = rival && rivalIds.indexOf(rival) >= 0 ? rival : (rivalIds[0] ?? null);
  const groups = c.myGroups.map((x) => ({ id: x.id, name: c.gname(x), selected: x.id === hg.id }));
  const groupLabel = 'Cambiar de grupo. Actual, ' + gname;
  const base = {
    groupId: hg.id,
    groupName: gname,
    groups,
    groupLabel,
    meName,
    meAv: c.av(me, false),
  };
  if (!rid) {
    return {
      ...base,
      noRivals: true,
      rivalId: null,
      rivals: [],
      rv: c.av(me, false),
      rvName: '',
      rvGuest: false,
      hasHistory: false,
      total: 0,
      totalWord: 'partidos',
      aW: 0,
      bW: 0,
      score: '',
      title: 'Todavía no hay rivales en este grupo.',
      sub: '',
      small: false,
      aPct: 0,
      bPct: 0,
      aria: 'Todavía no hay rivales en ' + gname,
      rivalLabel: '',
      together: '',
      emptyText: 'Cuando se sume alguien más, acá aparece el cara a cara.',
      chart: [],
      chartAria: '',
      meetings: [],
      allLabel: '',
      allTitle: '',
      share: { kicker: '', big: '', line: '', text: '' },
    };
  }
  const hr = h2h(hms, me, rid);
  const rp = c.pl(rid);
  const hl = h2hHeadline(hr, meName, rp.name);
  const score = hr.aW + '-' + hr.bW;
  return {
    ...base,
    noRivals: false,
    rivalId: rid,
    rivals: rivalIds.map((i) => {
      const p = c.pl(i);
      return { id: i, name: p.name, selected: i === rid, guest: p.isGuest, av: c.av(i, false) };
    }),
    rv: c.av(rid, false),
    rvName: rp.name,
    rvGuest: rp.isGuest,
    hasHistory: hr.total > 0,
    total: hr.total,
    totalWord: pluralWord(hr.total, 'partido', 'partidos'),
    aW: hr.aW,
    bW: hr.bW,
    score,
    title: hl.title,
    sub: hl.sub,
    small: hl.small,
    aPct: hr.aPct,
    bPct: hr.bPct,
    aria: hr.total
      ? meName +
        ' ' +
        hr.aW +
        ', ' +
        rp.name +
        ' ' +
        hr.bW +
        ', en ' +
        plural(hr.total, 'cruce', 'cruces') +
        ' en ' +
        gname
      : meName + ' y ' + rp.name + ' todavía no se cruzaron en ' + gname,
    rivalLabel: 'Cambiar de rival. Actual, ' + rp.name,
    together: hr.together.n
      ? 'Como dupla: ' +
        plural(hr.together.n, 'partido juntos', 'partidos juntos') +
        ', ' +
        plural(hr.together.w, 'ganado', 'ganados') +
        '.'
      : 'Nunca jugaron como dupla en este grupo.',
    emptyText: hr.together.n
      ? 'Jugaron ' +
        plural(hr.together.n, 'partido', 'partidos') +
        ' juntos, como dupla. Cuando estén en lados opuestos, acá aparece el historial.'
      : 'Todavía no compartieron cancha en ' +
        gname +
        '. Cuando jueguen en lados opuestos, acá aparece el historial.',
    chart: chartOf(hr.meetings, me),
    chartAria: chartAriaOf(c, hr.meetings, meName, rp.name),
    meetings: hr.meetings.map((x) => meetingRow(c, x, me, meName, rp.name)),
    allLabel: hr.total === 1 ? 'Ver el cruce' : 'Ver los ' + hr.total + ' cruces',
    allTitle: hr.total === 1 ? 'El cruce' : 'Los ' + hr.total + ' cruces',
    share: {
      kicker: 'Cara a cara · ' + meName + ' vs ' + rp.name,
      big: score,
      line: hl.title,
      text: meName + ' vs ' + rp.name + ': ' + score + ' en ' + gname + '. ' + hl.title + ' PUNTO.',
    },
  };
}

/** Grupo inicial del cara a cara: el primero donde están los dos (prototipo: init). */
export function defaultH2HGroup(c: Ctx, rival: PlayerId): GroupId | null {
  const hit = c.groups.find(
    (g) => g.memberIds.indexOf(rival) >= 0 && g.memberIds.indexOf(c.me) >= 0,
  );
  return hit ? hit.id : (c.groups[0]?.id ?? null);
}
