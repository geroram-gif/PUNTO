import { groupWelcome, missing, plural } from '@/lib/format';
import {
  duoStats,
  groupRanking,
  h2h,
  MIN_H2H,
  MIN_RANK,
  newestFirst,
  partnersAndRivals,
  playerStats,
  rankOf,
  topDuo,
  type GroupId,
} from '@/lib/stats';
import { colors, palette } from '@/theme/colors';

import type { AvatarVM, Ctx, MatchCardVM } from '../shared/ctx';

export type GroupTab = 'resumen' | 'ranking' | 'partidos' | 'duplas';

export const GROUP_TABS: readonly [GroupTab, string][] = [
  ['resumen', 'Resumen'],
  ['ranking', 'Ranking'],
  ['partidos', 'Partidos'],
  ['duplas', 'Duplas'],
];

export interface RankingRowVM {
  id: string;
  pos: string;
  isFirst: boolean;
  name: string;
  guest: boolean;
  av: AvatarVM;
  pj: number;
  g: number;
  pct: number;
  me: boolean;
  aria: string;
}

export interface ProvisionalRowVM {
  id: string;
  name: string;
  guest: boolean;
  me: boolean;
  av: AvatarVM;
  meta: string;
  left: string;
  played: number;
  /** «3 de 5 partidos». */
  progressLabel: string;
  dotsAria: string;
  aria: string;
}

export interface DuoVM {
  pairId: string;
  a: AvatarVM;
  b: AvatarVM;
  names: string;
  pct: number;
  meta: string;
  top: boolean;
}

export interface GroupVM {
  id: GroupId;
  name: string;
  ini: string;
  bg: string;
  meta: string;
  isEmpty: boolean;
  stack: AvatarVM[];
  more: string | null;
  guestsLabel: string;
  membersAria: string;
  emptyText: string;
  place: {
    size: number;
    big: string;
    label: string;
    line1: string;
    line2: string;
    /** Partidos jugados si todavía es provisorio (barra de 5 segmentos). */
    played?: number;
  } | null;
  duo: { a: AvatarVM; b: AvatarVM; text: string; pct: number } | null;
  rivalry: { rivalId: string; text: string; score: string } | null;
  last: MatchCardVM | null;
  seeAll: string;
  ranking: RankingRowVM[];
  /** Primer puesto (uno o varios si comparten): encabezado lilac. */
  leaders: RankingRowVM[];
  /** «#1 · Fran · 13 de 16 · 81%» o «Puesto compartido». */
  leaderTitle: string;
  leaderLine: string;
  leaderAria: string;
  /** Tabla crema desde el segundo puesto. */
  rest: RankingRowVM[];
  provisional: ProvisionalRowVM[];
  /** En un grupo vacío se muestra igual la lista de provisorios (todos). */
  showProvisional: boolean;
  matches: MatchCardVM[];
  matchesLabel: string;
  duos: DuoVM[];
  provDuos: { pairId: string; names: string; meta: string }[];
  provDuosTotal: number;
  provMoreLabel: string;
}

/** Grupo (prototipo: «02 GRUPO»). `showAllDuos` expande las duplas provisorias. */
export function groupVM(c: Ctx, gid: GroupId | null, showAllDuos = false): GroupVM | null {
  const g = c.gById(gid);
  if (!g) return null;
  const { me } = c;
  const ms = c.gm(g.id);
  const isEmpty = ms.length === 0;
  const rank = groupRanking(ms, g, c.players);
  const guests = g.memberIds.filter((i) => c.pl(i).isGuest).length;
  const n = g.memberIds.length;
  const vm: GroupVM = {
    id: g.id,
    name: c.gname(g),
    ini: g.initials,
    bg: g.color,
    isEmpty,
    meta:
      plural(n, 'miembro', 'miembros') +
      ' · ' +
      (isEmpty ? 'sin partidos todavía' : plural(ms.length, 'partido', 'partidos')),
    stack: g.memberIds.slice(0, 5).map((i) => c.av(i, true)),
    more: n > 5 ? '+' + (n - 5) : null,
    guestsLabel: guests ? plural(guests, 'invitado', 'invitados') : 'sin invitados',
    membersAria:
      plural(n, 'miembro', 'miembros') +
      ': ' +
      (n - guests) +
      ' con cuenta y ' +
      plural(guests, 'invitado', 'invitados'),
    emptyText:
      groupWelcome(n) +
      ' Cuando carguen el primer partido aparecen el ranking, las duplas y las rivalidades.',
    place: null,
    duo: null,
    rivalry: null,
    last: null,
    seeAll: ms.length > 1 ? 'Ver los ' + ms.length : 'Ver partidos',
    ranking: [],
    leaders: [],
    leaderTitle: '',
    leaderLine: '',
    leaderAria: '',
    rest: [],
    provisional: [],
    showProvisional: false,
    matches: [],
    matchesLabel: plural(ms.length, 'partido', 'partidos') + ' en el grupo',
    duos: [],
    provDuos: [],
    provDuosTotal: 0,
    provMoreLabel: '',
  };

  const myR = rankOf(ms, g, c.players, me);
  const myS = playerStats(ms, me);
  const leader = rank.qualified[0];
  if (!isEmpty && myS.pj > 0) {
    if (myR)
      vm.place = {
        size: 52,
        big: '#' + myR.pos,
        label: 'Tu lugar en el grupo',
        line1: myS.pct + '% · ' + plural(myS.g, 'ganado', 'ganados') + ' de ' + myS.pj,
        line2:
          leader.id === me
            ? myR.row.tied
              ? 'Compartís el primer puesto.'
              : 'Estás primero.'
            : c.pl(leader.id).name + ' está 1° con ' + leader.pct + '%',
      };
    else {
      const left = MIN_RANK - myS.pj;
      vm.place = {
        size: 44,
        big: myS.pj + '/5',
        label: 'Todavía sin puesto',
        line1: plural(myS.g, 'ganado', 'ganados') + ' de ' + myS.pj,
        line2:
          'Te ' + missing(left, 'partido', 'partidos').toLowerCase() + ' para entrar al ranking.',
        played: myS.pj,
      };
    }
  }
  const td = topDuo(ms);
  if (td) {
    const ids = c.meFirst(td.ids);
    vm.duo = {
      a: c.av(ids[0], false),
      b: c.av(ids[1], false),
      text: c.names(td.ids) + ' · ' + plural(td.w, 'ganado', 'ganados') + ' de ' + td.n,
      pct: td.pct,
    };
  }
  const gr = partnersAndRivals(ms, me).rivals.find((r) => r.n >= MIN_H2H);
  if (gr) {
    const gh = h2h(ms, me, gr.id);
    vm.rivalry = {
      rivalId: gr.id,
      text:
        c.pl(me).name +
        ' vs ' +
        c.pl(gr.id).name +
        ' · ' +
        plural(gh.total, 'cruce directo', 'cruces directos'),
      score: gh.aW + '-' + gh.bW,
    };
  }
  const lastG = newestFirst(ms)[0];
  if (lastG) vm.last = c.card(lastG);

  vm.ranking = rank.qualified.map((r) => {
    const isMe = r.id === me;
    const p = c.pl(r.id);
    return {
      id: r.id,
      pos: (r.tied ? '=' : '') + r.pos,
      isFirst: r.pos === 1,
      name: p.name,
      guest: p.isGuest,
      av: c.av(r.id, isMe),
      pj: r.pj,
      g: r.g,
      pct: r.pct,
      me: isMe,
      aria:
        (isMe ? 'Vos, ' : '') +
        p.name +
        ', puesto ' +
        r.pos +
        (r.tied ? ' compartido' : '') +
        ', ' +
        r.pct +
        ' por ciento, ' +
        plural(r.g, 'ganado', 'ganados') +
        ' de ' +
        r.pj +
        (isMe ? '' : '. Ver cara a cara.'),
    };
  });
  vm.provisional = rank.provisional.map((r) => {
    const isMe = r.id === me;
    const p = c.pl(r.id);
    const left = MIN_RANK - r.pj;
    return {
      id: r.id,
      name: p.name,
      guest: p.isGuest,
      me: isMe,
      av: c.av(r.id, false),
      meta: r.pj
        ? plural(r.pj, 'partido', 'partidos') + ' · ' + plural(r.g, 'ganado', 'ganados')
        : 'Todavía no jugó',
      left: missing(left, 'partido', 'partidos'),
      played: r.pj,
      progressLabel: r.pj + ' de ' + MIN_RANK + ' partidos',
      dotsAria: r.pj + ' de ' + MIN_RANK + ' partidos para entrar al ranking',
      aria:
        p.name +
        (p.isGuest ? ', invitado' : '') +
        ', ' +
        r.pj +
        ' de ' +
        MIN_RANK +
        ' partidos para entrar al ranking' +
        (isMe ? '' : '. Ver cara a cara.'),
    };
  });
  vm.leaders = vm.ranking.filter((r) => r.isFirst);
  vm.rest = vm.ranking.filter((r) => !r.isFirst);
  const lead = rank.qualified.filter((r) => r.pos === 1);
  if (lead.length === 1) {
    const l = lead[0];
    vm.leaderTitle = '#1';
    vm.leaderLine = '#1 · ' + c.pl(l.id).name + ' · ' + l.g + ' de ' + l.pj + ' · ' + l.pct + '%';
    vm.leaderAria =
      'Primer puesto: ' +
      (l.id === me ? 'vos, ' : '') +
      c.pl(l.id).name +
      ', ' +
      plural(l.g, 'ganado', 'ganados') +
      ' de ' +
      l.pj +
      ', ' +
      l.pct +
      ' por ciento';
  } else if (lead.length > 1) {
    vm.leaderTitle = 'Puesto compartido';
    vm.leaderLine = '=1 · ' + lead.map((l) => c.pl(l.id).name).join(', ');
    vm.leaderAria = 'Puesto compartido entre ' + lead.map((l) => c.pl(l.id).name).join(', ');
  }
  vm.showProvisional = !isEmpty ? rank.provisional.length > 0 : true;
  vm.matches = newestFirst(ms).map(c.card);

  const ds = duoStats(ms);
  vm.duos = ds.qualified.map((d, i) => {
    const ids = c.meFirst(d.ids);
    const top = i === 0;
    return {
      pairId: d.ids.join('|'),
      a: c.av(ids[0], false),
      b: c.av(ids[1], false),
      names: c.names(d.ids),
      pct: d.pct,
      meta:
        d.n + ' juntos · ' + d.w + ' G · ' + (d.n - d.w) + ' P' + (top ? ' · la del momento' : ''),
      top,
    };
  });
  const provAll = ds.provisional.slice().sort((a, b) => b.n - a.n || b.w - a.w);
  vm.provDuosTotal = provAll.length;
  vm.provDuos = (showAllDuos ? provAll : provAll.slice(0, 3)).map((d) => ({
    pairId: d.ids.join('|'),
    names: c.names(d.ids),
    meta:
      plural(d.n, 'partido juntos', 'partidos juntos') + ' · ' + d.w + ' G · ' + (d.n - d.w) + ' P',
  }));
  vm.provMoreLabel = showAllDuos ? 'Ver menos' : 'Ver ' + (provAll.length - 3) + ' más';
  return vm;
}

/** Colores de una fila de ranking sobre la tabla crema: la tuya va resaltada y subrayada. */
export function rankingRowColors(me: boolean) {
  return {
    rowBg: me ? palette.cream2 : 'transparent',
    fg: colors.text.onLight,
    sub: colors.text.onLightSecondary,
    track: palette.creamLine,
    fill: palette.navy,
  };
}
