import { chrono } from './order';
import { rankOf } from './ranking';
import type { GroupRef, Match, MatchId, PlayerId, PlayerNames } from './types';

export interface RankHistoryPoint {
  /** Partido que cerró este estado del ranking. */
  matchId: MatchId;
  pos: number;
  of: number;
  tied: boolean;
}

/** Cantidad de cierres que se reconstruyen para el trazo del perfil. */
export const RANK_HISTORY_CLOSES = 8;

/**
 * Puesto de un jugador después de cada uno de los últimos `closes` partidos del grupo,
 * reconstruido con `rankOf` sobre prefijos cronológicos y los integrantes actuales.
 * Solo devuelve posiciones válidas (cierres en los que el jugador ya clasificaba): nunca
 * inventa una tendencia. `ms` tiene que ser solo los partidos del grupo.
 */
export function rankHistory(
  ms: readonly Match[],
  group: GroupRef,
  players: PlayerNames,
  pid: PlayerId,
  closes: number = RANK_HISTORY_CLOSES,
): RankHistoryPoint[] {
  const list = chrono(ms.filter((m) => m.groupId === group.id));
  const start = Math.max(0, list.length - closes);
  const points: RankHistoryPoint[] = [];
  for (let i = start; i < list.length; i++) {
    const r = rankOf(list.slice(0, i + 1), group, players, pid);
    if (r) points.push({ matchId: list[i].id, pos: r.pos, of: r.of, tied: r.row.tied });
  }
  return points;
}
