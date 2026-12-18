/** Trazo del puesto local: prefijos cronológicos con `rankOf`, sin tendencias inventadas. */
import { groups, matches, me, players } from '@/lib/demo/seed';

import { chrono, rankHistory, rankOf, RANK_HISTORY_CLOSES } from '..';
import type { Group, Match } from '..';

const group: Group = {
  id: 'g',
  name: 'G',
  initials: 'G',
  color: '#000000',
  adminIds: ['a'],
  memberIds: ['a', 'b', 'c', 'd'],
};
const names = { a: { name: 'Ana' }, b: { name: 'Beto' }, c: { name: 'Caro' }, d: { name: 'Dani' } };

const m = (seq: number, a: [string, string], b: [string, string], aWins = true): Match => ({
  id: 'm' + seq,
  groupId: 'g',
  date: '2026-01-' + String(seq).padStart(2, '0'),
  seq,
  teamA: a,
  teamB: b,
  format: 'one',
  sets: [aWins ? [6, 2] : [2, 6]],
  createdBy: a[0],
  edited: false,
});

describe('rankHistory', () => {
  it('sin cinco partidos no hay puntos', () => {
    const ms = [1, 2, 3, 4].map((i) => m(i, ['a', 'b'], ['c', 'd']));
    expect(rankHistory(ms, group, names, 'a')).toEqual([]);
  });

  it('solo cierres en los que ya clasificaba, con empates', () => {
    const ms = [1, 2, 3, 4, 5, 6].map((i) => m(i, ['a', 'b'], ['c', 'd']));
    expect(rankHistory(ms, group, names, 'a')).toEqual([
      { matchId: 'm5', pos: 1, of: 4, tied: true },
      { matchId: 'm6', pos: 1, of: 4, tied: true },
    ]);
    expect(rankHistory(ms, group, names, 'c').map((p) => p.pos)).toEqual([3, 3]);
  });

  it('el orden de entrada no importa: usa fecha, secuencia e id', () => {
    const ms = [1, 2, 3, 4, 5, 6, 7].map((i) => m(i, ['a', 'c'], ['b', 'd'], i !== 6));
    const shuffled = [ms[6], ms[2], ms[0], ms[5], ms[1], ms[4], ms[3]];
    expect(rankHistory(shuffled, group, names, 'a')).toEqual(rankHistory(ms, group, names, 'a'));
  });

  it('una corrección o un borrado recalculan el trazo', () => {
    const base = [1, 2, 3, 4, 5].map((i) => m(i, ['a', 'c'], ['b', 'd']));
    const extra = m(6, ['a', 'b'], ['c', 'd'], false);
    const ms = [...base, extra];
    const before = rankHistory(ms, group, names, 'a');
    const corrected = rankHistory([...base, { ...extra, sets: [[6, 1]] }], group, names, 'a');
    expect(before.at(-1)).not.toEqual(corrected.at(-1));
    expect(rankHistory(base, group, names, 'a')).toHaveLength(1);
  });

  it('demo: hasta 8 cierres y el último coincide con el ranking actual', () => {
    const jueves = groups.find((g) => g.id === 'jueves')!;
    const ms = matches.filter((x) => x.groupId === 'jueves');
    const pts = rankHistory(ms, jueves, players, me);
    expect(pts.length).toBeGreaterThanOrEqual(2);
    expect(pts.length).toBeLessThanOrEqual(RANK_HISTORY_CLOSES);
    const now = rankOf(ms, jueves, players, me)!;
    expect(pts.at(-1)).toMatchObject({ pos: now.pos, of: now.of });
    const last = chrono(ms)
      .slice(-RANK_HISTORY_CLOSES)
      .map((x) => x.id);
    pts.forEach((p) => expect(last).toContain(p.matchId));
  });
});
