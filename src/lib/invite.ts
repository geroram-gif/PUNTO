/**
 * Utilidades puras para invitaciones a grupos: formato legible, link directo (`punto://join?code=…`)
 * y extracción automática si alguien pega un link o un mensaje entero de WhatsApp.
 */

const HEX_16 = /[0-9A-Fa-f]{16}/;
const GROUPED_HEX_16 = /[0-9A-Fa-f]{4}[-\s][0-9A-Fa-f]{4}[-\s][0-9A-Fa-f]{4}[-\s][0-9A-Fa-f]{4}/;

/** Quita guiones y espacios, en mayúsculas: «3fa9-12bc-…» → «3FA912BC…». */
export const normalizeInviteCode = (code: string) =>
  code.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

/** 3FA912BC77D04E1A → 3FA9-12BC-77D0-4E1A */
export const formatInviteCode = (code: string) =>
  normalizeInviteCode(code).replace(/(.{4})(?=.)/g, '$1-');

/** Link directo que abre la pantalla de unirse en la app. */
export const buildInviteUrl = (code: string) => `punto://join?code=${normalizeInviteCode(code)}`;

/** Mensaje listo para pegar en el chat de WhatsApp del grupo. */
export const buildInviteMessage = (groupName: string, code: string) =>
  `Sumate a ${groupName} en PUNTO.\nAbrí este link: ${buildInviteUrl(code)}\nO pegá este código en «Tengo una invitación»: ${formatInviteCode(code)}`;

/**
 * Extrae el código desde lo que pegó el usuario: un código suelto, un link (`punto://join?code=…`
 * o `https://…/join?code=…`), o un mensaje completo de WhatsApp. Si no reconoce un patrón válido,
 * devuelve el texto recortado para que el servidor informe el error correspondiente.
 */
export function extractInviteCode(raw: string): string {
  const text = raw.trim();
  if (!text) return '';

  const queryMatch = text.match(/[?&]code=([A-Za-z0-9-]+)/i);
  if (queryMatch?.[1]) return normalizeInviteCode(queryMatch[1]);

  const grouped = text.match(GROUPED_HEX_16);
  if (grouped?.[0]) return normalizeInviteCode(grouped[0]);

  const plainHex = text.match(HEX_16);
  if (plainHex?.[0]) return plainHex[0].toUpperCase();

  return text;
}
