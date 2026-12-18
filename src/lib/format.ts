/**
 * Inflexiones de texto únicas para toda la app (pantallas, view-models, accesibilidad y
 * compartibles). Ningún texto arma un plural a mano: «1 partido», «2 partidos».
 */
export function plural(n: number, singular: string, pluralForm: string): string {
  return n + ' ' + (n === 1 ? singular : pluralForm);
}

/** Solo la palabra, sin el número («partido» / «partidos»). */
export function pluralWord(n: number, singular: string, pluralForm: string): string {
  return n === 1 ? singular : pluralForm;
}

/** «Falta 1 partido» / «Faltan 3 partidos». */
export function missing(n: number, singular: string, pluralForm: string): string {
  return (n === 1 ? 'Falta ' : 'Faltan ') + plural(n, singular, pluralForm);
}

/** Bienvenida de un grupo según cuántos son: «Ya estás en el grupo.» / «Ya son 4.». */
export function groupWelcome(members: number): string {
  return members <= 1 ? 'Ya estás en el grupo.' : 'Ya son ' + members + '.';
}
