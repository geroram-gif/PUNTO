import type { MatchId } from '@/lib/stats';

/**
 * Festejo de un alta recién confirmada, en memoria. El registro lo marca al guardar y
 * Resultado lo consume una sola vez: abrir un partido viejo, refrescar o volver de Compartir
 * no lo repite (y un reinicio de la app tampoco, porque no se persiste).
 */
let pending: MatchId | null = null;

export function markCelebration(id: MatchId): void {
  pending = id;
}

/** true solo la primera vez que se pide para el partido recién guardado. */
export function consumeCelebration(id: MatchId | null | undefined): boolean {
  if (!id || pending !== id) return false;
  pending = null;
  return true;
}
